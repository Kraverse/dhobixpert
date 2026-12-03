import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getProtectedArea, hasRouteRoleAccess, signInRedirectPath } from "../auth/route-access";
import { getSupabasePublicConfig } from "./config";

export async function updateSession(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const area = getProtectedArea(path);

  let config: { url: string; key: string };
  try {
    config = getSupabasePublicConfig();
  } catch {
    if (path.startsWith("/api/admin") || path === "/api/orders") {
      return NextResponse.json(
        { error: "Authentication service is unavailable." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }

    if (!area) return NextResponse.next({ request });

    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/auth/login";
    redirectUrl.search = signInRedirectPath(path).split("?")[1] ?? "";
    return NextResponse.redirect(redirectUrl);
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(config.url, config.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  if (area && !user) {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/auth/login";
    redirectUrl.search = signInRedirectPath(path).split("?")[1] ?? "";
    return NextResponse.redirect(redirectUrl);
  }

  if (user && area) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (!hasRouteRoleAccess(area, profile?.role ?? null)) return NextResponse.redirect(new URL("/account", request.url));
  }

  return response;
}
