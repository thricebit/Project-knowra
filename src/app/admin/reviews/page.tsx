"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RotateCcw, BrainCircuit, CheckCircle2, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MOCK_FLASHCARDS } from "@/lib/mock-review-data";

export default function AdminReviewsPage() {
  const totalCards = MOCK_FLASHCARDS.length;
  const pendingReviews = MOCK_FLASHCARDS.filter(c => c.isDue).length;
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Review Management</h1>
          <p className="text-muted-foreground text-sm">Monitor spaced repetition statistics and flashcards.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-surface shadow-sm"><CardContent className="p-4 flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Total Flashcards</p><p className="text-2xl font-bold">{totalCards}</p></div><BrainCircuit className="w-5 h-5 text-muted-foreground" /></CardContent></Card>
        <Card className="bg-surface shadow-sm"><CardContent className="p-4 flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Reviews Completed (All time)</p><p className="text-2xl font-bold">14,302</p></div><CheckCircle2 className="w-5 h-5 text-success" /></CardContent></Card>
        <Card className="bg-surface shadow-sm"><CardContent className="p-4 flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Pending Reviews</p><p className="text-2xl font-bold">{pendingReviews}</p></div><RotateCcw className="w-5 h-5 text-warning" /></CardContent></Card>
      </div>

      <Card className="bg-surface shadow-sm">
        <CardHeader className="pb-3 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-border/40">
          <div className="space-y-1">
            <CardTitle>Global Flashcards</CardTitle>
            <CardDescription>A sample of all review cards in the database.</CardDescription>
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input type="search" placeholder="Search cards..." className="pl-9 h-9" />
            </div>
            <Button variant="outline" size="sm" className="gap-2 shrink-0">
              <Filter className="w-4 h-4" /> Filter
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-surface-muted/30 border-b border-border/40">
                <tr>
                  <th className="px-4 py-3 font-medium">Card ID</th>
                  <th className="px-4 py-3 font-medium">Subject & Topic</th>
                  <th className="px-4 py-3 font-medium">Question</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {MOCK_FLASHCARDS.map(card => (
                  <tr key={card.id} className="hover:bg-surface-muted/20 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{card.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-xs uppercase text-primary/80 mb-0.5">{card.subject}</p>
                      <p className="text-sm">{card.topic}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="line-clamp-2 max-w-sm">{card.question}</p>
                    </td>
                    <td className="px-4 py-3">
                      {card.isDue ? (
                        <Badge variant="outline" className="text-warning border-warning/50">Due Now</Badge>
                      ) : (
                        <Badge variant="outline" className="text-success border-success/50">Scheduled: {card.nextReviewDate ? new Date(card.nextReviewDate).toLocaleDateString() : 'N/A'}</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
