import Link from "next/link";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { ClientFilter, ClientSelect, DeleteForm, LEAD_STATUSES, Label, NoClients, SOURCES, SubmitButton, field, pickClient, sourceLabel, td, th } from "@/components/app/admin/kit";
import { AutoSelect } from "@/components/app/ui/auto-select";
import { addLead, deleteLead, updateLead } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { list, type Filter } from "@/lib/app/data/store";
import type { Lead } from "@/lib/app/data/types";
import { fmtMoney, fmtWhen } from "@/lib/app/format";

export const metadata = { title: "Leads" };

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ client?: string; status?: string; source?: string }> }) {
  const viewer = await requireAdmin();
  const sp = await searchParams;
  const clients = await listClients(viewer);
  if (!clients.length)
    return (
      <div>
        <AdminTopbar title="Leads" />
        <NoClients />
      </div>
    );
  const client = pickClient(clients, sp.client, false);
  const filters: Filter[] = [];
  if (client) filters.push(["client_id", "eq", client.id]);
  if (sp.status) filters.push(["status", "eq", sp.status]);
  if (sp.source) filters.push(["source", "eq", sp.source]);
  const leads = await list<Lead>(viewer, "leads", { filters, order: ["occurred_at", "desc"], limit: 500 });
  const won = leads.filter((l) => l.status === "won").reduce((t, l) => t + Number(l.job_value ?? 0), 0);
  const qs = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <div>
      <AdminTopbar title="Leads">
        <a href={`/admin/leads/export${qs ? `?${qs}` : ""}`} className="text-[13px] text-ink-3 hover:text-ink">
          Download CSV
        </a>
      </AdminTopbar>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <ClientFilter clients={clients} current={client?.slug ?? null} path="/admin/leads" allowAll extra={Object.fromEntries(Object.entries({ status: sp.status ?? "", source: sp.source ?? "" }).filter(([, v]) => v))} />
        <form action="/admin/leads" method="get" className="flex items-center gap-2 text-[13px]">
          {client && <input type="hidden" name="client" value={client.slug} />}
          <AutoSelect name="status" defaultValue={sp.status ?? ""} className="rounded-lg border border-line bg-surface px-2 py-1.5">
            <option value="">Any status</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s} className="capitalize">
                {s}
              </option>
            ))}
          </AutoSelect>
          <AutoSelect name="source" defaultValue={sp.source ?? ""} className="rounded-lg border border-line bg-surface px-2 py-1.5">
            <option value="">Any source</option>
            {SOURCES.map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </AutoSelect>
        </form>
        <span className="tnum ml-auto text-[13px] text-ink-3">
          {leads.length} leads · won {fmtMoney(won)}
        </span>
      </div>

      <details className="mt-4 border-y border-line py-3">
        <summary className="cursor-pointer text-[13px] font-medium">Add a lead by hand</summary>
        <form action={addLead} className="mt-3 grid gap-2 sm:grid-cols-4">
          <Label text="Client">
            <ClientSelect clients={clients} defaultValue={client?.id} required />
          </Label>
          <Label text="Type">
            <select name="type" className={field}>
              <option value="call">Call</option>
              <option value="form">Form</option>
              <option value="text">Text</option>
              <option value="chat">Chat</option>
            </select>
          </Label>
          <Label text="When">
            <input type="datetime-local" name="occurred_at" className={field} />
          </Label>
          <Label text="Came from">
            <select name="source" className={field} defaultValue="google_organic">
              {SOURCES.map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </Label>
          <Label text="Name">
            <input name="caller_name" className={field} />
          </Label>
          <Label text="Phone">
            <input name="caller_number" className={field} />
          </Label>
          <Label text="Email">
            <input name="email" type="email" className={field} />
          </Label>
          <Label text="Job value">
            <input name="job_value" inputMode="decimal" className={field} placeholder="$" />
          </Label>
          <Label text="Notes" className="sm:col-span-3">
            <input name="message" className={field} />
          </Label>
          <div className="flex items-end">
            <SubmitButton>Save lead</SubmitButton>
          </div>
        </form>
      </details>

      {leads.length === 0 ? (
        <p className="mt-6 text-ink-3">No leads yet. Website forms send them here automatically once the lead form is set up (see each client&apos;s page).</p>
      ) : (
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-[13px]">
            <thead className="text-ink-3">
              <tr className="border-b border-line">
                <th className={th}>When</th>
                {!client && <th className={th}>Client</th>}
                <th className={th}>Who</th>
                <th className={th}>Type</th>
                <th className={th}>Came from</th>
                <th className={th}>Status and job value</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => {
                const c = clients.find((x) => x.id === l.client_id);
                return (
                  <tr key={l.id} className="border-b border-line">
                    <td className={`${td} tnum whitespace-nowrap text-ink-3`}>{fmtWhen(l.occurred_at)}</td>
                    {!client && (
                      <td className={td}>
                        <Link href={`/admin/clients/${c?.slug}`} className="hover:text-accent">
                          {c?.name}
                        </Link>
                      </td>
                    )}
                    <td className={td}>
                      <span className="font-medium">{l.caller_name ?? l.caller_number ?? l.email ?? "Unknown"}</span>
                      {[l.caller_number, l.email].filter((x) => x && x !== l.caller_name).map((x) => (
                        <span key={x} className="block text-ink-3">{x}</span>
                      ))}
                      {(l.message || l.ai_summary) && <span className="mt-0.5 block max-w-[320px] text-ink-2">{l.message ?? l.ai_summary}</span>}
                    </td>
                    <td className={`${td} capitalize text-ink-2`}>
                      {l.type}
                      {l.type === "call" && l.duration_sec ? <span className="block text-ink-3">{Math.round(l.duration_sec / 60)} min</span> : null}
                    </td>
                    <td className={`${td} text-ink-2`}>
                      {sourceLabel(l.source)}
                      {l.keyword && <span className="block text-ink-3">&ldquo;{l.keyword}&rdquo;</span>}
                    </td>
                    <td className={td}>
                      <form action={updateLead} className="flex items-center gap-1.5">
                        <input type="hidden" name="id" value={l.id} />
                        <select name="status" defaultValue={l.status} className="rounded-md border border-line bg-surface px-1.5 py-1 capitalize">
                          {LEAD_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <input name="job_value" defaultValue={l.job_value ?? ""} inputMode="decimal" placeholder="$" aria-label="Job value" className="tnum w-20 rounded-md border border-line bg-surface px-1.5 py-1" />
                        <button type="submit" className="text-[12px] text-ink-3 hover:text-ink">
                          Save
                        </button>
                      </form>
                    </td>
                    <td className="py-2 text-right">
                      <DeleteForm action={deleteLead} fields={{ id: l.id }} what="this lead" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
