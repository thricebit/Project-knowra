import { AdminShell } from "@/components/layout/admin/AdminShell";
import { getAuthenticatedProfile } from "@/lib/auth-profile";
import { redirect } from "next/navigation";

/**
 * AdminLayout — Server Component.
 * Fetches the authenticated administrator's profile server-side,
 * enforces ADMIN role authorization defense-in-depth, and passes
 * verified user identity to the interactive AdminShell.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getAuthenticatedProfile();

  if (!profile) {
    redirect("/login");
  }

  // Server-side authorization check (defense-in-depth)
  // Ensures the database role is strictly ADMIN
  if (profile.role === "USER") {
    redirect("/dashboard");
  }
  if (profile.role !== "ADMIN") {
    redirect("/login?error=auth_verification_failed");
  }

  return <AdminShell user={profile}>{children}</AdminShell>;
}
