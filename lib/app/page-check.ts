import "server-only";

// Free on-page check: fetch one public page and look at the basics Google reads.
// Admin only. Refuses private and local addresses so it can't be pointed inward.

export interface PageCheck {
  url: string;
  status: number;
  ms: number;
  title: string | null;
  description: string | null;
  h1: string[];
  canonical: string | null;
  noindex: boolean;
  words: number;
  images: number;
  imagesNoAlt: number;
  schemaTypes: string[];
  problems: string[];
}

const PRIVATE = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.|\[?::1\]?|.*\.local$|.*\.internal$)/i;

const text = (html: string) =>
  html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const attr = (tag: string, name: string) => tag.match(new RegExp(`${name}\\s*=\\s*["']([^"']*)["']`, "i"))?.[1] ?? null;
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();

export async function checkPage(raw: string): Promise<PageCheck | { error: string }> {
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return { error: "That doesn't look like a web address." };
  }
  if (!/^https?:$/.test(url.protocol) || PRIVATE.test(url.hostname)) return { error: "Only public websites can be checked." };

  const started = Date.now();
  let res: Response;
  try {
    res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(12000), headers: { "User-Agent": "Mozilla/5.0 (compatible; MPLDS page check)" } });
  } catch {
    return { error: "Couldn't reach that page. Check the address and try again." };
  }
  const ms = Date.now() - started;
  const html = (await res.text()).slice(0, 3_000_000);
  const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? html;
  const metas = head.match(/<meta[^>]+>/gi) ?? [];
  const meta = (n: string) => {
    const tag = metas.find((m) => attr(m, "name")?.toLowerCase() === n);
    return tag ? attr(tag, "content") : null;
  };
  const title = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1];
  const canonicalTag = (head.match(/<link[^>]+>/gi) ?? []).find((l) => attr(l, "rel")?.toLowerCase() === "canonical");
  const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => decode(text(m[1])));
  const imgs = html.match(/<img[^>]*>/gi) ?? [];
  const schemaTypes = [...html.matchAll(/"@type"\s*:\s*"([^"]+)"/g)].map((m) => m[1]);
  const body = html.match(/<body[\s\S]*<\/body>/i)?.[0] ?? html;
  const words = text(body).split(" ").filter(Boolean).length;
  const robots = (meta("robots") ?? "").toLowerCase();

  const r: PageCheck = {
    url: res.url,
    status: res.status,
    ms,
    title: title ? decode(text(title)) : null,
    description: meta("description") ? decode(meta("description")!) : null,
    h1,
    canonical: canonicalTag ? attr(canonicalTag, "href") : null,
    noindex: robots.includes("noindex") || (res.headers.get("x-robots-tag") ?? "").toLowerCase().includes("noindex"),
    words,
    images: imgs.length,
    imagesNoAlt: imgs.filter((i) => !/\balt\s*=\s*["'][^"']+["']/i.test(i)).length,
    schemaTypes: [...new Set(schemaTypes)].slice(0, 12),
    problems: [],
  };
  const p = r.problems;
  if (res.status >= 400) p.push(`The page answered with error ${res.status}.`);
  if (r.noindex) p.push("The page tells Google not to list it (noindex).");
  if (!r.title) p.push("No page title.");
  else if (r.title.length > 60) p.push(`Title is ${r.title.length} characters. Google cuts off around 60.`);
  else if (r.title.length < 25) p.push(`Title is only ${r.title.length} characters. Room to add the service and town.`);
  if (!r.description) p.push("No meta description, so Google writes its own snippet.");
  else if (r.description.length > 160) p.push(`Meta description is ${r.description.length} characters. Google shows about 155.`);
  if (r.h1.length === 0) p.push("No H1 heading.");
  if (r.h1.length > 1) p.push(`${r.h1.length} H1 headings. One is cleaner.`);
  if (!r.canonical) p.push("No canonical link.");
  if (r.words < 300) p.push(`Only about ${r.words} words of text. Thin pages rarely rank.`);
  if (r.imagesNoAlt) p.push(`${r.imagesNoAlt} of ${r.images} images have no alt text.`);
  if (!r.schemaTypes.some((t) => /LocalBusiness|Organization|Service|Plumber|Electrician|HomeAndConstructionBusiness|Contractor|Roofing|HVAC/i.test(t)))
    p.push("No business schema (LocalBusiness or similar) found.");
  if (ms > 3000) p.push(`Took ${(ms / 1000).toFixed(1)} seconds to load the HTML.`);
  return r;
}
