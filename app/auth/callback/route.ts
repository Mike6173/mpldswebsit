import { NextResponse, type NextRequest } from "next/server";
import { supabaseServer } from "@/lib/app/supabase/server";

// Magic-link landing: swap the code for a session, then send the user to their side.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const sb = await supabaseServer();
    const { data, error } = await sb.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const { data: profile } = await sb.from("profiles").select("role").eq("user_id", data.user.id).single();
      return NextResponse.redirect(new URL(profile?.role === "admin" ? "/admin" : "/portal", request.url));
    }
  }
  return NextResponse.redirect(new URL("/login?error=link", request.url));
}
