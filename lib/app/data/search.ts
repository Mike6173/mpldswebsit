import "server-only";
import { isDemoMode } from "@/lib/app/env";
import { demoData } from "@/lib/app/demo";
import { supabaseServer } from "@/lib/app/supabase/server";
import type { Viewer } from "@/lib/app/data/types";

// Search Console numbers for one client. Works for admins and for that client's own
// logins (RLS on gsc_daily). Live data follows the storage convention in the
// 20261205000002 migration; demo data is detailed rows, so we roll it up here.

export interface SearchTotals {
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}
export interface SearchTop {
  key: string;
  clicks: number;
  impressions: number;
  position: number;
}
export interface SearchSummary {
  hasData: boolean;
  from: string;
  to: string;
  current: SearchTotals;
  previous: SearchTotals;
  daily: { date: string; clicks: number; impressions: number }[];
  topQueries: SearchTop[];
  topPages: SearchTop[];
}

const ymd = (d: Date) => d.toISOString().slice(0, 10);
const shift = (date: string, days: number) => ymd(new Date(new Date(date).getTime() + days * 86400000));

function totals(rows: { clicks: number; impressions: number; position: number }[]): SearchTotals {
  const clicks = rows.reduce((s, r) => s + r.clicks, 0);
  const impressions = rows.reduce((s, r) => s + r.impressions, 0);
  const weighted = rows.reduce((s, r) => s + r.position * r.impressions, 0);
  return { clicks, impressions, ctr: impressions ? clicks / impressions : 0, position: impressions ? weighted / impressions : 0 };
}

function roll(rows: { key: string; clicks: number; impressions: number; position: number }[], n: number): SearchTop[] {
  const m = new Map<string, { clicks: number; impressions: number; w: number }>();
  for (const r of rows) {
    const a = m.get(r.key) ?? { clicks: 0, impressions: 0, w: 0 };
    a.clicks += r.clicks;
    a.impressions += r.impressions;
    a.w += r.position * r.impressions;
    m.set(r.key, a);
  }
  return [...m]
    .map(([key, a]) => ({ key, clicks: a.clicks, impressions: a.impressions, position: a.impressions ? a.w / a.impressions : 0 }))
    .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions)
    .slice(0, n);
}

/** Last `days` days of data (ending on the latest day we have) vs the period before */
export async function getSearchSummary(viewer: Viewer, clientId: string, days = 28, topN = 10): Promise<SearchSummary> {
  if (viewer.role !== "admin" && !viewer.clientIds.includes(clientId)) throw new Error("No access");

  if (isDemoMode()) {
    const rows = (await demoData()).gsc.filter((r) => r.client_id === clientId);
    const to = rows.reduce((m, r) => (r.date > m ? r.date : m), "");
    if (!to) return empty();
    const from = shift(to, -(days - 1));
    const prevFrom = shift(from, -days);
    const cur = rows.filter((r) => r.date >= from && r.date <= to);
    const prev = rows.filter((r) => r.date >= prevFrom && r.date < from);
    const byDay = new Map<string, { clicks: number; impressions: number }>();
    for (const r of cur) {
      const d = byDay.get(r.date) ?? { clicks: 0, impressions: 0 };
      d.clicks += r.clicks;
      d.impressions += r.impressions;
      byDay.set(r.date, d);
    }
    return {
      hasData: true,
      from,
      to,
      current: totals(cur),
      previous: totals(prev),
      daily: [...byDay].map(([date, v]) => ({ date, ...v })).sort((a, b) => a.date.localeCompare(b.date)),
      topQueries: roll(cur.map((r) => ({ key: r.query, ...r })), topN),
      topPages: roll(cur.map((r) => ({ key: r.page, ...r })), topN),
    };
  }

  const sb = await supabaseServer();
  const { data: latest } = await sb
    .from("gsc_daily")
    .select("date")
    .eq("client_id", clientId)
    .eq("page", "")
    .eq("query", "")
    .order("date", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!latest) return empty();
  const to = latest.date as string;
  const from = shift(to, -(days - 1));
  const prevFrom = shift(from, -days);
  const [{ data: daily }, { data: q }, { data: p }] = await Promise.all([
    sb
      .from("gsc_daily")
      .select("date, clicks, impressions, position")
      .eq("client_id", clientId)
      .eq("page", "")
      .eq("query", "")
      .gte("date", prevFrom)
      .lte("date", to)
      .order("date"),
    sb.rpc("gsc_top", { cid: clientId, d_from: from, d_to: to, kind: "query", lim: topN }),
    sb.rpc("gsc_top", { cid: clientId, d_from: from, d_to: to, kind: "page", lim: topN }),
  ]);
  const all = (daily ?? []).map((r) => ({ date: r.date as string, clicks: r.clicks as number, impressions: r.impressions as number, position: Number(r.position) }));
  const cur = all.filter((r) => r.date >= from);
  const mapTop = (rows: unknown) =>
    ((rows as { key: string; clicks: number; impressions: number; avg_position: number }[]) ?? []).map((r) => ({
      key: r.key,
      clicks: Number(r.clicks),
      impressions: Number(r.impressions),
      position: Number(r.avg_position ?? 0),
    }));
  return {
    hasData: true,
    from,
    to,
    current: totals(cur),
    previous: totals(all.filter((r) => r.date < from)),
    daily: cur.map(({ date, clicks, impressions }) => ({ date, clicks, impressions })),
    topQueries: mapTop(q),
    topPages: mapTop(p),
  };
}

function empty(): SearchSummary {
  const z = { clicks: 0, impressions: 0, ctr: 0, position: 0 };
  return { hasData: false, from: "", to: "", current: z, previous: z, daily: [], topQueries: [], topPages: [] };
}

/** Top searches or pages over the last `days` days of data, for the SEO explorer */
export async function getSearchTop(viewer: Viewer, clientId: string, days: number, kind: "query" | "page", lim = 100): Promise<{ from: string; to: string; rows: SearchTop[] }> {
  if (viewer.role !== "admin" && !viewer.clientIds.includes(clientId)) throw new Error("No access");
  if (isDemoMode()) {
    const rows = (await demoData()).gsc.filter((r) => r.client_id === clientId);
    const to = rows.reduce((m, r) => (r.date > m ? r.date : m), "");
    if (!to) return { from: "", to: "", rows: [] };
    const from = shift(to, -(days - 1));
    const cur = rows.filter((r) => r.date >= from && r.date <= to);
    return { from, to, rows: roll(cur.map((r) => ({ ...r, key: kind === "query" ? r.query : r.page })), lim) };
  }
  const sb = await supabaseServer();
  const { data: latest } = await sb.from("gsc_daily").select("date").eq("client_id", clientId).eq("page", "").eq("query", "").order("date", { ascending: false }).limit(1).maybeSingle();
  if (!latest) return { from: "", to: "", rows: [] };
  const to = latest.date as string;
  const from = shift(to, -(days - 1));
  const { data } = await sb.rpc("gsc_top", { cid: clientId, d_from: from, d_to: to, kind, lim });
  const rows = ((data as { key: string; clicks: number; impressions: number; avg_position: number }[]) ?? []).map((r) => ({
    key: r.key,
    clicks: Number(r.clicks),
    impressions: Number(r.impressions),
    position: Number(r.avg_position ?? 0),
  }));
  return { from, to, rows };
}
