import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { AdminUsersClient } from "./AdminUsersClient";
import type { AdminUserListItem, AdminUserMetrics } from "@/types/admin";

export const metadata = {
  title: "User Directory | Knowra Admin",
  description: "Manage registered users, roles, and profiles.",
};

function computeUserMetrics(
  users: Array<{ role: Role; createdAt: Date }>
): AdminUserMetrics {
  const threshold = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const totalUsers = users.length;
  const adminUsers = users.filter((u) => u.role === Role.ADMIN).length;
  const regularUsers = users.filter((u) => u.role === Role.USER).length;
  const newUsersLast30Days = users.filter(
    (u) => u.createdAt >= threshold
  ).length;

  return {
    totalUsers,
    adminUsers,
    regularUsers,
    newUsersLast30Days,
  };
}

export default async function AdminUsersPage() {
  const supabase = await createClient();
  const {
    data: { user: currentUser },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !currentUser) {
    redirect("/login");
  }

  // Independent server-side administrator authorization verification
  const currentProfile = await prisma.profile.findUnique({
    where: { id: currentUser.id },
    select: { role: true },
  });

  if (!currentProfile || currentProfile.role !== Role.ADMIN) {
    redirect("/dashboard");
  }

  // Fetch all registered users with their learning stats
  const users = await prisma.profile.findMany({
    select: {
      id: true,
      email: true,
      displayName: true,
      username: true,
      bio: true,
      avatarUrl: true,
      role: true,
      createdAt: true,
      updatedAt: true,
      stats: {
        select: {
          xp: true,
          level: true,
          streak: true,
          longestStreak: true,
          reviewSuccessRate: true,
          lastActiveAt: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const metrics = computeUserMetrics(users);

  const serializedUsers: AdminUserListItem[] = users.map((u) => ({
    id: u.id,
    email: u.email,
    displayName: u.displayName,
    username: u.username,
    bio: u.bio,
    avatarUrl: u.avatarUrl,
    role: u.role,
    createdAt: u.createdAt.toISOString(),
    updatedAt: u.updatedAt.toISOString(),
    stats: u.stats
      ? {
          xp: u.stats.xp,
          level: u.stats.level,
          streak: u.stats.streak,
          longestStreak: u.stats.longestStreak,
          reviewSuccessRate: u.stats.reviewSuccessRate,
          lastActiveAt: u.stats.lastActiveAt
            ? u.stats.lastActiveAt.toISOString()
            : null,
        }
      : null,
  }));

  return (
    <AdminUsersClient
      users={serializedUsers}
      metrics={metrics}
      currentAdminId={currentUser.id}
    />
  );
}
