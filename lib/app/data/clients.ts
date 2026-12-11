import "server-only";
import { randomUUID } from "node:crypto";
import { isDemoMode } from "@/lib/app/env";
import { demoData } from "@/lib/app/demo";
import { supabaseServer } from "@/lib/app/supabase/server";
import { supabaseAdmin } from "@/lib/app/supabase/admin";
import type { Client, Viewer } from "@/lib/app/data/types";

// Admin side of client profiles: one profile per client website, and the
// people (emails) who can sign in to see it. A person can be on several profiles.

function assertAdmin(viewer: Viewer) {
  if (viewer.role !== "admin") throw new Error("Admins only");
}

export function normalizeUrl(input: string): { url: string; domain: string } | null {
  const raw = input.trim();
  if (!raw) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    if (!u.hostname.includes(".")) return null;
    const domain = u.hostname.replace(/^www\./, "").toLowerCase();
    return { url: `https://${u.hostname.toLowerCase()}`, domain };
  } catch {
    return null;
  }
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "client";

export async function createClientProfile(
  viewer: Viewer,
  input: { name: string; websiteUrl: string; industry: string | null },
): Promise<Client> {
  assertAdmin(viewer);
  const site = normalizeUrl(input.websiteUrl);
  if (!site) throw new Error("bad url");
  const s = slugify(input.name);
  const base = s === "new" ? "new-client" : s; // /admin/clients/new is the create page

  if (isDemoMode()) {
    const d = await demoData();
    let slug = base;
    for (let i = 2; d.clients.some((c) => c.slug === slug); i++) slug = `${base}-${i}`;
    const c: Client = {
      id: randomUUID(),
      name: input.name,
      slug,
      logo_url: null,
      website_url: site.url,
      industry: input.industry,
      service_area: [],
      gsc_property: null,
      gbp_location_id: null,
      status: "active",
      created_at: new Date().toISOString(),
    };
    d.clients.push(c);
    d.sites.push({ id: randomUUID(), client_id: c.id, domain: site.domain, stack: "other", repo_url: null, hosting: null, lead_key: randomUUID().replace(/-/g, "") });
    return c;
  }

  const sb = await supabaseServer();
  const { data: taken } = await sb.from("clients").select("slug").like("slug", `${base}%`);
  const used = new Set((taken ?? []).map((r) => r.slug as string));
  let slug = base;
  for (let i = 2; used.has(slug); i++) slug = `${base}-${i}`;

  const { data, error } = await sb
    .from("clients")
    .insert({ name: input.name, slug, website_url: site.url, industry: input.industry })
    .select()
    .single();
  if (error) throw error;
  const client = data as Client;
  await Promise.all([
    sb.from("clients_private").insert({ client_id: client.id }),
    sb.from("sites").insert({ client_id: client.id, domain: site.domain }),
  ]);
  return client;
}

export interface ClientLogin {
  userId: string;
  email: string;
  firstName: string;
  hasSignedIn: boolean;
}

/** Everyone who can sign in to see this client profile */
export async function listClientLogins(viewer: Viewer, clientId: string): Promise<ClientLogin[]> {
  assertAdmin(viewer);
  if (isDemoMode()) {
    return (await demoData()).clientUsers
      .filter((u) => u.client_id === clientId)
      .map((u) => ({ userId: u.user_id, email: u.email, firstName: u.first_name, hasSignedIn: true }));
  }
  const sb = await supabaseServer();
  const { data: links, error } = await sb.from("client_users").select("user_id, first_name").eq("client_id", clientId);
  if (error) throw error;
  if (!links?.length) return [];
  const { data: profiles } = await sb
    .from("profiles")
    .select("user_id, email")
    .in("user_id", links.map((l) => l.user_id));
  const admin = supabaseAdmin();
  return Promise.all(
    links.map(async (l) => {
      const { data } = await admin.auth.admin.getUserById(l.user_id as string);
      return {
        userId: l.user_id as string,
        email: (profiles ?? []).find((p) => p.user_id === l.user_id)?.email ?? data.user?.email ?? "",
        firstName: (l.first_name as string) ?? "",
        hasSignedIn: Boolean(data.user?.last_sign_in_at),
      };
    }),
  );
}

export type GrantResult = { ok: true; isNew: boolean; userId: string } | { ok: false; error: string };

/**
 * Give an email access to a client profile. Creates the login if it doesn't exist yet
 * (no password; the welcome email lets them set one). Uses the service role because
 * creating logins needs it; the caller must already be a checked admin.
 */
