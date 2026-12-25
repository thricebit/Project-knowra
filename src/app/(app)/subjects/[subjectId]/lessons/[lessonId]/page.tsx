import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getAuthenticatedProfile } from "@/lib/auth-profile";
import { Role } from "@prisma/client";
import { LessonViewClient } from "./LessonViewClient";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ subjectId: string; lessonId: string }>;
}) {
  const { subjectId, lessonId } = await params;

  // 1. Authoritative Server-Side User Authentication & Role Separation (memoized per-request)
  const profile = await getAuthenticatedProfile();

  if (!profile) {
    redirect(`/login?next=/subjects/${subjectId}/lessons/${lessonId}`);
  }

  if (profile.role !== Role.USER) {
    if (profile.role === Role.ADMIN) {
      redirect("/admin");
    }
    redirect("/login");
  }

  // 2. Parallel fetch: Lesson hierarchy, Enrollment status, and LessonProgress
  const [lesson, enrollment, rawProgress] = await Promise.all([
    prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        chapter: {
          include: {
            subject: {
              include: {
                chapters: {
                  where: { isArchived: false },
                  orderBy: { order: "asc" },
                  include: {
                    lessons: {
                      where: { isArchived: false },
                      orderBy: { order: "asc" },
                      select: { id: true, title: true, order: true },
                    },
                  },
                },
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
              },
            },
          },
        },
      },
    }),
    prisma.enrollment.findUnique({
      where: {
        profileId_subjectId: {
          profileId: profile.id,
          subjectId,
        },
      },
      select: { id: true },
    }),
    prisma.lessonProgress.findUnique({
      where: {
        profileId_lessonId: {
          profileId: profile.id,
          lessonId,
        },
      },
      select: {
        status: true,
        startedAt: true,
        completedAt: true,
      },
    }),
  ]);

  // Verify existence, parent subject match, and archival boundaries
  if (
    !lesson ||
    lesson.isArchived ||
    lesson.chapter.isArchived ||
    lesson.chapter.subject.isArchived ||
    lesson.chapter.subjectId !== subjectId
  ) {
    notFound();
  }

  const isEnrolled = Boolean(enrollment);
  const progress =
    isEnrolled && rawProgress
      ? {
          status: rawProgress.status,
          startedAt: rawProgress.startedAt ? rawProgress.startedAt.toISOString() : null,
          completedAt: rawProgress.completedAt ? rawProgress.completedAt.toISOString() : null,
        }
      : null;

  // 5. Flatten sequential lesson list to determine previous/next navigation
  const allSubjectLessons = lesson.chapter.subject.chapters.flatMap((c) =>
    c.lessons.map((l) => ({ id: l.id, title: l.title }))
  );
  const currentIndex = allSubjectLessons.findIndex((l) => l.id === lessonId);
  const previousLesson = currentIndex > 0 ? allSubjectLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < allSubjectLessons.length - 1
      ? allSubjectLessons[currentIndex + 1]
      : null;

  return (
    <LessonViewClient
      subject={{
        id: lesson.chapter.subject.id,
        name: lesson.chapter.subject.name,
        category: lesson.chapter.subject.category,
      }}
      chapter={{
        id: lesson.chapter.id,
        title: lesson.chapter.title,
        description: lesson.chapter.description,
        order: lesson.chapter.order,
      }}
      lesson={{
        id: lesson.id,
        title: lesson.title,
        durationMinutes: lesson.durationMinutes,
        order: lesson.order,
      }}
      isEnrolled={isEnrolled}
      progress={progress}
      previousLesson={previousLesson}
      nextLesson={nextLesson}
      breakdownContent={
        lesson.breakdownContent
          ? {
              overview: lesson.breakdownContent.overview,
              summary: lesson.breakdownContent.summary,
              readingTimeMinutes: lesson.breakdownContent.readingTimeMinutes,
              concepts: lesson.breakdownContent.concepts.map((c) => ({
                title: c.title,
                explanation: c.explanation,
              })),
              steps: lesson.breakdownContent.steps.map((s) => ({
                title: s.title,
                description: s.description,
              })),
              terms: lesson.breakdownContent.terms.map((t) => ({
                term: t.term,
                definition: t.definition,
              })),
              quiz: lesson.breakdownContent.quizQuestions.map((q) => ({
                id: q.id,
                question: q.question,
                options: q.options,
                order: q.order,
              })),
            }
          : null
      }
    />
  );
}

