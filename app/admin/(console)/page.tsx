import Link from "next/link";
import { io } from "next/cache";
import { Panel, crmButton, crmTable } from "@/components/app/admin/crm";
import { ClientSelect, DeleteForm, Label, NoClients, SubmitButton, field } from "@/components/app/admin/kit";
import { addTask, approveDomain, declineDomain, deleteTask, setTaskStatus } from "@/app/actions/admin";
import { listDomainRequests } from "@/lib/app/data/clients";
import { clientHref } from "@/components/app/admin/client/shared";
import { requireAdmin } from "@/lib/app/auth";
import { isDemoMode } from "@/lib/app/env";
import { listClients } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import { getSearchSummary } from "@/lib/app/data/search";
import { listTickets } from "@/lib/app/data/tickets";
import { lastSync } from "@/lib/app/jobs/gsc-sync";
import type { ClientPrivate, Lead, Review, Task, WorkLog } from "@/lib/app/data/types";
import { fmtDay, fmtInt, fmtMoney, monthLabel, pctChange } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

export default async function AdminHome() {
  const viewer = await requireAdmin();
  const clients = await listClients(viewer);
  await io();
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const days30 = new Date(now.getTime() - 30 * 86400000).toISOString();
  const days7 = new Date(now.getTime() - 7 * 86400000).toISOString();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthKey = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, "0")}-01`;

  const [domainRequests, tickets, tasks, leads, reviews, work, reports, billing, unpaid, sync] = await Promise.all([
    listDomainRequests(viewer),
    listTickets(viewer),
    list<Task>(viewer, "tasks", { filters: [["status", "eq", "open"]], order: ["due_date", "asc"] }),
    list<Lead>(viewer, "leads", { filters: [["occurred_at", "gte", days30]], select: "id, client_id, occurred_at, status, type, job_value" }),
    list<Review>(viewer, "reviews", { filters: [["created_at", "gte", days30]] }),
    list<WorkLog>(viewer, "work_log", { order: ["date", "desc"], limit: 500, select: "id, client_id, date" }),
    list<{ client_id: string; month: string }>(viewer, "reports", { filters: [["month", "eq", lastMonthKey]], select: "client_id, month" }),
    list<ClientPrivate>(viewer, "clients_private"),
    list<{ id: string; client_id: string; retainer: number; commission: number }>(viewer, "invoices_revenue", { filters: [["paid", "eq", false]] }),
    isDemoMode() ? Promise.resolve(null) : lastSync(),
  ]);
  const active = clients.filter((c) => c.status === "active");
  const health = await Promise.all(
    active.map(async (c) => {
      const s = await getSearchSummary(viewer, c.id, 28, 1);
      return {
        c,
        clicks: s.current.clicks,
        change: s.hasData ? pctChange(s.current.clicks, s.previous.clicks) : null,
        hasData: s.hasData,
        leads: leads.filter((l) => l.client_id === c.id).length,
        openTickets: tickets.filter((t) => t.client_id === c.id && t.status !== "done").length,
        lastWork: work.find((w) => w.client_id === c.id)?.date ?? null,
      };
    }),
  );

  const newTickets = tickets.filter((t) => t.status === "open");
  const overdue = tasks.filter((t) => t.due_date && t.due_date < today);
  const badReviews = reviews.filter((r) => r.rating <= 3 && !r.reply);
  const noReport = active.filter((c) => !reports.some((r) => r.client_id === c.id));
  const quiet = health.filter((h) => !h.lastWork || h.lastWork < days30.slice(0, 10));
  const dropping = health.filter((h) => h.change !== null && h.change <= -20);
  const unpaidTotal = unpaid.reduce((t, r) => t + Number(r.retainer) + Number(r.commission), 0);
  const mrr = billing.filter((b) => active.some((c) => c.id === b.client_id) && b.billing_model !== "commission").reduce((t, b) => t + Number(b.retainer_amount), 0);

  const slugOf = (id: string | null) => clients.find((c) => c.id === id)?.slug ?? "";
  const unpaidBy = new Map<string, number>();
  for (const r of unpaid) unpaidBy.set(r.client_id, (unpaidBy.get(r.client_id) ?? 0) + Number(r.retainer) + Number(r.commission));
  const attention: { text: string; href: string; tone?: "bad" | "warn" }[] = [
    ...newTickets.map((t) => ({ text: `New request from ${t.client_name}: ${t.title}`, href: `/admin/tickets/${t.id}`, tone: "warn" as const })),
    ...overdue.map((t) => ({ text: `Overdue task: ${t.title}${t.client_id ? ` (${clients.find((c) => c.id === t.client_id)?.name ?? ""})` : ""}`, href: t.client_id ? `${clientHref(slugOf(t.client_id))}#tasks` : "#tasks", tone: "bad" as const })),
    ...badReviews.map((r) => ({ text: `${r.rating}-star review with no reply for ${clients.find((c) => c.id === r.client_id)?.name ?? ""}`, href: clientHref(slugOf(r.client_id), "local"), tone: "bad" as const })),
    ...dropping.map((h) => ({ text: `${h.c.name}: Google clicks down ${Math.abs(h.change!).toFixed(0)}% vs the 28 days before`, href: clientHref(h.c.slug, "search"), tone: "warn" as const })),
    ...(now.getDate() >= 3 ? noReport.map((c) => ({ text: `No ${monthLabel(lastMonthKey)} report for ${c.name} yet`, href: clientHref(c.slug, "reports") })) : []),
    ...quiet.map((h) => ({ text: `Nothing logged for ${h.c.name} in 30 days`, href: `/admin/clients/${h.c.slug}` })),
    ...[...unpaidBy].map(([id, amt]) => ({ text: `${clients.find((c) => c.id === id)?.name ?? ""} owes ${fmtMoney(amt)}`, href: clientHref(slugOf(id), "billing") })),
    ...(sync && sync.status !== "ok" ? [{ text: `Last Search Console sync failed: ${sync.detail ?? "see Settings"}`, href: "/admin/settings", tone: "bad" as const }] : []),
  ];

  const stats: [string, string][] = [
    ["Active clients", String(active.length)],
    ["Open requests", String(tickets.filter((t) => t.status !== "done").length)],
    ["Leads, last 7 days", String(leads.filter((l) => l.occurred_at >= days7).length)],
    ["Monthly retainers", fmtMoney(mrr)],
    ["Unpaid", fmtMoney(unpaidTotal)],
  ];

  const nyHour = Number(now.toLocaleString("en-US", { hour: "numeric", hour12: false, timeZone: "America/New_York" })) % 24;
  const greeting = nyHour < 12 ? "Good morning" : nyHour < 18 ? "Good afternoon" : "Good evening";
  const firstName = viewer.firstName.split("@")[0] || "Mike";
  const dateLine = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "America/New_York" });

  const toneDot = (t?: "bad" | "warn") => (t === "bad" ? "bg-st-stuck" : t === "warn" ? "bg-st-progress" : "bg-st-idle");

  return (
    <div>
      <section className="glass-hero mb-5 rounded-[24px] px-5 pt-6 pb-5 sm:px-7 sm:pt-8">
        <p className="text-[13px] text-white/60">{dateLine}</p>
        <h1 className="mt-1 text-[30px] leading-tight font-semibold tracking-tight sm:text-[38px]">
          {greeting}, <span className="serif">{firstName}</span>
        </h1>
        <p className="mt-2 text-white/75">
          {attention.length === 0 ? (
            "All clear. Nothing is waiting on you."
          ) : (
            <a href="#attention" className="underline decoration-white/30 underline-offset-4 hover:decoration-white">
              {attention.length === 1 ? "One thing needs you today." : `${attention.length} things need you today.`}
            </a>
          )}
        </p>
        {clients.length > 0 && (
          <dl className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-5">
            {stats.map(([k, v]) => (
              <div key={k} className="glass-tile rounded-2xl px-4 py-3 last:col-span-2 md:last:col-span-1">
                <dt className="text-[12px] text-white/60">{k}</dt>
                <dd className="tnum mt-1 text-[24px] font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>
      {domainRequests.length > 0 && (
        <Panel title="Website requests" note={domainRequests.length} className="mb-5" bodyClassName="p-0">
          <ul>
            {domainRequests.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-crm-line px-4 py-3 first:border-t-0">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{r.domain}</p>
                  <p className="text-ink-2">
                    {r.name && r.name !== r.email ? `${r.name}, ` : ""}
                    {r.email ?? "Unknown login"} asked {fmtDay(r.createdAt)}.{" "}
                    {r.existing ? (
                      <>
                        Already a profile:{" "}
                        <Link href={`/admin/clients/${r.existing.slug}`} className="underline">
                          {r.existing.name}
                        </Link>
                        . Approving gives them access to it.
                      </>
                    ) : (
                      "New site. Approving makes a prospect profile."
                    )}
                  </p>
                </div>
                <div className="flex gap-2">
                  <form action={approveDomain}>
                    <input type="hidden" name="id" value={r.id} />
                    <button type="submit" className={crmButton.primary}>
                      Approve
                    </button>
                  </form>
                  <form action={declineDomain}>
                    <input type="hidden" name="id" value={r.id} />
                    <button type="submit" className={crmButton.secondary}>
                      Decline
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
      {clients.length === 0 ? (
        <Panel>
          <NoClients />
        </Panel>
      ) : (
        <div className="grid gap-5">
          <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
            <Panel id="attention" title="Needs attention" note={attention.length || undefined} bodyClassName="p-0">
              {attention.length === 0 ? (
                <p className="px-4 py-6 text-ink-2">All clear. Nothing is waiting on you.</p>
              ) : (
                <ul>
                  {attention.slice(0, 20).map((a, i) => (
                    <li key={i} className="border-t border-crm-line first:border-t-0">
                      <Link href={a.href} className="flex items-center gap-3 px-4 py-2.5 hover:bg-crm-head">
                        <span className={cn("h-2 w-2 shrink-0 rounded-full", toneDot(a.tone))} aria-hidden />
                        {a.text}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel id="tasks" title="To do" note={tasks.length || undefined} bodyClassName="p-0">
              <form action={addTask} className="grid gap-2 border-b border-crm-line px-4 py-3 sm:grid-cols-[1fr_auto] sm:items-end">
                <input type="hidden" name="priority" value="normal" />
                <Label text="New task">
                  <input name="title" required maxLength={200} className={field} />
                </Label>
                <SubmitButton>Add</SubmitButton>
                <div className="grid grid-cols-2 gap-2 sm:col-span-2">
                  <Label text="Client">
                    <ClientSelect clients={clients} />
                  </Label>
                  <Label text="Due">
                    <input type="date" name="due_date" className={field} />
                  </Label>
                </div>
              </form>
              {tasks.length === 0 ? (
                <p className="px-4 py-6 text-ink-3">Nothing to do.</p>
              ) : (
                <ul>
                  {tasks.map((t) => {
                    const c = clients.find((x) => x.id === t.client_id);
                    const late = t.due_date && t.due_date < today;
                    return (
                      <li key={t.id} className="flex items-center gap-3 border-t border-crm-line px-4 py-2 text-[13px] first:border-t-0">
                        <form action={setTaskStatus}>
                          <input type="hidden" name="id" value={t.id} />
                          <input type="hidden" name="status" value="done" />
                          <button type="submit" aria-label={`Mark "${t.title}" done`} className="block size-4 rounded border border-ink-3/50 hover:border-st-done hover:bg-st-done/15" />
                        </form>
                        <span className="min-w-0 flex-1">
                          {t.title}
                          {c && (
                            <Link href={clientHref(c.slug)} className="ml-2 text-ink-3 hover:text-st-new">
                              {c.name}
                            </Link>
                          )}
                        </span>
                        <span className={cn("tnum", late ? "font-medium text-bad" : "text-ink-3")}>{t.due_date ? `${fmtDay(`${t.due_date}T12:00:00`)}${late ? ", late" : ""}` : ""}</span>
                        <DeleteForm action={deleteTask} fields={{ id: t.id }} what="this task" />
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          </div>

          <Panel
            title="Clients"
            note="Google clicks, last 28 days"
            actions={
              <Link href="/admin/clients" className="text-st-new hover:underline">
                All clients
              </Link>
            }
            bodyClassName="p-0 overflow-x-auto"
          >
            <table className={`${crmTable.table} min-w-[640px]`}>
              <thead className={crmTable.thead}>
                <tr>
                  <th className={crmTable.th}>Client</th>
                  <th className={`${crmTable.th} text-right`}>Google clicks</th>
                  <th className={`${crmTable.th} text-right`}>Change</th>
                  <th className={`${crmTable.th} text-right`}>Leads, 30 days</th>
                  <th className={`${crmTable.th} text-right`}>Open requests</th>
                  <th className={`${crmTable.th} text-right`}>Last work</th>
                </tr>
              </thead>
              <tbody>
                {health.map((h) => (
                  <tr key={h.c.id} className={`tnum ${crmTable.tr}`}>
                    <td className={crmTable.td}>
                      <Link href={`/admin/clients/${h.c.slug}`} className="font-medium text-st-new hover:underline">
                        {h.c.name}
                      </Link>
                    </td>
                    <td className={`${crmTable.td} text-right`}>{h.hasData ? fmtInt(h.clicks) : <span className="text-ink-3">not linked</span>}</td>
                    <td className={cn(crmTable.td, "text-right", h.change !== null && h.change >= 5 ? "text-good" : h.change !== null && h.change <= -5 ? "text-bad" : "text-ink-3")}>
                      {h.change === null ? "" : `${h.change >= 0 ? "+" : ""}${h.change.toFixed(0)}%`}
                    </td>
                    <td className={`${crmTable.td} text-right`}>{h.leads}</td>
                    <td className={`${crmTable.td} text-right`}>{h.openTickets || ""}</td>
                    <td className={`${crmTable.td} text-right text-ink-3`}>{h.lastWork ? fmtDay(`${h.lastWork}T12:00:00`) : "never"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        </div>
      )}
    </div>
  );
}
