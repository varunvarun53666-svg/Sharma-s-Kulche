-- Run after creating your account in Supabase → Authentication → Users.
-- Replace the email if you sign in with a different address, then run once.
insert into public.staff (user_id, role, branch_id)
select id, 'owner', null from auth.users where lower(email) = lower('varun53666@gmail.com')
on conflict (user_id) do update set role = 'owner', branch_id = null;

-- Check: should return one owner row.
select s.role, u.email from public.staff s join auth.users u on u.id = s.user_id;
