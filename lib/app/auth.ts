import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_COOKIE, REQUIRE_ADMIN_MFA, isDemoMode } from "@/lib/app/env";
import { demoViewer } from "@/lib/app/demo";
import { supabaseServer } from "@/lib/app/supabase/server";
import type { Viewer } from "@/lib/app/data/types";

/** The signed-in person for this request, or null. Cached per request. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  if (isDemoMode()) {
    return await demoViewer((await cookies()).get(DEMO_COOKIE)?.value);
  }
  const sb = await supabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return null;
  const [{ data: profile }, { data: links }] = await Promise.all([
    sb.from("profiles").select("role, full_name").eq("user_id", user.id).single(),
    sb.from("client_users").select("client_id, first_name").eq("user_id", user.id),
  ]);
  const name = profile?.full_name ?? user.email ?? "there";
  return {
    userId: user.id,
    role: profile?.role === "admin" ? "admin" : "client",
    name,
    firstName: links?.[0]?.first_name ?? name.split(" ")[0],
    email: user.email ?? "",
    clientIds: (links ?? []).map((l) => l.client_id as string),
    demo: false,
  };
});

/** For pages and actions: a signed-in admin, or redirect. The proxy checks too; this is the second lock. */
export async function requireAdmin(): Promise<Viewer> {
  const v = await getViewer();
  if (!v) redirect("/login");
  if (v.role !== "admin") redirect("/portal");
  if (!v.demo && REQUIRE_ADMIN_MFA) {
    const { data } = await (await supabaseServer()).auth.mfa.getAuthenticatorAssuranceLevel();
    if (data?.currentLevel !== "aal2") redirect("/admin/mfa");
  }
  return v;
}

export async function requireClient(): Promise<Viewer> {
  const v = await getViewer();
  if (!v) redirect("/login");
  if (v.role === "admin") redirect("/admin");
  return v;
}
