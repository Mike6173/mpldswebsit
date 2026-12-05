import { io } from "next/cache";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { DeleteForm, Label, NoClients, SectionTitle, SubmitButton, field, td, th } from "@/components/app/admin/kit";
import { addRevenueMonth, deleteRevenue, saveBilling, setRevenuePaid } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import type { ClientPrivate, InvoiceRevenue } from "@/lib/app/data/types";
import { fmtMoney, monthLabel } from "@/lib/app/format";

export const metadata = { title: "Revenue" };

const MODELS: [string, string][] = [
  ["retainer", "Monthly retainer"],
  ["commission", "Commission on won jobs"],
  ["both", "Retainer plus commission"],
];

export default async function RevenuePage() {
  const viewer = await requireAdmin();
  const clients = await listClients(viewer);
  if (!clients.length)
    return (
      <div>
        <AdminTopbar title="Revenue" />
        <NoClients />
      </div>
    );
  const [billing, ledger] = await Promise.all([
    list<ClientPrivate>(viewer, "clients_private"),
    list<InvoiceRevenue>(viewer, "invoices_revenue", { order: ["month", "desc"] }),
  ]);
  await io();
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const name = (id: string) => clients.find((c) => c.id === id)?.name ?? "";
  const active = clients.filter((c) => c.status === "active");
  const mrr = billing.filter((b) => active.some((c) => c.id === b.client_id) && b.billing_model !== "commission").reduce((t, b) => t + Number(b.retainer_amount), 0);
  const total = (r: InvoiceRevenue) => Number(r.retainer) + Number(r.commission);
  const unpaid = ledger.filter((r) => !r.paid);
  const yearAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1).toISOString().slice(0, 10);
  const last12 = ledger.filter((r) => r.month >= yearAgo);
  const byMonth = new Map<string, number>();
  for (const r of last12) byMonth.set(r.month.slice(0, 7), (byMonth.get(r.month.slice(0, 7)) ?? 0) + total(r));
  const months = [...byMonth].sort((a, b) => a[0].localeCompare(b[0]));
  const peak = Math.max(1, ...months.map(([, v]) => v));

  return (
    <div>
      <AdminTopbar title="Revenue" />
      <dl className="mt-4 grid grid-cols-2 border-t border-line sm:grid-cols-4">
        {(
          [
            ["Monthly retainers", fmtMoney(mrr)],
            ["Billed, last 12 months", fmtMoney(last12.reduce((t, r) => t + total(r), 0))],
            ["Commission, last 12 months", fmtMoney(last12.reduce((t, r) => t + Number(r.commission), 0))],
            ["Unpaid", fmtMoney(unpaid.reduce((t, r) => t + total(r), 0))],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="border-b border-line py-3 pr-4">
            <dt className="text-[12px] text-ink-3">{k}</dt>
            <dd className="tnum mt-1 text-[22px] font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      {months.length > 1 && (
        <div className="mt-6 flex h-32 items-end gap-1.5" aria-label="Billed per month">
          {months.map(([m, v]) => (
            <div key={m} className="flex flex-1 flex-col items-center gap-1">
              <div className="w-full bg-ink/80" style={{ height: `${Math.max(2, (v / peak) * 100)}px` }} title={`${monthLabel(m)}: ${fmtMoney(v)}`} />
              <span className="text-[10px] text-ink-3">{new Date(`${m}-15`).toLocaleString("en-US", { month: "short" })}</span>
            </div>
          ))}
        </div>
      )}

      <SectionTitle note="Retainer comes from billing settings, commission from leads marked won that month">Bill a month</SectionTitle>
      <form action={addRevenueMonth} className="grid max-w-2xl gap-2 py-3 sm:grid-cols-[1fr_160px_auto] sm:items-end">
        <Label text="Client">
          <select name="client_id" required className={field}>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Label>
        <Label text="Month">
          <input type="month" name="month" required defaultValue={thisMonth} className={field} />
        </Label>
        <SubmitButton>Add to ledger</SubmitButton>
      </form>

      {ledger.length > 0 && (
        <table className="w-full text-left text-[13px]">
          <thead className="text-ink-3">
            <tr className="border-b border-line">
              {["Month", "Client", "Retainer", "Commission", "Total", "", ""].map((h, i) => (
                <th key={i} className={`${th} ${i >= 2 && i <= 4 ? "text-right" : ""}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ledger.map((r) => (
              <tr key={r.id} className="tnum border-b border-line">
                <td className={td}>{monthLabel(r.month)}</td>
                <td className={td}>{name(r.client_id)}</td>
                <td className={`${td} text-right`}>{fmtMoney(Number(r.retainer))}</td>
                <td className={`${td} text-right`}>{fmtMoney(Number(r.commission))}</td>
                <td className={`${td} text-right font-medium`}>{fmtMoney(total(r))}</td>
                <td className={td}>
                  <form action={setRevenuePaid}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="paid" value={r.paid ? "false" : "true"} />
                    <button type="submit" className={r.paid ? "text-good" : "text-warn"}>
                      {r.paid ? "Paid" : "Mark paid"}
                    </button>
                  </form>
                </td>
                <td className="py-2 text-right">
                  <DeleteForm action={deleteRevenue} fields={{ id: r.id }} what="this ledger row" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <SectionTitle note="Only you can see these">Billing settings</SectionTitle>
      <ul>
        {clients.map((c) => {
          const b = billing.find((x) => x.client_id === c.id);
          return (
            <li key={c.id} className="border-b border-line py-3">
              <form action={saveBilling} className="grid gap-2 sm:grid-cols-[1.2fr_1.3fr_120px_100px_1.5fr_auto] sm:items-end">
                <input type="hidden" name="client_id" value={c.id} />
                <p className="pb-1.5 font-medium">{c.name}</p>
                <Label text="Model">
                  <select name="billing_model" defaultValue={b?.billing_model ?? "retainer"} className={field}>
                    {MODELS.map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </Label>
                <Label text="Retainer $">
                  <input name="retainer_amount" inputMode="decimal" defaultValue={b ? String(Number(b.retainer_amount)) : ""} className={field} />
                </Label>
                <Label text="Commission %">
                  <input name="commission_pct" inputMode="decimal" defaultValue={b ? String(Math.round(Number(b.commission_rate) * 1000) / 10) : ""} className={field} />
                </Label>
                <Label text="Private notes">
                  <input name="notes_internal" defaultValue={b?.notes_internal ?? ""} className={field} />
                </Label>
                <SubmitButton variant="ghost">Save</SubmitButton>
              </form>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
