import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";

export default async function LearnLessonRedirectPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: {
      id: true,
      chapter: {
        select: {
          subjectId: true,
        },
      },
    },
  });

  if (!lesson) {
    notFound();
  }

  redirect(`/subjects/${lesson.chapter.subjectId}/lessons/${lesson.id}`);
}

