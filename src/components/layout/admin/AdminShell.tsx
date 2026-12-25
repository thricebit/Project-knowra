"use client";

import { useState } from "react";
import { AdminSidebar } from "@/components/layout/admin/AdminSidebar";
import { AdminHeader } from "@/components/layout/admin/AdminHeader";
import type { UserLayoutProfile } from "@/types/user";

interface AdminShellProps {
  children: React.ReactNode;
  user?: UserLayoutProfile | null;
}

/**
 * AdminShell — Client Component island that owns collapse/mobile-open state.
 * Keeps admin/layout.tsx as a Server Component so it can perform
 * server-side auth checks and data fetching.
 */
export function AdminShell({ children, user }: AdminShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <AdminSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          collapsed ? "lg:ml-20" : "lg:ml-64"
        }`}
      >
        <AdminHeader setMobileOpen={setMobileOpen} user={user} />
        <main className="flex-1 p-4 md:p-6 overflow-x-hidden bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}
