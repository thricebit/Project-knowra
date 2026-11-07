"use client";

import { use } from "react";
import { useState } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { 
  ArrowLeft, Clock, BookOpen, CheckCircle2, Circle, 
  PlayCircle, Lock, ChevronDown, Code, Database, Network, 
  Cpu, Calculator, Sigma 
} from "lucide-react";
import { SUBJECTS_DATA, getSubjectStats, Chapter, Lesson } from "@/lib/mock-data";

const ICONS: Record<string, any> = {
  Code,
  Database,
  Network,
  Cpu,
  Calculator,
  Sigma
};

// Client-side simple accordion for chapters
function ChapterAccordion({ chapter, index }: { chapter: Chapter, index: number }) {
  const [isOpen, setIsOpen] = useState(index === 0); // Open first chapter by default
  
  const completedLessons = chapter.lessons.filter(l => l.status === "completed").length;
  const progressPercent = Math.round((completedLessons / chapter.lessons.length) * 100);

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
              {chapter.isCompleted ? (
                <span className="flex items-center gap-1 text-success"><CheckCircle2 className="w-3.5 h-3.5"/> Completed</span>
              ) : progressPercent > 0 ? (
                <span className="flex items-center gap-1 text-primary">{progressPercent}% done</span>
              ) : null}
            </div>
          </div>
        </div>
        <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>
      
      {isOpen && (
        <div className="border-t border-border/40 bg-background/50 p-3 space-y-1">
          {chapter.lessons.map((lesson, idx) => (
            <LessonRow key={lesson.id} lesson={lesson} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}

function LessonRow({ lesson, index }: { lesson: Lesson, index: number }) {
  const getStatusIcon = () => {
    switch(lesson.status) {
      case "completed": return <CheckCircle2 className="w-5 h-5 text-success" />;
      case "in-progress": return <PlayCircle className="w-5 h-5 text-primary" />;
      case "locked": return <Lock className="w-5 h-5 text-muted-foreground/50" />;
      default: return <Circle className="w-5 h-5 text-muted-foreground/60" />;
    }
  };

  const isInteractive = lesson.status !== "locked";
  const Content = (
    <>
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-muted-foreground/50 w-5 text-center">{index + 1}</span>
        {getStatusIcon()}
        <span className={`text-sm font-medium ${lesson.status === "locked" ? "text-muted-foreground" : "text-foreground group-hover:text-primary transition-colors"}`}>
          {lesson.title}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {lesson.status === "in-progress" && <Badge variant="secondary" className="text-[10px] uppercase tracking-wider">In Progress</Badge>}
        <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3.5 h-3.5"/>{lesson.duration}</span>
      </div>
    </>
  );

  const className = `w-full flex items-center justify-between p-3 rounded-lg text-left transition-colors ${isInteractive ? "hover:bg-surface hover:shadow-sm" : "opacity-75 cursor-not-allowed"} group`;

  if (isInteractive) {
    return (
      <Link href={`/learn/breakdown/${lesson.id}`} className={className}>
        {Content}
      </Link>
    );
  }

  return (
    <button className={className} disabled>
      {Content}
    </button>
  );
}

export default function SubjectOverviewPage({ params }: { params: Promise<{ subjectId: string }> }) {
  const { subjectId } = use(params);
  const subject = SUBJECTS_DATA.find(s => s.id === subjectId);
  
  if (!subject) {
    notFound();
  }

  const IconComponent = ICONS[subject.iconName] || Code;
  const stats = getSubjectStats(subject);

  return (
    <div className="pb-12 max-w-5xl mx-auto space-y-8">
      
      {/* Navigation */}
      <div>
        <Link href="/subjects" className={buttonVariants({ variant: "ghost", size: "sm", className: "gap-2 -ml-3 text-muted-foreground hover:text-foreground" })}>
          <ArrowLeft className="w-4 h-4" /> Back to Subjects
        </Link>
      </div>

      {/* A. Subject Header */}
      <div className="flex flex-col md:flex-row gap-6 md:gap-10 items-start">
        <div className="p-4 md:p-6 rounded-2xl bg-primary/10 text-primary shrink-0">
          <IconComponent className="w-12 h-12 md:w-16 md:h-16" />
        </div>
        <div className="flex-1 space-y-4">
          <div>
            <Badge variant="outline" className="mb-3">{subject.category}</Badge>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">{subject.name}</h1>
            <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">{subject.description}</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-4 md:gap-6 pt-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <BookOpen className="w-4 h-4 text-muted-foreground" />
              <span>{stats.totalChapters} chapters</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-border" />
            <div className="flex items-center gap-2 text-sm font-medium">
              <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
              <span>{stats.totalLessons} lessons</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-border" />
            <div className="flex items-center gap-2 text-sm font-medium">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span>~{stats.estimatedDuration}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 pt-6">
        
        {/* Main Content Column */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* C. Curriculum Overview */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold tracking-tight">Curriculum</h2>
              <span className="text-sm font-medium text-muted-foreground">{stats.completedChapters} / {stats.totalChapters} chapters completed</span>
            </div>
            
            <div className="space-y-4">
              {subject.chapters.map((chapter, idx) => (
                <ChapterAccordion key={chapter.id} chapter={chapter} index={idx} />
              ))}
            </div>
          </section>

        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          
          {/* B. Subject Progress (Compact Overview) */}
          <Card className="bg-surface shadow-sm sticky top-6">
            <div className="p-6">
              <h3 className="font-semibold text-lg mb-4">Your Progress</h3>
              
              <div className="space-y-5">
                <div>
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-sm font-medium text-muted-foreground">Overall Completion</span>
                    <span className="text-2xl font-bold tracking-tight text-foreground">{subject.progress}%</span>
                  </div>
                  <Progress value={subject.progress} className="h-2.5" />
                </div>
                
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/40">
                  <div>
                    <span className="block text-xs font-medium text-muted-foreground mb-1">Lessons</span>
                    <span className="font-semibold">{stats.completedLessons} <span className="text-muted-foreground text-sm font-normal">/ {stats.totalLessons}</span></span>
                  </div>
                  <div>
                    <span className="block text-xs font-medium text-muted-foreground mb-1">Chapters</span>
                    <span className="font-semibold">{stats.completedChapters} <span className="text-muted-foreground text-sm font-normal">/ {stats.totalChapters}</span></span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 bg-surface-muted/50 border-t border-border/40">
              {/* E. Continue Learning Action */}
              <Button className="w-full gap-2 text-base h-12">
                <PlayCircle className="w-5 h-5" />
                {subject.progress === 0 ? "Start Learning" : subject.progress === 100 ? "Review Subject" : "Continue Learning"}
              </Button>
            </div>
          </Card>
          
        </div>
      </div>

    </div>
  );
}
