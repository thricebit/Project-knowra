import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function ReviewConcept() {
  return (
    <section className="container mx-auto px-4 py-20 border-t border-border/40">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <Badge variant="secondary" className="bg-surface text-foreground shadow-none">The Science of Retention</Badge>
          <h2 className="text-3xl font-bold tracking-tight">Defeat the forgetting curve</h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Without review, we naturally forget most of what we learn within days. Knowra&apos;s intelligent scheduler prompts you to review concepts precisely when you are about to forget them.
          </p>
          <ul className="space-y-4 pt-4">
            <li className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">1</span>
              <span className="text-muted-foreground">Learn a new concept through guided understanding.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">2</span>
              <span className="text-muted-foreground">Retrieve it from memory after an initial delay.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">3</span>
              <span className="text-muted-foreground">Review at increasing intervals to achieve permanent mastery.</span>
            </li>
          </ul>
        </div>
        
        <div className="relative">
          <div className="absolute -inset-4 bg-gradient-to-r from-surface-muted to-surface rounded-3xl -z-10" />
          <Card className="bg-background shadow-sm border-border">
            <CardContent className="p-8 space-y-8">
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm font-medium">
                  <span className="text-muted-foreground">Memory Strength</span>
                  <span className="text-success">Optimal</span>
                </div>
                {/* Abstract visualization of a spaced repetition curve */}
                <div className="h-32 w-full flex items-end gap-2 relative">
                  <div className="absolute inset-x-0 bottom-0 border-b border-dashed border-border/60 z-0"></div>
                  <div className="w-1/6 bg-surface-muted rounded-t-sm h-[30%] z-10 transition-all hover:bg-primary/20"></div>
                  <div className="w-1/6 bg-surface-muted rounded-t-sm h-[50%] z-10 transition-all hover:bg-primary/20"></div>
                  <div className="w-1/6 bg-surface-muted rounded-t-sm h-[75%] z-10 transition-all hover:bg-primary/20"></div>
                  <div className="w-1/6 bg-primary/20 border-t-2 border-primary rounded-t-sm h-[90%] z-10"></div>
                  <div className="w-1/6 bg-surface-muted rounded-t-sm h-[95%] z-10 transition-all hover:bg-primary/20"></div>
                  <div className="w-1/6 bg-surface-muted rounded-t-sm h-[100%] z-10 transition-all hover:bg-primary/20"></div>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground font-mono">
                  <span>Day 1</span>
                  <span>Day 3</span>
                  <span>Day 7</span>
                  <span className="text-foreground font-medium">Today</span>
                  <span>Day 30</span>
                  <span>Day 90</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
