"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ArrowLeft, Clock, BookOpen, CheckCircle2, 
  ChevronRight, ChevronLeft, PlayCircle, Loader2, 
  GraduationCap, AlertCircle, FileText, CheckCircle, Sparkles, Layers
} from "lucide-react";
import { startLessonAction, completeLessonAction, enrollInSubjectAction } from "@/actions/learning";
import { BreakdownQuiz, ClientQuizQuestion } from "@/components/breakdown/BreakdownQuiz";
import { LessonStatus } from "@prisma/client";

export interface LessonViewClientProps {
  subject: {
    id: string;
    name: string;
    category: string;
  };
  chapter: {
    id: string;
    title: string;
    description: string;
    order: number;
  };
  lesson: {
    id: string;
    title: string;
    durationMinutes: number;
    order: number;
  };
  isEnrolled: boolean;
  progress: {
    status: LessonStatus;
    startedAt: string | null;
    completedAt: string | null;
  } | null;
  previousLesson: { id: string; title: string } | null;
  nextLesson: { id: string; title: string } | null;
  breakdownContent?: {
    overview: string;
    summary: string;
    readingTimeMinutes: number;
    concepts: Array<{ title: string; explanation: string }>;
    steps: Array<{ title: string; description: string }>;
    terms: Array<{ term: string; definition: string }>;
    quiz?: ClientQuizQuestion[];
  } | null;
}

