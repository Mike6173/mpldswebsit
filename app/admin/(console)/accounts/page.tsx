import Link from "next/link";
import { io } from "next/cache";
import { PageHeader, Panel } from "@/components/app/admin/crm";
import { AddClientForm, AddSiteForm, ApproveForm } from "@/components/app/admin/accounts";
import { ConfirmButton } from "@/components/app/admin/client-forms";
import { deleteSignup, removeSiteFromAccount } from "@/app/actions/clients";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { isWaiting, listAccounts } from "@/lib/app/data/clients";
import { list } from "@/lib/app/data/store";
import { fmtDay } from "@/lib/app/format";

export const metadata = { title: "All clients" };

/** Every person who can sign in, what they see, and sign-ups waiting for approval */
export default async function AccountsPage() {
  const viewer = await requireAdmin();
  await io();
  const [accounts, clients, sites] = await Promise.all([
    listAccounts(viewer),
    listClients(viewer),
    list<{ client_id: string; domain: string }>(viewer, "sites", { select: "client_id, domain" }),
  ]);
  const picks = clients
    .map((c) => ({ id: c.id, name: c.name, domain: sites.find((s) => s.client_id === c.id)?.domain ?? null }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const waiting = accounts.filter(isWaiting);
  const active = accounts.filter((a) => a.sites.length > 0);
  const neverConfirmed = accounts.length - waiting.length - active.length;

  return (
    <div className="grid gap-5">
      <PageHeader title="All clients" sub="Everyone who can sign in to the portal, and the websites each one sees." />

      <Panel title="Waiting for approval" note={waiting.length || undefined} bodyClassName="p-0">
        {waiting.length === 0 ? (
          <p className="px-4 py-5 text-ink-2">Nobody is waiting. New sign-ups show up here after they confirm their email.</p>
        ) : (
          <ul>
            {waiting.map((a) => (
              <li key={a.userId} className="grid gap-3 border-t border-crm-line px-4 py-4 first:border-t-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium break-all">{a.email}</p>
                    <p className="text-[13px] text-ink-3">
                      Signed up {fmtDay(a.createdAt)}
                      {a.asked.length > 0 && <>. Asked for {a.asked.map((x) => x.domain).join(", ")}</>}
                    </p>
                  </div>
                  <form action={deleteSignup}>
                    <input type="hidden" name="user_id" value={a.userId} />
                    <ConfirmButton label="Remove" question={`Delete the sign-up for ${a.email}? They can sign up again later.`} className="text-[12px] text-ink-3 hover:text-bad" />
                  </form>
                </div>
                <ApproveForm userId={a.userId} clients={picks} asked={a.asked[0]?.domain} name={a.name} />
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Clients" note={active.length || undefined} bodyClassName="p-0">
        {active.length === 0 ? (
          <p className="px-4 py-5 text-ink-2">No client logins yet. Approve a sign-up above or add someone below.</p>
        ) : (
          <ul>
            {active.map((a) => (
              <li key={a.userId} className="grid gap-3 border-t border-crm-line px-4 py-4 first:border-t-0 md:grid-cols-[minmax(0,16rem)_1fr]">
                <div className="min-w-0">
                  <p className="font-medium">{a.name || a.email}</p>
                  {a.name && <p className="text-[13px] break-all text-ink-2">{a.email}</p>}
                  <p className="text-[12px] text-ink-3">{a.lastSignIn ? `Last signed in ${fmtDay(a.lastSignIn)}` : "Hasn't signed in yet"}</p>
                </div>
                <div className="grid min-w-0 gap-2">
                  <ul className="divide-y divide-crm-line rounded-xl border border-crm-line">
                    {a.sites.map((s) => (
                      <li key={s.clientId} className="flex items-center justify-between gap-3 px-3 py-2">
                        <div className="min-w-0">
                          <Link href={`/admin/clients/${s.slug}`} className="font-medium text-st-new hover:underline">
                            {s.name}
                          </Link>
                          {s.domain && s.domain !== s.name && <span className="ml-2 text-[13px] text-ink-3">{s.domain}</span>}
                        </div>
                        <form action={removeSiteFromAccount}>
                          <input type="hidden" name="user_id" value={a.userId} />
                          <input type="hidden" name="client_id" value={s.clientId} />
                          <ConfirmButton
                            label="Remove"
                            question={`Stop ${a.name || a.email} from seeing ${s.name}? The website and its data stay. You can add it back anytime.`}
                            className="text-[12px] text-ink-3 hover:text-bad"
                          />
                        </form>
                      </li>
                    ))}
                  </ul>
                  <AddSiteForm userId={a.userId} clients={picks.filter((p) => !a.sites.some((s) => s.clientId === p.id))} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Add a client">
        <AddClientForm clients={picks} />
      </Panel>

      {neverConfirmed > 0 && (
        <p className="text-[12px] text-ink-3">
          {neverConfirmed} {neverConfirmed === 1 ? "person" : "people"} asked for a code but never entered it, so they&apos;re hidden.
        </p>
      )}
    </div>
  );
}
