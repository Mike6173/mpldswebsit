import Link from "next/link";
import { fmtNeedBy } from "@/lib/app/format";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { StatusText } from "@/components/app/tickets/thread";
import { requireAdmin } from "@/lib/app/auth";
import { listTickets, STATUS_LABEL_ADMIN } from "@/lib/app/data/tickets";
import { fmtWhen } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const metadata = { title: "Requests" };

const VIEWS = [
  { key: "open", label: "Open" },
  { key: "done", label: "Done" },
  { key: "all", label: "All" },
] as const;

export default async function TicketsPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const viewer = await requireAdmin();
  const { show = "open" } = await searchParams;
  const all = await listTickets(viewer);
  // Urgent first, then oldest waiting first, so nothing sits
  const open = all
    .filter((t) => t.status !== "done")
    .sort((a, b) => (a.priority === b.priority ? a.created_at.localeCompare(b.created_at) : a.priority === "urgent" ? -1 : 1));
  const rows = show === "done" ? all.filter((t) => t.status === "done") : show === "all" ? all : open;

  return (
    <div>
      <AdminTopbar title="Requests" />
      <nav aria-label="Filter" className="mt-4 flex gap-4 text-[13px]">
        {VIEWS.map((v) => (
          <Link
            key={v.key}
            href={`/admin/tickets?show=${v.key}`}
            aria-current={show === v.key ? "page" : undefined}
            className={cn("border-b-2 pb-1", show === v.key ? "border-ink font-medium text-ink" : "border-transparent text-ink-3 hover:text-ink")}
          >
            {v.label}
            {v.key === "open" && <span className="tnum ml-1.5 text-ink-3">{open.length}</span>}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <p className="mt-8 text-ink-3">{show === "open" ? "No open tickets. Nice." : "Nothing here."}</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead className="text-ink-3">
              <tr className="border-b border-line">
                <th className="py-2 pr-4 font-medium">Ticket</th>
                <th className="py-2 pr-4 font-medium">Client</th>
                <th className="py-2 pr-4 font-medium">Status</th>
                <th className="py-2 pr-4 font-medium">Opened</th>
                <th className="py-2 font-medium">Last update</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id} className="border-b border-line">
                  <td className="py-2 pr-4">
                    <Link href={`/admin/tickets/${t.id}`} className="font-medium hover:text-accent">
                      {t.title}
                    </Link>
                    {t.priority === "urgent" && t.status !== "done" && <span className="ml-2 font-medium text-bad">Urgent</span>}
                    {t.due_date && t.status !== "done" && <span className="ml-2 text-warn">{fmtNeedBy(t.due_date)}</span>}
                  </td>
                  <td className="py-2 pr-4 text-ink-2">
                    <Link href={`/admin/clients/${t.client_slug}`} className="hover:text-accent">
                      {t.client_name}
                    </Link>
                  </td>
                  <td className="py-2 pr-4">
                    <StatusText status={t.status} label={STATUS_LABEL_ADMIN[t.status]} />
                  </td>
                  <td className="tnum py-2 pr-4 text-ink-3">{fmtWhen(t.created_at)}</td>
                  <td className="tnum py-2 text-ink-3">{fmtWhen(t.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
