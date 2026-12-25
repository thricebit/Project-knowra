"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Plus,
  FileText,
  ChevronDown,
  ChevronRight,
  Edit,
  Archive,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  Lock,
  Search,
  BookOpen,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  createChapterAction,
  updateChapterAction,
  reorderChaptersAction,
  archiveChapterAction,
  restoreChapterAction,
  createLessonAction,
  updateLessonAction,
  reorderLessonsAction,
  archiveLessonAction,
  restoreLessonAction,
} from "@/actions/admin";

export interface AdminLessonData {
  id: string;
  chapterId: string;
  title: string;
  durationMinutes: number;
  order: number;
  isLocked: boolean;
  isArchived: boolean;
}

export interface AdminChapterData {
  id: string;
  subjectId: string;
  title: string;
  description: string;
  order: number;
  isArchived: boolean;
  lessons: AdminLessonData[];
}

export interface AdminSubjectCurriculumData {
  id: string;
  name: string;
  category: string;
  description: string;
  iconName: string;
  order: number;
  isArchived: boolean;
  chapters: AdminChapterData[];
}

export function AdminCurriculumClient({
  initialSubjects,
}: {
  initialSubjects: AdminSubjectCurriculumData[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Search & Navigation State
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    initialSubjects[0]?.id || ""
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedChapters, setExpandedChapters] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Dialog State: Chapter Form
  const [chapterModalState, setChapterModalState] = useState<{
    isOpen: boolean;
    mode: "create" | "edit";
    subjectId: string;
    chapterId?: string;
    title: string;
    description: string;
  }>({
    isOpen: false,
    mode: "create",
    subjectId: "",
    title: "",
    description: "",
  });

  // Dialog State: Lesson Form
  const [lessonModalState, setLessonModalState] = useState<{
    isOpen: boolean;
    mode: "create" | "edit";
    chapterId: string;
    lessonId?: string;
    title: string;
    durationMinutes: number;
    isLocked: boolean;
  }>({
    isOpen: false,
    mode: "create",
    chapterId: "",
    title: "",
    durationMinutes: 15,
    isLocked: false,
  });

  const selectedSubject = initialSubjects.find((s) => s.id === selectedSubjectId);

  const filteredSubjects = initialSubjects.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q);
  });

  const toggleChapter = (chapterId: string) => {
    setExpandedChapters((prev) =>
      prev.includes(chapterId) ? prev.filter((id) => id !== chapterId) : [...prev, chapterId]
    );
  };

  const showFeedback = (type: "success" | "error", text: string) => {
    setStatusMessage({ type, text });
    setTimeout(() => {
      setStatusMessage(null);
    }, 5000);
  };

  // ----------------------------------------------------------------------------
  // Chapter Handlers
  // ----------------------------------------------------------------------------

  const handleOpenCreateChapter = () => {
    if (!selectedSubject) return;
    setChapterModalState({
      isOpen: true,
      mode: "create",
      subjectId: selectedSubject.id,
      title: "",
      description: "",
    });
  };

  const handleOpenEditChapter = (chapter: AdminChapterData) => {
    setChapterModalState({
      isOpen: true,
      mode: "edit",
      subjectId: chapter.subjectId,
      chapterId: chapter.id,
      title: chapter.title,
      description: chapter.description,
    });
  };

  const handleSaveChapter = async () => {
    const { mode, subjectId, chapterId, title, description } = chapterModalState;
    if (!title.trim()) {
      showFeedback("error", "Chapter title is required.");
      return;
    }

    startTransition(async () => {
      if (mode === "create") {
        const res = await createChapterAction({ subjectId, title, description });
        if (res.success) {
          showFeedback("success", res.message || "Chapter created.");
          setChapterModalState((prev) => ({ ...prev, isOpen: false }));
          router.refresh();
        } else {
          showFeedback("error", res.error || "Failed to create chapter.");
        }
      } else if (mode === "edit" && chapterId) {
        const res = await updateChapterAction({ chapterId, title, description });
        if (res.success) {
          showFeedback("success", res.message || "Chapter updated.");
          setChapterModalState((prev) => ({ ...prev, isOpen: false }));
          router.refresh();
        } else {
          showFeedback("error", res.error || "Failed to update chapter.");
        }
      }
    });
  };

  const handleArchiveChapter = async (chapterId: string) => {
    startTransition(async () => {
      const res = await archiveChapterAction({ chapterId });
      if (res.success) {
        showFeedback("success", res.message || "Chapter archived.");
        router.refresh();
      } else {
        showFeedback("error", res.error || "Failed to archive chapter.");
      }
    });
  };

  const handleRestoreChapter = async (chapterId: string) => {
    startTransition(async () => {
      const res = await restoreChapterAction({ chapterId });
      if (res.success) {
        showFeedback("success", res.message || "Chapter restored.");
        router.refresh();
      } else {
        showFeedback("error", res.error || "Failed to restore chapter.");
      }
    });
  };

  const handleMoveChapter = async (currentIndex: number, direction: "up" | "down") => {
    if (!selectedSubject) return;
    const chapters = [...selectedSubject.chapters];
    const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= chapters.length) return;

    // Swap positions
    const [moved] = chapters.splice(currentIndex, 1);
    chapters.splice(targetIndex, 0, moved);

    const orderedChapterIds = chapters.map((c) => c.id);

    startTransition(async () => {
      const res = await reorderChaptersAction({
        subjectId: selectedSubject.id,
        orderedChapterIds,
      });
      if (res.success) {
        showFeedback("success", "Chapter order updated.");
        router.refresh();
      } else {
        showFeedback("error", res.error || "Failed to reorder chapters.");
      }
    });
  };

  // ----------------------------------------------------------------------------
  // Lesson Handlers
  // ----------------------------------------------------------------------------

  const handleOpenCreateLesson = (chapterId: string) => {
    setLessonModalState({
      isOpen: true,
      mode: "create",
      chapterId,
      title: "",
      durationMinutes: 15,
      isLocked: false,
    });
  };

  const handleOpenEditLesson = (lesson: AdminLessonData) => {
    setLessonModalState({
      isOpen: true,
      mode: "edit",
      chapterId: lesson.chapterId,
      lessonId: lesson.id,
      title: lesson.title,
      durationMinutes: lesson.durationMinutes,
      isLocked: lesson.isLocked,
    });
  };

  const handleSaveLesson = async () => {
    const { mode, chapterId, lessonId, title, durationMinutes, isLocked } = lessonModalState;
    if (!title.trim()) {
      showFeedback("error", "Lesson title is required.");
      return;
    }

    startTransition(async () => {
      if (mode === "create") {
        const res = await createLessonAction({
          chapterId,
          title,
          durationMinutes,
          isLocked,
        });
        if (res.success) {
          showFeedback("success", res.message || "Lesson created.");
          setLessonModalState((prev) => ({ ...prev, isOpen: false }));
          // Ensure parent chapter is expanded so new lesson is visible
          if (!expandedChapters.includes(chapterId)) {
            setExpandedChapters((prev) => [...prev, chapterId]);
          }
          router.refresh();
        } else {
          showFeedback("error", res.error || "Failed to create lesson.");
        }
      } else if (mode === "edit" && lessonId) {
        const res = await updateLessonAction({
          lessonId,
          title,
          durationMinutes,
          isLocked,
        });
        if (res.success) {
          showFeedback("success", res.message || "Lesson updated.");
          setLessonModalState((prev) => ({ ...prev, isOpen: false }));
          router.refresh();
        } else {
          showFeedback("error", res.error || "Failed to update lesson.");
        }
      }
    });
  };

  const handleArchiveLesson = async (lessonId: string) => {
    startTransition(async () => {
      const res = await archiveLessonAction({ lessonId });
      if (res.success) {
        showFeedback("success", res.message || "Lesson archived.");
        router.refresh();
      } else {
        showFeedback("error", res.error || "Failed to archive lesson.");
      }
    });
  };

  const handleRestoreLesson = async (lessonId: string) => {
    startTransition(async () => {
      const res = await restoreLessonAction({ lessonId });
      if (res.success) {
        showFeedback("success", res.message || "Lesson restored.");
        router.refresh();
      } else {
        showFeedback("error", res.error || "Failed to restore lesson.");
      }
    });
  };

  const handleMoveLesson = async (
    chapter: AdminChapterData,
    currentIndex: number,
    direction: "up" | "down"
  ) => {
    const lessons = [...chapter.lessons];
    const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= lessons.length) return;

    // Swap positions
    const [moved] = lessons.splice(currentIndex, 1);
    lessons.splice(targetIndex, 0, moved);

    const orderedLessonIds = lessons.map((l) => l.id);

    startTransition(async () => {
      const res = await reorderLessonsAction({
        chapterId: chapter.id,
        orderedLessonIds,
      });
      if (res.success) {
        showFeedback("success", "Lesson order updated.");
        router.refresh();
      } else {
        showFeedback("error", res.error || "Failed to reorder lessons.");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Curriculum Management</h1>
          <p className="text-muted-foreground text-sm">
            Manage subject chapters, modules, and lessons with database persistence.
          </p>
        </div>
      </div>

      {/* Global Status Banner */}
      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl border flex items-center gap-3 text-sm transition-all ${
            statusMessage.type === "success"
              ? "bg-primary/10 border-primary/30 text-foreground"
              : "bg-destructive/10 border-destructive/30 text-destructive"
          }`}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Main Grid */}
      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Sidebar: Subject Selector */}
        <Card className="w-full md:w-72 shrink-0 bg-surface shadow-sm">
          <CardHeader className="p-4 border-b border-border/40 space-y-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold">Select Subject</CardTitle>
              <Badge variant="outline" className="text-xs">
                {initialSubjects.length} total
              </Badge>
            </div>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-muted-foreground" />
              <Input
                placeholder="Search subjects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-9 text-xs"
              />
            </div>
          </CardHeader>
          <CardContent className="p-2 space-y-1 max-h-[calc(100vh-280px)] overflow-y-auto">
            {filteredSubjects.length === 0 ? (
              <div className="p-4 text-center text-xs text-muted-foreground">
                No matching subjects found.
              </div>
            ) : (
              filteredSubjects.map((s) => {
                const isSelected = s.id === selectedSubjectId;
                const activeChaptersCount = s.chapters.filter((c) => !c.isArchived).length;

                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSubjectId(s.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all flex flex-col gap-1 ${
                      isSelected
                        ? "bg-primary/10 text-primary font-medium"
                        : "hover:bg-surface-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="truncate">{s.name}</span>
                      {s.isArchived && (
                        <Badge variant="destructive" className="text-[9px] px-1 py-0 h-4 uppercase">
                          Archived
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground font-normal">
                      <span>{s.category}</span>
                      <span>•</span>
                      <span>{activeChaptersCount} chapters</span>
                    </div>
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Main Content: Curriculum Hierarchy Editor */}
        <div className="flex-1 w-full space-y-4 min-w-0">
          {selectedSubject ? (
            <Card className="bg-surface shadow-sm">
              <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-border/40 gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-xl font-bold flex items-center gap-2">
                      {selectedSubject.name}
                    </CardTitle>
                    {selectedSubject.isArchived && (
                      <Badge variant="destructive" className="text-[10px] uppercase">
                        Archived Subject
                      </Badge>
                    )}
                  </div>
                  <CardDescription className="mt-1 flex items-center gap-3 text-xs">
                    <span>
                      {selectedSubject.chapters.filter((c) => !c.isArchived).length} active chapters
                    </span>
                    <span>•</span>
                    <span>
                      {selectedSubject.chapters.reduce(
                        (acc, c) => acc + c.lessons.filter((l) => !l.isArchived).length,
                        0
                      )}{" "}
                      active lessons
                    </span>
                    <span>•</span>
                    <Badge variant="outline" className="text-[10px] font-normal">
                      {selectedSubject.category}
                    </Badge>
                  </CardDescription>
                </div>
                <Button
                  onClick={handleOpenCreateChapter}
                  className="gap-2 shrink-0"
                  size="sm"
                  disabled={isPending}
                >
                  <Plus className="w-4 h-4" /> Add Chapter
                </Button>
              </CardHeader>

              <CardContent className="p-4 space-y-4">
                {selectedSubject.chapters.length === 0 ? (
                  <div className="py-12 px-6 text-center border border-dashed border-border rounded-xl bg-background/50">
                    <BookOpen className="w-8 h-8 mx-auto text-muted-foreground mb-3" />
                    <h3 className="text-sm font-semibold text-foreground mb-1">
                      No chapters defined
                    </h3>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-4">
                      This subject currently has no chapters. Add the first chapter to structure its
                      learning curriculum.
                    </p>
                    <Button onClick={handleOpenCreateChapter} size="sm" className="gap-2">
                      <Plus className="w-4 h-4" /> Create First Chapter
                    </Button>
                  </div>
                ) : (
                  selectedSubject.chapters.map((chapter, cIdx) => {
                    const isExpanded = expandedChapters.includes(chapter.id);
                    const activeLessons = chapter.lessons.filter((l) => !l.isArchived);

                    return (
                      <div
                        key={chapter.id}
                        className={`border rounded-xl overflow-hidden bg-background transition-all ${
                          chapter.isArchived
                            ? "border-destructive/30 bg-destructive/5 opacity-80"
                            : "border-border/50"
                        }`}
                      >
                        {/* Chapter Header */}
                        <div
                          className={`flex items-center justify-between p-3.5 cursor-pointer hover:bg-surface-muted/30 transition-colors ${
                            isExpanded ? "bg-surface-muted/30 border-b border-border/40" : ""
                          }`}
                          onClick={() => toggleChapter(chapter.id)}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 shrink-0 pointer-events-none text-muted-foreground"
                            >
                              {isExpanded ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </Button>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-mono text-muted-foreground">
                                  #{chapter.order}
                                </span>
                                <p className="font-semibold text-sm truncate">{chapter.title}</p>
                                {chapter.isArchived && (
                                  <Badge
                                    variant="destructive"
                                    className="text-[9px] uppercase h-4 px-1"
                                  >
                                    Archived
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground line-clamp-1">
                                {chapter.description || "No description provided."}
                              </p>
                            </div>
                          </div>

                          {/* Chapter Actions */}
                          <div
                            className="flex items-center gap-1 shrink-0 ml-3"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className="text-xs text-muted-foreground mr-2 font-mono hidden sm:inline-block">
                              {activeLessons.length} lessons
                            </span>

                            {/* Reorder Buttons */}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-foreground"
                              title="Move Chapter Up"
                              disabled={cIdx === 0 || isPending}
                              onClick={() => handleMoveChapter(cIdx, "up")}
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-foreground"
                              title="Move Chapter Down"
                              disabled={
                                cIdx === selectedSubject.chapters.length - 1 || isPending
                              }
                              onClick={() => handleMoveChapter(cIdx, "down")}
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </Button>

                            {/* Edit Button */}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-muted-foreground hover:text-foreground"
                              title="Edit Chapter"
                              disabled={isPending}
                              onClick={() => handleOpenEditChapter(chapter)}
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </Button>

                            {/* Archive / Restore Button */}
                            {chapter.isArchived ? (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-primary hover:bg-primary/10"
                                title="Restore Chapter"
                                disabled={isPending}
                                onClick={() => handleRestoreChapter(chapter.id)}
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </Button>
                            ) : (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                title="Archive Chapter"
                                disabled={isPending}
                                onClick={() => handleArchiveChapter(chapter.id)}
                              >
                                <Archive className="w-3.5 h-3.5" />
                              </Button>
                            )}
                          </div>
                        </div>

                        {/* Lessons List inside Chapter */}
                        {isExpanded && (
                          <div className="p-3 bg-surface/30 space-y-2">
                            {chapter.lessons.length === 0 ? (
                              <div className="py-6 text-center text-xs text-muted-foreground border border-dashed rounded-lg">
                                No lessons added to this chapter yet.
                              </div>
                            ) : (
                              chapter.lessons.map((lesson, lIdx) => (
                                <div
                                  key={lesson.id}
                                  className={`flex items-center justify-between p-2.5 pl-6 rounded-lg border transition-colors ${
                                    lesson.isArchived
                                      ? "border-destructive/30 bg-destructive/5 opacity-70"
                                      : "border-border/30 bg-background hover:border-border/70"
                                  }`}
                                >
                                  <div className="flex items-center gap-3 min-w-0">
                                    <span className="text-xs font-mono text-muted-foreground/60 w-5 text-center">
                                      {lIdx + 1}
                                    </span>
                                    <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                                    <span className="text-sm font-medium truncate">
                                      {lesson.title}
                                    </span>
                                    <span className="text-xs text-muted-foreground flex items-center gap-1 font-mono shrink-0">
                                      <Clock className="w-3 h-3" /> {lesson.durationMinutes}m
                                    </span>
                                    {lesson.isLocked && (
                                      <Badge
                                        variant="outline"
                                        className="text-[9px] uppercase h-4 px-1 gap-1 text-muted-foreground"
                                      >
                                        <Lock className="w-2.5 h-2.5" /> Locked
                                      </Badge>
                                    )}
                                    {lesson.isArchived && (
                                      <Badge
                                        variant="destructive"
                                        className="text-[9px] uppercase h-4 px-1"
                                      >
                                        Archived
                                      </Badge>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0 ml-2">
                                    {/* Lesson Reorder Buttons */}
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-6 w-6 text-muted-foreground hover:text-foreground"
                                      title="Move Lesson Up"
                                      disabled={lIdx === 0 || isPending}
                                      onClick={() => handleMoveLesson(chapter, lIdx, "up")}
                                    >
                                      <ArrowUp className="w-3 h-3" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-6 w-6 text-muted-foreground hover:text-foreground"
                                      title="Move Lesson Down"
                                      disabled={
                                        lIdx === chapter.lessons.length - 1 || isPending
                                      }
                                      onClick={() => handleMoveLesson(chapter, lIdx, "down")}
                                    >
                                      <ArrowDown className="w-3 h-3" />
                                    </Button>

                                    {/* Lesson Edit Button */}
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-6 w-6 text-muted-foreground hover:text-foreground"
                                      title="Edit Lesson"
                                      disabled={isPending}
                                      onClick={() => handleOpenEditLesson(lesson)}
                                    >
                                      <Edit className="w-3 h-3" />
                                    </Button>

                                    {/* Lesson Archive / Restore Button */}
                                    {lesson.isArchived ? (
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6 text-primary hover:bg-primary/10"
                                        title="Restore Lesson"
                                        disabled={isPending}
                                        onClick={() => handleRestoreLesson(lesson.id)}
                                      >
                                        <RotateCcw className="w-3 h-3" />
                                      </Button>
                                    ) : (
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                        title="Archive Lesson"
                                        disabled={isPending}
                                        onClick={() => handleArchiveLesson(lesson.id)}
                                      >
                                        <Archive className="w-3 h-3" />
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              ))
                            )}

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenCreateLesson(chapter.id)}
                              className="w-full mt-2 gap-2 border-dashed h-9 text-xs text-muted-foreground hover:text-foreground"
                              disabled={isPending}
                            >
                              <Plus className="w-3.5 h-3.5" /> Add Lesson
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          ) : (
            <Card className="p-12 text-center text-muted-foreground">
              Please select a subject from the left panel to manage its curriculum.
            </Card>
          )}
        </div>
      </div>

      {/* Chapter Form Dialog (Create / Edit) */}
      <Dialog
        open={chapterModalState.isOpen}
        onOpenChange={(open) => setChapterModalState((prev) => ({ ...prev, isOpen: open }))}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {chapterModalState.mode === "create" ? "Add New Chapter" : "Edit Chapter"}
            </DialogTitle>
            <DialogDescription>
              {chapterModalState.mode === "create"
                ? `Create a structured chapter under ${selectedSubject?.name}.`
                : "Update the chapter title and syllabus description."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="chapter-title" className="text-xs font-medium">
                Chapter Title
              </Label>
              <Input
                id="chapter-title"
                placeholder="e.g. Asymptotic Complexity and Big-O"
                value={chapterModalState.title}
                onChange={(e) =>
                  setChapterModalState((prev) => ({ ...prev, title: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="chapter-desc" className="text-xs font-medium">
                Description (Optional)
              </Label>
              <Input
                id="chapter-desc"
                placeholder="Brief outline of topics covered..."
                value={chapterModalState.description}
                onChange={(e) =>
                  setChapterModalState((prev) => ({ ...prev, description: e.target.value }))
                }
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setChapterModalState((prev) => ({ ...prev, isOpen: false }))}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveChapter} disabled={isPending}>
              {chapterModalState.mode === "create" ? "Create Chapter" : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Lesson Form Dialog (Create / Edit) */}
      <Dialog
        open={lessonModalState.isOpen}
        onOpenChange={(open) => setLessonModalState((prev) => ({ ...prev, isOpen: open }))}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {lessonModalState.mode === "create" ? "Add New Lesson" : "Edit Lesson"}
            </DialogTitle>
            <DialogDescription>
              {lessonModalState.mode === "create"
                ? "Add an instructional lesson module to this chapter."
                : "Update lesson metadata and locked status."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="lesson-title" className="text-xs font-medium">
                Lesson Title
              </Label>
              <Input
                id="lesson-title"
                placeholder="e.g. Master Theorem and Recurrence Relations"
                value={lessonModalState.title}
                onChange={(e) =>
                  setLessonModalState((prev) => ({ ...prev, title: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="lesson-duration" className="text-xs font-medium">
                Estimated Duration (minutes)
              </Label>
              <Input
                id="lesson-duration"
                type="number"
                min={1}
                max={600}
                value={lessonModalState.durationMinutes}
                onChange={(e) =>
                  setLessonModalState((prev) => ({
                    ...prev,
                    durationMinutes: parseInt(e.target.value) || 15,
                  }))
                }
              />
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <Checkbox
                id="lesson-locked"
                checked={lessonModalState.isLocked}
                onCheckedChange={(checked) =>
                  setLessonModalState((prev) => ({ ...prev, isLocked: Boolean(checked) }))
                }
              />
              <Label
                htmlFor="lesson-locked"
                className="text-xs font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                Lock this lesson globally (requires admin override to access)
              </Label>
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setLessonModalState((prev) => ({ ...prev, isOpen: false }))}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveLesson} disabled={isPending}>
              {lessonModalState.mode === "create" ? "Create Lesson" : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
