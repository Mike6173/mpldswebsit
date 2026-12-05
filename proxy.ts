import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { DEMO_COOKIE, REQUIRE_ADMIN_MFA, SUPABASE_ANON_KEY, SUPABASE_URL, isDemoMode } from "@/lib/app/env";

// Next.js allows one proxy file, so it handles both:
//   /dashboard           the old SEO dashboard, HTTP Basic Auth (DASHBOARD_PASSWORD)
//   /portal and /admin   the client portal and admin console, Supabase sign-in and roles
export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/dashboard")) return dashboardAuth(request);
  return appAuth(request);
}

// Password-protects the internal SEO dashboard with HTTP Basic Auth.
// Username: anything. Password: DASHBOARD_PASSWORD env var.
function dashboardAuth(request: NextRequest) {
  const password = process.env.DASHBOARD_PASSWORD;
  if (!password) {
    return new NextResponse("Dashboard disabled: set DASHBOARD_PASSWORD in Vercel.", { status: 503 });
  }

  const auth = request.headers.get("authorization") ?? "";
  if (auth.startsWith("Basic ")) {
    const decoded = atob(auth.slice(6));
    if (decoded.slice(decoded.indexOf(":") + 1) === password) return NextResponse.next();
  }

  return new NextResponse("Authentication required", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="MPLDS Dashboard"' },
  });
}

// First lock on /portal and /admin. Pages check again (requireAdmin / requireClient)
// and Supabase RLS is the last lock on the data itself.
async function appAuth(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const wantsAdmin = path.startsWith("/admin");
  const go = (to: string) => NextResponse.redirect(new URL(to, request.url));

  if (isDemoMode()) {
    const who = request.cookies.get(DEMO_COOKIE)?.value;
    if (!who) return go("/login");
    const isAdmin = who === "admin";
    if (wantsAdmin && !isAdmin) return go("/portal");
    if (!wantsAdmin && isAdmin) return go("/admin");
    return NextResponse.next();
  }

  // Supabase: refresh the session cookie and check the role
  let response = NextResponse.next({ request });
  const sb = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return go("/login");

  const { data: profile } = await sb.from("profiles").select("role").eq("user_id", user.id).single();
  const isAdmin = profile?.role === "admin";
  if (wantsAdmin && !isAdmin) return go("/portal");
  if (!wantsAdmin && isAdmin) return go("/admin");

  // Second step: the 6-digit code emailed to Mike (lib/app/admin-code.ts)
  if (wantsAdmin && REQUIRE_ADMIN_MFA && !path.startsWith("/admin/verify")) {
    const { data: ok } = await sb.rpc("admin_code_ok");
    if (ok !== true) return go("/admin/verify");
  }

  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/portal/:path*", "/admin/:path*"],
};
