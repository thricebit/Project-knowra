"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { primaryNavigation, secondaryNavigation } from "@/config/navigation";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-64 border-r border-border/40 bg-surface/30 h-screen sticky top-0 shrink-0">
      <div className="h-14 flex items-center px-6 border-b border-border/40">
        <Link href="/dashboard" className="font-bold tracking-tight text-xl">
          Knowra
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4 flex flex-col gap-8">
        <nav className="flex flex-col gap-1">
          <p className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Main Menu
          </p>
          {primaryNavigation.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-all text-sm font-medium border-l-2 ${
                  isActive 
                    ? "bg-gradient-to-r from-primary/15 to-transparent border-primary text-primary" 
                    : "border-transparent text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <nav className="flex flex-col gap-1 mt-auto">
          {secondaryNavigation.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-all text-sm font-medium border-l-2 ${
                  isActive 
                    ? "bg-gradient-to-r from-primary/15 to-transparent border-primary text-primary" 
                    : "border-transparent text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
