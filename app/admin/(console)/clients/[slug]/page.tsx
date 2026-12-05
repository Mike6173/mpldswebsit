import { notFound } from "next/navigation";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { requireAdmin } from "@/lib/app/auth";
import { getClientBySlug } from "@/lib/app/data";
import { listClientLogins } from "@/lib/app/data/clients";
import { getSearchSummary } from "@/lib/app/data/search";
import { SearchSummaryBlock } from "@/components/app/search/summary";
import { EditClientForm } from "@/components/app/admin/client-forms";
import { removeClientLogin, resendWelcome } from "@/app/actions/clients";
import { AddLoginForm, ConfirmButton } from "@/components/app/admin/client-forms";
import Link from "next/link";
import { DeleteForm, Label, SubmitButton, field } from "@/components/app/admin/kit";
import { addWork, deleteWork } from "@/app/actions/admin";
import { list } from "@/lib/app/data/store";
import type { Site, WorkLog } from "@/lib/app/data/types";
import { fmtDay } from "@/lib/app/format";
import { siteOrigin } from "@/lib/app/password-link";

const CATEGORIES: [string, string][] = [
  ["content", "Content"],
  ["technical", "Technical"],
  ["gbp", "Google Business Profile"],
  ["citations", "Directory listings"],
  ["reviews", "Reviews"],
  ["links", "Links"],
  ["other", "Other"],
];

export const metadata = { title: "Client" };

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
  const f = [["client_id", "eq", client.id]] as [string, "eq", string][];
  const [logins, search, work, internal, sites, origin] = await Promise.all([
    listClientLogins(viewer, client.id),
    getSearchSummary(viewer, client.id),
    list<WorkLog>(viewer, "work_log", { filters: f, order: ["date", "desc"], limit: 40 }),
    list<{ work_log_id: string; description_internal: string }>(viewer, "work_log_private"),
    list<Site>(viewer, "sites", { filters: f }),
    siteOrigin(),
  ]);
  const site = sites[0];
  const endpoint = site?.lead_key ? `${origin}/api/leads/${site.lead_key}` : null;
  const q = `?client=${client.slug}`;
  return (
    <div>
      <AdminTopbar title={client.name} />
      <nav aria-label="Client tools" className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-ink-2">
        {[
          ["Leads", `/admin/leads${q}`],
          ["SEO", `/admin/seo${q}`],
          ["Local", `/admin/local${q}`],
          ["AI visibility", `/admin/ai-visibility${q}`],
          ["Reports", `/admin/reports${q}`],
        ].map(([label, href]) => (
          <Link key={href} href={href} className="underline-offset-4 hover:text-ink hover:underline">
            {label}
          </Link>
        ))}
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

      <section aria-labelledby="search-h" className="mt-10">
        <h2 id="search-h" className="text-[15px] font-semibold">
          Google search, last 28 days
        </h2>
        <div className="mt-2">
          {client.gsc_property ? (
            <SearchSummaryBlock s={search} compact />
          ) : (
            <p className="text-ink-3">No Search Console site linked. Link one in Settings.</p>
          )}
        </div>
      </section>

      <section aria-labelledby="work-h" className="mt-10">
        <h2 id="work-h" className="text-[15px] font-semibold">
          Work log
        </h2>
        <p className="mt-1 text-[13px] text-ink-3">Visible entries show on the client&apos;s Work tab and in their monthly report draft.</p>
        <form action={addWork} className="mt-3 grid max-w-4xl gap-2 border-y border-line py-3 sm:grid-cols-[130px_1fr_190px]">
          <input type="hidden" name="client_id" value={client.id} />
          <Label text="Date">
            <input type="date" name="date" className={field} />
          </Label>
          <Label text="What you did">
            <input name="title" required className={field} placeholder="Rewrote the service area page" />
          </Label>
          <Label text="Type">
            <select name="category" defaultValue="content" className={field}>
              {CATEGORIES.map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Label>
          <Label text="What it means for them (client sees this)" className="sm:col-span-2">
            <input name="description_client" className={field} />
          </Label>
          <Label text="Private note (only you)">
            <input name="internal" className={field} />
          </Label>
          <label className="flex items-center gap-1.5 text-[13px]">
            <input type="checkbox" name="visible" defaultChecked className="accent-ink" /> Show to client
          </label>
          <div className="sm:col-span-2">
            <SubmitButton>Log it</SubmitButton>
          </div>
        </form>
        {work.length > 0 && (
          <ul className="max-w-4xl">
            {work.map((w) => {
              const note = internal.find((i) => i.work_log_id === w.id)?.description_internal;
              return (
                <li key={w.id} className="grid grid-cols-[70px_1fr_auto] gap-3 border-b border-line py-2 text-[13px]">
                  <span className="tnum text-ink-3">{fmtDay(`${w.date}T12:00:00`)}</span>
                  <span>
                    <span className="font-medium">{w.title}</span>
                    {!w.visible_to_client && <span className="ml-2 text-ink-3">hidden from client</span>}
                    {w.description_client && <span className="block text-ink-2">{w.description_client}</span>}
                    {note && <span className="block text-ink-3">Private: {note}</span>}
                  </span>
                  <DeleteForm action={deleteWork} fields={{ id: w.id }} what="this entry" />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="form-h" className="mt-10 max-w-3xl">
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

      <section aria-labelledby="edit-h" className="mt-10 max-w-xl">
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
