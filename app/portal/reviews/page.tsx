import { NoProfile } from "@/components/app/portal/empty";
import { requireClient } from "@/lib/app/auth";
import { getPortalClient } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import type { GbpMetric, Review } from "@/lib/app/data/types";
import { fmtDay, fmtInt } from "@/lib/app/format";

export const metadata = { title: "Reviews" };

export default async function PortalReviews() {
  const viewer = await requireClient();
  const client = await getPortalClient(viewer);
  if (!client) return <NoProfile name={viewer.firstName} />;
  const f = [["client_id", "eq", client.id]] as [string, "eq", string][];
  const [reviews, gbp] = await Promise.all([
    list<Review>(viewer, "reviews", { filters: f, order: ["created_at", "desc"], limit: 100 }),
    list<GbpMetric>(viewer, "gbp_metrics", { filters: f, order: ["date", "desc"], limit: 1 }),
  ]);
  const latest = gbp[0];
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
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-2">New reviews on your Google listing and the replies I posted for you.</p>

      {latest && (latest.calls || latest.direction_requests || latest.website_clicks) ? (
        <section className="mt-12 border-t border-ink/15 pt-8">
          <h2 className="text-[22px] font-semibold">Your Google listing, last month</h2>
          <dl className="mt-4 max-w-xl border-t border-line">
            {(
              [
                ["Calls from the listing", latest.calls],
                ["Asked for directions", latest.direction_requests],
                ["Clicked to your website", latest.website_clicks],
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
                {r.reply && (
                  <p className="mt-3 border-l-2 border-line pl-4 text-[15px] text-ink-2">
                    <span className="block text-[13px] text-ink-3">Your reply</span>
                    {r.reply}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
