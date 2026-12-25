import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import type { UserLayoutProfile } from "@/types/user";

export type { UserLayoutProfile, UserProfile } from "@/types/user";

/**
 * Retrieves the authenticated user's profile for layouts and server components.
 * Returns null if the user is unauthenticated or if an authentication error occurs.
 * Uses the verified Supabase server session via getUser() and queries Prisma for Profile.
 */
export async function getAuthenticatedProfile(): Promise<UserLayoutProfile | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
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
    console.error("Error retrieving authenticated profile:", error);
    return null;
  }
}
