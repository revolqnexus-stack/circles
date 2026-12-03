-- Anonymous visitors and signed-in users without a staff role.
begin;
\ir _helpers.sql
\ir _fixtures.sql

-- anon
select tests.logout();
set local role anon;
select tests.ok(tests.rows($$select * from public.events where id::text like '60000000-%'$$) = 1, 'anon sees only published events');
select tests.ok(
  tests.rows($$select * from public.events where status <> 'published'$$) = 0,
  'anon sees no draft events'
);
select tests.ok(tests.denied('select id from public.members'), 'anon cannot read members');
select tests.ok(tests.denied('select * from public.payments'), 'anon cannot read payments');
select tests.ok(tests.denied('select * from public.survey_responses'), 'anon cannot read survey_responses');
select tests.ok(tests.denied('select * from public.incidents'), 'anon cannot read incidents');
select tests.ok(tests.denied('select * from public.registrations'), 'anon cannot read registrations');
select tests.ok(tests.denied('select * from public.host_circle_roster'), 'anon cannot read host roster');
select tests.ok(
  tests.denied($$insert into public.events (slug, title, starts_at) values ('x', 'x', now())$$),
  'anon cannot create events'
);
select tests.ok(
  tests.denied($$insert into public.members (full_name, display_name, age, consent_data_at, consent_surveys_at)
    values ('x', 'x', 20, now(), now())$$),
  'anon cannot insert members directly (registration goes through the server)'
);

-- signed in, no staff row
reset role;
select tests.login('00000000-0000-0000-0000-0000000000c1');
set local role authenticated;
select tests.ok(tests.rows($$select * from public.events where status <> 'published'$$) = 0, 'stranger sees no draft events');
select tests.ok(tests.rows('select id from public.members') = 0, 'stranger sees no members');
select tests.ok(tests.rows('select * from public.circles') = 0, 'stranger sees no circles');
select tests.ok(tests.rows('select * from public.payments') = 0, 'stranger sees no payments');
select tests.ok(tests.rows('select * from public.sessions') = 0, 'stranger sees no sessions');
select tests.ok(tests.rows('select * from public.staff') = 0, 'stranger sees no staff rows');
select tests.ok(tests.rows('select * from public.host_circle_roster') = 0, 'stranger sees no roster rows');
select tests.ok(
  tests.affected($$update public.events set title = 'hacked'$$) = 0,
  'stranger cannot edit events'
);

rollback;
