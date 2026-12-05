import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/app/auth";
import { GSC_SCOPE, googleConfigured } from "@/lib/app/providers/gsc";

// Admin only: send Mike to Google to allow read-only Search Console access.
export async function GET(request: NextRequest) {
  await requireAdmin();
  if (!googleConfigured()) return NextResponse.redirect(new URL("/admin/settings?google=missing-keys", request.url));
  const state = randomBytes(24).toString("hex");
  (await cookies()).set("g_oauth_state", state, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/google", maxAge: 600 });
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: new URL("/api/google/callback", request.url).toString(),
    response_type: "code",
    scope: GSC_SCOPE,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  }).toString();
  return NextResponse.redirect(url);
}
