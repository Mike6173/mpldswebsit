import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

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

/** True for loopback, private, link-local, CGNAT, unique-local and other non-public addresses */
function privateIp(ip: string): boolean {
  let a = ip.toLowerCase();
  const mapped = a.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) a = mapped[1];
  if (isIP(a) === 4) {
    const [p, q] = a.split(".").map(Number);
    return p === 0 || p === 10 || p === 127 || p >= 224 || (p === 100 && q >= 64 && q <= 127) || (p === 169 && q === 254) || (p === 172 && q >= 16 && q <= 31) || (p === 192 && q === 168) || (p === 198 && (q === 18 || q === 19));
  }
  // IPv6: anything not global unicast (2000::/3) is refused, and so are mapped or NAT64 forms
  return !/^[23]/.test(a) || a.startsWith("2001:db8") || a.startsWith("64:ff9b") || a.includes("::ffff:");
}

/** Resolve the host and make sure every address it points to is public */
async function publicHost(hostname: string): Promise<boolean> {
  const h = hostname.replace(/^\[|\]$/g, "");
  if (!h || /(^localhost$|\.local$|\.internal$|\.localhost$)/i.test(h)) return false;
  try {
    const addrs = isIP(h) ? [{ address: h }] : await lookup(h, { all: true, verbatim: true });
    return addrs.length > 0 && addrs.every((x) => !privateIp(x.address));
  } catch {
    return false;
  }
}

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
  const started = Date.now();
  let res: Response | null = null;
  // Follow redirects by hand so every hop is checked, not just the first address
  for (let hop = 0; hop < 6; hop++) {
    if (!/^https?:$/.test(url.protocol) || !(await publicHost(url.hostname))) return { error: "Only public websites can be checked." };
    try {
      res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(12000), headers: { "User-Agent": "Mozilla/5.0 (compatible; MPLDS page check)" } });
    } catch {
      return { error: "Couldn't reach that page. Check the address and try again." };
    }
    const next = res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
    if (!next) break;
    url = new URL(next, url);
    res = null;
  }
  if (!res) return { error: "That page redirects too many times." };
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
    url: url.toString(),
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
