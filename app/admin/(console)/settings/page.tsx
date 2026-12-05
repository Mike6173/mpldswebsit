import { AdminTopbar } from "@/components/app/admin/topbar";
import { SitesTable, SyncButton, type SiteRow } from "@/components/app/admin/google-forms";
import { buttonStyles } from "@/components/app/ui/button";
import { disconnectGoogle } from "@/app/actions/google";
import { requireAdmin } from "@/lib/app/auth";
import { isDemoMode } from "@/lib/app/env";
import { listClients } from "@/lib/app/data";
import { googleConfigured, gsc, GSC_SECRET, siteLabel } from "@/lib/app/providers/gsc";
import { getSecret } from "@/lib/app/secrets";
import { lastSync } from "@/lib/app/jobs/gsc-sync";
import { fmtWhen } from "@/lib/app/format";

export const metadata = { title: "Settings" };

const NOTICE: Record<string, [string, string]> = {
  connected: ["text-good", "Connected. Your Search Console sites are listed below."],
  cancelled: ["text-warn", "Google sign-in was cancelled. Nothing changed."],
  failed: ["text-bad", "Google sign-in didn't work. Try again."],
  "no-refresh": ["text-bad", "Google didn't give a lasting sign-in. Remove the app at myaccount.google.com/permissions, then connect again."],
  "missing-keys": ["text-bad", "The Google keys aren't set up yet. See the steps below."],
};

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ google?: string }> }) {
  const viewer = await requireAdmin();
  const { google } = await searchParams;
  const demo = isDemoMode();
  const configured = demo || googleConfigured();
  const connected = demo || (configured && Boolean(await getSecret(GSC_SECRET)));
  const clients = await listClients(viewer);

  let sites: SiteRow[] = [];
  let siteError: string | null = null;
  if (connected) {
    try {
      sites = (await gsc().listSites()).map((s) => ({
        siteUrl: s.siteUrl,
        label: siteLabel(s.siteUrl),
        permission: s.permission,
        linkedClientId: clients.find((c) => c.gsc_property === s.siteUrl)?.id ?? null,
      }));
    } catch (e) {
      siteError = e instanceof Error ? e.message : "Couldn't load your Search Console sites.";
    }
  }
  const sync = connected && !demo ? await lastSync() : null;
  const notice = google ? NOTICE[google] : null;

  return (
    <div className="max-w-4xl">
      <AdminTopbar title="Settings" />

      <section aria-labelledby="gsc-h" className="mt-6">
        <h2 id="gsc-h" className="text-[16px] font-semibold">
          Google Search Console
        </h2>
        {notice && <p className={`mt-2 text-[13px] ${notice[0]}`}>{notice[1]}</p>}

        {!configured && (
          <div className="mt-3 max-w-2xl text-ink-2">
            <p>One-time setup in Google Cloud (free, about 10 minutes). Then you connect with one click here.</p>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5">
              <li>Go to console.cloud.google.com and create a project called MPLDS Portal.</li>
              <li>APIs and Services, Library: turn on <span className="font-medium">Google Search Console API</span>.</li>
              <li>OAuth consent screen: External, app name MPL Digital Services, your email. Add the scope webmasters.readonly. Then press Publish app (so the sign-in doesn&apos;t expire after 7 days).</li>
              <li>
                Credentials, Create credentials, OAuth client ID, Web application. Authorized redirect URI:{" "}
                <span className="font-mono text-[12px]">https://mpldigitalservices.com/api/google/callback</span>
              </li>
              <li>Copy the Client ID and Client secret into Vercel as GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET (or send them to me to add).</li>
            </ol>
          </div>
        )}

        {configured && !connected && (
          <div className="mt-3">
            <p className="text-ink-2">Sign in with the Google account that has your clients in Search Console. Access is read-only.</p>
            <a href="/api/google/connect" className={buttonStyles({ size: "sm", className: "mt-3" })}>
              Connect Google Search Console
            </a>
          </div>
        )}

        {connected && (
          <div className="mt-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13px] text-ink-3">
                {demo
                  ? "Demo mode: sample sites."
                  : sync
                    ? `Last sync ${fmtWhen(sync.at)}: ${sync.status === "ok" ? "" : "problem, "}${sync.detail ?? ""}. Runs every morning on its own.`
                    : "Not synced yet. Runs every morning on its own, or press Sync now."}
              </p>
              <div className="flex items-center gap-3">
                <SyncButton />
                {!demo && (
                  <form action={disconnectGoogle}>
                    <button type="submit" className="text-[13px] text-ink-3 hover:text-bad">
                      Disconnect
                    </button>
                  </form>
                )}
              </div>
            </div>
            {siteError ? (
              <p className="mt-3 text-bad">{siteError}</p>
            ) : sites.length === 0 ? (
              <p className="mt-3 text-ink-2">This Google account has no Search Console sites.</p>
            ) : (
              <div className="mt-3">
                <SitesTable sites={sites} clients={clients.map((c) => ({ id: c.id, name: c.name, gsc_property: c.gsc_property }))} />
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
