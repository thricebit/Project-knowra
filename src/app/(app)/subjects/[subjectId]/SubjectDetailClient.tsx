"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { 
  ArrowLeft, Clock, BookOpen, CheckCircle2, Circle, 
  Lock, ChevronDown, Code, Database, Network, 
  Cpu, Calculator, Sigma, Layers, Brain, Globe,
  GraduationCap, PlayCircle, Loader2, AlertCircle,
  type LucideIcon
} from "lucide-react";
import { enrollInSubjectAction } from "@/actions/learning";

const ICONS: Record<string, LucideIcon> = {
  Code,
  Database,
  Network,
  Cpu,
  Calculator,
  Sigma,
  Layers,
  Brain,
  Lock,
  Globe,
  BookOpen,
};

export interface LessonDetailItem {
  id: string;
  title: string;
  durationMinutes: number;
  order: number;
  isLocked: boolean;
}

export interface ChapterDetailItem {
  id: string;
  title: string;
  description: string;
  order: number;
  lessons: LessonDetailItem[];
}

export interface SubjectDetailProps {
  subject: {
    id: string;
    name: string;
    description: string;
    category: string;
    iconName: string;
    chapters: ChapterDetailItem[];
  };
  isEnrolled?: boolean;
  completedLessonIds?: string[];
}

