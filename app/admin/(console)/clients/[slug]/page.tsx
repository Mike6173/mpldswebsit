import Link from "next/link";
import { notFound } from "next/navigation";
import { CLIENT_STATUS, PageHeader, Panel, StatusLabel } from "@/components/app/admin/crm";
import { ClientSide } from "@/components/app/admin/client/side";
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

  const [tone, statusLabel] = CLIENT_STATUS[client.status] ?? ["idle", client.status];
  const about: [string, React.ReactNode][] = [
    ["Website", site ? (
      <a href={client.website_url!} target="_blank" rel="noreferrer" className="break-all text-st-new hover:underline">
        {site}
      </a>
    ) : null],
    ["Industry", client.industry],
    ["Service area", client.service_area.join(", ") || null],
    ["Search Console", client.gsc_property ? "Linked" : null],
  ];

  return (
    <div>
      <p className="mb-2 text-[13px]">
        <Link href="/admin/clients" className="text-st-new hover:underline">
          Clients
        </Link>
      </p>
      <PageHeader title={client.name} sub={<StatusLabel tone={tone}>{statusLabel}</StatusLabel>} />
      <div className="grid gap-5 xl:grid-cols-[250px_minmax(0,1fr)_300px]">
        <Panel
          title="About"
          actions={
            <Link href={clientHref(client.slug, "settings")} className="text-st-new hover:underline">
              Edit
            </Link>
          }
          className="h-fit"
        >
          <dl className="grid gap-3">
            {about.map(([k, v]) => (
              <div key={k}>
                <dt className="text-[12px] text-ink-3">{k}</dt>
                <dd className="mt-0.5">{v ?? <span className="text-ink-3">Not set</span>}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <div className="min-w-0 rounded-2xl border border-crm-line bg-surface">
          <nav aria-label="Client sections" className="flex gap-1 overflow-x-auto border-b border-crm-line px-2 text-[13px]">
            {CLIENT_TABS.map(([k, label]) => (
              <Link
                key={k}
                href={clientHref(client.slug, k)}
                aria-current={k === tab ? "page" : undefined}
                className={cn("-mb-px whitespace-nowrap border-b-2 px-3 py-3", k === tab ? "border-st-new font-medium text-ink" : "border-transparent text-ink-3 hover:text-ink")}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="overflow-x-auto px-4 pb-5 pt-2">
            <Tab viewer={viewer} client={client} sp={sp} />
          </div>
        </div>

        <ClientSide viewer={viewer} client={client} />
      </div>
    </div>
  );
}
