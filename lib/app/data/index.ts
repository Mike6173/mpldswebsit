import "server-only";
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

/** The client a portal user is looking at (first linked client for now). */
export async function getPortalClient(viewer: Viewer): Promise<Client | null> {
  return (await listClients(viewer))[0] ?? null;
}
