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
