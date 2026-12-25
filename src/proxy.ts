import { updateSession } from "@/lib/supabase/proxy";
import { type NextRequest, NextResponse } from "next/server";
import { isProtectedPath } from "@/lib/auth-redirects";

/**
 * Next.js Proxy (Edge/Middleware-compatible).
 *
 * Responsibilities:
 * - Refresh Supabase auth cookies via supabase.auth.getUser().
 * - Redirect unauthenticated requests on protected routes to /login.
 *
 * IMPORTANT: Do NOT import Prisma (`@/lib/db`) or any module that transitively
 * imports Prisma here, as Netlify's Next.js Runtime rejects native C++ addons
 * (`.prisma/client/libquery_engine-*.node`) in Middleware/Proxy bundles.
 *
 * Authoritative database-backed ADMIN/USER role authorization is enforced
 * fail-closed in Node.js layouts (`(app)/layout.tsx`, `(mentor)/layout.tsx`,
 * `admin/layout.tsx`), Server Components, and every Server Action.
 * User-editable auth metadata is never trusted for authorization.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Session Refresh & Cookie Sync using Supabase SSR utility.
  // Preserves refreshed Set-Cookie headers and validates the session via getUser().
  const { response: sessionResponse, user } = await updateSession(request);

  const createRedirectResponse = (targetPath: string): NextResponse => {
    const targetUrl = new URL(targetPath, request.url);
    const redirectResponse = NextResponse.redirect(targetUrl);
    sessionResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  };

  // 2. Unauthenticated access to protected routes -> Redirect to /login with safe next param.
  if (isProtectedPath(pathname) && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return createRedirectResponse(loginUrl.pathname + loginUrl.search);
  }

  // 3. Authenticated requests to protected routes pass through with synchronized
  // session cookies; authoritative DB role enforcement runs in Node.js layouts,
  // Server Components, and Server Actions.
  // Auth pages (/login, /register, etc.) are intentionally not blindly redirected
  // here because Proxy cannot verify the DB role without Prisma, avoiding
  // redirect loops if a database profile is missing or temporarily unavailable.
  return sessionResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - Public static extensions (.svg, .png, .jpg, .jpeg, .gif, .webp, .css, .js)
     * - auth/callback (explicitly exempt callback endpoint to avoid interception)
     */
    "/((?!_next/static|_next/image|favicon.ico|auth/callback|.*\\.(?:svg|png|jpg|jpeg|gif|webp|css|js)$).*)",
  ],
};
