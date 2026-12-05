"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/app/auth";
import { isDemoMode } from "@/lib/app/env";
import { listClients } from "@/lib/app/data";
import { createClientProfile } from "@/lib/app/data/clients";
import { supabaseServer } from "@/lib/app/supabase/server";
import { gsc, GSC_SECRET, siteLabel } from "@/lib/app/providers/gsc";
import { deleteSecret } from "@/lib/app/secrets";
import { syncAll } from "@/lib/app/jobs/gsc-sync";

export type GoogleState = { error?: string; message?: string };

async function ownedSites() {
  return new Set((await gsc().listSites()).map((s) => s.siteUrl));
}

function websiteFor(siteUrl: string) {
  return siteUrl.startsWith("sc-domain:") ? `https://${siteLabel(siteUrl)}` : siteUrl.replace(/\/$/, "");
}

/** Make client profiles for Search Console properties that aren't linked to one yet */
export async function importProperties(_: GoogleState, form: FormData): Promise<GoogleState> {
  const viewer = await requireAdmin();
  const wanted = form.getAll("site").map(String);
  if (!wanted.length) return { error: "Tick at least one site." };
  const owned = await ownedSites();
  const linked = new Set((await listClients(viewer)).map((c) => c.gsc_property).filter(Boolean));
  let made = 0;
  for (const siteUrl of wanted) {
    if (!owned.has(siteUrl) || linked.has(siteUrl)) continue;
    const c = await createClientProfile(viewer, { name: siteLabel(siteUrl), websiteUrl: websiteFor(siteUrl), industry: null });
    await setProperty(c.id, siteUrl);
    made++;
  }
  if (!isDemoMode() && made) after(() => syncAll().catch((e) => console.error("[gsc] sync after import failed", e)));
  revalidatePath("/admin/settings");
  revalidatePath("/admin/clients");
  return { message: made ? `Added ${made} client profile${made === 1 ? "" : "s"}. Their Search Console data is loading now (a minute or two).` : "Nothing new to add." };
}

async function setProperty(clientId: string, siteUrl: string | null) {
  if (isDemoMode()) {
    const { demoData } = await import("@/lib/app/demo");
    const c = (await demoData()).clients.find((x) => x.id === clientId);
    if (c) c.gsc_property = siteUrl;
    return;
  }
  const sb = await supabaseServer();
  const { error } = await sb.from("clients").update({ gsc_property: siteUrl }).eq("id", clientId);
  if (error) throw error;
}

/** Attach a property to an existing client profile (or detach with "") */
export async function linkProperty(form: FormData) {
  const viewer = await requireAdmin();
  const clientId = String(form.get("client_id") ?? "");
  const siteUrl = String(form.get("site") ?? "");
  if (!(await listClients(viewer)).some((c) => c.id === clientId)) return;
  if (siteUrl && !(await ownedSites()).has(siteUrl)) return;
  await setProperty(clientId, siteUrl || null);
  if (siteUrl && !isDemoMode()) after(() => syncAll(clientId).catch((e) => console.error("[gsc] sync after link failed", e)));
  revalidatePath("/admin/settings");
  revalidatePath("/admin/clients");
}

export async function syncNow(): Promise<GoogleState> {
  await requireAdmin();
  if (isDemoMode()) return { message: "Demo mode uses sample data, nothing to sync." };
  try {
    const r = await syncAll();
    revalidatePath("/admin", "layout");
    return r.failed.length
      ? { error: `Synced ${r.ok}. Failed: ${r.failed.map((f) => `${f.name} (${f.error})`).join("; ")}` }
      : { message: `Synced ${r.ok} site${r.ok === 1 ? "" : "s"}.` };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Sync failed." };
  }
}

export async function disconnectGoogle() {
  await requireAdmin();
  if (!isDemoMode()) await deleteSecret(GSC_SECRET);
  revalidatePath("/admin/settings");
}
