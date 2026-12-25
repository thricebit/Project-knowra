import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { getRolePermittedDestination, type UserRole } from "@/lib/auth-redirects";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Supabase Auth Callback Route Handler.
 * Exchanges authorization code for session cookies (handles email confirmations,
 * magic links, and password recovery redirects).
 *
 * Enforces strict role separation:
 * - ADMIN accounts redirect to /admin (or requested /admin/* next param).
 * - USER accounts redirect to /dashboard (or requested student next param).
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Session established; query authoritative database role
      let userRole: UserRole | null = null;
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        try {
          const profile = await prisma.profile.findUnique({
            where: { id: user.id },
            select: { role: true },
          });
          if (profile?.role === "ADMIN" || profile?.role === "USER") {
            userRole = profile.role as UserRole;
          }
        } catch (dbError) {
          console.error("Auth callback: database profile lookup failed:", dbError);
        }
      }

      if (!userRole) {
        // Fail closed: Do not guess USER or ADMIN if lookup fails or profile is missing
        await supabase.auth.signOut();
        const loginUrl = new URL("/login", requestUrl.origin);
        loginUrl.searchParams.set("error", "auth_verification_failed");
        return NextResponse.redirect(loginUrl);
      }

      // Validate destination against permitted route area
      const targetPath = getRolePermittedDestination(next, userRole);
      return NextResponse.redirect(new URL(targetPath, requestUrl.origin));
    }
  }

  // If code is missing or exchange failed, redirect to login with a generic error indicator
  const loginUrl = new URL("/login", requestUrl.origin);
  loginUrl.searchParams.set("error", "auth_callback_failed");

  return NextResponse.redirect(loginUrl);
}
