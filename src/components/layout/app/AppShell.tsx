import { Sidebar } from "./Sidebar";
import { MobileNavigation } from "./MobileNavigation";
import { Topbar } from "./Topbar";
import type { UserLayoutProfile } from "@/types/user";

interface AppShellProps {
  children: React.ReactNode;
  user?: UserLayoutProfile | null;
}

export function AppShell({ children, user }: AppShellProps) {
  return (
    <div className="flex min-h-screen bg-background text-foreground selection:bg-primary/20">
      <Sidebar />
      <div className="flex-1 flex flex-col relative min-w-0 pb-16 md:pb-0 z-0">
        <div className="absolute inset-0 z-[-1] bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background pointer-events-none" />
        <Topbar user={user} />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <div className="mx-auto max-w-6xl w-full">
            {children}
          </div>
        </main>
        <MobileNavigation />
      </div>
    </div>
  );
}
