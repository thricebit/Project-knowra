import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Flame, Zap, Brain, Clock, Target, Lightbulb, BookOpen, ChevronRight } from "lucide-react";
import Link from "next/link";

// MOCK DATA (Isolated for future API integration)
const MOCK_USER = {
  name: "Jane",
  xp: 1450,
  level: 12,
  streak: 5,
  retentionRate: 92,
};

const MOCK_REVIEW = {
  dueCount: 14,
  estimatedMinutes: 20,
};

const MOCK_CONTINUE = [
  { id: 1, subject: "Distributed Systems", topic: "Paxos Algorithm", progress: 65, lastActive: "2 hours ago" },
  { id: 2, subject: "Database Design", topic: "Normalization", progress: 30, lastActive: "Yesterday" },
];

const MOCK_SUBJECTS = [
  { id: 1, name: "Distributed Systems", mastery: 45, totalConcepts: 120, masteredConcepts: 54 },
  { id: 2, name: "Database Design", mastery: 80, totalConcepts: 85, masteredConcepts: 68 },
  { id: 3, name: "Network Protocols", mastery: 15, totalConcepts: 200, masteredConcepts: 30 },
];

const MOCK_ACTIVITY = [
  { id: 1, action: "Mastered concept", target: "CAP Theorem", time: "2 hours ago" },
  { id: 2, action: "Completed review session", target: "20 items", time: "Yesterday" },
  { id: 3, action: "Started new module", target: "Advanced Indexing", time: "2 days ago" },
];

const MOCK_INSIGHT = {
  title: "Optimal Review Time",
  description: "You retain 15% more information when you review between 8 AM and 10 AM. Try scheduling your next session for tomorrow morning.",
};

