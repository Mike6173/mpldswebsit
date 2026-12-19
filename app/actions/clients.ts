"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { addWebsiteToAccount, createClientProfile, ensureLogin, grantClientAccess, listAccounts, listClientLogins, normalizeUrl, removeSignup, revokeClientAccess, updateClientProfile } from "@/lib/app/data/clients";
import { siteOrigin } from "@/lib/app/password-link";
import { sendEmail } from "@/lib/app/email/send";
import { accessAddedEmail, welcomeEmail } from "@/lib/app/email/templates";

export type AdminFormState = { error?: string; message?: string };

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter the business name.").max(120),
  website: z.string().trim().min(3, "Enter the website address."),
  industry: z.string().trim().max(80),
});

/** Admin: new client profile, one per website */
export async function createProfile(_: AdminFormState, form: FormData): Promise<AdminFormState> {
  const viewer = await requireAdmin();
  const parsed = profileSchema.safeParse({ name: form.get("name"), website: form.get("website"), industry: form.get("industry") ?? "" });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  if (!normalizeUrl(parsed.data.website)) return { error: "That doesn't look like a website address. Try something like bayshore.com." };
  let slug: string;
  try {
    const c = await createClientProfile(viewer, { name: parsed.data.name, websiteUrl: parsed.data.website, industry: parsed.data.industry || null });
    slug = c.slug;
  } catch (e) {
    console.error("[clients] create failed", e);
    return { error: "Couldn't save that profile. Try again." };
  }
  revalidatePath("/admin/clients");
  redirect(`/admin/clients/${slug}?new=1`);
}

const loginSchema = z.object({
  clientId: z.uuid(),
  firstName: z.string().trim().min(1, "Enter their first name.").max(60),
  email: z.email("Enter a valid email address."),
});

async function clientName(viewer: Awaited<ReturnType<typeof requireAdmin>>, id: string) {
  return (await listClients(viewer)).find((c) => c.id === id) ?? null;
}

/** Admin: give an email access to a profile and send the right email */
export async function addClientLogin(_: AdminFormState, form: FormData): Promise<AdminFormState> {
  const viewer = await requireAdmin();
  const parsed = loginSchema.safeParse({ clientId: form.get("client_id"), firstName: form.get("first_name"), email: form.get("email") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const client = await clientName(viewer, parsed.data.clientId);
  if (!client) return { error: "Couldn't find that profile." };
  const email = parsed.data.email.toLowerCase();

  const res = await grantClientAccess(viewer, { clientId: client.id, email, firstName: parsed.data.firstName });
  if (!res.ok) return { error: res.error };

  const loginUrl = `${await siteOrigin()}/login`;
  let message: string;
  if (res.isNew) {
    const sent = (await sendEmail({ to: email, ...welcomeEmail({ firstName: parsed.data.firstName, clientName: client.name, loginUrl }) })).ok;
    message = sent ? `Added. ${parsed.data.firstName} got a welcome email with how to sign in.` : "Added, but the welcome email didn't send. Use Resend welcome email.";
  } else {
    await sendEmail({ to: email, ...accessAddedEmail({ firstName: parsed.data.firstName, clientName: client.name, loginUrl }) });
    message = `Added. ${parsed.data.firstName} already has a login, so they'll see this profile next time they sign in.`;
  }
  revalidatePath(`/admin/clients/${client.slug}`);
  return { message };
}

/** Admin: send the welcome email again */
export async function resendWelcome(form: FormData) {
  const viewer = await requireAdmin();
  const clientId = String(form.get("client_id") ?? "");
  const userId = String(form.get("user_id") ?? "");
  const client = await clientName(viewer, clientId);
  if (!client) return;
  const login = (await listClientLogins(viewer, clientId)).find((l) => l.userId === userId);
  if (!login) return;
  await sendEmail({ to: login.email, ...welcomeEmail({ firstName: login.firstName, clientName: client.name, loginUrl: `${await siteOrigin()}/login` }) });
  revalidatePath(`/admin/clients/${client.slug}`);
}

/** Admin: take away someone's access to one profile (their login stays for any others) */
export async function removeClientLogin(form: FormData) {
  const viewer = await requireAdmin();
  const clientId = String(form.get("client_id") ?? "");
  const userId = String(form.get("user_id") ?? "");
  const client = await clientName(viewer, clientId);
  if (!client) return;
  await revokeClientAccess(viewer, clientId, userId);
  revalidatePath(`/admin/clients/${client.slug}`);
}

const editSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(2, "Enter the business name.").max(120),
  website: z.string().trim(),
  industry: z.string().trim().max(80),
  status: z.enum(["active", "paused", "prospect"]),
  area: z.string().trim().max(500),
});

