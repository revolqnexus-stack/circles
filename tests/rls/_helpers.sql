-- Test helpers. Loaded inside each test's transaction, so everything here is rolled back.
create schema tests;
grant usage on schema tests to anon, authenticated;

-- Pretend to be a signed-in Supabase user (what PostgREST does with the JWT).
create function tests.login(p_user uuid) returns void language sql as $$
  select set_config(
    'request.jwt.claims',
    json_build_object('sub', p_user, 'role', 'authenticated')::text,
    true
  );
$$;

create function tests.logout() returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('role', 'anon')::text, true);
$$;

create function tests.ok(p_cond boolean, p_msg text) returns void language plpgsql as $$
begin
  if not coalesce(p_cond, false) then
    raise exception 'not ok - %', p_msg;
  end if;
  raise notice 'ok - %', p_msg;
end;
$$;

-- Number of rows a query returns for the current role.
create function tests.rows(p_query text) returns bigint language plpgsql as $$
declare n bigint;
begin
  execute format('select count(*) from (%s) q', p_query) into n;
  return n;
end;
$$;

-- Rows changed by a DML statement for the current role.
create function tests.affected(p_stmt text) returns bigint language plpgsql as $$
declare n bigint;
begin
  execute p_stmt;
  get diagnostics n = row_count;
  return n;
end;
$$;

-- True when the statement fails with insufficient_privilege (42501): missing grant or RLS violation.
create function tests.denied(p_stmt text) returns boolean language plpgsql as $$
begin
  execute p_stmt;
  return false;
exception when insufficient_privilege then
  return true;
end;
$$;

grant execute on all functions in schema tests to anon, authenticated;
