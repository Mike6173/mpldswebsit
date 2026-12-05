import { io } from "next/cache";
import { NoProfile } from "@/components/app/portal/empty";
import { sourceLabel } from "@/lib/app/sources";
import { requireClient } from "@/lib/app/auth";
import { getPortalClient } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import type { Lead } from "@/lib/app/data/types";
import { fmtInt, fmtMoney, fmtWhen } from "@/lib/app/format";

export const metadata = { title: "Leads" };

const TYPE: Record<string, string> = { call: "Call", form: "Website form", text: "Text", chat: "Chat" };
const STATUS: Record<string, string> = { new: "New", contacted: "Contacted", booked: "Booked", won: "Won", lost: "Didn't go ahead" };

export default async function PortalLeads() {
  const viewer = await requireClient();
  const client = await getPortalClient(viewer);
  if (!client) return <NoProfile name={viewer.firstName} />;
  await io();
  const now = new Date().getTime();
  const since = new Date(now - 90 * 86400000).toISOString();
  const leads = await list<Lead>(viewer, "leads", { filters: [["client_id", "eq", client.id], ["occurred_at", "gte", since]], order: ["occurred_at", "desc"] });
  const days30 = new Date(now - 30 * 86400000).toISOString();
  const recent = leads.filter((l) => l.occurred_at >= days30);
  const bySource = new Map<string, number>();
  for (const l of recent) bySource.set(l.source, (bySource.get(l.source) ?? 0) + 1);
  const won = leads.filter((l) => l.status === "won").reduce((t, l) => t + Number(l.job_value ?? 0), 0);

  return (
    <div>
      <h1 className="anim-rise max-w-3xl text-[clamp(2rem,5vw,3.25rem)] text-balance">
        {recent.length ? (
          <>
            {fmtInt(recent.length)} {recent.length === 1 ? "lead" : "leads"} in the last <span className="serif">30 days</span>.
          </>
        ) : (
          <>
            Your <span className="serif">leads</span>
          </>
        )}
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-2">Every call and form that came in, and where the person found you.</p>

      {bySource.size > 0 && (
        <section className="mt-12 border-t border-ink/15 pt-8">
          <h2 className="text-[22px] font-semibold">Where they came from</h2>
          <dl className="mt-4 max-w-xl border-t border-line">
            {[...bySource]
              .sort((a, b) => b[1] - a[1])
              .map(([s, n]) => (
                <div key={s} className="flex items-baseline justify-between border-b border-line py-3">
                  <dt className="text-ink-2">{sourceLabel(s)}</dt>
                  <dd className="tnum text-[20px] font-semibold">{n}</dd>
                </div>
              ))}
          </dl>
          {won > 0 && <p className="mt-3 text-ink-2">Jobs won from leads in the last 90 days: <span className="tnum font-semibold text-ink">{fmtMoney(won)}</span></p>}
        </section>
      )}

      <section className="mt-12 border-t border-ink/15 pt-8">
        <h2 className="text-[22px] font-semibold">Last 90 days</h2>
        {leads.length === 0 ? (
          <p className="mt-4 text-ink-2">No leads logged yet. They show up here as soon as they come in.</p>
        ) : (
          <ul className="mt-4 border-t border-line">
            {leads.map((l) => (
              <li key={l.id} className="grid gap-1 border-b border-line py-3 sm:grid-cols-[170px_1fr_180px_110px] sm:gap-4">
                <span className="tnum text-[14px] text-ink-3">{fmtWhen(l.occurred_at)}</span>
                <span>
                  <span className="font-medium">{l.caller_name || TYPE[l.type] || "Lead"}</span>
                  {l.caller_name && <span className="ml-2 text-ink-3">{TYPE[l.type]}</span>}
                  {l.message && <span className="mt-0.5 block line-clamp-2 text-[14px] text-ink-2">{l.message}</span>}
                </span>
                <span className="text-[14px] text-ink-2">{sourceLabel(l.source)}</span>
                <span className={l.status === "won" ? "text-[14px] text-good" : "text-[14px] text-ink-3"}>{STATUS[l.status] ?? l.status}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
