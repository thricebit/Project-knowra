"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Search,
  PlayCircle,
  BookOpen,
  Clock,
  Activity,
  BookText,
  ChevronRight,
  Code,
  Database,
  Network,
  Cpu,
  Layers,
  Sparkles,
  CheckCircle2,
  FolderOpen,
  PlusCircle,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { enrollInSubjectAction } from "@/actions/learning";

export interface EnrolledSubjectData {
  id: string;
  name: string;
  category: string;
  description: string;
  iconName: string;
  totalChapters: number;
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
  remainingTimeFormatted: string;
  authoredBreakdownsCount: number;
  nextLesson: {
    id: string;
    title: string;
    durationMinutes: number;
    isInProgress: boolean;
  } | null;
}

export interface AvailableSubjectData {
  id: string;
  name: string;
  category: string;
  description: string;
  iconName: string;
  totalChapters: number;
  totalLessons: number;
  totalDurationMinutes: number;
}

export interface RecentActivityData {
  id: string;
  action: string;
  description: string;
  occurredAtFormatted: string;
}

export interface LearnClientProps {
  enrolledSubjects: EnrolledSubjectData[];
  availableSubjects: AvailableSubjectData[];
  continueSubject: EnrolledSubjectData | null;
  totalCompletedLessons: number;
  totalStudyHours: number;
  currentStreak: number;
  weeklyActivityCounts: number[]; // 7 elements [M, T, W, T, F, S, S]
  recentActivities: RecentActivityData[];
}

