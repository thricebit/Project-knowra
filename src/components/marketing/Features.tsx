import { BookOpen, Brain, Network, Repeat } from "lucide-react";

export function Features() {
  const features = [
    {
      icon: <Network className="w-5 h-5" />,
      title: "Organize Knowledge",
      description: "Structure subjects into coherent graphs of interconnected concepts rather than isolated facts."
    },
    {
      icon: <Brain className="w-5 h-5" />,
      title: "Active Retrieval",
      description: "Engage deeply with material through generation and recall, moving beyond passive reading."
    },
    {
      icon: <Repeat className="w-5 h-5" />,
      title: "Spaced Repetition",
      description: "Algorithmically optimized review schedules guarantee long-term retention of critical information."
    },
    {
      icon: <BookOpen className="w-5 h-5" />,
      title: "Deep Comprehension",
      description: "Break complex topics down into foundational mental models tailored to your understanding."
    }
  ];

  return (
    <section className="container mx-auto px-4 py-20 border-t border-border/40">
      <div className="max-w-2xl mb-12">
        <h2 className="text-3xl font-bold tracking-tight mb-4">Core Capabilities</h2>
        <p className="text-lg text-muted-foreground">
          Knowra is built on cognitive science principles, transforming how you process and retain information.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        {features.map((feature, i) => (
          <div key={i} className="flex gap-4">
            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-surface border border-border/50 flex items-center justify-center text-primary">
              {feature.icon}
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
