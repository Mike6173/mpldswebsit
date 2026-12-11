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

export type AddDomainResult = { status: "mine"; clientId: string; domain: string } | { status: "pending"; domain: string; repeat: boolean } | { status: "invalid" } | { status: "limit" };

/**
 * Portal: a client asks to add their website. It waits for Mike to approve it in the admin,
 * so nobody can claim a business's site first. Every new request gets the same "pending"
 * answer, whether or not the site is already a client. Checks live in client_add_domain.
 */
export async function addOwnDomain(viewer: Viewer, raw: string): Promise<AddDomainResult> {
  if (viewer.role !== "client") throw new Error("Clients only");
  if (isDemoMode()) {
    const site = normalizeUrl(raw);
    if (!site || !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(site.domain)) return { status: "invalid" };
    const d = await demoData();
    const match = d.sites.find((x) => x.domain.replace(/^www\./, "") === site.domain);
    if (match && d.clientUsers.some((u) => u.user_id === viewer.userId && u.client_id === match.client_id)) return { status: "mine", clientId: match.client_id, domain: site.domain };
    if (d.domainRequests.some((r) => r.user_id === viewer.userId && r.domain === site.domain)) return { status: "pending", domain: site.domain, repeat: true };
    const pending = d.domainRequests.filter((r) => r.user_id === viewer.userId && r.status === "pending").length;
    if (d.clientUsers.filter((u) => u.user_id === viewer.userId).length + pending >= 10) return { status: "limit" };
    d.domainRequests.push({
      id: randomUUID(),
      user_id: viewer.userId,
      domain: site.domain,
      first_name: viewer.firstName || null,
      full_name: viewer.name,
      email: viewer.email,
      status: "pending",
      client_id: null,
      created_at: new Date().toISOString(),
      decided_at: null,
    });
    return { status: "pending", domain: site.domain, repeat: false };
  }
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("client_add_domain", { p_domain: raw });
  if (error) throw error;
  const r = data as { status: string; client_id?: string; domain?: string; repeat?: boolean };
  if (r.status === "mine") return { status: "mine", clientId: r.client_id!, domain: r.domain! };
  if (r.status === "pending") return { status: "pending", domain: r.domain!, repeat: !!r.repeat };
  return r.status === "limit" ? { status: "limit" } : { status: "invalid" };
}

export type DomainRequestRow = {
  id: string;
  domain: string;
  status: "pending" | "approved" | "declined";
  createdAt: string;
  email: string | null;
  name: string | null;
  /** Admin only: the profile that already has this website, if any */
  existing: { name: string; slug: string } | null;
};

/** Admin: every pending request. Client: their own pending requests. */
export async function listDomainRequests(viewer: Viewer): Promise<DomainRequestRow[]> {
  if (isDemoMode()) {
    const d = await demoData();
    return d.domainRequests
      .filter((r) => r.status === "pending" && (viewer.role === "admin" || r.user_id === viewer.userId))
      .map((r) => {
        const site = viewer.role === "admin" ? d.sites.find((s) => s.domain.replace(/^www\./, "") === r.domain) : undefined;
        const c = site && d.clients.find((x) => x.id === site.client_id);
        return { id: r.id, domain: r.domain, status: r.status, createdAt: r.created_at, email: r.email, name: r.full_name, existing: c ? { name: c.name, slug: c.slug } : null };
      });
  }
  const sb = await supabaseServer();
  let q = sb.from("domain_requests").select("id, user_id, domain, status, created_at").eq("status", "pending").order("created_at");
  if (viewer.role !== "admin") q = q.eq("user_id", viewer.userId);
  const { data, error } = await q;
  if (error) throw error;
  const rows = data ?? [];
  if (viewer.role !== "admin" || rows.length === 0) {
    return rows.map((r) => ({ id: r.id, domain: r.domain, status: r.status, createdAt: r.created_at, email: null, name: null, existing: null }));
  }
  const userIds = [...new Set(rows.map((r) => r.user_id as string))];
  const domains = rows.flatMap((r) => [r.domain as string, `www.${r.domain}`]);
  const [{ data: people }, { data: sites }] = await Promise.all([
    sb.from("profiles").select("user_id, full_name, email").in("user_id", userIds),
    sb.from("sites").select("domain, clients(name, slug)").in("domain", domains),
  ]);
  return rows.map((r) => {
    const p = people?.find((x) => x.user_id === r.user_id);
    const s = sites?.find((x) => (x.domain as string).replace(/^www\./, "") === r.domain);
    const c = s?.clients as unknown as { name: string; slug: string } | null | undefined;
    return { id: r.id, domain: r.domain, status: r.status, createdAt: r.created_at, email: p?.email ?? null, name: p?.full_name ?? null, existing: c ? { name: c.name, slug: c.slug } : null };
  });
}

/** Admin: approve a request. Links the login to the site's profile (a new prospect profile if the site is new). */
export async function approveDomainRequest(viewer: Viewer, id: string): Promise<string> {
  assertAdmin(viewer);
  if (isDemoMode()) {
    const d = await demoData();
    const r = d.domainRequests.find((x) => x.id === id);
    if (!r) throw new Error("Request not found");
    let cid = d.sites.find((s) => s.domain.replace(/^www\./, "") === r.domain)?.client_id;
    if (!cid) {
      const base = slugify(r.domain);
      let slug = base;
      for (let i = 2; d.clients.some((c) => c.slug === slug); i++) slug = `${base}-${i}`;
      cid = randomUUID();
      d.clients.push({ id: cid, name: r.domain, slug, logo_url: null, website_url: `https://${r.domain}`, industry: null, service_area: [], gsc_property: null, gbp_location_id: null, status: "prospect", created_at: new Date().toISOString() });
      d.sites.push({ id: randomUUID(), client_id: cid, domain: r.domain, stack: "other", repo_url: null, hosting: null, lead_key: randomUUID().replace(/-/g, "") });
    }
    if (!d.clientUsers.some((u) => u.user_id === r.user_id && u.client_id === cid)) {
      d.clientUsers.push({ user_id: r.user_id, client_id: cid, first_name: r.first_name ?? "", full_name: r.full_name ?? "", email: r.email ?? "" });
    }
    Object.assign(r, { status: "approved", client_id: cid, decided_at: new Date().toISOString() });
    return cid;
  }
  const sb = await supabaseServer();
  const { data, error } = await sb.rpc("admin_approve_domain", { p_request: id });
  if (error) throw error;
  return data as string;
}

/** Admin: decline a request. The person is not told who owns the site. */
export async function declineDomainRequest(viewer: Viewer, id: string): Promise<void> {
  assertAdmin(viewer);
  if (isDemoMode()) {
    const r = (await demoData()).domainRequests.find((x) => x.id === id);
    if (r) Object.assign(r, { status: "declined", decided_at: new Date().toISOString() });
    return;
  }
  const sb = await supabaseServer();
  const { error } = await sb.from("domain_requests").update({ status: "declined", decided_at: new Date().toISOString() }).eq("id", id);
  if (error) throw error;
}
