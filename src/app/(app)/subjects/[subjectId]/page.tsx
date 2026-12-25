import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";
import { Prisma, LessonStatus } from "@prisma/client";
import { SubjectDetailClient } from "./SubjectDetailClient";

type SubjectOverviewPayload = Prisma.SubjectGetPayload<{
  include: {
    chapters: {
      where: { isArchived: false };
      orderBy: { order: "asc" };
      include: {
        lessons: {
          where: { isArchived: false };
          orderBy: { order: "asc" };
        };
      };
    };
  };
}>;

export default async function SubjectOverviewPage({
  params,
}: {
  params: Promise<{ subjectId: string }>;
}) {
  const { subjectId } = await params;

  let subject: SubjectOverviewPayload | null = null;
  let isEnrolled = false;
  let completedLessonIds: string[] = [];

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const [subjectRecord, enrollment, progressList] = await Promise.all([
      prisma.subject.findUnique({
        where: { id: subjectId },
        include: {
          chapters: {
            where: { isArchived: false },
            orderBy: { order: "asc" },
            include: {
              lessons: {
                where: { isArchived: false },
                orderBy: { order: "asc" },
              },
            },
          },
        },
      }),
      user
        ? prisma.enrollment.findUnique({
            where: {
              profileId_subjectId: {
                profileId: user.id,
                subjectId,
              },
            },
          })
        : null,
      user
        ? prisma.lessonProgress.findMany({
            where: {
              profileId: user.id,
              status: LessonStatus.COMPLETED,
              lesson: { chapter: { subjectId } },
            },
            select: { lessonId: true },
          })
        : [],
    ]);

    subject = subjectRecord;
    isEnrolled = Boolean(enrollment);
    completedLessonIds = progressList.map((p) => p.lessonId);
  } catch (error) {
    console.error("SubjectOverviewPage: Error loading subject details:", error);
  }

  if (!subject || subject.isArchived) {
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
