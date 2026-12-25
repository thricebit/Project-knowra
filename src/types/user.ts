export interface UserLayoutProfile {
  id?: string;
  displayName: string;
  username?: string;
  email: string;
  bio?: string | null;
  avatarUrl: string | null;
  role?: string;
  createdAt?: string;
}

export type UserProfile = UserLayoutProfile;
