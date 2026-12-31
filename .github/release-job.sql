-- Chasing Dots: schedules 2.0's database changes for 11 PM Pacific on December 31 (07:00 UTC January 1), inside the maintenance hour.
-- Run this once, whole, in the Supabase SQL editor. It changes no game data when you run it: it only books the job.
-- At that time the job runs setup.sql, versus.sql and legacy.sql (copied below) and then removes itself.
-- If it fails it leaves nothing half-done and tries again every ten minutes that day.
--   To check it is booked:  select jobname, schedule, active from cron.job;
--   To call it off:         select cron.unschedule('chasingdots-2-0');

create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule('chasingdots-2-0', '*/10 7-23 1 1 *', $cmd$
-- Run this once in the Supabase SQL editor. Running it again is safe.
create table if not exists public.board (
  id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  card jsonb not null check (jsonb_typeof(card) = 'object' and octet_length(card::text) < 1000),
  updated_at timestamptz not null default now()
);

alter table public.board enable row level security;

revoke all on public.board from anon, authenticated;
grant select on public.board to anon, authenticated;
grant insert, update, delete on public.board to authenticated;

drop policy if exists "Anyone can read the board" on public.board;
drop policy if exists "Players add their own score" on public.board;
drop policy if exists "Players change their own score" on public.board;
drop policy if exists "Players remove their own score" on public.board;

create policy "Anyone can read the board" on public.board
  for select to anon, authenticated using (true);
create policy "Players add their own score" on public.board
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "Players change their own score" on public.board
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Players remove their own score" on public.board
  for delete to authenticated using ((select auth.uid()) = id);

-- the time of the last change is set by the database, not by the player
create or replace function public.board_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists board_touch on public.board;
create trigger board_touch before insert or update on public.board
  for each row execute function public.board_touch();

-- Numbers the game can't produce are turned away. This stops the obvious fakes. It can't prove that a score
-- was shot fairly, because every score is worked out on the player's own device
create or replace function public.board_check() returns trigger
language plpgsql set search_path = '' as $$
declare c jsonb := new.card;
begin
  if c ? 'name' and (jsonb_typeof(c -> 'name') <> 'string' or char_length(c ->> 'name') > 18) then
    raise exception 'bad_card: name';
  end if;
  if exists (
    select 1 from (values ('tier', 3), ('age', 99), ('season', 99), ('ovr', 999), ('avg', 11), ('g', 999), ('s', 999), ('b', 999),
      ('worlds', 99), ('titles', 20), ('cold', 18), ('pt', 10000000), ('mx', 35), ('sp', 10), ('jr', 2)) as r (key, top)
    where jsonb_typeof(c -> r.key) <> 'null'
      and case when jsonb_typeof(c -> r.key) <> 'number' then true else (c ->> r.key)::numeric not between 0 and r.top end
  ) then
    raise exception 'bad_card: number';
  end if;
  -- there is one world final a season
  if jsonb_typeof(c -> 'worlds') = 'number' and jsonb_typeof(c -> 'season') = 'number'
     and (c ->> 'worlds')::numeric > (c ->> 'season')::numeric + 1 then
    raise exception 'bad_card: worlds';
  end if;
  -- rifle averages, bests and form are in hundredths of a point a shot (both biathlons are times)
  if jsonb_typeof(c -> 'd') = 'object' and exists (
    select 1 from jsonb_each(c -> 'd') as e, (values (1), (2), (3)) as i (n)
    where e.key not in ('bia', 'sb') and jsonb_typeof(e.value -> i.n) = 'number' and (e.value ->> i.n)::numeric not between 0 and 1100
  ) then
    raise exception 'bad_card: score';
  end if;
  return new;
end $$;

drop trigger if exists board_check on public.board;
create trigger board_check before insert or update on public.board
  for each row execute function public.board_check();

-- ---------------------------------------------------------------------------
-- Player clubs. A player needs to be on the board to be in one, and needs an
-- Overall of 200 to found one. Leaving the board takes you out of your club.
-- ---------------------------------------------------------------------------
create table if not exists public.clubs (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null unique default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 3 and 32),
  color smallint not null default 0 check (color between 0 and 7),
  open boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists clubs_name on public.clubs (lower(name));

create table if not exists public.club_members (
  user_id uuid primary key default auth.uid() references public.board (id) on delete cascade,
  club_id uuid not null references public.clubs (id) on delete cascade,
  joined_at timestamptz not null default now()
);
create index if not exists club_members_club on public.club_members (club_id);

alter table public.clubs enable row level security;
alter table public.club_members enable row level security;
revoke all on public.clubs from anon, authenticated;
revoke all on public.club_members from anon, authenticated;
grant select on public.clubs, public.club_members to anon, authenticated;
grant insert (name, color, open), update (color, open), delete on public.clubs to authenticated;
grant insert (club_id), delete on public.club_members to authenticated;

drop policy if exists "Anyone can see clubs" on public.clubs;
drop policy if exists "A 200 shooter founds a club" on public.clubs;
drop policy if exists "Founders change their club" on public.clubs;
drop policy if exists "Founders close their club" on public.clubs;
drop policy if exists "Anyone can see members" on public.club_members;
drop policy if exists "Players join for themselves" on public.club_members;
drop policy if exists "Players leave and founders remove" on public.club_members;

create policy "Anyone can see clubs" on public.clubs
  for select to anon, authenticated using (true);
create policy "A 200 shooter founds a club" on public.clubs
  for insert to authenticated with check (
    (select auth.uid()) = owner and exists (
      select 1 from public.board b where b.id = owner
        and case when jsonb_typeof(b.card -> 'ovr') = 'number' then (b.card ->> 'ovr')::numeric else 0 end >= 200));
create policy "Founders change their club" on public.clubs
  for update to authenticated using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
create policy "Founders close their club" on public.clubs
  for delete to authenticated using ((select auth.uid()) = owner);

create policy "Anyone can see members" on public.club_members
  for select to anon, authenticated using (true);
create policy "Players join for themselves" on public.club_members
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Players leave and founders remove" on public.club_members
  for delete to authenticated using (
    (select auth.uid()) = user_id
    or exists (select 1 from public.clubs c where c.id = club_id and c.owner = (select auth.uid())));

-- ---------------------------------------------------------------------------
-- Shared perks and scouting. Any member can buy a club's next level of a perk, and everyone in the
-- club gets it. A founder can invite a player, which lets them in even while the club is closed.
-- ---------------------------------------------------------------------------
create table if not exists public.club_perks (
  club_id uuid not null references public.clubs (id) on delete cascade,
  perk text not null,
  level smallint not null,
  bought_by uuid not null default auth.uid(),
  bought_at timestamptz not null default now(),
  primary key (club_id, perk, level)
);
-- which perks there are and how far each goes, set again on every run so a later version can widen it
alter table public.club_perks drop constraint if exists club_perks_perk_check, drop constraint if exists club_perks_level_check;
alter table public.club_perks
  add constraint club_perks_perk_check check (perk in ('scoach','trange','troom','social','pshop','desk','travel','press','lab','suite','planner','gym','mind')),
  add constraint club_perks_level_check check (level between 1 and 6);
create table if not exists public.club_invites (
  club_id uuid not null references public.clubs (id) on delete cascade,
  user_id uuid not null references public.board (id) on delete cascade,
  made_at timestamptz not null default now(),
  primary key (club_id, user_id)
);
alter table public.club_perks enable row level security;
alter table public.club_invites enable row level security;
revoke all on public.club_perks, public.club_invites from public, anon, authenticated;
grant select on public.club_perks to anon, authenticated;
grant insert (club_id, perk, level) on public.club_perks to authenticated; -- levels are only ever added
grant select, delete on public.club_invites to authenticated;
grant insert (club_id, user_id) on public.club_invites to authenticated;

drop policy if exists "Anyone can see club perks" on public.club_perks;
drop policy if exists "Members buy for their club" on public.club_perks;
drop policy if exists "Founder and player see an invite" on public.club_invites;
drop policy if exists "Founders invite" on public.club_invites;
drop policy if exists "Founder withdraws or player declines" on public.club_invites;
create policy "Anyone can see club perks" on public.club_perks
  for select to anon, authenticated using (true);
create policy "Members buy for their club" on public.club_perks
  for insert to authenticated with check (
    bought_by = (select auth.uid()) and exists (
      select 1 from public.club_members m where m.club_id = club_perks.club_id and m.user_id = (select auth.uid())));
create policy "Founder and player see an invite" on public.club_invites
  for select to authenticated using (
    user_id = (select auth.uid())
    or exists (select 1 from public.clubs c where c.id = club_id and c.owner = (select auth.uid())));
create policy "Founders invite" on public.club_invites
  for insert to authenticated with check (
    exists (select 1 from public.clubs c where c.id = club_id and c.owner = (select auth.uid())));
create policy "Founder withdraws or player declines" on public.club_invites
  for delete to authenticated using (
    user_id = (select auth.uid())
    or exists (select 1 from public.clubs c where c.id = club_id and c.owner = (select auth.uid())));

-- a level is bought once, in order: two members buying the same one can't both pay for it
create or replace function public.club_perk_check() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.clubs where id = new.club_id for update;
  if new.level is distinct from 1 + coalesce((select max(p.level) from public.club_perks p
      where p.club_id = new.club_id and p.perk = new.perk), 0) then
    raise exception 'perk_order';
  end if;
  return new;
end $$;
drop trigger if exists club_perk_check on public.club_perks;
create trigger club_perk_check before insert on public.club_perks
  for each row execute function public.club_perk_check();

create or replace function public.club_invite_check() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.club_invites i where i.club_id = new.club_id) >= 20 then
    raise exception 'too_many_invites';
  end if;
  return new;
