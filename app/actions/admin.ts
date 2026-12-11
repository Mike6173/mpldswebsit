"use server";

import { nyMonthRange } from "@/lib/app/format";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { approveDomainRequest, declineDomainRequest } from "@/lib/app/data/clients";
import { insert, list, remove, update, upsert } from "@/lib/app/data/store";
import { ticketRecipients } from "@/lib/app/data/tickets";
import { buildReportDraft } from "@/lib/app/data/reports";
import { sendEmail } from "@/lib/app/email/send";
import { reportPublishedEmail } from "@/lib/app/email/templates";
import { siteOrigin } from "@/lib/app/password-link";

// Small admin writes for the work screens. Every action checks the admin first;
// RLS (admin_all) is the backstop. Forms post FormData; empty strings become null.

const s = (f: FormData, k: string) => {
  const v = String(f.get(k) ?? "").trim();
  return v === "" ? null : v;
};
const n = (f: FormData, k: string) => {
  const v = s(f, k);
  if (v === null) return null;
  const x = Number(v.replace(/[$,]/g, ""));
  return Number.isFinite(x) ? x : null;
};
const req = (f: FormData, k: string) => {
  const v = s(f, k);
  if (!v) throw new Error(`Missing ${k}`);
  return v;
};
const done = () => {
  revalidatePath("/admin", "layout");
  revalidatePath("/portal", "layout");
};
async function adminWithClient(f: FormData) {
  const viewer = await requireAdmin();
  const clientId = s(f, "client_id");
  if (clientId && !(await listClients(viewer)).some((c) => c.id === clientId)) throw new Error("Unknown client");
  return { viewer, clientId };
}

// Tasks -----------------------------------------------------------------
export async function addTask(f: FormData) {
  const { viewer, clientId } = await adminWithClient(f);
  await insert(viewer, "tasks", { title: req(f, "title"), client_id: clientId, priority: s(f, "priority") ?? "normal", due_date: s(f, "due_date"), source: "manual", status: "open" });
  done();
}
export async function setTaskStatus(f: FormData) {
  const viewer = await requireAdmin();
  await update(viewer, "tasks", { id: req(f, "id") }, { status: req(f, "status") });
  done();
}
export async function deleteTask(f: FormData) {
  const viewer = await requireAdmin();
  await remove(viewer, "tasks", { id: req(f, "id") });
  done();
}

// Leads -----------------------------------------------------------------
export async function addLead(f: FormData) {
  const { viewer, clientId } = await adminWithClient(f);
  if (!clientId) throw new Error("Pick a client");
  const when = s(f, "occurred_at");
  await insert(viewer, "leads", {
    client_id: clientId,
    type: s(f, "type") ?? "call",
    occurred_at: when ? new Date(when).toISOString() : new Date().toISOString(),
    caller_name: s(f, "caller_name"),
    caller_number: s(f, "caller_number"),
    email: s(f, "email"),
    message: s(f, "message"),
    source: s(f, "source") ?? "other",
    status: s(f, "status") ?? "new",
    job_value: n(f, "job_value"),
  });
  done();
}
export async function updateLead(f: FormData) {
  const viewer = await requireAdmin();
  await update(viewer, "leads", { id: req(f, "id") }, { status: req(f, "status"), job_value: n(f, "job_value") });
  done();
}
export async function deleteLead(f: FormData) {
  const viewer = await requireAdmin();
  await remove(viewer, "leads", { id: req(f, "id") });
  done();
}

// Work log --------------------------------------------------------------
export async function addWork(f: FormData) {
  const { viewer, clientId } = await adminWithClient(f);
  if (!clientId) throw new Error("Pick a client");
  const w = await insert<{ id: string }>(viewer, "work_log", {
    client_id: clientId,
    date: s(f, "date") ?? new Date().toISOString().slice(0, 10),
    title: req(f, "title"),
    description_client: s(f, "description_client"),
    category: s(f, "category") ?? "other",
    visible_to_client: f.get("visible") === "on",
  });
  const internal = s(f, "internal");
  if (internal) await insert(viewer, "work_log_private", { work_log_id: w.id, description_internal: internal });
  done();
}
export async function deleteWork(f: FormData) {
  const viewer = await requireAdmin();
  await remove(viewer, "work_log", { id: req(f, "id") });
  done();
}

