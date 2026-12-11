alter table public.rounds
  drop constraint rounds_method_check,
  add constraint rounds_method_check check (method in ('filtrado', 'espresso', 'otro')),
  add column method_detail text check (
    method_detail is null or (method = 'otro' and char_length(btrim(method_detail)) between 1 and 60)
  );

alter table public.votes
  drop constraint votes_notes_check,
  drop constraint votes_prediction_check,
  add constraint votes_notes_check check (
    cardinality(notes) <= 2 and array_position(notes, null) is null
    and notes <@ array['cacao', 'naranja', 'frutal', 'caramelo', 'flores', 'nuez', 'miel', 'tostado']::text[]
    and (cardinality(notes) < 2 or notes[1] <> notes[2])
  ),
  add constraint votes_prediction_check check (
    prediction in ('cacao', 'naranja', 'frutal', 'caramelo', 'flores', 'nuez', 'miel', 'tostado')
  ),
  add column other_note text check (char_length(btrim(other_note)) between 1 and 80);

create function public.taza_vote(p_round uuid, p_session text, p_notes text[], p_body text, p_prediction text, p_other_note text)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  target public.rounds%rowtype;
  prior public.votes%rowtype;
begin
  -- Share the round lock with reveal so a late ballot cannot enter the result.
  select * into target from public.rounds where id = p_round for update;
  if not found then return 'missing'; end if;
  if target.host_session_id = p_session then return 'forbidden'; end if;

  select * into prior from public.votes where round_id = p_round and voter_session_id = p_session;
  if found then
    if prior.notes = p_notes and prior.body = p_body and prior.prediction = p_prediction
      and prior.other_note is not distinct from p_other_note then
      return 'ok';
    end if;
    return 'duplicate';
  end if;
  if target.revealed_at is not null then return 'closed'; end if;

  insert into public.votes (round_id, voter_session_id, notes, body, prediction, other_note)
  values (p_round, p_session, p_notes, p_body, p_prediction, p_other_note);
  return 'ok';
end;
$$;

revoke all on function public.taza_vote(uuid, text, text[], text, text, text) from public, anon, authenticated;
grant execute on function public.taza_vote(uuid, text, text[], text, text, text) to service_role;

create or replace function public.taza_vote(p_round uuid, p_session text, p_notes text[], p_body text, p_prediction text)
returns text language sql security invoker set search_path = '' as $$
  select public.taza_vote(p_round, p_session, p_notes, p_body, p_prediction, null::text);
$$;

create or replace function public.taza_state(p_round uuid, p_session text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'phase', case when r.revealed_at is null then 'open' else 'revealed' end,
    'voteCount', (select count(*) from public.votes v where v.round_id = r.id),
    'isHost', r.host_session_id = p_session,
    'hasVoted', exists (select 1 from public.votes v where v.round_id = r.id and v.voter_session_id = p_session)
  ) || case when r.revealed_at is null then '{}'::jsonb else jsonb_build_object(
    'coffee', jsonb_build_object('origin', r.origin, 'method', r.method, 'methodDetail', r.method_detail, 'roasterNotes', r.roaster_notes),
    'ballots', (select jsonb_agg(jsonb_build_object('notes', v.notes, 'body', v.body, 'otherNote', v.other_note) order by v.created_at, v.id)
                from public.votes v where v.round_id = r.id),
    'viewerPrediction', (select v.prediction from public.votes v where v.round_id = r.id and v.voter_session_id = p_session)
  ) end
  from public.rounds r where r.id = p_round;
$$;
