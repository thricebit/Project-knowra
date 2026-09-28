"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, Users, BookOpen, Layers, 
  RotateCcw, BarChart3, Settings, ChevronLeft, ChevronRight, Menu 
} from "lucide-react";
import { Button } from "@/components/ui/button";

const ADMIN_NAVIGATION = [
  { group: "Overview", items: [
    { name: "Dashboard", href: "/admin", icon: LayoutDashboard }
  ]},
  { group: "Management", items: [
    { name: "Users", href: "/admin/users", icon: Users },
    { name: "Subjects", href: "/admin/subjects", icon: BookOpen },
    { name: "Curriculum", href: "/admin/curriculum", icon: Layers },
    { name: "Reviews", href: "/admin/reviews", icon: RotateCcw }
  ]},
  { group: "Insights", items: [
    { name: "Analytics", href: "/admin/analytics", icon: BarChart3 }
  ]},
  { group: "System", items: [
    { name: "Settings", href: "/admin/settings", icon: Settings }
  ]}
];

interface AdminSidebarProps {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

export function AdminSidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-50 h-screen bg-surface border-r border-border/40 transition-all duration-300 flex flex-col
        ${collapsed ? "w-20" : "w-64"}
        ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
      `}>
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-border/40 shrink-0">
          <Link href="/admin" className={`flex items-center gap-2 overflow-hidden ${collapsed ? "justify-center w-full" : ""}`}>
            <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg shrink-0">
              K
            </div>
            {!collapsed && (
              <div className="flex items-center gap-2 font-bold tracking-tight text-lg">
                Knowra <span className="text-xs uppercase bg-primary/20 text-primary px-1.5 py-0.5 rounded-sm font-semibold tracking-wider">Admin</span>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-6 px-3 flex flex-col gap-6">
          {ADMIN_NAVIGATION.map((group, idx) => (
            <div key={idx} className="flex flex-col gap-1">
              {!collapsed && (
                <p className="px-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  {group.group}
                </p>
              )}
              {collapsed && <div className="h-4" />} {/* Spacer for collapsed mode */}
              {group.items.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    title={collapsed ? item.name : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm font-medium ${
                      isActive 
                        ? "bg-primary text-primary-foreground shadow-sm" 
                        : "text-muted-foreground hover:bg-surface-muted hover:text-foreground"
                    } ${collapsed ? "justify-center" : ""}`}
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    {!collapsed && <span>{item.name}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* Footer / Toggle */}
        <div className="p-4 border-t border-border/40 hidden lg:flex justify-end">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setCollapsed(!collapsed)}
            className="text-muted-foreground hover:text-foreground"
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </Button>
        </div>
      </aside>
    </>
  );
}
