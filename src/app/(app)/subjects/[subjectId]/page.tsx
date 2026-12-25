import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getAuthenticatedProfile } from "@/lib/auth-profile";
import { getActiveSubjectDetail, type CachedCatalogSubject } from "@/lib/curriculum-cache";
import { LessonStatus } from "@prisma/client";
import { SubjectDetailClient } from "./SubjectDetailClient";

export default async function SubjectOverviewPage({
  params,
}: {
  params: Promise<{ subjectId: string }>;
}) {
  const { subjectId } = await params;

  let subject: CachedCatalogSubject | null = null;
  let isEnrolled = false;
  let completedLessonIds: string[] = [];

  try {
    const profile = await getAuthenticatedProfile();

    const [subjectRecord, enrollment, progressList] = await Promise.all([
      getActiveSubjectDetail(subjectId),
      profile
        ? prisma.enrollment.findUnique({
            where: {
              profileId_subjectId: {
                profileId: profile.id,
                subjectId,
              },
            },
            select: { id: true },
          })
        : Promise.resolve(null),
      profile
        ? prisma.lessonProgress.findMany({
            where: {
              profileId: profile.id,
              status: LessonStatus.COMPLETED,
              lesson: { chapter: { subjectId } },
            },
            select: { lessonId: true },
          })
        : Promise.resolve([]),
    ]);

    subject = subjectRecord;
    isEnrolled = Boolean(enrollment);
    completedLessonIds = progressList.map((p) => p.lessonId);
  } catch (error) {
    console.error("SubjectOverviewPage: Error loading subject details:", error);
  }

  if (!subject) {
    notFound();
  }

  return (
    <SubjectDetailClient
      subject={subject}
      isEnrolled={isEnrolled}
      completedLessonIds={completedLessonIds}
    />
  );
}