function ChapterAccordion({ 
  chapter, 
  index,
  subjectId,
  isEnrolled,
  completedLessonIds,
}: { 
  chapter: ChapterDetailItem; 
  index: number;
  subjectId: string;
  isEnrolled: boolean;
  completedLessonIds: string[];
}) {
  const [isOpen, setIsOpen] = useState(index === 0);

  return (
    <div className="border border-border/60 rounded-xl bg-surface overflow-hidden transition-all duration-200">
      <button 
        className="w-full flex items-center justify-between p-5 text-left hover:bg-surface-muted transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm">
            {index + 1}
          </div>
          <div>
            <h3 className="font-semibold text-base mb-1 group-hover:text-primary transition-colors">{chapter.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-1 mb-2">{chapter.description}</p>
            <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
              <span className="flex items-center gap-1"><BookOpen className="w-3.5 h-3.5"/> {chapter.lessons.length} lessons</span>
            </div>
          </div>
        </div>
        <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>
      
      {isOpen && (
        <div className="border-t border-border/40 bg-background/50 p-3 space-y-1">
          {chapter.lessons.map((lesson, idx) => (
            <LessonRow 
              key={lesson.id} 
              lesson={lesson} 
              index={idx}
              subjectId={subjectId}
              isEnrolled={isEnrolled}
              isCompleted={completedLessonIds.includes(lesson.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function LessonRow({ 
  lesson, 
  index,
  subjectId,
  isEnrolled,
  isCompleted,
}: { 
  lesson: LessonDetailItem; 
  index: number;
  subjectId: string;
  isEnrolled: boolean;
  isCompleted: boolean;
}) {
  const lessonUrl = `/subjects/${subjectId}/lessons/${lesson.id}`;

  return (
    <Link 
      href={lessonUrl}
      prefetch={false}
      className="w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors bg-background/40 hover:bg-surface/80 group"
    >
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-muted-foreground/60 w-5 text-center font-mono">{index + 1}</span>
        {isCompleted ? (
          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
        ) : !isEnrolled ? (
          <Lock className="w-4 h-4 text-muted-foreground/50 shrink-0" />
        ) : (
          <Circle className="w-4 h-4 text-muted-foreground/60 shrink-0" />
        )}
        <span className={`text-sm font-medium transition-colors ${isCompleted ? "text-foreground line-through opacity-80" : "text-foreground group-hover:text-primary"}`}>
          {lesson.title}
        </span>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-xs text-muted-foreground flex items-center gap-1 font-mono">
          <Clock className="w-3.5 h-3.5 text-muted-foreground/70" />
          {lesson.durationMinutes > 0 ? `${lesson.durationMinutes}m` : "15m"}
        </span>
        {isCompleted ? (
          <Badge variant="default" className="text-[10px] bg-success/15 text-success border-success/30 font-medium py-0 px-1.5 h-4">
            Completed
          </Badge>
        ) : !isEnrolled ? (
          <Badge variant="outline" className="text-[10px] text-muted-foreground font-normal py-0 px-1.5 h-4 border-border/50 hidden sm:inline-flex">
            Enroll to access
          </Badge>
        ) : (
          <Badge variant="outline" className="text-[10px] text-primary/80 font-normal py-0 px-1.5 h-4 border-primary/30 hidden sm:inline-flex">
            Ready
          </Badge>
        )}
      </div>
    </Link>
  );
}

export function SubjectDetailClient({ 
  subject, 
  isEnrolled = false, 
  completedLessonIds = [] 
}: SubjectDetailProps) {
  const router = useRouter();
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [enrollError, setEnrollError] = useState("");

  const IconComponent = ICONS[subject.iconName] || BookOpen;

  const totalChapters = subject.chapters.length;
  const totalLessons = subject.chapters.reduce((acc, c) => acc + c.lessons.length, 0);
  const totalMinutes = subject.chapters.reduce(
    (acc, c) => acc + c.lessons.reduce((lacc, l) => lacc + (l.durationMinutes || 15), 0),
    0
  );
  const estimatedHours = totalMinutes > 0 ? `${Math.ceil(totalMinutes / 60)}h` : "TBD";

  const completedCount = subject.chapters.reduce(
    (acc, ch) => acc + ch.lessons.filter(l => completedLessonIds.includes(l.id)).length,
    0
  );
  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  // Find first incomplete lesson for direct "Continue Learning" link
  let firstIncompleteLesson: LessonDetailItem | null = null;
  for (const chapter of subject.chapters) {
    for (const lesson of chapter.lessons) {
      if (!completedLessonIds.includes(lesson.id)) {
        firstIncompleteLesson = lesson;
        break;
      }
    }
    if (firstIncompleteLesson) break;
  }

  const handleEnroll = async () => {
    setIsEnrolling(true);
    setEnrollError("");

    try {
      const res = await enrollInSubjectAction({ subjectId: subject.id });
      if (!res.success) {
        setEnrollError(res.error || "Failed to enroll in subject.");
        setIsEnrolling(false);
        return;
      }

      router.refresh();
    } catch {
      setEnrollError("An unexpected error occurred during enrollment.");
    } finally {
      setIsEnrolling(false);
    }
  };

  return (
    <div className="pb-12 max-w-5xl mx-auto space-y-8">
      {/* Navigation */}
      <div>
        <Link
          href="/subjects"
          className={buttonVariants({
            variant: "ghost",
            size: "sm",
            className: "gap-2 -ml-3 text-muted-foreground hover:text-foreground",
          })}
        >
          <ArrowLeft className="w-4 h-4" /> Back to Subjects
        </Link>
      </div>

      {/* A. Subject Header */}
      <div className="flex flex-col md:flex-row gap-6 md:gap-10 items-start">
        <div className="p-4 md:p-6 rounded-2xl bg-primary/10 text-primary shrink-0">
          <IconComponent className="w-12 h-12 md:w-16 md:h-16" />
        </div>
        <div className="flex-1 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline">{subject.category}</Badge>
              {isEnrolled && (
                <Badge className="text-xs bg-success/15 text-success border-success/30 font-medium">
                  Enrolled
                </Badge>
              )}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{subject.name}</h1>
            <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">{subject.description}</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-4 md:gap-6 pt-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <BookOpen className="w-4 h-4 text-muted-foreground" />
              <span>{totalChapters} chapters</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-border" />
            <div className="flex items-center gap-2 text-sm font-medium">
              <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
              <span>{totalLessons} lessons</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-border" />
            <div className="flex items-center gap-2 text-sm font-medium">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span>~{estimatedHours} ({totalMinutes} mins)</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 pt-6">
        {/* Main Content Column */}
        <div className="lg:col-span-2 space-y-8">
          {/* Curriculum Section */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold tracking-tight">Curriculum Structure</h2>
              <span className="text-sm font-medium text-muted-foreground">
                {totalChapters} chapters • {totalLessons} lessons
              </span>
            </div>
            
            {totalChapters > 0 ? (
              <div className="space-y-4">
                {subject.chapters.map((chapter, idx) => (
                  <ChapterAccordion 
                    key={chapter.id} 
                    chapter={chapter} 
                    index={idx}
                    subjectId={subject.id}
                    isEnrolled={isEnrolled}
                    completedLessonIds={completedLessonIds}
                  />
                ))}
              </div>
            ) : (
              <div className="py-12 px-6 text-center border border-dashed border-border rounded-xl bg-surface/50">
                <div className="inline-flex p-3 rounded-full bg-muted mb-3 text-muted-foreground">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-base font-semibold text-foreground mb-1">Curriculum Under Development</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Chapters and structured learning modules for {subject.name} are currently being curated. Check back soon!
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="bg-surface shadow-sm sticky top-6">
            <div className="p-6">
              <h3 className="font-semibold text-lg mb-4">Subject Overview</h3>
              
              <div className="space-y-3.5 text-sm">
                <div className="flex items-center justify-between pb-3 border-b border-border/40">
                  <span className="text-muted-foreground">Discipline</span>
                  <span className="font-medium text-foreground">{subject.category}</span>
                </div>
                <div className="flex items-center justify-between pb-3 border-b border-border/40">
                  <span className="text-muted-foreground">Total Chapters</span>
                  <span className="font-medium text-foreground">{totalChapters}</span>
                </div>
                <div className="flex items-center justify-between pb-3 border-b border-border/40">
                  <span className="text-muted-foreground">Total Lessons</span>
                  <span className="font-medium text-foreground">{totalLessons}</span>
                </div>
                <div className="flex items-center justify-between pb-3 border-b border-border/40">
                  <span className="text-muted-foreground">Estimated Study Time</span>
                  <span className="font-medium text-foreground">~{estimatedHours}</span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-muted-foreground">Enrollment Status</span>
                  {isEnrolled ? (
                    <Badge variant="default" className="text-xs bg-success/15 text-success border-success/30 font-medium">
                      Enrolled
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-xs font-normal">
                      Open Access
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            
            {/* Action Box */}
            <div className="p-6 bg-surface-muted/50 border-t border-border/40 space-y-3">
              {isEnrolled ? (
                <>
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Curriculum Progress</span>
                      <span>{completedCount} / {totalLessons} ({progressPercent}%)</span>
                    </div>
                    <Progress value={progressPercent} className="h-1.5" />
                  </div>
                  <Link
                    href={
                      firstIncompleteLesson
                        ? `/subjects/${subject.id}/lessons/${firstIncompleteLesson.id}`
                        : `/subjects/${subject.id}/lessons/${subject.chapters[0]?.lessons[0]?.id || ""}`
                    }
                    prefetch={false}
                    className={buttonVariants({ className: "w-full gap-2 text-sm h-11" })}
                  >
                    <PlayCircle className="w-4 h-4" />
                    <span>{completedCount > 0 ? "Continue Learning" : "Start First Lesson"}</span>
                  </Link>
                </>
              ) : (
                <>
                  {enrollError && (
                    <div className="p-2.5 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-md flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{enrollError}</span>
                    </div>
                  )}
                  <Button 
                    className="w-full gap-2 text-sm h-11" 
                    onClick={handleEnroll} 
                    disabled={isEnrolling}
                  >
                    {isEnrolling ? <Loader2 className="w-4 h-4 animate-spin" /> : <GraduationCap className="w-4 h-4" />}
                    <span>{isEnrolling ? "Enrolling..." : "Enroll in Subject"}</span>
                  </Button>
                  <p className="text-[11px] text-center text-muted-foreground leading-normal">
                    Free student enrollment. Unlocks all chapters, structured lessons, and real progress tracking.
                  </p>
                </>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