export function LessonViewClient({
  subject,
  chapter,
  lesson,
  isEnrolled,
  progress: initialProgress,
  previousLesson,
  nextLesson,
  breakdownContent,
}: LessonViewClientProps) {
  const router = useRouter();
  const [currentStatus, setCurrentStatus] = useState<LessonStatus>(
    initialProgress?.status || LessonStatus.NOT_STARTED
  );
  const [isStarting, setIsStarting] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [actionError, setActionError] = useState("");

  const handleEnroll = async () => {
    setIsEnrolling(true);
    setActionError("");
    try {
      const res = await enrollInSubjectAction({ subjectId: subject.id });
      if (!res.success) {
        setActionError(res.error || "Failed to enroll in subject.");
        setIsEnrolling(false);
        return;
      }
      router.refresh();
    } catch {
      setActionError("An unexpected error occurred during enrollment.");
      setIsEnrolling(false);
    }
  };

  const handleStartLesson = async () => {
    setIsStarting(true);
    setActionError("");
    try {
      const res = await startLessonAction({ lessonId: lesson.id });
      if (!res.success) {
        setActionError(res.error || "Failed to start lesson.");
        setIsStarting(false);
        return;
      }
      setCurrentStatus(LessonStatus.IN_PROGRESS);
      router.refresh();
    } catch {
      setActionError("Failed to update lesson status.");
    } finally {
      setIsStarting(false);
    }
  };

  const handleCompleteLesson = async () => {
    setIsCompleting(true);
    setActionError("");
    try {
      const res = await completeLessonAction({ lessonId: lesson.id });
      if (!res.success) {
        setActionError(res.error || "Failed to complete lesson.");
        setIsCompleting(false);
        return;
      }
      setCurrentStatus(LessonStatus.COMPLETED);
      router.refresh();
    } catch {
      setActionError("Failed to mark lesson complete.");
    } finally {
      setIsCompleting(false);
    }
  };

  // If user is not enrolled, show the access gate
  if (!isEnrolled) {
    return (
      <div className="pb-16 max-w-2xl mx-auto space-y-6 pt-8">
        <Link
          href={`/subjects/${subject.id}`}
          className={buttonVariants({
            variant: "ghost",
            size: "sm",
            className: "gap-2 -ml-3 text-muted-foreground hover:text-foreground",
          })}
        >
          <ArrowLeft className="w-4 h-4" /> Back to {subject.name}
        </Link>

        <Card className="bg-surface shadow-md border-border/60">
          <CardContent className="p-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <GraduationCap className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <Badge variant="outline" className="mb-1">{subject.category}</Badge>
              <h1 className="text-2xl font-bold tracking-tight">Enrollment Required</h1>
              <p className="text-muted-foreground max-w-md mx-auto text-sm">
                You must be enrolled in <strong className="text-foreground">{subject.name}</strong> to unlock and track progress in:
              </p>
              <p className="font-semibold text-base text-primary pt-1">
                &ldquo;{lesson.title}&rdquo; ({chapter.title})
              </p>
            </div>

            {actionError && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-md flex items-center justify-center gap-2 max-w-md mx-auto">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button 
                onClick={handleEnroll} 
                disabled={isEnrolling}
                className="w-full sm:w-auto min-w-[200px] gap-2 h-11"
              >
                {isEnrolling ? <Loader2 className="w-4 h-4 animate-spin" /> : <GraduationCap className="w-4 h-4" />}
                <span>{isEnrolling ? "Enrolling..." : `Enroll in ${subject.name}`}</span>
              </Button>
              <Link
                href={`/subjects/${subject.id}`}
                className={buttonVariants({ variant: "outline", className: "w-full sm:w-auto h-11" })}
              >
                Browse Curriculum
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isCompleted = currentStatus === LessonStatus.COMPLETED;
  const isInProgress = currentStatus === LessonStatus.IN_PROGRESS;

  return (
    <div className="pb-16 max-w-4xl mx-auto space-y-8">
      {/* Navigation & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href={`/subjects/${subject.id}`}
          className={buttonVariants({
            variant: "ghost",
            size: "sm",
            className: "gap-2 -ml-3 text-muted-foreground hover:text-foreground",
          })}
        >
          <ArrowLeft className="w-4 h-4" /> Back to {subject.name}
        </Link>

        <div className="flex items-center gap-2">
          {isCompleted ? (
            <Badge className="bg-success/15 text-success border-success/30 font-medium text-xs gap-1.5 py-1 px-2.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> Completed
            </Badge>
          ) : isInProgress ? (
            <Badge className="bg-primary/15 text-primary border-primary/30 font-medium text-xs gap-1.5 py-1 px-2.5">
              <PlayCircle className="w-3.5 h-3.5" /> In Progress
            </Badge>
          ) : (
            <Badge variant="outline" className="text-muted-foreground text-xs gap-1.5 py-1 px-2.5">
              Not Started
            </Badge>
          )}
        </div>
      </div>

      {/* Lesson Header */}
      <header className="space-y-3 pb-6 border-b border-border/40">
        <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-wider font-semibold">
          <span>{subject.name}</span>
          <span>•</span>
          <span>Chapter {chapter.order}: {chapter.title}</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground">
          {lesson.title}
        </h1>
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-1">
          <span className="flex items-center gap-1 font-mono">
            <Clock className="w-3.5 h-3.5" /> {lesson.durationMinutes || 15} minutes planned
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" /> Academic Undergraduate Curriculum
          </span>
        </div>
        {breakdownContent && (
          <div className="pt-2">
            <Link
              href={`/learn/breakdown/${lesson.id}`}
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "gap-1.5 text-xs text-primary hover:text-primary hover:bg-primary/10",
              })}
            >
              <Sparkles className="w-3.5 h-3.5 text-warning" />
              Open Interactive Breakdown & Quiz Mode
            </Link>
          </div>
        )}
      </header>

      {/* Error Banner */}
      {actionError && (
        <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-md flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Structured Content Area */}
      <article className="space-y-10">
        {breakdownContent ? (
          <>
            {/* Overview */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" /> Overview
              </h2>
              <div className="p-6 rounded-2xl bg-surface border border-border/50 text-foreground leading-relaxed text-base">
                {breakdownContent.overview}
              </div>
            </section>

            {/* Key Concepts */}
            {breakdownContent.concepts && breakdownContent.concepts.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-warning" /> Key Concepts
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {breakdownContent.concepts.map((c, i) => (
                    <Card key={i} className="bg-surface border-border/50">
                      <CardContent className="p-5 space-y-2">
                        <h3 className="font-semibold text-base text-foreground">{c.title}</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed">{c.explanation}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}

            {/* Step-by-Step */}
            {breakdownContent.steps && breakdownContent.steps.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <FileText className="w-5 h-5 text-info" /> Step-by-Step Breakdown
                </h2>
                <div className="space-y-3">
                  {breakdownContent.steps.map((s, i) => (
                    <div key={i} className="flex gap-4 p-4 rounded-xl border border-border/50 bg-surface">
                      <span className="w-7 h-7 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0">
                        {i + 1}
                      </span>
                      <div className="space-y-1">
                        <h3 className="font-medium text-sm text-foreground">{s.title}</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">{s.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Important Terms */}
            {breakdownContent.terms && breakdownContent.terms.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-xl font-semibold">Important Terms</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {breakdownContent.terms.map((t, i) => (
                    <div key={i} className="p-3.5 rounded-xl border border-border/40 bg-surface text-xs space-y-1">
                      <span className="font-semibold text-foreground">{t.term}</span>
                      <p className="text-muted-foreground leading-relaxed">{t.definition}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Summary */}
            <section className="space-y-3">
              <h2 className="text-xl font-semibold">Summary</h2>
              <div className="p-6 rounded-2xl bg-surface-muted/40 border border-border/40 text-sm text-foreground/90 leading-relaxed">
                {breakdownContent.summary}
              </div>
            </section>

            {/* Knowledge Check / Quiz */}
            {breakdownContent.quiz && breakdownContent.quiz.length > 0 && (
              <section className="space-y-4 pt-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-warning" /> Knowledge Check
                </h2>
                <BreakdownQuiz lessonId={lesson.id} questions={breakdownContent.quiz} />
              </section>
            )}
          </>
        ) : (
          /* Honest Empty State when Lesson has no Authored Breakdown Content */
          <div className="p-8 rounded-2xl border border-dashed border-border/80 bg-surface/50 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-muted/40 text-muted-foreground flex items-center justify-center mx-auto">
              <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="font-semibold text-base text-foreground">Standard Curriculum Topic</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed">
              Detailed breakdown content and interactive quiz questions have not yet been authored for this lesson.
              You can track your study progress below and continue through the curriculum sequence.
            </p>
          </div>
        )}
      </article>

      {/* Progress Actions Banner */}
      <section className="p-6 rounded-2xl border border-border/60 bg-surface shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-semibold text-base">Learning Progress</h3>
            <p className="text-xs text-muted-foreground">
              {isCompleted
                ? "You have marked this lesson as completed. Your subject progress has been updated."
                : isInProgress
                ? "This lesson is currently marked as In Progress."
                : "Ready to study? Mark this lesson as started or completed to record your progress."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {!isCompleted && !isInProgress && (
              <Button
                variant="outline"
                onClick={handleStartLesson}
                disabled={isStarting}
                className="gap-2"
              >
                {isStarting ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlayCircle className="w-4 h-4" />}
                <span>Start Lesson</span>
              </Button>
            )}

            {!isCompleted ? (
              <Button
                onClick={handleCompleteLesson}
                disabled={isCompleting}
                className="gap-2"
              >
                {isCompleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                <span>Mark as Complete</span>
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={handleCompleteLesson}
                disabled={isCompleting}
                className="gap-2 text-success border-success/40"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Completed</span>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Sequential Navigation Footer */}
      <nav className="flex items-center justify-between pt-4 border-t border-border/40">
        {previousLesson ? (
          <Link
            href={`/subjects/${subject.id}/lessons/${previousLesson.id}`}
            className={buttonVariants({ variant: "ghost", size: "sm", className: "gap-2 text-muted-foreground" })}
          >
            <ChevronLeft className="w-4 h-4" /> Previous: {previousLesson.title}
          </Link>
        ) : <div />}

        {nextLesson ? (
          <Link
            href={`/subjects/${subject.id}/lessons/${nextLesson.id}`}
            className={buttonVariants({ variant: "default", size: "sm", className: "gap-2" })}
          >
            Next: {nextLesson.title} <ChevronRight className="w-4 h-4" />
          </Link>
        ) : (
          <Link
            href={`/subjects/${subject.id}`}
            className={buttonVariants({ variant: "outline", size: "sm", className: "gap-2" })}
          >
            Return to Curriculum <ChevronRight className="w-4 h-4" />
          </Link>
        )}
      </nav>
    </div>
  );
}

