import { prisma } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";
import { Prisma, LessonStatus } from "@prisma/client";
import { SubjectsClient, type SubjectItem } from "./SubjectsClient";
import { AlertCircle } from "lucide-react";

type SubjectWithCurriculum = Prisma.SubjectGetPayload<{
  include: {
    chapters: {
      select: {
        id: true;
        lessons: {
          select: { id: true };
        };
      };
    };
  };
}>;

export default async function SubjectsPage() {
  let initialSubjects: SubjectItem[] = [];
  let dbError: string | null = null;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    let enrolledSubjectIds = new Set<string>();
    let completedLessonIds = new Set<string>();

    if (user) {
      const [enrollments, progressRecords] = await Promise.all([
        prisma.enrollment.findMany({
          where: { profileId: user.id },
          select: { subjectId: true },
        }),
        prisma.lessonProgress.findMany({
          where: { profileId: user.id, status: LessonStatus.COMPLETED },
          select: { lessonId: true },
        }),
      ]);

      enrolledSubjectIds = new Set(enrollments.map((e) => e.subjectId));
      completedLessonIds = new Set(progressRecords.map((p) => p.lessonId));
    }

    const rawSubjects: SubjectWithCurriculum[] = await prisma.subject.findMany({
      where: { isArchived: false },
      orderBy: { order: "asc" },
      include: {
        chapters: {
          where: { isArchived: false },
          select: {
            id: true,
            lessons: {
              where: { isArchived: false },
              select: { id: true },
            },
          },
        },
      },
    });

    initialSubjects = rawSubjects.map((s: SubjectWithCurriculum) => {
      const totalChapters = s.chapters.length;
      const totalLessons = s.chapters.reduce((acc: number, c) => acc + c.lessons.length, 0);
      const isEnrolled = enrolledSubjectIds.has(s.id);

      const completedInSubject = s.chapters.reduce(
        (acc: number, ch) => acc + ch.lessons.filter((l) => completedLessonIds.has(l.id)).length,
        0
      );
      const progress = totalLessons > 0 ? Math.round((completedInSubject / totalLessons) * 100) : 0;

      return {
        id: s.id,
        name: s.name,
        description: s.description,
        category: s.category,
        iconName: s.iconName,
        totalChapters,
        totalLessons,
        completedLessons: completedInSubject,
        isEnrolled,
        progress,
      };
    });
  } catch (error) {
    console.error("SubjectsPage: Failed to load subjects from database:", error);
    dbError = "Unable to load subjects catalog from the database. Please verify connectivity.";
  }

  if (dbError) {
    return (
      <div className="py-16 text-center space-y-4">
        <div className="inline-flex p-3 rounded-full bg-destructive/10 text-destructive mb-2">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold">Catalog Unavailable</h2>
        <p className="text-muted-foreground max-w-md mx-auto text-sm">{dbError}</p>
      </div>
    );
  }

  return <SubjectsClient initialSubjects={initialSubjects} />;
}
