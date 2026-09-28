"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { MOCK_BREAKDOWNS } from "@/lib/mock-breakdown-data";
import { BreakdownContentSections } from "@/components/breakdown/BreakdownContentSections";
import { ArrowLeft, Clock, BookOpen, Layers } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function BreakdownPage() {
  const params = useParams();
  const router = useRouter();
  const topicId = params.topicId as string;
  
  const [isCompleted, setIsCompleted] = useState(false);
  const [activeSection, setActiveSection] = useState("overview");

  // Load mock data
  const content = MOCK_BREAKDOWNS[topicId];

  // Intersection Observer for scroll spy
  useEffect(() => {
    if (!content) return;
    
    const sections = ["overview", "key-concepts", "steps", "example", "terms", "summary", "quiz"];
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, { rootMargin: "-20% 0px -60% 0px" });

    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [content]);

  if (!content) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <h2 className="text-2xl font-bold">Topic Not Found</h2>
        <p className="text-muted-foreground">The requested breakdown content does not exist.</p>
        <Link href="/learn" className={buttonVariants({ variant: "default" })}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Learning
        </Link>
      </div>
    );
  }

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    // In a real app, a toast would appear here.
    console.log("Copied to clipboard!");
  };

  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "key-concepts", label: "Key Concepts" },
    ...(content.steps ? [{ id: "steps", label: "Step-by-Step" }] : []),
    ...(content.example ? [{ id: "example", label: "Example" }] : []),
    { id: "terms", label: "Important Terms" },
    { id: "summary", label: "Summary" },
    { id: "quiz", label: "Knowledge Check" }
  ];

  return (
    <div className="animate-in fade-in duration-500 pb-12">
      
      {/* Breadcrumb & Header */}
      <div className="mb-8">
        <Button variant="ghost" size="sm" onClick={() => router.back()} className="mb-4 -ml-3 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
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
            onComplete={() => setIsCompleted(true)}
            isCompleted={isCompleted}
          />
        </div>

        {/* Navigation Sidebar (Desktop) */}
        <aside className="hidden lg:block w-64 shrink-0 sticky top-24">
          <div className="p-5 rounded-2xl border border-border/40 bg-surface shadow-sm">
            <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground mb-4">Contents</h3>
            <nav className="flex flex-col gap-1 relative">
              {/* Active Indicator Line */}
              <div className="absolute left-[11px] top-2 bottom-2 w-px bg-border/60 -z-10" />
              
              {navItems.map(item => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' })}
                    className={`flex items-center gap-3 text-sm py-2 px-2 text-left transition-colors relative group ${
                      isActive ? 'text-foreground font-semibold' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <div className={`w-2 h-2 rounded-full border-2 bg-background transition-colors ${
                      isActive ? 'border-primary ring-2 ring-primary/20' : 'border-muted-foreground/30 group-hover:border-primary/50'
                    }`} />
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
