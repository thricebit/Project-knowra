import Link from "next/link";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { buttonVariants } from "@/components/ui/button";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 flex h-14 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center space-x-2">
            <span className="font-bold tracking-tight">Knowra</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <Link href="/learn" className="transition-colors hover:text-foreground">Learn</Link>
            <Link href="/subjects" className="transition-colors hover:text-foreground">Subjects</Link>
            <Link href="/mentor" className="transition-colors hover:text-foreground">Mentor</Link>
          </nav>
        </div>
        <div className="flex items-center justify-end space-x-2 md:space-x-4">
          <nav className="flex items-center space-x-1 md:space-x-2">
            <Link href="/login" className={`${buttonVariants({ variant: "ghost" })} hidden sm:inline-flex`}>
              Log in
            </Link>
            <Link href="/register" className={`${buttonVariants({ variant: "default" })} rounded-full`}>
              Get Started
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </div>
    </header>
  );
}
