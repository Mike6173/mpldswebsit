import { notFound } from "next/navigation";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { requireAdmin } from "@/lib/app/auth";
import { getClientBySlug } from "@/lib/app/data";
import { listClientLogins } from "@/lib/app/data/clients";
import { removeClientLogin, resendWelcome } from "@/app/actions/clients";
import { AddLoginForm, ConfirmButton } from "@/components/app/admin/client-forms";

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

export default async function ClientWorkspace({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const viewer = await requireAdmin();
  const [{ slug }, { new: isNew }] = await Promise.all([params, searchParams]);
  const client = await getClientBySlug(viewer, slug);
  if (!client) notFound();
  const logins = await listClientLogins(viewer, client.id);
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

      <section aria-labelledby="logins-h" className="mt-10 max-w-3xl">
        <h2 id="logins-h" className="text-[15px] font-semibold">
          Client logins
        </h2>
        {isNew && (
          <p className="mt-1 text-[13px] text-good">Profile created. Add the email of whoever should see it.</p>
        )}
        <p className="mt-1 text-[13px] text-ink-3">
          People who can sign in and see this profile. New logins get a welcome email to set their password.
        </p>
        {logins.length > 0 && (
          <ul className="mt-3 border-t border-line">
            {logins.map((l) => (
              <li key={l.userId} className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-2.5">
                <span>
                  <span className="font-medium">{l.firstName || "No name"}</span>
                  <span className="ml-2 text-ink-2">{l.email}</span>
                  {!l.hasSignedIn && <span className="ml-2 text-warn">Hasn&apos;t signed in yet</span>}
                </span>
                <span className="flex gap-4">
                  {!l.hasSignedIn && (
                    <form action={resendWelcome}>
                      <input type="hidden" name="client_id" value={client.id} />
                      <input type="hidden" name="user_id" value={l.userId} />
                      <ConfirmButton label="Resend welcome email" question={`Send ${l.email} a new set-password email?`} />
                    </form>
                  )}
                  <form action={removeClientLogin}>
                    <input type="hidden" name="client_id" value={client.id} />
                    <input type="hidden" name="user_id" value={l.userId} />
                    <ConfirmButton
                      label="Remove access"
                      question={`Remove ${l.email} from ${client.name}? They won't see this profile anymore.`}
                      className="text-[13px] text-bad underline-offset-4 hover:underline"
                    />
                  </form>
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4">
          <AddLoginForm clientId={client.id} />
        </div>
      </section>
    </div>
  );
}
