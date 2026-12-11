-- Log of sign-in emails the public forms send ("Create account", "Forgot your password?",
-- "Add a domain"), so they can be rate limited. Server only: RLS on, no policies.

create table public.auth_email_log (
  id bigint generated always as identity primary key,
  email text not null,
  ip text,
  kind text not null,
  created_at timestamptz not null default now()
);
create index auth_email_log_email_idx on public.auth_email_log (email, created_at desc);
create index auth_email_log_ip_idx on public.auth_email_log (ip, created_at desc);
alter table public.auth_email_log enable row level security;
alter table public.auth_email_log force row level security;
revoke all on public.auth_email_log from anon, authenticated;
