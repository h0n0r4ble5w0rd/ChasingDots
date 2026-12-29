-- versus.sql: postal matches, hidden cards, ratings and the monthly reset, with a clock the test can move
\set ON_ERROR_STOP on
reset role;
create table if not exists public.test_clock (at timestamptz);
grant select on public.test_clock to authenticated;
create or replace function public.versus_now() returns timestamptz language sql stable as
  $$ select coalesce((select at from public.test_clock), now()) $$;
delete from public.test_clock; insert into public.test_clock values ('2027-01-10 12:00+00');
delete from public.board;
insert into auth.users select ('a0000000-0000-0000-0000-00000000000' || n)::uuid, 'v' || n from generate_series(1, 7) n;
insert into auth.users values ('a0000000-0000-0000-0000-000000000009', null);
insert into public.board (id, card) select id, jsonb_build_object('name', 'P' || right(id::text, 1), 'ovr', 50)
  from auth.users where id::text like 'a0000000%' and right(id::text, 1) <> '7';

create function pg_temp.id(n int) returns uuid language sql as $$ select ('a0000000-0000-0000-0000-00000000000' || n)::uuid $$;
create function pg_temp.be(n int, anonymous boolean default false) returns void language sql as
  $$ select set_config('request.jwt.claims', json_build_object('sub', pg_temp.id(n), 'is_anonymous', anonymous)::text, false) $$;
