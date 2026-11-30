import type { NextRequest } from "next/server";
import { sql, ensureSchema } from "@/lib/db";
import { SITE_URL } from "@/lib/site";
import { TOWNS, COUNTIES } from "@/lib/town-data";
import { ALL_SERVICE_PAGES } from "@/lib/services";
import { INDUSTRIES, SOCIAL_INDUSTRIES } from "@/lib/industries";
import { getMarkdownPosts } from "@/lib/blog";

// Free daily robot (Vercel Cron, no AI). Checks every key page returns 200,
// saves yesterday's visitors, calls and forms, and runs Google PageSpeed on the homepage.
// Results show on /dashboard. Same setup as the Aqua-Pro site.
export const maxDuration = 120;
export const dynamic = "force-dynamic";

function keyUrls() {
  return [
    "/", "/contact", "/services", "/portfolio", "/industries", "/locations", "/blog", "/about", "/pricing",
    "/sitemap.xml", "/robots.txt", "/llms.txt",
    ...ALL_SERVICE_PAGES.map((s) => `/services/${s.slug}`),
    ...INDUSTRIES.map((i) => `/services/web-design/${i.slug}`),
    ...SOCIAL_INDUSTRIES.map((i) => `/services/social-media/${i.slug}`),
    ...COUNTIES.map((c) => `/locations/${c.slug}`),
    ...TOWNS.map((t) => `/locations/${t.slug}`),
    ...getMarkdownPosts().map((p) => `/blog/${p.slug}`),
  ];
}

async function checkPages() {
  const broken: string[] = [];
  const urls = keyUrls();
  await Promise.all(
    urls.map(async (path) => {
      try {
        const res = await fetch(`${SITE_URL}${path}`, {
          redirect: "manual",
          cache: "no-store",
          headers: { "user-agent": "mplds-health-bot" },
        });
        if (res.status !== 200) broken.push(`${path} (${res.status})`);
      } catch {
        broken.push(`${path} (error)`);
      }
    }),
  );
  return { checked: urls.length, broken };
}

async function pageSpeed() {
  try {
    const url = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(SITE_URL + "/")}&strategy=mobile&category=performance&category=seo&category=accessibility`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return { perf: null, seo: null, a11y: null };
    const data = await res.json();
    const c = data?.lighthouseResult?.categories ?? {};
    const pct = (v: unknown) => (typeof v === "number" ? Math.round(v * 100) : null);
    return { perf: pct(c.performance?.score), seo: pct(c.seo?.score), a11y: pct(c.accessibility?.score) };
  } catch {
    return { perf: null, seo: null, a11y: null };
  }
}

export async function GET(req: NextRequest) {
  // Vercel Cron sends "Authorization: Bearer <CRON_SECRET>"
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const [pages, speed] = await Promise.all([checkPages(), pageSpeed()]);
  if (!sql) return Response.json({ note: "no database yet", ...pages, ...speed });
  await ensureSchema();

  // Yesterday in New York time, real visitors only (local test events have no country)
  const [day] = await sql`
    SELECT ((now() AT TIME ZONE 'America/New_York')::date - 1)::text AS d,
      count(DISTINCT visitor) FILTER (WHERE type = 'pageview') AS visitors,
      count(*) FILTER (WHERE type = 'call_click') AS calls,
      count(*) FILTER (WHERE type = 'form_submit') AS forms,
      count(DISTINCT visitor) FILTER (WHERE type = 'pageview' AND source = 'Google Search') AS google,
      count(DISTINCT visitor) FILTER (WHERE type = 'pageview' AND source = 'Google Business Profile') AS gbp
    FROM events
    WHERE country IS NOT NULL
      AND (ts AT TIME ZONE 'America/New_York')::date = (now() AT TIME ZONE 'America/New_York')::date - 1`;

  await sql`
    INSERT INTO daily_stats (day, visitors, calls, forms, google, gbp, pages_checked, broken, psi_perf, psi_seo, psi_a11y)
    VALUES (${day.d}, ${day.visitors}, ${day.calls}, ${day.forms}, ${day.google}, ${day.gbp},
            ${pages.checked}, ${pages.broken.join(", ")}, ${speed.perf}, ${speed.seo}, ${speed.a11y})
    ON CONFLICT (day) DO UPDATE SET visitors = EXCLUDED.visitors, calls = EXCLUDED.calls, forms = EXCLUDED.forms,
      google = EXCLUDED.google, gbp = EXCLUDED.gbp, pages_checked = EXCLUDED.pages_checked, broken = EXCLUDED.broken,
      psi_perf = EXCLUDED.psi_perf, psi_seo = EXCLUDED.psi_seo, psi_a11y = EXCLUDED.psi_a11y, ran_at = now()`;

  return Response.json({ day: day.d, ...pages, ...speed });
}
