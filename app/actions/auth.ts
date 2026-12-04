"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { DEMO_COOKIE, isDemoMode } from "@/lib/app/env";
import { demoViewer } from "@/lib/app/demo";
import { supabaseServer } from "@/lib/app/supabase/server";
import { supabaseAdmin } from "@/lib/app/supabase/admin";
import { sendEmail } from "@/lib/app/email/send";
import { signInEmail } from "@/lib/app/email/templates";

export type FormState = { ok?: boolean; error?: string; message?: string };

const emailSchema = z.object({ email: z.email("Enter a valid email address.") });
const adminSchema = z.object({ email: z.email("Enter a valid email address."), password: z.string().min(8, "Password is too short.") });

async function origin() {
  const h = await headers();
  return h.get("origin") ?? `https://${h.get("host")}`;
}

/** Clients sign in with a one-time link sent to their email. */
export async function sendMagicLink(_: FormState, form: FormData): Promise<FormState> {
  const parsed = emailSchema.safeParse({ email: form.get("email") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (isDemoMode()) return { error: "Email sign-in needs Supabase. Use a demo account below." };

  const email = parsed.data.email.toLowerCase();
  const sent = "Check your email. If you have an account, a sign-in link is on its way.";

  // Preferred path: make the link ourselves and send it through Resend with Mike's branding.
  if (process.env.SB_SUPABASE_SERVICE_ROLE_KEY) {
    const admin = supabaseAdmin();
    // Only people Mike already added can sign in. Same reply either way so the form
    // does not reveal who is a client.
    const { data: profile } = await admin.from("profiles").select("user_id").ilike("email", email).maybeSingle();
    if (!profile) return { ok: true, message: sent };
    const { data, error } = await admin.auth.admin.generateLink({ type: "magiclink", email });
    if (error || !data.properties?.hashed_token) return { error: "Something went wrong. Try again in a minute." };
    const link = `${await origin()}/auth/confirm?token_hash=${encodeURIComponent(data.properties.hashed_token)}`;
    const res = await sendEmail({ to: email, ...signInEmail(link) });
    if (!res.ok) return { error: "Something went wrong. Try again in a minute." };
    return { ok: true, message: sent };
  }

  // Fallback: Supabase's own mailer (rate limited, team addresses only).
  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: `${await origin()}/auth/callback` },
  });
  if (error && error.status !== 400 && error.status !== 422) return { error: "Something went wrong. Try again in a minute." };
  return { ok: true, message: sent };
}

/**
 * Second half of the emailed link. The link opens a page with a button, and only the
 * button press uses up the token, so email scanners that preview links can't burn it.
 */
export async function confirmSignIn(form: FormData) {
  const tokenHash = String(form.get("token_hash") ?? "");
  if (!tokenHash) redirect("/login?error=link");
  const sb = await supabaseServer();
  const { data, error } = await sb.auth.verifyOtp({ token_hash: tokenHash, type: "email" });
  if (error || !data.user) redirect("/login?error=link");
  const { data: profile } = await sb.from("profiles").select("role").eq("user_id", data.user.id).single();
  redirect(profile?.role === "admin" ? "/admin" : "/portal");
}

/** Mike signs in with email and password, then the authenticator app (see /admin/mfa). */
export async function signInAdmin(_: FormState, form: FormData): Promise<FormState> {
  const parsed = adminSchema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (isDemoMode()) return { error: "Password sign-in needs Supabase. Use a demo account below." };

  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithPassword(parsed.data);
  if (error) return { error: "That email and password don't match." };
  redirect("/admin");
}

export async function demoSignIn(form: FormData) {
  if (!isDemoMode()) throw new Error("Demo sign-in is off");
  const who = String(form.get("who") ?? "");
  const viewer = await demoViewer(who);
  if (!viewer) throw new Error("Unknown demo user");
  (await cookies()).set(DEMO_COOKIE, who, { httpOnly: true, sameSite: "lax", path: "/" });
  redirect(viewer.role === "admin" ? "/admin" : "/portal");
}

export async function signOut() {
  if (isDemoMode()) {
    (await cookies()).delete(DEMO_COOKIE);
  } else {
    await (await supabaseServer()).auth.signOut();
  }
  redirect("/login");
}
