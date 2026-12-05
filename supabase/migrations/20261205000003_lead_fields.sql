-- Website form leads carry an email and a message. Same RLS as the rest of leads.
alter table public.leads add column email text;
alter table public.leads add column message text;
