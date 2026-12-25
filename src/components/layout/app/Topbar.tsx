import { UserMenu } from "./UserMenu";
import { NotificationMenu } from "./NotificationMenu";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import Link from "next/link";
import type { UserLayoutProfile } from "@/types/user";

interface TopbarProps {
  user?: UserLayoutProfile | null;
}

export function Topbar({ user }: TopbarProps = {}) {
  return (
    <header className="h-14 flex items-center justify-between md:justify-end px-4 md:px-8 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40">
      <div className="md:hidden flex items-center">
        <Link href="/dashboard" className="font-bold tracking-tight text-lg">
          Knowra
        </Link>
      </div>
      <div className="flex items-center gap-1 md:gap-2">
        <ThemeToggle />
        <NotificationMenu />
        <div className="h-6 w-px bg-border mx-2 hidden sm:block"></div>
        <UserMenu user={user} />
      </div>
    </header>
  );
}
