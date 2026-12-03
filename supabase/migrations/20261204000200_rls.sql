-- Row Level Security and privileges (CIRCLES_SPEC.md §3, §5).
--
-- Model:
--   * Default deny twice over: table privileges are revoked from anon/authenticated, then granted
--     back table by table; RLS is enabled on every table and only explicit policies open rows.
--   * service_role (server code only: webhooks, cron, token endpoints) bypasses RLS.
--   * survey_tokens, survey_responses, nominations, incidents and members.safety_note get no
--     client privileges at all, for any role. Admins see them only through server code.

-- ---------------------------------------------------------------------------
-- helper functions (not exposed through the Data API)
-- ---------------------------------------------------------------------------
create schema if not exists app_private;
revoke all on schema app_private from public;
grant usage on schema app_private to authenticated, service_role;

create or replace function app_private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.staff s
    where s.user_id = (select auth.uid()) and s.role = 'admin'
  );
$$;

create or replace function app_private.current_host_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select s.host_id from public.staff s
  where s.user_id = (select auth.uid()) and s.role = 'host';
$$;

create or replace function app_private.hosts_circle(p_circle_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.circles c
    where c.id = p_circle_id
      and c.host_id is not null
      and c.host_id = app_private.current_host_id()
  );
$$;

create or replace function app_private.hosts_session(p_session_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.sessions se
    where se.id = p_session_id and app_private.hosts_circle(se.circle_id)
  );
$$;

create or replace function app_private.member_in_session_circle(p_session_id uuid, p_member_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.sessions se
    join public.circle_members cm on cm.circle_id = se.circle_id
    where se.id = p_session_id and cm.member_id = p_member_id
  );
$$;

revoke all on all functions in schema app_private from public;
grant execute on all functions in schema app_private to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- privileges: revoke everything, then grant back explicitly
-- ---------------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated;

-- Future tables created by migrations start closed too; each milestone must grant explicitly.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- admin-managed tables (RLS narrows these to admins, plus host reads where stated below)
grant select, insert, update, delete on
  public.orgs, public.hosts, public.events, public.registrations, public.seasons,
  public.circles, public.circle_members, public.sessions, public.surveys,
  public.operators, public.trips, public.trip_bookings
to authenticated;

grant select, insert, update on public.settings to authenticated;
grant select, insert, update on public.attendance to authenticated;
grant select on public.staff to authenticated;
grant select on public.payments to authenticated; -- writes only via server (webhook / order creation)
grant select on public.consents to authenticated; -- writes only via server (registration)
grant select on public.audit_log to authenticated; -- writes only via server

-- members: every column except safety_note
grant select (
  id, full_name, display_name, age, whatsapp, email, segment, org_id, city, languages,
  women_only, temperament, evening_slots, goal, consent_data_at, consent_surveys_at,
  deleted_at, created_at
) on public.members to authenticated;
grant update (
  full_name, display_name, age, whatsapp, email, segment, org_id, city, languages,
  women_only, temperament, evening_slots, goal
) on public.members to authenticated;

-- public event pages
grant select on public.events to anon;

-- Restricted tables: deliberately no grants to anon or authenticated.
--   public.survey_tokens, public.survey_responses, public.nominations, public.incidents

-- ---------------------------------------------------------------------------
-- enable RLS everywhere
-- ---------------------------------------------------------------------------
alter table public.orgs enable row level security;
alter table public.members enable row level security;
alter table public.hosts enable row level security;
alter table public.staff enable row level security;
alter table public.events enable row level security;
alter table public.registrations enable row level security;
alter table public.seasons enable row level security;
alter table public.circles enable row level security;
alter table public.circle_members enable row level security;
alter table public.sessions enable row level security;
alter table public.attendance enable row level security;
alter table public.payments enable row level security;
alter table public.settings enable row level security;
alter table public.surveys enable row level security;
alter table public.survey_tokens enable row level security;
alter table public.survey_responses enable row level security;
alter table public.nominations enable row level security;
alter table public.incidents enable row level security;
alter table public.consents enable row level security;
alter table public.audit_log enable row level security;
alter table public.operators enable row level security;
alter table public.trips enable row level security;
alter table public.trip_bookings enable row level security;

-- ---------------------------------------------------------------------------
-- admin policies
-- ---------------------------------------------------------------------------
create policy admin_all on public.orgs for all to authenticated
  using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy admin_select on public.members for select to authenticated
  using ((select app_private.is_admin()));