// Local: reviews, Google Business numbers, citations ---------------------
export async function addReview(f: FormData) {
  const { viewer, clientId } = await adminWithClient(f);
  const rating = Math.min(5, Math.max(1, n(f, "rating") ?? 5));
  await insert(viewer, "reviews", {
    client_id: clientId,
    author: s(f, "author"),
    rating,
    text: s(f, "text"),
    created_at: s(f, "created_at") ? new Date(s(f, "created_at")!).toISOString() : new Date().toISOString(),
    sentiment: rating >= 4 ? "positive" : rating === 3 ? "neutral" : "negative",
  });
  done();
}
export async function replyReview(f: FormData) {
  const viewer = await requireAdmin();
  const reply = s(f, "reply");
  await update(viewer, "reviews", { id: req(f, "id") }, { reply, replied_at: reply ? new Date().toISOString() : null });
  done();
}
export async function deleteReview(f: FormData) {
  const viewer = await requireAdmin();
  await remove(viewer, "reviews", { id: req(f, "id") });
  done();
}
export async function saveGbp(f: FormData) {
  const { viewer, clientId } = await adminWithClient(f);
  await upsert(
    viewer,
    "gbp_metrics",
    {
      client_id: clientId,
      date: `${req(f, "date").slice(0, 7)}-01`, // the form sends a month, the column is a date
      rating: n(f, "rating"),
      review_count: n(f, "review_count"),
      calls: n(f, "calls"),
      direction_requests: n(f, "direction_requests"),
      website_clicks: n(f, "website_clicks"),
    },
    "client_id,date",
  );
  done();
}
export async function deleteGbp(f: FormData) {
  const viewer = await requireAdmin();
  await remove(viewer, "gbp_metrics", { client_id: req(f, "client_id"), date: req(f, "date") });
  done();
}
export async function addCitation(f: FormData) {
  const { viewer, clientId } = await adminWithClient(f);
  await insert(viewer, "citations", { client_id: clientId, directory: req(f, "directory"), url: s(f, "url"), nap_match: f.get("nap_match") === "on", issues: s(f, "issues"), checked_at: new Date().toISOString() });
  done();
}
export async function toggleCitation(f: FormData) {
  const viewer = await requireAdmin();
  await update(viewer, "citations", { id: req(f, "id") }, { nap_match: f.get("nap_match") === "true", checked_at: new Date().toISOString() });
  done();
}
export async function deleteCitation(f: FormData) {
  const viewer = await requireAdmin();
  await remove(viewer, "citations", { id: req(f, "id") });
  done();
}

// AI visibility ---------------------------------------------------------
export async function addAiCheck(f: FormData) {
  const { viewer, clientId } = await adminWithClient(f);
  await insert(viewer, "ai_visibility_checks", {
    client_id: clientId,
    engine: req(f, "engine"),
    prompt: req(f, "prompt"),
    mentioned: f.get("mentioned") === "on",
    position: n(f, "position"),
    competitors_mentioned: (s(f, "competitors") ?? "").split(",").map((x) => x.trim()).filter(Boolean),
    snippet: s(f, "snippet"),
    checked_at: s(f, "checked_at") ? new Date(s(f, "checked_at")!).toISOString() : new Date().toISOString(),
  });
  done();
}
export async function deleteAiCheck(f: FormData) {
  const viewer = await requireAdmin();
  await remove(viewer, "ai_visibility_checks", { id: req(f, "id") });
  done();
}

