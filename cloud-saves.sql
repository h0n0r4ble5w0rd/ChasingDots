-- Cloud saves for Chasing Dots. Run this once in the Supabase SQL editor. Running it again is safe.
-- Then turn OFF Authentication > Sign In / Providers > Email > "Confirm email".
--
-- What keeps a career safe here:
--   1. No one can touch the table directly. Everything goes through the functions below.
--   2. A save never overwrites. Each one is a new version, and there is no way to delete a career.
--   3. A device that's behind is told so and writes nothing until the player chooses.
--   4. A game page older than the one that wrote the career can't write over it.
--   5. The last and first save each game version made are kept for good, so an update that
--      damages a career can always be rolled back.

create table if not exists public.save_versions (
  user_id uuid not null references auth.users (id) on delete cascade,
  career text not null check (career ~ '^[a-z0-9-]{6,48}$'),
  rev integer not null check (rev > 0),
  data text not null check (octet_length(data) <= 262144),
  build bigint not null default 0,
  device text not null default '',
  saved_at timestamptz not null default now(),
  primary key (user_id, career, rev)
);

alter table public.save_versions enable row level security;
revoke all on public.save_versions from public, anon, authenticated;

-- only a username and password account counts: not a visitor, and not the leaderboard's anonymous sign-in
create or replace function public.save_who() returns uuid
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'sign_in';
  end if;
  return auth.uid();
end $$;

-- what a save is about, for lists. A save that can't be described still shows up
create or replace function public.save_summary(p_data text) returns jsonb
language plpgsql immutable set search_path = '' as $$
declare d jsonb;
begin
  d := p_data::jsonb;
  return jsonb_build_object('name', left(d ->> 'name', 18), 'season', d -> 'season', 'tier', d -> 'tier', 'age', d -> 'age');
exception when others then
  return '{}'::jsonb;
end $$;

-- p_base is the version this device last saw. 0 means it has never synced this career
create or replace function public.save_put(p_career text, p_base integer, p_data text, p_build bigint, p_device text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  me uuid := public.save_who();
  last public.save_versions%rowtype;
  d jsonb;
  made integer;
begin
  if p_career is null or p_career !~ '^[a-z0-9-]{6,48}$' then raise exception 'bad_save'; end if;
  if p_data is null or octet_length(p_data) > 262144 then raise exception 'bad_save'; end if;
  begin
    d := p_data::jsonb;
  exception when others then raise exception 'bad_save';
  end;
  -- only the bones are checked, so that new game features never get a save refused
  if jsonb_typeof(d) is distinct from 'object' or jsonb_typeof(d -> 'name') is distinct from 'string'
     or jsonb_typeof(d -> 'stats') is distinct from 'object' or jsonb_typeof(d -> 'season') is distinct from 'number' then
    raise exception 'bad_save';
  end if;

  -- two devices saving at the same moment take turns
  perform pg_advisory_xact_lock(hashtextextended(me::text || p_career, 0));
  select * into last from public.save_versions v where v.user_id = me and v.career = p_career order by v.rev desc limit 1;

  if last.rev is not null then
    if last.data = p_data then
      return jsonb_build_object('ok', true, 'rev', last.rev);
    end if;
    if coalesce(p_build, 0) < last.build then
      return jsonb_build_object('ok', false, 'reason', 'old_build', 'rev', last.rev);
    end if;
    if p_base is distinct from last.rev then
      return jsonb_build_object('ok', false, 'reason', 'conflict', 'rev', last.rev, 'build', last.build,
        'device', last.device, 'saved_at', last.saved_at) || public.save_summary(last.data);
    end if;
  elsif (select count(distinct v.career) from public.save_versions v where v.user_id = me) >= 40 then
    raise exception 'too_many';
  end if;

  made := coalesce(last.rev, 0) + 1;
  insert into public.save_versions (user_id, career, rev, data, build, device)
    values (me, p_career, made, p_data, coalesce(p_build, 0), left(coalesce(p_device, ''), 40));

  -- thin out old versions. Kept: the latest 30, the first and last of each day for 60 days,
  -- and the first and last from every game version
  delete from public.save_versions v where v.user_id = me and v.career = p_career and v.rev not in (
    select k.rev from (
      select s.rev,
        row_number() over (order by s.rev desc) as recent,
        s.saved_at > now() - interval '60 days' as fresh,
        row_number() over (partition by (s.saved_at at time zone 'utc')::date order by s.rev) as day_first,
        row_number() over (partition by (s.saved_at at time zone 'utc')::date order by s.rev desc) as day_last,
        row_number() over (partition by s.build order by s.rev) as build_first,
        row_number() over (partition by s.build order by s.rev desc) as build_last
      from public.save_versions s where s.user_id = me and s.career = p_career
    ) k
    where k.recent <= 30 or (k.fresh and (k.day_first = 1 or k.day_last = 1)) or k.build_first = 1 or k.build_last = 1);

  return jsonb_build_object('ok', true, 'rev', made);
end $$;

-- the newest version of each of your careers
create or replace function public.save_list() returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('career', q.career, 'rev', q.rev, 'build', q.build, 'device', q.device,
      'saved_at', q.saved_at) || public.save_summary(q.data) order by q.saved_at desc), '[]'::jsonb)
  from (select distinct on (v.career) v.* from public.save_versions v
        where v.user_id = public.save_who() order by v.career, v.rev desc) q
$$;

create or replace function public.save_history(p_career text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('rev', q.rev, 'build', q.build, 'device', q.device,
      'saved_at', q.saved_at) || public.save_summary(q.data) order by q.rev desc), '[]'::jsonb)
  from (select * from public.save_versions v where v.user_id = public.save_who() and v.career = p_career
        order by v.rev desc limit 100) q
$$;

-- one version, the newest unless a number is given
create or replace function public.save_get(p_career text, p_rev integer default null) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('rev', v.rev, 'build', v.build, 'data', v.data, 'saved_at', v.saved_at)
  from public.save_versions v
  where v.user_id = public.save_who() and v.career = p_career and (p_rev is null or v.rev = p_rev)
  order by v.rev desc limit 1
$$;

revoke all on function public.save_who(), public.save_summary(text), public.save_put(text, integer, text, bigint, text),
  public.save_list(), public.save_history(text), public.save_get(text, integer) from public, anon, authenticated;
grant execute on function public.save_put(text, integer, text, bigint, text), public.save_list(),
  public.save_history(text), public.save_get(text, integer) to authenticated;

notify pgrst, 'reload schema';
