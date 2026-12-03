-- Give an existing Supabase Auth user the admin role.
-- 1. Supabase Dashboard -> Authentication -> Users -> "Add user" -> "Send invitation" (or create user).
-- 2. Replace the email below and run this in the SQL Editor.
insert into public.staff (user_id, role)
select id, 'admin' from auth.users where email = lower('you@example.com')
on conflict (user_id) do update set role = 'admin', host_id = null;

-- Check: should return one row with role = admin
select s.role, u.email from public.staff s join auth.users u on u.id = s.user_id
where u.email = lower('you@example.com');
