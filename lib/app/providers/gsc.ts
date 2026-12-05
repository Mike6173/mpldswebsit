import "server-only";
import { isDemoMode } from "@/lib/app/env";
import { getSecret } from "@/lib/app/secrets";

// Google Search Console. Mike signs in with Google once (Admin, Settings); we keep the
// refresh token and read every property his account can see. Read-only scope.
// Demo mode uses a mock with the sample sites so the screens work with zero keys.

export const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
export const GSC_SECRET = "google_gsc_refresh_token";

export interface GscSite {
  siteUrl: string;
  permission: string;
}
export interface GscRow {
  keys: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GscProvider {
  listSites(): Promise<GscSite[]>;
  query(siteUrl: string, body: { startDate: string; endDate: string; dimensions: string[]; rowLimit?: number }): Promise<GscRow[]>;
}

export function googleConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

/** "sc-domain:bayshore.com" or "https://www.bayshore.com/" -> "bayshore.com" */
export function siteLabel(siteUrl: string) {
  return siteUrl
    .replace(/^sc-domain:/, "")
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/$/, "");
}

let cachedToken: { value: string; until: number } | null = null;

async function accessToken(): Promise<string> {
  if (cachedToken && cachedToken.until > Date.now()) return cachedToken.value;
  const refresh = await getSecret(GSC_SECRET);
  if (!refresh) throw new Error("Search Console isn't connected");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      refresh_token: refresh,
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) throw new Error(`Google refused the saved sign-in (${res.status}). Reconnect in Settings.`);
  const data = (await res.json()) as { access_token: string; expires_in: number };
  cachedToken = { value: data.access_token, until: Date.now() + (data.expires_in - 120) * 1000 };
  return data.access_token;
}

const google: GscProvider = {
  async listSites() {
    const res = await fetch("https://www.googleapis.com/webmasters/v3/sites", { headers: { Authorization: `Bearer ${await accessToken()}` } });
    if (!res.ok) throw new Error(`Search Console sites failed (${res.status})`);
    const data = (await res.json()) as { siteEntry?: { siteUrl: string; permissionLevel: string }[] };
    return (data.siteEntry ?? [])
      .filter((s) => s.permissionLevel !== "siteUnverifiedUser")
      .map((s) => ({ siteUrl: s.siteUrl, permission: s.permissionLevel }))
      .sort((a, b) => siteLabel(a.siteUrl).localeCompare(siteLabel(b.siteUrl)));
  },
  async query(siteUrl, body) {
    const res = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`, {
      method: "POST",
      headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json" },
      body: JSON.stringify({ rowLimit: 25000, dataState: "final", ...body }),
    });
    if (!res.ok) throw new Error(`Search Console query failed for ${siteUrl} (${res.status}): ${(await res.text()).slice(0, 200)}`);
    return ((await res.json()) as { rows?: GscRow[] }).rows ?? [];
  },
};

const mock: GscProvider = {
  async listSites() {
    return ["sc-domain:bayshore-restoration.example.com", "sc-domain:tworivers-windows.example.com", "https://www.sample-roofing.example.com/"].map(
      (siteUrl) => ({ siteUrl, permission: "siteOwner" }),
    );
  },
  async query() {
    return [];
  },
};

export function gsc(): GscProvider {
  return isDemoMode() ? mock : google;
}