/** Admin: rename a profile, fix its website, set status and towns served */
export async function editProfile(_: AdminFormState, form: FormData): Promise<AdminFormState> {
  const viewer = await requireAdmin();
  const parsed = editSchema.safeParse(Object.fromEntries(["id", "name", "website", "industry", "status", "area"].map((k) => [k, form.get(k) ?? ""])));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  const site = d.website ? normalizeUrl(d.website) : null;
  if (d.website && !site) return { error: "That doesn't look like a website address." };
  const client = (await listClients(viewer)).find((c) => c.id === d.id);
  if (!client) return { error: "Couldn't find that profile." };
  await updateClientProfile(viewer, d.id, {
    name: d.name,
    websiteUrl: site?.url ?? null,
    industry: d.industry || null,
    status: d.status,
    serviceArea: d.area.split(",").map((t) => t.trim()).filter(Boolean),
  });
  revalidatePath(`/admin/clients/${client.slug}`);
  revalidatePath("/admin/clients");
  return { message: "Saved." };
}

// All clients page -------------------------------------------------------------

const siteSchema = z.object({
  userId: z.uuid(),
  clientId: z.string().trim(),
  website: z.string().trim().max(200),
  firstName: z.string().trim().max(60),
});

/** Admin: approve a sign-up, or add another website to a client. Emails them either way. */
export async function addSiteToAccount(_: AdminFormState, form: FormData): Promise<AdminFormState> {
  const viewer = await requireAdmin();
  const parsed = siteSchema.safeParse({
    userId: form.get("user_id"),
    clientId: form.get("client_id") ?? "",
    website: form.get("website") ?? "",
    firstName: form.get("first_name") ?? "",
  });
  if (!parsed.success) return { error: "Pick a website or type a new address." };
  const d = parsed.data;
  if (!d.clientId && !d.website) return { error: "Pick a website or type a new address." };
  const res = await addWebsiteToAccount(viewer, { userId: d.userId, clientId: d.clientId || null, website: d.clientId ? null : d.website, firstName: d.firstName || null });
  if (!res.ok) return { error: res.error };
  const acct = (await listAccounts(viewer)).find((a) => a.userId === d.userId);
  const loginUrl = `${await siteOrigin()}/login`;
  const firstName = d.firstName || acct?.name.split(" ")[0] || "";
  if (acct?.email) {
    const mail = res.firstSite ? welcomeEmail({ firstName, clientName: res.clientName, loginUrl }) : accessAddedEmail({ firstName, clientName: res.clientName, loginUrl });
    await sendEmail({ to: acct.email, ...mail });
  }
  revalidatePath("/admin", "layout");
  const name = res.clientName.replace(/\.$/, "");
  return { message: res.firstSite ? `Approved. ${acct?.email ?? "They"} can now see ${name}.` : `Added ${name}.` };
}

const newClientSchema = z.object({
  email: z.email("Enter a valid email address."),
  firstName: z.string().trim().max(60),
  clientId: z.string().trim(),
  website: z.string().trim().max(200),
});

/** Admin: add a client by email and give them a website in one step */
export async function addClientAccount(_: AdminFormState, form: FormData): Promise<AdminFormState> {
  const viewer = await requireAdmin();
  const parsed = newClientSchema.safeParse({ email: form.get("email"), firstName: form.get("first_name") ?? "", clientId: form.get("client_id") ?? "", website: form.get("website") ?? "" });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;
  if (!d.clientId && !d.website) return { error: "Pick a website or type a new address." };
  const login = await ensureLogin(viewer, d.email, d.firstName);
  if (!login.ok) return { error: login.error };
  const f = new FormData();
  f.set("user_id", login.userId);
  f.set("client_id", d.clientId);
  f.set("website", d.website);
  f.set("first_name", d.firstName);
  return addSiteToAccount({}, f);
}

/** Admin: take one website away from a client */
export async function removeSiteFromAccount(form: FormData) {
  const viewer = await requireAdmin();
  const clientId = String(form.get("client_id") ?? "");
  const userId = String(form.get("user_id") ?? "");
  if (!(await listClients(viewer)).some((c) => c.id === clientId)) return;
  await revokeClientAccess(viewer, clientId, userId);
  revalidatePath("/admin", "layout");
}

/** Admin: delete a sign-up that has no websites */
export async function deleteSignup(form: FormData) {
  const viewer = await requireAdmin();
  await removeSignup(viewer, String(form.get("user_id") ?? ""));
  revalidatePath("/admin", "layout");
}
