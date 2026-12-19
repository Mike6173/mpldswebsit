import { NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { supabaseAdmin } from "@/lib/app/supabase/admin";
import { isDemoMode } from "@/lib/app/env";
import { demoData } from "@/lib/app/demo";
import { MIKE_EMAIL, sendEmail } from "@/lib/app/email/send";
import { emailLayoutText } from "@/lib/app/email/lead";

// Public endpoint for client websites: their contact form posts here (HTML form or
// fetch with JSON) and it becomes a lead. Each site has its own secret lead_key
// (Admin, client page, Website lead form). Spam guard: a hidden "website" field
// that people leave empty, plus messages stuffed with links. Spam is kept in
// form_spam (the client's spam folder in the portal), never as a lead, and never emails.

const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

function sourceFrom(utm: string | null, referrer: string | null, gclid: string | null): string {
  if (gclid) return "paid";
  const s = `${utm ?? ""} ${referrer ?? ""}`.toLowerCase();
  if (/chatgpt|openai/.test(s)) return "chatgpt";
  if (/perplexity/.test(s)) return "perplexity";
  if (/gemini|bard/.test(s)) return "gemini";
  if (/gbp|google.?business|maps\.google|business\.google/.test(s)) return "gbp";
  if (/google/.test(s)) return "google_organic";
  if (/bing/.test(s)) return "bing";
  if (/facebook|fb\.|instagram/.test(s)) return "facebook";
  if (!s.trim()) return "direct";
  return "referral";
}

/** The redirect URL, only if it is http(s) on the client's own domain or one of its subdomains */
function safeRedirect(raw: string | null, domain: string): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    const host = u.hostname.toLowerCase();
    const d = domain.toLowerCase().replace(/^www\./, "");
    if ((u.protocol === "https:" || u.protocol === "http:") && (host === d || host.endsWith(`.${d}`))) return u.toString();
  } catch {}
  return null;
}

/** Most spam in the folder per site per hour. Past that, spam is dropped. */
const SPAM_PER_HOUR = 100;

/** Why a submission looks like spam, or null if it looks real */
function spamReason(honeypot: string | null, message: string | null): "honeypot" | "links" | null {
  if (honeypot) return "honeypot";
  if (message && (message.match(/https?:\/\/|www\./gi)?.length ?? 0) >= 3) return "links";
  return null;
}

const clip = (v: unknown, max = 2000) => {
  const t = typeof v === "string" ? v.trim() : "";
  return t ? t.slice(0, max) : null;
};

export async function POST(request: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const isJson = request.headers.get("content-type")?.includes("application/json");
  let body: Record<string, unknown> = {};
  try {
    body = isJson ? await request.json() : Object.fromEntries((await request.formData()).entries());
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400, headers: CORS });
  }
  const demo = isDemoMode() ? await demoData() : null;
  const db = demo ? null : supabaseAdmin();
  const site = demo
    ? (demo.sites.find((x) => x.lead_key === key) ?? null)
    : (await db!.from("sites").select("client_id, domain").eq("lead_key", key).maybeSingle()).data;
  if (!site) return NextResponse.json({ ok: false, error: "Unknown form key" }, { status: 404, headers: CORS });

  // Only send people back to the client's own website, never anywhere else
  const back = () => {
    const to = isJson ? null : safeRedirect(clip(body.redirect, 500), site.domain);
    return to ? NextResponse.redirect(to, { status: 303, headers: CORS }) : NextResponse.json({ ok: true }, { headers: CORS });
  };

  const name = clip(body.name, 200);
  const phone = clip(body.phone, 50);
  const email = clip(body.email, 200);
  const message = clip(body.message);
  const referrer = clip(body.referrer, 500) ?? request.headers.get("referer");
  const page = clip(body.page, 500) ?? referrer;

  const reason = spamReason(clip(body.website), message);
  if (reason) {
    // Into the spam folder, unless bots are pouring in (then drop quietly)
    const hour = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const spam = { client_id: site.client_id, received_at: new Date().toISOString(), name, email, phone, message, page, reason };
    if (demo) {
      const n = demo.formSpam.filter((x) => x.client_id === site.client_id && x.received_at >= hour).length;
      if (n < SPAM_PER_HOUR) demo.formSpam.unshift({ id: randomUUID(), ...spam });
    } else {
      const n = (await db!.from("form_spam").select("id", { count: "exact", head: true }).eq("client_id", site.client_id).gte("received_at", hour)).count ?? 0;
      if (n < SPAM_PER_HOUR) await db!.from("form_spam").insert(spam);
    }
    return back();
  }

  // Flood guard: past 20 form leads in 10 minutes for one site, drop quietly (no save, no email)
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const recent = demo
    ? demo.leads.filter((l) => l.client_id === site.client_id && l.type === "form" && l.occurred_at >= since).length
    : ((await db!.from("leads").select("id", { count: "exact", head: true }).eq("client_id", site.client_id).eq("type", "form").gte("occurred_at", since)).count ?? 0);
  if (recent >= 20) return back();

  if (!name && !phone && !email && !message) return NextResponse.json({ ok: false, error: "Empty form" }, { status: 400, headers: CORS });

  const lead = {
    client_id: site.client_id,
    type: "form",
    occurred_at: new Date().toISOString(),
    caller_name: name,
    caller_number: phone,
    email,
    message,
    caller_city: clip(body.city, 100),
    landing_page: page,
    utm_source: clip(body.utm_source, 200),
    utm_medium: clip(body.utm_medium, 200),
    utm_campaign: clip(body.utm_campaign, 200),
    utm_term: clip(body.utm_term, 200),
    utm_content: clip(body.utm_content, 200),
    gclid: clip(body.gclid, 300),
    source: sourceFrom(clip(body.utm_source), clip(body.first_referrer, 500) ?? null, clip(body.gclid)),
    status: "new",
  };
  let client: { name: string } | null;
  if (demo) {
    demo.leads.unshift({ id: randomUUID(), ...lead } as never);
    client = demo.clients.find((c) => c.id === site.client_id) ?? null;
  } else {
    const { error } = await db!.from("leads").insert(lead);
    if (error) return NextResponse.json({ ok: false, error: "Could not save" }, { status: 500, headers: CORS });
    client = (await db!.from("clients").select("name").eq("id", site.client_id).single()).data;
  }
  await sendEmail({ to: MIKE_EMAIL, ...emailLayoutText(client?.name ?? site.domain, { name, phone, email, message, source: lead.source }) }).catch(() => {});
  return back();
}
