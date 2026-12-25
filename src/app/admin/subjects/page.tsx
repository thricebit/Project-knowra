import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { Role, Prisma } from "@prisma/client";
import { AdminSubjectsClient, type AdminSubjectRow } from "./AdminSubjectsClient";
import { AlertCircle } from "lucide-react";

type AdminSubjectWithChapters = Prisma.SubjectGetPayload<{
  include: {
    chapters: {
      select: { id: true };
    };
  };
}>;

export default async function AdminSubjectsPage() {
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

  let subjects: AdminSubjectRow[] = [];
  let dbError: string | null = null;

  try {
    const rawSubjects: AdminSubjectWithChapters[] = await prisma.subject.findMany({
      orderBy: { order: "asc" },
      include: {
        chapters: {
          select: { id: true },
        },
      },
    });

    subjects = rawSubjects.map((s: AdminSubjectWithChapters) => ({
      id: s.id,
      name: s.name,
      category: s.category,
      description: s.description,
      iconName: s.iconName,
      order: s.order,
      isArchived: s.isArchived,
      totalChapters: s.chapters.length,
    }));
  } catch (error) {
    console.error("AdminSubjectsPage: Error fetching subjects:", error);
    dbError = "Failed to load subjects from the database. Please verify connectivity.";
  }

  if (dbError) {
    return (
      <div className="p-8 text-center space-y-4">
        <div className="inline-flex p-3 rounded-full bg-destructive/10 text-destructive mb-2">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold">Subjects Directory Unavailable</h2>
        <p className="text-muted-foreground max-w-md mx-auto text-sm">{dbError}</p>
      </div>
    );
  }

  return <AdminSubjectsClient initialSubjects={subjects} />;
}
