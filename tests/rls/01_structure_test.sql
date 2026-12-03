-- Structural guarantees that must hold for every current and future table.
begin;
\ir _helpers.sql

select tests.ok(
  not exists (
    select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity
  ),
  'RLS is enabled on every table in public'
);

select tests.ok(
  not exists (
    select 1 from information_schema.role_table_grants
    where table_schema = 'public'
      and grantee in ('anon', 'authenticated')
      and table_name in ('survey_tokens', 'survey_responses', 'nominations', 'incidents')
  ),
  'anon/authenticated have no privileges on survey_tokens, survey_responses, nominations, incidents'
);

select tests.ok(
  not exists (
    select 1 from information_schema.column_privileges
    where table_schema = 'public' and table_name = 'members' and column_name = 'safety_note'
      and grantee in ('anon', 'authenticated')
  ),
  'members.safety_note has no client privileges'
);

select tests.ok(
  (select coalesce(array_agg(distinct table_name::text order by table_name::text), '{}')
     from information_schema.role_table_grants
    where table_schema = 'public' and grantee = 'anon') = array['events'],
  'anon can only touch events'
);

select tests.ok(
  not exists (
    select 1 from information_schema.role_table_grants
    where table_schema = 'public' and grantee = 'anon' and table_name = 'events'
      and privilege_type <> 'SELECT'
  ),
  'anon can only SELECT events'
);

select tests.ok(
  not exists (
    select 1 from information_schema.role_table_grants
    where table_schema = 'public' and grantee = 'authenticated'
      and table_name in ('payments', 'consents', 'audit_log', 'staff')
      and privilege_type <> 'SELECT'
  ),
  'payments, consents, audit_log, staff are read-only for clients'
);

select tests.ok(
  not exists (
    select 1 from information_schema.routines
    where routine_schema = 'app_private'
      and has_function_privilege('anon', format('app_private.%I()', routine_name), 'execute')
      and routine_name in ('is_admin', 'current_host_id')
  ),
  'anon cannot execute role helper functions'
);

rollback;
