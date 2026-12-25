import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import type { UserLayoutProfile } from "@/types/user";
import type { User } from "@supabase/supabase-js";

export type { UserLayoutProfile, UserProfile } from "@/types/user";

export interface AuthenticatedProfile extends UserLayoutProfile {
  id: string;
  role: string;
}

function isDynamicServerUsageError(error: unknown): boolean {
  return Boolean(
    error &&
      typeof error === "object" &&
      "digest" in error &&
      error.digest === "DYNAMIC_SERVER_USAGE"
  );
}

/**
 * Per-request memoized Supabase Auth user lookup.
 * Strictly scoped to the current server request via React.cache();
 * never cached across users or across requests.
 */
export const getAuthenticatedUser = cache(async (): Promise<User | null> => {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    return user;
  } catch (error) {
    if (isDynamicServerUsageError(error)) {
      throw error;
    }
    console.error("Error retrieving authenticated Supabase user:", error);
    return null;
  }
});

/**
 * Retrieves the authenticated user's profile for layouts and server components.
 * Memoized per-request via React.cache() so Layout and Page share a single
 * Supabase Auth + Prisma Profile lookup per HTTP request.
 * Returns null if unauthenticated, missing profile, or on error (fail-closed).
 */
export const getAuthenticatedProfile = cache(
  async (): Promise<AuthenticatedProfile | null> => {
    try {
      const user = await getAuthenticatedUser();
      if (!user) {
        return null;
      }

      const profile = await prisma.profile.findUnique({
        where: { id: user.id },
        select: {
          id: true,
          displayName: true,
          username: true,
          email: true,
          bio: true,
          avatarUrl: true,
          role: true,
          createdAt: true,
        },
      });

      if (profile) {
        return {
          id: profile.id,
          displayName:
            profile.displayName ||
            (user.user_metadata?.name as string) ||
            (user.user_metadata?.full_name as string) ||
            "User",
          username:
            profile.username ||
            (user.user_metadata?.username as string) ||
            user.email?.split("@")[0] ||
            "user",
          email: profile.email || user.email || "",
          bio: profile.bio || null,
          avatarUrl: profile.avatarUrl || null,
          role: profile.role,
          createdAt: profile.createdAt.toISOString(),
        };
      }

      // Fail closed: If database profile record is missing, do not synthesize an assumed USER role
      return null;
    } catch (error) {
      if (isDynamicServerUsageError(error)) {
        throw error;
      }
      console.error("Error retrieving authenticated profile:", error);
      return null;
    }
  }
);
