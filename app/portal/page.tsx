import Link from "next/link";
import { io } from "next/cache";
import { buttonStyles } from "@/components/app/ui/button";
import { requireClient } from "@/lib/app/auth";
import { getPortalClient } from "@/lib/app/data";
import { getSearchSummary } from "@/lib/app/data/search";
import { SearchSummaryBlock } from "@/components/app/search/summary";
import { ReportNumbers } from "@/components/app/reports/numbers";
import { list } from "@/lib/app/data/store";
import { monthNumbers } from "@/lib/app/data/reports";
import { fmtDay } from "@/lib/app/format";

export const metadata = { title: "Overview" };

export default async function PortalOverview() {
  const viewer = await requireClient();
  const client = await getPortalClient(viewer);
  // Report on the last full month
  await io();
  const now = new Date();
  const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const month = lm.toLocaleString("en-US", { month: "long" });
  const monthKey = `${lm.getFullYear()}-${String(lm.getMonth() + 1).padStart(2, "0")}-01`;

  if (!client) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-[clamp(2rem,5vw,3.25rem)]">Hi {viewer.firstName}</h1>
        <p className="mt-4 text-lg text-ink-2">Your account isn&apos;t linked to a business yet. Mike will set it up shortly.</p>
      </div>
    );
  }

  const f = [["client_id", "eq", client.id]] as [string, "eq", string][];
  const [numbers, search, reports, work] = await Promise.all([
    monthNumbers(viewer, client.id, monthKey),
    getSearchSummary(viewer, client.id),
    list<{ id: string; month: string }>(viewer, "reports", { filters: f, order: ["month", "desc"], limit: 1, select: "id, month" }),
    list<{ id: string; date: string; title: string }>(viewer, "work_log", { filters: f, order: ["date", "desc"], limit: 5, select: "id, date, title, visible_to_client" }),
  ]);
  const report = reports[0];

  return (
    <div>
      <h1 className="anim-rise max-w-3xl text-[clamp(2rem,5vw,3.25rem)] text-balance">
        Hi {viewer.firstName}, here&apos;s how {client.name} did in <span className="serif">{month}</span>.
      </h1>
      <div className="mt-12 grid gap-14 border-t border-ink/15 pt-8 lg:grid-cols-2 lg:gap-20">
        <section aria-labelledby="month-h">
          <h2 id="month-h" className="text-[22px] font-semibold">
            {month} at a glance
          </h2>
          <div className="mt-4">
            <ReportNumbers n={numbers} />
          </div>
          {report && (
            <Link href={`/portal/reports/${report.id}`} className="mt-4 inline-block underline underline-offset-4 hover:text-accent">
              Read your {new Date(`${report.month.slice(0, 7)}-15T12:00:00Z`).toLocaleString("en-US", { month: "long", timeZone: "UTC" })} report
            </Link>
          )}
        </section>
        <section aria-labelledby="work-h">
          <h2 id="work-h" className="text-[22px] font-semibold">
            What I&apos;ve been working on
          </h2>
          {work.length === 0 ? (
            <p className="mt-4 text-ink-2">Work shows up here as I finish it.</p>
          ) : (
            <ul className="mt-4 border-t border-line">
              {work.map((w) => (
                <li key={w.id} className="grid grid-cols-[70px_1fr] gap-3 border-b border-line py-3">
                  <span className="tnum text-[14px] text-ink-3">{fmtDay(`${w.date}T12:00:00`)}</span>
                  <span>{w.title}</span>
                </li>
              ))}
            </ul>
          )}
          <Link href="/portal/work" className="mt-4 inline-block underline underline-offset-4 hover:text-accent">
            All work
          </Link>
        </section>
      </div>

      <section aria-labelledby="google-h" className="mt-12 border-t border-ink/15 pt-8">
        <h2 id="google-h" className="text-[22px] font-semibold">
          How people find you on Google
        </h2>
        <div className="mt-4">
          <SearchSummaryBlock s={search} />
        </div>
      </section>
      <section className="mt-12 border-t border-ink/15 pt-8">
        <Link href="/portal/requests" className={buttonStyles({ size: "lg" })}>
          Need something? Send me a request.
        </Link>
      </section>
    </div>
  );
}