end $$;
drop trigger if exists club_invite_check on public.club_invites;
create trigger club_invite_check before insert on public.club_invites
  for each row execute function public.club_invite_check();

-- a club holds twelve, takes new members only while open or invited, and a founder stays in their own
create or replace function public.club_join_check() returns trigger
language plpgsql security definer set search_path = '' as $$
declare c public.clubs%rowtype;
begin
  select * into c from public.clubs where id = new.club_id for update;
  if not found then raise exception 'club_gone'; end if;
  if c.owner <> new.user_id and not c.open
     and not exists (select 1 from public.club_invites i where i.club_id = c.id and i.user_id = new.user_id) then
    raise exception 'club_closed';
  end if;
  if exists (select 1 from public.clubs o where o.owner = new.user_id and o.id <> new.club_id) then
    raise exception 'owns_another';
  end if;
  if (select count(*) from public.club_members m where m.club_id = new.club_id and m.user_id <> new.user_id) >= 12 then
    raise exception 'club_full';
  end if;
  new.joined_at = now();
  delete from public.club_invites i where i.club_id = new.club_id and i.user_id = new.user_id;
  return new;
end $$;
drop trigger if exists club_join_check on public.club_members;
create trigger club_join_check before insert on public.club_members
  for each row execute function public.club_join_check();

