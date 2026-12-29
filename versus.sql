-- Postal matches and ratings, for 2.0. Run once after setup.sql, on release day. Safe to run again.
--
-- One player sets a match, others take a seat, everyone shoots their card in their own time, and it settles
-- when every card is in or the time runs out. Nobody sees another card before then. Only the functions here
-- can read or write these tables, so a rating can't be typed in by hand.
-- Cards are shot in the player's browser: the database can check that a card is possible, not that it's honest.

create table if not exists public.versus_players (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 18),
  rating integer not null default 0 check (rating >= 0),
  played integer not null default 0,
  won integer not null default 0,
  season integer not null            -- the month the rating was last brought up to date, as 202701
);

create table if not exists public.versus_matches (
  id uuid primary key default gen_random_uuid(),
  host uuid not null references auth.users (id) on delete cascade,
  format text not null check (format in ('kit', 'pro')),
  kit smallint check (kit between 1 and 3),
  class text not null check (class in ('ar10', 'r50', 'r300', 'p3', 'rt')),
  shots smallint not null check (shots in (10, 20)),
  seats smallint not null check (seats between 2 and 8),
  open boolean not null,             -- anyone may take a seat; otherwise only those invited
  seed integer not null,             -- the wind, the same for everyone
  made_at timestamptz not null default now(),
  closes_at timestamptz not null,
  done_at timestamptz,
  void boolean not null default false,
  check ((format = 'kit') = (kit is not null))
);

