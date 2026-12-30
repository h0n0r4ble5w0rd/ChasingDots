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
    select 1 from (values ('tier', 3), ('age', 99), ('season', 99), ('ovr', 999), ('avg', 10.9), ('g', 999), ('s', 999), ('b', 999),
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
    where e.key not in ('bia', 'sb') and jsonb_typeof(e.value -> i.n) = 'number' and (e.value ->> i.n)::numeric not between 0 and 1090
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
