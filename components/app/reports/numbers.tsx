import type { MonthNumbers } from "@/lib/app/data/reports";
import { fmtInt, fmtMoney, pctChange } from "@/lib/app/format";
import { cn } from "@/lib/utils";

/** The month's numbers as a spec-sheet list. Used in the portal report and the admin editor. */
export function ReportNumbers({ n, compact }: { n: MonthNumbers; compact?: boolean }) {
  const change = pctChange(n.clicks, n.prevClicks);
  const rows: [string, string, string?][] = [
    ["Clicks from Google", fmtInt(n.clicks), change === null ? undefined : `${change >= 0 ? "+" : ""}${change.toFixed(0)}% vs last month`],
    ["Times seen on Google", fmtInt(n.impressions)],
    ["Leads", fmtInt(n.leads), n.leads ? `${n.calls} calls, ${n.forms} forms` : undefined],
    ...(n.wonValue ? [["Jobs won", fmtMoney(n.wonValue)] as [string, string]] : []),
    ["New reviews", fmtInt(n.newReviews), n.avgRating ? `${n.avgRating.toFixed(1)} stars average` : undefined],
  ];
  return (
    <dl className="border-t border-line">
      {rows.map(([k, v, note]) => (
        <div key={k} className={cn("flex items-baseline justify-between gap-4 border-b border-line", compact ? "py-2 text-[13px]" : "py-3")}>
          <dt className="text-ink-2">{k}</dt>
          <dd className="tnum text-right">
            <span className={cn("font-semibold", compact ? "" : "text-[20px]")}>{v}</span>
            {note && <span className="block text-[12px] text-ink-3">{note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
