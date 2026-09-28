"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { 
  BookOpen, Plus, Search, Filter, MoreVertical, Edit, Trash2, Library, CheckCircle2 
} from "lucide-react";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuSeparator, DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose, DialogTrigger } from "@/components/ui/dialog";
import { SUBJECTS_DATA } from "@/lib/mock-data";

export default function AdminSubjectsPage() {
  const [subjects, setSubjects] = useState(SUBJECTS_DATA);
  const [search, setSearch] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  // New subject state
  const [newSubject, setNewSubject] = useState({ name: "", category: "", description: "" });

  const filteredSubjects = subjects.filter(subject => 
    subject.name.toLowerCase().includes(search.toLowerCase()) || 
    subject.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddSubject = () => {
    if (newSubject.name && newSubject.category) {
      const added = {
        id: `sub_${Date.now()}`,
        name: newSubject.name,
        category: newSubject.category,
        description: newSubject.description,
        iconName: "Code" as const,
        progress: 0,
        chapters: []
      };
      setSubjects([...subjects, added]);
      setIsAdding(false);
      setNewSubject({ name: "", category: "", description: "" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Subject Management</h1>
          <p className="text-muted-foreground text-sm">Add, edit, or remove subjects from the curriculum.</p>
        </div>
        
        <Dialog open={isAdding} onOpenChange={setIsAdding}>
          <DialogTrigger render={<Button className="gap-2 shrink-0" />}>
            <Plus className="w-4 h-4" /> Add Subject
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Subject</DialogTitle>
              <DialogDescription>Create a new top-level subject category.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Subject Title</Label>
                <Input id="title" placeholder="e.g., Data Structures" value={newSubject.name} onChange={e => setNewSubject({...newSubject, name: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Input id="category" placeholder="e.g., Computer Science" value={newSubject.category} onChange={e => setNewSubject({...newSubject, category: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="desc">Description</Label>
                <textarea 
                  id="desc"
                  rows={3} 
                  className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring"
                  placeholder="Subject description..."
                  value={newSubject.description}
                  onChange={e => setNewSubject({...newSubject, description: e.target.value})}
                />
              </div>
            </div>
            <DialogFooter>
              <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
              <Button onClick={handleAddSubject}>Create Subject</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-surface shadow-sm"><CardContent className="p-4 flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Total Subjects</p><p className="text-2xl font-bold">{subjects.length}</p></div><Library className="w-5 h-5 text-muted-foreground" /></CardContent></Card>
        <Card className="bg-surface shadow-sm"><CardContent className="p-4 flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Published</p><p className="text-2xl font-bold">{subjects.length}</p></div><CheckCircle2 className="w-5 h-5 text-success" /></CardContent></Card>
      </div>

      <Card className="bg-surface shadow-sm">
        <CardHeader className="pb-3 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-border/40">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder="Search subjects..." 
              className="pl-9 h-9" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline" size="sm" className="gap-2 w-full md:w-auto">
            <Filter className="w-4 h-4" /> Category Filter
          </Button>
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
                  <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No subjects found.</td></tr>
                ) : (
                  filteredSubjects.map((subject) => (
                    <tr key={subject.id} className="hover:bg-surface-muted/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center`}>
                            <BookOpen className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-medium text-base">{subject.name}</p>
                            <p className="text-xs text-muted-foreground line-clamp-1 max-w-xs">{subject.description}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{subject.category}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium">{subject.chapters.length}</span> <span className="text-muted-foreground text-xs">chapters</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
                          <span className="w-1.5 h-1.5 rounded-full bg-success"></span>
                          Published
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="h-8 w-8" />}>
                            <MoreVertical className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem><Edit className="w-4 h-4 mr-2" /> Edit</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive">
                              <Trash2 className="w-4 h-4 mr-2" /> Delete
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
    </div>
  );
}
