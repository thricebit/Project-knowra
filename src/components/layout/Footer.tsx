import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border/40 bg-surface/30 mt-24">
      <div className="container mx-auto px-4 py-12 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex flex-col gap-2 text-center md:text-left">
          <Link href="/" className="font-bold tracking-tight text-xl">
            Knowra
          </Link>
          <p className="text-sm text-muted-foreground">
            Intelligent learning and retention.
          </p>
        </div>
        <nav className="flex gap-6 text-sm text-muted-foreground">
          <Link href="/learn" className="hover:text-foreground transition-colors">Platform</Link>
          <Link href="/about" className="hover:text-foreground transition-colors">Philosophy</Link>
          <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
          <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
