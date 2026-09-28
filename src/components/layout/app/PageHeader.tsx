"use client";

import { usePathname } from "next/navigation";
import { primaryNavigation, secondaryNavigation } from "@/config/navigation";

export function PageHeader() {
  const pathname = usePathname();
  
  const allNav = [...primaryNavigation, ...secondaryNavigation];
  const currentNav = allNav.find(nav => pathname.startsWith(nav.href));
  
  const title = currentNav ? currentNav.name : "Dashboard";

  return (
    <div className="mb-8">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
    </div>
  );
}
