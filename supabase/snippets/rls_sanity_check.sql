-- Independent RLS sanity check. Safe to run against production:
-- everything happens in one transaction that is ROLLED BACK at the end, so the fake host,
-- circles and rows below never persist.
--
-- Run with psql so you can see the NOTICE lines:
--   psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/snippets/rls_sanity_check.sql
-- Every check prints "PASS ...". The first failure aborts with "FAIL ...".

begin;

-- 1. RLS is on for every table
do $$
declare t text;
begin
  select string_agg(tablename, ', ') into t from pg_tables where schemaname = 'public' and not rowsecurity;
  if t is not null then raise exception 'FAIL rls off on: %', t; end if;
  raise notice 'PASS rls is enabled on every public table';
end $$;

-- fake data: two hosts with one circle each, plus one survey response and one incident
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000f001', 'sanity-host-a@example.invalid'),
  ('00000000-0000-0000-0000-00000000f002', 'sanity-host-b@example.invalid');
insert into public.hosts (id, full_name, kind) values
  ('00000000-0000-0000-0000-00000000f101', 'Sanity Host A', 'student'),
  ('00000000-0000-0000-0000-00000000f102', 'Sanity Host B', 'student');
insert into public.staff (user_id, role, host_id) values
  ('00000000-0000-0000-0000-00000000f001', 'host', '00000000-0000-0000-0000-00000000f101'),
  ('00000000-0000-0000-0000-00000000f002', 'host', '00000000-0000-0000-0000-00000000f102');
insert into public.seasons (id, name, kind, starts_on) values
  ('00000000-0000-0000-0000-00000000f201', 'Sanity season', '6w', '2027-03-15');
insert into public.circles (id, season_id, name, kind, host_id) values
  ('00000000-0000-0000-0000-00000000f301', '00000000-0000-0000-0000-00000000f201', 'Sanity A', 'student', '00000000-0000-0000-0000-00000000f101'),
  ('00000000-0000-0000-0000-00000000f302', '00000000-0000-0000-0000-00000000f201', 'Sanity B', 'student', '00000000-0000-0000-0000-00000000f102');
insert into public.members (id, full_name, display_name, age, consent_data_at, consent_surveys_at) values
  ('00000000-0000-0000-0000-00000000f401', 'Sanity Member', 'Sanity', 20, now(), now());
insert into public.surveys (id, kind, due_at) values ('00000000-0000-0000-0000-00000000f501', 'week4', now());
insert into public.survey_responses (survey_id, member_id, loneliness_1)
  values ('00000000-0000-0000-0000-00000000f501', '00000000-0000-0000-0000-00000000f401', 2);
insert into public.incidents (summary) values ('sanity incident');
insert into public.payments (member_id, kind, amount_paise, status)
  values ('00000000-0000-0000-0000-00000000f401', 'deposit', 50000, 'paid');

-- 2. anon: survey_responses and incidents return nothing or permission denied
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);
do $$
declare n bigint;
begin
  begin
    select count(*) into n from public.survey_responses;
    if n > 0 then raise exception 'FAIL anon read % survey_responses', n; end if;
  exception when insufficient_privilege then null;
  end;
  begin
    select count(*) into n from public.incidents;
    if n > 0 then raise exception 'FAIL anon read % incidents', n; end if;
  exception when insufficient_privilege then null;
  end;
  raise notice 'PASS anon cannot read survey_responses or incidents';
end $$;
reset role;

-- 3. authenticated fake host A: only own circle; no surveys, incidents or payments
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000f001","role":"authenticated"}', true);
set local role authenticated;
do $$
declare n bigint; ids text;
begin
  select count(*), string_agg(name, ',') into n, ids from public.circles;
  if n <> 1 or ids <> 'Sanity A' then raise exception 'FAIL host A sees circles: % (%)', n, ids; end if;
  raise notice 'PASS host A sees only circle "Sanity A"';

  begin
    select count(*) into n from public.survey_responses;
    if n > 0 then raise exception 'FAIL host read % survey_responses', n; end if;
  exception when insufficient_privilege then null;
  end;
  begin
    select count(*) into n from public.incidents;
    if n > 0 then raise exception 'FAIL host read % incidents', n; end if;
  exception when insufficient_privilege then null;
  end;
  select count(*) into n from public.payments;
  if n > 0 then raise exception 'FAIL host read % payments', n; end if;
  raise notice 'PASS host cannot read survey_responses, incidents or payments';
end $$;
reset role;

rollback;