export async function grantClientAccess(
  viewer: Viewer,
  input: { clientId: string; email: string; firstName: string },
): Promise<GrantResult> {
  assertAdmin(viewer);
  const email = input.email.trim().toLowerCase();

  if (isDemoMode()) {
    const d = await demoData();
    const existing = d.clientUsers.find((u) => u.email === email);
    if (existing && d.clientUsers.some((u) => u.email === email && u.client_id === input.clientId))
      return { ok: false, error: "That email already has access to this profile." };
    const userId = existing?.user_id ?? randomUUID();
    d.clientUsers.push({ user_id: userId, client_id: input.clientId, first_name: input.firstName, full_name: input.firstName, email });
    return { ok: true, isNew: !existing, userId };
  }

  const admin = supabaseAdmin();
  const { data: profile } = await admin.from("profiles").select("user_id, role").ilike("email", email).maybeSingle();
  if (profile?.role === "admin") return { ok: false, error: "That's an admin login. Use the client's own email." };

  let userId = profile?.user_id as string | undefined;
  let isNew = false;
  if (!userId) {
    const { data, error } = await admin.auth.admin.createUser({ email, email_confirm: true, user_metadata: { full_name: input.firstName } });
    if (error || !data.user) return { ok: false, error: "Couldn't create that login. Check the email and try again." };
    userId = data.user.id;
    isNew = true;
  } else {
    const { data } = await admin.auth.admin.getUserById(userId);
    isNew = !data.user?.last_sign_in_at;
  }

  const { error } = await admin.from("client_users").insert({ user_id: userId, client_id: input.clientId, first_name: input.firstName });
  if (error?.code === "23505") return { ok: false, error: "That email already has access to this profile." };
  if (error) return { ok: false, error: "Couldn't add access. Try again." };
  return { ok: true, isNew, userId };
}

export async function revokeClientAccess(viewer: Viewer, clientId: string, userId: string): Promise<void> {
  assertAdmin(viewer);
  if (isDemoMode()) {
    const d = await demoData();
    d.clientUsers = d.clientUsers.filter((u) => !(u.client_id === clientId && u.user_id === userId));
    return;
  }
  const sb = await supabaseServer();
  const { error } = await sb.from("client_users").delete().eq("client_id", clientId).eq("user_id", userId);
  if (error) throw error;
}

export async function updateClientProfile(
  viewer: Viewer,
  id: string,
  input: { name: string; websiteUrl: string | null; industry: string | null; status: Client["status"]; serviceArea: string[] },
): Promise<void> {
  assertAdmin(viewer);
  const patch = { name: input.name, website_url: input.websiteUrl, industry: input.industry, status: input.status, service_area: input.serviceArea };
  if (isDemoMode()) {
    const c = (await demoData()).clients.find((x) => x.id === id);
    if (c) Object.assign(c, patch);
    return;
  }
  const sb = await supabaseServer();
  const { error } = await sb.from("clients").update(patch).eq("id", id);
  if (error) throw error;
}

export type AddDomainResult = { status: "added"; clientId: string; domain: string } | { status: "exists"; domain: string } | { status: "invalid" } | { status: "limit" };

/**
 * Portal: a client adds their own website. New domains get a prospect profile linked to them.
 * A domain that already has a profile is never handed over; Mike gets asked instead.
 * Checks live in the database function client_add_domain (security definer).
 */
export async function addOwnDomain(viewer: Viewer, raw: string): Promise<AddDomainResult> {
  if (viewer.role !== "client") throw new Error("Clients only");
  if (isDemoMode()) {
    const site = normalizeUrl(raw);
    if (!site || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(site.domain)) return { status: "invalid" };
    const d = await demoData();
    if (d.clientUsers.filter((u) => u.user_id === viewer.userId).length >= 10) return { status: "limit" };
    if (d.sites.some((x) => x.domain.replace(/^www\./, "") === site.domain)) return { status: "exists", domain: site.domain };
    const base = slugify(site.domain);
    let slug = base;
    for (let i = 2; d.clients.some((c) => c.slug === slug); i++) slug = `${base}-${i}`;
    const id = randomUUID();
    d.clients.push({ id, name: site.domain, slug, logo_url: null, website_url: `https://${site.domain}`, industry: null, service_area: [], gsc_property: null, gbp_location_id: null, status: "prospect", created_at: new Date().toISOString() });
    d.sites.push({ id: randomUUID(), client_id: id, domain: site.domain, stack: "other", repo_url: null, hosting: null, lead_key: randomUUID().replace(/-/g, "") });
    d.clientUsers.push({ user_id: viewer.userId, client_id: id, first_name: viewer.firstName, full_name: viewer.name, email: viewer.email });
    return { status: "added", clientId: id, domain: site.domain };
  }
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("client_add_domain", { p_domain: raw });
  if (error) throw error;
  const r = data as { status: string; client_id?: string; domain?: string };
  if (r.status === "added") return { status: "added", clientId: r.client_id!, domain: r.domain! };
  if (r.status === "exists") return { status: "exists", domain: r.domain! };
  return r.status === "limit" ? { status: "limit" } : { status: "invalid" };
}
