"use client";
import { createBrowserClient } from "@supabase/ssr";

export function supabaseBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SB_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SB_SUPABASE_ANON_KEY!,
  );
}
