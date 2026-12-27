import { createServerClient } from "@supabase/ssr";
import type { EmailOtpType } from "@supabase/supabase-js";
import { prisma } from "@/lib/db";
import {
  getRolePermittedDestination,
  getSafeRelativePath,
  normalizePathname,
  type UserRole,
} from "@/lib/auth-redirects";
import { type NextRequest, NextResponse } from "next/server";

const ALLOWED_OTP_TYPES = new Set<EmailOtpType>([
  "signup",
  "invite",
  "magiclink",
  "recovery",
  "email_change",
  "email",
]);

function isResetPasswordDestination(next: string | null): boolean {
  const safeRelative = getSafeRelativePath(next);
  if (!safeRelative) {
    return false;
  }

  try {
    const parsed = new URL(safeRelative, "http://localhost");
    return normalizePathname(parsed.pathname) === "/reset-password";
  } catch {
    return false;
  }
}

/**
 * Supabase Auth Callback Route Handler.
 * Supports both:
 * - PKCE authorization code flow (`?code=...&next=...`)
 * - Token hash OTP flow (`?token_hash=...&type=...&next=...`) for cross-browser email links
 *
 * Explicitly attaches all cookie updates written by Supabase SSR directly onto the
 * returned NextResponse.redirect() so session cookies persist across redirects
 * in both local Next.js and Netlify OpenNext runtimes.
 *
 * Enforces authoritative DB-backed role verification (fail-closed):
 * - Recovery flows (`type=recovery` or validated `next=/reset-password`) route
 *   verified USER and ADMIN accounts to /reset-password.
 * - All other flows enforce strict role separation via getRolePermittedDestination().
 */
export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const tokenHash = requestUrl.searchParams.get("token_hash");
  const rawType = requestUrl.searchParams.get("type");
  const next = requestUrl.searchParams.get("next");

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    const loginUrl = new URL("/login", requestUrl.origin);
    loginUrl.searchParams.set("error", "auth_callback_failed");
    const response = NextResponse.redirect(loginUrl);
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  const pendingCookies: Array<{
    name: string;
    value: string;
    options?: Parameters<NextResponse["cookies"]["set"]>[2];
  }> = [];

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        const merged = new Map<string, string>();
        request.cookies.getAll().forEach((cookie) => {
          merged.set(cookie.name, cookie.value);
        });
        pendingCookies.forEach((cookie) => {
          if (cookie.options?.maxAge === 0 || cookie.value === "") {
            merged.delete(cookie.name);
          } else {
            merged.set(cookie.name, cookie.value);
          }
        });
        return Array.from(merged.entries()).map(([name, value]) => ({
          name,
          value,
        }));
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value, options }) => {
          const existingIndex = pendingCookies.findIndex((c) => c.name === name);
          if (existingIndex >= 0) {
            pendingCookies[existingIndex] = { name, value, options };
          } else {
            pendingCookies.push({ name, value, options });
          }
        });
      },
    },
  });

  const redirectWithCookies = (targetUrl: URL): NextResponse => {
    const response = NextResponse.redirect(targetUrl);
    response.headers.set("Cache-Control", "no-store");
    pendingCookies.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, options);
    });
    return response;
  };

  let verifiedAccessToken: string | null = null;
  let verifiedOtpType: EmailOtpType | null = null;

  if (tokenHash && rawType && ALLOWED_OTP_TYPES.has(rawType as EmailOtpType)) {
    const otpType = rawType as EmailOtpType;
    const { data, error } = await supabase.auth.verifyOtp({
      type: otpType,
      token_hash: tokenHash,
    });

    if (!error && data.session?.access_token) {
      verifiedAccessToken = data.session.access_token;
      verifiedOtpType = otpType;
    }
  } else if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.session?.access_token) {
      verifiedAccessToken = data.session.access_token;
    }
  }

  if (verifiedAccessToken) {
    // Re-verify the fresh access token against Supabase Auth and look up DB role
    let userRole: UserRole | null = null;
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser(verifiedAccessToken);

    if (!userError && user) {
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
      // Fail closed: clear the session and never assume USER or ADMIN
      await supabase.auth.signOut({ scope: "local" });
      const loginUrl = new URL("/login", requestUrl.origin);
      loginUrl.searchParams.set("error", "auth_verification_failed");
      return redirectWithCookies(loginUrl);
    }

    const isRecoveryFlow =
      verifiedOtpType === "recovery" ||
      (verifiedOtpType === null && isResetPasswordDestination(next));

    const targetPath = isRecoveryFlow
      ? "/reset-password"
      : getRolePermittedDestination(next, userRole);

    return redirectWithCookies(new URL(targetPath, requestUrl.origin));
  }

  // Missing parameters, invalid/expired code or token hash, or exchange failure
  const loginUrl = new URL("/login", requestUrl.origin);
  loginUrl.searchParams.set("error", "auth_callback_failed");
  return redirectWithCookies(loginUrl);
}
