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
