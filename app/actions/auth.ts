"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { DEMO_COOKIE, isDemoMode } from "@/lib/app/env";
import { demoViewer } from "@/lib/app/demo";
import { supabaseServer } from "@/lib/app/supabase/server";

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

  const sb = await supabaseServer();
  const { error } = await sb.auth.signInWithOtp({
    email: parsed.data.email,
    // Only people Mike already added can sign in
    options: { shouldCreateUser: false, emailRedirectTo: `${await origin()}/auth/callback` },
  });
  // Same message either way so the form does not reveal who is a client
  if (error && error.status !== 400 && error.status !== 422) return { error: "Something went wrong. Try again in a minute." };
  return { ok: true, message: "Check your email. If you have an account, a sign-in link is on its way." };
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
