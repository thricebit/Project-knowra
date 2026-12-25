import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { Role, Prisma } from "@prisma/client";
import { AdminCurriculumClient, type AdminSubjectCurriculumData } from "./AdminCurriculumClient";
import { AlertCircle } from "lucide-react";

type AdminSubjectCurriculumPayload = Prisma.SubjectGetPayload<{
  include: {
    chapters: {
      include: {
        lessons: true;
      };
    };
  };
}>;

export default async function AdminCurriculumPage() {
  const supabase = await createClient();
  const {
    data: { user: currentUser },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !currentUser) {
    redirect("/login");
  }

  // Authoritative server-side administrator authorization verification
  const currentProfile = await prisma.profile.findUnique({
    where: { id: currentUser.id },
    select: { role: true },
  });

  if (!currentProfile || currentProfile.role !== Role.ADMIN) {
    redirect("/dashboard");
  }

  let subjects: AdminSubjectCurriculumData[] = [];
  let dbError: string | null = null;

  try {
    const rawSubjects: AdminSubjectCurriculumPayload[] = await prisma.subject.findMany({
      orderBy: { order: "asc" },
      include: {
        chapters: {
          orderBy: { order: "asc" },
          include: {
            lessons: {
              orderBy: { order: "asc" },
            },
          },
        },
      },
    });

    subjects = rawSubjects.map((s: AdminSubjectCurriculumPayload) => ({
      id: s.id,
      name: s.name,
      category: s.category,
      description: s.description,
      iconName: s.iconName,
      order: s.order,
      isArchived: s.isArchived,
      chapters: s.chapters.map((ch) => ({
        id: ch.id,
        subjectId: ch.subjectId,
        title: ch.title,
        description: ch.description,
        order: ch.order,
        isArchived: ch.isArchived,
        lessons: ch.lessons.map((l) => ({
          id: l.id,
          chapterId: l.chapterId,
          title: l.title,
          durationMinutes: l.durationMinutes,
          order: l.order,
          isLocked: l.isLocked,
          isArchived: l.isArchived,
        })),
      })),
    }));
  } catch (error) {
    console.error("AdminCurriculumPage: Error fetching curriculum:", error);
    dbError = "Failed to load curriculum hierarchy from the database. Please verify connectivity.";
  }

  if (dbError) {
    return (
      <div className="p-8 text-center space-y-4">
        <div className="inline-flex p-3 rounded-full bg-destructive/10 text-destructive mb-2">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold">Curriculum Database Unavailable</h2>
        <p className="text-muted-foreground max-w-md mx-auto text-sm">{dbError}</p>
      </div>
    );
  }

  return <AdminCurriculumClient initialSubjects={subjects} />;
}
