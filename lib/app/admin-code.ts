import "server-only";
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { supabaseServer } from "@/lib/app/supabase/server";
import { supabaseAdmin } from "@/lib/app/supabase/admin";
import { sendEmail } from "@/lib/app/email/send";
import { adminCodeEmail } from "@/lib/app/email/templates";

// Admin second step: after the password, a 6-digit code goes to Mike's email.
// Each code belongs to one login session (the session_id in Supabase's token), lasts
// 10 minutes and allows 5 tries. Codes are stored hashed, in a table only the
// service role can touch (see the 20261205000001 migration).

const TTL_MS = 10 * 60 * 1000;
const MAX_TRIES = 5;
const RESEND_AFTER_MS = 30 * 1000;
/** Codes per login session, and new login sessions with a code per hour */
const MAX_SENDS = 4;
const MAX_SESSIONS_PER_HOUR = 5;

const hash = (code: string, sessionId: string) => createHash("sha256").update(`${sessionId}:${code}`).digest("hex");

async function currentSession(): Promise<{ sessionId: string; userId: string; email: string } | null> {
  const sb = await supabaseServer();
  const { data } = await sb.auth.getClaims();
  const c = data?.claims as { session_id?: string; sub?: string; email?: string } | undefined;
  if (!c?.session_id || !c.sub || !c.email) return null;
  return { sessionId: c.session_id, userId: c.sub, email: c.email };
}

/** True once this login session has entered the right code */
export async function adminCodeOk(): Promise<boolean> {
  const sb = await supabaseServer();
  const { data } = await sb.rpc("admin_code_ok");
  return data === true;
}

/** Email a fresh code. Caller must have checked the person is a signed-in admin. */
export async function sendAdminCode(): Promise<"sent" | "wait" | "limit" | "error"> {
  const s = await currentSession();
  if (!s) return "error";
  const db = supabaseAdmin();
  const { data: existing } = await db.from("admin_login_codes").select("created_at, verified_at, sends").eq("session_id", s.sessionId).maybeSingle();
  if (existing?.verified_at) return "sent";
  if (existing && Date.now() - new Date(existing.created_at).getTime() < RESEND_AFTER_MS) return "wait";
  // Caps on guessing: a few codes per session, a few sessions per hour
  if (existing && existing.sends >= MAX_SENDS) return "limit";
  if (!existing) {
    const { count } = await db
      .from("admin_login_codes")
      .select("session_id", { count: "exact", head: true })
      .eq("user_id", s.userId)
      .gte("created_at", new Date(Date.now() - 60 * 60 * 1000).toISOString());
    if ((count ?? 0) >= MAX_SESSIONS_PER_HOUR) return "limit";
  }

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const { error } = await db.from("admin_login_codes").upsert({
    session_id: s.sessionId,
    user_id: s.userId,
    code_hash: hash(code, s.sessionId),
    expires_at: new Date(Date.now() + TTL_MS).toISOString(),
    attempts: 0,
    sends: (existing?.sends ?? 0) + 1,
    verified_at: null,
    created_at: new Date().toISOString(),
  });
  if (error) return "error";
  const res = await sendEmail({ to: s.email, ...adminCodeEmail({ code }) });
  return res.ok ? "sent" : "error";
}

export async function verifyAdminCode(code: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const s = await currentSession();
  if (!s) return { ok: false, error: "Your sign-in expired. Sign in again." };
  const db = supabaseAdmin();
  const { data: row } = await db
    .from("admin_login_codes")
    .select("code_hash, expires_at, attempts, verified_at")
    .eq("session_id", s.sessionId)
    .eq("user_id", s.userId)
    .maybeSingle();
  if (!row) return { ok: false, error: "No code yet. Send yourself one." };
  if (row.verified_at) return { ok: true };
  if (new Date(row.expires_at).getTime() < Date.now()) return { ok: false, error: "That code expired. Send a new one." };
  if (row.attempts >= MAX_TRIES) return { ok: false, error: "Too many tries. Send a new code." };

  const a = Buffer.from(hash(code, s.sessionId));
  const b = Buffer.from(row.code_hash as string);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    await db.from("admin_login_codes").update({ attempts: row.attempts + 1 }).eq("session_id", s.sessionId);
    const left = MAX_TRIES - row.attempts - 1;
    return { ok: false, error: left > 0 ? `That code isn't right. ${left} ${left === 1 ? "try" : "tries"} left.` : "Too many tries. Send a new code." };
  }
  await db.from("admin_login_codes").update({ verified_at: new Date().toISOString() }).eq("session_id", s.sessionId);
  return { ok: true };
}

/**
 * Signing in with an emailed code already proves the admin has the inbox, so that
 * login session skips the second code. Called right after verifyOtp, with its token.
 */
export async function markAdminSessionVerified(accessToken: string): Promise<boolean> {
  try {
    const claims = JSON.parse(Buffer.from(accessToken.split(".")[1], "base64url").toString()) as { session_id?: string; sub?: string };
    if (!claims.session_id || !claims.sub) return false;
    const now = new Date().toISOString();
    const { error } = await supabaseAdmin().from("admin_login_codes").upsert({
      session_id: claims.session_id,
      user_id: claims.sub,
      code_hash: "email-code-sign-in",
      expires_at: now,
      attempts: 0,
      sends: 0,
      verified_at: now,
      created_at: now,
    });
    return !error;
  } catch {
    return false;
  }
}
