import { NoProfile } from "@/components/app/portal/empty";
import { requireClient } from "@/lib/app/auth";
import { getPortalClient } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import type { GbpMetric, Review } from "@/lib/app/data/types";
import { io } from "next/cache";
import { fmtDay, fmtInt, monthLabel, nyLastMonth } from "@/lib/app/format";

export const metadata = { title: "Reviews" };

const nextMonth = (m: string) => {
  const [y, mo] = m.split("-").map(Number);
  return mo === 12 ? `${y + 1}-01-01` : `${y}-${String(mo + 1).padStart(2, "0")}-01`;
};

export default async function PortalReviews() {
  const viewer = await requireClient();
  const client = await getPortalClient(viewer);
  if (!client) return <NoProfile name={viewer.firstName} />;
  const f = [["client_id", "eq", client.id]] as [string, "eq", string][];
  await io();
  const monthKey = nyLastMonth();
  const next = nextMonth(monthKey);
  const [reviews, gbp, monthRows] = await Promise.all([
    list<Review>(viewer, "reviews", { filters: f, order: ["created_at", "desc"], limit: 100 }),
    list<GbpMetric>(viewer, "gbp_metrics", { filters: f, order: ["date", "desc"], limit: 1 }),
    // Listing numbers are stored per day (or per month): add up last month's rows
    list<GbpMetric>(viewer, "gbp_metrics", { filters: [...f, ["date", "gte", monthKey], ["date", "lt", next]] as [string, "eq" | "gte" | "lt", string][] }),
  ]);
  const latest = gbp[0];
  const sum = (k: "calls" | "direction_requests" | "website_clicks") =>
    monthRows.some((x) => x[k] != null) ? monthRows.reduce((t, x) => t + Number(x[k] ?? 0), 0) : null;
  const listing = { calls: sum("calls"), direction_requests: sum("direction_requests"), website_clicks: sum("website_clicks") };
  const rating = latest?.rating ?? (reviews.length ? reviews.reduce((t, r) => t + r.rating, 0) / reviews.length : null);
  const count = latest?.review_count ?? reviews.length;

  return (
    <div>
      <h1 className="anim-rise max-w-3xl text-[clamp(2rem,5vw,3.25rem)] text-balance">
        {rating ? (
          <>
            <span className="tnum">{Number(rating).toFixed(1)}</span> stars from <span className="serif">{fmtInt(count)}</span> reviews.
          </>
        ) : (
          <>
            Your <span className="serif">reviews</span>
          </>
        )}
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-2">New reviews on your Google listing.</p>

      {listing.calls || listing.direction_requests || listing.website_clicks ? (
        <section className="mt-12 border-t border-ink/15 pt-8">
          <h2 className="text-[22px] font-semibold">Your Google listing in {monthLabel(monthKey).split(" ")[0]}</h2>
          <dl className="mt-4 max-w-xl border-t border-line">
            {(
              [
                ["Calls from the listing", listing.calls],
                ["Asked for directions", listing.direction_requests],
                ["Clicked to your website", listing.website_clicks],
              ] as const
            )
              .filter(([, v]) => v != null)
              .map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between border-b border-line py-3">
                  <dt className="text-ink-2">{k}</dt>
                  <dd className="tnum text-[20px] font-semibold">{fmtInt(Number(v))}</dd>
                </div>
              ))}
          </dl>
        </section>
      ) : null}

      <section className="mt-12 border-t border-ink/15 pt-8">
        <h2 className="text-[22px] font-semibold">Latest reviews</h2>
        {reviews.length === 0 ? (
          <p className="mt-4 text-ink-2">No reviews logged yet.</p>
        ) : (
          <ul className="mt-4 max-w-3xl border-t border-line">
            {reviews.map((r) => (
              <li key={r.id} className="border-b border-line py-5">
                <p className="flex flex-wrap items-baseline gap-x-3">
                  <span className="text-warn" aria-label={`${r.rating} stars`}>
                    {"★".repeat(r.rating)}
                    <span className="text-ink/15">{"★".repeat(5 - r.rating)}</span>
                  </span>
                  <span className="font-medium">{r.author ?? "A customer"}</span>
                  <span className="tnum text-[14px] text-ink-3">{fmtDay(r.created_at)}</span>
                </p>
                {r.text && <p className="mt-2 leading-relaxed">{r.text}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
