alter table public.rounds
  add column two_stage_reveal boolean not null default false,
  add column bag_revealed_at timestamptz,
  add constraint rounds_bag_requires_reveal check (bag_revealed_at is null or (two_stage_reveal and revealed_at is not null));

create function public.taza_reveal_bag(p_round uuid, p_session text)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  target public.rounds%rowtype;
begin
  select * into target from public.rounds where id = p_round for update;
  if not found then return 'missing'; end if;
  if target.host_session_id is distinct from p_session then return 'forbidden'; end if;
  if target.revealed_at is null then return 'votes_hidden'; end if;
  if nullif(btrim(target.roaster_notes), '') is null then return 'no_bag_notes'; end if;

  if target.two_stage_reveal and target.bag_revealed_at is null then
    update public.rounds set bag_revealed_at = clock_timestamp() where id = p_round;
  end if;
  return 'ok';
end;
$$;

revoke all on function public.taza_reveal_bag(uuid, text) from public, anon, authenticated;
grant execute on function public.taza_reveal_bag(uuid, text) to service_role;

create function public.taza_bag_state(p_round uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'bagStatus', bag.status,
    'roasterNotes', case when bag.status = 'revealed' then r.roaster_notes end
  )
  from public.rounds r
  cross join lateral (values (case
    when nullif(btrim(r.roaster_notes), '') is null then 'none'
    when r.two_stage_reveal and r.bag_revealed_at is null then 'hidden'
    else 'revealed'
  end)) bag(status)
  where r.id = p_round and r.revealed_at is not null;
$$;

revoke all on function public.taza_bag_state(uuid) from public, anon, authenticated;
grant execute on function public.taza_bag_state(uuid) to service_role;

create or replace function public.taza_state(p_round uuid, p_session text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'phase', case when r.revealed_at is null then 'open' else 'revealed' end,
    'voteCount', (select count(*) from public.votes v where v.round_id = r.id),
    'isHost', r.host_session_id = p_session,
    'hasVoted', exists (select 1 from public.votes v where v.round_id = r.id and v.voter_session_id = p_session)
  ) || case when r.revealed_at is null then '{}'::jsonb else jsonb_build_object(
    'bagStatus', bag.data->'bagStatus',
    'coffee', jsonb_build_object(
      'origin', r.origin, 'method', r.method, 'methodDetail', r.method_detail,
      'roasterNotes', bag.data->'roasterNotes'
    ),
    'ballots', (select jsonb_agg(jsonb_build_object('notes', v.notes, 'body', v.body, 'otherNote', v.other_note) order by v.created_at, v.id)
                from public.votes v where v.round_id = r.id),
    'viewerPrediction', (select v.prediction from public.votes v where v.round_id = r.id and v.voter_session_id = p_session)
  ) end
  from public.rounds r
  left join lateral (select public.taza_bag_state(r.id) as data where r.revealed_at is not null) bag on true
  where r.id = p_round;
$$;
