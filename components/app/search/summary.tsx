import type { SearchSummary, SearchTop } from "@/lib/app/data/search";
import { fmtDay, fmtInt, pctChange } from "@/lib/app/format";
import { cn } from "@/lib/utils";

function Change({ now, before, invert }: { now: number; before: number; invert?: boolean }) {
  const pct = pctChange(now, before);
  if (pct === null || !isFinite(pct)) return <span className="text-ink-3">new</span>;
  const good = invert ? pct < 0 : pct > 0;
  return (
    <span className={cn("tnum", Math.abs(pct) < 1 ? "text-ink-3" : good ? "text-good" : "text-bad")}>
      {pct > 0 ? "+" : ""}
      {pct.toFixed(0)}%
    </span>
  );
}

/** Clicks per day as a thin line. Plain SVG, no chart library. */
function Sparkline({ points }: { points: { date: string; clicks: number }[] }) {
  if (points.length < 2) return null;
  const w = 600;
  const h = 80;
  const max = Math.max(1, ...points.map((p) => p.clicks));
  const xy = points.map((p, i) => [(i / (points.length - 1)) * w, h - 4 - (p.clicks / max) * (h - 8)] as const);
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-20 w-full" role="img" aria-label="Clicks from Google per day">
      <path d={`${line} L${w},${h} L0,${h} Z`} className="fill-accent/10" />
      <path d={line} className="fill-none stroke-accent" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function TopList({ title, rows, kind, compact }: { title: string; rows: SearchTop[]; kind: "query" | "page"; compact?: boolean }) {
  return (
    <div>
      <h3 className={cn("font-semibold", compact ? "text-[13px]" : "text-[17px]")}>{title}</h3>
      {rows.length === 0 ? (
        <p className="mt-2 text-ink-3">No data yet.</p>
      ) : (
        <table className={cn("mt-2 w-full text-left", compact ? "text-[13px]" : "text-[15px]")}>
          <thead className="text-ink-3">
            <tr className="border-b border-line">
              <th className="py-1.5 pr-3 font-medium">{kind === "query" ? "Search" : "Page"}</th>
              <th className="py-1.5 pr-3 text-right font-medium">Clicks</th>
              <th className="hidden py-1.5 pr-3 text-right font-medium sm:table-cell">Seen</th>
              <th className="py-1.5 text-right font-medium">Spot</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-b border-line">
                <td className="max-w-0 truncate py-1.5 pr-3" title={r.key}>
                  {kind === "page" ? r.key.replace(/^https?:\/\/[^/]+/, "") || "/" : r.key}
                </td>
                <td className="tnum py-1.5 pr-3 text-right">{fmtInt(r.clicks)}</td>
                <td className="tnum hidden py-1.5 pr-3 text-right text-ink-3 sm:table-cell">{fmtInt(r.impressions)}</td>
                <td className="tnum py-1.5 text-right text-ink-2">{r.position ? r.position.toFixed(1) : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

/**
 * Google search results for one client. `compact` for the admin (work mode),
 * plain-English labels either way so the same block works in the portal.
 */
export function SearchSummaryBlock({ s, compact }: { s: SearchSummary; compact?: boolean }) {
  if (!s.hasData) return <p className="text-ink-3">No Google search data yet. It shows up after the first sync.</p>;
  const stats = [
    { label: "Clicks from Google", value: fmtInt(s.current.clicks), change: <Change now={s.current.clicks} before={s.previous.clicks} /> },
    { label: "Times you showed up", value: fmtInt(s.current.impressions), change: <Change now={s.current.impressions} before={s.previous.impressions} /> },
    {
      label: "Average spot on Google",
      value: s.current.position ? s.current.position.toFixed(1) : "",
      change: <Change now={s.current.position} before={s.previous.position} invert />,
    },
    { label: "Click rate", value: `${(s.current.ctr * 100).toFixed(1)}%`, change: <Change now={s.current.ctr} before={s.previous.ctr} /> },
  ];
  return (
    <div>
      <p className={cn("text-ink-3", compact ? "text-[13px]" : "text-[15px]")}>
        {fmtDay(s.from)} to {fmtDay(s.to)}, compared with the {s.daily.length || 28} days before
      </p>
      <dl className={cn("mt-3 grid grid-cols-2 border-t border-line lg:grid-cols-4", compact ? "gap-x-6" : "gap-x-10")}>
        {stats.map((x) => (
          <div key={x.label} className="border-b border-line py-3">
            <dt className={cn("text-ink-3", compact ? "text-[12px]" : "text-[14px]")}>{x.label}</dt>
            <dd className={cn("tnum mt-1 flex items-baseline gap-2 font-semibold", compact ? "text-[20px]" : "text-[28px]")}>
              {x.value}
              <span className={cn("font-normal", compact ? "text-[12px]" : "text-[14px]")}>{x.change}</span>
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-4">
        <Sparkline points={s.daily} />
      </div>
      <div className={cn("mt-6 grid gap-8", "lg:grid-cols-2")}>
        <TopList title="Top searches" rows={s.topQueries} kind="query" compact={compact} />
        <TopList title="Top pages" rows={s.topPages} kind="page" compact={compact} />
      </div>
    </div>
  );
}