-- founding a club puts you in it
create or replace function public.club_founded() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.club_members (user_id, club_id) values (new.owner, new.id)
    on conflict (user_id) do update set club_id = excluded.club_id, joined_at = now();
  return new;
end $$;
drop trigger if exists club_founded on public.clubs;
create trigger club_founded after insert on public.clubs
  for each row execute function public.club_founded();

-- when a founder leaves, the longest serving member takes over, and an empty club closes
create or replace function public.club_left() returns trigger
language plpgsql security definer set search_path = '' as $$
declare c public.clubs%rowtype; heir uuid;
begin
  select * into c from public.clubs where id = old.club_id for update;
  if found and c.owner = old.user_id then
    select m.user_id into heir from public.club_members m
      where m.club_id = c.id and not exists (select 1 from public.clubs o where o.owner = m.user_id)
      order by m.joined_at, m.user_id limit 1;
    if heir is null then
      delete from public.clubs where id = c.id;
    else
      update public.clubs set owner = heir where id = c.id;
    end if;
  end if;
  return old;
end $$;
drop trigger if exists club_left on public.club_members;
create trigger club_left after delete on public.club_members
  for each row execute function public.club_left();

-- ---------------------------------------------------------------------------
-- Update warnings. Only you can write these, from the Supabase dashboard:
-- add a row with a message, and a time in "due" if you know it.
-- ---------------------------------------------------------------------------
create table if not exists public.notices (
  id bigint generated always as identity primary key,
  message text not null check (char_length(message) between 1 and 200),
  due timestamptz,
  expires timestamptz not null default now() + interval '7 days',
  created_at timestamptz not null default now()
);
alter table public.notices enable row level security;
revoke all on public.notices from anon, authenticated;
grant select on public.notices to anon, authenticated;
drop policy if exists "Anyone can read current notices" on public.notices;
create policy "Anyone can read current notices" on public.notices
  for select to anon, authenticated using (expires > now());

