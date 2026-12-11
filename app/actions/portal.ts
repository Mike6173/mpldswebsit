"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireClient } from "@/lib/app/auth";
import { PORTAL_CLIENT_COOKIE } from "@/lib/app/data";
import { addOwnDomain, type AddDomainResult } from "@/lib/app/data/clients";
import { MIKE_EMAIL, sendEmail } from "@/lib/app/email/send";
import { domainAddedEmail } from "@/lib/app/email/templates";
import { allowEmail } from "@/lib/app/email-throttle";
import { siteOrigin } from "@/lib/app/password-link";

export type DomainState = { error?: string; message?: string };

/** Portal: "Add a domain" */
export async function addDomain(_: DomainState, form: FormData): Promise<DomainState> {
  const viewer = await requireClient();
  const raw = String(form.get("domain") ?? "").trim();
  if (!raw) return { error: "Type your website, like yourbusiness.com." };
  let r: AddDomainResult;
  try {
    r = await addOwnDomain(viewer, raw);
  } catch (e) {
    console.error("[portal] add domain failed", e);
    return { error: "That didn't save. Try again in a minute." };
  }
  if (r.status === "invalid") return { error: "That doesn't look like a website. Try something like yourbusiness.com." };
  if (r.status === "limit") return { error: "You've hit the limit of 10 websites. Call or text Mike to add more." };
  if (r.status === "mine") {
    (await cookies()).set(PORTAL_CLIENT_COOKIE, r.clientId, { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production" });
    redirect("/portal");
  }
  if (!r.repeat) {
    const who = viewer.name && viewer.name !== viewer.email ? `${viewer.name} (${viewer.email})` : viewer.email;
    const admin = `${await siteOrigin()}/admin`;
    // At most one email to Mike per person and website every few minutes
    if (await allowEmail(`${viewer.email}|${r.domain}`, "domain")) await sendEmail({ to: MIKE_EMAIL, ...domainAddedEmail({ who, domain: r.domain, link: admin }) });
  }
  // Same answer for every site, so the form never shows who is already a client
  revalidatePath("/portal", "layout");
  return { message: `Thanks. Mike will check ${r.domain} and connect it to your login, usually within a day.` };
}
