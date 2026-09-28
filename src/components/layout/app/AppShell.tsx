import { Sidebar } from "./Sidebar";
import { MobileNavigation } from "./MobileNavigation";
import { Topbar } from "./Topbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <div className="flex-1 flex flex-col relative min-w-0 pb-16 md:pb-0">
        <Topbar />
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