-- ---------------------------------------------------------------------------
-- Cloud save accounts on the board. Someone who joined as a visitor and then signs in
-- keeps their place and their club: the visitor hands a one-time code to the account.
-- Only the browser holding both sessions ever sees the code, and it lasts five minutes.
-- ---------------------------------------------------------------------------
create table if not exists public.board_handover (
  visitor uuid primary key references auth.users (id) on delete cascade,
  code uuid not null unique default gen_random_uuid(),
  made_at timestamptz not null default now()
);
alter table public.board_handover enable row level security;
revoke all on public.board_handover from public, anon, authenticated;

create or replace function public.board_release() returns uuid
language plpgsql security definer set search_path = '' as $$
declare made uuid;
begin
  if auth.uid() is null or not coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'visitors_only';
  end if;
  insert into public.board_handover (visitor) values (auth.uid())
    on conflict (visitor) do update set code = gen_random_uuid(), made_at = now()
    returning code into made;
  return made;
end $$;

create or replace function public.board_claim(p_code uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); was uuid; led uuid;
begin
  if me is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'accounts_only';
  end if;
  delete from public.board_handover h where h.code = p_code and h.made_at > now() - interval '5 minutes'
    returning h.visitor into was;
  if was is null or not exists (select 1 from public.board where id = was) then return false; end if;

  -- an account already on the board keeps its own score
  insert into public.board (id, card) select me, b.card from public.board b where b.id = was
    on conflict (id) do nothing;

  select id into led from public.clubs where owner = was;
  if led is not null and not exists (select 1 from public.clubs where owner = me) then
    delete from public.club_members where user_id = me;
    update public.clubs set owner = me where id = led;
    update public.club_members set user_id = me where user_id = was;
  elsif not exists (select 1 from public.club_members where user_id = me) then
    update public.club_members set user_id = me where user_id = was;
  end if;

  -- the visitor's entry goes, so nobody is listed twice
  delete from public.board where id = was;
  return true;
end $$;

revoke all on function public.board_release(), public.board_claim(uuid) from public, anon, authenticated;
grant execute on function public.board_release(), public.board_claim(uuid) to authenticated;
notify pgrst, 'reload schema';
-- Postal matches, ratings and the monthly seasons, for 2.0. Run once after setup.sql, on release day. Safe to run again.
--
-- Players join one of four fixed queues: kit or professional, one against one or a group of four. When a lobby
-- fills, everyone has two days to shoot one series of 10, and it settles when every card is in or the time runs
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
  seats smallint not null check (seats between 2 and 8),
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

