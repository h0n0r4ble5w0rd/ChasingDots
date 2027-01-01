-- setup.sql: a visitor's place on the leaderboard, and their club, move to the account they sign in to
\set ON_ERROR_STOP on
insert into auth.users values ('11111111-0000-0000-0000-000000000001', null), ('22222222-0000-0000-0000-000000000002', 'c'),
 ('33333333-0000-0000-0000-000000000003', null), ('44444444-0000-0000-0000-000000000004', 'd');

create function pg_temp.as_user(u text, anonymous boolean default false) returns void language sql as
  $$ select set_config('request.jwt.claims', json_build_object('sub', u, 'is_anonymous', anonymous)::text, false) $$;
create function pg_temp.refused(q text, why text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then
    if sqlerrm !~* why then raise exception 'refused for the wrong reason: % (%)', sqlerrm, q; end if; return; end;
  raise exception 'should have been refused: %', q;
end $$;
create function pg_temp.sure(ok boolean, what text) returns void language plpgsql as
  $$ begin if ok is not true then raise exception 'not true: %', what; end if; end $$;
grant execute on all functions in schema pg_temp to anon, authenticated;
create temp table codes (n integer, code uuid); grant all on codes to anon, authenticated;

set role anon;
select pg_temp.refused('select public.board_release()', 'permission denied');
select pg_temp.refused('select public.board_claim(gen_random_uuid())', 'permission denied');
reset role;

set role authenticated;
-- a visitor with a score and a club
select pg_temp.as_user('11111111-0000-0000-0000-000000000001', true);
insert into public.board (id, card) values (auth.uid(), '{"name":"Visitor","ovr":250}');
insert into public.clubs (name) values ('Visitor Rifles');
select pg_temp.refused('select * from public.board_handover', 'permission denied');
select pg_temp.refused('select public.board_claim(gen_random_uuid())', 'accounts_only');
insert into codes select 1, public.board_release();
-- their account takes it over
select pg_temp.as_user('22222222-0000-0000-0000-000000000002');
select pg_temp.refused('select public.board_release()', 'visitors_only');
select pg_temp.sure(not public.board_claim(gen_random_uuid()), 'a made up code does nothing');
select pg_temp.sure(public.board_claim((select code from codes where n = 1)), 'claimed');
select pg_temp.sure(not public.board_claim((select code from codes where n = 1)), 'a code works once');
select pg_temp.sure((select count(*) = 1 and bool_and(id = auth.uid() and card ->> 'name' = 'Visitor') from public.board), 'one entry, now the account');
select pg_temp.sure((select owner = auth.uid() from public.clubs where name = 'Visitor Rifles'), 'still founder');
select pg_temp.sure((select count(*) = 1 and bool_and(user_id = auth.uid()) from public.club_members), 'still a member');

-- an account already on the board keeps its own score, and picks up the club a second browser was in
select pg_temp.as_user('33333333-0000-0000-0000-000000000003', true);
insert into public.board (id, card) values (auth.uid(), '{"name":"Old laptop","ovr":10}');
insert into codes select 2, public.board_release();
select pg_temp.as_user('44444444-0000-0000-0000-000000000004');
insert into public.board (id, card) values (auth.uid(), '{"name":"Mine","ovr":90}');
select pg_temp.as_user('33333333-0000-0000-0000-000000000003', true);
insert into public.club_members (club_id) select id from public.clubs where name = 'Visitor Rifles';
select pg_temp.as_user('44444444-0000-0000-0000-000000000004');
select pg_temp.sure(public.board_claim((select code from codes where n = 2)), 'claimed again');
select pg_temp.sure((select card ->> 'name' = 'Mine' from public.board where id = auth.uid()), 'own score kept');
select pg_temp.sure(not exists (select 1 from public.board where card ->> 'name' = 'Old laptop'), 'visitor entry gone');
select pg_temp.sure(exists (select 1 from public.club_members where user_id = auth.uid()), 'club place moved');
reset role;
\echo 'leaderboard database: all passed'

-- shared perks and invites: members buy levels in order, founders invite, nobody else can do either
reset role;
insert into auth.users values ('66666666-0000-0000-0000-000000000006', 'f'), ('77777777-0000-0000-0000-000000000007', 'g'), ('88888888-0000-0000-0000-000000000008', 'h');
set role authenticated;
select pg_temp.as_user('66666666-0000-0000-0000-000000000006');
insert into public.board (id, card) values (auth.uid(), '{"name":"Founder","ovr":300}');
insert into public.clubs (name, open) values ('Perk Club', false);
select pg_temp.as_user('77777777-0000-0000-0000-000000000007');
insert into public.board (id, card) values (auth.uid(), '{"name":"Scouted","ovr":40}');
select pg_temp.refused($q$insert into public.club_members (club_id) select id from public.clubs where name = 'Perk Club'$q$, 'club_closed');
select pg_temp.refused($q$insert into public.club_invites (club_id, user_id) select id, auth.uid() from public.clubs where name = 'Perk Club'$q$, 'row-level security');
select pg_temp.refused($q$insert into public.club_perks (club_id, perk, level) select id, 'lab', 1 from public.clubs where name = 'Perk Club'$q$, 'row-level security');
select pg_temp.as_user('66666666-0000-0000-0000-000000000006');
insert into public.club_invites (club_id, user_id) select id, '77777777-0000-0000-0000-000000000007' from public.clubs where name = 'Perk Club';
select pg_temp.as_user('88888888-0000-0000-0000-000000000008');
insert into public.board (id, card) values (auth.uid(), '{"name":"Stranger","ovr":40}');
select pg_temp.sure((select count(*) = 0 from public.club_invites), 'a stranger sees no invites');
select pg_temp.as_user('77777777-0000-0000-0000-000000000007');
select pg_temp.sure((select count(*) = 1 from public.club_invites), 'the player sees theirs');
insert into public.club_members (club_id) select id from public.clubs where name = 'Perk Club';
select pg_temp.sure((select count(*) = 0 from public.club_invites), 'joining uses the invite up');
insert into public.club_perks (club_id, perk, level) select id, 'lab', 1 from public.clubs where name = 'Perk Club';
select pg_temp.refused($q$insert into public.club_perks (club_id, perk, level) select id, 'lab', 1 from public.clubs where name = 'Perk Club'$q$, 'perk_order|duplicate');
select pg_temp.refused($q$insert into public.club_perks (club_id, perk, level) select id, 'lab', 3 from public.clubs where name = 'Perk Club'$q$, 'perk_order');
select pg_temp.refused($q$insert into public.club_perks (club_id, perk, level) select id, 'gold', 1 from public.clubs where name = 'Perk Club'$q$, 'perk');
select pg_temp.refused($q$update public.club_perks set level = 4$q$, 'permission denied');
select pg_temp.refused($q$delete from public.club_perks$q$, 'permission denied');
select pg_temp.as_user('66666666-0000-0000-0000-000000000006');
insert into public.club_perks (club_id, perk, level) select id, 'lab', 2 from public.clubs where name = 'Perk Club';
select pg_temp.sure((select count(*) = 2 and max(level) = 2 from public.club_perks), 'two members, two levels');
insert into public.club_perks (club_id, perk, level) select c.id, 'gym', n from public.clubs c, generate_series(1, 1) n where c.name = 'Perk Club';
select pg_temp.refused($q$insert into public.club_perks (club_id, perk, level) select id, 'gym', 7 from public.clubs where name = 'Perk Club'$q$, 'perk_order|level_check');
delete from public.clubs where name = 'Perk Club';
select pg_temp.sure((select count(*) = 0 from public.club_perks), 'closing a club takes its perks with it');
reset role;
\echo 'club perks and invites: all passed'

-- a card with numbers the game can't produce is turned away; an ordinary one is taken
reset role;
insert into auth.users values ('55555555-0000-0000-0000-000000000005', 'e');
set role authenticated;
select pg_temp.as_user('55555555-0000-0000-0000-000000000005');
select pg_temp.refused($q$insert into public.board (id, card) values (auth.uid(), '{"name":"Faker","ovr":100000}')$q$, 'bad_card');
select pg_temp.refused($q$insert into public.board (id, card) values (auth.uid(), '{"name":"Faker","avg":11.5}')$q$, 'bad_card');
select pg_temp.refused($q$insert into public.board (id, card) values (auth.uid(), '{"name":"Faker","season":2,"worlds":9}')$q$, 'bad_card');
select pg_temp.refused($q$insert into public.board (id, card) values (auth.uid(), '{"name":"Faker","d":{"ar10":[5,1200,1200,1200]}}')$q$, 'bad_card');
select pg_temp.refused($q$insert into public.board (id, card) values (auth.uid(), '{"name":"A name far longer than the game allows"}')$q$, 'bad_card');
insert into public.board (id, card) values (auth.uid(), '{"name":"Honest","tier":3,"age":30,"season":14,"ovr":246,"avg":10.89,"worlds":7,"titles":7,"reg":null,"mx":null,"jr":0,"jh":null,"d":{"ar10":[40,1050,1089,1060,12,9,1,10],"bia":[3,9200,8800,9100,1,0,0,200],"sb":[3,8600,8100,8400,1,0,0,200]}}');
-- both biathlons are times, so neither is held to the rifle limit, and a rifle score still is
select pg_temp.refused($q$update public.board set card = '{"name":"Honest","d":{"ar10":[40,1101,1089,1060,12,9,1,10],"sb":[3,8600,8100,8400,1,0,0,200]}}' where id = auth.uid()$q$, 'bad_card');
select pg_temp.sure((select card ->> 'name' = 'Honest' from public.board where id = auth.uid()), 'an ordinary card is taken');
delete from public.board where id = auth.uid();
reset role;
