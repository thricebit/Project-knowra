"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { 
  BookOpen, Plus, Search, MoreVertical, Edit, Trash2, Library, CheckCircle2, Loader2, AlertCircle, Info 
} from "lucide-react";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuSeparator, DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, 
  DialogHeader, DialogTitle, DialogClose, DialogTrigger 
} from "@/components/ui/dialog";
import { createSubjectAction, updateSubjectAction } from "@/actions/admin";

export interface AdminSubjectRow {
  id: string;
  name: string;
  category: string;
  description: string;
  iconName: string;
  order: number;
  isArchived: boolean;
  totalChapters: number;
}

interface AdminSubjectsClientProps {
  initialSubjects: AdminSubjectRow[];
}

export function AdminSubjectsClient({ initialSubjects }: AdminSubjectsClientProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // New subject state
  const [newSubject, setNewSubject] = useState({ name: "", category: "", description: "" });

  // Edit subject state
  const [editingSubject, setEditingSubject] = useState<AdminSubjectRow | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editSubjectForm, setEditSubjectForm] = useState({
    name: "",
    category: "",
    description: "",
    order: 0,
  });
  const [editError, setEditError] = useState("");
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);

  // Feature notice dialog state for Delete/Archive
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);

  const filteredSubjects = initialSubjects.filter((subject) =>
    subject.name.toLowerCase().includes(search.toLowerCase()) ||
    subject.category.toLowerCase().includes(search.toLowerCase())
  );

  const openEditDialog = (subject: AdminSubjectRow) => {
    setEditingSubject(subject);
    setEditSubjectForm({
      name: subject.name,
      category: subject.category,
      description: subject.description,
      order: subject.order,
    });
    setEditError("");
    setIsEditing(true);
  };

  const handleUpdateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubject) return;

    if (!editSubjectForm.name.trim() || !editSubjectForm.category.trim()) {
      setEditError("Subject name and category are required.");
      return;
    }

    setIsEditSubmitting(true);
    setEditError("");

    try {
      const result = await updateSubjectAction({
        subjectId: editingSubject.id,
        name: editSubjectForm.name.trim(),
        category: editSubjectForm.category.trim(),
        description: editSubjectForm.description.trim(),
        order: Number(editSubjectForm.order),
      });

      if (!result.success) {
        setEditError(result.error || "Failed to update subject.");
        setIsEditSubmitting(false);
        return;
      }

      setIsEditing(false);
      setEditingSubject(null);
      router.refresh();
    } catch {
      setEditError("An unexpected error occurred while updating the subject.");
    } finally {
      setIsEditSubmitting(false);
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.name.trim() || !newSubject.category.trim()) {
      setSubmitError("Subject name and category are required.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const result = await createSubjectAction({
        name: newSubject.name.trim(),
        category: newSubject.category.trim(),
        description: newSubject.description.trim(),
      });

      if (!result.success) {
        setSubmitError(result.error || "Failed to create subject.");
        setIsSubmitting(false);
        return;
      }

      setIsAdding(false);
      setNewSubject({ name: "", category: "", description: "" });
      router.refresh();
    } catch {
      setSubmitError("An unexpected error occurred while saving the subject.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Subject Management</h1>
          <p className="text-muted-foreground text-sm">
            Curated undergraduate Computer Science &amp; Engineering curriculum subjects from PostgreSQL.
          </p>
        </div>
        
        <Dialog open={isAdding} onOpenChange={setIsAdding}>
          <DialogTrigger render={<Button className="gap-2 shrink-0" />}>
            <Plus className="w-4 h-4" /> Add Subject
          </DialogTrigger>
          <DialogContent>
            <form onSubmit={handleCreateSubject}>
              <DialogHeader>
                <DialogTitle>Add New Subject</DialogTitle>
                <DialogDescription>Create a new top-level academic subject category in the database.</DialogDescription>
              </DialogHeader>

              {submitError && (
                <div className="mt-3 p-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-md text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Subject Title *</Label>
                  <Input 
                    id="title" 
                    placeholder="e.g., Computer Vision" 
                    value={newSubject.name} 
                    onChange={e => setNewSubject({...newSubject, name: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Input 
                    id="category" 
                    placeholder="e.g., Specializations" 
                    value={newSubject.category} 
                    onChange={e => setNewSubject({...newSubject, category: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="desc">Academic Description</Label>
                  <textarea 
                    id="desc"
                    rows={3} 
                    className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring"
                    placeholder="Concise overview of subject curriculum..."
                    value={newSubject.description}
                    onChange={e => setNewSubject({...newSubject, description: e.target.value})}
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose render={<Button variant="ghost" disabled={isSubmitting} />}>
                  Cancel
                </DialogClose>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Create Subject
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-surface shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Subjects</p>
              <p className="text-2xl font-bold">{initialSubjects.length}</p>
            </div>
            <Library className="w-5 h-5 text-muted-foreground" />
          </CardContent>
        </Card>
        <Card className="bg-surface shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Published</p>
              <p className="text-2xl font-bold">{initialSubjects.filter(s => !s.isArchived).length}</p>
            </div>
            <CheckCircle2 className="w-5 h-5 text-success" />
          </CardContent>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card className="bg-surface shadow-sm">
        <CardHeader className="pb-3 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-border/40">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder="Search subjects or categories..." 
              className="pl-9 h-9" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <span className="text-xs text-muted-foreground">
            Displaying {filteredSubjects.length} of {initialSubjects.length} subjects
          </span>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-surface-muted/30 border-b border-border/40">
                <tr>
                  <th className="px-4 py-3 font-medium">Subject</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Chapters</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {filteredSubjects.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                      No subjects found matching your criteria.
                    </td>
                  </tr>
                ) : (
                  filteredSubjects.map((subject) => (
                    <tr key={subject.id} className="hover:bg-surface-muted/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-medium text-base">{subject.name}</p>
                            <p className="text-xs text-muted-foreground line-clamp-1 max-w-md">{subject.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <Badge variant="outline">{subject.category}</Badge>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-medium">{subject.totalChapters}</span>{" "}
                        <span className="text-muted-foreground text-xs">chapters</span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
                          <span className="w-1.5 h-1.5 rounded-full bg-success"></span>
                          Published
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <DropdownMenu>
                          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="h-8 w-8" />}>
                            <MoreVertical className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEditDialog(subject)}>
                              <Edit className="w-4 h-4 mr-2" /> Edit Subject
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => setNoticeMessage(`Archiving '${subject.name}' will be introduced in subject lifecycle management.`)}
                              className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                            >
                              <Trash2 className="w-4 h-4 mr-2" /> Archive
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Edit Subject Modal Dialog */}
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent>
          <form onSubmit={handleUpdateSubject}>
            <DialogHeader>
              <DialogTitle>Edit Subject</DialogTitle>
              <DialogDescription>
                Update academic details for this subject. Subject ID and curriculum structure are preserved.
              </DialogDescription>
            </DialogHeader>

            {editError && (
              <div className="mt-3 p-3 bg-destructive/10 border border-destructive/20 text-destructive rounded-md text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{editError}</span>
              </div>
            )}

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-title">Subject Title *</Label>
                <Input 
                  id="edit-title" 
                  value={editSubjectForm.name} 
                  onChange={e => setEditSubjectForm({ ...editSubjectForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-category">Category *</Label>
                  <Input 
                    id="edit-category" 
                    value={editSubjectForm.category} 
                    onChange={e => setEditSubjectForm({ ...editSubjectForm, category: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-order">Display Order</Label>
                  <Input 
                    id="edit-order" 
                    type="number"
                    min="0"
                    value={editSubjectForm.order} 
                    onChange={e => setEditSubjectForm({ ...editSubjectForm, order: parseInt(e.target.value, 10) || 0 })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-desc">Academic Description</Label>
                <textarea 
                  id="edit-desc"
                  rows={3} 
                  className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring"
                  value={editSubjectForm.description}
                  onChange={e => setEditSubjectForm({ ...editSubjectForm, description: e.target.value })}
                />
              </div>

              {editingSubject && (
                <div className="p-3 rounded-lg bg-surface-muted/40 border border-border/40 text-xs text-muted-foreground space-y-1">
                  <div className="flex justify-between">
                    <span>Subject ID:</span>
                    <span className="font-mono text-[10px] text-foreground">{editingSubject.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Chapters:</span>
                    <span className="font-medium text-foreground">{editingSubject.totalChapters} chapters</span>
                  </div>
                </div>
              )}
            </div>

            <DialogFooter>
              <DialogClose render={<Button variant="ghost" disabled={isEditSubmitting} />}>
                Cancel
              </DialogClose>
              <Button type="submit" disabled={isEditSubmitting}>
                {isEditSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Feature notice modal for operations scheduled for Phase G.3.3 */}
      <Dialog open={!!noticeMessage} onOpenChange={() => setNoticeMessage(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Info className="w-5 h-5 text-primary" /> Curriculum Management
            </DialogTitle>
            <DialogDescription className="pt-2 text-foreground">
              {noticeMessage}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setNoticeMessage(null)}>Understood</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

