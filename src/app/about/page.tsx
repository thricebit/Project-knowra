import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata = {
  title: "Philosophy | Knowra",
  description: "Learn about the philosophy and educational principles behind Knowra.",
};

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-16 md:py-24 max-w-3xl">
          <div className="space-y-4 mb-16">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">Our Philosophy</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Knowra is designed to make learning more organized, accessible, and personalized. We aim to help learners understand concepts, track their progress, and develop consistent learning habits.
            </p>
          </div>

          <div className="space-y-12">
            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">Learning at Your Own Pace</h2>
              <p className="text-muted-foreground leading-relaxed">
                We believe that learning is a deeply personal journey. Education shouldn't be a race. Allowing learners to study according to their own schedules and learning speeds ensures that comprehension takes precedence over completion.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">Understanding Over Memorization</h2>
              <p className="text-muted-foreground leading-relaxed">
                True learning comes from meaningful understanding, not just rote memorization. We focus on breaking down complex subjects into manageable concepts, helping learners develop genuine knowledge that lasts.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">Consistency and Progress</h2>
              <p className="text-muted-foreground leading-relaxed">
                Tracking progress and reviewing previously learned material are essential for retention. By maintaining consistent learning habits and engaging with spaced repetition, learners can support their long-term educational goals.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">AI as a Learning Companion</h2>
              <p className="text-muted-foreground leading-relaxed">
                Artificial Intelligence should empower learners, not replace their thinking. We leverage AI to assist with explanations, provide guidance, and break down dense content, serving as a supportive companion that enhances your own effort.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">Our Vision</h2>
              <p className="text-muted-foreground leading-relaxed">
                Our long-term vision is to build a platform that helps people around the world develop sustainable learning habits and take true ownership of their education, no matter what they choose to study.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
