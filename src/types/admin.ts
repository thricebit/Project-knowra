export interface AdminUserListItem {
  id: string;
  email: string;
  displayName: string;
  username: string;
  bio: string | null;
  avatarUrl: string | null;
  role: "USER" | "ADMIN";
  createdAt: string;
  updatedAt: string;
  stats?: {
    xp: number;
    level: number;
    streak: number;
    longestStreak: number;
    reviewSuccessRate: number;
    lastActiveAt: string | null;
  } | null;
}

export interface AdminUserMetrics {
  totalUsers: number;
  adminUsers: number;
  regularUsers: number;
  newUsersLast30Days: number;
}

