import { getAuthenticatedProfile } from "@/lib/auth-profile";
import { ProfileClient } from "./ProfileClient";

export default async function ProfilePage() {
  const profile = await getAuthenticatedProfile();
  return <ProfileClient userProfile={profile} />;
}
