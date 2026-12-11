-- Count how many codes a login session has been sent, so "Send a new code"
-- can't reset the 5-try limit forever.
alter table public.admin_login_codes add column sends int not null default 1;