create table if not exists public.versus_entries (
  match_id uuid not null references public.versus_matches (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  accepted boolean not null default false,
  device text,                       -- where the card was started, so it isn't shot twice
  posted_at timestamptz,
  score numeric(5, 1),
  inners smallint,
  card jsonb,
  place smallint,
  was integer,                       -- rating before and after
  became integer,
  primary key (match_id, user_id)
);
create index if not exists versus_entries_user on public.versus_entries (user_id);
create index if not exists versus_matches_open on public.versus_matches (closes_at) where done_at is null;

alter table public.versus_players enable row level security;
alter table public.versus_matches enable row level security;
alter table public.versus_entries enable row level security;
revoke all on public.versus_players, public.versus_matches, public.versus_entries from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- The clock and the month. Every rule about time reads it from here
-- ---------------------------------------------------------------------------
create or replace function public.versus_now() returns timestamptz
language sql stable set search_path = '' as $$ select now() $$;

create or replace function public.versus_month(at timestamptz default null) returns integer
language sql stable set search_path = '' as $$
  select to_char(coalesce(at, public.versus_now()) at time zone 'utc', 'YYYYMM')::integer
$$;

-- a new month takes a quarter of everything above 1,000, once for each month that has passed
create or replace function public.versus_decayed(r integer, months integer) returns integer
language plpgsql immutable set search_path = '' as $$
begin
  for i in 1 .. least(greatest(months, 0), 60) loop
    exit when r <= 1000;
    r := r - floor((r - 1000) * 0.25);
  end loop;
  return r;
end $$;

create or replace function public.versus_turn() returns void
language plpgsql security definer set search_path = '' as $$
declare m integer := public.versus_month();
begin
  update public.versus_players p
     set rating = public.versus_decayed(p.rating, (m / 100 - p.season / 100) * 12 + (m % 100 - p.season % 100)),
         season = m
   where p.season < m;
end $$;

-- ---------------------------------------------------------------------------
-- Settling a match
-- ---------------------------------------------------------------------------
-- A win between equals is worth 15 and a loss costs 12. Beating someone rated higher is worth more, and losing
-- to them costs less. In a group each pair counts as a small match, so first of four equals gains 15 and last
-- loses 12. A seat taken and never shot comes last.
create or replace function public.versus_settle(p_match uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare m public.versus_matches%rowtype; taken integer; posted integer; pending boolean;
begin
  select * into m from public.versus_matches where id = p_match for update;
  if not found or m.done_at is not null then return true; end if;
  select count(*) filter (where accepted), count(*) filter (where posted_at is not null), bool_or(not accepted)
    into taken, posted, pending from public.versus_entries where match_id = m.id;
  if not (public.versus_now() >= m.closes_at
          or (posted = taken and taken >= 2 and not pending and (not m.open or taken >= m.seats))
          or (not m.open and taken < 2 and not pending)) then   -- everyone invited said no
    return false;
  end if;

  delete from public.versus_entries where match_id = m.id and not accepted;
  if taken < 2 or posted = 0 then
    update public.versus_matches set void = true, done_at = public.versus_now() where id = m.id;
    return true;
  end if;

  perform public.versus_turn();
  with ranked as (
    select e.user_id, p.rating,
           rank() over (order by (e.posted_at is null), e.score desc nulls last, e.inners desc nulls last) as place
      from public.versus_entries e join public.versus_players p using (user_id)
     where e.match_id = m.id
  ), moved as (
    select a.user_id, a.place, a.rating,
           round(avg(case when a.place < b.place then 30 * (1 - x.e)
                          when a.place > b.place then -24 * x.e
                          else 15 * (1 - x.e) - 12 * x.e end))::integer as delta
      from ranked a
      join ranked b on b.user_id <> a.user_id
      cross join lateral (select 1 / (1 + power(10::numeric, (b.rating - a.rating) / 400.0)) as e) x
     group by a.user_id, a.place, a.rating
  )
  update public.versus_entries e
     set place = v.place, was = v.rating, became = greatest(0, v.rating + v.delta)
    from moved v
   where e.match_id = m.id and e.user_id = v.user_id;

  update public.versus_players p
     set rating = greatest(0, p.rating + (e.became - e.was)), played = p.played + 1,
         won = p.won + (e.place = 1)::integer
    from public.versus_entries e
   where e.match_id = m.id and p.user_id = e.user_id;

  update public.versus_matches set done_at = public.versus_now() where id = m.id;
  return true;
end $$;

-- ---------------------------------------------------------------------------
-- What a player can do
-- ---------------------------------------------------------------------------
-- the signed in player, with a rating row under the name on their leaderboard card
create or replace function public.versus_player() returns uuid
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); nm text;
begin
  if me is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'accounts_only';
  end if;
  select coalesce(nullif(btrim(left(b.card ->> 'name', 18)), ''), 'Shooter') into nm from public.board b where b.id = me;
  if nm is null then raise exception 'no_card'; end if;
  perform public.versus_turn();
  insert into public.versus_players (user_id, name, season) values (me, nm, public.versus_month())
    on conflict (user_id) do update set name = excluded.name;
  return me;
end $$;

-- the shots on a card: three positions shares them evenly
create or replace function public.versus_length(p_class text, p_shots integer) returns integer
language sql immutable set search_path = '' as $$
  select case when p_class = 'p3' then round(p_shots / 3.0)::integer * 3 else p_shots end
$$;

create or replace function public.versus_host(p_format text, p_kit integer, p_class text, p_shots integer,
                                              p_seats integer, p_days integer, p_invite jsonb default '[]')
returns uuid language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); ids uuid[]; made uuid;
begin
  select coalesce(array_agg(distinct x::uuid), '{}') into ids
    from jsonb_array_elements_text(coalesce(p_invite, '[]')) as t (x) where x::uuid <> me;
  if cardinality(ids) > 7 then raise exception 'too_many_players'; end if;
  if exists (select 1 from unnest(ids) as u (id) where not exists (
       select 1 from public.board b join auth.users a on a.id = b.id where b.id = u.id and a.email is not null)) then
    raise exception 'no_such_player';
  end if;
  perform 1 from public.versus_players where user_id = me for update;
  if (select count(*) from public.versus_matches where host = me and done_at is null and closes_at > public.versus_now()) >= 5 then
    raise exception 'too_many_matches';
  end if;

  insert into public.versus_matches (host, format, kit, class, shots, seats, open, seed, closes_at)
  values (me, p_format, case when p_format = 'kit' then p_kit end, p_class, p_shots,
          case when cardinality(ids) > 0 then cardinality(ids) + 1 else p_seats end, cardinality(ids) = 0,
          floor(random() * 2147483647)::integer,
          public.versus_now() + make_interval(days => greatest(1, least(7, coalesce(p_days, 3)))))
  returning id into made;

  insert into public.versus_players (user_id, name, season)
  select b.id, coalesce(nullif(btrim(left(b.card ->> 'name', 18)), ''), 'Shooter'), public.versus_month()
    from public.board b where b.id = any (ids)
  on conflict (user_id) do nothing;
  insert into public.versus_entries (match_id, user_id, accepted) values (made, me, true);
  insert into public.versus_entries (match_id, user_id) select made, u from unnest(ids) as t (u);
  return made;
