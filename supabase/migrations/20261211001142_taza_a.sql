create table public.rounds (
  id uuid primary key default gen_random_uuid(),
  host_session_id text not null,
  origin text not null check (char_length(origin) between 1 and 100),
  method text not null check (method in ('filtrado', 'espresso')),
  roaster_notes text check (char_length(roaster_notes) <= 240),
  created_at timestamptz not null default now(),
  revealed_at timestamptz
);

create table public.votes (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.rounds(id) on delete cascade,
  voter_session_id text not null,
  notes text[] not null check (
    cardinality(notes) <= 2 and array_position(notes, null) is null
    and notes <@ array['cacao', 'naranja', 'caramelo', 'flores', 'nuez', 'miel']::text[]
    and (cardinality(notes) < 2 or notes[1] <> notes[2])
  ),
  body text not null check (body in ('ligero', 'con-cuerpo')),
  prediction text not null check (prediction in ('cacao', 'naranja', 'caramelo', 'flores', 'nuez', 'miel')),
  created_at timestamptz not null default now(),
  unique (round_id, voter_session_id)
);

alter table public.rounds enable row level security;
alter table public.votes enable row level security;
revoke all on public.rounds, public.votes from public, anon, authenticated;
grant select, insert, update on public.rounds to service_role;
grant select, insert on public.votes to service_role;

create function public.taza_vote(p_round uuid, p_session text, p_notes text[], p_body text, p_prediction text)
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
    if prior.notes = p_notes and prior.body = p_body and prior.prediction = p_prediction then
      return 'ok';
    end if;
    return 'duplicate';
  end if;
  if target.revealed_at is not null then return 'closed'; end if;

  insert into public.votes (round_id, voter_session_id, notes, body, prediction)
  values (p_round, p_session, p_notes, p_body, p_prediction);
  return 'ok';
end;
$$;

create function public.taza_reveal(p_round uuid, p_session text)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  target public.rounds%rowtype;
begin
  select * into target from public.rounds where id = p_round for update;
  if not found then return 'missing'; end if;
  if target.host_session_id <> p_session then return 'forbidden'; end if;
  if target.revealed_at is not null then return 'ok'; end if;

  if not exists (select 1 from public.votes where round_id = p_round) then
    return 'empty';
  end if;
  update public.rounds set revealed_at = clock_timestamp() where id = p_round;
  return 'ok';
end;
$$;

create function public.taza_state(p_round uuid, p_session text)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'phase', case when r.revealed_at is null then 'open' else 'revealed' end,
    'voteCount', (select count(*) from public.votes v where v.round_id = r.id),
    'isHost', r.host_session_id = p_session,
    'hasVoted', exists (select 1 from public.votes v where v.round_id = r.id and v.voter_session_id = p_session)
  ) || case when r.revealed_at is null then '{}'::jsonb else jsonb_build_object(
    'coffee', jsonb_build_object('origin', r.origin, 'method', r.method, 'roasterNotes', r.roaster_notes),
    'ballots', (select jsonb_agg(jsonb_build_object('notes', v.notes, 'body', v.body) order by v.created_at, v.id)
                from public.votes v where v.round_id = r.id),
    'viewerPrediction', (select v.prediction from public.votes v where v.round_id = r.id and v.voter_session_id = p_session)
  ) end
  from public.rounds r where r.id = p_round;
$$;

revoke all on function public.taza_vote(uuid, text, text[], text, text) from public, anon, authenticated;
revoke all on function public.taza_reveal(uuid, text) from public, anon, authenticated;
revoke all on function public.taza_state(uuid, text) from public, anon, authenticated;
grant execute on function public.taza_vote(uuid, text, text[], text, text) to service_role;
grant execute on function public.taza_reveal(uuid, text) to service_role;
grant execute on function public.taza_state(uuid, text) to service_role;
