import { prisma } from "@/lib/db";
import { getAuthenticatedProfile } from "@/lib/auth-profile";
import { getActiveCurriculumCatalog, type CachedCatalogSubject } from "@/lib/curriculum-cache";
import { LessonStatus } from "@prisma/client";
import { SubjectsClient, type SubjectItem } from "./SubjectsClient";
import { AlertCircle } from "lucide-react";

export default async function SubjectsPage() {
  const profile = await getAuthenticatedProfile();

  let initialSubjects: SubjectItem[] = [];
  let dbError: string | null = null;

  try {
    const [rawSubjects, enrollments, progressRecords] = await Promise.all([
      getActiveCurriculumCatalog(),
      profile
        ? prisma.enrollment.findMany({
            where: { profileId: profile.id },
            select: { subjectId: true },
          })
        : Promise.resolve([]),
      profile
        ? prisma.lessonProgress.findMany({
            where: { profileId: profile.id, status: LessonStatus.COMPLETED },
            select: { lessonId: true },
          })
        : Promise.resolve([]),
    ]);

    const enrolledSubjectIds = new Set(enrollments.map((e) => e.subjectId));
    const completedLessonIds = new Set(progressRecords.map((p) => p.lessonId));

    initialSubjects = rawSubjects.map((s: CachedCatalogSubject) => {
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
