/**
 * Authentication and Role-Based Route Boundaries for Knowra
 * Enforces strict bidirectional isolation between student (USER) and administrator (ADMIN) domains.
 */

export type UserRole = "USER" | "ADMIN";

export const USER_ROUTE_PREFIXES = [
  "/dashboard",
  "/learn",
  "/subjects",
  "/review",
  "/mentor",
  "/profile",
  "/settings",
] as const;

export const ADMIN_ROUTE_PREFIX = "/admin" as const;

export const AUTH_ROUTE_PREFIXES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
] as const;

/**
 * Normalizes a URL pathname by stripping trailing slashes (except the root '/').
 */
export function normalizePathname(pathname: string): string {
  const trimmed = pathname.trim();
  if (trimmed.length > 1 && trimmed.endsWith("/")) {
    return trimmed.replace(/\/+$/, "");
  }
  return trimmed || "/";
}

/**
 * Returns true if the pathname targets the ADMIN application area.
 * Accurately isolates exact '/admin' or nested '/admin/...' paths while
 * rejecting false-positives such as '/administer' or '/admin-tools'.
 */
export function isAdminPath(pathname: string): boolean {
  const normalized = normalizePathname(pathname);
  return normalized === ADMIN_ROUTE_PREFIX || normalized.startsWith(`${ADMIN_ROUTE_PREFIX}/`);
}

/**
 * Returns true if the pathname targets the student (USER) application area.
 * Accurately isolates student paths while rejecting substrings or unrelated routes.
 */
export function isUserPath(pathname: string): boolean {
  const normalized = normalizePathname(pathname);
  return USER_ROUTE_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

/**
 * Returns true if the pathname targets an authentication page.
 */
export function isAuthPath(pathname: string): boolean {
  const normalized = normalizePathname(pathname);
  return AUTH_ROUTE_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  );
}

/**
 * Returns true if the pathname requires authentication (either USER or ADMIN).
 */
export function isProtectedPath(pathname: string): boolean {
  return isAdminPath(pathname) || isUserPath(pathname);
}

/**
 * Returns the default home landing route for a specific user role.
 */
export function getDefaultPathForRole(role: UserRole): string {
  return role === "ADMIN" ? "/admin" : "/dashboard";
}

/**
 * Validates and sanitizes an untrusted redirect candidate string.
 * Disallows external origins, protocol-relative URLs (//evil.com),
 * backslash evasions (/\evil.com), and non-HTTP protocols.
 * Preserves safe pathname, search query parameters, and hash fragments.
 * Returns null if the candidate is unsafe or malformed.
 */
export function getSafeRelativePath(candidate: string | null | undefined): string | null {
  if (!candidate) {
    return null;
  }

  const trimmed = candidate.trim();

  // Must begin with a single slash, not double slash or backslash
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return null;
  }

  try {
    const dummyOrigin = "http://localhost";
    const parsed = new URL(trimmed, dummyOrigin);

    // Verify same origin
    if (parsed.origin !== dummyOrigin) {
      return null;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

/**
 * Resolves and validates a post-authentication redirect destination against
 * the user's verified database role.
 *
 * Rules:
 * - ADMIN accounts must land on '/admin' by default and can ONLY navigate to '/admin' or '/admin/*'.
 *   Any request for student or auth routes is rejected and returns '/admin'.
 * - USER accounts must land on '/dashboard' by default and can NEVER navigate to '/admin' or '/admin/*'.
 *   Any request for admin or auth routes is rejected and returns '/dashboard'.
 * - Any unsafe, external, or malformed candidate string falls back to the role's default landing page.
 */
export function getRolePermittedDestination(
  candidate: string | null | undefined,
  role: UserRole
): string {
  const defaultDestination = getDefaultPathForRole(role);
  const safeRelative = getSafeRelativePath(candidate);

  if (!safeRelative) {
    return defaultDestination;
  }

  try {
    const parsed = new URL(safeRelative, "http://localhost");
    const targetPathname = parsed.pathname;

    if (role === "ADMIN") {
      // Admins are strictly confined to the admin area
      if (isAdminPath(targetPathname)) {
        return safeRelative;
      }
      return "/admin";
    }

    if (role === "USER") {
      // Students are strictly barred from the admin area and auth pages
      if (isAdminPath(targetPathname) || isAuthPath(targetPathname)) {
        return "/dashboard";
      }

      // Permitted for students: student routes and public routes (e.g. '/')
      return safeRelative;
    }

    return defaultDestination;
  } catch {
    return defaultDestination;
  }
}

