import type { Client, Viewer } from "@/lib/app/data/types";

export type TabProps = { viewer: Viewer; client: Client; sp: Record<string, string | undefined> };

export const CLIENT_TABS = [
  ["overview", "Overview"],
  ["leads", "Leads"],
  ["search", "Search"],
  ["local", "Local"],
  ["reports", "Reports"],
  ["billing", "Billing"],
  ["settings", "Settings"],
] as const;

export type ClientTab = (typeof CLIENT_TABS)[number][0];

/** Link to one client's screen, on a tab, with extra query values */
export function clientHref(slug: string, tab: ClientTab = "overview", extra: Record<string, string | number> = {}) {
  const q = new URLSearchParams(Object.entries(extra).map(([k, v]) => [k, String(v)]));
  if (tab !== "overview") q.set("tab", tab);
  const s = q.toString();
  return `/admin/clients/${slug}${s ? `?${s}` : ""}`;
}

export const fieldFilter = (clientId: string) => [["client_id", "eq", clientId]] as [string, "eq", string][];
