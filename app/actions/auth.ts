"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { DEMO_COOKIE, REQUIRE_ADMIN_MFA, isDemoMode } from "@/lib/app/env";
import { getViewer } from "@/lib/app/auth";
import { sendAdminCode, verifyAdminCode } from "@/lib/app/admin-code";
import { demoViewer } from "@/lib/app/demo";
import { PORTAL_CLIENT_COOKIE } from "@/lib/app/data";
import { allowEmail } from "@/lib/app/email-throttle";
import { makePasswordLink } from "@/lib/app/password-link";
import { supabaseServer } from "@/lib/app/supabase/server";
import { supabaseAdmin } from "@/lib/app/supabase/admin";
import { sendEmail } from "@/lib/app/email/send";
import { createAccountEmail, resetPasswordEmail } from "@/lib/app/email/templates";

export type FormState = { ok?: boolean; error?: string; message?: string };

const emailSchema = z.email("Enter a valid email address.");
const signInSchema = z.object({ email: emailSchema, password: z.string().min(1, "Enter your password.") });
const passwordSchema = z
  .object({
    password: z.string().min(10, "Use at least 10 characters."),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "The two passwords don't match.", path: ["confirm"] });

async function homeFor(userId: string) {
  const sb = await supabaseServer();
  const { data: profile } = await sb.from("profiles").select("role").eq("user_id", userId).single();
  if (profile?.role !== "admin") return "/portal";
  if (!REQUIRE_ADMIN_MFA) return "/admin";
  // Admins then enter the 6-digit code we email them
  await sendAdminCode();
  return "/admin/verify";
}

/** Admin second step: check the emailed code */
export async function submitAdminCode(_: FormState, form: FormData): Promise<FormState> {
  const viewer = await getViewer();
  if (!viewer || viewer.role !== "admin") redirect("/login");
  const code = String(form.get("code") ?? "").replace(/\D/g, "");
  if (code.length !== 6) return { error: "Enter the 6 digits from the email." };
  const res = await verifyAdminCode(code);
  if (!res.ok) return { error: res.error };
  redirect("/admin");
}

/** Admin second step: email a new code */
export async function resendAdminCode(): Promise<FormState> {
  const viewer = await getViewer();
  if (!viewer || viewer.role !== "admin") redirect("/login");
  const r = await sendAdminCode();
  if (r === "wait") return { error: "Give it 30 seconds before asking for another code." };
  if (r === "limit") return { error: "Too many codes. Wait an hour, then sign in again." };
  if (r === "error") return { error: "Couldn't send a code. Sign in again." };
  return { message: "New code sent. Check your email." };
}

/** Everyone signs in with email and password. Mike creates client logins in the admin. */
export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const parsed = signInSchema.safeParse({ email: form.get("email"), password: form.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (isDemoMode()) return { error: "Password sign-in needs Supabase. Use a demo account below." };

  const sb = await supabaseServer();
  const { data, error } = await sb.auth.signInWithPassword({ email: parsed.data.email.toLowerCase(), password: parsed.data.password });
  if (error || !data.user) return { error: "That email and password don't match." };
  redirect(await homeFor(data.user.id));
}

/** "Forgot your password?" Same reply whether or not the email has a login. */
export async function requestPasswordReset(_: FormState, form: FormData): Promise<FormState> {
  const parsed = emailSchema.safeParse(form.get("email"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const email = parsed.data.toLowerCase();
  const sent = "If that email has a login, a reset link is on its way. Check your inbox.";
  if (isDemoMode()) return { ok: true, message: sent };

  const { data: profile } = await supabaseAdmin().from("profiles").select("user_id").ilike("email", email).maybeSingle();
  if (!profile) return { ok: true, message: sent };
  if (!(await allowEmail(email, "reset"))) return { ok: true, message: sent }; // one every few minutes
  const link = await makePasswordLink(email, "reset");
  if (!link) return { error: "Something went wrong. Try again in a minute." };
  const res = await sendEmail({ to: email, ...resetPasswordEmail({ link }) });
  if (!res.ok) return { error: "Something went wrong. Try again in a minute." };
  return { ok: true, message: sent };
}

/**
 * "Create account" on the login page: just an email. We make the login with no password and
 * email a link to create one. Same reply whether or not the email already has a login,
 * so nobody can use this to find out who our clients are.
 */
export async function createAccount(_: FormState, form: FormData): Promise<FormState> {
  if (String(form.get("website") ?? "")) return { ok: true, message: "" }; // spam trap
  const parsed = emailSchema.safeParse(form.get("email"));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const email = parsed.data.toLowerCase();
  const sent = `Check your email. The portal sent a link to ${email} to create your password.`;
  if (isDemoMode()) return { ok: true, message: sent };

  // Rate limited per address and per visitor. Same reply either way.
  if (!(await allowEmail(email, "create"))) return { ok: true, message: sent };
  const admin = supabaseAdmin();
  const { data: profile } = await admin.from("profiles").select("user_id, role").ilike("email", email).maybeSingle();
  if (profile?.role === "admin") return { ok: true, message: sent };
  if (profile) {
    // Already has a login: send a normal reset link instead
    const link = await makePasswordLink(email, "reset");
    if (link) await sendEmail({ to: email, ...resetPasswordEmail({ link }) });
    return { ok: true, message: sent };
  }
  const { error } = await admin.auth.admin.createUser({ email, email_confirm: true });
  if (error) return { error: "Couldn't create that account. Check the email and try again." };
  const link = await makePasswordLink(email, "create");
  const res = link ? await sendEmail({ to: email, ...createAccountEmail({ link }) }) : { ok: false };
  if (!res.ok) return { error: "The account was made but the email didn't send. Use \"Forgot your password?\" to get a new link." };
  return { ok: true, message: sent };
}

/**
 * Second half of a welcome or reset email. The emailed link only opens the form;
 * the token is used when they submit it, so email scanners that preview links can't burn it.
 */
export async function setPassword(_: FormState, form: FormData): Promise<FormState> {
  const tokenHash = String(form.get("token_hash") ?? "");
  const parsed = passwordSchema.safeParse({ password: form.get("password"), confirm: form.get("confirm") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (isDemoMode()) return form.get("kind") === "create" ? { ok: true, message: "Your password is saved." } : { error: "Setting a password needs Supabase." };

  const sb = await supabaseServer();
  const { data, error } = await sb.auth.verifyOtp({ token_hash: tokenHash, type: "recovery" });
  if (error || !data.user) {
    return { error: 'This link expired or was already used. Use "Forgot your password?" on the sign-in page to get a new one.' };
  }
  const { error: upd } = await sb.auth.updateUser({ password: parsed.data.password });
  if (upd) return { error: "Couldn't save that password. Try a longer one." };
  if (form.get("kind") === "create") {
    // New sign-ups go back to the login page and sign in with the new password
    await sb.auth.signOut();
    return { ok: true, message: "Your password is saved." };
  }
  redirect(await homeFor(data.user.id));
}

/** Portal: switch which of their client profiles a client is looking at */
export async function choosePortalClient(form: FormData) {
  const id = String(form.get("client_id") ?? "");
  (await cookies()).set(PORTAL_CLIENT_COOKIE, id, { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" });
  // getPortalClient ignores ids the viewer can't access, so no check needed here
  redirect("/portal");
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
  const jar = await cookies();
  jar.delete(PORTAL_CLIENT_COOKIE);
  if (isDemoMode()) {
    jar.delete(DEMO_COOKIE);
  } else {
    await (await supabaseServer()).auth.signOut();
  }
  redirect("/login");
}
