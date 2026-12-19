import { io } from "next/cache";
import Link from "next/link";
import { NoProfile } from "@/components/app/portal/empty";
import { sourceLabel } from "@/lib/app/sources";
import { requireClient } from "@/lib/app/auth";
import { getPortalClient } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import type { Lead } from "@/lib/app/data/types";
import { fmtInt, fmtWhen } from "@/lib/app/format";

export const metadata = { title: "Leads" };

const TYPE: Record<string, string> = { call: "Call", form: "Website form", text: "Text", chat: "Chat" };
const STATUS: Record<string, string> = { new: "New", contacted: "Contacted", booked: "Booked", won: "Won", lost: "Didn't go ahead" };

export default async function PortalLeads() {
  const viewer = await requireClient();
  const client = await getPortalClient(viewer);
  if (!client) return <NoProfile name={viewer.firstName} />;
  await io();
  const now = new Date().getTime();
  const since = new Date(now - 30 * 86400000).toISOString();
  const leads = await list<Lead>(viewer, "leads", { filters: [["client_id", "eq", client.id], ["occurred_at", "gte", since]], order: ["occurred_at", "desc"] });

  return (
    <div>
      <h1 className="anim-rise max-w-3xl text-[clamp(2rem,5vw,3.25rem)] text-balance">
        {leads.length ? (
          <>
            {fmtInt(leads.length)} {leads.length === 1 ? "lead" : "leads"} in the last <span className="serif">30 days</span>.
          </>
        ) : (
          <>
            Your <span className="serif">leads</span>
          </>
        )}
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-2">Every call, text and form from the last 30 days, and where the person found you.</p>
      <p className="mt-3 text-[15px] text-ink-2">
        Want the full messages people typed, or your spam folder?{" "}
        <Link href="/portal/forms" className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
          Open website forms
        </Link>
      </p>

      <section className="mt-12 border-t border-ink/15 pt-8">
        <h2 className="text-[22px] font-semibold">Last 30 days</h2>
        {leads.length === 0 ? (
          <p className="mt-4 text-ink-2">No new leads in the last 30 days. They show up here as soon as they come in.</p>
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
