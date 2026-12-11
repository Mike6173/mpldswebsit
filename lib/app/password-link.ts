import "server-only";
import { headers } from "next/headers";
import { isDemoMode } from "@/lib/app/env";
import { supabaseAdmin } from "@/lib/app/supabase/admin";

// Kept out of "use server" files on purpose: anything exported from those can be
// called from the browser, and this hands out a link that sets someone's password.

export async function siteOrigin() {
  const h = await headers();
  return h.get("origin") ?? `https://${h.get("host")}`;
}

/** One-hour set-password link for an existing login. Only call after checking who asked. */
export async function makePasswordLink(email: string, kind: "welcome" | "reset" | "create"): Promise<string | null> {
  if (isDemoMode()) return `${await siteOrigin()}/auth/set-password?token_hash=demo&kind=${kind}`;
  const { data, error } = await supabaseAdmin().auth.admin.generateLink({ type: "recovery", email });
  if (error || !data.properties?.hashed_token) return null;
  return `${await siteOrigin()}/auth/set-password?token_hash=${encodeURIComponent(data.properties.hashed_token)}&kind=${kind}`;
}
