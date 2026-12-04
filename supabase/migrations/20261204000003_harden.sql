-- Hardening from the Supabase security advisor.
-- 1. RLS helper functions move to a schema the API does not expose, so nobody
--    can call them as /rest/v1/rpc/... Policies keep working (they point at the
--    function itself, not its name).
-- 2. The sign-up trigger function can only run as a trigger.
-- 3. touch_updated_at gets a fixed search_path.

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

alter function public.is_admin() set schema private;
alter function public.has_client_access(uuid) set schema private;
revoke all on function private.is_admin() from public, anon;
revoke all on function private.has_client_access(uuid) from public, anon;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.has_client_access(uuid) to authenticated;

alter function public.handle_new_user() set schema private;
revoke all on function private.handle_new_user() from public, anon, authenticated;

alter function public.touch_updated_at() set search_path = public;

-- Tables created later must not be readable by logged-out users by default
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on functions from anon;
