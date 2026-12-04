import { notFound } from "next/navigation";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { requireAdmin } from "@/lib/app/auth";
import { getClientBySlug } from "@/lib/app/data";

const TABS = [
  "Overview",
  "Search Console",
  "Keywords",
  "Rankings",
  "Audit",
  "Content",
  "Competitors",
  "Backlinks",
  "Local/GBP",
  "Citations",
  "AI Visibility",
  "Leads",
  "Work Log",
  "Tickets",
  "Reports",
  "Billing",
  "Settings",
];

export default async function ClientWorkspace({ params }: { params: Promise<{ slug: string }> }) {
  const viewer = await requireAdmin();
  const { slug } = await params;
  const client = await getClientBySlug(viewer, slug);
  if (!client) notFound();
  return (
    <div>
      <AdminTopbar title={client.name} />
      <nav aria-label="Client workspace" className="mt-3 overflow-x-auto">
        <ul className="flex gap-1 whitespace-nowrap text-[13px]">
          {TABS.map((t, i) => (
            <li key={t} className={i === 0 ? "rounded-lg bg-black/5 px-2.5 py-1 font-medium" : "px-2.5 py-1 text-ink-3"}>
              {t}
            </li>
          ))}
        </ul>
      </nav>
      <dl className="mt-6 max-w-2xl border-t border-line">
        {[
          ["Industry", client.industry],
          ["Website", client.website_url],
          ["Service area", client.service_area.join(", ")],
          ["Search Console", client.gsc_property],
          ["Status", client.status],
        ].map(([k, v]) => (
          <div key={k} className="grid grid-cols-[160px_1fr] border-b border-line py-2.5">
            <dt className="text-ink-3">{k}</dt>
            <dd>{v ?? "not set"}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-ink-3">Workspace tabs are built in Phases 4 to 8.</p>
    </div>
  );
}
