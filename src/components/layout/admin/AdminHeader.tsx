"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, Bell, LogOut, Settings, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { signOutAction } from "@/actions/auth";
import { getInitials } from "@/lib/utils";
import type { UserLayoutProfile } from "@/types/user";

interface AdminHeaderProps {
  setMobileOpen: (open: boolean) => void;
  user?: UserLayoutProfile | null;
}

export function AdminHeader({ setMobileOpen, user }: AdminHeaderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const pathSegments = pathname.split("/").filter(Boolean);

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const displayName = user?.displayName || "Admin User";
  const email = user?.email || "admin@knowra.com";
  const initials = getInitials(displayName);

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setLogoutError("");

    try {
      const result = await signOutAction();
      if (!result.success) {
        setLogoutError(result.error || "Failed to log out. Please try again.");
        setIsLoggingOut(false);
        return;
      }
      router.push("/login");
      router.refresh();
    } catch {
      setLogoutError("An unexpected error occurred during log out.");
      setIsLoggingOut(false);
    }
  };
  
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
                <AvatarImage src={user?.avatarUrl || ""} alt={displayName} />
                <AvatarFallback className="bg-primary text-primary-foreground font-semibold">{initials}</AvatarFallback>
              </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="flex flex-col">
              <span>{displayName}</span>
              <span className="text-xs text-muted-foreground font-normal">{email}</span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem render={<Link href="/admin/settings" className="cursor-pointer" />}>
              <Settings className="mr-2 h-4 w-4" />
              <span>Admin Settings</span>
            </DropdownMenuItem>
            {logoutError && (
              <>
                <DropdownMenuSeparator />
                <div className="px-2 py-1 text-xs text-destructive font-medium">
                  {logoutError}
                </div>
              </>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="cursor-pointer text-destructive focus:text-destructive"
            >
              {isLoggingOut ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="mr-2 h-4 w-4" />
              )}
              <span>{isLoggingOut ? "Signing out..." : "Sign Out"}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
