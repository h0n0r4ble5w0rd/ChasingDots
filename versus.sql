-- Postal matches, ratings and the monthly seasons, for 2.0. Run once after setup.sql, on release day. Safe to run again.
--
-- Players join one of four fixed queues: kit or professional, one against one or a group of 3 to 12. When a lobby
-- starts, everyone has two days to shoot one series of 10, and it settles when every card is in or the time runs
-- out. Nobody sees another card before then. Only the functions here can read or write these tables, so a
-- rating can't be typed in by hand.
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
  kit smallint check (kit between 1 and 3),   -- drawn at random when the lobby fills, the same for everyone in it
  class text not null check (class in ('ar10', 'pr50', 'ft', 'rt')),
  shots smallint not null check (shots = 10),
  seats smallint not null check (seats between 2 and 12),
  seed integer not null,             -- the wind and the ranges, the same for everyone
  made_at timestamptz not null default now(),
  started_at timestamptz,            -- when the lobby filled; nobody shoots before that
  closes_at timestamptz not null,    -- two days after it filled, or when a lobby still waiting is given up
  done_at timestamptz,
  void boolean not null default false,
  cup integer,                       -- a World Championship tie: the month, and the round
  cup_round smallint,
  cup_bracket smallint,              -- 0 is the month's main draw, higher numbers are catch-up brackets
  check (format = 'kit' or kit is null),
  check (format = 'pro' or started_at is null or kit is not null)
);