-- the discipline the queues shoot, changing each Monday (UTC). All four are open to every adult career
create or replace function public.versus_week_class() returns text
language sql stable set search_path = '' as $$
  select (array['ar10', 'pr50', 'ft', 'rt'])[1 + (floor((floor(extract(epoch from public.versus_now()) / 86400) + 3) / 7)::bigint % 4)::integer]
$$;

-- a lobby that has filled: the two days start now, on this week's discipline
create or replace function public.versus_begin(p_match uuid) returns void
language sql security definer set search_path = '' as $$
  update public.versus_matches
     set started_at = public.versus_now(), closes_at = public.versus_now() + interval '2 days', class = public.versus_week_class(),
         kit = case when format = 'kit' then 1 + floor(random() * 3)::integer end
   where id = p_match and started_at is null
$$;

-- lobbies that are still waiting. A group of three starts after a day, and one that never fills is given up
-- after a week. Nothing runs on a timer: the next player to look does the work
create or replace function public.versus_sweep() returns void
language plpgsql security definer set search_path = '' as $$
declare m record;
begin
  perform pg_advisory_xact_lock(hashtext('public.versus_queue'));
  for m in select q.id, q.seats, q.made_at, q.closes_at,
                  (select count(*) from public.versus_entries e where e.match_id = q.id) as taken
             from public.versus_matches q where q.started_at is null and q.done_at is null loop
    if m.seats > 2 and m.taken >= 3 and public.versus_now() >= m.made_at + interval '1 day' then
      perform public.versus_begin(m.id);
    elsif public.versus_now() >= m.closes_at then
      update public.versus_matches set void = true, done_at = public.versus_now() where id = m.id;
    end if;
  end loop;
end $$;

