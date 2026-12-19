import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { ALL_SERVICE_PAGES } from "@/lib/services";
import { TOWNS, COUNTIES } from "@/lib/town-data";
import { INDUSTRIES, SOCIAL_INDUSTRIES } from "@/lib/industries";
import { getMarkdownPosts } from "@/lib/blog";

export default function sitemap(): MetadataRoute.Sitemap {
  // Only pages with a real edit date (guides) get lastModified. A build time
  // on every page would tell Google everything changed on each deploy.
  const page = (path: string, priority: number, lastModified?: Date) => ({
    url: `${SITE_URL}${path}`,
    ...(lastModified ? { lastModified } : {}),
    changeFrequency: "monthly" as const,
    priority,
  });
  return [
    page("", 1),
    ...ALL_SERVICE_PAGES.map((s) => page(`/services/${s.slug}`, 0.9)),
    ...INDUSTRIES.map((i) => page(`/services/web-design/${i.slug}`, 0.8)),
    ...SOCIAL_INDUSTRIES.map((i) => page(`/services/social-media/${i.slug}`, 0.6)),
    page("/services", 0.7),
    page("/portfolio", 0.8),
    page("/industries", 0.7),
    page("/locations", 0.7),
    ...COUNTIES.map((c) => page(`/locations/${c.slug}`, 0.7)),
    ...TOWNS.map((t) => page(`/locations/${t.slug}`, t.slug === "marlboro-nj" ? 0.9 : 0.7)),
    page("/blog", 0.6),
    page("/pricing", 0.9),
    ...getMarkdownPosts().map((p) => page(`/blog/${p.slug}`, 0.6, new Date(`${p.updatedIso ?? p.isoDate}T12:00:00Z`))),
    page("/about", 0.6),
    page("/contact", 0.7),
    page("/newsletter", 0.3),
    page("/privacy-policy", 0.2),
  ];
}
