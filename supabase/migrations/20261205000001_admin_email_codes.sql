-- Admin sign-in second step: a 6-digit code emailed to Mike, tied to one login session.
-- Replaces the authenticator app (TOTP). Only the server (service role) reads or writes
-- this table, so it has RLS on and no policies at all, like integration_secrets.

create table public.admin_login_codes (
  session_id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts int not null default 0,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.admin_login_codes enable row level security;
alter table public.admin_login_codes force row level security;
revoke all on public.admin_login_codes from anon, authenticated;

-- "Has this login session passed the email code?" Returns only true/false.
create function public.admin_code_ok() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.admin_login_codes c
    where c.session_id = nullif(auth.jwt() ->> 'session_id', '')::uuid
      and c.user_id = auth.uid()
      and c.verified_at is not null
  )
$$;
revoke all on function public.admin_code_ok() from public, anon;
grant execute on function public.admin_code_ok() to authenticated;