export default function DashboardPage() {
  return (
    <div className="pb-8">

      {/* Welcome Section */}
      <div className="mb-8 md:mb-12">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back, {MOCK_USER.name}</h1>
        <p className="text-lg text-muted-foreground">Ready to tackle {MOCK_CONTINUE[0].subject}?</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">

        {/* LEFT COLUMN - Primary Actions & Content */}
        <div className="lg:col-span-2 space-y-10 md:space-y-12">

          {/* Continue Learning */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold tracking-tight">Continue Learning</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MOCK_CONTINUE.map(item => (
                <div key={item.id} className="group p-5 rounded-2xl border border-border/60 bg-surface hover:border-primary/30 transition-colors cursor-pointer flex flex-col">
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-2 rounded-xl bg-primary/10 text-primary">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">{item.lastActive}</span>
                  </div>
                  <h3 className="font-medium text-sm text-muted-foreground mb-1">{item.subject}</h3>
                  <h4 className="font-semibold text-lg mb-6 group-hover:text-primary transition-colors">{item.topic}</h4>
                  <div className="mt-auto flex items-center justify-between gap-4">
                    <Progress value={item.progress} className="h-1.5 flex-1" />
                    <span className="text-xs font-medium text-muted-foreground">{item.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Subjects */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold tracking-tight">Your Subjects</h2>
              <Link href="/subjects" className="text-sm font-medium text-primary hover:underline">View all</Link>
            </div>
            <div className="space-y-3">
              {MOCK_SUBJECTS.map(subject => (
                <div key={subject.id} className="flex items-center justify-between p-4 rounded-xl border border-border/40 hover:bg-surface-muted transition-colors cursor-pointer group">
                  <div className="flex-1">
                    <h3 className="font-medium mb-1 group-hover:text-primary transition-colors">{subject.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{subject.masteredConcepts} / {subject.totalConcepts} concepts</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right hidden sm:block">
                      <div className="text-sm font-medium text-foreground">{subject.mastery}%</div>
                      <div className="text-xs text-muted-foreground">Mastery</div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Recent Activity (Mobile Only - moved to side on desktop if needed, but keeping it here is fine for flow) */}
          <section className="lg:hidden">
            <h2 className="text-lg font-semibold tracking-tight mb-4">Recent Activity</h2>
            <div className="space-y-4">
              {MOCK_ACTIVITY.map(activity => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className="w-2 h-2 mt-1.5 rounded-full bg-border shrink-0" />
                  <div>
                    <p className="text-sm">
                      <span className="font-medium">{activity.action}</span>{" "}
                      <span className="text-muted-foreground">{activity.target}</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN - Meta & Overview */}
        <div className="space-y-8">

          {/* Today's Review */}
          <section className="relative overflow-hidden rounded-2xl bg-blue-400 p-6 text-white shadow-sm dark:bg-blue-500">
            <div className="pointer-events-none absolute -right-4 -top-4 opacity-10">
              <Brain className="h-32 w-32 text-white" />
            </div>

            <div className="relative z-10">
              <h2 className="mb-1 text-lg font-medium text-white/90">
                Today&apos;s Review
              </h2>

              <div className="mb-4 flex items-baseline gap-2">
                <span className="text-5xl font-bold tracking-tight">
                  {MOCK_REVIEW.dueCount}
                </span>
                <span className="text-sm font-medium text-white/80">
                  concepts due
                </span>
              </div>

              <div className="mb-6 flex items-center gap-2 text-sm text-white/90">
                <Clock className="h-4 w-4" />
                <span>~{MOCK_REVIEW.estimatedMinutes} minutes</span>
              </div>

              <button
                type="button"
                className="w-full rounded-md border border-white/30 bg-white/20 px-4 py-2 text-sm font-semibold text-white shadow-sm backdrop-blur-md transition-all duration-200 hover:bg-white/30 active:bg-white/40"
              >
                Start Session
              </button>
            </div>
          </section>

          {/* Progress Overview */}
          <section className="space-y-4">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Overview</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-surface border border-border/50">
                <div className="flex items-center gap-2 text-muted-foreground mb-2 text-xs font-medium">
                  <Flame className="w-4 h-4 text-warning" /> Streak
                </div>
                <div className="text-2xl font-bold tracking-tight">{MOCK_USER.streak} <span className="text-sm font-normal text-muted-foreground ml-0.5">days</span></div>
              </div>
              <div className="p-4 rounded-xl bg-surface border border-border/50">
                <div className="flex items-center gap-2 text-muted-foreground mb-2 text-xs font-medium">
                  <Target className="w-4 h-4 text-info" /> Retention
                </div>
                <div className="text-2xl font-bold tracking-tight">{MOCK_USER.retentionRate}%</div>
              </div>
            </div>
            <div className="p-4 rounded-xl bg-surface border border-border/50">
              <div className="flex justify-between items-end mb-3">
                <div className="flex items-center gap-2 font-medium">
                  <Zap className="w-4 h-4 text-primary" /> Level {MOCK_USER.level}
                </div>
                <div className="text-xs font-medium text-muted-foreground">{MOCK_USER.xp} XP</div>
              </div>
              <Progress value={45} className="h-1.5" />
            </div>
          </section>

          {/* Learning Insight */}
          <section className="p-4 rounded-xl bg-surface-muted/50 border border-border/40 relative">
            <div className="flex gap-3">
              <div className="mt-0.5 shrink-0 p-1.5 bg-warning/10 rounded-lg text-warning">
                <Lightbulb className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold mb-1">{MOCK_INSIGHT.title}</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {MOCK_INSIGHT.description}
                </p>
              </div>
            </div>
          </section>

          {/* Recent Activity (Desktop Only) */}
          <section className="hidden lg:block pt-4">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {MOCK_ACTIVITY.map(activity => (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className="w-2 h-2 mt-1.5 rounded-full bg-border shrink-0" />
                  <div>
                    <p className="text-sm">
                      <span className="font-medium text-foreground">{activity.action}</span>{" "}
                      <span className="text-muted-foreground">{activity.target}</span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
