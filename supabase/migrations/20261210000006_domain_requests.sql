-- "Add a domain" no longer links the website to the login right away.
-- It files a request that Mike approves or declines in the admin, so nobody can
-- claim a business's site before its real owner does. Every new request gets the
-- same 'pending' reply, so the form never reveals who is already a client.

create table public.domain_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  domain text not null,
  first_name text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  client_id uuid references public.clients (id) on delete set null,
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  unique (user_id, domain)
);
create index on public.domain_requests (status);

alter table public.domain_requests enable row level security;
alter table public.domain_requests force row level security;
create policy admin_all on public.domain_requests for all to authenticated
  using (private.is_admin()) with check (private.is_admin());
-- A client can see their own requests (the portal shows "waiting for Mike")
create policy own_read on public.domain_requests for select to authenticated
  using (user_id = auth.uid());
revoke all on public.domain_requests from anon;
grant select on public.domain_requests to authenticated;
grant insert, update, delete on public.domain_requests to authenticated;

create or replace function public.client_add_domain(p_domain text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  d text := lower(trim(coalesce(p_domain, '')));
  cid uuid;
  first text;
begin
  if uid is null then
    raise exception 'not signed in';
  end if;
  if exists (select 1 from profiles where user_id = uid and role = 'admin') then
    raise exception 'admins add profiles in the admin';
  end if;

  d := regexp_replace(d, '^https?://', '');
  d := regexp_replace(d, '[/?#].*$', '');
  d := regexp_replace(d, '^www\.', '');
  if length(d) > 253 or d !~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$' then
    return jsonb_build_object('status', 'invalid');
  end if;

  -- Already one of theirs: just switch to it
  select s2.client_id into cid from sites s2
    join client_users cu on cu.client_id = s2.client_id and cu.user_id = uid
   where lower(s2.domain) in (d, 'www.' || d) limit 1;
  if cid is not null then
    return jsonb_build_object('status', 'mine', 'client_id', cid, 'domain', d);
  end if;

  -- Asked before: same answer, no new row, no new email
  if exists (select 1 from domain_requests where user_id = uid and domain = d) then
    return jsonb_build_object('status', 'pending', 'domain', d, 'repeat', true);
  end if;

  if (select count(*) from client_users where user_id = uid)
     + (select count(*) from domain_requests where user_id = uid and status = 'pending') >= 10 then
    return jsonb_build_object('status', 'limit');
  end if;

  select split_part(coalesce(full_name, ''), ' ', 1) into first from profiles where user_id = uid;
  insert into domain_requests (user_id, domain, first_name) values (uid, d, nullif(first, ''));
  return jsonb_build_object('status', 'pending', 'domain', d, 'repeat', false);
end $$;

revoke all on function public.client_add_domain(text) from public, anon;
grant execute on function public.client_add_domain(text) to authenticated;

-- Mike approves: link the login to the site's profile, creating a prospect profile if the site is new
create or replace function public.admin_approve_domain(p_request uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  r domain_requests%rowtype;
  cid uuid;
  base text;
  s text;
  n int := 1;
begin
  if not private.is_admin() then
    raise exception 'admins only';
  end if;
  select * into r from domain_requests where id = p_request for update;
  if not found then
    raise exception 'request not found';
  end if;

  select client_id into cid from sites where lower(domain) in (r.domain, 'www.' || r.domain) limit 1;
  if cid is null then
    base := trim(both '-' from regexp_replace(r.domain, '[^a-z0-9]+', '-', 'g'));
    s := base;
    while exists (select 1 from clients where slug = s) or s = 'new' loop
      n := n + 1;
      s := base || '-' || n;
    end loop;
    insert into clients (name, slug, website_url, status)
    values (r.domain, s, 'https://' || r.domain, 'prospect')
    returning id into cid;
    insert into sites (client_id, domain) values (cid, r.domain);
  end if;

  insert into client_users (user_id, client_id, first_name) values (r.user_id, cid, r.first_name)
  on conflict (user_id, client_id) do nothing;
  update domain_requests set status = 'approved', client_id = cid, decided_at = now() where id = r.id;
  return cid;
end $$;

revoke all on function public.admin_approve_domain(uuid) from public, anon;
grant execute on function public.admin_approve_domain(uuid) to authenticated;
