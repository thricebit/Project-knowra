"use client";

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, CheckCircle2, RotateCcw, BrainCircuit, Library, Flame } from "lucide-react";
import { MOCK_FLASHCARDS } from "@/lib/mock-review-data";

export default function ReviewDashboardPage() {
  const dueCards = MOCK_FLASHCARDS.filter(c => c.isDue);
  const totalCards = MOCK_FLASHCARDS.length;
  const reviewedToday = 12; // Mock statistic
  const currentStreak = 5;  // Mock statistic

  // Group due cards by subject
  const subjectsWithDue = dueCards.reduce((acc, card) => {
    if (!acc[card.subject]) {
      acc[card.subject] = { name: card.subject, dueCount: 0, totalCount: 0 };
    }
    acc[card.subject].dueCount += 1;
    return acc;
  }, {} as Record<string, { name: string, dueCount: number, totalCount: number }>);

  // Add total counts per subject
  MOCK_FLASHCARDS.forEach(card => {
    if (subjectsWithDue[card.subject]) {
      subjectsWithDue[card.subject].totalCount += 1;
    }
  });

  const subjectList = Object.values(subjectsWithDue);

  return (
    <div className="pb-12 space-y-10 max-w-6xl mx-auto">
      
      {/* A. Page Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Review & Reinforce</h1>
          <p className="text-lg text-muted-foreground">Master concepts through spaced repetition.</p>
        </div>
        {dueCards.length > 0 && (
          <Link href="/review/session" className={buttonVariants({ className: "gap-2 shrink-0 h-10 px-6" })}>
            <PlayCircle className="w-5 h-5" />
            Start Review Session
          </Link>
        )}
      </header>

      {/* B. Review Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-surface shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Due Today</p>
              <p className="text-2xl font-bold">{dueCards.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-surface shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center text-success shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Reviewed</p>
              <p className="text-2xl font-bold">{reviewedToday}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-surface shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-info/10 flex items-center justify-center text-info shrink-0">
              <Library className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Cards</p>
              <p className="text-2xl font-bold">{totalCards}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-surface shadow-sm">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center text-warning shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Streak</p>
              <p className="text-2xl font-bold">{currentStreak} <span className="text-sm font-normal text-muted-foreground">days</span></p>
            </div>
          </CardContent>
        </Card>
      </div>

      {dueCards.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* C. Due for Review - Quick Topics */}
          <section className="lg:col-span-2 space-y-5">
            <h2 className="text-xl font-semibold tracking-tight">Up Next</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {dueCards.slice(0, 4).map((card) => (
                <div key={card.id} className="p-4 rounded-xl border border-border/50 bg-surface flex flex-col justify-between h-full">
                  <div className="mb-4">
                    <Badge variant="outline" className="mb-2 text-[10px] uppercase tracking-wider">{card.subject}</Badge>
                    <h3 className="font-medium line-clamp-2 leading-snug">{card.topic}</h3>
                  </div>
                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/30">
                    <span className="text-xs font-medium text-primary flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                      Due Now
                    </span>
                    <Link href="/review/session" className={buttonVariants({ variant: "ghost", size: "sm", className: "h-7 px-2 text-xs" })}>
                      Review
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* D. Subject Review Overview */}
          <section className="space-y-5">
            <h2 className="text-xl font-semibold tracking-tight">By Subject</h2>
            <div className="space-y-3">
              {subjectList.map((subject, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-border/40 bg-surface flex items-center justify-between group">
                  <div className="flex-1 mr-4">
                    <h3 className="font-medium text-sm mb-1">{subject.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>{subject.dueCount} / {subject.totalCount} cards due</span>
                    </div>
                    <Progress value={(subject.totalCount - subject.dueCount) / subject.totalCount * 100} className="h-1 mt-2" />
                  </div>
                  <Link href="/review/session" className={buttonVariants({ variant: "secondary", size: "sm", className: "shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors" })}>
                    Start
                  </Link>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        /* E. Empty State */
        <div className="py-24 text-center rounded-2xl border-2 border-dashed border-border/60 bg-surface/30">
          <div className="inline-flex p-5 rounded-full bg-success/10 text-success mb-5">
            <BrainCircuit className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-semibold mb-3">You're all caught up!</h2>
          <p className="text-muted-foreground max-w-md mx-auto mb-8">
            You've completed all your reviews for now. Your brain is getting stronger. Check back later or continue learning new concepts.
          </p>
          <Link href="/subjects" className={buttonVariants({ variant: "outline", className: "gap-2" })}>
            <Library className="w-4 h-4" />
            Explore New Subjects
          </Link>
        </div>
      )}
    </div>
  );
}
