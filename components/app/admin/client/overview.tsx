import Link from "next/link";
import { io } from "next/cache";
import { DeleteForm, Label, SectionTitle, SubmitButton, field, td } from "@/components/app/admin/kit";
import { SearchSummaryBlock } from "@/components/app/search/summary";
import { addTask, addWork, deleteTask, deleteWork, setTaskStatus } from "@/app/actions/admin";
import { list } from "@/lib/app/data/store";
import { getSearchSummary } from "@/lib/app/data/search";
import { listTickets } from "@/lib/app/data/tickets";
import type { Lead, Review, Task, WorkLog } from "@/lib/app/data/types";
import { fmtDay, monthLabel } from "@/lib/app/format";
import { cn } from "@/lib/utils";
import { clientHref, fieldFilter, type TabProps } from "./shared";

const CATEGORIES: [string, string][] = [
  ["content", "Content"],
  ["technical", "Technical"],
  ["gbp", "Google Business Profile"],
  ["citations", "Directory listings"],
  ["reviews", "Reviews"],
  ["links", "Links"],
  ["other", "Other"],
];

export async function OverviewTab({ viewer, client }: TabProps) {
  const f = fieldFilter(client.id);
  await io();
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const days30 = new Date(now.getTime() - 30 * 86400000).toISOString();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthKey = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, "0")}-01`;

  const [search, tasks, work, internal, tickets, leads, reviews, reports] = await Promise.all([
    getSearchSummary(viewer, client.id),
    list<Task>(viewer, "tasks", { filters: [...f, ["status", "eq", "open"]], order: ["due_date", "asc"] }),
    list<WorkLog>(viewer, "work_log", { filters: f, order: ["date", "desc"], limit: 40 }),
    list<{ work_log_id: string; description_internal: string }>(viewer, "work_log_private"),
    listTickets(viewer),
    list<Lead>(viewer, "leads", { filters: [...f, ["occurred_at", "gte", days30]], select: "id, status" }),
    list<Review>(viewer, "reviews", { filters: f }),
    list<{ month: string }>(viewer, "reports", { filters: [...f, ["month", "eq", lastMonthKey]], select: "month" }),
  ]);
  const openTickets = tickets.filter((t) => t.client_id === client.id && t.status !== "done");
  const badReviews = reviews.filter((r) => r.rating <= 3 && !r.reply);

  const attention: { text: string; href: string; tone?: "bad" | "warn" }[] = [
    ...openTickets.map((t) => ({ text: `Request: ${t.title}`, href: `/admin/tickets/${t.id}`, tone: t.status === "open" ? ("warn" as const) : undefined })),
    ...tasks.filter((t) => t.due_date && t.due_date < today).map((t) => ({ text: `Overdue: ${t.title}`, href: "#tasks", tone: "bad" as const })),
    ...badReviews.map((r) => ({ text: `${r.rating}-star review from ${r.author ?? "someone"} has no reply`, href: clientHref(client.slug, "local"), tone: "bad" as const })),
    ...(client.status === "active" && now.getDate() >= 3 && reports.length === 0 ? [{ text: `No ${monthLabel(lastMonthKey)} report yet`, href: clientHref(client.slug, "reports") }] : []),
  ];

  return (
    <div>
      {attention.length > 0 && (
        <ul className="mt-2">
          {attention.map((a, i) => (
            <li key={i} className="border-b border-line">
              <Link href={a.href} className="flex items-center gap-3 py-2.5 hover:text-accent">
                <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", a.tone === "bad" ? "bg-bad" : a.tone === "warn" ? "bg-warn" : "bg-ink-3")} aria-hidden />
                {a.text}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <SectionTitle note={`${leads.length} leads in the last 30 days`}>Google search, last 28 days</SectionTitle>
      <div className="mt-3">
        {client.gsc_property ? (
          <SearchSummaryBlock s={search} compact />
        ) : (
          <p className="text-ink-3">
            No Search Console site linked yet. Link one in{" "}
            <Link href="/admin/settings" className="underline underline-offset-4">
              Settings
            </Link>
            .
          </p>
        )}
      </div>

      <div id="tasks">
        <SectionTitle note={tasks.length ? `${tasks.length} open` : undefined}>To do</SectionTitle>
      </div>
      <form action={addTask} className="grid max-w-3xl gap-2 py-3 sm:grid-cols-[1fr_110px_140px_auto] sm:items-end">
        <input type="hidden" name="client_id" value={client.id} />
        <Label text="New task">
          <input name="title" required maxLength={200} className={field} />
        </Label>
        <Label text="Priority">
          <select name="priority" defaultValue="normal" className={field}>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>
        </Label>
        <Label text="Due">
          <input type="date" name="due_date" className={field} />
        </Label>
        <SubmitButton>Add</SubmitButton>
      </form>
      {tasks.length > 0 && (
        <ul className="max-w-3xl">
          {tasks.map((t) => {
            const late = t.due_date && t.due_date < today;
            return (
              <li key={t.id} className="flex items-center gap-3 border-b border-line py-2 text-[13px]">
                <form action={setTaskStatus}>
                  <input type="hidden" name="id" value={t.id} />
                  <input type="hidden" name="status" value="done" />
                  <button type="submit" aria-label={`Mark "${t.title}" done`} className="block size-4 rounded-full border border-ink/30 hover:border-ink" />
                </form>
                <span className="flex-1">
                  {t.title}
                  {t.priority === "urgent" || t.priority === "high" ? <span className={cn("ml-2 capitalize", t.priority === "urgent" ? "text-bad" : "text-warn")}>{t.priority}</span> : null}
                </span>
                <span className={cn("tnum", late ? "font-medium text-bad" : "text-ink-3")}>{t.due_date ? `${fmtDay(`${t.due_date}T12:00:00`)}${late ? ", late" : ""}` : ""}</span>
                <DeleteForm action={deleteTask} fields={{ id: t.id }} what="this task" />
              </li>
            );
          })}
        </ul>
      )}

      <SectionTitle note="Visible entries show on the client's Work tab and in their monthly report">Work log</SectionTitle>
      <form action={addWork} className="grid max-w-4xl gap-2 border-b border-line py-3 sm:grid-cols-[130px_1fr_190px]">
        <input type="hidden" name="client_id" value={client.id} />
        <Label text="Date">
          <input type="date" name="date" className={field} />
        </Label>
        <Label text="What you did">
          <input name="title" required className={field} />
        </Label>
        <Label text="Type">
          <select name="category" defaultValue="content" className={field}>
            {CATEGORIES.map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </Label>
        <Label text="What it means for them (client sees this)" className="sm:col-span-2">
          <input name="description_client" className={field} />
        </Label>
        <Label text="Private note (only you)">
          <input name="internal" className={field} />
        </Label>
        <label className="flex items-center gap-1.5 text-[13px]">
          <input type="checkbox" name="visible" defaultChecked className="accent-ink" /> Show to client
        </label>
        <div className="sm:col-span-2">
          <SubmitButton>Log it</SubmitButton>
        </div>
      </form>
      {work.length === 0 ? (
        <p className="mt-3 text-ink-3">Nothing logged yet.</p>
      ) : (
        <ul className="max-w-4xl">
          {work.map((w) => {
            const note = internal.find((i) => i.work_log_id === w.id)?.description_internal;
            return (
              <li key={w.id} className="grid grid-cols-[70px_1fr_auto] gap-3 border-b border-line py-2 text-[13px]">
                <span className={`${td} tnum p-0 text-ink-3`}>{fmtDay(`${w.date}T12:00:00`)}</span>
                <span>
                  <span className="font-medium">{w.title}</span>
                  {!w.visible_to_client && <span className="ml-2 text-ink-3">hidden from client</span>}
                  {w.description_client && <span className="block text-ink-2">{w.description_client}</span>}
                  {note && <span className="block text-ink-3">Private: {note}</span>}
                </span>
                <DeleteForm action={deleteWork} fields={{ id: w.id }} what="this entry" />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
