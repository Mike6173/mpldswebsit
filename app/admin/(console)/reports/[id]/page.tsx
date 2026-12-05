import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { DeleteForm, field } from "@/components/app/admin/kit";
import { deleteReport, publishReport, saveReport, unpublishReport } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import { monthNumbers } from "@/lib/app/data/reports";
import { ReportNumbers } from "@/components/app/reports/numbers";
import { fmtDay, monthLabel } from "@/lib/app/format";

export const metadata = { title: "Report" };

type Report = { id: string; client_id: string; month: string; summary: string | null; published: boolean; sent_at: string | null };

export default async function ReportEditor({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await requireAdmin();
  const { id } = await params;
  const [r] = await list<Report>(viewer, "reports", { filters: [["id", "eq", id]] });
  if (!r) notFound();
  const client = (await listClients(viewer)).find((c) => c.id === r.client_id);
  const numbers = await monthNumbers(viewer, r.client_id, r.month);
  const btn = "rounded-full px-3.5 py-1.5 text-[13px] font-medium";

  return (
    <div>
      <AdminTopbar title={`${client?.name ?? ""}: ${monthLabel(r.month)}`} />
      <p className="mt-3 text-[13px] text-ink-3">
        <Link href={client ? `/admin/clients/${client.slug}?tab=reports` : "/admin"} className="hover:text-ink">
          {client?.name ?? "Back"}, all reports
        </Link>
        {" · "}
        {r.published ? <span className="text-good">Published{r.sent_at ? `, emailed ${fmtDay(r.sent_at)}` : ""}</span> : <span className="text-warn">Draft, the client can&apos;t see it yet</span>}
      </p>
      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_320px]">
        <form className="min-w-0">
          <input type="hidden" name="id" value={r.id} />
          <label htmlFor="summary" className="text-[12px] font-medium text-ink-2">
            The note your client reads
          </label>
          <textarea id="summary" name="summary" defaultValue={r.summary ?? ""} rows={22} className={`${field} font-[inherit] leading-relaxed`} />
          <div className="mt-3 flex flex-wrap gap-2">
            <button formAction={saveReport} className={`${btn} border border-ink/20 hover:border-ink`}>
              Save
            </button>
            {r.published ? (
              <button formAction={unpublishReport} className={`${btn} border border-ink/20 hover:border-ink`}>
                Unpublish
              </button>
            ) : (
              <button formAction={publishReport} className={`${btn} bg-ink text-white hover:bg-ink/85`}>
                Save and publish{r.sent_at ? "" : " (emails the client)"}
              </button>
            )}
          </div>
        </form>
        <aside>
          <h2 className="text-[13px] font-semibold">What the client sees beside it</h2>
          <div className="mt-2">
            <ReportNumbers n={numbers} compact />
          </div>
          <div className="mt-8">
            <DeleteForm action={deleteReport} fields={{ id: r.id, back: client ? `/admin/clients/${client.slug}?tab=reports` : "/admin" }} what="this report" />
          </div>
        </aside>
      </div>
    </div>
  );
}