create policy admin_update on public.members for update to authenticated
  using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy admin_all on public.hosts for all to authenticated
  using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy admin_all on public.events for all to authenticated
  using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy admin_all on public.registrations for all to authenticated
  using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy admin_all on public.seasons for all to authenticated
  using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy admin_all on public.circles for all to authenticated
  using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy admin_all on public.circle_members for all to authenticated
  using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy admin_all on public.sessions for all to authenticated
  using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy admin_all on public.attendance for all to authenticated
  using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy admin_select on public.payments for select to authenticated
  using ((select app_private.is_admin()));
create policy admin_all on public.settings for all to authenticated
  using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy admin_all on public.surveys for all to authenticated
  using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy admin_select on public.consents for select to authenticated
  using ((select app_private.is_admin()));
create policy admin_select on public.audit_log for select to authenticated
  using ((select app_private.is_admin()));
create policy admin_all on public.operators for all to authenticated
  using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy admin_all on public.trips for all to authenticated
  using ((select app_private.is_admin())) with check ((select app_private.is_admin()));
create policy admin_all on public.trip_bookings for all to authenticated
  using ((select app_private.is_admin())) with check ((select app_private.is_admin()));

-- staff: everyone signed in can read their own row (to resolve their role); admins read all.
create policy self_or_admin_select on public.staff for select to authenticated
  using (user_id = (select auth.uid()) or (select app_private.is_admin()));

-- ---------------------------------------------------------------------------
-- host policies: own circles, sessions, attendance; roster via view below
-- ---------------------------------------------------------------------------
create policy host_select_self on public.hosts for select to authenticated
  using (id = (select app_private.current_host_id()));

create policy host_select_own on public.circles for select to authenticated
  using (host_id is not null and host_id = (select app_private.current_host_id()));

create policy host_select_own on public.seasons for select to authenticated
  using (exists (
    select 1 from public.circles c
    where c.season_id = seasons.id and c.host_id = (select app_private.current_host_id())
  ));

create policy host_select_own on public.sessions for select to authenticated
  using (app_private.hosts_circle(circle_id));
create policy host_update_own on public.sessions for update to authenticated
  using (app_private.hosts_circle(circle_id)) with check (app_private.hosts_circle(circle_id));

create policy host_select_own on public.attendance for select to authenticated
  using (app_private.hosts_session(session_id));
create policy host_insert_own on public.attendance for insert to authenticated
  with check (
    app_private.hosts_session(session_id)
    and app_private.member_in_session_circle(session_id, member_id)
  );
create policy host_update_own on public.attendance for update to authenticated
  using (app_private.hosts_session(session_id))
  with check (
    app_private.hosts_session(session_id)
    and app_private.member_in_session_circle(session_id, member_id)
  );

-- Hosts may only change host_note and status on a session. Admins and server code may change anything.
create or replace function app_private.guard_host_session_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user = 'authenticated' and not app_private.is_admin() then
    if new.circle_id is distinct from old.circle_id
       or new.week_no is distinct from old.week_no
       or new.starts_at is distinct from old.starts_at
       or new.topic is distinct from old.topic then
      raise exception 'hosts can only update host_note and status' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

create trigger sessions_guard_host_update
  before update on public.sessions
  for each row execute function app_private.guard_host_session_update();

-- ---------------------------------------------------------------------------
-- public (anon + signed-in) reads
-- ---------------------------------------------------------------------------
create policy public_select_published on public.events for select to anon, authenticated
  using (status = 'published');

-- ---------------------------------------------------------------------------
-- host roster view: first names only, own circles only
-- ---------------------------------------------------------------------------
-- Runs with the view owner's rights (hosts have no access to public.members), and filters to the
-- calling host's circles. security_barrier stops predicates being pushed below the filter.
create view public.host_circle_roster
with (security_barrier = true)
as
  select
    cm.circle_id,
    cm.member_id,
    m.display_name,
    cm.joined_week,
    cm.left_week,
    cm.status
  from public.circle_members cm
  join public.circles c on c.id = cm.circle_id
  join public.members m on m.id = cm.member_id
  where c.host_id is not null
    and c.host_id = app_private.current_host_id()
    and m.deleted_at is null;

revoke all on public.host_circle_roster from anon, authenticated;
grant select on public.host_circle_roster to authenticated, service_role;
