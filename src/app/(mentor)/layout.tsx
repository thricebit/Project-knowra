import { Sidebar } from "@/components/layout/app/Sidebar";
import { MobileNavigation } from "@/components/layout/app/MobileNavigation";
import { getAuthenticatedProfile } from "@/lib/auth-profile";
import { redirect } from "next/navigation";

export default async function MentorLayout({ children }: { children: React.ReactNode }) {
  const profile = await getAuthenticatedProfile();

  if (!profile) {
    redirect("/login");
  }

  // Strict role separation: Only verified USER accounts can access student mentor layout
  if (profile.role === "ADMIN") {
    redirect("/admin");
  }
  if (profile.role !== "USER") {
    redirect("/login?error=auth_verification_failed");
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative min-w-0 pb-16 md:pb-0 h-screen overflow-hidden">
        <main className="flex-1 overflow-hidden flex flex-col relative">
          {children}
        </main>
        <MobileNavigation />
      </div>
    </div>
  );
}
