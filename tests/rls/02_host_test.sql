-- Hosts see only their own circles, first names, sessions and attendance. Nothing else.
begin;
\ir _helpers.sql
\ir _fixtures.sql

select tests.login('00000000-0000-0000-0000-0000000000b1'); -- host A
set local role authenticated;

-- restricted research and safety data: no access at all
select tests.ok(tests.denied('select * from public.survey_responses'), 'host cannot read survey_responses');
select tests.ok(tests.denied('select * from public.nominations'), 'host cannot read nominations');
select tests.ok(tests.denied('select * from public.survey_tokens'), 'host cannot read survey_tokens');
select tests.ok(tests.denied('select * from public.incidents'), 'host cannot read incidents');
select tests.ok(
  tests.denied($$insert into public.incidents (summary) values ('x')$$),
  'host cannot create incidents directly'
);

-- money
select tests.ok(tests.rows('select * from public.payments') = 0, 'host sees no payments');

-- members: no direct access; never safety_note
select tests.ok(tests.rows('select id from public.members') = 0, 'host sees no rows in members');
select tests.ok(tests.denied('select safety_note from public.members'), 'host cannot select members.safety_note');
select tests.ok(tests.denied('select * from public.members'), 'host cannot select * from members');

-- other admin-only data
select tests.ok(tests.rows('select * from public.surveys') = 0, 'host sees no surveys');
select tests.ok(tests.rows('select * from public.consents') = 0, 'host sees no consents');
select tests.ok(tests.rows('select * from public.audit_log') = 0, 'host sees no audit_log');
select tests.ok(tests.rows('select * from public.settings') = 0, 'host sees no settings');
select tests.ok(tests.rows('select * from public.registrations') = 0, 'host sees no registrations');
select tests.ok(tests.rows('select * from public.circle_members') = 0, 'host sees no raw circle_members');
select tests.ok(tests.rows('select * from public.orgs') = 0, 'host sees no orgs');

-- own data only
select tests.ok(tests.rows('select * from public.circles') = 1, 'host sees exactly one circle');
select tests.ok(
  (select id from public.circles) = '30000000-0000-0000-0000-000000000001',
  'the circle host A sees is circle A'
);
select tests.ok(tests.rows('select * from public.hosts') = 1, 'host sees only their own host row');
select tests.ok(tests.rows('select * from public.seasons') = 1, 'host sees the season of their circle');
select tests.ok(tests.rows('select * from public.sessions') = 1, 'host sees only own sessions');
select tests.ok(tests.rows('select * from public.attendance') = 1, 'host sees only own attendance');
select tests.ok(tests.rows('select * from public.staff') = 1, 'host sees only own staff row');

-- roster view: own circle, first names only
select tests.ok(tests.rows('select * from public.host_circle_roster') = 4, 'roster shows the 4 members of circle A');
select tests.ok(
  not exists (
    select 1 from public.host_circle_roster
    where circle_id <> '30000000-0000-0000-0000-000000000001'
  ),
  'roster has no members of other circles'
);

-- attendance writes
select tests.ok(
  tests.affected($$insert into public.attendance (session_id, member_id, present)
    values ('50000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002', true)$$) = 1,
  'host can mark attendance for a member of own circle'
);
select tests.ok(
  tests.denied($$insert into public.attendance (session_id, member_id, present)
    values ('50000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000006', true)$$),
  'host cannot mark attendance for a member outside own circle'
);
select tests.ok(
  tests.denied($$insert into public.attendance (session_id, member_id, present)
    values ('50000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000006', true)$$),
  'host cannot mark attendance in another host''s session'
);
select tests.ok(
  tests.affected($$update public.attendance set present = false
    where session_id = '50000000-0000-0000-0000-000000000002'$$) = 0,
  'host cannot update attendance in another host''s session'
);

-- session writes: host_note/status only, own sessions only
select tests.ok(
  tests.affected($$update public.sessions set host_note = 'went well', status = 'held'
    where id = '50000000-0000-0000-0000-000000000001'$$) = 1,
  'host can write a note on own session'
);
select tests.ok(
  tests.denied($$update public.sessions set topic = 'changed'
    where id = '50000000-0000-0000-0000-000000000001'$$),
  'host cannot change a session topic'
);
select tests.ok(
  tests.affected($$update public.sessions set host_note = 'x'
    where id = '50000000-0000-0000-0000-000000000002'$$) = 0,
  'host cannot write on another host''s session'
);
select tests.ok(
  tests.affected($$delete from public.sessions$$) = 0,
  'host cannot delete sessions'
);
select tests.ok(
  tests.affected($$update public.circles set name = 'renamed'$$) = 0,
  'host cannot edit circles'
);

-- host B sees circle B, not A
reset role;
select tests.login('00000000-0000-0000-0000-0000000000b2');
set local role authenticated;
select tests.ok(
  (select id from public.circles) = '30000000-0000-0000-0000-000000000002',
  'host B sees only circle B'
);
select tests.ok(
  (select count(*) from public.host_circle_roster where circle_id = '30000000-0000-0000-0000-000000000001') = 0,
  'host B cannot see circle A roster'
);

rollback;
