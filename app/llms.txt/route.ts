import { SITE_URL, BRAND, SHORT, OWNER, PHONE, EMAIL, TOWN, STATE, ZIP, COUNTY, PLATFORMS, ALL_PROJECTS } from "@/lib/site";
import { SERVICES } from "@/lib/services";
import { TOWNS } from "@/lib/town-data";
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
    "## Services",
    ...SERVICES.map((s) => `- [${s.name}](${SITE_URL}/services/${s.slug}): ${s.short}`),
    "- Video editing: coming soon",
    "",
    "## Areas served",
    ...TOWNS.map((t) => `- [${t.name}, ${STATE}${t.includes?.length ? ` (incl. ${t.includes.join(", ")})` : ""}](${SITE_URL}/locations/${t.slug})`),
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
