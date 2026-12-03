-- Circles core schema (CIRCLES_SPEC.md §4).
-- Conventions: uuid ids, created_at on every table, money in integer paise, timestamps in UTC.

-- ---------------------------------------------------------------------------
-- people
-- ---------------------------------------------------------------------------
create table public.orgs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null check (kind in ('college', 'employer', 'other')),
  city text,
  created_at timestamptz not null default now()
);

create table public.members (
  id uuid primary key default gen_random_uuid(),
  -- PII columns are nullable so "delete my data" can null them; see check below.
  full_name text,
  display_name text,
  age int check (age >= 18),
  whatsapp text unique,
  email text,
  segment text check (segment in ('student', 'professional', 'returnee', 'other')),
  org_id uuid references public.orgs (id) on delete set null,
  city text,
  languages text[] not null default '{}',
  women_only boolean not null default false,
  temperament smallint check (temperament between 1 and 5), -- 1 quiet .. 5 outgoing
  evening_slots text[] not null default '{}', -- e.g. {'mon','wed'}
  goal text,
  safety_note text, -- restricted: no client access (see RLS migration)
  consent_data_at timestamptz not null,
  consent_surveys_at timestamptz not null,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  constraint members_pii_present_unless_deleted
    check (deleted_at is not null or (full_name is not null and display_name is not null and age is not null))
);
create index members_org_id_idx on public.members (org_id);

create table public.hosts (
  id uuid primary key default gen_random_uuid(),
  member_id uuid references public.members (id) on delete set null,
  full_name text not null,
  whatsapp text,
  kind text not null check (kind in ('student', 'professional')),
  trained_at date,
  active boolean not null default true,
  stipend_per_session int check (stipend_per_session >= 0), -- paise
  completion_bonus int check (completion_bonus >= 0), -- paise
  created_at timestamptz not null default now()
);

-- Maps a Supabase Auth user to an app role. Not in the spec's table list; see docs/decisions.md D-004.
create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('admin', 'host')),
  host_id uuid unique references public.hosts (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint staff_host_has_host_id check (role <> 'host' or host_id is not null)
);

-- ---------------------------------------------------------------------------
-- events (Circles Night)
-- ---------------------------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  org_id uuid references public.orgs (id) on delete set null,
  starts_at timestamptz not null,
  venue text,
  capacity int check (capacity > 0),
  ticket_paise int not null default 9900 check (ticket_paise >= 0),
  deposit_paise int not null default 50000 check (deposit_paise >= 0),
  status text not null default 'draft' check (status in ('draft', 'published', 'closed', 'cancelled')),
  created_at timestamptz not null default now()
);

create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  table_no int check (table_no > 0),
  checked_in_at timestamptz,
  came_with uuid[] not null default '{}', -- member ids of friends to keep apart
  status text not null default 'registered'
    check (status in ('registered', 'checked_in', 'cancelled', 'no_show')),
  created_at timestamptz not null default now(),
  unique (event_id, member_id)
);
create index registrations_member_id_idx on public.registrations (member_id);

