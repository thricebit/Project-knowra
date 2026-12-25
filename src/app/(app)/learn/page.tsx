import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { Role, LessonStatus } from "@prisma/client";
import {
  LearnClient,
  EnrolledSubjectData,
  AvailableSubjectData,
  RecentActivityData,
} from "./LearnClient";

export default async function LearnPage() {
  // 1. Authoritative Server-Side User Authentication & Role Separation
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login?next=/learn");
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

  // 2. Query All Active Subjects with Active Chapters and Lessons
  const allSubjects = await prisma.subject.findMany({
    where: { isArchived: false },
    orderBy: { order: "asc" },
    include: {
      chapters: {
        where: { isArchived: false },
        orderBy: { order: "asc" },
        include: {
          lessons: {
            where: { isArchived: false },
            orderBy: { order: "asc" },
            select: {
              id: true,
              title: true,
              durationMinutes: true,
              order: true,
              breakdownContent: {
                select: { id: true },
              },
            },
          },
        },
      },
    },
  });

  // 3. Query Caller's Active Enrollments
  const enrollments = await prisma.enrollment.findMany({
    where: { profileId: user.id },
    select: {
      subjectId: true,
      enrolledAt: true,
    },
    orderBy: { enrolledAt: "desc" },
  });

  const enrolledSubjectIds = new Set(enrollments.map((e) => e.subjectId));

  // 4. Query Caller's Lesson Progress
  const progressRecords = await prisma.lessonProgress.findMany({
    where: { profileId: user.id },
    select: {
      lessonId: true,
      status: true,
      updatedAt: true,
    },
  });

  const progressMap = new Map(progressRecords.map((p) => [p.lessonId, p.status]));

  // 5. Query Caller's Stats and Activity
  const userStats = await prisma.userStats.findUnique({
    where: { profileId: user.id },
    select: {
      xp: true,
      level: true,
      streak: true,
    },
  });

  const rawActivities = await prisma.userActivity.findMany({
    where: { profileId: user.id },
    orderBy: { occurredAt: "desc" },
    take: 5,
  });

  // Calculate 7-day activity distribution
  const past7Days = new Date();
  past7Days.setDate(past7Days.getDate() - 7);

  const pastWeekActivities = await prisma.userActivity.findMany({
    where: {
      profileId: user.id,
      occurredAt: { gte: past7Days },
    },
    select: { occurredAt: true },
  });

  // Bucket past week activities into 7 days (Monday through Sunday)
  const weeklyActivityCounts = [0, 0, 0, 0, 0, 0, 0];
  for (const act of pastWeekActivities) {
    // JS getDay(): 0 = Sun, 1 = Mon, ..., 6 = Sat
    // We map: 0 = Mon, 1 = Tue, ..., 6 = Sun
    const day = act.occurredAt.getDay();
    const mappedIndex = day === 0 ? 6 : day - 1;
    weeklyActivityCounts[mappedIndex]++;
  }

  // 6. Process Enrolled Subjects & Determine Next Accessible Lessons
  const enrolledSubjectsData: EnrolledSubjectData[] = [];
  let continueSubjectCandidate: EnrolledSubjectData | null = null;
  let continueCandidateHasInProgress = false;

  for (const sub of allSubjects) {
    if (!enrolledSubjectIds.has(sub.id)) continue;

    const allLessons = sub.chapters.flatMap((c) => c.lessons);
    const totalLessons = allLessons.length;
    let completedLessons = 0;
    let remainingMinutes = 0;
    let authoredBreakdownsCount = 0;

    let nextLessonCandidate: {
      id: string;
      title: string;
      durationMinutes: number;
      isInProgress: boolean;
    } | null = null;

    let foundInProgress = false;
    let foundFirstIncomplete = false;

    for (const l of allLessons) {
      const status = progressMap.get(l.id);
      if (status === LessonStatus.COMPLETED) {
        completedLessons++;
      } else {
        remainingMinutes += l.durationMinutes;
        if (status === LessonStatus.IN_PROGRESS && !foundInProgress) {
          nextLessonCandidate = {
            id: l.id,
            title: l.title,
            durationMinutes: l.durationMinutes,
            isInProgress: true,
          };
          foundInProgress = true;
        } else if (!foundFirstIncomplete && !foundInProgress) {
          nextLessonCandidate = {
            id: l.id,
            title: l.title,
            durationMinutes: l.durationMinutes,
            isInProgress: false,
          };
          foundFirstIncomplete = true;
        }
      }

      if (l.breakdownContent) {
        authoredBreakdownsCount++;
      }
    }

    const progressPercentage =
      totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    const remainingHours = Math.floor(remainingMinutes / 60);
    const remainingMins = remainingMinutes % 60;
    const remainingTimeFormatted =
      remainingHours > 0 ? `${remainingHours}h ${remainingMins}m` : `${remainingMins}m`;

    const enrolledData: EnrolledSubjectData = {
      id: sub.id,
      name: sub.name,
      category: sub.category,
      description: sub.description,
      iconName: sub.iconName,
      totalChapters: sub.chapters.length,
      totalLessons,
      completedLessons,
      progressPercentage,
      remainingTimeFormatted,
      authoredBreakdownsCount,
      nextLesson: nextLessonCandidate,
    };

    enrolledSubjectsData.push(enrolledData);

    // Prioritize subject with an IN_PROGRESS lesson for "Jump Back In"
    if (nextLessonCandidate?.isInProgress && !continueCandidateHasInProgress) {
      continueSubjectCandidate = enrolledData;
      continueCandidateHasInProgress = true;
    } else if (!continueSubjectCandidate && nextLessonCandidate) {
      continueSubjectCandidate = enrolledData;
    }
  }

  // 7. Process Available Subjects
  const availableSubjectsData: AvailableSubjectData[] = [];
  for (const sub of allSubjects) {
    if (enrolledSubjectIds.has(sub.id)) continue;

    const allLessons = sub.chapters.flatMap((c) => c.lessons);
    const totalDuration = allLessons.reduce((acc, l) => acc + l.durationMinutes, 0);

    availableSubjectsData.push({
      id: sub.id,
      name: sub.name,
      category: sub.category,
      description: sub.description,
      iconName: sub.iconName,
      totalChapters: sub.chapters.length,
      totalLessons: allLessons.length,
      totalDurationMinutes: totalDuration,
    });
  }

  // 8. Compute Statistics
  let totalCompletedLessonsCount = 0;
  let totalStudyMinutes = 0;

  for (const sub of allSubjects) {
    for (const ch of sub.chapters) {
      for (const les of ch.lessons) {
        if (progressMap.get(les.id) === LessonStatus.COMPLETED) {
          totalCompletedLessonsCount++;
          totalStudyMinutes += les.durationMinutes;
        }
      }
    }
  }

  const totalStudyHours = Number((totalStudyMinutes / 60).toFixed(1));

  const recentActivitiesData: RecentActivityData[] = rawActivities.map((act) => {
    const d = act.occurredAt;
    const timeFormatted = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
    return {
      id: act.id,
      action: act.action,
      description: act.description,
      occurredAtFormatted: timeFormatted,
    };
  });

  return (
    <LearnClient
      enrolledSubjects={enrolledSubjectsData}
      availableSubjects={availableSubjectsData}
      continueSubject={continueSubjectCandidate}
      totalCompletedLessons={totalCompletedLessonsCount}
      totalStudyHours={totalStudyHours}
      currentStreak={userStats?.streak ?? 0}
      weeklyActivityCounts={weeklyActivityCounts}
      recentActivities={recentActivitiesData}
    />
  );
}
