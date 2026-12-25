import { getAuthenticatedProfile } from "@/lib/auth-profile";
import { SettingsClient } from "./SettingsClient";

export default async function SettingsPage() {
  const profile = await getAuthenticatedProfile();
  return <SettingsClient userProfile={profile} />;
}
