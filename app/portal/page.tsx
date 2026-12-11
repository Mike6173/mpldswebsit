import Link from "next/link";
import { io } from "next/cache";
import { buttonStyles } from "@/components/app/ui/button";
import { NoProfile } from "@/components/app/portal/empty";
import { requireClient } from "@/lib/app/auth";
import { getPortalClient } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import { monthNumbers } from "@/lib/app/data/reports";
import type { Lead, Review } from "@/lib/app/data/types";
import { sourceLabel } from "@/lib/app/sources";
import { fmtDay, fmtInt, fmtWhen } from "@/lib/app/format";

export const metadata = { title: "Overview" };

const TYPE: Record<string, string> = { call: "Call", form: "Website form", text: "Text", chat: "Chat" };

/** One month only: four numbers, then the actual leads and reviews behind them */
export default async function PortalOverview() {
  const viewer = await requireClient();
  const client = await getPortalClient(viewer);
  if (!client) return <NoProfile name={viewer.firstName} />;
  await io();
  const now = new Date();
  const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const month = lm.toLocaleString("en-US", { month: "long" });
  const monthKey = `${lm.getFullYear()}-${String(lm.getMonth() + 1).padStart(2, "0")}-01`;
  const monthEnd = new Date(lm.getFullYear(), lm.getMonth() + 1, 0).toISOString().slice(0, 10);
  const f = [["client_id", "eq", client.id]] as [string, "eq", string][];
  const inMonth = (col: string) => [...f, [col, "gte", monthKey], [col, "lte", `${monthEnd}T23:59:59Z`]] as [string, "eq" | "gte" | "lte", string][];
  const [n, leads, reviews, reports] = await Promise.all([
    monthNumbers(viewer, client.id, monthKey),
    list<Lead>(viewer, "leads", { filters: inMonth("occurred_at"), order: ["occurred_at", "desc"] }),
    list<Review>(viewer, "reviews", { filters: inMonth("created_at"), order: ["created_at", "desc"] }),
    list<{ id: string; month: string }>(viewer, "reports", { filters: [...f, ["month", "eq", monthKey]], select: "id, month" }),
  ]);
  const stats: [string, string][] = [
    ["Clicks from Google", fmtInt(n.clicks)],
    ["Times seen on Google", fmtInt(n.impressions)],
    ["Leads", fmtInt(n.leads)],
    ["New reviews", fmtInt(n.newReviews)],
  ];

  return (
    <div>
      <h1 className="anim-rise max-w-3xl text-[clamp(2rem,5vw,3.25rem)] text-balance">
        Hi {viewer.firstName}, here&apos;s <span className="serif">{month}</span> for {client.name}.
      </h1>
      <dl className="mt-10 grid grid-cols-2 border-t border-ink/15 lg:grid-cols-4">
        {stats.map(([k, v]) => (
          <div key={k} className="border-b border-line py-5 pr-4">
            <dt className="text-[15px] text-ink-3">{k}</dt>
            <dd className="tnum mt-1 text-[clamp(2rem,4vw,2.75rem)] font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      {!client.gsc_property && <p className="mt-3 text-[15px] text-ink-3">Google numbers show up once Mike connects your website to Google Search Console.</p>}
      {reports[0] && (
        <Link href={`/portal/reports/${reports[0].id}`} className="mt-4 inline-block underline underline-offset-4 hover:text-accent">
          Read your {month} report
        </Link>
      )}

      <div className="mt-12 grid gap-14 lg:grid-cols-2 lg:gap-20">
        <section aria-labelledby="leads-h">
          <h2 id="leads-h" className="text-[22px] font-semibold">
            Leads in {month}
          </h2>
          {leads.length === 0 ? (
            <p className="mt-4 text-ink-2">No leads logged for {month}.</p>
          ) : (
            <ul className="mt-4 border-t border-line">
              {leads.map((l) => (
                <li key={l.id} className="border-b border-line py-3">
                  <span className="font-medium">{l.caller_name || TYPE[l.type] || "Lead"}</span>
                  <span className="mt-0.5 flex flex-wrap gap-x-3 text-[14px] text-ink-3">
                    <span className="tnum">{fmtWhen(l.occurred_at)}</span>
                    <span>{TYPE[l.type]}</span>
                    <span>From {sourceLabel(l.source)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="reviews-h">
          <h2 id="reviews-h" className="text-[22px] font-semibold">
            New reviews in {month}
          </h2>
          {reviews.length === 0 ? (
            <p className="mt-4 text-ink-2">No new reviews logged for {month}.</p>
          ) : (
            <ul className="mt-4 border-t border-line">
              {reviews.map((r) => (
                <li key={r.id} className="border-b border-line py-3">
                  <p className="flex flex-wrap items-baseline gap-x-3">
                    <span className="text-warn" aria-label={`${r.rating} stars`}>
                      {"★".repeat(r.rating)}
                      <span className="text-ink/15">{"★".repeat(5 - r.rating)}</span>
                    </span>
                    <span className="font-medium">{r.author ?? "A customer"}</span>
                    <span className="tnum text-[14px] text-ink-3">{fmtDay(r.created_at)}</span>
                  </p>
                  {r.text && <p className="mt-1 line-clamp-3 text-ink-2">{r.text}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-12 border-t border-ink/15 pt-8">
        <Link href="/portal/requests" className={buttonStyles({ size: "lg" })}>
          Need something? Send me a request.
        </Link>
      </section>
    </div>
  );
}
