"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, Bell, LogOut, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

interface AdminHeaderProps {
  setMobileOpen: (open: boolean) => void;
}

export function AdminHeader({ setMobileOpen }: AdminHeaderProps) {
  const pathname = usePathname();
  const pathSegments = pathname.split("/").filter(Boolean);
  
  // Create breadcrumbs based on pathname
  const renderBreadcrumbs = () => {
    return (
      <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground capitalize">
        {pathSegments.map((segment, index) => {
          const isLast = index === pathSegments.length - 1;
          const href = `/${pathSegments.slice(0, index + 1).join("/")}`;
          
          return (
            <div key={href} className="flex items-center gap-2">
              {index > 0 && <span>/</span>}
              {isLast ? (
                <span className="font-medium text-foreground">{segment}</span>
              ) : (
                <Link href={href} className="hover:text-foreground transition-colors">
                  {segment}
                </Link>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <header className="h-16 border-b border-border/40 bg-surface/50 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-4 md:px-6">
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          className="lg:hidden shrink-0"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="w-5 h-5" />
          <span className="sr-only">Toggle Admin Menu</span>
        </Button>
        {renderBreadcrumbs()}
      </div>

      <div className="flex items-center gap-4">
        <div className="relative hidden md:block w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Search admin..." 
            className="w-full bg-background pl-9 h-9 border-border/40 focus-visible:ring-1" 
          />
        </div>

        <Button variant="ghost" size="icon" className="relative text-muted-foreground hover:text-foreground">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full animate-pulse" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" className="relative h-9 w-9 rounded-full" />}>
              <Avatar className="h-9 w-9 border border-border/40">
                <AvatarFallback className="bg-primary text-primary-foreground font-semibold">AD</AvatarFallback>
              </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="flex flex-col">
              <span>Admin User</span>
              <span className="text-xs text-muted-foreground font-normal">admin@knowra.com</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/settings" className="cursor-pointer" />}>
                <UserIcon className="mr-2 h-4 w-4" />
                <span>My Profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem render={<Link href="/dashboard" className="cursor-pointer" />}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Exit Admin Shell</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
