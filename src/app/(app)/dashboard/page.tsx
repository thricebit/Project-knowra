import { Progress } from "@/components/ui/progress";
import { Flame, Zap, Brain, Target, BookOpen, ChevronRight, Compass } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedProfile } from "@/lib/auth-profile";
import { prisma } from "@/lib/db";
import { LessonStatus, Role } from "@prisma/client";

export default async function DashboardPage() {
  const profile = await getAuthenticatedProfile();

  if (!profile) {
    redirect("/login");
  }

  // Authoritative server-side role check
  if (profile.role !== Role.USER) {
    if (profile.role === Role.ADMIN) {
      redirect("/admin");
    }
    redirect("/login");
  }

  const userName = profile.displayName || "there";

  // Real database queries for genuine enrollments and progress
  const [enrollments, userProgressList, userStats] = await Promise.all([
    prisma.enrollment.findMany({
      where: { profileId: profile.id },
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
                },
              },
            },
          },
        },
      },
      orderBy: { enrolledAt: "desc" },
    }),
    prisma.lessonProgress.findMany({
      where: { profileId: profile.id },
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            chapter: {
              select: {
                id: true,
                title: true,
                subjectId: true,
                subject: {
                  select: { id: true, name: true },
                },
              },
            },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.userStats.findUnique({
      where: { profileId: profile.id },
    }),
  ]);

  const completedLessonIdSet = new Set(
    userProgressList.filter((p) => p.status === LessonStatus.COMPLETED).map((p) => p.lessonId)
  );

  const enrolledPrograms = enrollments.map((enr) => {
    const s = enr.subject;
    const allSubjectLessons = s.chapters.flatMap((c) => c.lessons);
    const totalLessons = allSubjectLessons.length;
    const completedCount = allSubjectLessons.filter((l) => completedLessonIdSet.has(l.id)).length;
    const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    // Find first incomplete lesson for direct "Continue Learning" access
    const nextLesson = allSubjectLessons.find((l) => !completedLessonIdSet.has(l.id)) || allSubjectLessons[0] || null;

    return {
      enrollmentId: enr.id,
      subjectId: s.id,
      subjectName: s.name,
      category: s.category,
      totalChapters: s.chapters.length,
      totalLessons,
      completedLessons: completedCount,
      progressPercent,
      nextLesson,
    };
  });

  return (
    <div className="pb-8">
      {/* Welcome Section */}
      <div className="mb-8 md:mb-12">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back, {userName}</h1>
        <p className="text-lg text-muted-foreground">
          {enrolledPrograms.length > 0
            ? `Ready to continue learning ${enrolledPrograms[0].subjectName}?`
            : "Explore our undergraduate Computer Science & Engineering catalog to begin learning."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
        {/* LEFT COLUMN - Primary Actions & Content */}
        <div className="lg:col-span-2 space-y-10 md:space-y-12">
          {/* Continue Learning */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold tracking-tight">Continue Learning</h2>
              {enrolledPrograms.length > 0 && (
                <Link href="/subjects" className="text-sm font-medium text-primary hover:underline">
                  Browse catalog
                </Link>
              )}
            </div>

            {enrolledPrograms.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {enrolledPrograms.slice(0, 4).map((program) => {
                  const lessonLink = program.nextLesson
                    ? `/subjects/${program.subjectId}/lessons/${program.nextLesson.id}`
                    : `/subjects/${program.subjectId}`;

                  return (
                    <Link
                      key={program.subjectId}
                      href={lessonLink}
                      className="group p-5 rounded-2xl border border-border/60 bg-surface hover:border-primary/40 transition-colors cursor-pointer flex flex-col"
                    >
                      <div className="flex justify-between items-start mb-6">
                        <div className="p-2 rounded-xl bg-primary/10 text-primary">
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-medium text-muted-foreground">
                          {program.completedLessons} / {program.totalLessons} lessons
                        </span>
                      </div>
                      <h3 className="font-medium text-xs text-muted-foreground uppercase tracking-wider mb-1">
                        {program.subjectName}
                      </h3>
                      <h4 className="font-semibold text-base mb-6 group-hover:text-primary transition-colors line-clamp-1">
                        {program.nextLesson ? program.nextLesson.title : "Curriculum Completed"}
                      </h4>
                      <div className="mt-auto flex items-center justify-between gap-4">
                        <Progress value={program.progressPercent} className="h-1.5 flex-1" />
                        <span className="text-xs font-medium text-muted-foreground">
                          {program.progressPercent}%
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              /* Empty State when student has no enrollments */
              <div className="p-8 rounded-2xl border border-dashed border-border/60 bg-surface text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
                  <Compass className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-semibold text-base">No Active Enrollments Yet</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                    You haven&apos;t enrolled in any Computer Science &amp; Engineering subjects yet. Explore our curated catalog to begin your learning journey.
                  </p>
                </div>
                <Link
                  href="/subjects"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:bg-primary/90 transition-colors"
                >
                  <BookOpen className="w-4 h-4" /> Browse &amp; Enroll in Subjects
                </Link>
              </div>
            )}
          </section>

          {/* Enrolled Subjects List */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold tracking-tight">Your Enrolled Subjects</h2>
              <Link href="/subjects" className="text-sm font-medium text-primary hover:underline">
                View all subjects
              </Link>
            </div>

            {enrolledPrograms.length > 0 ? (
              <div className="space-y-3">
                {enrolledPrograms.map((program) => (
                  <Link
                    key={program.subjectId}
                    href={`/subjects/${program.subjectId}`}
                    className="flex items-center justify-between p-4 rounded-xl border border-border/40 hover:bg-surface-muted transition-colors cursor-pointer group bg-surface"
                  >
                    <div className="flex-1">
                      <h3 className="font-medium mb-1 group-hover:text-primary transition-colors text-sm">
                        {program.subjectName}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{program.completedLessons} / {program.totalLessons} lessons completed</span>
                        <span>•</span>
                        <span>{program.totalChapters} chapters</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right hidden sm:block">
                        <div className="text-sm font-medium text-foreground">{program.progressPercent}%</div>
                        <div className="text-xs text-muted-foreground">Progress</div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-6 rounded-xl border border-border/40 bg-surface text-center text-sm text-muted-foreground">
                Browse our 19 undergraduate CSE subjects and enroll in your first program.
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN - Overview & Stats */}
        <div className="space-y-8">
          {/* Learning Focus / Review Card */}
          <section className="relative overflow-hidden rounded-2xl bg-primary p-6 text-primary-foreground shadow-sm">
            <div className="pointer-events-none absolute -right-4 -top-4 opacity-10">
              <Brain className="h-32 w-32 text-white" />
            </div>

            <div className="relative z-10 space-y-4">
              <div>
                <h2 className="text-sm font-medium opacity-90">Active Learning</h2>
                <div className="text-3xl font-bold tracking-tight pt-1">
                  {enrolledPrograms.length} {enrolledPrograms.length === 1 ? "Program" : "Programs"}
                </div>
                <p className="text-xs opacity-80 pt-1">
                  {completedLessonIdSet.size} total lessons completed across your curriculum.
                </p>
              </div>

              {enrolledPrograms.length > 0 && enrolledPrograms[0].nextLesson ? (
                <Link
                  href={`/subjects/${enrolledPrograms[0].subjectId}/lessons/${enrolledPrograms[0].nextLesson.id}`}
                  className="block text-center w-full rounded-lg bg-white/20 hover:bg-white/30 text-white font-medium text-sm py-2 px-3 transition-colors backdrop-blur-sm"
                >
                  Resume Next Lesson
                </Link>
              ) : (
                <Link
                  href="/subjects"
                  className="block text-center w-full rounded-lg bg-white/20 hover:bg-white/30 text-white font-medium text-sm py-2 px-3 transition-colors backdrop-blur-sm"
                >
                  Explore Curriculum
                </Link>
              )}
            </div>
          </section>

          {/* Genuine Student Overview */}
          <section className="space-y-4">
            <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
              Student Stats
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-xl bg-surface border border-border/50">
                <div className="flex items-center gap-2 text-muted-foreground mb-2 text-xs font-medium">
                  <Flame className="w-4 h-4 text-warning" /> Current Streak
                </div>
                <div className="text-2xl font-bold tracking-tight">
                  {userStats?.streak || 0}{" "}
                  <span className="text-sm font-normal text-muted-foreground ml-0.5">days</span>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-surface border border-border/50">
                <div className="flex items-center gap-2 text-muted-foreground mb-2 text-xs font-medium">
                  <Target className="w-4 h-4 text-info" /> Completed
                </div>
                <div className="text-2xl font-bold tracking-tight">
                  {completedLessonIdSet.size}{" "}
                  <span className="text-sm font-normal text-muted-foreground ml-0.5">lessons</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface border border-border/50">
              <div className="flex justify-between items-end mb-3">
                <div className="flex items-center gap-2 font-medium text-sm">
                  <Zap className="w-4 h-4 text-primary" /> Level {userStats?.level || 1}
                </div>
                <div className="text-xs font-medium text-muted-foreground">
                  {userStats?.xp || 0} XP
                </div>
              </div>
              <Progress value={Math.min(100, ((userStats?.xp || 0) % 500) / 5)} className="h-1.5" />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
