import Link from "next/link";
import { io } from "next/cache";
import { CLIENT_STATUS, PageHeader, Panel, StatusLabel, crmButton, crmTable } from "@/components/app/admin/crm";
import { NoClients } from "@/components/app/admin/kit";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import { listTickets } from "@/lib/app/data/tickets";
import type { Lead } from "@/lib/app/data/types";

export const metadata = { title: "Clients" };

/** Every client in one table. Click a name to open their record. */
export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const viewer = await requireAdmin();
  const sp = await searchParams;
  const status = sp.status && sp.status in CLIENT_STATUS ? sp.status : undefined;
  await io();
  const since = new Date(new Date().getTime() - 30 * 86400000).toISOString();
  const [all, tickets, leads] = await Promise.all([
    listClients(viewer),
    listTickets(viewer),
    list<Lead>(viewer, "leads", { filters: [["occurred_at", "gte", since]], select: "id, client_id" }),
  ]);
  const clients = status ? all.filter((c) => c.status === status) : all;
  const views: [string, string][] = [
    ["", `All ${all.length}`],
    ["active", `Active ${all.filter((c) => c.status === "active").length}`],
    ["prospect", `Prospects ${all.filter((c) => c.status === "prospect").length}`],
    ["paused", `Paused ${all.filter((c) => c.status === "paused").length}`],
  ];

  return (
    <div>
      <PageHeader
        title="Clients"
        actions={
          <Link href="/admin/clients/new" className={crmButton.primary}>
            New client
          </Link>
        }
      />
      <nav aria-label="Filter" className="mb-3 flex gap-1 text-[13px]">
        {views.map(([k, label]) => (
          <Link
            key={k}
            href={k ? `/admin/clients?status=${k}` : "/admin/clients"}
            aria-current={(status ?? "") === k ? "page" : undefined}
            className={(status ?? "") === k ? "rounded-md bg-surface px-3 py-1.5 font-medium shadow-[0_0_0_1px_var(--color-crm-line)]" : "rounded-md px-3 py-1.5 text-ink-2 hover:bg-surface"}
          >
            {label}
          </Link>
        ))}
      </nav>
      <Panel bodyClassName="p-0 overflow-x-auto">
        {all.length === 0 ? (
          <div className="px-4 py-6">
            <NoClients />
          </div>
        ) : (
          <table className={`${crmTable.table} min-w-[760px]`}>
            <thead className={crmTable.thead}>
              <tr>
                <th className={crmTable.th}>Name</th>
                <th className={crmTable.th}>Status</th>
                <th className={crmTable.th}>Website</th>
                <th className={crmTable.th}>Search Console</th>
                <th className={`${crmTable.th} text-right`}>Leads, 30 days</th>
                <th className={`${crmTable.th} text-right`}>Open requests</th>
              </tr>
            </thead>
            <tbody>
              {clients.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-ink-3">
                    No {CLIENT_STATUS[status ?? ""]?.[1].toLowerCase() ?? ""} clients.{" "}
                    <Link href="/admin/clients" className="text-st-new hover:underline">
                      Show all
                    </Link>
                  </td>
                </tr>
              )}
              {clients.map((c) => {
                const [tone, label] = CLIENT_STATUS[c.status] ?? ["idle", c.status];
                const open = tickets.filter((t) => t.client_id === c.id && t.status !== "done").length;
                return (
                  <tr key={c.id} className={crmTable.tr}>
                    <td className={crmTable.td}>
                      <Link href={`/admin/clients/${c.slug}`} className="font-medium text-st-new hover:underline">
                        {c.name}
                      </Link>
                      {c.industry && <span className="block text-[12px] text-ink-3">{c.industry}</span>}
                    </td>
                    <td className={crmTable.td}>
                      <StatusLabel tone={tone}>{label}</StatusLabel>
                    </td>
                    <td className={`${crmTable.td} text-ink-2`}>{c.website_url?.replace(/^https?:\/\//, "") ?? ""}</td>
                    <td className={`${crmTable.td} ${c.gsc_property ? "text-ink-2" : "text-ink-3"}`}>{c.gsc_property ? "Linked" : "Not linked"}</td>
                    <td className={`${crmTable.td} tnum text-right`}>{leads.filter((l) => l.client_id === c.id).length}</td>
                    <td className={`${crmTable.td} tnum text-right`}>{open || ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Panel>
    </div>
  );
}
