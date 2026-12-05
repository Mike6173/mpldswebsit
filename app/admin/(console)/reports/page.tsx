import Link from "next/link";
import { io } from "next/cache";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { ClientFilter, ClientSelect, Label, NoClients, SubmitButton, field, pickClient, td, th } from "@/components/app/admin/kit";
import { createReport } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import { fmtDay, monthLabel } from "@/lib/app/format";

export const metadata = { title: "Reports" };

type Report = { id: string; client_id: string; month: string; published: boolean; sent_at: string | null };

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  const viewer = await requireAdmin();
  const { client: slug } = await searchParams;
  const clients = await listClients(viewer);
  if (!clients.length)
    return (
      <div>
        <AdminTopbar title="Reports" />
        <NoClients />
      </div>
    );
  const client = pickClient(clients, slug, false);
  const reports = await list<Report>(viewer, "reports", { filters: client ? [["client_id", "eq", client.id]] : [], order: ["month", "desc"], select: "id, client_id, month, published, sent_at" });
  await io();
  const now = new Date();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const defaultMonth = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, "0")}`;
  const name = (id: string) => clients.find((c) => c.id === id)?.name ?? "";
  const missing = clients.filter((c) => c.status === "active" && !reports.some((r) => r.client_id === c.id && r.month.startsWith(defaultMonth)));

  return (
    <div>
      <AdminTopbar title="Reports">
        <ClientFilter clients={clients} current={client?.slug ?? null} path="/admin/reports" allowAll />
      </AdminTopbar>
      <form action={createReport} className="grid max-w-2xl gap-2 border-b border-line py-4 sm:grid-cols-[1fr_160px_auto] sm:items-end">
        <Label text="Client">
          <ClientSelect clients={clients} defaultValue={client?.id ?? missing[0]?.id} required />
        </Label>
        <Label text="Month">
          <input type="month" name="month" required defaultValue={defaultMonth} className={field} />
        </Label>
        <SubmitButton>Write draft</SubmitButton>
      </form>
      <p className="mt-2 text-[12px] text-ink-3">
        The draft pulls in that month&apos;s Google numbers, leads, reviews and the work you logged as visible. You edit it, then publish, and the client gets an email.
        {!client && missing.length > 0 && ` Still to do for ${monthLabel(defaultMonth)}: ${missing.map((c) => c.name).join(", ")}.`}
      </p>
      {reports.length === 0 ? (
        <p className="mt-6 text-ink-3">No reports yet.</p>
      ) : (
        <table className="mt-4 w-full text-left text-[13px]">
          <thead className="text-ink-3">
            <tr className="border-b border-line">
              <th className={th}>Month</th>
              {!client && <th className={th}>Client</th>}
              <th className={th}>Status</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id} className="border-b border-line">
                <td className={td}>
                  <Link href={`/admin/reports/${r.id}`} className="font-medium hover:text-accent">
                    {monthLabel(r.month)}
                  </Link>
                </td>
                {!client && <td className={td}>{name(r.client_id)}</td>}
                <td className={`${td} ${r.published ? "text-good" : "text-warn"}`}>{r.published ? `Published${r.sent_at ? `, emailed ${fmtDay(r.sent_at)}` : ""}` : "Draft"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
