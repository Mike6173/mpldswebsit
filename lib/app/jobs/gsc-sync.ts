import "server-only";
import { supabaseAdmin } from "@/lib/app/supabase/admin";
import { gsc, type GscRow } from "@/lib/app/providers/gsc";

// Pulls Search Console numbers into gsc_daily for every client with a property.
// Storage convention is documented in the 20261205000002 migration. First run
// backfills 16 months of daily totals and 90 days of top searches and pages;
// after that each run refreshes the last few days (Google's numbers settle in ~3 days).

const TOTALS_DAYS = 480;
const DETAIL_DAYS = 90;
const TOP_QUERIES = 100;
const TOP_PAGES = 50;

const ymd = (d: Date) => d.toISOString().slice(0, 10);
const daysAgo = (n: number) => ymd(new Date(Date.now() - n * 86400000));

type Out = { client_id: string; date: string; page: string; query: string; clicks: number; impressions: number; ctr: number; position: number };

function toRow(clientId: string, date: string, page: string, query: string, r: GscRow): Out {
  return {
    client_id: clientId,
    date,
    page,
    query,
    clicks: Math.round(r.clicks),
    impressions: Math.round(r.impressions),
    ctr: +r.ctr.toFixed(4),
    position: +r.position.toFixed(2),
  };
}

/** Keep the top N per day, by clicks then impressions */
function topPerDay(rows: GscRow[], n: number) {
  const byDay = new Map<string, GscRow[]>();
  for (const r of rows) {
    const list = byDay.get(r.keys[0]) ?? [];
    list.push(r);
    byDay.set(r.keys[0], list);
  }
  return [...byDay.values()].flatMap((list) => list.sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, n));
}

/** Split a date range into chunks so Google's 25,000-row cap doesn't cut off later days */
function chunks(from: string, to: string, size: number) {
  const out: [string, string][] = [];
  let start = new Date(from);
  const end = new Date(to);
  while (start <= end) {
    const stop = new Date(Math.min(end.getTime(), start.getTime() + (size - 1) * 86400000));
    out.push([ymd(start), ymd(stop)]);
    start = new Date(stop.getTime() + 86400000);
  }
  return out;
}

async function upsert(rows: Out[]) {
  const db = supabaseAdmin();
  for (let i = 0; i < rows.length; i += 1000) {
    const { error } = await db.from("gsc_daily").upsert(rows.slice(i, i + 1000), { onConflict: "client_id,date,page,query,device,country" });
    if (error) throw error;
  }
}

export async function syncClient(client: { id: string; gsc_property: string }): Promise<number> {
  const db = supabaseAdmin();
  const api = gsc();
  const { data: last } = await db
    .from("gsc_daily")
    .select("date")
    .eq("client_id", client.id)
    .eq("page", "")
    .eq("query", "")
    .order("date", { ascending: false })
    .limit(1)
    .maybeSingle();
  const end = daysAgo(1);
  const firstRun = !last;
  const totalsFrom = firstRun ? daysAgo(TOTALS_DAYS) : ymd(new Date(new Date(last!.date as string).getTime() - 4 * 86400000));
  const detailFrom = firstRun ? daysAgo(DETAIL_DAYS) : totalsFrom;

  const totals = await api.query(client.gsc_property, { startDate: totalsFrom, endDate: end, dimensions: ["date"] });
  const rows: Out[] = totals.map((r) => toRow(client.id, r.keys[0], "", "", r));

  for (const [from, to] of chunks(detailFrom, end, 7)) {
    const [queries, pages] = await Promise.all([
      api.query(client.gsc_property, { startDate: from, endDate: to, dimensions: ["date", "query"] }),
      api.query(client.gsc_property, { startDate: from, endDate: to, dimensions: ["date", "page"] }),
    ]);
    rows.push(...topPerDay(queries, TOP_QUERIES).map((r) => toRow(client.id, r.keys[0], "", r.keys[1], r)));
    rows.push(...topPerDay(pages, TOP_PAGES).map((r) => toRow(client.id, r.keys[0], r.keys[1], "", r)));
  }
  await upsert(rows);

  // Old searches and pages go; daily totals stay for year-over-year
  const cutoff = daysAgo(DETAIL_DAYS + 7);
  await db.from("gsc_daily").delete().eq("client_id", client.id).lt("date", cutoff).neq("query", "");
  await db.from("gsc_daily").delete().eq("client_id", client.id).lt("date", cutoff).neq("page", "");
  return rows.length;
}

/** Sync every client with a property (or just one). Records a job_runs row. */
export async function syncAll(onlyClientId?: string): Promise<{ ok: number; failed: { name: string; error: string }[] }> {
  const db = supabaseAdmin();
  const { data: run } = await db.from("job_runs").insert({ job: "gsc_sync" }).select("id").single();
  let q = db.from("clients").select("id, name, gsc_property").not("gsc_property", "is", null).neq("status", "paused");
  if (onlyClientId) q = q.eq("id", onlyClientId);
  const { data: clients } = await q;

  // Only properties this Google account can actually read
  let allowed = new Set<string>();
  try {
    allowed = new Set((await gsc().listSites()).map((s) => s.siteUrl));
  } catch (e) {
    await db.from("job_runs").update({ status: "failed", finished_at: new Date().toISOString(), detail: String(e) }).eq("id", run?.id);
    throw e;
  }

  let ok = 0;
  const failed: { name: string; error: string }[] = [];
  for (const c of clients ?? []) {
    if (!allowed.has(c.gsc_property as string)) continue;
    try {
      await syncClient({ id: c.id as string, gsc_property: c.gsc_property as string });
      ok++;
    } catch (e) {
      failed.push({ name: c.name as string, error: e instanceof Error ? e.message : String(e) });
    }
  }
  await db
    .from("job_runs")
    .update({
      status: failed.length && !ok ? "failed" : "ok",
      finished_at: new Date().toISOString(),
      detail: `${ok} synced${failed.length ? `, failed: ${failed.map((f) => `${f.name} (${f.error})`).join("; ")}` : ""}`.slice(0, 2000),
    })
    .eq("id", run?.id);
  return { ok, failed };
}

/** When the last sync finished, for "Last synced" labels */
export async function lastSync(): Promise<{ at: string; status: string; detail: string | null } | null> {
  const { data } = await supabaseAdmin()
    .from("job_runs")
    .select("finished_at, status, detail")
    .eq("job", "gsc_sync")
    .not("finished_at", "is", null)
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data ? { at: data.finished_at as string, status: data.status as string, detail: data.detail as string | null } : null;
}
