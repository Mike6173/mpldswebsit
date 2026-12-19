import Link from "next/link";
import { NoProfile } from "@/components/app/portal/empty";
import { requireClient } from "@/lib/app/auth";
import { getPortalClient } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import type { WorkLog } from "@/lib/app/data/types";
import { fmtDay, monthLabel } from "@/lib/app/format";

export const metadata = { title: "Work" };

const CATEGORY: Record<string, string> = {
  content: "Content",
  technical: "Website",
  gbp: "Google listing",
  citations: "Directory listings",
  reviews: "Reviews",
  links: "Links",
  other: "Other",
};

export default async function PortalWork() {
  const viewer = await requireClient();
  const client = await getPortalClient(viewer);
  if (!client) return <NoProfile name={viewer.firstName} />;
  const f = [["client_id", "eq", client.id]] as [string, "eq", string][];
  const [work, reports] = await Promise.all([
    list<WorkLog>(viewer, "work_log", { filters: f, order: ["date", "desc"] }),
    list<{ id: string; month: string }>(viewer, "reports", { filters: f, order: ["month", "desc"], select: "id, month" }),
  ]);
  const months = new Map<string, WorkLog[]>();
  for (const w of work) {
    const m = w.date.slice(0, 7);
    months.set(m, [...(months.get(m) ?? []), w]);
  }

  return (
    <div>
      <h1 className="anim-rise max-w-3xl text-[clamp(2rem,5vw,3.25rem)] text-balance">
        Here&apos;s what I&apos;ve <span className="serif">worked</span> on.
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-2">Everything I&apos;ve done for {client.name}, month by month, plus your monthly reports.</p>

      <div className="mt-12 grid gap-14 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-20">
        <div>
          {months.size === 0 && <p className="border-t border-ink/15 pt-8 text-ink-2">Nothing logged yet. Work shows up here as I finish it.</p>}
          {[...months].map(([m, items]) => (
            <section key={m} className="border-t border-ink/15 pt-6 pb-8">
              <h2 className="text-[22px] font-semibold">{monthLabel(m)}</h2>
              <ul className="mt-3 border-t border-line">
                {items.map((w) => (
                  <li key={w.id} className="grid gap-1 border-b border-line py-3 sm:grid-cols-[80px_minmax(0,1fr)] sm:gap-x-4 xl:grid-cols-[80px_minmax(0,1fr)_150px]">
                    <span className="tnum text-[14px] text-ink-3">{fmtDay(`${w.date}T12:00:00`)}</span>
                    <span>
                      <span className="font-medium">{w.title}</span>
                      {w.description_client && <span className="mt-0.5 block text-[15px] text-ink-2">{w.description_client}</span>}
                    </span>
                    <span className="text-[14px] text-ink-3 sm:col-start-2 xl:col-start-auto xl:text-right">{CATEGORY[w.category] ?? ""}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <aside className="border-t border-ink/15 pt-6">
          <h2 className="text-[22px] font-semibold">Monthly reports</h2>
          {reports.length === 0 ? (
            <p className="mt-3 text-ink-2">Your first report arrives at the start of next month.</p>
          ) : (
            <ul className="mt-3 border-t border-line">
              {reports.map((r) => (
                <li key={r.id} className="border-b border-line">
                  <Link href={`/portal/reports/${r.id}`} className="block py-3 hover:text-accent">
                    {monthLabel(r.month)}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </div>
  );
}