end $$;

create or replace function public.versus_accept(p_match uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); m public.versus_matches%rowtype; mine public.versus_entries%rowtype;
begin
  select * into m from public.versus_matches where id = p_match for update;
  if not found or m.done_at is not null or public.versus_now() >= m.closes_at then raise exception 'match_closed'; end if;
  select * into mine from public.versus_entries where match_id = m.id and user_id = me;
  if mine.accepted then return true; end if;
  if mine.user_id is null and not m.open then raise exception 'not_invited'; end if;
  if (select count(*) from public.versus_entries where match_id = m.id and accepted) >= m.seats then
    raise exception 'match_full';
  end if;
  insert into public.versus_entries (match_id, user_id, accepted) values (m.id, me, true)
    on conflict (match_id, user_id) do update set accepted = true;
  return true;
end $$;

-- turning down an invitation, or giving up a seat before going to the line. A host can call the match off
-- while nobody else has shot
create or replace function public.versus_leave(p_match uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); m public.versus_matches%rowtype;
begin
  select * into m from public.versus_matches where id = p_match for update;
  if not found or m.done_at is not null then raise exception 'match_closed'; end if;
  if m.host = me then
    if exists (select 1 from public.versus_entries where match_id = m.id and user_id <> me and device is not null) then
      raise exception 'cannot_leave';
    end if;
    delete from public.versus_matches where id = m.id;
    return true;
  end if;
  delete from public.versus_entries where match_id = m.id and user_id = me and device is null;
  if not found then raise exception 'cannot_leave'; end if;
  perform public.versus_settle(m.id);
  return true;
end $$;

create or replace function public.versus_start(p_match uuid, p_device text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); m public.versus_matches%rowtype; mine public.versus_entries%rowtype;
begin
  select * into m from public.versus_matches where id = p_match for update;
  if not found or m.done_at is not null or public.versus_now() >= m.closes_at then raise exception 'match_closed'; end if;
  select * into mine from public.versus_entries where match_id = m.id and user_id = me;
  if not coalesce(mine.accepted, false) then raise exception 'not_invited'; end if;
  if mine.posted_at is not null then raise exception 'already_shot'; end if;
  if mine.device is not null and mine.device <> p_device then raise exception 'started_elsewhere'; end if;
  if coalesce(char_length(p_device), 0) not between 8 and 64 then raise exception 'bad_device'; end if;
  update public.versus_entries set device = p_device where match_id = m.id and user_id = me;
  return jsonb_build_object('id', m.id, 'format', m.format, 'kit', m.kit, 'class', m.class, 'shots', m.shots, 'seed', m.seed);
end $$;

create or replace function public.versus_post(p_match uuid, p_device text, p_card jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); m public.versus_matches%rowtype; mine public.versus_entries%rowtype;
        total numeric; tens integer;
begin
  select * into m from public.versus_matches where id = p_match for update;
  if not found or m.done_at is not null or public.versus_now() >= m.closes_at then raise exception 'match_closed'; end if;
  select * into mine from public.versus_entries where match_id = m.id and user_id = me;
  if mine.device is null or mine.device <> p_device then raise exception 'started_elsewhere'; end if;
  if mine.posted_at is not null then raise exception 'already_shot'; end if;
  if jsonb_typeof(p_card) is distinct from 'array' or jsonb_array_length(p_card) <> public.versus_length(m.class, m.shots)
     or exists (select 1 from jsonb_array_elements(p_card) as t (v) where jsonb_typeof(v) <> 'number') then
    raise exception 'bad_card';
  end if;
  if exists (select 1 from jsonb_array_elements_text(p_card) as t (v)
             where v::numeric not between 0 and 10.9 or v::numeric <> round(v::numeric, 1)) then
    raise exception 'bad_card';
  end if;
  select sum(v::numeric), count(*) filter (where v::numeric >= 10.4) into total, tens
    from jsonb_array_elements_text(p_card) as t (v);
  update public.versus_entries set posted_at = public.versus_now(), score = total, inners = tens, card = p_card
   where match_id = m.id and user_id = me;
  perform public.versus_settle(m.id);
  return true;
end $$;

