"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Layers, Plus, FileText, ChevronDown, ChevronRight, Edit, Trash2 } from "lucide-react";
import { SUBJECTS_DATA } from "@/lib/mock-data";

export default function AdminCurriculumPage() {
  const [selectedSubjectId, setSelectedSubjectId] = useState(SUBJECTS_DATA[0]?.id);
  const [expandedChapters, setExpandedChapters] = useState<string[]>([]);

  const subject = SUBJECTS_DATA.find(s => s.id === selectedSubjectId);

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters(prev => 
      prev.includes(chapterId) 
        ? prev.filter(id => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Curriculum Management</h1>
          <p className="text-muted-foreground text-sm">Organize chapters and lessons within subjects.</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Subject Selector Sidebar */}
        <Card className="w-full md:w-64 shrink-0 bg-surface shadow-sm">
          <CardHeader className="p-4 border-b border-border/40">
            <CardTitle className="text-base">Select Subject</CardTitle>
          </CardHeader>
          <CardContent className="p-2 space-y-1">
            {SUBJECTS_DATA.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSubjectId(s.id)}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  s.id === selectedSubjectId 
                    ? "bg-primary/10 text-primary" 
                    : "hover:bg-surface-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {s.name}
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Curriculum Editor */}
        <div className="flex-1 w-full space-y-4 min-w-0">
          <Card className="bg-surface shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-border/40">
              <div>
                <CardTitle className="text-xl flex items-center gap-2">
                  {subject?.name}
                </CardTitle>
                <CardDescription className="mt-1">
                  {subject?.chapters.length} chapters total.
                </CardDescription>
              </div>
              <Button className="gap-2" size="sm">
                <Plus className="w-4 h-4" /> Add Chapter
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              {subject?.chapters.map((chapter, idx) => {
                const isExpanded = expandedChapters.includes(chapter.id);
                return (
                  <div key={chapter.id} className="border border-border/40 rounded-xl overflow-hidden bg-background">
                    {/* Chapter Header */}
                    <div 
                      className={`flex items-center justify-between p-3 cursor-pointer hover:bg-surface-muted/30 transition-colors ${isExpanded ? "bg-surface-muted/30 border-b border-border/40" : ""}`}
                      onClick={() => toggleChapter(chapter.id)}
                    >
                      <div className="flex items-center gap-3">
                        <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0 pointer-events-none">
                          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        </Button>
                        <div>
                          <p className="font-semibold text-sm">Chapter {idx + 1}: {chapter.title}</p>
                          <p className="text-xs text-muted-foreground">{chapter.lessons.length} lessons</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground"><Edit className="w-4 h-4"/></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"><Trash2 className="w-4 h-4"/></Button>
                      </div>
                    </div>

                    {/* Lesson List */}
                    {isExpanded && (
                      <div className="p-3 bg-surface/30 space-y-2">
                        {chapter.lessons.map((lesson, lIdx) => (
                          <div key={lesson.id} className="flex items-center justify-between p-2 pl-10 rounded-md border border-border/20 bg-background hover:border-border/60 transition-colors group">
                            <div className="flex items-center gap-3">
                              <FileText className="w-4 h-4 text-muted-foreground" />
                              <span className="text-sm font-medium">{lIdx + 1}. {lesson.title}</span>
                              {lesson.status === "locked" && <Badge variant="outline" className="text-[10px] uppercase h-5">Locked</Badge>}
                            </div>
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                              <Button variant="ghost" size="icon" className="h-7 w-7"><Edit className="w-3 h-3"/></Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/10"><Trash2 className="w-3 h-3"/></Button>
                            </div>
                          </div>
                        ))}
                        <Button variant="outline" size="sm" className="w-full mt-2 gap-2 border-dashed h-9 text-muted-foreground hover:text-foreground">
                          <Plus className="w-4 h-4" /> Add Lesson
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>

    </div>
  );
}
