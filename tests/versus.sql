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

create function pg_temp.id(n int) returns uuid language sql as $$ select ('a0000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid $$;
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
  perform public.versus_post(m, 'device-000' || n, (select jsonb_agg(v) from generate_series(1, (pg_temp.match(m) ->> 'shots')::int)));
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

-- one against one: join a queue, and the two days start when the second player does
create function pg_temp.q(n int, f text, z text) returns uuid language plpgsql as
  $$ begin perform pg_temp.be(n); return public.versus_queue(f, z); end $$;
create function pg_temp.week() returns text language sql as $$ select public.versus_list() ->> 'week' $$;
create function pg_temp.later(t interval) returns void language sql security definer as $$ update public.test_clock set at = at + t $$;
create function pg_temp.queue(k text) returns jsonb language sql as $$ select public.versus_list() -> 'queues' -> k $$;
reset role; grant execute on all functions in schema pg_temp to authenticated; set role authenticated;
insert into made values ('duel', pg_temp.q(1, 'kit', 'duel'));
select pg_temp.sure(not (pg_temp.match(pg_temp.m('duel')) ->> 'started')::boolean, 'waiting for the other');
select pg_temp.sure(pg_temp.match(pg_temp.m('duel')) ->> 'kit' is null, 'no kit until the lobby fills');
select pg_temp.sure(pg_temp.queue('kit:duel') ->> 'waiting' = '1' and pg_temp.queue('pro:duel') is null, 'the queue is counted');
select pg_temp.refused(format($q$select public.versus_start(%L, 'device-0001')$q$, pg_temp.m('duel')), 'not_started');
select pg_temp.sure(pg_temp.q(1, 'kit', 'duel') = pg_temp.m('duel'), 'one waiting lobby of a kind');
select public.versus_leave(pg_temp.m('duel'));
select pg_temp.sure(pg_temp.match(pg_temp.m('duel')) is null, 'left the queue');
update made set id = pg_temp.q(1, 'kit', 'duel') where tag = 'duel';
select pg_temp.sure(pg_temp.q(2, 'kit', 'duel') = pg_temp.m('duel'), 'the next player joins it');
select pg_temp.sure((pg_temp.match(pg_temp.m('duel')) ->> 'started')::boolean and pg_temp.match(pg_temp.m('duel')) ->> 'class' = pg_temp.week()
  and (pg_temp.match(pg_temp.m('duel')) ->> 'shots')::int = 10
  and (pg_temp.match(pg_temp.m('duel')) ->> 'closes')::timestamptz = (public.versus_list() ->> 'now')::timestamptz + interval '2 days', 'two days, one series');
select pg_temp.sure((pg_temp.match(pg_temp.m('duel')) ->> 'kit')::int between 1 and 3, 'a kit is drawn when it fills');
select pg_temp.refused(format('select public.versus_leave(%L)', pg_temp.m('duel')), 'cannot_leave');
select pg_temp.shoot(pg_temp.m('duel'), 1, 10.0);
select pg_temp.be(3);
select pg_temp.refused(format($q$select public.versus_start(%L, 'device-0003')$q$, pg_temp.m('duel')), 'not_invited');
select pg_temp.be(2);
select pg_temp.sure((pg_temp.entry(pg_temp.m('duel'), 1) ->> 'posted')::boolean, 'they can tell you have shot');
select pg_temp.sure(pg_temp.entry(pg_temp.m('duel'), 1) ->> 'score' is null, 'but not what');
select pg_temp.refused(format($q$select public.versus_post(%L, 'device-0002', '[10,10,10,10,10,10,10,10,10,10]')$q$, pg_temp.m('duel')), 'started_elsewhere');
select public.versus_start(pg_temp.m('duel'), 'device-0002');
select public.versus_start(pg_temp.m('duel'), 'device-0002');
select pg_temp.refused(format($q$select public.versus_start(%L, 'device-other')$q$, pg_temp.m('duel')), 'started_elsewhere');
select pg_temp.refused(format($q$select public.versus_post(%L, 'device-0002', '[10,10,10]')$q$, pg_temp.m('duel')), 'bad_card');
select pg_temp.refused(format($q$select public.versus_post(%L, 'device-0002', '[11.5,10,10,10,10,10,10,10,10,10]')$q$, pg_temp.m('duel')), 'bad_card');
select pg_temp.refused(format($q$select public.versus_post(%L, 'device-0002', '[10.9995,10,10,10,10,10,10,10,10,10]')$q$, pg_temp.m('duel')), 'bad_card');
select pg_temp.refused(format($q$select public.versus_post(%L, 'device-0002', '["a",10,10,10,10,10,10,10,10,10]')$q$, pg_temp.m('duel')), 'bad_card');
select pg_temp.refused(format($q$select public.versus_post(%L, 'device-0002', '[9.5555,10,10,10,10,10,10,10,10,10]')$q$, pg_temp.m('duel')), 'bad_card');
select public.versus_post(pg_temp.m('duel'), 'device-0002', '[11,10.999,9.555,9.5,9.5,9.5,9.5,9.5,9.5,9.5]');
select pg_temp.refused(format($q$select public.versus_post(%L, 'device-0002', '[10,10,10,10,10,10,10,10,10,10]')$q$, pg_temp.m('duel')), 'match_closed');
select pg_temp.sure((pg_temp.match(pg_temp.m('duel')) ->> 'done')::boolean, 'settled when the last card is in');
select pg_temp.sure((pg_temp.entry(pg_temp.m('duel'), 1) ->> 'score')::numeric = 100, 'and cards are turned over');
select pg_temp.sure((pg_temp.entry(pg_temp.m('duel'), 2) ->> 'score')::numeric = 98.054, 'kept to the thousandth, with an 11');
select pg_temp.sure(pg_temp.rating(1) = 15 and pg_temp.rating(2) = 0, 'a win is 15, and nobody drops below nothing');

-- the lower rated shooter wins the return: worth a little more, and it costs a little more
insert into made values ('return', pg_temp.q(2, 'pro', 'duel'));
select pg_temp.sure(pg_temp.q(1, 'pro', 'duel') = pg_temp.m('return'), 'the same queue');
select pg_temp.sure(pg_temp.match(pg_temp.m('return')) ->> 'kit' is null, 'professional matches have no kit');
select pg_temp.shoot(pg_temp.m('return'), 1, 9.0);
select pg_temp.shoot(pg_temp.m('return'), 2, 9.9);
select pg_temp.sure(pg_temp.rating(2) = 16 and pg_temp.rating(1) = 2, 'ratings count in: ' || pg_temp.rating(2) || ' and ' || pg_temp.rating(1));

-- a group: 3 to 12 shooters. It starts 4 hours after the third joins, and everyone can see the count
insert into made values ('four', pg_temp.q(3, 'kit', 'group'));
select pg_temp.sure(pg_temp.q(4, 'kit', 'group') = pg_temp.m('four'), 'filling');
select pg_temp.sure(pg_temp.queue('kit:group') ->> 'waiting' = '2' and pg_temp.queue('kit:group') ->> 'starts' is null, 'two are not enough to start');
select pg_temp.sure(pg_temp.q(5, 'kit', 'group') = pg_temp.m('four'), 'the third');
select pg_temp.sure(pg_temp.queue('kit:group') ->> 'waiting' = '3'
  and (pg_temp.queue('kit:group') ->> 'starts')::timestamptz = (public.versus_list() ->> 'now')::timestamptz + interval '4 hours', 'now it counts down');
select public.versus_leave(pg_temp.m('four'));
select pg_temp.sure(pg_temp.queue('kit:group') ->> 'waiting' = '2' and pg_temp.queue('kit:group') ->> 'starts' is null, 'back under three, the countdown stops');
select pg_temp.q(5, 'kit', 'group');
select pg_temp.sure(pg_temp.q(6, 'kit', 'group') = pg_temp.m('four') and not (pg_temp.match(pg_temp.m('four')) ->> 'started')::boolean, 'four of twelve wait');
select pg_temp.later('3 hours 59 minutes');
select pg_temp.sure(not (pg_temp.match(pg_temp.m('four')) ->> 'started')::boolean, 'not before 4 hours');
select pg_temp.later('2 minutes');
select pg_temp.sure((pg_temp.match(pg_temp.m('four')) ->> 'started')::boolean and (pg_temp.match(pg_temp.m('four')) ->> 'seats')::int = 12
  and pg_temp.queue('kit:group') is null, 'started with four, and out of the queue');
insert into made values ('next', pg_temp.q(2, 'kit', 'group'));
select pg_temp.sure(pg_temp.m('next') <> pg_temp.m('four'), 'a started lobby takes nobody else');
select public.versus_leave(pg_temp.m('next'));
select pg_temp.shoot(pg_temp.m('four'), 3, 10.4);
select pg_temp.shoot(pg_temp.m('four'), 4, 10.0);
select pg_temp.shoot(pg_temp.m('four'), 5, 9.0);
select pg_temp.sure(not (pg_temp.match(pg_temp.m('four')) ->> 'done')::boolean, 'one card still out');
select pg_temp.shoot(pg_temp.m('four'), 6, 8.0);
select pg_temp.sure(pg_temp.rating(3) = 15 and pg_temp.rating(4) = 6 and pg_temp.rating(5) = 0 and pg_temp.rating(6) = 0, 'first 15, second 6');
select pg_temp.sure((pg_temp.entry(pg_temp.m('four'), 3) ->> 'inners')::int = 10, 'inner tens counted');

-- three is enough, and a seat not shot comes last
insert into made values ('late', pg_temp.q(3, 'pro', 'group'));
select pg_temp.q(4, 'pro', 'group'), pg_temp.q(5, 'pro', 'group');
select pg_temp.later('4 hours 1 minute');
select pg_temp.be(3);
select pg_temp.sure((pg_temp.match(pg_temp.m('late')) ->> 'started')::boolean, 'three is enough after 4 hours');
select public.versus_start(pg_temp.m('late'), 'device-0003');
select public.versus_post(pg_temp.m('late'), 'device-0003', '[9,9,9,9,9,9,9,9,9,9]');
select pg_temp.later('2 days');
select pg_temp.be(4);
select pg_temp.refused(format($q$select public.versus_start(%L, 'device-0004')$q$, pg_temp.m('late')), 'match_closed');
select pg_temp.be(3);
select pg_temp.sure((pg_temp.match(pg_temp.m('late')) ->> 'done')::boolean, 'settled when time is up');
select pg_temp.sure(pg_temp.rating(3) > 15 and pg_temp.rating(4) < 6, 'the no show pays: ' || pg_temp.rating(3) || ' ' || pg_temp.rating(4));

-- nothing to settle: nobody joins, or nobody shoots
insert into made values ('alone', pg_temp.q(1, 'kit', 'duel'));
insert into made values ('empty', pg_temp.q(4, 'pro', 'duel'));
select pg_temp.q(5, 'pro', 'duel');
select pg_temp.later('2 days');
select pg_temp.be(4);
select pg_temp.sure((pg_temp.match(pg_temp.m('empty')) ->> 'void')::boolean, 'nobody shot');
select pg_temp.later('5 days');
select pg_temp.be(1);
select pg_temp.sure((pg_temp.match(pg_temp.m('alone')) ->> 'void')::boolean, 'nobody turned up in a week');

-- the discipline changes every 4 hours, and a lobby shoots the one showing when it starts
reset role; update public.test_clock set at = '2027-01-24 20:00+00'; set role authenticated;
select pg_temp.be(1);
create temp table was (class text); grant all on was to authenticated;
insert into was values (pg_temp.week());
select pg_temp.sure((public.versus_list() ->> 'turns')::timestamptz = '2027-01-25 00:00+00', 'says when it changes');
select pg_temp.later('3 hours 59 minutes');
select pg_temp.sure(pg_temp.week() = (select class from was), 'the same for 4 hours');
insert into made values ('turn', pg_temp.q(1, 'kit', 'duel'));
select pg_temp.later('1 minute');
select pg_temp.sure(pg_temp.week() <> (select class from was), 'then a new discipline');
select pg_temp.q(2, 'kit', 'duel');
select pg_temp.sure(pg_temp.match(pg_temp.m('turn')) ->> 'class' = pg_temp.week(), 'the lobby takes the new one');
select pg_temp.sure((select count(distinct (array['ar10','pr50','ft','rt'])[1 + (floor(extract(epoch from d) / 14400)::bigint % 4)::int])
  from generate_series('2027-01-04 00:00+00'::timestamptz, '2027-01-04 15:00+00'::timestamptz, interval '4 hours') d) = 4, 'all four come round');
select pg_temp.later('3 days');

select pg_temp.refused($q$select public.versus_queue('open', 'duel')$q$, 'bad_queue');
select pg_temp.refused($q$select public.versus_queue('kit', 'trio')$q$, 'bad_queue');
select pg_temp.refused($q$select public.versus_queue('kit', null)$q$, 'bad_queue');
select pg_temp.refused($q$select public.versus_begin(gen_random_uuid())$q$, 'permission denied');
select pg_temp.refused($q$select public.versus_sweep()$q$, 'permission denied');
select pg_temp.be(1); select pg_temp.sure(pg_temp.rating(1) >= 0, 'tidy');
create function pg_temp.pair() returns void language plpgsql as
  $$ begin perform pg_temp.q(1, 'kit', 'duel'); perform pg_temp.q(2, 'kit', 'duel'); end $$;
grant execute on function pg_temp.pair() to authenticated;
select pg_temp.pair() from generate_series(1, 8);
reset role;
select pg_temp.sure((select count(distinct kit) from public.versus_matches where format = 'kit' and started_at is not null) > 1, 'the kit is not always the same one');
select pg_temp.sure((select count(distinct public.versus_team_kit(d::date)) from generate_series('2027-06-07'::timestamptz, '2027-09-07'::timestamptz, interval '3 days') d) = 3, 'team rounds draw all three');
select pg_temp.sure(public.versus_cup_opens(202701, 1) = '2027-01-04 00:00+00' and public.versus_cup_opens(202702, 1) = '2027-02-08 00:00+00', 'January opens sooner, later months on the 8th');
select pg_temp.sure((select min(t) = '2027-01-06 00:00+00' and max(t) = '2027-01-24 00:00+00' from public.versus_cup_slots(202701) t)
  and (select min(t) = '2027-02-10 00:00+00' and max(t) = '2027-02-24 00:00+00' from public.versus_cup_slots(202702) t), 'catch-up brackets follow the first round');
select pg_temp.sure(public.versus_team_month('2026-12-31') = 202701 and public.versus_team_month('2027-01-28') = 202701
  and public.versus_team_month('2027-06-28') = 202706, 'the first team round counts for January');
set role authenticated;
select pg_temp.be(1);
select pg_temp.refused($q$select public.versus_queue('kit', 'duel')$q$, 'too_many_matches');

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

-- ---------------------------------------------------------------------------
-- The World Championship: five enter, so the top three seeds walk into the second round
-- ---------------------------------------------------------------------------
reset role;
delete from public.versus_matches; delete from public.versus_cups; delete from public.versus_players;
update public.test_clock set at = '2027-03-02 10:00+00';
create function pg_temp.at(t timestamptz) returns void language plpgsql as $$ begin update public.test_clock set at = t; end $$;
create function pg_temp.cup() returns jsonb language sql as $$ select public.versus_list() -> 'cup' $$;
create function pg_temp.tie(r int, s int) returns jsonb language sql as
  $$ select x from jsonb_array_elements(pg_temp.cup() -> 'ties') x where (x ->> 'round')::int = r and (x ->> 'slot')::int = s $$;
create function pg_temp.mine() returns uuid language sql as
  $$ select (x ->> 'id')::uuid from jsonb_array_elements(public.versus_list() -> 'matches') x
      where x ->> 'cup' is not null and not (x ->> 'done')::boolean $$;
grant execute on all functions in schema pg_temp to authenticated;
set role authenticated;
select pg_temp.be(1);
select pg_temp.sure((pg_temp.cup() ->> 'month')::int = 202703 and (pg_temp.cup() ->> 'entered')::int = 0, 'the month has a championship');
select public.versus_cup_join(true);
select public.versus_cup_join(true);
select pg_temp.be(2); select public.versus_cup_join(true);
select pg_temp.be(3); select public.versus_cup_join(true);
select pg_temp.be(4); select public.versus_cup_join(true);
select pg_temp.be(5); select public.versus_cup_join(true); select public.versus_cup_join(false); select public.versus_cup_join(true);
select pg_temp.sure((pg_temp.cup() ->> 'entered')::int = 5 and (pg_temp.cup() ->> 'mine')::boolean, 'five in, once each');
select pg_temp.sure((pg_temp.cup() -> 'preview' ->> 'size')::int = 8 and jsonb_array_length(pg_temp.cup() -> 'preview' -> 'ties') = 4
  and pg_temp.cup() -> 'preview' -> 'ties' -> 1 -> 'a' ->> 'id' = pg_temp.id(4)::text and pg_temp.cup() -> 'preview' -> 'ties' -> 1 -> 'b' ->> 'id' = pg_temp.id(5)::text
  and pg_temp.cup() -> 'preview' -> 'ties' -> 0 -> 'b' = 'null', 'the bracket fills in as they enter: ' || (pg_temp.cup() ->> 'preview'));
select pg_temp.refused('select public.versus_cup_preview(202703, false)', 'permission denied');
reset role;
update public.versus_players set rating = 600 - 100 * right(user_id::text, 1)::int where right(user_id::text, 1)::int <= 5;
select pg_temp.at('2027-03-08 00:05+00');
set role authenticated;
select pg_temp.be(6);
select pg_temp.sure((pg_temp.cup() ->> 'size')::int = 8 and (pg_temp.cup() ->> 'round')::int = 1, 'the draw is made');
select pg_temp.sure(pg_temp.cup() -> 'preview' = 'null' and (pg_temp.cup() -> 'next_draw' ->> 'size')::int = 0, 'the draw replaces the preview');
select pg_temp.refused('select public.versus_cup_join(true)', 'cup_closed');
select pg_temp.sure(pg_temp.tie(1, 1) -> 'b' = 'null' and pg_temp.tie(1, 1) ->> 'winner' = pg_temp.id(1)::text, 'the top seed has a bye');
select pg_temp.sure(pg_temp.tie(1, 2) -> 'a' ->> 'id' = pg_temp.id(4)::text and pg_temp.tie(1, 2) -> 'b' ->> 'id' = pg_temp.id(5)::text, 'four meets five');
select pg_temp.be(4);
select pg_temp.refused(format('select public.versus_leave(%L)', pg_temp.mine()), 'cannot_leave');
select pg_temp.shoot(pg_temp.mine(), 4, 9.0);
select pg_temp.be(5);
select pg_temp.shoot(pg_temp.mine(), 5, 9.5);
select pg_temp.sure(pg_temp.rating(5) > 100 and pg_temp.rating(4) < 200, 'a tie counts for ratings');
select pg_temp.sure((pg_temp.cup() ->> 'round')::int = 1, 'the next round waits for its day');
select pg_temp.at('2027-03-10 00:05+00');
select pg_temp.sure((pg_temp.cup() ->> 'round')::int = 2 and pg_temp.tie(2, 1) -> 'b' ->> 'id' = pg_temp.id(5)::text, 'five goes on');
select pg_temp.be(1); select pg_temp.shoot(pg_temp.mine(), 1, 9.0);
select pg_temp.be(2); select pg_temp.shoot(pg_temp.mine(), 2, 9.5);
select pg_temp.be(3); select pg_temp.shoot(pg_temp.mine(), 3, 9.5);
select pg_temp.at('2027-03-12 00:05+00');
select pg_temp.sure((pg_temp.cup() ->> 'round')::int = 3, 'the final');
select pg_temp.sure(pg_temp.tie(3, 1) -> 'a' ->> 'id' = pg_temp.id(1)::text, 'the other did not shoot, so the one who did goes on');
select pg_temp.sure(pg_temp.tie(3, 1) -> 'b' ->> 'id' = pg_temp.id(2)::text, 'level cards go to the better seed');
select pg_temp.be(1); select pg_temp.shoot(pg_temp.mine(), 1, 9.0);
select pg_temp.be(2); select pg_temp.shoot(pg_temp.mine(), 2, 10.0);
select pg_temp.sure(not (pg_temp.cup() ->> 'done')::boolean and pg_temp.cup() -> 'champion' = 'null', 'not crowned before the day is out');
select pg_temp.at('2027-03-14 00:05+00');
select pg_temp.sure(pg_temp.cup() -> 'champion' ->> 'id' = pg_temp.id(2)::text, 'a champion: ' || (pg_temp.cup() ->> 'champion'));
select pg_temp.at('2027-04-02 10:00+00');
select pg_temp.sure((pg_temp.cup() ->> 'month')::int = 202704 and pg_temp.cup() -> 'holder' ->> 'id' = pg_temp.id(2)::text, 'holds the title for the next month');
-- one entry is no contest
select public.versus_cup_join(true);
select pg_temp.at('2027-04-08 00:05+00');
select pg_temp.sure((pg_temp.cup() ->> 'done')::boolean and pg_temp.cup() -> 'champion' = 'null', 'no contest');
-- and a final nobody shoots crowns nobody
select pg_temp.at('2027-05-02 10:00+00');
select pg_temp.sure(pg_temp.cup() -> 'holder' = 'null' or pg_temp.cup() ->> 'holder' is null, 'April had no champion');
select public.versus_cup_join(true);
select pg_temp.be(3); select public.versus_cup_join(true);
select pg_temp.at('2027-05-09 00:05+00');
select pg_temp.sure((pg_temp.cup() ->> 'size')::int = 2, 'a final straight away');
select pg_temp.at('2027-05-11 00:05+00');
select pg_temp.sure((pg_temp.cup() ->> 'done')::boolean and pg_temp.cup() -> 'champion' = 'null', 'nobody shot it');
select pg_temp.refused('select public.versus_cup_turn()', 'permission denied');
select pg_temp.refused('select public.versus_team_table(202705)', 'permission denied');

-- ---------------------------------------------------------------------------
-- The team series. June 2027: rounds open Monday the 7th, Thursday the 10th and Monday the 14th
-- ---------------------------------------------------------------------------
reset role;
delete from public.clubs;
select pg_temp.at('2027-06-07 12:00+00');
insert into public.clubs (id, owner, name)
  select ('c0000000-0000-0000-0000-00000000000' || n)::uuid, pg_temp.id(n), 'Club ' || n from unnest(array[1, 4]) n;
insert into public.club_members (user_id, club_id)
  select pg_temp.id(n), ('c0000000-0000-0000-0000-00000000000' || c)::uuid
    from (values (2, 1), (3, 1), (5, 4)) as v (n, c);   -- founders are members already
create function pg_temp.series() returns jsonb language sql as $$ select public.versus_list() -> 'series' $$;
create function pg_temp.card(n int, v numeric) returns void language plpgsql as $$
declare r jsonb;
begin
  perform pg_temp.be(n);
  r := public.versus_team_start('device-000' || n);
  perform pg_temp.sure((r ->> 'kit')::int between 1 and 3 and r ->> 'kit' = pg_temp.series() ->> 'kit', 'one drawn kit for the round');
  perform public.versus_team_post((r ->> 'team')::date, 'device-000' || n, (select jsonb_agg(v) from generate_series(1, 10)));
end $$;
create function pg_temp.table() returns text language sql as
  $$ select string_agg(x ->> 'name' || ' ' || (x ->> 'points'), ', ' order by ord)
       from jsonb_array_elements(pg_temp.series() -> 'table') with ordinality as t (x, ord) $$;
grant execute on all functions in schema pg_temp to authenticated;
set role authenticated;
select pg_temp.be(6);
select pg_temp.refused($q$select public.versus_team_start('device-0006')$q$, 'no_team');
reset role;
insert into public.clubs (id, owner, name) values ('c0000000-0000-0000-0000-000000000006', pg_temp.id(6), 'Club 6');
set role authenticated;
select pg_temp.sure((pg_temp.series() ->> 'round') = '2027-06-07', 'this round');
select pg_temp.card(1, 10.0); select pg_temp.card(2, 9.0); select pg_temp.card(3, 8.0);
select pg_temp.card(4, 10.0); select pg_temp.card(5, 10.0); select pg_temp.card(6, 10.9);
select pg_temp.refused($q$select public.versus_team_start('device-0006')$q$, 'already_shot');
select pg_temp.sure(jsonb_array_length(pg_temp.series() -> 'cards') = 1, 'you see your own team');
select pg_temp.sure(jsonb_array_length(pg_temp.series() -> 'table') = 0, 'no table until a round closes');
select pg_temp.at('2027-06-10 00:05+00');
select pg_temp.sure(pg_temp.table() = 'Club 1 3, Club 4 2, Club 6 1', 'three teams, three points down to one: ' || pg_temp.table());
select pg_temp.be(1);
select public.versus_team_start('device-0001');
select pg_temp.refused($q$select public.versus_team_start('device-other')$q$, 'started_elsewhere');
select pg_temp.refused($q$select public.versus_team_post('2027-06-10', 'device-0001', '[9,9]')$q$, 'bad_card');
select pg_temp.refused($q$select public.versus_team_post('2027-06-07', 'device-0001', '[9,9,9,9,9,9,9,9,9,9]')$q$, 'already_shot');
select public.versus_team_post('2027-06-10', 'device-0001', '[9,9,9,9,9,9,9,9,9,9]');
select pg_temp.card(6, 10.0);
select pg_temp.be(2); select public.versus_team_start('device-0002');
select pg_temp.at('2027-06-14 09:00+00');
select pg_temp.refused($q$select public.versus_team_post('2027-06-10', 'device-0002', '[9,9,9,9,9,9,9,9,9,9]')$q$, 'match_closed');
select pg_temp.card(4, 10.0); select pg_temp.card(5, 10.0);
select pg_temp.at('2027-06-17 00:05+00');
select pg_temp.sure(pg_temp.table() = 'Club 1 4, Club 6 3, Club 4 3', 'level on points, the better average is ahead: ' || pg_temp.table());
select pg_temp.sure(pg_temp.series() -> 'holder' = 'null' or pg_temp.series() ->> 'holder' is null, 'May had no series');
select pg_temp.at('2027-06-30 23:00+00');
select pg_temp.sure(pg_temp.series() ->> 'holder' is null, 'not yet');
select pg_temp.at('2027-07-01 00:05+00');
select pg_temp.sure(pg_temp.series() -> 'holder' ->> 'name' = 'Club 1' and jsonb_array_length(pg_temp.series() -> 'table') = 0,
  'champions of June, and a clean table');
select pg_temp.refused('select * from public.versus_team_cards', 'permission denied');

-- ---------------------------------------------------------------------------
-- Career teams. July 2027: rounds open Thursday the 1st, Monday the 5th and Thursday the 8th. Players 31 and 32 are in no club
-- ---------------------------------------------------------------------------
reset role;
insert into auth.users values (pg_temp.id(31), 'v31'), (pg_temp.id(32), 'v32');
insert into public.board (id, card) values (pg_temp.id(31), '{"name":"P31","ovr":200}'), (pg_temp.id(32), '{"name":"P32","ovr":200}');
select pg_temp.at('2027-07-01 08:00+00');
create function pg_temp.career(n int, team text, v numeric, edge numeric) returns void language plpgsql as $$
declare r jsonb;
begin
  perform pg_temp.be(n);
  r := public.versus_team_start('device-000' || n, jsonb_build_object('name', team,
         'mates', (select jsonb_agg(jsonb_build_object('n', 'Mate ' || k, 'e', edge)) from generate_series(1, 5) k)));
  perform public.versus_team_post((r ->> 'team')::date, 'device-000' || n, (select jsonb_agg(v) from generate_series(1, 10)));
end $$;
create function pg_temp.row(who text) returns jsonb language sql as
  $$ select x from jsonb_array_elements(pg_temp.series() -> 'table') x where x ->> 'name' = who $$;
grant execute on all functions in schema pg_temp to authenticated;
set role authenticated;
select pg_temp.be(31);
select pg_temp.refused($q$select public.versus_team_start('device-00031')$q$, 'no_team');
select pg_temp.refused($q$select public.versus_team_start('device-00031', '{"name":"  "}')$q$, 'no_team');
select pg_temp.career(31, 'Harbour Kestrels', 9.5, 0);
select pg_temp.sure((pg_temp.series() ->> 'shot')::boolean and not (pg_temp.series() ->> 'player')::boolean
  and pg_temp.series() ->> 'crew' = 'Harbour Kestrels' and pg_temp.series() ->> 'club' = pg_temp.id(31)::text, 'a career team');
select pg_temp.sure(jsonb_array_length(pg_temp.series() -> 'cards') = 4, 'you and three teammates: ' || (pg_temp.series() -> 'cards')::text);
-- they shoot close to your card: 9.5 a shot, pulled up toward the kit's usual but never past a third of a ring
select pg_temp.sure((select bool_and((x ->> 'score')::numeric between 83 and 112) and count(distinct x ->> 'score') > 1
  from jsonb_array_elements(pg_temp.series() -> 'cards') x where x ->> 'mate' = 'true'), 'teammates shot their own cards');
-- an edge is held to a quarter of a ring, however it's sent
select pg_temp.career(32, 'Mill Herons', 9.0, 7);
reset role;
select pg_temp.sure((select bool_and((m ->> 'e')::numeric = .25 and (m ->> 'score')::numeric < 109.99)
  from public.versus_team_cards t, jsonb_array_elements(t.mates) m where t.user_id = pg_temp.id(32)), 'edges clamped');
set role authenticated;
select pg_temp.at('2027-07-05 00:05+00');
select pg_temp.be(31);
select pg_temp.sure((pg_temp.row('Harbour Kestrels') ->> 'by') is not null and (pg_temp.row('Harbour Kestrels') ->> 'rounds')::int = 1
  and pg_temp.row('Mill Herons') is not null, 'both on the table: ' || (pg_temp.series() -> 'table')::text);
-- a move to another career team renames it, results and all
select pg_temp.sure(public.versus_crew('Station Road Foxes'), 'renamed');
select pg_temp.sure(pg_temp.row('Harbour Kestrels') is null and (pg_temp.row('Station Road Foxes') ->> 'rounds')::int = 1, 'the results came too');
-- going it alone takes it off; coming back to a team puts the results back
select pg_temp.sure(not public.versus_crew(null), 'alone');
select pg_temp.sure(pg_temp.row('Station Road Foxes') is null and pg_temp.series() ->> 'club' is null and pg_temp.series() ->> 'crew' is null, 'off the table');
select pg_temp.sure(public.versus_crew('North Gate Owls'), 'back on a team');
select pg_temp.sure((pg_temp.row('North Gate Owls') ->> 'rounds')::int = 1, 'and back on the table');
-- joining a player club ends it: this month's results go, and the club takes its place
select pg_temp.career(31, 'North Gate Owls', 9.5, 0);
-- (joined the way the game does it, so the trigger is tried under the player's own rights)
select pg_temp.be(31);
insert into public.club_members (club_id) values ('c0000000-0000-0000-0000-000000000001');
select pg_temp.sure(pg_temp.row('North Gate Owls') is null and (pg_temp.series() ->> 'player')::boolean, 'gone at once');
select pg_temp.sure((pg_temp.series() ->> 'shot')::boolean, 'one card a round, whichever team');
select pg_temp.refused($q$select public.versus_team_start('device-00031')$q$, 'already_shot');
select pg_temp.at('2027-07-08 00:05+00');
select pg_temp.card(31, 9.0);
select pg_temp.at('2027-07-12 00:05+00');
select pg_temp.be(31);
select pg_temp.sure(pg_temp.row('North Gate Owls') is null and pg_temp.row('Club 1') is not null, 'the player club is listed instead');
-- still in the club's member list, but the career has moved on to a generated team: the card goes with the career
select pg_temp.sure(public.versus_side('North Gate Owls', false), 'on a generated team, member or not');
select pg_temp.sure(not (pg_temp.series() ->> 'player')::boolean and pg_temp.series() ->> 'crew' = 'North Gate Owls'
  and pg_temp.series() ->> 'club' = pg_temp.id(31)::text, 'not held to the club: ' || (pg_temp.series() - 'table')::text);
select pg_temp.sure(pg_temp.row('North Gate Owls') is null, 'what was struck stays struck');
select pg_temp.career(31, 'North Gate Owls', 9.5, 0);
select pg_temp.sure(jsonb_array_length(pg_temp.series() -> 'cards') = 4, 'with computer teammates again');
reset role;
select pg_temp.sure((select club_id is null and jsonb_array_length(mates) = 3 from public.versus_team_cards
  where user_id = pg_temp.id(31) and round = '2027-07-12'), 'a career card, not the club''s');
set role authenticated;
select pg_temp.be(31);
select pg_temp.sure(not public.versus_side(null, false), 'alone');
select pg_temp.sure(not (pg_temp.series() ->> 'player')::boolean and pg_temp.series() ->> 'crew' is null
  and pg_temp.series() ->> 'club' is null, 'on no team, and the club does not claim them');
select pg_temp.sure(public.versus_side(null, true), 'back on the club');
select pg_temp.sure((pg_temp.series() ->> 'player')::boolean and pg_temp.series() ->> 'crew' is null, 'the club it is');
select pg_temp.sure(not (pg_temp.series() ->> 'reshoot')::boolean, 'nothing set aside');
reset role;
insert into public.versus_team_voided (round, user_id, was) values (public.versus_team_round(), pg_temp.id(31), '{}');
set role authenticated;
select pg_temp.be(31);
select pg_temp.sure((pg_temp.series() ->> 'reshoot')::boolean, 'told to shoot it again');
select pg_temp.refused('select * from public.versus_team_voided', 'permission denied');
-- and it stays gone if they leave the club and join a career team again
reset role;
delete from public.club_members where user_id = pg_temp.id(31);
set role authenticated;
select pg_temp.be(31);
select pg_temp.sure(public.versus_crew('North Gate Owls'), 'a career team again');
select pg_temp.sure(pg_temp.row('North Gate Owls') is null, 'the old results stay gone');
-- a finished month keeps what it had
select pg_temp.at('2027-08-01 00:05+00');
select pg_temp.be(32);
select pg_temp.sure(public.versus_crew(null) = false, 'player 32 leaves after the month');
reset role;
select pg_temp.sure(exists (select 1 from jsonb_array_elements(public.versus_team_table(202707)) x where x ->> 'name' = 'Mill Herons'), 'July keeps its teams');
-- a team left before the month was out stays out of that month, even if its player comes back later
insert into auth.users values (pg_temp.id(33), 'v33');
insert into public.board (id, card) values (pg_temp.id(33), '{"name":"P33","ovr":200}');
select pg_temp.at('2027-09-02 08:00+00');
set role authenticated;
select pg_temp.career(33, 'Orchard Swifts', 9.5, 0);
select pg_temp.at('2027-09-20 12:00+00');
select pg_temp.be(33);
select pg_temp.sure(not public.versus_crew(null), 'left in September');
select pg_temp.at('2027-10-10 12:00+00');
select pg_temp.be(33);
select pg_temp.sure(public.versus_crew('Orchard Swifts'), 'back in October');
reset role;
select pg_temp.sure(not exists (select 1 from jsonb_array_elements(public.versus_team_table(202709)) x where x ->> 'name' = 'Orchard Swifts'), 'September is not rewritten');
select pg_temp.sure(exists (select 1 from jsonb_array_elements(public.versus_team_table(202707)) x where x ->> 'name' = 'Mill Herons'), 'July is untouched');
-- a membership the game has never spoken about stands, until it says otherwise
insert into auth.users values (pg_temp.id(34), 'v34');
insert into public.board (id, card) values (pg_temp.id(34), '{"name":"P34","ovr":200}');
set role authenticated;
select pg_temp.be(34);
select pg_temp.refused($q$select public.versus_team_start('device-00034', '{"club":true}')$q$, 'no_team');
select pg_temp.sure(not public.versus_side(null, true), 'no club to be on');
insert into public.club_members (club_id) values ('c0000000-0000-0000-0000-000000000001');
reset role;
delete from public.versus_crews where user_id = pg_temp.id(34);
set role authenticated;
select pg_temp.be(34);
select pg_temp.sure((pg_temp.series() ->> 'player')::boolean, 'membership stands');
select pg_temp.sure(not public.versus_side(null, false), 'independent');
select pg_temp.sure(not (pg_temp.series() ->> 'player')::boolean and pg_temp.series() ->> 'crew' is null, 'not claimed by the club');
select pg_temp.refused('select * from public.versus_crews', 'permission denied');
select pg_temp.refused('select public.versus_mate(''{}'', 9)', 'permission denied');
reset role;
\echo 'postal matches: all passed'

-- ---------------------------------------------------------------------------
-- Catch-up brackets. September 2027: the 8th is a Wednesday, so a week holds the ends of rounds on the 10th and 12th,
-- and the next on the 14th, 16th and 18th
reset role;
delete from public.versus_matches; delete from public.versus_cups; delete from public.versus_cup_waiting;
update public.test_clock set at = '2027-09-02 10:00+00';
insert into auth.users select pg_temp.id(n), 'v' || n from generate_series(11, 24) n;
insert into public.board (id, card) select pg_temp.id(n), jsonb_build_object('name', 'L' || n, 'ovr', 50) from generate_series(11, 24) n;
create function pg_temp.late(k int) returns jsonb language sql as
  $$ select x from jsonb_array_elements(public.versus_list() -> 'cup' -> 'late') x where (x ->> 'bracket')::int = k $$;
create function pg_temp.wait(n int, p_join boolean default true) returns void language plpgsql as
  $$ begin perform pg_temp.be(n); perform public.versus_cup_wait(p_join); end $$;
create function pg_temp.brackets() returns int language sql as
  $$ select jsonb_array_length(public.versus_list() -> 'cup' -> 'late') $$;
grant execute on all functions in schema pg_temp to authenticated;
set role authenticated;
select pg_temp.be(1); select public.versus_cup_join(true);
select pg_temp.be(2); select public.versus_cup_join(true);
select pg_temp.refused('select public.versus_cup_wait(true)', 'not_yet');
select pg_temp.at('2027-09-08 00:05+00');
select pg_temp.be(1);
select pg_temp.refused('select public.versus_cup_wait(true)', 'already_in');
select pg_temp.shoot(pg_temp.mine(), 1, 9.0);
select pg_temp.be(2); select pg_temp.shoot(pg_temp.mine(), 2, 10.0);
select pg_temp.wait(11); select pg_temp.wait(12); select pg_temp.wait(12, false);
select pg_temp.sure((pg_temp.cup() ->> 'waiting')::int = 1 and not (pg_temp.cup() ->> 'waiting_mine')::boolean and (pg_temp.cup() ->> 'can_wait')::boolean, 'can step off the list');
select pg_temp.wait(12); select pg_temp.wait(12);
select pg_temp.sure((pg_temp.cup() ->> 'waiting')::int = 2 and (pg_temp.cup() ->> 'waiting_mine')::boolean and pg_temp.brackets() = 0
  and (pg_temp.cup() ->> 'next_late')::timestamptz = '2027-09-10 00:00+00', 'waiting for the round to end: ' || pg_temp.cup()::text);
select pg_temp.sure((pg_temp.cup() -> 'next_draw' ->> 'size')::int = 2 and pg_temp.cup() -> 'next_draw' -> 'ties' -> 0 -> 'a' <> 'null'
  and pg_temp.cup() -> 'next_draw' -> 'ties' -> 0 -> 'b' <> 'null', 'the next bracket fills in too: ' || (pg_temp.cup() ->> 'next_draw'));

-- the 10th: the first round is over, so they get a bracket, and the main one crowns its champion as usual
select pg_temp.at('2027-09-10 00:05+00');
select pg_temp.be(11);
select pg_temp.sure(pg_temp.cup() -> 'champion' ->> 'id' = pg_temp.id(2)::text, 'the main bracket is won');
select pg_temp.sure((pg_temp.late(1) ->> 'size')::int = 2 and (pg_temp.late(1) ->> 'mine')::boolean and (pg_temp.cup() ->> 'waiting')::int = 0
  and (pg_temp.late(1) ->> 'closes')::timestamptz = '2027-09-12 00:05+00', 'a catch-up bracket: ' || pg_temp.late(1)::text);
select pg_temp.sure((select (x ->> 'bracket')::int = 1 and (x ->> 'size')::int = 2 from jsonb_array_elements(public.versus_list() -> 'matches') x
  where x ->> 'id' = pg_temp.mine()::text), 'its tie says which bracket');
select pg_temp.refused('select public.versus_cup_wait(true)', 'already_in');
select pg_temp.shoot(pg_temp.mine(), 11, 10.0);
select pg_temp.be(12); select pg_temp.shoot(pg_temp.mine(), 12, 9.0);
select pg_temp.wait(13); select pg_temp.wait(14);
select pg_temp.at('2027-09-12 00:05+00');
select pg_temp.be(11);
select pg_temp.sure((pg_temp.late(1) ->> 'done')::boolean and pg_temp.late(1) -> 'winner' ->> 'id' = pg_temp.id(11)::text
  and pg_temp.cup() -> 'champion' ->> 'id' = pg_temp.id(2)::text, 'its winner is not the champion');
select pg_temp.sure((pg_temp.late(2) ->> 'size')::int = 2, 'a second that week');

-- a new week, Monday the 13th to Sunday the 19th: the 14th and 16th have one, so the 18th is one too many
select pg_temp.wait(15); select pg_temp.wait(16);
select pg_temp.at('2027-09-14 00:05+00');
select pg_temp.sure(pg_temp.brackets() = 3, 'the first of the next week');
select pg_temp.wait(17); select pg_temp.wait(18);
select pg_temp.at('2027-09-16 00:05+00');
select pg_temp.sure(pg_temp.brackets() = 4, 'and the second');
select pg_temp.wait(19); select pg_temp.wait(20);
select pg_temp.sure((pg_temp.cup() ->> 'next_late')::timestamptz = '2027-09-20 00:00+00', 'the next is after the weekend: ' || (pg_temp.cup() ->> 'next_late'));
select pg_temp.at('2027-09-18 00:05+00');
select pg_temp.sure(pg_temp.brackets() = 4 and (pg_temp.cup() ->> 'waiting')::int = 2, 'two a week');
select pg_temp.at('2027-09-20 00:05+00');
select pg_temp.sure(pg_temp.brackets() = 5 and (pg_temp.cup() ->> 'waiting')::int = 0, 'Monday');

-- one alone waits, and whoever joins after a round has ended waits for the next
select pg_temp.wait(21);
select pg_temp.at('2027-09-22 00:05+00');
select pg_temp.sure(pg_temp.brackets() = 5 and (pg_temp.cup() ->> 'waiting')::int = 1, 'one is not enough');
select pg_temp.wait(22);
select pg_temp.at('2027-09-23 00:05+00');
select pg_temp.sure(pg_temp.brackets() = 5, 'waits for the end of a round');
-- nobody looks until the 27th: it opens then, with the full two days
select pg_temp.at('2027-09-27 06:00+00');
select pg_temp.sure(pg_temp.brackets() = 6 and (pg_temp.late(6) ->> 'closes')::timestamptz = '2027-09-29 06:00+00', 'the last of the month: ' || pg_temp.cup()::text);
select pg_temp.be(23);
select pg_temp.sure(not (pg_temp.cup() ->> 'can_wait')::boolean and pg_temp.cup() ->> 'next_late' is null, 'no more this month');
select pg_temp.refused('select public.versus_cup_wait(true)', 'cup_closed');
select pg_temp.refused('select public.versus_cup_late()', 'permission denied');

select pg_temp.at('2027-10-02 10:00+00');
select pg_temp.sure(pg_temp.cup() -> 'holder' ->> 'id' = pg_temp.id(2)::text and pg_temp.brackets() = 0, 'October: the main winner holds the title');

-- twelve fill a group: it starts without waiting, and the thirteenth opens the next
reset role; create temp table full_lobby (n int, id uuid); grant all on full_lobby to authenticated; set role authenticated;
do $$
begin
  for n in 11 .. 23 loop
    perform pg_temp.be(n);
    insert into full_lobby values (n, public.versus_queue('pro', 'group'));
  end loop;
end $$;
select pg_temp.sure((select count(distinct id) from full_lobby where n <= 22) = 1 and (select id from full_lobby where n = 23) <> (select id from full_lobby where n = 11), 'twelve to a lobby');
select pg_temp.be(11);
select pg_temp.sure((pg_temp.match((select id from full_lobby where n = 11)) ->> 'started')::boolean
  and jsonb_array_length(pg_temp.match((select id from full_lobby where n = 11)) -> 'entries') = 12, 'full, so it has started');
select pg_temp.sure(pg_temp.queue('pro:group') ->> 'waiting' = '1', 'one waiting for the next');
reset role;
select pg_temp.sure((select count(*) from public.versus_cups where month = 202709 and not done) = 0, 'every bracket finished');
set role authenticated;

