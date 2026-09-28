import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function Cta() {
  return (
    <section className="container mx-auto px-4 py-24 md:py-32">
      <div className="rounded-3xl border border-border/50 bg-surface/30 p-8 md:p-16 text-center max-w-4xl mx-auto flex flex-col items-center">
        <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
          Ready to master your knowledge?
        </h2>
        <p className="text-lg text-muted-foreground mb-10 max-w-xl">
          Join the platform designed for serious learners who want to understand deeply and retain forever.
        </p>
        <Link 
          href="/register" 
          className={`${buttonVariants({ size: "lg", variant: "default" })} rounded-full font-medium px-8`}
        >
          Get Started
        </Link>
      </div>
    </section>
  );
}
