-- "Add a domain" with a website the client already has now answers 'mine'
-- (the portal switches to it) instead of asking Mike to connect it again.

create or replace function public.client_add_domain(p_domain text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  d text := lower(trim(coalesce(p_domain, '')));
  base text;
  s text;
  n int := 1;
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

  if (select count(*) from client_users where user_id = uid) >= 10 then
    return jsonb_build_object('status', 'limit');
  end if;

  -- Already one of theirs: just switch to it
  select s2.client_id into cid from sites s2
    join client_users cu on cu.client_id = s2.client_id and cu.user_id = uid
   where lower(s2.domain) in (d, 'www.' || d) limit 1;
  if cid is not null then
    return jsonb_build_object('status', 'mine', 'client_id', cid, 'domain', d);
  end if;

  if exists (select 1 from sites where lower(domain) in (d, 'www.' || d)) then
    return jsonb_build_object('status', 'exists', 'domain', d);
  end if;

  base := trim(both '-' from regexp_replace(d, '[^a-z0-9]+', '-', 'g'));
  s := base;
  while exists (select 1 from clients where slug = s) or s = 'new' loop
    n := n + 1;
    s := base || '-' || n;
  end loop;

  insert into clients (name, slug, website_url, status)
  values (d, s, 'https://' || d, 'prospect')
  returning id into cid;
  insert into sites (client_id, domain) values (cid, d);
  select split_part(coalesce(full_name, ''), ' ', 1) into first from profiles where user_id = uid;
  insert into client_users (user_id, client_id, first_name) values (uid, cid, nullif(first, ''));

  return jsonb_build_object('status', 'added', 'client_id', cid, 'domain', d);
end $$;

revoke all on function public.client_add_domain(text) from public, anon;
grant execute on function public.client_add_domain(text) to authenticated;
