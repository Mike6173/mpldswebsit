import "server-only";
import { cookies } from "next/headers";
import { isDemoMode } from "@/lib/app/env";
import { demoData } from "@/lib/app/demo";
import { supabaseServer } from "@/lib/app/supabase/server";
import type { Client, Viewer } from "@/lib/app/data/types";

/**
 * Data access. Every function takes the viewer and returns only what that
 * viewer may see. With Supabase, RLS enforces it; in demo mode we filter here
 * the same way. Screens never query tables directly.
 */

export async function listClients(viewer: Viewer): Promise<Client[]> {
  if (isDemoMode()) {
    const all = (await demoData()).clients;
    return viewer.role === "admin" ? all : all.filter((c) => viewer.clientIds.includes(c.id));
  }
  const sb = await supabaseServer();
  const { data, error } = await sb.from("clients").select("*").order("name");
  if (error) throw error;
  return data as Client[];
}

export async function getClientBySlug(viewer: Viewer, slug: string): Promise<Client | null> {
  return (await listClients(viewer)).find((c) => c.slug === slug) ?? null;
}

/** Cookie remembering which of their profiles a client is looking at */
export const PORTAL_CLIENT_COOKIE = "mplds_client";

/** The profile a portal user is looking at: the one they picked, else their first. */
export async function getPortalClient(viewer: Viewer): Promise<Client | null> {
  const mine = await listClients(viewer);
  const picked = (await cookies()).get(PORTAL_CLIENT_COOKIE)?.value;
  return mine.find((c) => c.id === picked) ?? mine[0] ?? null;
}
