-- Search Console storage convention (see lib/app/jobs/gsc-sync.ts):
--   page = '' and query = ''   daily totals for the whole site (kept 16 months)
--   page = '' and query <> ''  one search's numbers for that day (top 100 a day, 90 days)
--   query = '' and page <> ''  one page's numbers for that day (top 50 a day, 90 days)
-- Runs as the caller, so RLS on gsc_daily still decides what each person sees.
create function public.gsc_top(cid uuid, d_from date, d_to date, kind text, lim int default 20)
returns table (key text, clicks bigint, impressions bigint, avg_position numeric)
language sql stable security invoker set search_path = '' as $$
  select
    case when kind = 'query' then g.query else g.page end as key,
    sum(g.clicks)::bigint,
    sum(g.impressions)::bigint,
    round(sum(g.position * g.impressions) / nullif(sum(g.impressions), 0), 1)
  from public.gsc_daily g
  where g.client_id = cid
    and g.date between d_from and d_to
    and case when kind = 'query' then g.page = '' and g.query <> '' else g.query = '' and g.page <> '' end
  group by 1
  order by 2 desc, 3 desc
  limit lim
$$;
revoke all on function public.gsc_top(uuid, date, date, text, int) from public, anon;
grant execute on function public.gsc_top(uuid, date, date, text, int) to authenticated;
