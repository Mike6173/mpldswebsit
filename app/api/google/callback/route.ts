import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin } from "@/lib/app/auth";
import { GSC_SECRET } from "@/lib/app/providers/gsc";
import { setSecret } from "@/lib/app/secrets";

// Google sends Mike back here. Swap the code for a refresh token and store it encrypted.
export async function GET(request: NextRequest) {
  await requireAdmin();
  const back = (status: string) => NextResponse.redirect(new URL(`/admin/settings?google=${status}`, request.url));
  const jar = await cookies();
  const expected = jar.get("g_oauth_state")?.value;
  jar.delete({ name: "g_oauth_state", path: "/api/google" });
  const params = request.nextUrl.searchParams;
  if (params.get("error")) return back("cancelled");
  if (!expected || params.get("state") !== expected) return back("failed");

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: params.get("code") ?? "",
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: new URL("/api/google/callback", request.url).toString(),
      grant_type: "authorization_code",
    }),
  });
  if (!res.ok) return back("failed");
  const data = (await res.json()) as { refresh_token?: string };
  if (!data.refresh_token) return back("no-refresh");
  await setSecret(GSC_SECRET, data.refresh_token);
  return back("connected");
}
