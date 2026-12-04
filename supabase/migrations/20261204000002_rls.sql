-- Row Level Security for every table.
-- Rules:
--   * Admins (profiles.role = 'admin') can do everything.
--   * A client user can read only rows for clients linked in client_users,
--     and only from the tables the portal needs.
--   * Clients can create tickets and non-internal ticket messages. Nothing else.
--   * Admin-only tables have no client policy at all, so clients get zero rows.

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where user_id = auth.uid() and role = 'admin');
$$;

create or replace function public.has_client_access(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.client_users where user_id = auth.uid() and client_id = cid);
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.has_client_access(uuid) from public;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.has_client_access(uuid) to authenticated;

-- Turn RLS on everywhere and give admins full access ---------------------
do $$
declare t text;
begin
  foreach t in array array[
    'profiles', 'clients', 'clients_private', 'client_users', 'sites', 'gsc_daily',
    'keywords', 'rank_checks', 'audits', 'audit_issues', 'leads', 'tracking_numbers',
    'gbp_metrics', 'reviews', 'citations', 'ai_visibility_checks', 'competitors',
    'backlinks', 'tickets', 'ticket_messages', 'work_log', 'work_log_private', 'tasks',
    'alerts', 'strategies', 'strategy_runs', 'reports', 'invoices_revenue',
    'projections', 'integration_secrets', 'job_runs', 'activity_log'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format(
      'create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- Secrets are never readable through the API, not even by admins.
-- The server reads them with the service role key.
drop policy admin_all on public.integration_secrets;

-- Client read access ----------------------------------------------------

create policy own_profile on public.profiles
  for select to authenticated using (user_id = auth.uid());

create policy own_links on public.client_users
  for select to authenticated using (user_id = auth.uid());

create policy client_read on public.clients
  for select to authenticated using (public.has_client_access(id));

-- Portal tables: same rule, keyed on client_id
do $$
declare t text;
begin
  foreach t in array array['gsc_daily', 'leads', 'gbp_metrics', 'reviews', 'projections'] loop
    execute format(
      'create policy client_read on public.%I for select to authenticated using (public.has_client_access(client_id))', t);
  end loop;
end $$;

create policy client_read on public.work_log
  for select to authenticated
  using (visible_to_client and public.has_client_access(client_id));

create policy client_read on public.reports
  for select to authenticated
  using (published and public.has_client_access(client_id));

create policy client_read on public.tickets
  for select to authenticated using (public.has_client_access(client_id));

create policy client_read on public.ticket_messages
  for select to authenticated
  using (
    not internal
    and exists (select 1 from public.tickets t where t.id = ticket_id and public.has_client_access(t.client_id))
  );

-- Client writes ---------------------------------------------------------

create policy client_create on public.tickets
  for insert to authenticated
  with check (
    public.has_client_access(client_id)
    and created_by = auth.uid()
    and status = 'open'
  );

create policy client_create on public.ticket_messages
  for insert to authenticated
  with check (
    not internal
    and author_id = auth.uid()
    and exists (select 1 from public.tickets t where t.id = ticket_id and public.has_client_access(t.client_id))
  );

-- Table privileges: RLS decides rows, these decide verbs -----------------
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
revoke all on public.integration_secrets from authenticated;
-- anon (logged out) gets nothing
revoke all on all tables in schema public from anon;

-- New sign-ups become clients with no client links until Mike adds them.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', null))
  on conflict (user_id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();
