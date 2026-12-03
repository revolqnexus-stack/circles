-- Admins manage everything, but restricted research/safety data stays server-side only.
begin;
\ir _helpers.sql
\ir _fixtures.sql

select tests.login('00000000-0000-0000-0000-0000000000a1');
set local role authenticated;

select tests.ok(tests.rows($$select * from public.circles where id::text like '30000000-%'$$) = 2, 'admin sees all circles');
select tests.ok(tests.rows($$select * from public.payments where id::text like '70000000-%'$$) = 1, 'admin sees payments');
select tests.ok(tests.rows($$select * from public.events where id::text like '60000000-%'$$) = 2, 'admin sees draft and published events');
select tests.ok(tests.rows($$select id, display_name from public.members where id::text like '20000000-%'$$) = 8, 'admin sees members');
select tests.ok(tests.rows('select * from public.settings') > 0, 'admin sees settings');
select tests.ok(tests.rows($$select * from public.staff where user_id::text like '00000000-0000-0000-0000-0000000000%'$$) >= 3, 'admin sees all staff');

select tests.ok(
  tests.affected($$update public.settings set value = '19900' where key = 'event.ticket_paise'$$) = 1,
  'admin can change settings'
);
select tests.ok(
  tests.affected($$update public.members set display_name = 'Mx' where id = '20000000-0000-0000-0000-000000000001'$$) = 1,
  'admin can edit member profile fields'
);

-- restricted even for admins (aggregate access goes through server code with min cell size)
select tests.ok(tests.denied('select safety_note from public.members'), 'admin cannot read members.safety_note from the client');
select tests.ok(
  tests.denied($$update public.members set safety_note = 'x'$$),
  'admin cannot write members.safety_note from the client'
);
select tests.ok(tests.denied('select * from public.survey_responses'), 'admin cannot read raw survey_responses from the client');
select tests.ok(tests.denied('select * from public.nominations'), 'admin cannot read raw nominations from the client');
select tests.ok(tests.denied('select * from public.survey_tokens'), 'admin cannot read survey_tokens from the client');
select tests.ok(tests.denied('select * from public.incidents'), 'admin cannot read incidents from the client');

-- money and logs are written only by server code
select tests.ok(
  tests.denied($$update public.payments set status = 'refunded'$$),
  'admin cannot change payments from the client'
);
select tests.ok(
  tests.denied($$insert into public.audit_log (action, entity) values ('x', 'y')$$),
  'admin cannot forge audit_log entries'
);
select tests.ok(
  tests.denied($$insert into public.staff (user_id, role) values ('00000000-0000-0000-0000-0000000000c1', 'admin')$$),
  'nobody can grant staff roles from the client'
);

-- an admin is not a host: the roster view is empty
select tests.ok(tests.rows('select * from public.host_circle_roster') = 0, 'admin gets no rows from host roster view');

rollback;
