import { updateSession } from "@/lib/supabase/proxy";
import { prisma } from "@/lib/db";
import { type NextRequest, NextResponse } from "next/server";
import {
  isAdminPath,
  isUserPath,
  isAuthPath,
  isProtectedPath,
  getRolePermittedDestination,
  type UserRole,
} from "@/lib/auth-redirects";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Session Refresh & Cookie Sync using existing Supabase utility
  // We capture the response returned by updateSession to preserve refreshed Set-Cookie headers
  // and consume the verified user directly, avoiding redundant network round-trips.
  const { response: sessionResponse, user } = await updateSession(request);

  // Helper to construct a redirect response while preserving Set-Cookie headers from sessionResponse
  const createRedirectResponse = (targetPath: string): NextResponse => {
    const targetUrl = new URL(targetPath, request.url);
    const redirectResponse = NextResponse.redirect(targetUrl);
    // Copy all cookies from sessionResponse so refreshed session tokens aren't lost
    sessionResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  };

  // 2. Unauthenticated access to protected routes -> Redirect to /login with safe next param
  if (isProtectedPath(pathname) && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    return createRedirectResponse(loginUrl.pathname + loginUrl.search);
  }

  // 3. For authenticated users, determine the authoritative database role
  // only when the route requires role-based authorization or auth-page redirection.
  const needsRoleCheck =
    isProtectedPath(pathname) ||
    isAuthPath(pathname) ||
    isAdminPath(pathname) ||
    isUserPath(pathname);

  if (user && needsRoleCheck) {
    let userRole: UserRole | null = null;
    let dbLookupFailed = false;

    try {
      const profile = await prisma.profile.findUnique({
        where: { id: user.id },
        select: { role: true },
      });

      if (profile?.role === "ADMIN" || profile?.role === "USER") {
        userRole = profile.role as UserRole;
      }
    } catch (dbError) {
      console.error("Proxy: Failed to retrieve profile role for authorization:", dbError);
      dbLookupFailed = true;
    }

    // Fail closed: If visiting any protected route and the role cannot be verified from the database,
    // deny access safely. An unknown or unverifiable role must NEVER be assumed to be USER.
    if (isProtectedPath(pathname)) {
      if (dbLookupFailed || !userRole) {
        const loginUrl = new URL("/login", request.url);
        loginUrl.searchParams.set("error", "auth_verification_failed");
        return createRedirectResponse(loginUrl.pathname + loginUrl.search);
      }
    }

    // Authenticated user visiting auth pages (/login, /register, etc.)
    // If verified, redirect immediately to their role-permitted destination
    if (isAuthPath(pathname)) {
      if (userRole) {
        const nextParam = request.nextUrl.searchParams.get("next");
        const targetPath = getRolePermittedDestination(nextParam, userRole);
        return createRedirectResponse(targetPath);
      }
      // If role lookup failed on auth page, allow them to view auth page with clear context
      return sessionResponse;
    }

    // Strict Role Separation: ADMIN route protection
    // Only verified ADMIN accounts can access /admin or any /admin/* route
    if (isAdminPath(pathname)) {
      if (userRole !== "ADMIN") {
        return createRedirectResponse("/dashboard");
      }
    }

    // Strict Role Separation: USER route protection
    // Only verified USER accounts can access student routes
    // ADMIN accounts are strictly rejected and redirected to /admin
    if (isUserPath(pathname)) {
      if (userRole === "ADMIN") {
        return createRedirectResponse("/admin");
      }
      if (userRole !== "USER") {
        return createRedirectResponse("/login?error=auth_verification_failed");
      }
    }
  }

  // Allow request to proceed with synchronized session cookies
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
