import Link from "next/link";
import { notFound } from "next/navigation";
import { requireClient } from "@/lib/app/auth";
import { list } from "@/lib/app/data/store";
import { monthNumbers } from "@/lib/app/data/reports";
import { ReportNumbers } from "@/components/app/reports/numbers";

export const metadata = { title: "Monthly report" };

type Report = { id: string; client_id: string; month: string; summary: string | null; published: boolean };

export default async function PortalReport({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await requireClient();
  const { id } = await params;
  // RLS (and the demo rules) only return published reports for this client's own profiles
  const [r] = await list<Report>(viewer, "reports", { filters: [["id", "eq", id]] });
  if (!r || !r.published || (viewer.role !== "admin" && !viewer.clientIds.includes(r.client_id))) notFound();
  const n = await monthNumbers(viewer, r.client_id, r.month);
  const d = new Date(`${r.month.slice(0, 7)}-15T12:00:00Z`);
  const month = d.toLocaleString("en-US", { month: "long", timeZone: "UTC" });

  return (
    <article className="max-w-4xl">
      <Link href="/portal/work" className="text-[14px] text-ink-3 hover:text-ink">
        All work and reports
      </Link>
      <h1 className="mt-4 text-[clamp(2rem,5vw,3.25rem)] text-balance">
        Your <span className="serif">{month}</span> report
      </h1>
      <p className="mt-1 text-ink-3">{d.getUTCFullYear()}</p>
      <div className="mt-10 grid gap-12 md:grid-cols-[1fr_300px]">
        <div className="space-y-4 text-[17px] leading-relaxed text-ink">
          {(r.summary ?? "").split(/\n{2,}/).map((block, i) => {
            const lines = block.split("\n");
            const bullets = lines.filter((l) => l.startsWith("- "));
            if (bullets.length && bullets.length === lines.length - (lines[0].startsWith("- ") ? 0 : 1)) {
              return (
                <div key={i}>
                  {!lines[0].startsWith("- ") && <p>{lines[0]}</p>}
                  <ul className="mt-2 border-t border-line">
                    {bullets.map((b) => (
                      <li key={b} className="border-b border-line py-2 text-[16px]">
                        {b.slice(2)}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            }
            return (
              <p key={i} className="whitespace-pre-line">
                {block}
              </p>
            );
          })}
        </div>
        <aside>
          <h2 className="text-[15px] font-semibold">The numbers</h2>
          <div className="mt-3">
            <ReportNumbers n={n} />
          </div>
        </aside>
      </div>
    </article>
  );
}
