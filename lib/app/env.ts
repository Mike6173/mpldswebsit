// Central place to read environment config. Server code only for the secrets.

// The Vercel Supabase integration is connected with the prefix "SB" so its POSTGRES_*
// variables don't collide with the website's Neon database. Hence NEXT_PUBLIC_SB_*.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SB_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SB_SUPABASE_ANON_KEY ?? "";

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

/**
 * Demo mode: no Supabase keys, so the app runs on in-memory seed data with a
 * pick-a-user sign-in. Never on in production unless DEMO_MODE=1 is set on purpose.
 */
export function isDemoMode(): boolean {
  if (isSupabaseConfigured()) return false;
  return process.env.NODE_ENV !== "production" || process.env.DEMO_MODE === "1";
}

/** Admins must enter a 6-digit code emailed to them after their password. Set REQUIRE_ADMIN_MFA=0 only for local testing. */
export const REQUIRE_ADMIN_MFA = process.env.REQUIRE_ADMIN_MFA !== "0";

export const DEMO_COOKIE = "mplds_demo";
