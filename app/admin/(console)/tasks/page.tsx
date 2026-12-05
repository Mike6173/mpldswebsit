import Link from "next/link";
import { io } from "next/cache";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { ClientSelect, DeleteForm, Label, SubmitButton, field, td, th } from "@/components/app/admin/kit";
import { addTask, deleteTask, setTaskStatus } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import type { Task } from "@/lib/app/data/types";
import { fmtDay } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const metadata = { title: "Tasks" };

const PRIORITY_RANK = { urgent: 0, high: 1, normal: 2, low: 3 } as const;

export default async function TasksPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const viewer = await requireAdmin();
  const { show = "open" } = await searchParams;
  const [clients, tasks] = await Promise.all([listClients(viewer), list<Task & { created_at: string }>(viewer, "tasks", { order: ["created_at", "desc"] })]);
  await io();
  const today = new Date().toISOString().slice(0, 10);
  const open = tasks
    .filter((t) => t.status === "open")
    .sort((a, b) => (a.due_date ?? "9999").localeCompare(b.due_date ?? "9999") || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
  const rows = show === "done" ? tasks.filter((t) => t.status === "done") : open;
  const name = (id: string | null) => clients.find((c) => c.id === id);

  return (
    <div>
      <AdminTopbar title="Tasks" />
      <form action={addTask} className="mt-4 grid gap-2 border-b border-line pb-4 sm:grid-cols-[1fr_180px_110px_140px_auto] sm:items-end">
        <Label text="New task">
          <input name="title" required maxLength={200} className={field} placeholder="What needs doing" />
        </Label>
        <Label text="Client">
          <ClientSelect clients={clients} />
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

      <nav aria-label="Filter" className="mt-4 flex gap-4 text-[13px]">
        {[
          ["open", `Open ${open.length}`],
          ["done", "Done"],
        ].map(([k, label]) => (
          <Link key={k} href={`/admin/tasks?show=${k}`} className={cn("border-b-2 pb-1", show === k ? "border-ink font-medium" : "border-transparent text-ink-3 hover:text-ink")}>
            {label}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <p className="mt-6 text-ink-3">{show === "done" ? "Nothing finished yet." : "No open tasks. Add one above."}</p>
      ) : (
        <table className="mt-2 w-full text-left text-[13px]">
          <thead className="text-ink-3">
            <tr className="border-b border-line">
              <th className="w-8 py-2" />
              <th className={th}>Task</th>
              <th className={th}>Client</th>
              <th className={th}>Priority</th>
              <th className={th}>Due</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => {
              const c = name(t.client_id);
              const overdue = t.status === "open" && t.due_date && t.due_date < today;
              return (
                <tr key={t.id} className="border-b border-line">
                  <td className="py-2">
                    <form action={setTaskStatus}>
                      <input type="hidden" name="id" value={t.id} />
                      <input type="hidden" name="status" value={t.status === "open" ? "done" : "open"} />
                      <button
                        type="submit"
                        aria-label={t.status === "open" ? `Mark "${t.title}" done` : `Reopen "${t.title}"`}
                        className={cn("block size-4 rounded-full border", t.status === "done" ? "border-good bg-good" : "border-ink/30 hover:border-ink")}
                      />
                    </form>
                  </td>
                  <td className={cn(td, t.status === "done" && "text-ink-3 line-through")}>
                    {t.title}
                    {t.source !== "manual" && <span className="ml-2 text-[11px] text-ink-3">from {t.source === "ticket" ? "a request" : t.source.replace("_", " ")}</span>}
                  </td>
                  <td className={cn(td, "text-ink-2")}>{c ? <Link href={`/admin/clients/${c.slug}`} className="hover:text-accent">{c.name}</Link> : ""}</td>
                  <td className={cn(td, "capitalize", t.priority === "urgent" ? "font-medium text-bad" : t.priority === "high" ? "text-warn" : "text-ink-3")}>{t.priority}</td>
                  <td className={cn(td, "tnum", overdue ? "font-medium text-bad" : "text-ink-3")}>{t.due_date ? `${fmtDay(t.due_date + "T12:00:00")}${overdue ? ", late" : ""}` : ""}</td>
                  <td className="py-2 text-right">
                    <DeleteForm action={deleteTask} fields={{ id: t.id }} what="this task" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
