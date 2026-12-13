import Link from "next/link";
import { io } from "next/cache";
import { PageHeader, StatusLabel, TICKET_STATUS } from "@/components/app/admin/crm";
import { requireAdmin } from "@/lib/app/auth";
import { listTickets, STATUSES, type TicketRow } from "@/lib/app/data/tickets";
import { fmtDay, needBy, nyToday } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const metadata = { title: "Requests" };

/**
 * Board view: one column per status. Urgent first, then the nearest need-by date,
 * then oldest first, so nothing sits. Done shows the 15 most recently finished.
 */
export default async function TicketsPage() {
  const viewer = await requireAdmin();
  const all = await listTickets(viewer);
  await io();
  const today = nyToday();
  const order = (a: TicketRow, b: TicketRow) => {
    if (a.priority !== b.priority) return a.priority === "urgent" ? -1 : 1;
    if (a.due_date !== b.due_date) return !a.due_date ? 1 : !b.due_date ? -1 : a.due_date.localeCompare(b.due_date);
    return a.created_at.localeCompare(b.created_at);
  };
  const open = all.filter((t) => t.status !== "done").length;

  return (
    <div>
      <PageHeader title="Requests" sub={`${open} open. Change a status on the request itself.`} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {STATUSES.map((s) => {
          const [tone, label] = TICKET_STATUS[s];
          const items = s === "done" ? all.filter((t) => t.status === "done").sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 15) : all.filter((t) => t.status === s).sort(order);
          return (
            <section key={s} aria-label={label} className="flex min-h-[200px] flex-col rounded-2xl border border-crm-line bg-crm-head">
              <header className="flex items-center justify-between px-3 py-2.5">
                <StatusLabel tone={tone}>{label}</StatusLabel>
                <span className="tnum text-[12px] text-ink-3">{s === "done" ? "latest" : items.length}</span>
              </header>
              <ul className="grid gap-2 px-2 pb-2">
                {items.length === 0 && <li className="px-2 py-3 text-[13px] text-ink-3">Nothing here.</li>}
                {items.map((t) => (
                  <li key={t.id}>
                    <Link href={`/admin/tickets/${t.id}`} className="block rounded-md border border-crm-line bg-surface px-3 py-2.5 hover:border-st-new/50 hover:shadow-sm">
                      <span className="block font-medium text-ink">{t.title}</span>
                      <span className="mt-1 block text-[12px] text-ink-2">{t.client_name}</span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-ink-3">
                        {t.priority === "urgent" && s !== "done" && <span className="rounded bg-st-stuck px-1.5 py-0.5 font-medium text-white">Urgent</span>}
                        {t.due_date && s !== "done" && (
                          <span className={cn("font-medium", needBy(t.due_date, today).late ? "text-bad" : "text-warn")}>{needBy(t.due_date, today).text}</span>
                        )}
                        <span className="tnum">
                          {s === "done" ? `Finished ${fmtDay(t.updated_at)}` : t.updated_at.slice(0, 16) !== t.created_at.slice(0, 16) ? `Updated ${fmtDay(t.updated_at)}` : `Opened ${fmtDay(t.created_at)}`}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
