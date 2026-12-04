-- MPLDS SEO App: core schema.
-- Convention: anything a client must never see lives in an admin-only table
-- (clients_private, work_log_private) or in rows flagged internal, so RLS alone
-- can protect it. RLS policies are in the next migration.


-- People ----------------------------------------------------------------

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'client' check (role in ('admin', 'client')),
  full_name text,
  email text,
  created_at timestamptz not null default now()
);

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  website_url text,
  industry text,
  service_area text[] not null default '{}',
  gsc_property text,
  gbp_location_id text,
  status text not null default 'active' check (status in ('active', 'paused', 'prospect')),
  created_at timestamptz not null default now()
);

-- Admin-only fields for a client (billing and notes)
create table public.clients_private (
  client_id uuid primary key references public.clients (id) on delete cascade,
  billing_model text not null default 'retainer' check (billing_model in ('retainer', 'commission', 'both')),
  retainer_amount numeric(10, 2) not null default 0,
  commission_rate numeric(5, 4) not null default 0,
  notes_internal text
);

create table public.client_users (
  user_id uuid not null references auth.users (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  first_name text,
  created_at timestamptz not null default now(),
  primary key (user_id, client_id)
);
create index on public.client_users (client_id);

create table public.sites (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  domain text not null,
  stack text not null default 'other' check (stack in ('nextjs', 'shopify', 'wordpress', 'other')),
  repo_url text,
  hosting text,
  deploy_hook text,
  lead_key text not null default replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz not null default now()
);
create index on public.sites (client_id);

-- Search data -----------------------------------------------------------

create table public.gsc_daily (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients (id) on delete cascade,
  date date not null,
  page text not null,
  query text not null,
  clicks integer not null default 0,
  impressions integer not null default 0,
  ctr numeric(6, 4) not null default 0,
  position numeric(6, 2) not null default 0,
  device text not null default 'all',
  country text not null default 'usa'
);
create unique index gsc_daily_uniq on public.gsc_daily (client_id, date, page, query, device, country);
create index on public.gsc_daily (client_id, date);

create table public.keywords (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  keyword text not null,
  location text,
  volume integer,
  cpc numeric(8, 2),
  competition numeric(4, 3),
  intent text,
  tracked boolean not null default false,
  source text not null default 'manual' check (source in ('keywords_everywhere', 'gsc', 'manual')),
  created_at timestamptz not null default now(),
  unique (client_id, keyword, location)
);

create table public.rank_checks (
  id bigint generated always as identity primary key,
  keyword_id uuid not null references public.keywords (id) on delete cascade,
  date date not null,
  position numeric(6, 2),
  url text,
  device text not null default 'desktop',
  location text,
  serp_features text[] not null default '{}'
);
create index on public.rank_checks (keyword_id, date);

create table public.audits (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.sites (id) on delete cascade,
  run_at timestamptz not null default now(),
  score integer
);

create table public.audit_issues (
  id uuid primary key default gen_random_uuid(),
  audit_id uuid not null references public.audits (id) on delete cascade,
  type text not null,
  severity text not null check (severity in ('critical', 'high', 'medium', 'low')),
  url text,
  description text,
  status text not null default 'open' check (status in ('open', 'fixed', 'ignored'))
);
create index on public.audit_issues (audit_id);

-- Leads and calls -------------------------------------------------------

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  type text not null check (type in ('call', 'form', 'text', 'chat')),
  occurred_at timestamptz not null,
  caller_number text,
  caller_name text,
  caller_city text,
  duration_sec integer,
  answered boolean,
  recording_url text,
  transcript text,
  ai_summary text,
  source text not null default 'other' check (source in (
    'google_organic', 'gbp', 'chatgpt', 'perplexity', 'gemini', 'bing',
    'facebook', 'direct', 'referral', 'paid', 'other')),
  landing_page text,
  keyword text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  utm_term text,
  utm_content text,
  gclid text,
  status text not null default 'new' check (status in ('new', 'contacted', 'booked', 'won', 'lost')),
  job_value numeric(10, 2),
  created_at timestamptz not null default now()
);
create index on public.leads (client_id, occurred_at desc);

create table public.tracking_numbers (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  number text not null,
  assigned_source text not null,
  provider_id text
);

-- Local -----------------------------------------------------------------

