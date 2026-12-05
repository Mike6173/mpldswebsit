import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { requireAdmin } from "@/lib/app/auth";
import { getClientBySlug } from "@/lib/app/data";
import { CLIENT_TABS, clientHref, type ClientTab, type TabProps } from "@/components/app/admin/client/shared";
import { OverviewTab } from "@/components/app/admin/client/overview";
import { LeadsTab } from "@/components/app/admin/client/leads";
import { SearchTab } from "@/components/app/admin/client/search";
import { LocalTab } from "@/components/app/admin/client/local";
import { ReportsTab } from "@/components/app/admin/client/reports";
import { BillingTab } from "@/components/app/admin/client/billing";
import { SettingsTab } from "@/components/app/admin/client/settings";
import { cn } from "@/lib/utils";

export const metadata = { title: "Client" };

const TABS: Record<ClientTab, (p: TabProps) => Promise<React.ReactNode>> = {
  overview: OverviewTab,
  leads: LeadsTab,
  search: SearchTab,
  local: LocalTab,
  reports: ReportsTab,
  billing: BillingTab,
  settings: SettingsTab,
};

/** Everything for one client lives on this screen, split into tabs */
export default async function ClientScreen({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const viewer = await requireAdmin();
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const client = await getClientBySlug(viewer, slug);
  if (!client) notFound();
  const tab: ClientTab = sp.new ? "settings" : ((CLIENT_TABS.find(([k]) => k === sp.tab)?.[0] ?? "overview") as ClientTab);
  const Tab = TABS[tab];
  const site = client.website_url?.replace(/^https?:\/\//, "").replace(/\/$/, "");

  return (
    <div>
      <AdminTopbar title={client.name} />
      <p className="mt-2 flex flex-wrap gap-x-4 text-[13px] text-ink-3">
        {client.industry && <span>{client.industry}</span>}
        {client.service_area.length > 0 && <span>{client.service_area.join(", ")}</span>}
        {site && (
          <a href={client.website_url!} target="_blank" rel="noreferrer" className="hover:text-ink">
            {site}
          </a>
        )}
        {client.status !== "active" && <span className="capitalize text-warn">{client.status}</span>}
      </p>
      <nav aria-label="Client sections" className="mt-4 flex gap-5 overflow-x-auto border-b border-line text-[14px]">
        {CLIENT_TABS.map(([k, label]) => (
          <Link
            key={k}
            href={clientHref(client.slug, k)}
            aria-current={k === tab ? "page" : undefined}
            className={cn("-mb-px whitespace-nowrap border-b-2 pb-2", k === tab ? "border-ink font-medium text-ink" : "border-transparent text-ink-3 hover:text-ink")}
          >
            {label}
          </Link>
        ))}
      </nav>
      <Tab viewer={viewer} client={client} sp={sp} />
    </div>
  );
}
