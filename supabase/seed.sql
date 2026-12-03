-- Local development seed (fake people only). Applied by `supabase db reset`; never pushed to production.
-- 1 org, 1 published event, 100 members with registrations, 2 hosts, 1 season, 3 circles of 6
-- with 6 weekly sessions each. Deterministic: same data on every reset.

insert into public.orgs (id, name, kind, city) values
  ('a0000000-0000-0000-0000-000000000001', 'St. Thomas College (demo)', 'college', 'Thrissur');

insert into public.events (id, slug, title, org_id, starts_at, venue, capacity, status) values
  ('e0000000-0000-0000-0000-000000000001', 'circles-night-st-thomas', 'Circles Night at St. Thomas',
   'a0000000-0000-0000-0000-000000000001', '2027-03-06 13:30:00+00', -- 19:00 IST
   'College auditorium (demo)', 120, 'published');

-- 100 fake members. Names are built from short lists so they read naturally but are clearly fake.
insert into public.members
  (id, full_name, display_name, age, whatsapp, email, segment, org_id, city, languages, women_only,
   temperament, evening_slots, goal, consent_data_at, consent_surveys_at)
select
  ('b0000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid,
  first_names[1 + (n % 20)] || ' ' || last_names[1 + ((n * 7) % 10)] || ' (demo ' || n || ')',
  first_names[1 + (n % 20)],
  18 + (n % 8),                                           -- 18..25
  '+9199000' || lpad(n::text, 5, '0'),
  'demo' || n || '@example.invalid',
  case when n % 10 = 0 then 'other' else 'student' end,
  'a0000000-0000-0000-0000-000000000001',
  'Thrissur',
  case n % 4 when 0 then '{en}'::text[] when 1 then '{ml}'::text[] else '{en,ml}'::text[] end,
  (n % 13 = 0),
  1 + (n % 5)::smallint,
  case n % 3 when 0 then '{mon,wed}'::text[] when 1 then '{tue,thu}'::text[] else '{mon,thu,sat}'::text[] end,
  'Meet people outside my department',
  now() - interval '10 days',
  now() - interval '10 days'
from generate_series(1, 100) as n,
  lateral (select
    array['Anu','Arjun','Aswathy','Basil','Devika','Fathima','Gokul','Hari','Irfan','Jismy',
          'Kiran','Lakshmi','Midhun','Neha','Nithin','Parvathy','Rahul','Sana','Vishnu','Zara'] as first_names,
    array['K','M','P','R','S','T','V','A','J','N'] as last_names) as l;

-- Everyone registered for the event; 80 checked in. Every 25th person came with the next person.
insert into public.registrations (event_id, member_id, checked_in_at, came_with, status)
select
  'e0000000-0000-0000-0000-000000000001',
  ('b0000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid,
  case when n <= 80 then '2027-03-06 13:40:00+00'::timestamptz end,
  case when n % 25 = 0 and n < 100
       then array[('b0000000-0000-0000-0000-' || lpad((n + 1)::text, 12, '0'))::uuid]
       else '{}'::uuid[] end,
  case when n <= 80 then 'checked_in' else 'registered' end
from generate_series(1, 100) as n;

insert into public.hosts (id, full_name, whatsapp, kind, trained_at, stipend_per_session, completion_bonus) values
  ('c0000000-0000-0000-0000-000000000001', 'Demo Host Meera', '+919900100001', 'student', '2027-02-01', 25000, 50000),
  ('c0000000-0000-0000-0000-000000000002', 'Demo Host Joel',  '+919900100002', 'student', '2027-02-01', 25000, 50000);

insert into public.seasons (id, name, kind, starts_on, org_id) values
  ('d0000000-0000-0000-0000-000000000001', 'Spring 2027 (demo)', '6w', '2027-03-15',
   'a0000000-0000-0000-0000-000000000001');

insert into public.circles (id, season_id, name, kind, host_id, slot, venue, status, price_paise, host_cost_paise, source_event_id) values
  ('f0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000001', 'Circle 1', 'student',
   'c0000000-0000-0000-0000-000000000001', 'mon', 'Library cafe', 'active', 99900, 250000, 'e0000000-0000-0000-0000-000000000001'),
  ('f0000000-0000-0000-0000-000000000002', 'd0000000-0000-0000-0000-000000000001', 'Circle 2', 'student',
   'c0000000-0000-0000-0000-000000000001', 'thu', 'Library cafe', 'active', 99900, 250000, 'e0000000-0000-0000-0000-000000000001'),
  ('f0000000-0000-0000-0000-000000000003', 'd0000000-0000-0000-0000-000000000001', 'Circle 3', 'student',
   'c0000000-0000-0000-0000-000000000002', 'tue', 'Hostel common room', 'active', 99900, 250000, 'e0000000-0000-0000-0000-000000000001');

-- Members 1-18 go into the 3 circles, 6 each.
insert into public.circle_members (circle_id, member_id)
select
  ('f0000000-0000-0000-0000-00000000000' || (1 + (n - 1) / 6))::uuid,
  ('b0000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid
from generate_series(1, 18) as n;

-- 6 weekly sessions per circle, 19:00 IST (13:30 UTC), weeks starting 2027-03-15.
insert into public.sessions (circle_id, week_no, starts_at, topic)
select
  c.id,
  w,
  timestamptz '2027-03-15 13:30:00+00' + (w - 1) * interval '7 days',
  (array['Intro','Light cards','Activity','Deeper cards','Members plan the outing','Closing meal'])[w]
from public.circles c, generate_series(1, 6) as w
where c.season_id = 'd0000000-0000-0000-0000-000000000001';

-- Deposits for circle members (paid at the event), in test-mode style ids.
insert into public.payments (member_id, event_id, kind, amount_paise, razorpay_order_id, razorpay_payment_id, status)
select
  ('b0000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid,
  'e0000000-0000-0000-0000-000000000001',
  'deposit', 50000,
  'order_demo_' || lpad(n::text, 4, '0'),
  'pay_demo_' || lpad(n::text, 4, '0'),
  'paid'
from generate_series(1, 18) as n;

insert into public.consents (member_id, purpose, granted, at)
select m.id, p.purpose, true, m.consent_data_at
from public.members m
cross join (values ('data_processing'), ('surveys')) as p(purpose);