-- join the queue: the waiting lobby nearest your rating, or a new one. One waiting lobby of each kind at a time
create or replace function public.versus_queue(p_format text, p_size text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare me uuid := public.versus_player(); n integer; r integer; found_id uuid;
begin
  if p_format not in ('kit', 'pro') or p_size not in ('duel', 'group') or p_format is null or p_size is null then
    raise exception 'bad_queue';
  end if;
  n := case p_size when 'duel' then 2 else 4 end;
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
    values (me, p_format, public.versus_week_class(), 10, n,
            floor(random() * 2147483647)::integer, public.versus_now(), public.versus_now() + interval '7 days')
    returning id into found_id;
  end if;
  insert into public.versus_entries (match_id, user_id, accepted) values (found_id, me, true);
  if (select count(*) from public.versus_entries where match_id = found_id) >= n then
    perform public.versus_begin(found_id);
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
  elsif m.host = me then
    update public.versus_matches set host = (select user_id from public.versus_entries where match_id = m.id limit 1) where id = m.id;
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
    'week', public.versus_week_class(),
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
-- The team series: two rounds a week, Monday to Wednesday and Thursday to Sunday, one card for each member
create table if not exists public.versus_team_cards (
  round date not null,                -- the day the round opened
  user_id uuid not null references auth.users (id) on delete cascade,
  club_id uuid not null references public.clubs (id) on delete cascade,
  device text not null,
  posted_at timestamptz,
  score numeric(7, 3),
  inners smallint,
  card jsonb,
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
revoke all on public.versus_cups, public.versus_cup_entries, public.versus_cup_waiting, public.versus_ties, public.versus_team_cards
  from public, anon, authenticated;

create or replace function public.versus_month_start(m integer) returns timestamptz
language sql stable set search_path = '' as $$ select make_timestamptz(m / 100, m % 100, 1, 0, 0, 0, 'UTC') $$;
create or replace function public.versus_month_before(m integer) returns integer
language sql stable set search_path = '' as $$ select public.versus_month(public.versus_month_start(m) - interval '1 day') $$;
-- in the main bracket round 1 opens on the 8th, and each round lasts two days
create or replace function public.versus_cup_opens(m integer, r integer) returns timestamptz
language sql stable set search_path = '' as $$ select public.versus_month_start(m) + make_interval(hours => 24 * (7 + 2 * (r - 1))) $$;
-- when catch-up brackets can open: each time a round ends, every other day from the 10th to the 24th
create or replace function public.versus_cup_slots(m integer) returns setof timestamptz
language sql stable set search_path = '' as $$ select public.versus_cup_opens(m, k) from generate_series(2, 9) k $$;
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
           'avg', round(t.av, 3), 'low', round(k.low, 3), 'high', round(k.high, 3))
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
  return jsonb_build_object('id', 'team:' || r, 'team', r, 'format', 'kit', 'kit', public.versus_team_kit(r), 'class', 'ar10', 'shots', 10,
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

-- each round's kit is drawn from its date, so every team in it shoots the same one
create or replace function public.versus_team_kit(r date) returns integer
language sql immutable set search_path = '' as $$ select 1 + abs(hashtext('kit:' || r::text) % 3) $$;

create or replace function public.versus_series_view(me uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  with now as (
    select public.versus_team_round() as round, public.versus_month() as month,
           (select club_id from public.club_members where user_id = me) as club
  ), before as (
    select public.versus_month_before(n.month) as month from now n
  )
  select jsonb_build_object(
    'round', n.round, 'kit', public.versus_team_kit(n.round), 'closes', public.versus_team_ends(n.round), 'month', n.month, 'club', n.club,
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
  public.versus_cup_opens(integer, integer), public.versus_draw(integer), public.versus_cup_round(integer, integer, integer),
  public.versus_cup_slots(integer), public.versus_cup_room(timestamptz), public.versus_cup_late(), public.versus_cup_drawn(uuid, integer),
  public.versus_cup_draw(integer, integer), public.versus_cup_wait(boolean),
  public.versus_cup_turn(), public.versus_cup_join(boolean), public.versus_who(uuid), public.versus_cup_view(uuid),
  public.versus_team_round(timestamptz), public.versus_team_ends(date), public.versus_team_table(integer),
  public.versus_team_start(text), public.versus_team_post(date, text, jsonb), public.versus_series_view(uuid), public.versus_team_kit(date),
  public.versus_now(), public.versus_month(timestamptz), public.versus_decayed(integer, integer), public.versus_turn(),
  public.versus_settle(uuid), public.versus_player(),
  public.versus_week_class(), public.versus_begin(uuid), public.versus_sweep(), public.versus_queue(text, text),
  public.versus_leave(uuid), public.versus_start(uuid, text), public.versus_post(uuid, text, jsonb), public.versus_list()
  from public, anon, authenticated;
grant execute on function
  public.versus_queue(text, text),
  public.versus_leave(uuid), public.versus_start(uuid, text), public.versus_post(uuid, text, jsonb), public.versus_list(),
  public.versus_cup_wait(boolean), public.versus_cup_join(boolean), public.versus_team_start(text), public.versus_team_post(date, text, jsonb)
  to authenticated;
-- Run this once in the Supabase SQL editor on the day 2.0 is released, before the new page goes up.
-- It keeps a copy of the leaderboard as it stood at the end of 1.x, so every retired career can show where it finished.
-- Running it again is safe: a card already kept is never changed.
create table if not exists public.board_legacy (
  id uuid primary key,
  card jsonb not null,
  kept_at timestamptz not null default now()
);

alter table public.board_legacy enable row level security;
revoke all on public.board_legacy from public, anon, authenticated;
grant select on public.board_legacy to anon, authenticated; -- read only: nothing can add to it or change it from the game

drop policy if exists "Anyone can read the final standings" on public.board_legacy;
create policy "Anyone can read the final standings" on public.board_legacy
  for select to anon, authenticated using (true);

insert into public.board_legacy (id, card) select id, card from public.board on conflict (id) do nothing;

select cron.unschedule('chasingdots-2-0');
$cmd$);

select jobname, schedule, active from cron.job where jobname = 'chasingdots-2-0';
