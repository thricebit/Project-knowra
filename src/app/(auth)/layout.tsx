import Link from "next/link";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { ArrowLeft } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 bg-surface-muted/30">
      <div className="absolute top-4 left-4 md:top-8 md:left-8">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>
      </div>
      <div className="absolute top-4 right-4 md:top-8 md:right-8">
        <ThemeToggle />
      </div>
      
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <Link href="/" className="font-bold tracking-tight text-3xl">
            Knowra
          </Link>
        </div>
        {children}
      </div>
    </div>
  );
}
