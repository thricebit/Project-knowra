import { Sparkles, SlidersHorizontal, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function Personalization() {
  return (
    <section className="container mx-auto px-4 py-20 border-t border-border/40">
      <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-16">
        <Badge variant="secondary" className="bg-surface text-foreground shadow-none mb-4">Adaptive Experience</Badge>
        <h2 className="text-3xl font-bold tracking-tight mb-4">Learns how you learn</h2>
        <p className="text-lg text-muted-foreground">
          Knowra adapts to your pace, your existing knowledge, and your preferred learning methods. It isn&apos;t a one-size-fits-all curriculum.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-6 rounded-2xl bg-surface/30 border border-border/50 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4 shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-lg mb-2">Dynamic Explanations</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Content complexity scales with your understanding. Too hard? It breaks it down. Too easy? It accelerates.
          </p>
        </div>
        
        <div className="p-6 rounded-2xl bg-surface/30 border border-border/50 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4 shrink-0">
            <Eye className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-lg mb-2">Focus Mode</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Distraction-free interfaces that emphasize reading, comprehension, and reflection.
          </p>
        </div>

        <div className="p-6 rounded-2xl bg-surface/30 border border-border/50 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-4 shrink-0">
            <SlidersHorizontal className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-lg mb-2">Pacing Control</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            The spaced repetition algorithm adjusts to your real-life schedule, ensuring reviews are manageable.
          </p>
        </div>
      </div>
    </section>
  );
}