create function pg_temp.refused(q text, why text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then
    if sqlerrm !~* why then raise exception 'refused for the wrong reason: % (%)', sqlerrm, q; end if; return; end;
  raise exception 'should have been refused: %', q;
end $$;
create function pg_temp.sure(ok boolean, what text) returns void language plpgsql as
  $$ begin if ok is not true then raise exception 'not true: %', what; end if; end $$;
create function pg_temp.rating(n int) returns int language sql as
  $$ select (x ->> 'rating')::int from jsonb_array_elements(public.versus_list() -> 'top') x where x ->> 'id' = pg_temp.id(n)::text $$;
create function pg_temp.match(m uuid) returns jsonb language sql as
  $$ select x from jsonb_array_elements(public.versus_list() -> 'matches') x where x ->> 'id' = m::text $$;
create function pg_temp.entry(m uuid, n int) returns jsonb language sql as
  $$ select x from jsonb_array_elements(pg_temp.match(m) -> 'entries') x where x ->> 'id' = pg_temp.id(n)::text $$;
-- a card of ten equal shots, taken to the line and sent in
create function pg_temp.shoot(m uuid, n int, v numeric) returns void language plpgsql as $$
begin
  perform pg_temp.be(n);
  perform public.versus_start(m, 'device-000' || n);
  perform public.versus_post(m, 'device-000' || n, (select jsonb_agg(v) from generate_series(1, 10)));
end $$;
create temp table made (tag text primary key, id uuid); grant all on made to authenticated;
grant execute on all functions in schema pg_temp to anon, authenticated;
create function pg_temp.m(t text) returns uuid language sql as $$ select id from made where tag = t $$;
grant execute on function pg_temp.m(text) to authenticated;

set role anon;
select pg_temp.refused('select public.versus_list()', 'permission denied');
reset role;
set role authenticated;
select pg_temp.be(9, true);
select pg_temp.refused('select public.versus_list()', 'accounts_only');
select pg_temp.be(7);
select pg_temp.refused('select public.versus_list()', 'no_card');
select pg_temp.be(1);
select pg_temp.refused('select * from public.versus_players', 'permission denied');
select pg_temp.refused('update public.versus_players set rating = 9999', 'permission denied');
select pg_temp.refused('select * from public.versus_entries', 'permission denied');
select pg_temp.refused('select public.versus_settle(gen_random_uuid())', 'permission denied');
select pg_temp.refused('select public.versus_turn()', 'permission denied');
select pg_temp.sure((public.versus_list() -> 'me' ->> 'rating')::int = 0, 'everyone starts at nothing');

-- one against one
insert into made values ('duel', public.versus_host('kit', 2, 'ar10', 10, 2, 3, jsonb_build_array(pg_temp.id(2))));
select pg_temp.sure(not (pg_temp.match(pg_temp.m('duel')) ->> 'done')::boolean, 'waiting for the other');
select pg_temp.shoot(pg_temp.m('duel'), 1, 10.0);
select pg_temp.be(3);
select pg_temp.refused(format('select public.versus_accept(%L)', pg_temp.m('duel')), 'not_invited');
select pg_temp.refused(format($q$select public.versus_start(%L, 'device-0003')$q$, pg_temp.m('duel')), 'not_invited');
select pg_temp.be(2);
select pg_temp.sure((pg_temp.entry(pg_temp.m('duel'), 1) ->> 'posted')::boolean, 'they can tell you have shot');
select pg_temp.sure(pg_temp.entry(pg_temp.m('duel'), 1) ->> 'score' is null, 'but not what');
select pg_temp.refused(format($q$select public.versus_start(%L, 'device-0002')$q$, pg_temp.m('duel')), 'not_invited');
select public.versus_accept(pg_temp.m('duel'));
select pg_temp.refused(format($q$select public.versus_post(%L, 'device-0002', '[10,10,10,10,10,10,10,10,10,10]')$q$, pg_temp.m('duel')), 'started_elsewhere');
select public.versus_start(pg_temp.m('duel'), 'device-0002');
select public.versus_start(pg_temp.m('duel'), 'device-0002');
select pg_temp.refused(format($q$select public.versus_start(%L, 'device-other')$q$, pg_temp.m('duel')), 'started_elsewhere');
select pg_temp.refused(format($q$select public.versus_post(%L, 'device-0002', '[10,10,10]')$q$, pg_temp.m('duel')), 'bad_card');
select pg_temp.refused(format($q$select public.versus_post(%L, 'device-0002', '[11,10,10,10,10,10,10,10,10,10]')$q$, pg_temp.m('duel')), 'bad_card');
select pg_temp.refused(format($q$select public.versus_post(%L, 'device-0002', '["a",10,10,10,10,10,10,10,10,10]')$q$, pg_temp.m('duel')), 'bad_card');
select pg_temp.refused(format($q$select public.versus_post(%L, 'device-0002', '[9.55,10,10,10,10,10,10,10,10,10]')$q$, pg_temp.m('duel')), 'bad_card');
select public.versus_post(pg_temp.m('duel'), 'device-0002', '[9.5,9.5,9.5,9.5,9.5,9.5,9.5,9.5,9.5,9.5]');
select pg_temp.refused(format($q$select public.versus_post(%L, 'device-0002', '[10,10,10,10,10,10,10,10,10,10]')$q$, pg_temp.m('duel')), 'match_closed');
select pg_temp.sure((pg_temp.match(pg_temp.m('duel')) ->> 'done')::boolean, 'settled when the last card is in');
select pg_temp.sure((pg_temp.entry(pg_temp.m('duel'), 1) ->> 'score')::numeric = 100, 'and cards are turned over');
select pg_temp.sure(pg_temp.rating(1) = 15 and pg_temp.rating(2) = 0, 'a win is 15, and nobody drops below nothing');

-- the lower rated shooter wins the return: worth a little more, and it costs a little more
select pg_temp.be(2);
insert into made values ('return', public.versus_host('pro', null, 'ar10', 10, 2, 3, jsonb_build_array(pg_temp.id(1))));
select pg_temp.be(1); select public.versus_accept(pg_temp.m('return'));
select pg_temp.shoot(pg_temp.m('return'), 1, 9.0);
select pg_temp.shoot(pg_temp.m('return'), 2, 9.9);
select pg_temp.sure(pg_temp.rating(2) = 16 and pg_temp.rating(1) = 2, 'ratings count in: ' || pg_temp.rating(2) || ' and ' || pg_temp.rating(1));

-- four equals in an open match
select pg_temp.be(3);
insert into made values ('four', public.versus_host('kit', 1, 'ar10', 10, 4, 3));
select pg_temp.be(4);
select pg_temp.sure(jsonb_array_length(public.versus_list() -> 'open') = 1, 'an open match is listed');
select public.versus_accept(pg_temp.m('four'));
select pg_temp.be(5); select public.versus_accept(pg_temp.m('four'));
select pg_temp.be(6); select public.versus_accept(pg_temp.m('four'));
select pg_temp.be(2);
select pg_temp.refused(format('select public.versus_accept(%L)', pg_temp.m('four')), 'match_full');
select pg_temp.sure(jsonb_array_length(public.versus_list() -> 'open') = 0, 'and drops off the list when full');
select pg_temp.shoot(pg_temp.m('four'), 3, 10.4);
select pg_temp.shoot(pg_temp.m('four'), 4, 10.0);
select pg_temp.shoot(pg_temp.m('four'), 5, 9.0);
select pg_temp.sure(not (pg_temp.match(pg_temp.m('four')) ->> 'done')::boolean, 'one card still out');
select pg_temp.shoot(pg_temp.m('four'), 6, 8.0);
select pg_temp.sure(pg_temp.rating(3) = 15 and pg_temp.rating(4) = 6 and pg_temp.rating(5) = 0 and pg_temp.rating(6) = 0, 'first 15, second 6');
select pg_temp.sure((pg_temp.entry(pg_temp.m('four'), 3) ->> 'inners')::int = 10, 'inner tens counted');

-- time runs out: a seat taken and not shot loses, an invitation never answered is dropped
select pg_temp.be(3);
insert into made values ('late', public.versus_host('kit', 3, 'p3', 10, 3, 2, jsonb_build_array(pg_temp.id(4), pg_temp.id(5))));
select pg_temp.be(4); select public.versus_accept(pg_temp.m('late'));
select pg_temp.be(3); select public.versus_start(pg_temp.m('late'), 'device-0003');
select public.versus_post(pg_temp.m('late'), 'device-0003', '[9,9,9,9,9,9,9,9,9]');
reset role; update public.test_clock set at = at + interval '3 days'; set role authenticated;
select pg_temp.be(4);
select pg_temp.refused(format($q$select public.versus_start(%L, 'device-0004')$q$, pg_temp.m('late')), 'match_closed');
select pg_temp.be(3);
select pg_temp.sure((pg_temp.match(pg_temp.m('late')) ->> 'done')::boolean, 'settled when time is up');
select pg_temp.sure(jsonb_array_length(pg_temp.match(pg_temp.m('late')) -> 'entries') = 2, 'the unanswered invite is gone');
select pg_temp.sure(pg_temp.rating(3) > 15 and pg_temp.rating(4) < 6, 'the no show pays: ' || pg_temp.rating(3) || ' ' || pg_temp.rating(4));

-- nothing to settle: nobody shoots, or everyone says no
insert into made values ('empty', public.versus_host('kit', 1, 'ar10', 10, 2, 1, jsonb_build_array(pg_temp.id(4))));
insert into made values ('no', public.versus_host('kit', 1, 'ar10', 10, 2, 7, jsonb_build_array(pg_temp.id(5))));
select pg_temp.be(5);
select public.versus_leave(pg_temp.m('no'));
select pg_temp.be(3);
select pg_temp.sure((pg_temp.match(pg_temp.m('no')) ->> 'void')::boolean, 'declined by everyone');
reset role; update public.test_clock set at = at + interval '2 days'; set role authenticated;
select pg_temp.sure((pg_temp.match(pg_temp.m('empty')) ->> 'void')::boolean, 'nobody came');
-- a host can call it off before anyone else has shot, not after
insert into made values ('off', public.versus_host('kit', 1, 'ar10', 10, 2, 3, jsonb_build_array(pg_temp.id(4))));
select public.versus_leave(pg_temp.m('off'));
select pg_temp.sure(pg_temp.match(pg_temp.m('off')) is null, 'called off');
insert into made values ('kept', public.versus_host('kit', 1, 'ar10', 10, 2, 3, jsonb_build_array(pg_temp.id(4))));
select pg_temp.be(4); select public.versus_accept(pg_temp.m('kept')); select public.versus_start(pg_temp.m('kept'), 'device-0004');
select pg_temp.refused(format('select public.versus_leave(%L)', pg_temp.m('kept')), 'cannot_leave');
select pg_temp.be(3);
select pg_temp.refused(format('select public.versus_leave(%L)', pg_temp.m('kept')), 'cannot_leave');
select pg_temp.refused($q$select public.versus_host('kit', 1, 'bia', 10, 2, 3)$q$, 'class');
select pg_temp.refused($q$select public.versus_host('kit', null, 'ar10', 10, 2, 3)$q$, 'check');
select pg_temp.refused($q$select public.versus_host('kit', 1, 'ar10', 60, 2, 3)$q$, 'shots');
select pg_temp.refused($q$select public.versus_host('pro', null, 'ar10', 10, 2, 3, '["a0000000-0000-0000-0000-000000000007"]')$q$, 'no_such_player');
select public.versus_host('kit', 1, 'ar10', 10, 2, 3) from generate_series(1, 4);
select pg_temp.refused($q$select public.versus_host('kit', 1, 'ar10', 10, 2, 3)$q$, 'too_many_matches');

-- a new month takes a quarter of everything above a thousand
reset role;
update public.versus_players set rating = 2000 where user_id = pg_temp.id(1);
update public.versus_players set rating = 900 where user_id = pg_temp.id(2);
update public.test_clock set at = '2027-02-01 00:05+00';
set role authenticated;
select pg_temp.be(1);
select pg_temp.sure(pg_temp.rating(1) = 1750 and pg_temp.rating(2) = 900, 'reset: ' || pg_temp.rating(1) || ' ' || pg_temp.rating(2));
select pg_temp.sure(pg_temp.rating(1) = 1750, 'once a month');
reset role; update public.test_clock set at = '2027-04-15 00:00+00'; set role authenticated;
select pg_temp.sure(pg_temp.rating(1) = 1423, 'two missed months both count: ' || pg_temp.rating(1));
reset role;
\echo 'postal matches: all passed'
