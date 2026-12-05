import Link from "next/link";
import { AddLoginForm, ConfirmButton, EditClientForm } from "@/components/app/admin/client-forms";
import { removeClientLogin, resendWelcome } from "@/app/actions/clients";
import { listClientLogins } from "@/lib/app/data/clients";
import { list } from "@/lib/app/data/store";
import type { Site } from "@/lib/app/data/types";
import { siteOrigin } from "@/lib/app/password-link";
import { fieldFilter, type TabProps } from "./shared";

export async function SettingsTab({ viewer, client, sp }: TabProps) {
  const isNew = sp.new;
  const [logins, sites, origin] = await Promise.all([listClientLogins(viewer, client.id), list<Site>(viewer, "sites", { filters: fieldFilter(client.id) }), siteOrigin()]);
  const site = sites[0];
  const endpoint = site?.lead_key ? `${origin}/api/leads/${site.lead_key}` : null;

  return (
    <div>
      <dl className="mt-2 max-w-2xl border-t border-line">
        <div className="grid grid-cols-[160px_1fr] border-b border-line py-2.5">
          <dt className="text-ink-3">Search Console</dt>
          <dd>
            {client.gsc_property ?? "not linked"}{" "}
            <Link href="/admin/settings" className="ml-2 text-[12px] text-ink-3 underline-offset-4 hover:text-ink hover:underline">
              change
            </Link>
          </dd>
        </div>
      </dl>

      <section aria-labelledby="form-h" className="mt-8 max-w-3xl">
        <h2 id="form-h" className="text-[15px] font-semibold">
          Website lead form
        </h2>
        {endpoint ? (
          <>
            <p className="mt-1 text-[13px] text-ink-2">
              Point the contact form on {site?.domain} here and every submission lands in Leads, with where it came from, and you get an email.
            </p>
            <pre className="mt-3 overflow-x-auto rounded-lg border border-line bg-surface p-3 font-mono text-[12px] leading-relaxed">{`<form action="${endpoint}" method="post">
  <input name="name" required>
  <input name="phone" type="tel">
  <input name="email" type="email">
  <textarea name="message"></textarea>
  <!-- spam trap, keep it hidden -->
  <input name="website" tabindex="-1" autocomplete="off" style="display:none">
  <input type="hidden" name="redirect" value="https://${site?.domain}/thank-you">
  <button>Send</button>
</form>`}</pre>
            <p className="mt-2 text-[12px] text-ink-3">
              Also accepts JSON from fetch(). Optional fields: page, utm_source, utm_medium, utm_campaign, gclid, first_referrer.
            </p>
          </>
        ) : (
          <p className="mt-1 text-[13px] text-ink-3">Add the website URL in Profile details below to get a form address.</p>
        )}
      </section>

      <section aria-labelledby="logins-h" className="mt-8 max-w-3xl">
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

      <section aria-labelledby="edit-h" className="mt-8 max-w-xl">
        <h2 id="edit-h" className="text-[15px] font-semibold">
          Profile details
        </h2>
        <div className="mt-3">
          <EditClientForm client={{ id: client.id, name: client.name, website: client.website_url ?? "", industry: client.industry ?? "", status: client.status, area: client.service_area.join(", ") }} />
        </div>
      </section>
    </div>
  );
}