-- ---------------------------------------------------------------------------
-- circles and seasons
-- ---------------------------------------------------------------------------
create table public.seasons (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  kind text not null check (kind in ('6w', '8w')),
  starts_on date not null,
  org_id uuid references public.orgs (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.circles (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null references public.seasons (id) on delete restrict,
  name text not null,
  kind text not null check (kind in ('student', 'professional')),
  host_id uuid references public.hosts (id) on delete set null,
  slot text,
  venue text,
  status text not null default 'forming'
    check (status in ('forming', 'active', 'merged', 'ended', 'continuing')),
  price_paise int check (price_paise >= 0),
  host_cost_paise int check (host_cost_paise >= 0),
  source_event_id uuid references public.events (id) on delete set null,
  created_at timestamptz not null default now()
);
create index circles_season_id_idx on public.circles (season_id);
create index circles_host_id_idx on public.circles (host_id);

create table public.circle_members (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  joined_week int not null default 1 check (joined_week between 1 and 8),
  left_week int check (left_week between 1 and 8),
  status text not null default 'active' check (status in ('active', 'left', 'moved', 'reserve')),
  created_at timestamptz not null default now(),
  unique (circle_id, member_id),
  check (left_week is null or left_week >= joined_week)
);
create index circle_members_member_id_idx on public.circle_members (member_id);

create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles (id) on delete cascade,
  week_no int not null check (week_no between 1 and 8),
  starts_at timestamptz,
  topic text,
  host_note text,
  status text not null default 'scheduled' check (status in ('scheduled', 'held', 'cancelled')),
  created_at timestamptz not null default now(),
  unique (circle_id, week_no)
);

create table public.attendance (
  session_id uuid not null references public.sessions (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  present boolean not null,
  created_at timestamptz not null default now(),
  primary key (session_id, member_id)
);
create index attendance_member_id_idx on public.attendance (member_id);

-- ---------------------------------------------------------------------------
-- money (integer paise)
-- ---------------------------------------------------------------------------
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members (id) on delete restrict,
  circle_id uuid references public.circles (id) on delete set null,
  event_id uuid references public.events (id) on delete set null,
  kind text not null check (kind in ('ticket', 'deposit', 'season', 'trip')),
  amount_paise int not null check (amount_paise >= 0),
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  status text not null default 'created'
    check (status in ('created', 'paid', 'failed', 'refunded', 'partially_refunded')),
  credited_to uuid references public.payments (id) on delete set null, -- deposit -> season payment
  refunded_paise int not null default 0 check (refunded_paise >= 0),
  raw_event jsonb,
  created_at timestamptz not null default now(),
  check (refunded_paise <= amount_paise)
);
create index payments_member_id_idx on public.payments (member_id);
create index payments_circle_id_idx on public.payments (circle_id);
create index payments_event_id_idx on public.payments (event_id);

create table public.settings (
  key text primary key,
  value jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- research and safety (restricted)
-- ---------------------------------------------------------------------------
create table public.surveys (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('intake', 'week4', 'final', 'day30', 'day90', 'event_exit')),
  circle_id uuid references public.circles (id) on delete set null,
  due_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table public.survey_tokens (
  token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'), -- sha-256 hex of a 32-byte random token
  survey_id uuid not null references public.surveys (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  used_at timestamptz,
  expires_at timestamptz not null default (now() + interval '14 days'),
  created_at timestamptz not null default now()
);
create index survey_tokens_member_id_idx on public.survey_tokens (member_id);

create table public.survey_responses (
  id uuid primary key default gen_random_uuid(),
  survey_id uuid not null references public.surveys (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  -- UCLA 3-item loneliness scale, each item scored 1 (hardly ever) .. 3 (often)
  loneliness_1 smallint check (loneliness_1 between 1 and 3),
  loneliness_2 smallint check (loneliness_2 between 1 and 3),
  loneliness_3 smallint check (loneliness_3 between 1 and 3),
  met_without_host boolean,
  would_pay_again boolean,
  free_text text,
  created_at timestamptz not null default now(),
  unique (survey_id, member_id)
);

create table public.nominations (
  survey_id uuid not null references public.surveys (id) on delete cascade,
  from_member uuid not null references public.members (id) on delete cascade,
  to_member uuid not null references public.members (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (survey_id, from_member, to_member),
  check (from_member <> to_member)
);

create table public.incidents (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid references public.circles (id) on delete set null,
  reported_by uuid, -- member, host or staff id; no FK because the reporter can be any of these
  summary text not null,
  status text not null default 'open' check (status in ('open', 'closed')),
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  check (closed_at is null or closed_at >= opened_at)
);

create table public.consents (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members (id) on delete cascade,
  purpose text not null, -- e.g. 'data_processing', 'surveys', 'whatsapp_contact'
  granted boolean not null,
  at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index consents_member_id_idx on public.consents (member_id);

create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor uuid, -- auth user id, null for system jobs
  action text not null,
  entity text not null,
  entity_id uuid,
  detail jsonb, -- ids and field names only, never PII or survey answers
  at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index audit_log_entity_idx on public.audit_log (entity, entity_id);

-- ---------------------------------------------------------------------------
-- Phase 2/3 stubs (tables only, no UI)
-- ---------------------------------------------------------------------------
create table public.operators (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  licence_no text,
  insurance_ref text,
  created_at timestamptz not null default now()
);

create table public.trips (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid references public.circles (id) on delete set null,
  operator_id uuid references public.operators (id) on delete restrict,
  starts_on date,
  price_paise int check (price_paise >= 0),
  status text not null default 'draft',
  created_at timestamptz not null default now()
);

create table public.trip_bookings (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  member_id uuid not null references public.members (id) on delete cascade,
  payment_id uuid references public.payments (id) on delete set null,
  consent_at timestamptz,
  created_at timestamptz not null default now()
);
