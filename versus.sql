-- Postal matches, ratings and the monthly seasons, for 2.0. Run once after setup.sql, on release day. Safe to run again.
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
  cup integer,                       -- a World Championship tie: the month, and the round
  cup_round smallint,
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

-- a card has the right number of shots, each a ring value to one place
create or replace function public.versus_card(p_card jsonb, p_length integer, out total numeric, out tens integer)
language plpgsql immutable set search_path = '' as $$
begin
  if jsonb_typeof(p_card) is distinct from 'array' then raise exception 'bad_card'; end if;
  if jsonb_array_length(p_card) <> p_length
     or exists (select 1 from jsonb_array_elements(p_card) as t (v) where jsonb_typeof(v) <> 'number') then
    raise exception 'bad_card';
  end if;
  if exists (select 1 from jsonb_array_elements_text(p_card) as t (v)
             where v::numeric not between 0 and 10.9 or v::numeric <> round(v::numeric, 1)) then
    raise exception 'bad_card';
  end if;
  select sum(v::numeric), count(*) filter (where v::numeric >= 10.4) into total, tens
    from jsonb_array_elements_text(p_card) as t (v);
end $$;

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
  if (select count(*) from public.versus_matches
       where host = me and cup is null and done_at is null and closes_at > public.versus_now()) >= 5 then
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
  if m.cup is not null then raise exception 'cannot_leave'; end if;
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
  return jsonb_build_object('id', m.id, 'format', m.format, 'kit', m.kit, 'class', m.class, 'shots', m.shots, 'seed', m.seed, 'cup', m.cup);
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
  select c.total, c.tens into total, tens from public.versus_card(p_card, public.versus_length(m.class, m.shots)) c;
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
  perform public.versus_cup_turn();

  return jsonb_build_object(
    'now', public.versus_now(),
    'cup', public.versus_cup_view(me),
    'series', public.versus_series_view(me),
    'me', (select jsonb_build_object('id', p.user_id, 'rating', p.rating, 'played', p.played, 'won', p.won)
             from public.versus_players p where p.user_id = me),
    'matches', coalesce((
      select jsonb_agg(q.row order by q.over, q.at) from (
        select (m.done_at is not null) as over,
               case when m.done_at is null then extract(epoch from m.closes_at) else -extract(epoch from m.done_at) end as at,
               jsonb_build_object('id', m.id, 'host', m.host, 'format', m.format, 'kit', m.kit, 'class', m.class,
                 'shots', m.shots, 'seats', m.seats, 'open', m.open, 'closes', m.closes_at, 'done', m.done_at is not null,
                 'void', m.void, 'cup', m.cup, 'round', m.cup_round, 'size', (select c.size from public.versus_cups c where c.month = m.cup), 'entries', (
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

-- ---------------------------------------------------------------------------
-- The month: a World Championship and a team series
-- ---------------------------------------------------------------------------
-- The championship is a knock-out: enter in the first week, then three days a round, everyone with the national
-- kit, 20 shots at 10 m. Each tie is a match like any other, so it counts for ratings. Whoever wins is World
-- Champion for the month after.
create table if not exists public.versus_cups (
  month integer primary key,          -- 202702
  seed integer not null,
  size smallint,                      -- places in the draw, a power of two, once it's made
  round smallint not null default 0,  -- the round being shot; 0 before the draw
  champion uuid references auth.users (id) on delete set null,
  done boolean not null default false
);
create table if not exists public.versus_cup_entries (
  month integer not null references public.versus_cups (month) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  seed_no smallint,
  primary key (month, user_id)
);
create table if not exists public.versus_ties (
  month integer not null references public.versus_cups (month) on delete cascade,
  round smallint not null,
  slot smallint not null,
  a uuid references auth.users (id) on delete set null,
  b uuid references auth.users (id) on delete set null,
  match_id uuid references public.versus_matches (id) on delete set null,
  winner uuid references auth.users (id) on delete set null,
  primary key (month, round, slot)
);
-- The team series: two rounds a week, Monday to Wednesday and Thursday to Sunday, one card for each member
create table if not exists public.versus_team_cards (
  round date not null,                -- the day the round opened
  user_id uuid not null references auth.users (id) on delete cascade,
  club_id uuid not null references public.clubs (id) on delete cascade,
  device text not null,
  posted_at timestamptz,
  score numeric(5, 1),
  inners smallint,
  card jsonb,
  primary key (round, user_id)
);

alter table public.versus_cups enable row level security;
alter table public.versus_cup_entries enable row level security;
alter table public.versus_ties enable row level security;
alter table public.versus_team_cards enable row level security;
revoke all on public.versus_cups, public.versus_cup_entries, public.versus_ties, public.versus_team_cards
  from public, anon, authenticated;

create or replace function public.versus_month_start(m integer) returns timestamptz
language sql stable set search_path = '' as $$ select make_timestamptz(m / 100, m % 100, 1, 0, 0, 0, 'UTC') $$;
create or replace function public.versus_month_before(m integer) returns integer
language sql stable set search_path = '' as $$ select public.versus_month(public.versus_month_start(m) - interval '1 day') $$;
-- round 1 opens on the 8th, and each round lasts three days
create or replace function public.versus_cup_opens(m integer, r integer) returns timestamptz
language sql stable set search_path = '' as $$ select public.versus_month_start(m) + make_interval(hours => 24 * (7 + 3 * (r - 1))) $$;

-- the order seeds are placed in, so the top two can only meet in the final
create or replace function public.versus_draw(n integer) returns integer[]
language plpgsql immutable set search_path = '' as $$
declare o integer[] := array[1]; k integer := 1; x integer; wider integer[];
begin
  while k < n loop
    k := k * 2; wider := '{}';
    foreach x in array o loop wider := wider || x || (k + 1 - x); end loop;
    o := wider;
  end loop;
  return o;
end $$;

-- set out one round: a match for each pair, and a walk over for anyone without an opponent
create or replace function public.versus_cup_round(p_month integer, p_round integer) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.versus_cups%rowtype; o integer[]; i integer; pa uuid; pb uuid; made uuid;
begin
  select * into c from public.versus_cups where month = p_month;
  o := public.versus_draw(c.size);
  for i in 1 .. c.size / (2 ^ p_round)::integer loop
    if p_round = 1 then
      select user_id into pa from public.versus_cup_entries where month = p_month and seed_no = o[2 * i - 1];
      select user_id into pb from public.versus_cup_entries where month = p_month and seed_no = o[2 * i];
    else
      select winner into pa from public.versus_ties where month = p_month and round = p_round - 1 and slot = 2 * i - 1;
      select winner into pb from public.versus_ties where month = p_month and round = p_round - 1 and slot = 2 * i;
    end if;
    made := null;
    if pa is not null and pb is not null then
      insert into public.versus_matches (host, format, kit, class, shots, seats, open, seed, closes_at, cup, cup_round)
      values (pa, 'kit', 2, 'ar10', 20, 2, false, (c.seed + p_round) % 2147483647, public.versus_cup_opens(p_month, p_round + 1),
              p_month, p_round)
      returning id into made;
      insert into public.versus_entries (match_id, user_id, accepted) values (made, pa, true), (made, pb, true);
    end if;
    insert into public.versus_ties (month, round, slot, a, b, match_id, winner)
    values (p_month, p_round, i, pa, pb, made, case when made is null then coalesce(pa, pb) end)
    on conflict do nothing;
  end loop;
  update public.versus_cups set round = p_round where month = p_month;
end $$;

-- moves every championship on to where the clock says it should be. Nothing runs on a timer: the first player
-- to look does the work
create or replace function public.versus_cup_turn() returns void
language plpgsql security definer set search_path = '' as $$
declare c public.versus_cups%rowtype; n integer; t record; over boolean;
begin
  perform pg_advisory_xact_lock(hashtext('public.versus_cup'));
  insert into public.versus_cups (month, seed) values (public.versus_month(), floor(random() * 2000000000)::integer)
    on conflict do nothing;
  for c in select * from public.versus_cups where not done order by month loop
    if c.round = 0 then
      continue when public.versus_now() < public.versus_cup_opens(c.month, 1);
      select count(*) into n from public.versus_cup_entries where month = c.month;
      if n < 2 then
        update public.versus_cups set done = true where month = c.month;
        continue;
      end if;
      perform public.versus_turn();
      update public.versus_cup_entries e set seed_no = q.n
        from (select x.user_id, row_number() over (order by p.rating desc, x.joined_at, x.user_id) as n
                from public.versus_cup_entries x join public.versus_players p using (user_id)
               where x.month = c.month) q
       where e.month = c.month and e.user_id = q.user_id;
      c.size := 2;
      while c.size < n loop c.size := c.size * 2; end loop;
      update public.versus_cups set size = c.size where month = c.month;
      perform public.versus_cup_round(c.month, 1);
      c.round := 1;
    end if;
    loop
      over := public.versus_now() >= public.versus_cup_opens(c.month, c.round + 1);
      for t in select * from public.versus_ties where month = c.month and round = c.round and match_id is not null loop
        if over then perform public.versus_settle(t.match_id); end if;
        -- level cards go to the better seed; if neither was shot, neither goes on
        update public.versus_ties set winner = (
          select e.user_id from public.versus_entries e
            join public.versus_cup_entries s on s.month = c.month and s.user_id = e.user_id
           where e.match_id = t.match_id and e.place = 1 order by s.seed_no limit 1)
         where month = c.month and round = c.round and slot = t.slot;
      end loop;
      exit when not over;
      if (2 ^ c.round)::integer >= c.size then
        update public.versus_cups set done = true,
          champion = (select winner from public.versus_ties where month = c.month and round = c.round and slot = 1)
         where month = c.month;
        exit;
      end if;
      perform public.versus_cup_round(c.month, c.round + 1);
      c.round := c.round + 1;
    end loop;
  end loop;
end $$;

create or replace function public.versus_cup_join(p_join boolean default true) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); m integer := public.versus_month();
begin
  perform public.versus_cup_turn();
  if public.versus_now() >= public.versus_cup_opens(m, 1) then raise exception 'cup_closed'; end if;
  if not p_join then
    delete from public.versus_cup_entries where month = m and user_id = me;
    return true;
  end if;
  if (select count(*) from public.versus_cup_entries where month = m and user_id <> me) >= 64 then
    raise exception 'cup_full';
  end if;
  insert into public.versus_cup_entries (month, user_id, joined_at) values (m, me, public.versus_now())
    on conflict do nothing;
  return true;
end $$;

create or replace function public.versus_who(p_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.user_id, 'name', p.name) from public.versus_players p where p.user_id = p_id
$$;

create or replace function public.versus_cup_view(me uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'month', c.month, 'round', c.round, 'size', c.size, 'done', c.done,
    'entry_closes', public.versus_cup_opens(c.month, 1),
    'round_closes', case when c.round > 0 then public.versus_cup_opens(c.month, c.round + 1) end,
    'entered', (select count(*) from public.versus_cup_entries e where e.month = c.month),
    'mine', exists (select 1 from public.versus_cup_entries e where e.month = c.month and e.user_id = me),
    'champion', public.versus_who(c.champion),
    'holder', (select public.versus_who(h.champion) from public.versus_cups h
                where h.month = public.versus_month_before(c.month) and h.done),
    'ties', coalesce((
      select jsonb_agg(jsonb_build_object('round', t.round, 'slot', t.slot, 'a', public.versus_who(t.a), 'b', public.versus_who(t.b),
               'winner', t.winner, 'done', t.match_id is null or m.done_at is not null,
               'sa', case when m.done_at is not null then (select e.score from public.versus_entries e where e.match_id = m.id and e.user_id = t.a) end,
               'sb', case when m.done_at is not null then (select e.score from public.versus_entries e where e.match_id = m.id and e.user_id = t.b) end)
             order by t.round desc, t.slot)
        from public.versus_ties t left join public.versus_matches m on m.id = t.match_id
       where t.month = c.month), '[]'))
    from public.versus_cups c where c.month = public.versus_month()
$$;

-- Team rounds. Monday to Wednesday is one, Thursday to Sunday the other (UTC)
create or replace function public.versus_team_round(at timestamptz default null) returns date
language sql stable set search_path = '' as $$
  select date_trunc('week', x.t)::date + case when extract(isodow from x.t) >= 4 then 3 else 0 end
    from (select coalesce(at, public.versus_now()) at time zone 'utc' as t) x
$$;
create or replace function public.versus_team_ends(r date) returns timestamptz
language sql stable set search_path = '' as $$
  select (r + case when extract(isodow from r) = 1 then 3 else 4 end)::timestamp at time zone 'utc'
$$;

-- The month's table. In each finished round a team's three best cards count; the best of N teams takes N points,
-- the next N - 1, and so on. Level on points: team average, then the lowest shooter's average, then the highest's
create or replace function public.versus_team_table(p_month integer) returns jsonb
language sql stable security definer set search_path = '' as $$
  with cards as (
    select t.round, t.club_id, t.user_id, t.score, t.inners,
           row_number() over (partition by t.round, t.club_id order by t.score desc, t.inners desc, t.posted_at) as n
      from public.versus_team_cards t
     where t.posted_at is not null and to_char(t.round, 'YYYYMM')::integer = p_month
       and public.versus_team_ends(t.round) <= public.versus_now()
  ), rounds as (
    select round, club_id, sum(score) filter (where n <= 3) as total, sum(inners) filter (where n <= 3) as inners
      from cards group by round, club_id
  ), placed as (
    select club_id, count(*) over (partition by round) - rank() over (partition by round order by total desc, inners desc) + 1 as points
      from rounds
  ), points as (
    select club_id, sum(points)::integer as points, count(*)::integer as rounds from placed group by club_id
  ), shooters as (
    select club_id, user_id, avg(score) / 10 as av from cards group by club_id, user_id
  ), marks as (
    select club_id, min(av) as low, max(av) as high from shooters group by club_id
  ), team as (
    select club_id, avg(score) / 10 as av from cards group by club_id
  )
  select coalesce(jsonb_agg(jsonb_build_object('club', c.id, 'name', c.name, 'points', p.points, 'rounds', p.rounds,
           'avg', round(t.av, 2), 'low', round(k.low, 2), 'high', round(k.high, 2))
         order by p.points desc, t.av desc, k.low desc, k.high desc, c.name), '[]')
    from points p join team t using (club_id) join marks k using (club_id) join public.clubs c on c.id = p.club_id
$$;

create or replace function public.versus_team_start(p_device text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); club uuid; r date := public.versus_team_round(); mine public.versus_team_cards%rowtype;
begin
  select club_id into club from public.club_members where user_id = me;
  if club is null then raise exception 'no_team'; end if;
  if coalesce(char_length(p_device), 0) not between 8 and 64 then raise exception 'bad_device'; end if;
  insert into public.versus_team_cards (round, user_id, club_id, device) values (r, me, club, p_device)
    on conflict do nothing;
  select * into mine from public.versus_team_cards where round = r and user_id = me;
  if mine.posted_at is not null then raise exception 'already_shot'; end if;
  if mine.device <> p_device then raise exception 'started_elsewhere'; end if;
  return jsonb_build_object('id', 'team:' || r, 'team', r, 'format', 'kit', 'kit', 2, 'class', 'ar10', 'shots', 10,
                            'seed', abs(hashtext('team:' || r) % 2000000000));
end $$;

create or replace function public.versus_team_post(p_round date, p_device text, p_card jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); mine public.versus_team_cards%rowtype; total numeric; tens integer;
begin
  select * into mine from public.versus_team_cards where round = p_round and user_id = me for update;
  if not found or mine.device <> p_device then raise exception 'started_elsewhere'; end if;
  if mine.posted_at is not null then raise exception 'already_shot'; end if;
  if public.versus_now() >= public.versus_team_ends(p_round) then raise exception 'match_closed'; end if;
  select c.total, c.tens into total, tens from public.versus_card(p_card, 10) c;
  update public.versus_team_cards set posted_at = public.versus_now(), score = total, inners = tens, card = p_card
   where round = p_round and user_id = me;
  return true;
end $$;

create or replace function public.versus_series_view(me uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  with now as (
    select public.versus_team_round() as round, public.versus_month() as month,
           (select club_id from public.club_members where user_id = me) as club
  ), before as (
    select public.versus_month_before(n.month) as month from now n
  )
  select jsonb_build_object(
    'round', n.round, 'closes', public.versus_team_ends(n.round), 'month', n.month, 'club', n.club,
    'cards', coalesce((
      select jsonb_agg(jsonb_build_object('id', t.user_id, 'name', p.name, 'posted', t.posted_at is not null, 'score', t.score)
                       order by t.score desc nulls last, p.name)
        from public.versus_team_cards t join public.versus_players p using (user_id)
       where t.round = n.round and t.club_id = n.club), '[]'),
    'table', public.versus_team_table(n.month),
    -- last month's champions, once its last round has closed
    'holder', case when public.versus_now() >= public.versus_team_ends(
                     public.versus_team_round(public.versus_month_start(n.month) - interval '1 second'))
              then public.versus_team_table(b.month) -> 0 end)
    from now n cross join before b
$$;

revoke all on function
  public.versus_card(jsonb, integer), public.versus_month_start(integer), public.versus_month_before(integer),
  public.versus_cup_opens(integer, integer), public.versus_draw(integer), public.versus_cup_round(integer, integer),
  public.versus_cup_turn(), public.versus_cup_join(boolean), public.versus_who(uuid), public.versus_cup_view(uuid),
  public.versus_team_round(timestamptz), public.versus_team_ends(date), public.versus_team_table(integer),
  public.versus_team_start(text), public.versus_team_post(date, text, jsonb), public.versus_series_view(uuid),
  public.versus_now(), public.versus_month(timestamptz), public.versus_decayed(integer, integer), public.versus_turn(),
  public.versus_settle(uuid), public.versus_player(), public.versus_length(text, integer),
  public.versus_host(text, integer, text, integer, integer, integer, jsonb), public.versus_accept(uuid),
  public.versus_leave(uuid), public.versus_start(uuid, text), public.versus_post(uuid, text, jsonb), public.versus_list()
  from public, anon, authenticated;
grant execute on function
  public.versus_host(text, integer, text, integer, integer, integer, jsonb), public.versus_accept(uuid),
  public.versus_leave(uuid), public.versus_start(uuid, text), public.versus_post(uuid, text, jsonb), public.versus_list(),
  public.versus_cup_join(boolean), public.versus_team_start(text), public.versus_team_post(date, text, jsonb)
  to authenticated;
