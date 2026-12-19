-- Website form spam. The lead endpoint used to drop spam quietly. Now it keeps it
-- here so each client can look through their spam folder in the portal and catch
-- a real customer that got caught by mistake. Spam never counts as a lead.

create table public.form_spam (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  received_at timestamptz not null default now(),
  name text,
  email text,
  phone text,
  message text,
  page text,
  reason text not null check (reason in ('honeypot', 'links')),
  created_at timestamptz not null default now()
);
create index on public.form_spam (client_id, received_at desc);

alter table public.form_spam enable row level security;
alter table public.form_spam force row level security;
create policy admin_all on public.form_spam for all to authenticated
  using (private.is_admin()) with check (private.is_admin());
-- Clients can read their own spam, nothing else. Only the server (service role) writes.
create policy client_read on public.form_spam for select to authenticated
  using (private.has_client_access(client_id));
revoke all on public.form_spam from anon;
grant select, insert, update, delete on public.form_spam to authenticated;
