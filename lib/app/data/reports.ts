import "server-only";
import { isDemoMode } from "@/lib/app/env";
import { listClients } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import type { Viewer } from "@/lib/app/data/types";
import { fmtInt, fmtMoney, nyMonthRange, pctChange } from "@/lib/app/format";

// Numbers for one client and one calendar month, used by report drafts, the report
// page and the admin home. Reads through RLS, so clients only get their own.

export interface MonthNumbers {
  clicks: number;
  impressions: number;
  prevClicks: number;
  topQueries: string[];
  leads: number;
  calls: number;
  forms: number;
  wonValue: number;
  newReviews: number;
  avgRating: number | null;
  work: { title: string; description_client: string | null }[];
}

const monthEnd = (m: string) => {
  const d = new Date(`${m}T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + 1);
  d.setUTCDate(0);
  return d.toISOString().slice(0, 10);
};
const prevMonth = (m: string) => {
  const d = new Date(`${m}T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() - 1);
  return d.toISOString().slice(0, 10);
};

type G = { date: string; page: string; query: string; clicks: number; impressions: number };

async function searchFor(viewer: Viewer, clientId: string, from: string, to: string) {
  const rows = await list<G>(viewer, "gsc_daily", {
    filters: [["client_id", "eq", clientId], ["date", "gte", from], ["date", "lte", to]],
    select: "date, page, query, clicks, impressions",
    limit: 20000,
  });
  // Live data has site totals in rows with no page and no query; demo data is all detail rows
  const totals = isDemoMode() ? rows : rows.filter((r) => r.page === "" && r.query === "");
  const byQuery = new Map<string, number>();
  for (const r of rows) if (r.query && (isDemoMode() || r.page === "")) byQuery.set(r.query, (byQuery.get(r.query) ?? 0) + r.clicks);
  return {
    clicks: totals.reduce((t, r) => t + r.clicks, 0),
    impressions: totals.reduce((t, r) => t + r.impressions, 0),
    topQueries: [...byQuery].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([q]) => q),
  };
}

export async function monthNumbers(viewer: Viewer, clientId: string, month: string): Promise<MonthNumbers> {
  const to = monthEnd(month);
  const pm = prevMonth(month);
  const r = nyMonthRange(month); // leads and reviews are timestamps: cut the month in New York time
  const [cur, prev, leads, reviews, work] = await Promise.all([
    searchFor(viewer, clientId, month, to),
    searchFor(viewer, clientId, pm, monthEnd(pm)),
    list<{ type: string; status: string; job_value: number | null }>(viewer, "leads", {
      filters: [["client_id", "eq", clientId], ["occurred_at", "gte", r.from], ["occurred_at", "lt", r.to]],
    }),
    list<{ rating: number }>(viewer, "reviews", { filters: [["client_id", "eq", clientId], ["created_at", "gte", r.from], ["created_at", "lt", r.to]] }),
    list<{ title: string; description_client: string | null; visible_to_client: boolean }>(viewer, "work_log", {
      filters: [["client_id", "eq", clientId], ["date", "gte", month], ["date", "lte", to]],
      order: ["date", "asc"],
    }),
  ]);
  return {
    clicks: cur.clicks,
    impressions: cur.impressions,
    prevClicks: prev.clicks,
    topQueries: cur.topQueries,
    leads: leads.length,
    calls: leads.filter((l) => l.type === "call").length,
    forms: leads.filter((l) => l.type === "form").length,
    wonValue: leads.filter((l) => l.status === "won").reduce((t, l) => t + Number(l.job_value ?? 0), 0),
    newReviews: reviews.length,
    avgRating: reviews.length ? reviews.reduce((t, r) => t + r.rating, 0) / reviews.length : null,
    work: work.filter((w) => w.visible_to_client).map(({ title, description_client }) => ({ title, description_client })),
  };
}

/** First draft of the monthly note, in Mike's voice. He edits it before publishing. */
export async function buildReportDraft(viewer: Viewer, clientId: string, month: string): Promise<string> {
  const client = (await listClients(viewer)).find((c) => c.id === clientId);
  const m = await monthNumbers(viewer, clientId, month);
  const monthName = new Date(`${month}T12:00:00Z`).toLocaleString("en-US", { month: "long", timeZone: "UTC" });
  const change = pctChange(m.clicks, m.prevClicks);
  const lines: string[] = [];
  lines.push(`Here's how ${client?.name ?? "your business"} did in ${monthName}.`);
  lines.push("");
  if (m.impressions) {
    const trend = change === null ? "" : change >= 1 ? `, up ${change.toFixed(0)}% from last month` : change <= -1 ? `, down ${Math.abs(change).toFixed(0)}% from last month` : ", about the same as last month";
    lines.push(`Google: ${fmtInt(m.clicks)} people clicked through to your site from Google search${trend}. You showed up in results ${fmtInt(m.impressions)} times.`);
    if (m.topQueries.length) lines.push(`The searches bringing the most people in: ${m.topQueries.join(", ")}.`);
    lines.push("");
  }
  if (m.leads) {
    lines.push(`Leads: ${m.leads} came in (${m.calls} calls, ${m.forms} website forms${m.leads - m.calls - m.forms ? `, ${m.leads - m.calls - m.forms} other` : ""}).${m.wonValue ? ` Jobs won from them: ${fmtMoney(m.wonValue)}.` : ""}`);
    lines.push("");
  }
  if (m.newReviews) {
    lines.push(`Reviews: ${m.newReviews} new, averaging ${m.avgRating!.toFixed(1)} stars.`);
    lines.push("");
  }
  if (m.work.length) {
    lines.push("Here's what I worked on:");
    for (const w of m.work) lines.push(`- ${w.title}${w.description_client ? `: ${w.description_client}` : ""}`);
    lines.push("");
  }
  lines.push("Next month I'll keep building on this. Questions about anything here? Just reply or send me a request in your portal.");
  lines.push("");
  lines.push("Mike");
  return lines.join("\n");
}
