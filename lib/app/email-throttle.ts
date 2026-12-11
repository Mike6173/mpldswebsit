import "server-only";
import { headers } from "next/headers";
import { isDemoMode } from "@/lib/app/env";
import { supabaseAdmin } from "@/lib/app/supabase/admin";

// Rate limits for emails that public forms can trigger. Keeps a bot from flooding
// someone's inbox or burning the sending quota. Uses the auth_email_log table.

const PER_EMAIL_MS = 5 * 60 * 1000; // one email per address per 5 minutes, per kind
const PER_IP_HOUR = 10;
const ALL_HOUR = 200;

/** True if this email may go out now. Records it when it does. */
export async function allowEmail(email: string, kind: string): Promise<boolean> {
  if (isDemoMode()) return true;
  const h = await headers();
  const ip = (h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "").trim() || null;
  const db = supabaseAdmin();
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const [byEmail, byIp, all] = await Promise.all([
    db.from("auth_email_log").select("id", { count: "exact", head: true }).eq("email", email).eq("kind", kind).gte("created_at", new Date(Date.now() - PER_EMAIL_MS).toISOString()),
    ip ? db.from("auth_email_log").select("id", { count: "exact", head: true }).eq("ip", ip).gte("created_at", hourAgo) : Promise.resolve({ count: 0 }),
    db.from("auth_email_log").select("id", { count: "exact", head: true }).gte("created_at", hourAgo),
  ]);
  if ((byEmail.count ?? 0) > 0 || (byIp.count ?? 0) >= PER_IP_HOUR || (all.count ?? 0) >= ALL_HOUR) return false;
  await db.from("auth_email_log").insert({ email, ip, kind });
  return true;
}
