import "server-only";
import { randomUUID } from "node:crypto";
import { isDemoMode } from "@/lib/app/env";
import { demoData } from "@/lib/app/demo";
import { supabaseServer } from "@/lib/app/supabase/server";
import { supabaseAdmin } from "@/lib/app/supabase/admin";
import { listClients } from "@/lib/app/data";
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

// All clients: every login and the websites it can see ---------------------------

export interface AccountSite {
  clientId: string;
  name: string;
  slug: string;
  domain: string | null;
}

export interface AccountRow {
  userId: string;
  email: string;
  name: string;
  createdAt: string;
  lastSignIn: string | null;
  sites: AccountSite[];
  /** Domains they asked for in the portal that Mike hasn't decided on */
  asked: { id: string; domain: string }[];
}

/** Admin: every client login, newest first. Logins with no websites are waiting for approval. */
export async function listAccounts(viewer: Viewer): Promise<AccountRow[]> {
  assertAdmin(viewer);
  if (isDemoMode()) {
    const d = await demoData();
    const byUser = new Map<string, AccountRow>();
    const siteOf = (clientId: string): AccountSite | null => {
      const c = d.clients.find((x) => x.id === clientId);
      return c ? { clientId: c.id, name: c.name, slug: c.slug, domain: d.sites.find((x) => x.client_id === c.id)?.domain ?? null } : null;
    };
    for (const s of d.signups) byUser.set(s.user_id, { userId: s.user_id, email: s.email, name: "", createdAt: s.created_at, lastSignIn: s.created_at, sites: [], asked: [] });
    for (const u of d.clientUsers) {
      const row = byUser.get(u.user_id) ?? { userId: u.user_id, email: u.email, name: u.full_name, createdAt: d.anchor, lastSignIn: d.anchor, sites: [], asked: [] };
      if (!row.name) row.name = u.full_name;
      const site = siteOf(u.client_id);
      if (site && !row.sites.some((x) => x.clientId === site.clientId)) row.sites.push(site);
      byUser.set(u.user_id, row);
    }
    for (const r of d.domainRequests.filter((x) => x.status === "pending")) {
      const row = byUser.get(r.user_id) ?? { userId: r.user_id, email: r.email ?? "", name: r.full_name ?? "", createdAt: r.created_at, lastSignIn: r.created_at, sites: [], asked: [] };
      row.asked.push({ id: r.id, domain: r.domain });
      byUser.set(r.user_id, row);
    }
    return [...byUser.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const admin = supabaseAdmin();
  const [{ data: users }, { data: profiles }, { data: links }, { data: clients }, { data: sites }, { data: asks }] = await Promise.all([
    admin.auth.admin.listUsers({ perPage: 1000 }),
    admin.from("profiles").select("user_id, role, full_name, email"),
    admin.from("client_users").select("user_id, client_id, first_name"),
    admin.from("clients").select("id, name, slug"),
    admin.from("sites").select("client_id, domain"),
    admin.from("domain_requests").select("id, user_id, domain").eq("status", "pending"),
  ]);
  const role = new Map((profiles ?? []).map((p) => [p.user_id as string, p]));
  return (users?.users ?? [])
    .filter((u) => role.get(u.id)?.role !== "admin")
    .map((u) => {
      const mine = (links ?? []).filter((l) => l.user_id === u.id);
      return {
        userId: u.id,
        email: u.email ?? (role.get(u.id)?.email as string) ?? "",
        name: (role.get(u.id)?.full_name as string) || (mine[0]?.first_name as string) || "",
        createdAt: u.created_at,
        lastSignIn: u.last_sign_in_at ?? null,
        sites: mine.flatMap((l) => {
          const c = (clients ?? []).find((x) => x.id === l.client_id);
          return c ? [{ clientId: c.id as string, name: c.name as string, slug: c.slug as string, domain: ((sites ?? []).find((x) => x.client_id === c.id)?.domain as string) ?? null }] : [];
        }),
        asked: (asks ?? []).filter((a) => a.user_id === u.id).map((a) => ({ id: a.id as string, domain: a.domain as string })),
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Logins waiting for Mike: they confirmed their email but see no website yet */
export const isWaiting = (a: AccountRow) => a.sites.length === 0 && (Boolean(a.lastSignIn) || a.asked.length > 0);

/** Find the profile for a domain, or make a new one named after it */
async function profileForWebsite(viewer: Viewer, website: string): Promise<{ id: string; name: string; isNew: boolean } | null> {
  const site = normalizeUrl(website);
  if (!site) return null;
  if (isDemoMode()) {
    const d = await demoData();
    const hit = d.sites.find((x) => x.domain.replace(/^www\./, "") === site.domain);
    const c = hit && d.clients.find((x) => x.id === hit.client_id);
    if (c) return { id: c.id, name: c.name, isNew: false };
  } else {
    const sb = await supabaseServer();
    const { data: hit } = await sb.from("sites").select("client_id, clients(name)").in("domain", [site.domain, `www.${site.domain}`]).limit(1).maybeSingle();
    if (hit) return { id: hit.client_id as string, name: ((hit.clients as unknown as { name: string } | null)?.name as string) ?? site.domain, isNew: false };
  }
  const c = await createClientProfile(viewer, { name: site.domain, websiteUrl: site.url, industry: null });
  return { id: c.id, name: c.name, isNew: true };
}

export type AddSiteResult = { ok: true; clientName: string; firstSite: boolean } | { ok: false; error: string };

/**
 * Admin: connect a website to a login. Pick an existing profile, or type an address
 * (an existing profile for that domain is reused, otherwise a new one is made).
 * Also closes any matching "add a domain" request from that person.
 */
export async function addWebsiteToAccount(
  viewer: Viewer,
  input: { userId: string; clientId: string | null; website: string | null; firstName: string | null },
): Promise<AddSiteResult> {
  assertAdmin(viewer);
  const accounts = await listAccounts(viewer);
  const acct = accounts.find((a) => a.userId === input.userId);
  if (!acct) return { ok: false, error: "Couldn't find that login." };

  let target: { id: string; name: string } | null = null;
  if (input.clientId) {
    const c = (await listClients(viewer)).find((x) => x.id === input.clientId);
    if (c) target = { id: c.id, name: c.name };
  } else if (input.website) {
    target = await profileForWebsite(viewer, input.website);
    if (!target) return { ok: false, error: "That doesn't look like a website address. Try something like bayshore.com." };
  }
  if (!target) return { ok: false, error: "Pick a website or type a new address." };
  if (acct.sites.some((x) => x.clientId === target.id)) return { ok: false, error: `They can already see ${target.name}.` };

  const firstName = input.firstName?.trim() || acct.name.split(" ")[0] || "";
  if (isDemoMode()) {
    const d = await demoData();
    d.clientUsers.push({ user_id: acct.userId, client_id: target.id, first_name: firstName, full_name: acct.name || firstName, email: acct.email });
    d.signups = d.signups.filter((x) => x.user_id !== acct.userId);
    const domain = d.sites.find((x) => x.client_id === target.id)?.domain;
    for (const r of d.domainRequests) if (r.user_id === acct.userId && r.domain === domain && r.status === "pending") Object.assign(r, { status: "approved", client_id: target.id, decided_at: new Date().toISOString() });
  } else {
    const sb = await supabaseServer();
    const { error } = await sb.from("client_users").insert({ user_id: acct.userId, client_id: target.id, first_name: firstName || null });
    if (error && error.code !== "23505") return { ok: false, error: "Couldn't connect that website. Try again." };
    const { data: dom } = await sb.from("sites").select("domain").eq("client_id", target.id);
    const domains = (dom ?? []).map((x) => (x.domain as string).replace(/^www\./, ""));
    const done = acct.asked.filter((a) => domains.includes(a.domain)).map((a) => a.id);
    if (done.length) await sb.from("domain_requests").update({ status: "approved", client_id: target.id, decided_at: new Date().toISOString() }).in("id", done);
  }
  return { ok: true, clientName: target.name, firstSite: acct.sites.length === 0 };
}

/** Admin: delete a sign-up that never got a website (spam, typo, wrong person) */
export async function removeSignup(viewer: Viewer, userId: string): Promise<boolean> {
  assertAdmin(viewer);
  const acct = (await listAccounts(viewer)).find((a) => a.userId === userId);
  if (!acct || acct.sites.length) return false;
  if (isDemoMode()) {
    const d = await demoData();
    d.signups = d.signups.filter((x) => x.user_id !== userId);
    d.domainRequests = d.domainRequests.filter((x) => x.user_id !== userId);
    return true;
  }
  const { error } = await supabaseAdmin().auth.admin.deleteUser(userId);
  return !error;
}

/** Admin: find or make a client login for an email (no password; they sign in with a code) */
export async function ensureLogin(viewer: Viewer, email: string, firstName: string): Promise<{ ok: true; userId: string } | { ok: false; error: string }> {
  assertAdmin(viewer);
  const e = email.trim().toLowerCase();
  if (isDemoMode()) {
    const d = await demoData();
    const known = d.clientUsers.find((u) => u.email === e)?.user_id ?? d.signups.find((s) => s.email === e)?.user_id;
    if (known) return { ok: true, userId: known };
    const userId = randomUUID();
    d.signups.push({ user_id: userId, email: e, created_at: new Date().toISOString() });
    return { ok: true, userId };
  }
  const admin = supabaseAdmin();
  const { data: profile } = await admin.from("profiles").select("user_id, role").ilike("email", e).maybeSingle();
  if (profile?.role === "admin") return { ok: false, error: "That's an admin login. Use the client's own email." };
  if (profile) return { ok: true, userId: profile.user_id as string };
  const { data, error } = await admin.auth.admin.createUser({ email: e, email_confirm: true, user_metadata: { full_name: firstName } });
  if (error || !data.user) return { ok: false, error: "Couldn't create that login. Check the email and try again." };
  return { ok: true, userId: data.user.id };
}