// SEO: keywords and competitors -----------------------------------------
export async function addKeyword(f: FormData) {
  const { viewer, clientId } = await adminWithClient(f);
  for (const kw of req(f, "keyword").split(/\n|,/).map((x) => x.trim().toLowerCase()).filter(Boolean)) {
    await upsert(viewer, "keywords", { client_id: clientId, keyword: kw, location: s(f, "location") ?? "", tracked: true, source: "manual" }, "client_id,keyword,location");
  }
  done();
}
export async function deleteKeyword(f: FormData) {
  const viewer = await requireAdmin();
  await remove(viewer, "keywords", { id: req(f, "id") });
  done();
}
export async function addCompetitor(f: FormData) {
  const { viewer, clientId } = await adminWithClient(f);
  await insert(viewer, "competitors", { client_id: clientId, domain: req(f, "domain").replace(/^https?:\/\//, "").replace(/\/.*$/, ""), notes: s(f, "notes") });
  done();
}
export async function deleteCompetitor(f: FormData) {
  const viewer = await requireAdmin();
  await remove(viewer, "competitors", { id: req(f, "id") });
  done();
}

// Revenue ---------------------------------------------------------------
export async function saveBilling(f: FormData) {
  const { viewer, clientId } = await adminWithClient(f);
  await upsert(
    viewer,
    "clients_private",
    { client_id: clientId, billing_model: s(f, "billing_model") ?? "retainer", retainer_amount: n(f, "retainer_amount") ?? 0, commission_rate: (n(f, "commission_pct") ?? 0) / 100, notes_internal: s(f, "notes_internal") },
    "client_id",
  );
  done();
}
/** Bill a month: retainer from billing settings, commission from won leads that month */
export async function addRevenueMonth(f: FormData) {
  const { viewer, clientId } = await adminWithClient(f);
  const month = `${req(f, "month").slice(0, 7)}-01`;
  const [billing] = await list<{ retainer_amount: number; commission_rate: number; billing_model: string }>(viewer, "clients_private", { filters: [["client_id", "eq", clientId]] });
  // The whole month in New York time, end not included, so no day is billed twice
  const range = nyMonthRange(month);
  const won = await list<{ job_value: number | null }>(viewer, "leads", {
    filters: [["client_id", "eq", clientId], ["status", "eq", "won"], ["occurred_at", "gte", range.from], ["occurred_at", "lt", range.to]],
  });
  const wonTotal = won.reduce((t, l) => t + Number(l.job_value ?? 0), 0);
  const model = billing?.billing_model ?? "retainer";
  await upsert(
    viewer,
    "invoices_revenue",
    {
      client_id: clientId,
      month,
      retainer: model === "commission" ? 0 : Number(billing?.retainer_amount ?? 0),
      commission: model === "retainer" ? 0 : Math.round(wonTotal * Number(billing?.commission_rate ?? 0) * 100) / 100,
      paid: false,
    },
    "client_id,month",
  );
  done();
}
export async function setRevenuePaid(f: FormData) {
  const viewer = await requireAdmin();
  await update(viewer, "invoices_revenue", { id: req(f, "id") }, { paid: f.get("paid") === "true" });
  done();
}
export async function deleteRevenue(f: FormData) {
  const viewer = await requireAdmin();
  await remove(viewer, "invoices_revenue", { id: req(f, "id") });
  done();
}

// Reports ---------------------------------------------------------------
export async function createReport(f: FormData) {
  const { viewer, clientId } = await adminWithClient(f);
  if (!clientId) throw new Error("Pick a client");
  const month = `${req(f, "month").slice(0, 7)}-01`;
  // That month already has a report: open it instead of replacing Mike's edits
  const [existing] = await list<{ id: string }>(viewer, "reports", { filters: [["client_id", "eq", clientId], ["month", "eq", month]], select: "id" });
  if (existing) redirect(`/admin/reports/${existing.id}`);
  const summary = await buildReportDraft(viewer, clientId, month);
  await upsert(viewer, "reports", { client_id: clientId, month, summary, published: false }, "client_id,month");
  done();
}
export async function saveReport(f: FormData) {
  const viewer = await requireAdmin();
  await update(viewer, "reports", { id: req(f, "id") }, { summary: s(f, "summary") });
  done();
}
export async function publishReport(f: FormData) {
  await setReportPublished(f, true);
}
export async function unpublishReport(f: FormData) {
  await setReportPublished(f, false);
}
async function setReportPublished(f: FormData, publish: boolean) {
  const viewer = await requireAdmin();
  const id = req(f, "id");
  const [r] = await list<{ id: string; client_id: string; month: string; summary: string | null; sent_at: string | null }>(viewer, "reports", { filters: [["id", "eq", id]] });
  if (!r) return;
  if (s(f, "summary") !== null) await update(viewer, "reports", { id }, { summary: s(f, "summary") });
  await update(viewer, "reports", { id }, { published: publish });
  if (publish && !r.sent_at) {
    const client = (await listClients(viewer)).find((c) => c.id === r.client_id);
    const people = await ticketRecipients({ client_id: r.client_id, created_by: null } as never);
    const link = `${await siteOrigin()}/portal/reports/${id}`;
    const monthName = new Date(`${r.month}T12:00:00`).toLocaleString("en-US", { month: "long", year: "numeric" });
    await Promise.allSettled(people.map((p) => sendEmail({ to: p.email, ...reportPublishedEmail({ firstName: p.firstName, clientName: client?.name ?? "", monthName, link }) })));
    await update(viewer, "reports", { id }, { sent_at: new Date().toISOString() });
  }
  done();
}
export async function deleteReport(f: FormData) {
  const viewer = await requireAdmin();
  await remove(viewer, "reports", { id: req(f, "id") });
  done();
  // The editor page is gone once the report is, so go back to the client's reports
  const back = s(f, "back");
  if (back?.startsWith("/admin")) redirect(back);
}

// Website requests from "Add a domain" in the portal -------------------------

export async function approveDomain(f: FormData) {
  const viewer = await requireAdmin();
  await approveDomainRequest(viewer, req(f, "id"));
  done();
}

export async function declineDomain(f: FormData) {
  const viewer = await requireAdmin();
  await declineDomainRequest(viewer, req(f, "id"));
  done();
}