export function LearnClient({
  enrolledSubjects,
  availableSubjects,
  continueSubject,
  totalCompletedLessons,
  totalStudyHours,
  currentStreak,
  weeklyActivityCounts,
  recentActivities,
}: LearnClientProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [enrollingId, setEnrollingId] = useState<string | null>(null);
  const [enrollError, setEnrollError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const handleEnroll = async (subjectId: string) => {
    setEnrollingId(subjectId);
    setEnrollError(null);
    try {
      const res = await enrollInSubjectAction({ subjectId });
      if (!res.success) {
        setEnrollError(res.error || "Failed to enroll in subject.");
        setEnrollingId(null);
        return;
      }
      startTransition(() => {
        router.refresh();
      });
    } catch {
      setEnrollError("An unexpected error occurred during enrollment.");
    } finally {
      setEnrollingId(null);
    }
  };

  // Filter subjects based on search query
  const q = searchQuery.toLowerCase().trim();
  const filteredEnrolled = enrolledSubjects.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q)
  );

  const filteredAvailable = availableSubjects.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q)
  );

  const getSubjectIcon = (iconName: string) => {
    switch (iconName?.toLowerCase()) {
      case "code":
        return <Code className="w-5 h-5" />;
      case "database":
        return <Database className="w-5 h-5" />;
      case "network":
        return <Network className="w-5 h-5" />;
      case "cpu":
        return <Cpu className="w-5 h-5" />;
      case "layers":
        return <Layers className="w-5 h-5" />;
      default:
        return <BookOpen className="w-5 h-5" />;
    }
  };

  const maxWeekly = Math.max(...weeklyActivityCounts, 1);
  const dayLabels = ["M", "T", "W", "T", "F", "S", "S"];

  return (
    <div className="pb-12 space-y-10 md:space-y-14">
      {/* A. Page Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Your Learning Space</h1>
          <p className="text-lg text-muted-foreground">
            Pick up where you left off or discover new undergraduate CSE programs.
          </p>
        </div>
        <div className="w-full md:w-80 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search learning materials..."
            className="pl-9 bg-surface border-border/60 focus-visible:ring-primary/20"
          />
        </div>
      </header>

      {/* Global Enrollment Error Banner */}
      {enrollError && (
        <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{enrollError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
        <div className="lg:col-span-2 space-y-10 md:space-y-14">
          {/* B. Continue Learning / Jump Back In */}
          <section>
            <h2 className="text-xl font-semibold tracking-tight mb-5">Jump Back In</h2>
            {continueSubject && continueSubject.nextLesson ? (
              <div className="group rounded-2xl border border-border/60 bg-surface hover:border-primary/40 transition-colors p-6 md:p-8 flex flex-col md:flex-row gap-8 items-start md:items-center relative overflow-hidden">
                <div className="absolute -right-20 -top-20 opacity-[0.03] pointer-events-none">
                  <BookText className="w-64 h-64" />
                </div>

                <div className="flex-1 relative z-10 w-full">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                      {continueSubject.name} • {continueSubject.category}
                    </span>
                    {continueSubject.nextLesson.isInProgress && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-warning/15 text-warning border border-warning/30">
                        In Progress
                      </span>
                    )}
                  </div>

                  <h3 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors">
                    {continueSubject.nextLesson.title}
                  </h3>
                  <p className="text-muted-foreground mb-6 leading-relaxed max-w-xl text-sm">
                    {continueSubject.description}
                  </p>

                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between items-end text-sm">
                      <span className="font-medium text-foreground">
                        {continueSubject.progressPercentage}% Complete
                      </span>
                      <span className="text-muted-foreground text-xs">
                        {continueSubject.completedLessons} of {continueSubject.totalLessons} lessons
                      </span>
                    </div>
                    <Progress value={continueSubject.progressPercentage} className="h-2" />
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <Link
                      href={`/subjects/${continueSubject.id}/lessons/${continueSubject.nextLesson.id}`}
                      prefetch={false}
                      className={buttonVariants({ className: "w-full md:w-auto gap-2" })}
                    >
                      <PlayCircle className="w-4 h-4" />
                      Continue Learning
                    </Link>
                    <Link
                      href={`/learn/breakdown/${continueSubject.nextLesson.id}`}
                      prefetch={false}
                      className={buttonVariants({
                        variant: "outline",
                        className: "w-full md:w-auto gap-2",
                      })}
                    >
                      <Sparkles className="w-4 h-4 text-warning" />
                      Open Breakdown & Quiz
                    </Link>
                  </div>
                </div>
              </div>
            ) : enrolledSubjects.length > 0 ? (
              // All enrolled subjects completed or no next lesson
              <div className="rounded-2xl border border-success/30 bg-success/5 p-6 md:p-8 flex items-center gap-4">
                <CheckCircle2 className="w-10 h-10 text-success shrink-0" />
                <div>
                  <h3 className="text-lg font-bold text-foreground">All Caught Up!</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    You have completed all active lessons in your enrolled subjects. Explore more
                    programs below to continue expanding your CSE knowledge.
                  </p>
                </div>
              </div>
            ) : (
              // Empty State: No enrollments yet
              <div className="rounded-2xl border border-dashed border-border/80 bg-surface/50 p-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
                  <FolderOpen className="w-6 h-6" />
                </div>
                <div className="max-w-md mx-auto">
                  <h3 className="font-semibold text-lg text-foreground">No Enrolled Programs Yet</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Select an undergraduate computer science subject from Available Programs below to
                    begin your structured curriculum.
                  </p>
                </div>
                <Link
                  href="/subjects"
                  className={buttonVariants({ variant: "default", size: "sm", className: "gap-2" })}
                >
                  <BookOpen className="w-4 h-4" /> Browse Catalog
                </Link>
              </div>
            )}
          </section>

          {/* C. Enrolled Courses */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold tracking-tight">Active Courses</h2>
              <span className="text-xs text-muted-foreground font-medium">
                {enrolledSubjects.length} Enrolled
              </span>
            </div>

            {filteredEnrolled.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredEnrolled.map((course) => (
                  <Card
                    key={course.id}
                    className="hover:border-primary/30 transition-colors flex flex-col h-full bg-surface"
                  >
                    <CardHeader>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                          {course.category}
                        </span>
                        {course.progressPercentage === 100 && (
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-success/15 text-success border border-success/30">
                            Completed
                          </span>
                        )}
                      </div>
                      <CardTitle className="text-lg group-hover/card:text-primary transition-colors line-clamp-1">
                        {course.name}
                      </CardTitle>
                      <CardDescription className="line-clamp-2 mt-2 text-xs">
                        {course.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="mt-auto">
                      <div className="space-y-2">
                        <div className="flex justify-between items-end text-xs">
                          <span className="font-medium text-foreground">
                            {course.progressPercentage}%
                          </span>
                          <span className="text-muted-foreground">
                            {course.completedLessons}/{course.totalLessons} lessons
                          </span>
                        </div>
                        <Progress value={course.progressPercentage} className="h-1.5" />
                      </div>
                    </CardContent>
                    <CardFooter className="pt-4 border-t border-border/40 bg-transparent flex justify-between items-center">
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{course.remainingTimeFormatted} left</span>
                      </div>
                      <Link
                        href={`/subjects/${course.id}`}
                        prefetch={false}
                        className={buttonVariants({
                          variant: "ghost",
                          size: "sm",
                          className:
                            "gap-1.5 text-primary hover:text-primary hover:bg-primary/10",
                        })}
                      >
                        Open <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : enrolledSubjects.length > 0 ? (
              <div className="p-6 rounded-xl border border-border/50 text-center text-muted-foreground text-sm">
                No enrolled subjects match your search query &quot;{searchQuery}&quot;.
              </div>
            ) : (
              <div className="p-6 rounded-xl border border-dashed border-border/60 text-center text-muted-foreground text-sm">
                You are not currently enrolled in any subjects. Enroll below to track your progress.
              </div>
            )}
          </section>

          {/* D. Available Programs / Explore Subjects */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold tracking-tight">Available Programs</h2>
              <Link href="/subjects" className="text-sm font-medium text-primary hover:underline">
                Browse full catalog
              </Link>
            </div>

            {filteredAvailable.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredAvailable.map((subject) => {
                  const isCurrentEnrolling = enrollingId === subject.id;
                  return (
                    <div
                      key={subject.id}
                      className="group p-5 rounded-xl border border-border/50 bg-surface hover:bg-surface-muted transition-colors flex flex-col justify-between gap-4"
                    >
                      <div className="flex items-start gap-4">
                        <div className="p-3 rounded-xl bg-primary/10 text-primary shrink-0 group-hover:scale-110 transition-transform">
                          {getSubjectIcon(subject.iconName)}
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                            {subject.category}
                          </span>
                          <h3 className="font-semibold text-base mb-1 group-hover:text-primary transition-colors line-clamp-1">
                            {subject.name}
                          </h3>
                          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                            {subject.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-border/40 text-xs">
                        <span className="text-muted-foreground">
                          {subject.totalChapters} chapters • {subject.totalLessons} lessons
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEnroll(subject.id)}
                          disabled={isCurrentEnrolling}
                          className="h-8 gap-1.5 text-xs text-primary hover:text-primary hover:bg-primary/10"
                        >
                          {isCurrentEnrolling ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <PlusCircle className="w-3.5 h-3.5" />
                          )}
                          <span>Enroll</span>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : availableSubjects.length > 0 ? (
              <div className="p-6 rounded-xl border border-border/50 text-center text-muted-foreground text-sm">
                No available programs match &quot;{searchQuery}&quot;.
              </div>
            ) : (
              <div className="p-6 rounded-xl border border-success/30 bg-success/5 text-center text-sm text-foreground">
                🎉 Congratulations! You are enrolled in all available programs.
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN - Activity Overview & Stats */}
        <div className="space-y-8">
          <section className="bg-surface rounded-2xl border border-border/60 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <Activity className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold tracking-tight">Activity Overview</h2>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Lessons Completed</p>
                  <p className="text-3xl font-bold tracking-tight">{totalCompletedLessons}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <BookOpen className="w-5 h-5" />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Learning Time</p>
                  <p className="text-3xl font-bold tracking-tight">
                    {totalStudyHours}
                    <span className="text-lg font-normal text-muted-foreground ml-1">hrs</span>
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-info/10 flex items-center justify-center text-info">
                  <Clock className="w-5 h-5" />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Current Streak</p>
                  <p className="text-3xl font-bold tracking-tight">
                    {currentStreak}
                    <span className="text-lg font-normal text-muted-foreground ml-1">days</span>
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-warning/10 flex items-center justify-center text-warning">
                  <Sparkles className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Weekly Activity Distribution */}
            <div className="mt-8 pt-6 border-t border-border/40">
              <p className="text-sm font-medium text-muted-foreground mb-4">Past 7 Days</p>
              <div className="flex items-end justify-between h-20 gap-2">
                {weeklyActivityCounts.map((count, i) => {
                  const heightPercent = count > 0 ? Math.max((count / maxWeekly) * 100, 15) : 4;
                  return (
                    <div
                      key={i}
                      className="flex flex-col items-center gap-2 flex-1 group/bar cursor-default"
                      title={`${count} activities on ${dayLabels[i]}`}
                    >
                      <div className="w-full bg-primary/10 rounded-sm relative flex-1 overflow-hidden">
                        <div
                          className={`absolute bottom-0 left-0 w-full rounded-sm transition-all ${
                            count > 0 ? "bg-primary group-hover/bar:bg-primary/80" : "bg-muted/40"
                          }`}
                          style={{ height: `${heightPercent}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-medium text-muted-foreground uppercase">
                        {dayLabels[i]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Genuine Recent Activity Ledger */}
          <section className="bg-surface rounded-2xl border border-border/60 p-6 shadow-sm space-y-4">
            <h3 className="font-semibold text-base">Recent Activity</h3>
            {recentActivities.length > 0 ? (
              <div className="space-y-3">
                {recentActivities.map((act) => (
                  <div
                    key={act.id}
                    className="p-3 rounded-xl border border-border/40 bg-surface-muted/30 text-xs space-y-1"
                  >
                    <p className="font-medium text-foreground">{act.description}</p>
                    <span className="text-[10px] text-muted-foreground">
                      {act.occurredAtFormatted}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-6 text-center text-xs text-muted-foreground">
                No recent activity recorded yet. Study lessons or submit quizzes to build your ledger.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

