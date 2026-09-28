import { Sidebar } from "@/components/layout/app/Sidebar";
import { MobileNavigation } from "@/components/layout/app/MobileNavigation";

export default function MentorLayout({ children }: { children: React.ReactNode }) {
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
