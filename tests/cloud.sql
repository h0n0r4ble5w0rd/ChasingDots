\set ON_ERROR_STOP on
insert into auth.users values ('aaaaaaaa-0000-0000-0000-000000000001','a'), ('bbbbbbbb-0000-0000-0000-000000000002','b');

create function pg_temp.as_user(u text, anonymous boolean default false) returns void language sql as
  $$ select set_config('request.jwt.claims', json_build_object('sub', u, 'is_anonymous', anonymous)::text, false) $$;
create function pg_temp.refused(q text, why text) returns void language plpgsql as $$
begin
  begin execute q; exception when others then
    if sqlerrm !~* why then raise exception 'refused for the wrong reason: % (%)', sqlerrm, q; end if; return; end;
  raise exception 'should have been refused: %', q;
end $$;
create function pg_temp.save(n integer) returns text language sql as
  $$ select json_build_object('name','Robin','season',1,'stats',json_build_object('b',n))::text $$;
grant execute on all functions in schema pg_temp to anon, authenticated;

set role anon;
select pg_temp.refused('select * from public.save_versions', 'permission denied');
select pg_temp.refused('select public.save_list()', 'permission denied');
reset role;

set role authenticated;
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
-- no one reaches the table itself
select pg_temp.refused('select * from public.save_versions', 'permission denied');
select pg_temp.refused('delete from public.save_versions', 'permission denied');
select pg_temp.refused('update public.save_versions set data = ''x''', 'permission denied');
select pg_temp.refused('insert into public.save_versions (user_id, career, rev, data) values (auth.uid(), ''c-abcdef'', 1, ''{}'')', 'permission denied');
-- the leaderboard's anonymous sign-in is not an account
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001', true);
select pg_temp.refused('select public.save_list()', 'sign_in');
select pg_temp.refused(format('select public.save_put(''c-abcdef'', 0, %L, 1, ''x'')', pg_temp.save(1)), 'sign_in');
select pg_temp.as_user('aaaaaaaa-0000-0000-0000-000000000001');
-- junk never gets in
select pg_temp.refused('select public.save_put(''c-abcdef'', 0, ''not json'', 1, '''')', 'bad_save');
select pg_temp.refused('select public.save_put(''c-abcdef'', 0, ''{}'', 1, '''')', 'bad_save');
select pg_temp.refused('select public.save_put(''c-abcdef'', 0, ''[1]'', 1, '''')', 'bad_save');
select pg_temp.refused(format('select public.save_put(''BAD ID'', 0, %L, 1, '''')', pg_temp.save(1)), 'bad_save');

do $$
declare r jsonb; i integer;
begin
  r := public.save_put('c-abcdef', 0, pg_temp.save(1), 10, 'a Mac');
  assert r ->> 'ok' = 'true' and r ->> 'rev' = '1', 'first save';
  r := public.save_put('c-abcdef', 0, pg_temp.save(1), 10, 'a Mac');
  assert r ->> 'ok' = 'true' and r ->> 'rev' = '1', 'sending the same thing twice adds nothing';
  r := public.save_put('c-abcdef', 0, pg_temp.save(2), 10, 'an iPhone');
  assert r ->> 'reason' = 'conflict' and r ->> 'rev' = '1' and r ->> 'name' = 'Robin', 'a device that is behind writes nothing';
  r := public.save_put('c-abcdef', 1, pg_temp.save(2), 9, 'old page');
  assert r ->> 'reason' = 'old_build', 'an older game cannot write over a newer one';
  assert public.save_get('c-abcdef') ->> 'data' = pg_temp.save(1), 'and nothing changed';
  for i in 2..80 loop
    r := public.save_put('c-abcdef', i - 1, pg_temp.save(i), case when i < 6 then 10 else 11 end, 'a Mac');
    assert r ->> 'rev' = i::text, 'save ' || i;
  end loop;
  assert public.save_get('c-abcdef', 1) is not null, 'the first save of a game version is kept';
  assert public.save_get('c-abcdef', 5) is not null, 'the last save a game version made is kept';
  assert public.save_get('c-abcdef', 6) is not null, 'the first save of the next version is kept';
  assert public.save_get('c-abcdef', 20) is null, 'the rest are thinned';
  assert public.save_get('c-abcdef') ->> 'rev' = '80' and public.save_get('c-abcdef', 51) is not null, 'the latest 30 stay';
  assert jsonb_array_length(public.save_history('c-abcdef')) = 33, 'history: ' || jsonb_array_length(public.save_history('c-abcdef'));
  assert jsonb_array_length(public.save_list()) = 1, 'one career listed';
  for i in 2..40 loop perform public.save_put('c-more-' || lpad(i::text, 3, '0'), 0, pg_temp.save(i), 11, ''); end loop;
end $$;
select pg_temp.refused(format('select public.save_put(''c-one-too-many'', 0, %L, 11, '''')', pg_temp.save(1)), 'too_many');

-- another account sees none of it
select pg_temp.as_user('bbbbbbbb-0000-0000-0000-000000000002');
do $$ begin
  assert public.save_list() = '[]'::jsonb, 'no one else''s careers';
  assert public.save_get('c-abcdef') is null and public.save_history('c-abcdef') = '[]'::jsonb, 'no one else''s versions';
  assert public.save_put('c-abcdef', 0, pg_temp.save(999), 1, '') ->> 'rev' = '1', 'the same id is separate per account';
end $$;
reset role;
do $$ begin
  assert (select data from public.save_versions where user_id::text like 'aaaa%' and career = 'c-abcdef' and rev = 80) = pg_temp.save(80), 'untouched';
end $$;
truncate auth.users cascade;
\echo database: all passed
