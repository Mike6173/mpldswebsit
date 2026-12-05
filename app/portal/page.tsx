import Link from "next/link";
import { io } from "next/cache";
import { buttonStyles } from "@/components/app/ui/button";
import { requireClient } from "@/lib/app/auth";
import { getPortalClient } from "@/lib/app/data";
import { getSearchSummary } from "@/lib/app/data/search";
import { SearchSummaryBlock } from "@/components/app/search/summary";

export const metadata = { title: "Overview" };

export default async function PortalOverview() {
  const viewer = await requireClient();
  const client = await getPortalClient(viewer);
  // Report on the last full month
  await io();
  const now = new Date();
  const month = new Date(now.getFullYear(), now.getMonth() - 1, 1).toLocaleString("en-US", { month: "long" });

  if (!client) {
    return (
      <div className="max-w-2xl">
        <h1 className="text-[clamp(2rem,5vw,3.25rem)]">Hi {viewer.firstName}</h1>
        <p className="mt-4 text-lg text-ink-2">Your account isn&apos;t linked to a business yet. Mike will set it up shortly.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="anim-rise max-w-3xl text-[clamp(2rem,5vw,3.25rem)] text-balance">
        Hi {viewer.firstName}, here&apos;s how {client.name} did in <span className="serif">{month}</span>.
      </h1>
      <section aria-labelledby="google-h" className="mt-12 border-t border-ink/15 pt-8">
        <h2 id="google-h" className="text-[22px] font-semibold">
          How people find you on Google
        </h2>
        <div className="mt-4">
          <SearchSummaryBlock s={await getSearchSummary(viewer, client.id)} />
        </div>
      </section>
      <section className="mt-12 border-t border-ink/15 pt-8">
        <Link href="/portal/requests" className={buttonStyles({ size: "lg", className: "mt-8" })}>
          Need something? Send me a request.
        </Link>
      </section>
    </div>
  );
}
