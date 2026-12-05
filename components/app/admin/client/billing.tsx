import { io } from "next/cache";
import { DeleteForm, Label, SectionTitle, SubmitButton, field, td, th } from "@/components/app/admin/kit";
import { addRevenueMonth, deleteRevenue, saveBilling, setRevenuePaid } from "@/app/actions/admin";
import { list } from "@/lib/app/data/store";
import type { ClientPrivate, InvoiceRevenue } from "@/lib/app/data/types";
import { fmtMoney, monthLabel } from "@/lib/app/format";
import { fieldFilter, type TabProps } from "./shared";

const MODELS: [string, string][] = [
  ["retainer", "Monthly retainer"],
  ["commission", "Commission on won jobs"],
  ["both", "Retainer plus commission"],
];

export async function BillingTab({ viewer, client }: TabProps) {
  const f = fieldFilter(client.id);
  const [[b], ledger] = await Promise.all([
    list<ClientPrivate>(viewer, "clients_private", { filters: f }),
    list<InvoiceRevenue>(viewer, "invoices_revenue", { filters: f, order: ["month", "desc"] }),
  ]);
  await io();
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const total = (r: InvoiceRevenue) => Number(r.retainer) + Number(r.commission);
  const yearAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1).toISOString().slice(0, 10);
  const last12 = ledger.filter((r) => r.month >= yearAgo);
  const unpaid = ledger.filter((r) => !r.paid);

  return (
    <div>
      <dl className="mt-2 grid grid-cols-3 border-b border-line">
        {(
          [
            ["Monthly retainer", b && b.billing_model !== "commission" ? fmtMoney(Number(b.retainer_amount)) : "None"],
            ["Billed, last 12 months", fmtMoney(last12.reduce((t, r) => t + total(r), 0))],
            ["Unpaid", fmtMoney(unpaid.reduce((t, r) => t + total(r), 0))],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="py-3 pr-4">
            <dt className="text-[12px] text-ink-3">{k}</dt>
            <dd className="tnum mt-1 text-[22px] font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      <SectionTitle note="Only you can see these">How you bill them</SectionTitle>
      <form action={saveBilling} className="grid max-w-4xl gap-2 py-3 sm:grid-cols-[1.3fr_120px_110px_1.5fr_auto] sm:items-end">
        <input type="hidden" name="client_id" value={client.id} />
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

      <SectionTitle note="Retainer from the settings above, commission from leads marked won that month">Ledger</SectionTitle>
      <form action={addRevenueMonth} className="grid max-w-md gap-2 py-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <input type="hidden" name="client_id" value={client.id} />
        <Label text="Month">
          <input type="month" name="month" required defaultValue={thisMonth} className={field} />
        </Label>
        <SubmitButton>Bill this month</SubmitButton>
      </form>
      {ledger.length > 0 && (
        <table className="w-full max-w-3xl text-left text-[13px]">
          <thead className="text-ink-3">
            <tr className="border-b border-line">
              {["Month", "Retainer", "Commission", "Total", "", ""].map((h, i) => (
                <th key={i} className={`${th} ${i >= 1 && i <= 3 ? "text-right" : ""}`}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ledger.map((r) => (
              <tr key={r.id} className="tnum border-b border-line">
                <td className={td}>{monthLabel(r.month)}</td>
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
    </div>
  );
}
