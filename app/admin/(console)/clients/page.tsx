import Link from "next/link";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { buttonStyles } from "@/components/app/ui/button";

export const metadata = { title: "Clients" };

export default async function ClientsPage() {
  const viewer = await requireAdmin();
  const clients = await listClients(viewer);
  return (
    <div>
      <AdminTopbar title="Clients">
        <Link href="/admin/clients/new" className={buttonStyles({ size: "sm" })}>
          New client profile
        </Link>
      </AdminTopbar>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-[13px]">
          <thead className="text-ink-3">
            <tr className="border-b border-line">
              <th className="py-2 pr-4 font-medium">Name</th>
              <th className="py-2 pr-4 font-medium">Industry</th>
              <th className="py-2 pr-4 font-medium">Website</th>
              <th className="py-2 pr-4 font-medium">Search Console</th>
              <th className="py-2 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.id} className="border-b border-line">
                <td className="py-2 pr-4">
                  <Link href={`/admin/clients/${c.slug}`} className="font-medium hover:text-accent">
                    {c.name}
                  </Link>
                </td>
                <td className="py-2 pr-4 text-ink-2">{c.industry}</td>
                <td className="py-2 pr-4 text-ink-2">{c.website_url?.replace("https://", "")}</td>
                <td className="py-2 pr-4 font-mono text-[12px] text-ink-3">{c.gsc_property ?? "not set"}</td>
                <td className="py-2 capitalize text-ink-2">{c.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