create table public.gbp_metrics (
  id bigint generated always as identity primary key,
  client_id uuid not null references public.clients (id) on delete cascade,
  date date not null,
  rating numeric(3, 2),
  review_count integer,
  calls integer,
  direction_requests integer,
  website_clicks integer,
  unique (client_id, date)
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  author text,
  rating integer not null check (rating between 1 and 5),
  text text,
  created_at timestamptz not null,
  reply text,
  replied_at timestamptz,
  sentiment text check (sentiment in ('positive', 'neutral', 'negative'))
);
create index on public.reviews (client_id, created_at desc);

create table public.citations (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  directory text not null,
  url text,
  nap_match boolean,
  issues text,
  checked_at timestamptz
);

create table public.ai_visibility_checks (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  engine text not null check (engine in ('chatgpt', 'gemini', 'perplexity', 'claude', 'google_ai_overview')),
  prompt text not null,
  mentioned boolean not null default false,
  position integer,
  competitors_mentioned text[] not null default '{}',
  snippet text,
  checked_at timestamptz not null default now()
);

create table public.competitors (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  domain text not null,
  notes text
);

create table public.backlinks (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  source_url text not null,
  target_url text not null,
  anchor text,
  first_seen date,
  lost_at date
);

-- Work, tickets, tasks --------------------------------------------------

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  created_by uuid references auth.users (id) on delete set null,
  title text not null,
  body text,
  priority text not null default 'normal' check (priority in ('normal', 'urgent')),
  status text not null default 'open' check (status in ('open', 'in_progress', 'waiting_on_client', 'done')),
  category text,
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.tickets (client_id, status);

create table public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  author_name text,
  body text not null,
  attachments text[] not null default '{}',
  internal boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.ticket_messages (ticket_id, created_at);

create table public.work_log (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  date date not null,
  title text not null,
  description_client text,
  category text not null default 'other' check (category in ('content', 'technical', 'gbp', 'citations', 'reviews', 'links', 'other')),
  linked_ticket_id uuid references public.tickets (id) on delete set null,
  linked_pr_url text,
  visible_to_client boolean not null default true,
  created_at timestamptz not null default now()
);
create index on public.work_log (client_id, date desc);

-- Admin-only half of a work log entry
create table public.work_log_private (
  work_log_id uuid primary key references public.work_log (id) on delete cascade,
  description_internal text
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete cascade,
  title text not null,
  source text not null default 'manual' check (source in ('daily_check', 'ticket', 'manual', 'agent')),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high', 'urgent')),
  due_date date,
  status text not null default 'open' check (status in ('open', 'done')),
  created_at timestamptz not null default now()
);

create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete cascade,
  kind text not null,
  severity text not null default 'info' check (severity in ('info', 'warn', 'bad')),
  message text not null,
  created_at timestamptz not null default now(),
  dismissed_at timestamptz
);

-- Agent -----------------------------------------------------------------

create table public.strategies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  version text not null default '1',
  description text,
  skill_path text
);

create table public.strategy_runs (
  id uuid primary key default gen_random_uuid(),
  strategy_id uuid not null references public.strategies (id) on delete cascade,
  site_id uuid not null references public.sites (id) on delete cascade,
  status text not null default 'queued' check (status in ('queued', 'running', 'pr_open', 'merged', 'failed', 'closed')),
  pr_url text,
  preview_url text,
  started_at timestamptz,
  result text
);

-- Reporting and money ---------------------------------------------------

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  month date not null,
  pdf_url text,
  summary text,
  published boolean not null default false,
  sent_at timestamptz,
  unique (client_id, month)
);

create table public.invoices_revenue (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  month date not null,
  retainer numeric(10, 2) not null default 0,
  commission numeric(10, 2) not null default 0,
  total numeric(10, 2) generated always as (retainer + commission) stored,
  paid boolean not null default false,
  unique (client_id, month)
);

create table public.projections (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  metric text not null check (metric in ('clicks', 'leads')),
  month date not null,
  projected_value numeric(12, 2) not null,
  low numeric(12, 2) not null,
  high numeric(12, 2) not null,
  method text not null,
  unique (client_id, metric, month)
);

-- Ops -------------------------------------------------------------------

create table public.integration_secrets (
  provider text primary key,
  ciphertext text not null,
  updated_at timestamptz not null default now()
);

create table public.job_runs (
  id bigint generated always as identity primary key,
  job text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running' check (status in ('running', 'ok', 'failed')),
  detail text
);

create table public.activity_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null,
  entity text,
  entity_id text,
  detail jsonb,
  created_at timestamptz not null default now()
);

-- Keep tickets.updated_at fresh
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger tickets_touch before update on public.tickets
  for each row execute function public.touch_updated_at();
