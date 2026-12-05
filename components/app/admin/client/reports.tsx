import Link from "next/link";
import { io } from "next/cache";
import { Label, SubmitButton, field, td, th } from "@/components/app/admin/kit";
import { createReport } from "@/app/actions/admin";
import { list } from "@/lib/app/data/store";
import { fmtDay, monthLabel } from "@/lib/app/format";
import { fieldFilter, type TabProps } from "./shared";

type Report = { id: string; month: string; published: boolean; sent_at: string | null };

export async function ReportsTab({ viewer, client }: TabProps) {
  const reports = await list<Report>(viewer, "reports", { filters: fieldFilter(client.id), order: ["month", "desc"], select: "id, month, published, sent_at" });
  await io();
  const now = new Date();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const defaultMonth = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, "0")}`;

  return (
    <div>
      <form action={createReport} className="mt-2 grid max-w-md gap-2 border-b border-line py-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <input type="hidden" name="client_id" value={client.id} />
        <Label text="Month">
          <input type="month" name="month" required defaultValue={defaultMonth} className={field} />
        </Label>
        <SubmitButton>Write draft</SubmitButton>
      </form>
      <p className="mt-2 max-w-3xl text-[12px] text-ink-3">
        The draft pulls in that month&apos;s Google numbers, leads, reviews and the work you logged as visible. You edit it, then publish, and {client.name} gets an email.
      </p>
      {reports.length === 0 ? (
        <p className="mt-6 text-ink-3">No reports yet.</p>
      ) : (
        <table className="mt-4 w-full max-w-2xl text-left text-[13px]">
          <thead className="text-ink-3">
            <tr className="border-b border-line">
              <th className={th}>Month</th>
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
                <td className={`${td} ${r.published ? "text-good" : "text-warn"}`}>{r.published ? `Published${r.sent_at ? `, emailed ${fmtDay(r.sent_at)}` : ""}` : "Draft"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
