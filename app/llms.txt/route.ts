import { SITE_URL, BRAND, SHORT, OWNER, PHONE, EMAIL, TOWN, STATE, ZIP, COUNTY, PLATFORMS, ALL_PROJECTS } from "@/lib/site";
import { ALL_SERVICE_PAGES } from "@/lib/services";
import { PRICING, DISCOUNTS, priceLabel } from "@/lib/site";
import { TOWNS, COUNTIES, townsIn } from "@/lib/town-data";
import { INDUSTRIES, SOCIAL_INDUSTRIES } from "@/lib/industries";
import { getMarkdownPosts } from "@/lib/blog";

export const dynamic = "force-static";

// Plain-text facts for AI search engines (llms.txt). Built from the same data as the site.
export function GET() {
  const lines = [
    `# ${BRAND} (${SHORT})`,
    "",
    `> A one-person web design and digital services business run by ${OWNER} in ${TOWN}, New Jersey (${COUNTY}). Builds websites, online stores and apps, sets up SEO, runs and automates social media, and does technology and AI consulting for small businesses.`,
    "",
    "## Key facts",
    `- Owner: ${OWNER}`,
    `- Location: ${TOWN}, ${STATE} ${ZIP}. Meets businesses in person around ${COUNTY}; works with remote clients anywhere.`,
    `- Phone: ${PHONE}`,
    `- Email: ${EMAIL}`,
    `- Builds on: ${PLATFORMS.map((p) => p.name).join(", ")}`,
    `- Get a free quote: ${SITE_URL}/contact`,
    "",
    "## Prices",
    ...PRICING.map((p) => `- ${p.name}: ${priceLabel(p)} (${p.includes.join(", ")})`),
    `- Multi-site discounts: ${DISCOUNTS.second}% off the second website, ${DISCOUNTS.fifth}% off the fifth. Full list: ${SITE_URL}/pricing`,
    "",
    "## Services",
    ...ALL_SERVICE_PAGES.map((s) => `- [${s.name}](${SITE_URL}/services/${s.slug}): ${s.short}`),
    "- Video editing: coming soon",
    "",
    "## Web design by industry",
    ...INDUSTRIES.map((i) => `- [${i.web.h1}](${SITE_URL}/services/web-design/${i.slug}): ${i.web.built}`),
    "",
    "## Social media by industry",
    ...SOCIAL_INDUSTRIES.map((i) => `- [${i.social!.h1}](${SITE_URL}/services/social-media/${i.slug})`),
    "",
    "## Areas served",
    ...COUNTIES.flatMap((c) => [
      `- [${c.name}, ${STATE}](${SITE_URL}/locations/${c.slug})`,
      ...townsIn(c.name).map((t) => `  - [${t.name}, ${STATE}${t.includes?.length ? ` (incl. ${t.includes.join(", ")})` : ""}](${SITE_URL}/locations/${t.slug})`),
    ]),
    "",
    "## Websites built (live)",
    ...ALL_PROJECTS.map((p) => `- ${p.name}: ${p.url} (${p.blurb})`),
    "",
    "## Guides",
    ...getMarkdownPosts().map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug})`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
