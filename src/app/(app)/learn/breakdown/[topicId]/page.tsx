import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { Role, LessonStatus } from "@prisma/client";
import { BreakdownViewClient } from "./BreakdownViewClient";
import { BreakdownContentData } from "@/components/breakdown/BreakdownContentSections";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Lock, BookOpen, ArrowLeft, AlertCircle } from "lucide-react";
import { enrollInSubjectAction } from "@/actions/learning";

export default async function BreakdownPage({
  params,
}: {
  params: Promise<{ topicId: string }>;
}) {
  const { topicId } = await params;

  // 1. Authoritative Server-Side User Authentication & Role Separation
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect(`/login?next=/learn/breakdown/${topicId}`);
  }

  const profile = await prisma.profile.findUnique({
    where: { id: user.id },
    select: { id: true, role: true },
  });

  if (!profile || profile.role !== Role.USER) {
    if (profile?.role === Role.ADMIN) {
      redirect("/admin");
    }
    redirect("/login");
  }

  // 2. Fetch Lesson, Chapter, Subject, and Breakdown Content
  const lesson = await prisma.lesson.findUnique({
    where: { id: topicId },
    include: {
      chapter: {
        include: {
          subject: {
            select: {
              id: true,
              name: true,
              category: true,
              description: true,
              isArchived: true,
            },
          },
        },
      },
      breakdownContent: {
        include: {
          concepts: { orderBy: { order: "asc" } },
          steps: { orderBy: { order: "asc" } },
          terms: { orderBy: { order: "asc" } },
          quizQuestions: {
            orderBy: { order: "asc" },
            select: {
              id: true,
              question: true,
              options: true,
              order: true,
              // Strictly omit correctOptionIndex and explanation from client payload!
            },
          },
        },
      },
    },
  });

  // Verify existence and archival boundaries
  if (
    !lesson ||
    lesson.isArchived ||
    lesson.chapter.isArchived ||
    lesson.chapter.subject.isArchived
  ) {
    notFound();
  }

  const subject = lesson.chapter.subject;

  // 3. Verify Enrollment
  const enrollment = await prisma.enrollment.findUnique({
    where: {
      profileId_subjectId: {
        profileId: user.id,
        subjectId: subject.id,
      },
    },
  });

  // Enrollment Gate: If not enrolled, fail closed with enrollment prompt
  if (!enrollment) {
    async function handleEnrollDirect() {
      "use server";
      await enrollInSubjectAction({ subjectId: subject.id });
      redirect(`/learn/breakdown/${topicId}`);
    }

    return (
      <div className="min-h-[60vh] flex items-center justify-center py-12 px-4">
        <Card className="max-w-md w-full bg-surface border-border/60 text-center p-8 space-y-6">
          <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <span className="text-xs uppercase font-bold text-muted-foreground tracking-wider">
              Enrollment Required
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              {subject.name}
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              You must be enrolled in <strong className="text-foreground">{subject.name}</strong> to access this lesson breakdown and interactive quiz.
            </p>
          </div>

          <form action={handleEnrollDirect} className="space-y-3">
            <Button type="submit" className="w-full gap-2">
              <BookOpen className="w-4 h-4" /> Enroll Now to Access
            </Button>
            <Link
              href="/learn"
              className={buttonVariants({ variant: "ghost", className: "w-full text-xs text-muted-foreground" })}
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Return to Learning Hub
            </Link>
          </form>
        </Card>
      </div>
    );
  }

  // 4. Handle Lesson without Authored Breakdown Content
  if (!lesson.breakdownContent) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center py-12 px-4">
        <Card className="max-w-md w-full bg-surface border-border/60 text-center p-8 space-y-6">
          <div className="w-14 h-14 rounded-full bg-muted/40 text-muted-foreground flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <span className="text-xs uppercase font-bold text-muted-foreground tracking-wider">
              {subject.name} • Chapter {lesson.chapter.order}
            </span>
            <h2 className="text-xl font-bold tracking-tight text-foreground">
              {lesson.title}
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              No breakdown content or interactive quiz has been authored for this lesson yet.
              You can still study the lesson on the curriculum page or continue to other lessons.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Link
              href={`/subjects/${subject.id}/lessons/${lesson.id}`}
              className={buttonVariants({ className: "w-full gap-2" })}
            >
              <BookOpen className="w-4 h-4" /> View Lesson Page
            </Link>
            <Link
              href={`/subjects/${subject.id}`}
              className={buttonVariants({ variant: "outline", className: "w-full gap-2" })}
            >
              Back to Subject Curriculum
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  // 5. Query Lesson Progress
  const progress = await prisma.lessonProgress.findUnique({
    where: {
      profileId_lessonId: {
        profileId: user.id,
        lessonId: lesson.id,
      },
    },
    select: { status: true },
  });

  const isInitiallyCompleted = progress?.status === LessonStatus.COMPLETED;

  // 6. Format Breakdown Content Data
  const contentData: BreakdownContentData = {
    lessonId: lesson.id,
    subjectId: subject.id,
    subjectName: subject.name,
    topicTitle: lesson.title,
    readingTime: `${lesson.breakdownContent.readingTimeMinutes} min read`,
    overview: lesson.breakdownContent.overview,
    summary: lesson.breakdownContent.summary,
    keyConcepts: lesson.breakdownContent.concepts.map((c) => ({
      title: c.title,
      explanation: c.explanation,
    })),
    steps: lesson.breakdownContent.steps.map((s) => ({
      title: s.title,
      description: s.description,
    })),
    importantTerms: lesson.breakdownContent.terms.map((t) => ({
      term: t.term,
      definition: t.definition,
    })),
    quiz: lesson.breakdownContent.quizQuestions.map((q) => ({
      id: q.id,
      question: q.question,
      options: q.options,
      order: q.order,
    })),
  };

  return (
    <BreakdownViewClient
      content={contentData}
      isInitiallyCompleted={isInitiallyCompleted}
    />
  );
}