-- everything the multiplayer page shows, in one read. Cards stay face down until a match is settled
create or replace function public.versus_list() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); due uuid;
begin
  for due in select id from public.versus_matches where done_at is null and closes_at <= public.versus_now()
             order by closes_at limit 200 loop
    perform public.versus_settle(due);
  end loop;

  return jsonb_build_object(
    'now', public.versus_now(),
    'me', (select jsonb_build_object('id', p.user_id, 'rating', p.rating, 'played', p.played, 'won', p.won)
             from public.versus_players p where p.user_id = me),
    'matches', coalesce((
      select jsonb_agg(q.row order by q.over, q.at) from (
        select (m.done_at is not null) as over,
               case when m.done_at is null then extract(epoch from m.closes_at) else -extract(epoch from m.done_at) end as at,
               jsonb_build_object('id', m.id, 'host', m.host, 'format', m.format, 'kit', m.kit, 'class', m.class,
                 'shots', m.shots, 'seats', m.seats, 'open', m.open, 'closes', m.closes_at, 'done', m.done_at is not null,
                 'void', m.void, 'entries', (
                   select jsonb_agg(jsonb_build_object('id', e.user_id, 'name', p.name, 'rating', p.rating,
                            'accepted', e.accepted, 'posted', e.posted_at is not null, 'started', e.device is not null,
                            'score', case when m.done_at is not null or e.user_id = me then e.score end,
                            'inners', case when m.done_at is not null or e.user_id = me then e.inners end,
                            'place', e.place, 'was', e.was, 'became', e.became)
                          order by e.place nulls last, e.user_id <> m.host, p.name)
                     from public.versus_entries e join public.versus_players p using (user_id)
                    where e.match_id = m.id)) as row
          from public.versus_matches m
         where exists (select 1 from public.versus_entries x where x.match_id = m.id and x.user_id = me)
         order by (m.done_at is not null), m.done_at desc nulls last, m.closes_at
         limit 30) q), '[]'),
    'open', coalesce((
      select jsonb_agg(jsonb_build_object('id', m.id, 'format', m.format, 'kit', m.kit, 'class', m.class, 'shots', m.shots,
               'seats', m.seats, 'closes', m.closes_at, 'host', h.name, 'rating', h.rating, 'taken', n.taken) order by m.closes_at)
        from public.versus_matches m
        join public.versus_players h on h.user_id = m.host
        cross join lateral (select count(*) as taken from public.versus_entries e where e.match_id = m.id and e.accepted) n
       where m.open and m.done_at is null and m.closes_at > public.versus_now() and n.taken < m.seats
         and not exists (select 1 from public.versus_entries x where x.match_id = m.id and x.user_id = me)), '[]'),
    'top', coalesce((
      select jsonb_agg(jsonb_build_object('id', q.user_id, 'name', q.name, 'rating', q.rating, 'played', q.played, 'won', q.won)
                       order by q.rating desc, q.won desc, q.name)
        from (select * from public.versus_players where played > 0 order by rating desc, won desc, name limit 50) q), '[]'),
    'people', coalesce((
      select jsonb_agg(jsonb_build_object('id', q.id, 'name', q.name, 'rating', q.rating) order by q.seen desc)
        from (select b.id, coalesce(nullif(btrim(left(b.card ->> 'name', 18)), ''), 'Shooter') as name,
                     coalesce(p.rating, 0) as rating, b.updated_at as seen
                from public.board b join auth.users a on a.id = b.id left join public.versus_players p on p.user_id = b.id
               where b.id <> me and a.email is not null order by b.updated_at desc limit 100) q), '[]'));
end $$;

revoke all on function
  public.versus_now(), public.versus_month(timestamptz), public.versus_decayed(integer, integer), public.versus_turn(),
  public.versus_settle(uuid), public.versus_player(), public.versus_length(text, integer),
  public.versus_host(text, integer, text, integer, integer, integer, jsonb), public.versus_accept(uuid),
  public.versus_leave(uuid), public.versus_start(uuid, text), public.versus_post(uuid, text, jsonb), public.versus_list()
  from public, anon, authenticated;
grant execute on function
  public.versus_host(text, integer, text, integer, integer, integer, jsonb), public.versus_accept(uuid),
  public.versus_leave(uuid), public.versus_start(uuid, text), public.versus_post(uuid, text, jsonb), public.versus_list()
  to authenticated;
