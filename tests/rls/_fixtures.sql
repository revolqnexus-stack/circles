-- Fixtures, inserted as the table owner inside the test transaction.
-- Two hosts (A, B), each with one circle; one admin; one signed-in user with no staff row.

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin@test.local'),
  ('00000000-0000-0000-0000-0000000000b1', 'host-a@test.local'),
  ('00000000-0000-0000-0000-0000000000b2', 'host-b@test.local'),
  ('00000000-0000-0000-0000-0000000000c1', 'stranger@test.local');

insert into public.hosts (id, full_name, whatsapp, kind) values
  ('10000000-0000-0000-0000-000000000001', 'Host A', '+910000000001', 'student'),
  ('10000000-0000-0000-0000-000000000002', 'Host B', '+910000000002', 'student');

insert into public.staff (user_id, role, host_id) values
  ('00000000-0000-0000-0000-0000000000a1', 'admin', null),
  ('00000000-0000-0000-0000-0000000000b1', 'host', '10000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-0000000000b2', 'host', '10000000-0000-0000-0000-000000000002');

insert into public.members
  (id, full_name, display_name, age, whatsapp, segment, languages, evening_slots, safety_note,
   consent_data_at, consent_surveys_at)
select
  ('20000000-0000-0000-0000-00000000000' || n)::uuid,
  'Member ' || n || ' Fullname', 'M' || n, 19 + n, '+91900000000' || n, 'student',
  '{en,ml}', '{mon,wed}', 'restricted note ' || n, now(), now()
from generate_series(1, 8) n;

insert into public.seasons (id, name, kind, starts_on) values
  ('40000000-0000-0000-0000-000000000001', 'Test season', '6w', '2027-03-15');

insert into public.circles (id, season_id, name, kind, host_id) values
  ('30000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', 'Circle A', 'student', '10000000-0000-0000-0000-000000000001'),
  ('30000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000001', 'Circle B', 'student', '10000000-0000-0000-0000-000000000002');

-- members 1-4 in circle A, 5-8 in circle B
insert into public.circle_members (circle_id, member_id)
select
  case when n <= 4 then '30000000-0000-0000-0000-000000000001'::uuid
       else '30000000-0000-0000-0000-000000000002'::uuid end,
  ('20000000-0000-0000-0000-00000000000' || n)::uuid
from generate_series(1, 8) n;

insert into public.sessions (id, circle_id, week_no, topic) values
  ('50000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 1, 'intro'),
  ('50000000-0000-0000-0000-000000000002', '30000000-0000-0000-0000-000000000002', 1, 'intro');

insert into public.attendance (session_id, member_id, present) values
  ('50000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', true),
  ('50000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000005', true);

insert into public.events (id, slug, title, starts_at, status) values
  ('60000000-0000-0000-0000-000000000001', 'published-night', 'Published', '2027-03-06 13:30+00', 'published'),
  ('60000000-0000-0000-0000-000000000002', 'draft-night', 'Draft', '2027-04-06 13:30+00', 'draft');

insert into public.registrations (event_id, member_id) values
  ('60000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001');

insert into public.payments (id, member_id, circle_id, kind, amount_paise, razorpay_order_id, status) values
  ('70000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001',
   '30000000-0000-0000-0000-000000000001', 'deposit', 50000, 'order_test_1', 'paid');

insert into public.surveys (id, kind, circle_id, due_at) values
  ('80000000-0000-0000-0000-000000000001', 'week4', '30000000-0000-0000-0000-000000000001', now());

insert into public.survey_tokens (token_hash, survey_id, member_id) values
  (repeat('a', 64), '80000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001');

insert into public.survey_responses (survey_id, member_id, loneliness_1, loneliness_2, loneliness_3) values
  ('80000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 2, 2, 1);

insert into public.nominations (survey_id, from_member, to_member) values
  ('80000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002');

insert into public.incidents (id, circle_id, summary) values
  ('90000000-0000-0000-0000-000000000001', '30000000-0000-0000-0000-000000000001', 'test incident');

insert into public.consents (member_id, purpose, granted) values
  ('20000000-0000-0000-0000-000000000001', 'data_processing', true);

insert into public.audit_log (action, entity) values ('test', 'members');
