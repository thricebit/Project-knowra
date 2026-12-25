"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BreakdownContentSections,
  BreakdownContentData,
} from "@/components/breakdown/BreakdownContentSections";
import { ArrowLeft, Clock, BookOpen, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { completeLessonAction } from "@/actions/learning";

interface BreakdownViewClientProps {
  content: BreakdownContentData;
  isInitiallyCompleted: boolean;
}

export function BreakdownViewClient({
  content,
  isInitiallyCompleted,
}: BreakdownViewClientProps) {
  const router = useRouter();
  const [isCompleted, setIsCompleted] = useState(isInitiallyCompleted);
  const [activeSection, setActiveSection] = useState("overview");

  // Intersection Observer for scroll spy
  useEffect(() => {
    const sections = [
      "overview",
      "key-concepts",
      ...(content.steps && content.steps.length > 0 ? ["steps"] : []),
      ...(content.example ? ["example"] : []),
      ...(content.importantTerms && content.importantTerms.length > 0 ? ["terms"] : []),
      "summary",
      "quiz",
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0px -60% 0px" }
    );

    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [content]);

  const handleCopyCode = (code: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(code);
    }
  };

  const handleComplete = async () => {
    if (isCompleted) return;
    try {
      const res = await completeLessonAction({ lessonId: content.lessonId });
      if (res.success) {
        setIsCompleted(true);
        router.refresh();
      }
    } catch (e) {
      console.error("Failed to mark lesson complete:", e);
    }
  };

  const navItems = [
    { id: "overview", label: "Overview" },
    ...(content.keyConcepts && content.keyConcepts.length > 0
      ? [{ id: "key-concepts", label: "Key Concepts" }]
      : []),
    ...(content.steps && content.steps.length > 0
      ? [{ id: "steps", label: "Step-by-Step" }]
      : []),
    ...(content.example ? [{ id: "example", label: "Example" }] : []),
    ...(content.importantTerms && content.importantTerms.length > 0
      ? [{ id: "terms", label: "Important Terms" }]
      : []),
    { id: "summary", label: "Summary" },
    { id: "quiz", label: "Knowledge Check" },
  ];

  return (
    <div className="animate-in fade-in duration-500 pb-12">
      {/* Breadcrumb & Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4 -ml-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back
          </Button>
          <span className="text-muted-foreground">•</span>
          <Link
            href={`/subjects/${content.subjectId}/lessons/${content.lessonId}`}
            className="text-xs text-primary hover:underline"
          >
            View Standard Curriculum Page
          </Link>
        </div>

        <div className="flex items-center gap-2 text-sm text-primary font-medium mb-3">
          <BookOpen className="w-4 h-4" /> {content.subjectName}
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 text-foreground">
          {content.topicTitle}
        </h1>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5 bg-surface-muted px-2.5 py-1 rounded-md border border-border/40">
            <Clock className="w-4 h-4" /> {content.readingTime}
          </div>
          <div className="flex items-center gap-1.5 bg-surface-muted px-2.5 py-1 rounded-md border border-border/40">
            <Layers className="w-4 h-4" /> Breakdown Mode
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start relative">
        {/* Main Content Area */}
        <div className="flex-1 min-w-0">
          <BreakdownContentSections
            content={content}
            onCopyCode={handleCopyCode}
            onComplete={handleComplete}
            isCompleted={isCompleted}
          />
        </div>

        {/* Navigation Sidebar (Desktop) */}
        <aside className="hidden lg:block w-64 shrink-0 sticky top-24">
          <div className="p-5 rounded-2xl border border-border/40 bg-surface shadow-sm">
            <h3 className="font-bold text-xs uppercase tracking-wider text-muted-foreground mb-4">
              Contents
            </h3>
            <nav className="flex flex-col gap-1 relative">
              <div className="absolute left-[11px] top-2 bottom-2 w-px bg-border/60 -z-10" />

              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" })
                    }
                    className={`flex items-center gap-3 text-sm py-2 px-2 text-left transition-colors relative group ${
                      isActive
                        ? "text-foreground font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <div
                      className={`w-2 h-2 rounded-full border-2 bg-background transition-colors ${
                        isActive
                          ? "border-primary ring-2 ring-primary/20"
                          : "border-muted-foreground/30 group-hover:border-primary/50"
                      }`}
                    />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>
      </div>
    </div>
  );
}