create table if not exists public.versus_entries (
  match_id uuid not null references public.versus_matches (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  accepted boolean not null default false,
  device text,                       -- where the card was started, so it isn't shot twice
  posted_at timestamptz,
  score numeric(7, 3),
  inners smallint,
  card jsonb,
  place smallint,
  was integer,                       -- rating before and after
  became integer,
  primary key (match_id, user_id)
);
-- groups grew from four to twelve: this widens a table made by an earlier run of this file
alter table public.versus_matches drop constraint if exists versus_matches_seats_check;
alter table public.versus_matches add constraint versus_matches_seats_check check (seats between 2 and 12);
alter table public.versus_matches add column if not exists ready_at timestamptz;   -- when a group of 3 or more starts
update public.versus_matches set seats = 12 where seats = 4 and cup is null and started_at is null and done_at is null;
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
declare m public.versus_matches%rowtype; taken integer; posted integer;
begin
  select * into m from public.versus_matches where id = p_match for update;
  if not found or m.done_at is not null then return true; end if;
  if m.started_at is null then return false; end if;
  select count(*), count(*) filter (where posted_at is not null)
    into taken, posted from public.versus_entries where match_id = m.id;
  if not (public.versus_now() >= m.closes_at or (posted = taken and taken >= 2)) then return false; end if;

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

-- a card has the right number of shots, each a ring value to three places, or 11 for the pinpoint
create or replace function public.versus_card(p_card jsonb, p_length integer, out total numeric, out tens integer)
language plpgsql immutable set search_path = '' as $$
begin
  if jsonb_typeof(p_card) is distinct from 'array' then raise exception 'bad_card'; end if;
  if jsonb_array_length(p_card) <> p_length
     or exists (select 1 from jsonb_array_elements(p_card) as t (v) where jsonb_typeof(v) <> 'number') then
    raise exception 'bad_card';
  end if;
  if exists (select 1 from jsonb_array_elements_text(p_card) as t (v)
             where v::numeric <> 11 and (v::numeric not between 0 and 10.999 or v::numeric <> round(v::numeric, 3))) then
    raise exception 'bad_card';
  end if;
  select sum(v::numeric), count(*) filter (where v::numeric >= 10.4) into total, tens
    from jsonb_array_elements_text(p_card) as t (v);
end $$;

-- the discipline the queues shoot, changing every 4 hours from midnight UTC. All four are open to every adult career
create or replace function public.versus_class() returns text
language sql stable set search_path = '' as $$
  select (array['ar10', 'pr50', 'ft', 'rt'])[1 + (floor(extract(epoch from public.versus_now()) / 14400)::bigint % 4)::integer]
$$;
create or replace function public.versus_class_ends() returns timestamptz
language sql stable set search_path = '' as $$
  select to_timestamp((floor(extract(epoch from public.versus_now()) / 14400) + 1) * 14400)
$$;

-- a lobby that is starting: the two days start now, on the discipline showing now
create or replace function public.versus_begin(p_match uuid) returns void
language sql security definer set search_path = '' as $$
  update public.versus_matches
     set started_at = public.versus_now(), closes_at = public.versus_now() + interval '2 days', class = public.versus_class(),
         kit = case when format = 'kit' then 1 + floor(random() * 3)::integer end
   where id = p_match and started_at is null
$$;

-- lobbies that are still waiting. A group with 3 or more starts 4 hours after the third joined (a full one of 12
-- starts at once), and a lobby that never gets enough is given up after a week. Nothing runs on a timer: the next
-- player to look does the work
create or replace function public.versus_sweep() returns void
language plpgsql security definer set search_path = '' as $$
declare m record;
begin
  perform pg_advisory_xact_lock(hashtext('public.versus_queue'));
  for m in select q.id, q.seats, q.ready_at, q.closes_at,
                  (select count(*) from public.versus_entries e where e.match_id = q.id) as taken
             from public.versus_matches q where q.started_at is null and q.done_at is null loop
    if m.seats > 2 and m.taken >= 3 then
      if m.ready_at is null then
        update public.versus_matches set ready_at = public.versus_now() + interval '4 hours' where id = m.id;
      elsif public.versus_now() >= m.ready_at then
        perform public.versus_begin(m.id);
      end if;
    elsif public.versus_now() >= m.closes_at then
      update public.versus_matches set void = true, done_at = public.versus_now() where id = m.id;
    end if;
  end loop;
end $$;

-- join the queue: the waiting lobby nearest your rating, or a new one. One waiting lobby of each kind at a time
create or replace function public.versus_queue(p_format text, p_size text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); n integer; r integer; taken integer; found_id uuid;
begin
  if p_format not in ('kit', 'pro') or p_size not in ('duel', 'group') or p_format is null or p_size is null then
    raise exception 'bad_queue';
  end if;
  n := case p_size when 'duel' then 2 else 12 end;
  perform public.versus_sweep();
  select q.id into found_id from public.versus_matches q join public.versus_entries e on e.match_id = q.id and e.user_id = me
   where q.started_at is null and q.done_at is null and q.format = p_format and q.seats = n limit 1;
  if found_id is not null then return found_id; end if;
  if (select count(*) from public.versus_matches q join public.versus_entries e on e.match_id = q.id and e.user_id = me
       where q.cup is null and q.done_at is null) >= 8 then
    raise exception 'too_many_matches';
  end if;

  select rating into r from public.versus_players where user_id = me;
  select q.id into found_id
    from public.versus_matches q
    cross join lateral (select avg(p.rating) as rating from public.versus_entries e
                          join public.versus_players p using (user_id) where e.match_id = q.id) a
   where q.started_at is null and q.done_at is null and q.cup is null and q.format = p_format and q.seats = n
   order by abs(a.rating - r), q.made_at limit 1;

  if found_id is null then
    insert into public.versus_matches (host, format, class, shots, seats, seed, made_at, closes_at)
    values (me, p_format, public.versus_class(), 10, n,
            floor(random() * 2147483647)::integer, public.versus_now(), public.versus_now() + interval '7 days')
    returning id into found_id;
  end if;
  insert into public.versus_entries (match_id, user_id, accepted) values (found_id, me, true);
  select count(*) into taken from public.versus_entries where match_id = found_id;
  if taken >= n then
    perform public.versus_begin(found_id);
  elsif n > 2 and taken >= 3 then
    update public.versus_matches set ready_at = coalesce(ready_at, public.versus_now() + interval '4 hours') where id = found_id;
  end if;
  return found_id;
end $$;

-- stepping out of a queue. Once a lobby has filled, the match stands
create or replace function public.versus_leave(p_match uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); m public.versus_matches%rowtype;
begin
  perform pg_advisory_xact_lock(hashtext('public.versus_queue'));
  select * into m from public.versus_matches where id = p_match for update;
  if not found or m.done_at is not null then raise exception 'match_closed'; end if;
  if m.cup is not null or m.started_at is not null then raise exception 'cannot_leave'; end if;
  delete from public.versus_entries where match_id = m.id and user_id = me;
  if not found then raise exception 'cannot_leave'; end if;
  if not exists (select 1 from public.versus_entries where match_id = m.id) then
    delete from public.versus_matches where id = m.id;
  else
    if m.host = me then
      update public.versus_matches set host = (select user_id from public.versus_entries where match_id = m.id limit 1) where id = m.id;
    end if;
    -- back under 3: the countdown stops until somebody else joins
    if (select count(*) from public.versus_entries where match_id = m.id) < 3 then
      update public.versus_matches set ready_at = null where id = m.id;
    end if;
  end if;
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
  if m.started_at is null then raise exception 'not_started'; end if;
  if mine.posted_at is not null then raise exception 'already_shot'; end if;
  if mine.device is not null and mine.device <> p_device then raise exception 'started_elsewhere'; end if;
  if coalesce(char_length(p_device), 0) not between 8 and 64 then raise exception 'bad_device'; end if;
  update public.versus_entries set device = p_device where match_id = m.id and user_id = me;
  return jsonb_build_object('id', m.id, 'format', m.format, 'kit', m.kit, 'class', m.class, 'shots', m.shots, 'seed', m.seed, 'cup', m.cup, 'bracket', m.cup_bracket);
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
  select c.total, c.tens into total, tens from public.versus_card(p_card, m.shots) c;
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
  for due in select id from public.versus_matches where done_at is null and started_at is not null and closes_at <= public.versus_now()
             order by closes_at limit 200 loop
    perform public.versus_settle(due);
  end loop;
  perform public.versus_sweep();
  perform public.versus_cup_turn();

  return jsonb_build_object(
    'now', public.versus_now(),
    'class', public.versus_class(),
    'week', public.versus_class(),      -- the old name, for a page still open from before
    'turns', public.versus_class_ends(),
    -- how many are waiting in each queue, and when a group that has enough will start
    'queues', coalesce((
      select jsonb_object_agg(q.format || ':' || case when q.seats = 2 then 'duel' else 'group' end,
                              jsonb_build_object('waiting', q.n, 'starts', q.starts))
        from (select w.format, w.seats, count(*) as n, min(w.ready_at) as starts
                from public.versus_matches w join public.versus_entries e on e.match_id = w.id
               where w.started_at is null and w.done_at is null and w.cup is null
               group by w.format, w.seats) q), '{}'),
    'cup', public.versus_cup_view(me),
    'series', public.versus_series_view(me),
    'me', (select jsonb_build_object('id', p.user_id, 'rating', p.rating, 'played', p.played, 'won', p.won)
             from public.versus_players p where p.user_id = me),
    'matches', coalesce((
      select jsonb_agg(q.row order by q.over, q.at) from (
        select (m.done_at is not null) as over,
               case when m.done_at is null then extract(epoch from m.closes_at) else -extract(epoch from m.done_at) end as at,
               jsonb_build_object('id', m.id, 'host', m.host, 'format', m.format, 'kit', m.kit, 'class', m.class,
                 'shots', m.shots, 'seats', m.seats, 'started', m.started_at is not null, 'closes', m.closes_at, 'done', m.done_at is not null,
                 'void', m.void, 'cup', m.cup, 'bracket', m.cup_bracket, 'round', m.cup_round,
                 'size', (select c.size from public.versus_cups c where c.month = m.cup and c.bracket = m.cup_bracket), 'entries', (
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
    'top', coalesce((
      select jsonb_agg(jsonb_build_object('id', q.user_id, 'name', q.name, 'rating', q.rating, 'played', q.played, 'won', q.won)
                       order by q.rating desc, q.won desc, q.name)
        from (select * from public.versus_players where played > 0 order by rating desc, won desc, name limit 50) q), '[]'));
end $$;

-- ---------------------------------------------------------------------------
-- The month: a World Championship and a team series
-- ---------------------------------------------------------------------------
-- The championship is a knock-out: enter in the first week, then two days a round, one series of 10 at 10 m with a
-- kit drawn for each tie. Each tie is a match like any other, so it counts for ratings. Whoever wins the month's
-- first bracket is World Champion for the month after. Those who missed it wait for a catch-up bracket, which opens
-- when a round ends, at most two a week. Catch-up brackets count for ratings and crown nobody.
create table if not exists public.versus_cups (
  month integer not null,             -- 202702
  bracket smallint not null default 0,
  seed integer not null,
  opens timestamptz not null,         -- when round one opens
  size smallint,                      -- places in the draw, a power of two, once it's made
  round smallint not null default 0,  -- the round being shot; 0 before the draw
  champion uuid references auth.users (id) on delete set null,   -- whoever won this bracket
  done boolean not null default false,
  primary key (month, bracket)
);
create table if not exists public.versus_cup_entries (
  month integer not null,
  bracket smallint not null default 0,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  seed_no smallint,
  primary key (month, bracket, user_id),
  foreign key (month, bracket) references public.versus_cups (month, bracket) on delete cascade
);
create table if not exists public.versus_cup_waiting (
  month integer not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (month, user_id)
);
create table if not exists public.versus_ties (
  month integer not null,
  bracket smallint not null default 0,
  round smallint not null,
  slot smallint not null,
  a uuid references auth.users (id) on delete set null,
  b uuid references auth.users (id) on delete set null,
  match_id uuid references public.versus_matches (id) on delete set null,
  winner uuid references auth.users (id) on delete set null,
  primary key (month, bracket, round, slot),
  foreign key (month, bracket) references public.versus_cups (month, bracket) on delete cascade
);
-- The team series: two rounds a week, Monday to Wednesday and Thursday to Sunday, one card for each member.
-- A career team has one player, whose computer teammates shoot when they do
create table if not exists public.versus_team_cards (
  round date not null,                -- the day the round opened
  user_id uuid not null references auth.users (id) on delete cascade,
  club_id uuid references public.clubs (id) on delete cascade,  -- empty for a career team
  device text not null,
  posted_at timestamptz,
  score numeric(7, 3),
  inners smallint,
  card jsonb,
  mates jsonb,                        -- a career team: who shot beside them, and what they shot
  gone boolean not null default false, -- a career team's card, struck out when its player joined a player club
  primary key (round, user_id)
);
alter table public.versus_team_cards alter column club_id drop not null;
alter table public.versus_team_cards add column if not exists mates jsonb;
alter table public.versus_team_cards add column if not exists gone boolean not null default false;

-- The team a career is on, when it isn't a player club. One for each account, whatever it's called this season:
-- moving between career teams renames it and keeps its results. Leaving takes it off the table until they're back
-- on one, and joining a player club strikes out this month's cards for good. Finished months keep what they had.
create table if not exists public.versus_crews (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  left_at timestamptz                  -- empty while they're on it
);

-- A career can be in a player club's member list and no longer on that team (it changed teams, or started over), so
-- the game says which team it's on (versus_side) and membership alone doesn't decide who a card counts for
alter table public.versus_crews add column if not exists on_club boolean not null default false;

-- cards taken back so they could be shot again. Kept as they were; nothing counts them
create table if not exists public.versus_team_voided (
  round date not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  was jsonb not null,
  voided_at timestamptz not null default now(),
  primary key (round, user_id)
);

-- cards are scored to a thousandth; this widens the columns where an earlier run of this file made them narrower
alter table public.versus_entries alter column score type numeric(7, 3);
alter table public.versus_team_cards alter column score type numeric(7, 3);

alter table public.versus_cups enable row level security;
alter table public.versus_cup_entries enable row level security;
alter table public.versus_cup_waiting enable row level security;
alter table public.versus_ties enable row level security;
alter table public.versus_team_cards enable row level security;
alter table public.versus_crews enable row level security;
alter table public.versus_team_voided enable row level security;
revoke all on public.versus_cups, public.versus_cup_entries, public.versus_cup_waiting, public.versus_ties, public.versus_team_cards,
  public.versus_crews, public.versus_team_voided from public, anon, authenticated;

create or replace function public.versus_month_start(m integer) returns timestamptz
language sql stable set search_path = '' as $$ select make_timestamptz(m / 100, m % 100, 1, 0, 0, 0, 'UTC') $$;
create or replace function public.versus_month_before(m integer) returns integer
language sql stable set search_path = '' as $$ select public.versus_month(public.versus_month_start(m) - interval '1 day') $$;
-- in the main bracket round 1 opens on the 8th, and each round lasts two days. The first one, January 2027, opens
-- on the 4th so nobody waits a week for the launch month
create or replace function public.versus_cup_opens(m integer, r integer) returns timestamptz
language sql stable set search_path = '' as $$
  select public.versus_month_start(m) + make_interval(hours => 24 * (case when m = 202701 then 3 else 7 end + 2 * (r - 1)))
$$;
-- when catch-up brackets can open: each time a round ends, every other day up to the 24th
create or replace function public.versus_cup_slots(m integer) returns setof timestamptz
language sql stable set search_path = '' as $$
  select public.versus_cup_opens(m, k) from generate_series(2, case when m = 202701 then 11 else 9 end) k
$$;
-- January's bracket may already be on file with the old opening day. Once it has been drawn this does nothing
update public.versus_cups set opens = public.versus_cup_opens(month, 1) where month = 202701 and bracket = 0 and round = 0;
-- no more than two open in one week, Monday to Sunday (UTC)
create or replace function public.versus_cup_room(moment timestamptz) returns boolean
language sql stable security definer set search_path = '' as $$
  select count(*) < 2 from public.versus_cups c
   where c.bracket > 0 and date_trunc('week', c.opens at time zone 'UTC') = date_trunc('week', moment at time zone 'UTC')
$$;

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
create or replace function public.versus_cup_round(p_month integer, p_bracket integer, p_round integer) returns void
language plpgsql security definer set search_path = '' as $$
declare c public.versus_cups%rowtype; o integer[]; i integer; pa uuid; pb uuid; made uuid;
begin
  select * into c from public.versus_cups where month = p_month and bracket = p_bracket;
  o := public.versus_draw(c.size);
  for i in 1 .. c.size / (2 ^ p_round)::integer loop
    if p_round = 1 then
      select user_id into pa from public.versus_cup_entries where month = p_month and bracket = p_bracket and seed_no = o[2 * i - 1];
      select user_id into pb from public.versus_cup_entries where month = p_month and bracket = p_bracket and seed_no = o[2 * i];
    else
      select winner into pa from public.versus_ties where month = p_month and bracket = p_bracket and round = p_round - 1 and slot = 2 * i - 1;
      select winner into pb from public.versus_ties where month = p_month and bracket = p_bracket and round = p_round - 1 and slot = 2 * i;
    end if;
    made := null;
    if pa is not null and pb is not null then
      insert into public.versus_matches (host, format, kit, class, shots, seats, seed, started_at, closes_at, cup, cup_round, cup_bracket)
      values (pa, 'kit', 1 + floor(random() * 3)::integer, 'ar10', 10, 2, ((c.seed::bigint + p_round) % 2147483647)::integer,
              public.versus_now(), c.opens + make_interval(hours => 48 * p_round), p_month, p_round, p_bracket)
      returning id into made;
      insert into public.versus_entries (match_id, user_id, accepted) values (made, pa, true), (made, pb, true);
    end if;
    insert into public.versus_ties (month, bracket, round, slot, a, b, match_id, winner)
    values (p_month, p_bracket, p_round, i, pa, pb, made, case when made is null then coalesce(pa, pb) end)
    on conflict do nothing;
  end loop;
  update public.versus_cups set round = p_round where month = p_month and bracket = p_bracket;
end $$;

-- once a round has ended, two or more who were waiting get a bracket of their own, if the week has room. It opens
-- when somebody first looks, so they always have the full two days for round one
create or replace function public.versus_cup_late() returns void
language plpgsql security definer set search_path = '' as $$
declare m integer := public.versus_month(); due timestamptz; k integer;
begin
  select t into due from public.versus_cup_slots(m) t where t <= public.versus_now() order by t desc limit 1;
  if due is null or exists (select 1 from public.versus_cups where month = m and bracket > 0 and opens >= due)
     or not public.versus_cup_room(public.versus_now())
     or (select count(*) from public.versus_cup_waiting where month = m and joined_at < due) < 2 then
    return;
  end if;
  select coalesce(max(bracket), 0) + 1 into k from public.versus_cups where month = m;
  insert into public.versus_cups (month, bracket, seed, opens)
    values (m, k, floor(random() * 2000000000)::integer, public.versus_now());
  insert into public.versus_cup_entries (month, bracket, user_id, joined_at)
    select m, k, user_id, joined_at from public.versus_cup_waiting where month = m and joined_at < due;
  delete from public.versus_cup_waiting where month = m and joined_at < due;
end $$;

-- moves every championship on to where the clock says it should be. Nothing runs on a timer: the first player
-- to look does the work
create or replace function public.versus_cup_turn() returns void
language plpgsql security definer set search_path = '' as $$
declare c public.versus_cups%rowtype; n integer; t record; over boolean;
begin
  perform pg_advisory_xact_lock(hashtext('public.versus_cup'));
  insert into public.versus_cups (month, bracket, seed, opens)
    values (public.versus_month(), 0, floor(random() * 2000000000)::integer, public.versus_cup_opens(public.versus_month(), 1))
    on conflict do nothing;
  perform public.versus_cup_late();
  for c in select * from public.versus_cups where not done order by month, bracket loop
    if c.round = 0 then
      continue when public.versus_now() < c.opens;
      select count(*) into n from public.versus_cup_entries where month = c.month and bracket = c.bracket;
      if n < 2 then
        update public.versus_cups set done = true where month = c.month and bracket = c.bracket;
        continue;
      end if;
      perform public.versus_turn();
      update public.versus_cup_entries e set seed_no = q.n
        from (select x.user_id, row_number() over (order by p.rating desc, x.joined_at, x.user_id) as n
                from public.versus_cup_entries x join public.versus_players p using (user_id)
               where x.month = c.month and x.bracket = c.bracket) q
       where e.month = c.month and e.bracket = c.bracket and e.user_id = q.user_id;
      c.size := 2;
      while c.size < n loop c.size := c.size * 2; end loop;
      update public.versus_cups set size = c.size where month = c.month and bracket = c.bracket;
      perform public.versus_cup_round(c.month, c.bracket, 1);
      c.round := 1;
    end if;
    loop
      over := public.versus_now() >= c.opens + make_interval(hours => 48 * c.round);
      for t in select * from public.versus_ties where month = c.month and bracket = c.bracket and round = c.round and match_id is not null loop
        if over then perform public.versus_settle(t.match_id); end if;
        -- level cards go to the better seed; if neither was shot, neither goes on
        update public.versus_ties set winner = (
          select e.user_id from public.versus_entries e
            join public.versus_cup_entries s on s.month = c.month and s.bracket = c.bracket and s.user_id = e.user_id
           where e.match_id = t.match_id and e.place = 1 order by s.seed_no limit 1)
         where month = c.month and bracket = c.bracket and round = c.round and slot = t.slot;
      end loop;
      exit when not over;
      if (2 ^ c.round)::integer >= c.size then
        update public.versus_cups set done = true,
          champion = (select winner from public.versus_ties
                       where month = c.month and bracket = c.bracket and round = c.round and slot = 1)
         where month = c.month and bracket = c.bracket;
        exit;
      end if;
      perform public.versus_cup_round(c.month, c.bracket, c.round + 1);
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
    delete from public.versus_cup_entries where month = m and bracket = 0 and user_id = me;
    return true;
  end if;
  if (select count(*) from public.versus_cup_entries where month = m and bracket = 0 and user_id <> me) >= 64 then
    raise exception 'cup_full';
  end if;
  insert into public.versus_cup_entries (month, bracket, user_id, joined_at) values (m, 0, me, public.versus_now())
    on conflict do nothing;
  return true;
end $$;

-- in a bracket that has been drawn this month. One each: a catch-up bracket is for those who missed the first
create or replace function public.versus_cup_drawn(who uuid, m integer) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.versus_cup_entries e
                   join public.versus_cups c on c.month = e.month and c.bracket = e.bracket
                  where e.month = m and e.user_id = who and (c.size is not null or c.bracket > 0))
$$;

-- the list for the next catch-up bracket
create or replace function public.versus_cup_wait(p_join boolean default true) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); m integer := public.versus_month();
begin
  perform public.versus_cup_turn();
  if not p_join then
    delete from public.versus_cup_waiting where month = m and user_id = me;
    return true;
  end if;
  if public.versus_now() < public.versus_cup_opens(m, 1) then raise exception 'not_yet'; end if;
  if public.versus_cup_drawn(me, m) then raise exception 'already_in'; end if;
  if not exists (select 1 from public.versus_cup_slots(m) t where t > public.versus_now() and public.versus_cup_room(t)) then
    raise exception 'cup_closed';
  end if;
  if (select count(*) from public.versus_cup_waiting where month = m and user_id <> me) >= 64 then
    raise exception 'cup_full';
  end if;
  insert into public.versus_cup_waiting (month, user_id, joined_at) values (m, me, public.versus_now())
    on conflict do nothing;
  return true;
end $$;

create or replace function public.versus_who(p_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', p.user_id, 'name', p.name) from public.versus_players p where p.user_id = p_id
$$;

create or replace function public.versus_cup_draw(p_month integer, p_bracket integer) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('round', t.round, 'slot', t.slot, 'a', public.versus_who(t.a), 'b', public.versus_who(t.b),
           'winner', t.winner, 'done', t.match_id is null or m.done_at is not null,
           'sa', case when m.done_at is not null then (select e.score from public.versus_entries e where e.match_id = m.id and e.user_id = t.a) end,
           'sb', case when m.done_at is not null then (select e.score from public.versus_entries e where e.match_id = m.id and e.user_id = t.b) end)
         order by t.round desc, t.slot), '[]')
    from public.versus_ties t left join public.versus_matches m on m.id = t.match_id
   where t.month = p_month and t.bracket = p_bracket
$$;

-- the draw as it would be if it were made now, so the bracket fills in as shooters join: the same seeding as the
-- real one, with open places where more can still come. p_waiting: the list for the next catch-up bracket instead
create or replace function public.versus_cup_preview(p_month integer, p_waiting boolean) returns jsonb
language sql stable security definer set search_path = '' as $$
  with field as (
    select x.user_id, row_number() over (order by p.rating desc, x.joined_at, x.user_id) as n
      from (select user_id, joined_at from public.versus_cup_entries where not p_waiting and month = p_month and bracket = 0
            union all
            select user_id, joined_at from public.versus_cup_waiting where p_waiting and month = p_month) x
      join public.versus_players p using (user_id)
  ), sized as (
    select v.k as size from (values (2), (4), (8), (16), (32), (64)) v (k)
     where v.k >= (select count(*) from field) and exists (select 1 from field)
     order by v.k limit 1
  ), pairs as (
    select (o.ord + 1) / 2 as slot, array_agg(f.user_id order by o.ord) as two
      from sized s
      cross join lateral unnest(public.versus_draw(s.size)) with ordinality as o (seed_no, ord)
      left join field f on f.n = o.seed_no
     group by 1
  )
  select jsonb_build_object(
    'size', coalesce((select size from sized), 0),
    'ties', coalesce((select jsonb_agg(jsonb_build_object('round', 1, 'slot', slot,
                        'a', public.versus_who(two[1]), 'b', public.versus_who(two[2])) order by slot) from pairs), '[]'))
$$;

create or replace function public.versus_cup_view(me uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'month', c.month, 'round', c.round, 'size', c.size, 'done', c.done,
    'entry_closes', c.opens,
    'round_closes', case when c.round > 0 then c.opens + make_interval(hours => 48 * c.round) end,
    'entered', (select count(*) from public.versus_cup_entries e where e.month = c.month and e.bracket = 0),
    'mine', exists (select 1 from public.versus_cup_entries e where e.month = c.month and e.bracket = 0 and e.user_id = me),
    'champion', public.versus_who(c.champion),
    'holder', (select public.versus_who(h.champion) from public.versus_cups h
                where h.month = public.versus_month_before(c.month) and h.bracket = 0 and h.done),
    'ties', public.versus_cup_draw(c.month, 0),
    'preview', case when c.round = 0 and not c.done then public.versus_cup_preview(c.month, false) end,
    'next_draw', case when c.round > 0 or c.done then public.versus_cup_preview(c.month, true) end,
    -- catch-up brackets: this month's, and any from before still being shot
    'late', coalesce((
      select jsonb_agg(jsonb_build_object('month', l.month, 'bracket', l.bracket, 'round', l.round, 'size', l.size, 'done', l.done,
               'closes', l.opens + make_interval(hours => 48 * l.round), 'winner', public.versus_who(l.champion),
               'mine', exists (select 1 from public.versus_cup_entries e where e.month = l.month and e.bracket = l.bracket and e.user_id = me),
               'ties', public.versus_cup_draw(l.month, l.bracket))
             order by l.month desc, l.bracket desc)
        from public.versus_cups l where l.bracket > 0 and l.size is not null and (l.month = c.month or not l.done)), '[]'),
    'waiting', (select count(*) from public.versus_cup_waiting w where w.month = c.month),
    'waiting_mine', exists (select 1 from public.versus_cup_waiting w where w.month = c.month and w.user_id = me),
    'can_wait', public.versus_now() >= c.opens and not public.versus_cup_drawn(me, c.month)
                and exists (select 1 from public.versus_cup_slots(c.month) t where t > public.versus_now() and public.versus_cup_room(t)),
    'next_late', (select min(t) from public.versus_cup_slots(c.month) t
                   where t > public.versus_now() and public.versus_cup_room(t)))
    from public.versus_cups c where c.month = public.versus_month() and c.bracket = 0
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
-- A round counts for the month it starts in. The first one opened on New Year's Eve and counts for January
create or replace function public.versus_team_month(r date) returns integer
language sql stable set search_path = '' as $$
  select case when r = date '2026-12-31' then 202701 else to_char(r, 'YYYYMM')::integer end
$$;

-- The month's table. In each finished round a team's three best cards count; the best of N teams takes N points,
-- the next N - 1, and so on. Level on points: team average, then the lowest shooter's average, then the highest's.
-- Player clubs and career teams are in it together. A career team's cards are its player's and its teammates'
create or replace function public.versus_team_table(p_month integer) returns jsonb
language sql stable security definer set search_path = '' as $$
  with counted as (
    select t.round, coalesce(t.club_id, t.user_id) as team, t.user_id, t.score, t.inners, t.posted_at, t.mates, t.club_id is null as career
      from public.versus_team_cards t
      left join public.versus_crews w on w.user_id = t.user_id and t.club_id is null
     where t.posted_at is not null and public.versus_team_month(t.round) = p_month
       and public.versus_team_ends(t.round) <= public.versus_now()
       -- a career team counts unless it was left before the month was out
       and (t.club_id is not null or not t.gone and (w.left_at is null or public.versus_month(w.left_at) > p_month))
  ), shot as (
    select round, team, user_id, 0 as mate, score, inners, posted_at from counted
    union all
    select c.round, c.team, c.user_id, k.n::integer, (k.x ->> 'score')::numeric, (k.x ->> 'inners')::smallint, c.posted_at
      from counted c cross join lateral jsonb_array_elements(c.mates) with ordinality as k (x, n)
     where c.career
  ), cards as (
    select *, row_number() over (partition by round, team order by score desc, inners desc, posted_at, mate) as n from shot
  ), rounds as (
    select round, team, sum(score) filter (where n <= 3) as total, sum(inners) filter (where n <= 3) as inners
      from cards group by round, team
  ), placed as (
    select team, count(*) over (partition by round) - rank() over (partition by round order by total desc, inners desc) + 1 as points
      from rounds
  ), points as (
    select team, sum(points)::integer as points, count(*)::integer as rounds from placed group by team
  ), shooters as (
    select team, user_id, mate, avg(score) / 10 as av from cards group by team, user_id, mate
  ), marks as (
    select team, min(av) as low, max(av) as high from shooters group by team
  ), whole as (
    select team, avg(score) / 10 as av from cards group by team
  )
  select coalesce(jsonb_agg(jsonb_build_object('club', p.team, 'name', coalesce(c.name, w.name),
           'by', case when c.id is null then v.name end, 'points', p.points, 'rounds', p.rounds,
           'avg', round(t.av, 3), 'low', round(k.low, 3), 'high', round(k.high, 3))
         order by p.points desc, t.av desc, k.low desc, k.high desc, coalesce(c.name, w.name)), '[]')
    from points p join whole t using (team) join marks k using (team)
    left join public.clubs c on c.id = p.team
    left join public.versus_crews w on w.user_id = p.team
    left join public.versus_players v on v.user_id = p.team
   where c.id is not null or w.user_id is not null
$$;

-- Which team the career shoots for, told by the game whenever it changes: a generated team by its current name,
-- its player club (p_club), or neither. True if the career now has a team
create or replace function public.versus_side(p_name text, p_club boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); called text := nullif(btrim(left(btrim(coalesce(p_name, '')), 40)), '');
        club text;
begin
  select coalesce(nullif(btrim(left(c.name, 40)), ''), 'Club') into club
    from public.club_members m join public.clubs c on c.id = m.club_id where m.user_id = me;
  if p_club then
    if club is null then return false; end if;
    -- as on joining: a career team's cards from this month go. The team keeps its name for finished months
    update public.versus_team_cards set gone = true
     where user_id = me and club_id is null and public.versus_team_month(round) >= public.versus_month();
    insert into public.versus_crews (user_id, name, on_club) values (me, club, true)
      on conflict (user_id) do update set on_club = true, left_at = null;
    return true;
  end if;
  if called is null then
    -- no team. An account that's still in a club needs that written down, or the club would claim its cards
    if club is not null then
      insert into public.versus_crews (user_id, name, left_at) values (me, club, public.versus_now())
        on conflict (user_id) do nothing;
    end if;
    update public.versus_crews set left_at = coalesce(left_at, public.versus_now()), on_club = false where user_id = me;
    return false;
  end if;
  -- back after a month they weren't there to finish: that month's table stays as it ended, without them
  update public.versus_team_cards t set gone = true from public.versus_crews w
   where w.user_id = me and t.user_id = me and t.club_id is null and public.versus_month(w.left_at) < public.versus_month()
     and public.versus_team_month(t.round) = public.versus_month(w.left_at) and w.left_at is not null;
  insert into public.versus_crews (user_id, name) values (me, called)
    on conflict (user_id) do update set name = excluded.name, left_at = null, on_club = false;
  return true;
end $$;

-- what pages from before 2.0.0.5 call
create or replace function public.versus_crew(p_name text) returns boolean
language sql security definer set search_path = '' as $$ select public.versus_side(p_name, false) $$;

-- joining a player club takes the career team off the table at once, and puts the career on the club
create or replace function public.versus_crew_left() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.versus_crews set on_club = true, left_at = null where user_id = new.user_id;
  update public.versus_team_cards set gone = true
   where user_id = new.user_id and club_id is null and public.versus_team_month(round) >= public.versus_month();
  return new;
end $$;
drop trigger if exists versus_crew_left on public.club_members;
create trigger versus_crew_left after insert on public.club_members
  for each row execute function public.versus_crew_left();

-- A computer teammate's card. Their day is set by the pace handed in and how they compare with their player
create or replace function public.versus_gauss() returns numeric
language sql volatile set search_path = '' as $$
  select (sqrt(-2 * ln(1 - random())) * cos(2 * pi() * random()))::numeric
$$;
create or replace function public.versus_mate(p_mate jsonb, p_pace numeric) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare today numeric := p_pace + coalesce((p_mate ->> 'e')::numeric, 0) + .08 * public.versus_gauss();
        shot numeric; total numeric := 0; tens integer := 0;
begin
  for i in 1 .. 10 loop
    shot := round(greatest(0, least(10.999, today + .3 * public.versus_gauss())), 3);
    total := total + shot;
    tens := tens + (shot >= 10.4)::integer;
  end loop;
  return p_mate || jsonb_build_object('score', total, 'inners', tens);
end $$;

-- p_team says which side the career is on: {"club": true} for its player club, or for a generated team
-- {"name": ..., "mates": [{"n": name, "e": how much better than you, in rings a shot}]}. Pages from before 2.0.0.5
-- say nothing when they take the account to be on its club
drop function if exists public.versus_team_start(text);
create or replace function public.versus_team_start(p_device text, p_team jsonb default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); club uuid; r date := public.versus_team_round(); mine public.versus_team_cards%rowtype;
        beside jsonb;
begin
  select club_id into club from public.club_members where user_id = me;
  if coalesce(char_length(p_device), 0) not between 8 and 64 then raise exception 'bad_device'; end if;
  if p_team is null or coalesce(p_team -> 'club' = 'true'::jsonb, false) then
    if club is null then raise exception 'no_team'; end if;
    if p_team is not null then perform public.versus_side(null, true); end if;
  else
    if not public.versus_side(p_team ->> 'name', false) then raise exception 'no_team'; end if;
    club := null;
    -- three line up beside you, none more than a quarter of a ring a shot better or worse
    select coalesce(jsonb_agg(jsonb_build_object('n', coalesce(nullif(btrim(left(q.x ->> 'n', 28)), ''), 'Teammate'),
             'e', greatest(-.25, least(.25, case when jsonb_typeof(q.x -> 'e') = 'number' then (q.x ->> 'e')::numeric else 0 end)))
             order by q.k), '[]')
      into beside
      from jsonb_array_elements(case when jsonb_typeof(p_team -> 'mates') = 'array' then p_team -> 'mates' else '[]'::jsonb end)
           with ordinality as q (x, k)
     where q.k <= 3;
  end if;
  insert into public.versus_team_cards (round, user_id, club_id, device, mates) values (r, me, club, p_device, beside)
    on conflict (round, user_id) do update set club_id = excluded.club_id, mates = excluded.mates, gone = false
    where versus_team_cards.posted_at is null and versus_team_cards.device = excluded.device;
  select * into mine from public.versus_team_cards where round = r and user_id = me;
  if mine.posted_at is not null then raise exception 'already_shot'; end if;
  if mine.device <> p_device then raise exception 'started_elsewhere'; end if;
  return jsonb_build_object('id', 'team:' || r, 'team', r, 'format', 'kit', 'kit', public.versus_team_kit(r), 'class', 'ar10', 'shots', 10,
                            'seed', abs(hashtext('team:' || r) % 2000000000));
end $$;

create or replace function public.versus_team_post(p_round date, p_device text, p_card jsonb) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); mine public.versus_team_cards%rowtype; total numeric; tens integer;
        pace numeric; usual numeric; beside jsonb;
begin
  select * into mine from public.versus_team_cards where round = p_round and user_id = me for update;
  if not found or mine.device <> p_device then raise exception 'started_elsewhere'; end if;
  if mine.posted_at is not null then raise exception 'already_shot'; end if;
  if public.versus_now() >= public.versus_team_ends(p_round) then raise exception 'match_closed'; end if;
  select c.total, c.tens into total, tens from public.versus_card(p_card, 10) c;
  -- Career teammates shoot now. Their pace is your card, pulled halfway toward what a computer shooter would do with
  -- the round's kit but never more than .3 a shot from yours: they can't carry you, or be left far behind
  if mine.club_id is null then
    usual := 7.9 + .026 * (array[45, 60, 80])[public.versus_team_kit(p_round)];
    pace := total / 10 + greatest(-.3, least(.3, (usual - total / 10) / 2));
    select coalesce(jsonb_agg(public.versus_mate(q.m, pace) order by q.k), '[]') into beside
      from jsonb_array_elements(coalesce(mine.mates, '[]')) with ordinality as q (m, k);
  end if;
  update public.versus_team_cards set posted_at = public.versus_now(), score = total, inners = tens, card = p_card, mates = beside
   where round = p_round and user_id = me;
  return true;
end $$;

-- each round's kit is drawn from its date, so every team in it shoots the same one
create or replace function public.versus_team_kit(r date) returns integer
language sql immutable set search_path = '' as $$ select 1 + abs(hashtext('kit:' || r::text) % 3) $$;

create or replace function public.versus_series_view(me uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  with mine as (
    select (select club_id from public.club_members where user_id = me) as member,
           w.user_id is not null as told, w.name, w.on_club, w.left_at
      from (select 1) as one left join public.versus_crews w on w.user_id = me
  ), now as (
    select public.versus_team_round() as round, public.versus_month() as month,
           -- the player club if the career is on it; until the game has said, membership stands
           case when not told or on_club and left_at is null then member end as club,
           case when told and not on_club and left_at is null then name end as crew
      from mine
  ), before as (
    select public.versus_month_before(n.month) as month from now n
  )
  select jsonb_build_object(
    'round', n.round, 'kit', public.versus_team_kit(n.round), 'closes', public.versus_team_ends(n.round), 'month', n.month,
    -- 'club' is your team in the table: a player club, or else the career team, which goes by your own id
    'player', n.club is not null, 'crew', case when n.club is null then n.crew end,
    'club', coalesce(n.club, case when n.crew is not null then me end),
    'shot', exists (select 1 from public.versus_team_cards t where t.round = n.round and t.user_id = me and t.posted_at is not null),
    -- this round's card was set aside, to be shot again
    'reshoot', exists (select 1 from public.versus_team_voided v where v.round = n.round and v.user_id = me),
    'cards', coalesce((
      select jsonb_agg(q.x order by q.score desc nulls last, q.name) from (
        select t.score, p.name, jsonb_build_object('id', t.user_id, 'name', p.name, 'posted', t.posted_at is not null, 'score', t.score) as x
          from public.versus_team_cards t join public.versus_players p using (user_id)
         where t.round = n.round
           and (t.club_id = n.club or n.club is null and t.club_id is null and t.user_id = me and not t.gone)
        union all
        -- the teammates who shot beside you
        select (k.x ->> 'score')::numeric, k.x ->> 'n',
               jsonb_build_object('name', k.x ->> 'n', 'posted', true, 'score', (k.x ->> 'score')::numeric, 'mate', true)
          from public.versus_team_cards t cross join lateral jsonb_array_elements(t.mates) as k (x)
         where n.club is null and t.round = n.round and t.user_id = me and t.club_id is null and not t.gone and t.posted_at is not null
      ) q), '[]'),
    'table', public.versus_team_table(n.month),
    -- last month's champions, once its last round has closed
    'holder', case when public.versus_now() >= public.versus_team_ends(
                     public.versus_team_round(public.versus_month_start(n.month) - interval '1 second'))
              then public.versus_team_table(b.month) -> 0 end)
    from now n cross join before b
$$;

revoke all on function
  public.versus_card(jsonb, integer), public.versus_month_start(integer), public.versus_month_before(integer),
  public.versus_cup_opens(integer, integer), public.versus_draw(integer), public.versus_cup_round(integer, integer, integer),
  public.versus_cup_slots(integer), public.versus_cup_room(timestamptz), public.versus_cup_late(), public.versus_cup_drawn(uuid, integer),
  public.versus_cup_draw(integer, integer), public.versus_cup_preview(integer, boolean), public.versus_cup_wait(boolean),
  public.versus_cup_turn(), public.versus_cup_join(boolean), public.versus_who(uuid), public.versus_cup_view(uuid),
  public.versus_team_round(timestamptz), public.versus_team_ends(date), public.versus_team_month(date), public.versus_team_table(integer),
  public.versus_team_start(text, jsonb), public.versus_team_post(date, text, jsonb), public.versus_series_view(uuid), public.versus_team_kit(date),
  public.versus_side(text, boolean), public.versus_crew(text), public.versus_crew_left(), public.versus_gauss(), public.versus_mate(jsonb, numeric),
  public.versus_now(), public.versus_month(timestamptz), public.versus_decayed(integer, integer), public.versus_turn(),
  public.versus_settle(uuid), public.versus_player(),
  public.versus_class(), public.versus_class_ends(), public.versus_begin(uuid), public.versus_sweep(), public.versus_queue(text, text),
  public.versus_leave(uuid), public.versus_start(uuid, text), public.versus_post(uuid, text, jsonb), public.versus_list()
  from public, anon, authenticated;
drop function if exists public.versus_week_class();   -- it changed each week: versus_class replaced it
grant execute on function
  public.versus_queue(text, text),
  public.versus_leave(uuid), public.versus_start(uuid, text), public.versus_post(uuid, text, jsonb), public.versus_list(),
  public.versus_cup_wait(boolean), public.versus_cup_join(boolean), public.versus_team_start(text, jsonb), public.versus_team_post(date, text, jsonb),
  public.versus_side(text, boolean), public.versus_crew(text)
  to authenticated;
