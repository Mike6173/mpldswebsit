import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/app/env";

/**
 * Service-role client. Bypasses RLS, so use it only for jobs, webhooks and
 * secrets, never with input you have not checked, and never in client code.
 */
export function supabaseAdmin() {
  const key = process.env.SB_SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SB_SUPABASE_SERVICE_ROLE_KEY is not set");
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
