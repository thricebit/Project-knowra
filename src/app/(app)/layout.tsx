import { AppShell } from "@/components/layout/app/AppShell";
import { getAuthenticatedProfile } from "@/lib/auth-profile";
import { redirect } from "next/navigation";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getAuthenticatedProfile();

  if (!profile) {
    redirect("/login");
  }

  // Strict role separation: Only verified USER accounts can access student-facing layout
  if (profile.role !== "USER") {
    redirect("/admin");
  }

  return <AppShell user={profile}>{children}</AppShell>;
}
