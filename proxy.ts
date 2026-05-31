/**
 * proxy.ts — Next.js 16 route proxy (replaces middleware.ts)
 * Runs before every matched request on the edge.
 *
 * Responsibilities:
 *  1. Refresh Supabase session cookies so they don't expire between requests.
 *  2. Protect /api/* routes — return 401 JSON if unauthenticated.
 *  3. Protect the root dashboard — redirect to /auth/login if unauthenticated.
 */

import { type NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "@/types/database";

export const config = {
  matcher: [
    /*
     * Match all paths except static files, images, and Next.js internals.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

export async function proxy(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // ── Skip auth if Supabase is not configured yet ──────────────
  // This lets the app run locally before credentials are set up.
  if (
    !supabaseUrl ||
    !supabaseKey ||
    supabaseUrl.includes("your-project") ||
    supabaseKey.includes("your-anon-key")
  ) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  // Build a Supabase client that can read/write cookies on this response
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh the session (rotates tokens if expired)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // ── Protect /api/* — return 401 JSON ────────────────────────
  if (pathname.startsWith("/api/") && !user) {
    return NextResponse.json(
      { data: null, error: { message: "Unauthorized", code: "UNAUTHORIZED" } },
      { status: 401 }
    );
  }

  // ── Protect dashboard root — redirect to login ───────────────
  const isAuthRoute = pathname.startsWith("/auth/");
  if (!user && !isAuthRoute) {
    const loginUrl = new URL("/auth/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // ── Redirect logged-in users away from auth pages ────────────
  if (user && isAuthRoute) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Set request headers so Layout and Route Handlers can read pathname and auth status without duplicate checks
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);
  requestHeaders.set("x-user-authenticated", user ? "true" : "false");

  // Create a new response with the request headers, copying over the cookies if any were set
  const nextResponse = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // Copy cookies from `response` (which might have session updates) to `nextResponse`
  response.cookies.getAll().forEach((cookie) => {
    nextResponse.cookies.set(cookie.name, cookie.value);
  });

  return nextResponse;
}
