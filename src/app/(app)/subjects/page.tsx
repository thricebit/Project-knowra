"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Code, Database, Network, Cpu, Calculator, Sigma, ChevronRight, X } from "lucide-react";
import Link from "next/link";
import { SUBJECTS_DATA, getSubjectStats } from "@/lib/mock-data";

const ICONS: Record<string, any> = {
  Code,
  Database,
  Network,
  Cpu,
  Calculator,
  Sigma
};

const CATEGORIES = Array.from(new Set(SUBJECTS_DATA.map(s => s.category)));

export default function SubjectsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const filteredSubjects = SUBJECTS_DATA.filter(subject => {
    const matchesSearch = subject.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          subject.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory ? subject.category === activeCategory : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="pb-12 space-y-10">
      
      {/* Page Header */}
      <header className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Explore Subjects</h1>
          <p className="text-lg text-muted-foreground">Browse the curriculum and pick your next learning adventure.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder="Search subjects or keywords..." 
              className="pl-9 bg-surface border-border/60"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          {/* Categories Filter */}
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 hide-scrollbar">
            <Badge 
              variant={activeCategory === null ? "default" : "secondary"}
              className="cursor-pointer whitespace-nowrap"
              onClick={() => setActiveCategory(null)}
            >
              All
            </Badge>
            {CATEGORIES.map(category => (
              <Badge 
                key={category} 
                variant={activeCategory === category ? "default" : "secondary"}
                className="cursor-pointer whitespace-nowrap"
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </Badge>
            ))}
          </div>
        </div>
        
        {/* Active Filters Indication */}
        {(searchQuery || activeCategory) && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Showing results for:</span>
            {searchQuery && <Badge variant="outline" className="gap-1 bg-surface">"{searchQuery}" <X className="w-3 h-3 cursor-pointer" onClick={() => setSearchQuery("")}/></Badge>}
            {activeCategory && <Badge variant="outline" className="gap-1 bg-surface">{activeCategory} <X className="w-3 h-3 cursor-pointer" onClick={() => setActiveCategory(null)}/></Badge>}
            <Button variant="ghost" size="sm" onClick={() => { setSearchQuery(""); setActiveCategory(null); }} className="h-6 px-2 text-xs">Clear All</Button>
          </div>
        )}
      </header>

      {/* Subjects Grid */}
      {filteredSubjects.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSubjects.map(subject => {
            const IconComponent = ICONS[subject.iconName] || Code;
            const stats = getSubjectStats(subject);
            
            return (
              <Card key={subject.id} className="group/card hover:border-primary/40 transition-colors flex flex-col h-full bg-surface">
                <CardHeader>
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <Badge variant="outline" className="text-xs bg-transparent">
                      {subject.category}
                    </Badge>
                  </div>
                  <CardTitle className="text-xl group-hover/card:text-primary transition-colors line-clamp-1">{subject.name}</CardTitle>
                  <CardDescription className="line-clamp-2 mt-2">{subject.description}</CardDescription>
                </CardHeader>
                
                <CardContent className="mt-auto">
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                    <span>{stats.totalChapters} chapters</span>
                    <span className="w-1 h-1 rounded-full bg-border" />
                    <span>{stats.totalLessons} lessons</span>
                  </div>
                  
                  {subject.progress > 0 && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-end text-xs">
                        <span className="font-medium text-foreground">{subject.progress}% Complete</span>
                      </div>
                      <Progress value={subject.progress} className="h-1.5" />
                    </div>
                  )}
                </CardContent>
                
                <CardFooter className="pt-4 border-t border-border/40 bg-transparent">
                  <Link href={`/subjects/${subject.id}`} className={buttonVariants({ className: "w-full gap-2 group/btn" })}>
                    {subject.progress > 0 ? "Continue Subject" : "Explore Subject"} 
                    <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="py-20 text-center border border-dashed border-border rounded-xl bg-surface/50">
          <div className="inline-flex p-4 rounded-full bg-muted mb-4">
            <Search className="w-6 h-6 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-2">No subjects found</h3>
          <p className="text-muted-foreground max-w-sm mx-auto mb-6">
            We couldn't find any subjects matching your current search and filter criteria.
          </p>
          <Button variant="outline" onClick={() => { setSearchQuery(""); setActiveCategory(null); }}>
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}
