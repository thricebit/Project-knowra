import { redirect } from "next/navigation";
import { getAuthenticatedProfile } from "@/lib/auth-profile";
import { getActiveCurriculumCatalog } from "@/lib/curriculum-cache";
import { prisma } from "@/lib/db";
import { Role, LessonStatus } from "@prisma/client";
import {
  LearnClient,
  EnrolledSubjectData,
  AvailableSubjectData,
  RecentActivityData,
} from "./LearnClient";

export default async function LearnPage() {
  // 1. Authoritative Server-Side User Authentication & Role Separation (memoized per-request)
  const profile = await getAuthenticatedProfile();

  if (!profile) {
    redirect("/login?next=/learn");
  }

  if (profile.role !== Role.USER) {
    if (profile.role === Role.ADMIN) {
      redirect("/admin");
    }
    redirect("/login");
  }

  const past7Days = new Date();
  past7Days.setDate(past7Days.getDate() - 7);

  // 2. Parallelize all independent queries + cached global curriculum catalog
  const [
    allSubjects,
    enrollments,
    progressRecords,
    userStats,
    rawActivities,
    pastWeekActivities,
  ] = await Promise.all([
    getActiveCurriculumCatalog(),
    prisma.enrollment.findMany({
      where: { profileId: profile.id },
      select: {
        subjectId: true,
        enrolledAt: true,
      },
      orderBy: { enrolledAt: "desc" },
    }),
    prisma.lessonProgress.findMany({
      where: { profileId: profile.id },
      select: {
        lessonId: true,
        status: true,
      },
    }),
    prisma.userStats.findUnique({
      where: { profileId: profile.id },
      select: {
        xp: true,
        level: true,
        streak: true,
      },
    }),
    prisma.userActivity.findMany({
      where: { profileId: profile.id },
      orderBy: { occurredAt: "desc" },
      take: 5,
      select: {
        id: true,
        action: true,
        description: true,
        occurredAt: true,
      },
    }),
    prisma.userActivity.findMany({
      where: {
        profileId: profile.id,
        occurredAt: { gte: past7Days },
      },
      select: { occurredAt: true },
    }),
  ]);

  const enrolledSubjectIds = new Set(enrollments.map((e) => e.subjectId));
  const progressMap = new Map(progressRecords.map((p) => [p.lessonId, p.status]));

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

      if (l.hasBreakdown) {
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
