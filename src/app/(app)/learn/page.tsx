import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, CardAction } from "@/components/ui/card";
import { Search, PlayCircle, BookOpen, Clock, Activity, BookText, Code, Database, Network, Cpu, ChevronRight, BarChart } from "lucide-react";
import Link from "next/link";

// MOCK DATA
const MOCK_CONTINUE = {
  id: 1,
  subject: "Distributed Systems",
  title: "Consensus Algorithms: Paxos",
  description: "Learn how multiple nodes in a distributed system agree on a single data value, even in the presence of failures.",
  progress: 65,
  completedLessons: 13,
  totalLessons: 20,
};

const MOCK_ENROLLED = [
  {
    id: 1,
    title: "Database Design",
    subject: "Computer Science",
    description: "Master normalization, indexing, and query optimization for scalable databases.",
    progress: 30,
    completedLessons: 6,
    totalLessons: 20,
    estimatedTime: "5h 30m",
  },
  {
    id: 2,
    title: "Advanced Mathematics",
    subject: "Mathematics",
    description: "Dive deep into linear algebra and calculus essential for machine learning.",
    progress: 85,
    completedLessons: 34,
    totalLessons: 40,
    estimatedTime: "1h 15m",
  },
  {
    id: 3,
    title: "Network Protocols",
    subject: "Computer Networks",
    description: "Understand TCP/IP, DNS, HTTP, and how the modern internet routes data.",
    progress: 15,
    completedLessons: 3,
    totalLessons: 20,
    estimatedTime: "8h 00m",
  },
];

const MOCK_EXPLORE = [
  { id: 1, name: "Programming", description: "Algorithms, data structures, and languages.", icon: Code },
  { id: 2, name: "Database Systems", description: "Relational, NoSQL, and graph databases.", icon: Database },
  { id: 3, name: "Computer Networks", description: "Routing, protocols, and security.", icon: Network },
  { id: 4, name: "Operating Systems", description: "Processes, memory, and file systems.", icon: Cpu },
];

const MOCK_OVERVIEW = {
  lessonsCompleted: 142,
  learningTimeHours: 45,
  currentStreak: 5,
};

export default function LearnPage() {
  return (
    <div className="pb-12 space-y-10 md:space-y-14">
      
      {/* A. Page Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Your Learning Space</h1>
          <p className="text-lg text-muted-foreground">Pick up where you left off or explore new topics.</p>
        </div>
        <div className="w-full md:w-80 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            type="search" 
            placeholder="Search learning materials..." 
            className="pl-9 bg-surface border-border/60 focus-visible:ring-primary/20"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
        <div className="lg:col-span-2 space-y-10 md:space-y-14">
          
          {/* B. Continue Learning */}
          <section>
            <h2 className="text-xl font-semibold tracking-tight mb-5">Jump Back In</h2>
            <div className="group rounded-2xl border border-border/60 bg-surface hover:border-primary/40 transition-colors p-6 md:p-8 flex flex-col md:flex-row gap-8 items-start md:items-center relative overflow-hidden">
              {/* Abstract decorative background */}
              <div className="absolute -right-20 -top-20 opacity-[0.03] pointer-events-none">
                <BookText className="w-64 h-64" />
              </div>
              
              <div className="flex-1 relative z-10 w-full">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-medium uppercase tracking-wider text-primary">{MOCK_CONTINUE.subject}</span>
                </div>
                <h3 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors">{MOCK_CONTINUE.title}</h3>
                <p className="text-muted-foreground mb-6 leading-relaxed max-w-xl">
                  {MOCK_CONTINUE.description}
                </p>
                
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between items-end text-sm">
                    <span className="font-medium text-foreground">{MOCK_CONTINUE.progress}% Complete</span>
                    <span className="text-muted-foreground">{MOCK_CONTINUE.completedLessons} of {MOCK_CONTINUE.totalLessons} lessons</span>
                  </div>
                  <Progress value={MOCK_CONTINUE.progress} className="h-2" />
                </div>
                
                <Link href="/subjects/data-structures" className={buttonVariants({ className: "w-full md:w-auto gap-2" })}>
                  <PlayCircle className="w-4 h-4" />
                  Continue Learning
                </Link>
              </div>
            </div>
          </section>

          {/* C. My Learning / Enrolled Courses */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold tracking-tight">Active Courses</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {MOCK_ENROLLED.map(course => (
                <Card key={course.id} className="hover:border-primary/30 transition-colors flex flex-col h-full bg-surface">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{course.subject}</span>
                    </div>
                    <CardTitle className="text-lg group-hover/card:text-primary transition-colors line-clamp-1">{course.title}</CardTitle>
                    <CardDescription className="line-clamp-2 mt-2">{course.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto">
                    <div className="space-y-2">
                      <div className="flex justify-between items-end text-xs">
                        <span className="font-medium text-foreground">{course.progress}%</span>
                        <span className="text-muted-foreground">{course.completedLessons}/{course.totalLessons} lessons</span>
                      </div>
                      <Progress value={course.progress} className="h-1.5" />
                    </div>
                  </CardContent>
                  <CardFooter className="pt-4 border-t border-border/40 bg-transparent flex justify-between items-center">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{course.estimatedTime} left</span>
                    </div>
                    <Link href="/subjects" className={buttonVariants({ variant: "ghost", size: "sm", className: "gap-1.5 text-primary hover:text-primary hover:bg-primary/10" })}>
                      Open <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </section>
          
          {/* D. Explore Learning Materials */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-semibold tracking-tight">Explore Subjects</h2>
              <Link href="/subjects" className="text-sm font-medium text-primary hover:underline">Browse all</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MOCK_EXPLORE.map(subject => (
                <Link href="/subjects" key={subject.id} className="group p-5 rounded-xl border border-border/50 bg-surface hover:bg-surface-muted transition-colors cursor-pointer flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10 text-primary shrink-0 group-hover:scale-110 transition-transform">
                    <subject.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-medium mb-1 group-hover:text-primary transition-colors">{subject.name}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-1">{subject.description}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN - Overview & Stats */}
        <div className="space-y-8">
          
          {/* E. Learning Activity or Progress Overview */}
          <section className="bg-surface rounded-2xl border border-border/60 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <Activity className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold tracking-tight">Activity Overview</h2>
            </div>
            
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Lessons Completed</p>
                  <p className="text-3xl font-bold tracking-tight">{MOCK_OVERVIEW.lessonsCompleted}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <BookOpen className="w-5 h-5" />
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Learning Time</p>
                  <p className="text-3xl font-bold tracking-tight">{MOCK_OVERVIEW.learningTimeHours}<span className="text-lg font-normal text-muted-foreground ml-1">hrs</span></p>
                </div>
                <div className="w-12 h-12 rounded-full bg-info/10 flex items-center justify-center text-info">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Current Streak</p>
                  <p className="text-3xl font-bold tracking-tight">{MOCK_OVERVIEW.currentStreak}<span className="text-lg font-normal text-muted-foreground ml-1">days</span></p>
                </div>
                <div className="w-12 h-12 rounded-full bg-warning/10 flex items-center justify-center text-warning">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c-1.38 0-2.5-1.12-2.5-2.5V4.5C4.35 4.5 1 7.85 1 12c0 4.15 3.35 7.5 7.5 7.5a7.48 7.48 0 0 0 5.4-2.2l-3.2-3.2a2.5 2.5 0 0 0-2.2.4z"/><path d="M15.5 9.5A2.5 2.5 0 0 0 13 12c1.38 0 2.5 1.12 2.5 2.5v5c4.15 0 7.5-3.35 7.5-7.5 0-4.15-3.35-7.5-7.5-7.5a7.48 7.48 0 0 0-5.4 2.2l3.2 3.2a2.5 2.5 0 0 0 2.2-.4z"/></svg>
                </div>
              </div>
            </div>
            
            <div className="mt-8 pt-6 border-t border-border/40">
              <p className="text-sm font-medium text-muted-foreground mb-4">This Week</p>
              {/* Minimal Activity Chart placeholder */}
              <div className="flex items-end justify-between h-20 gap-2">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => {
                  // Random heights for visual mock
                  const heights = [40, 70, 20, 90, 60, 10, 30];
                  return (
                    <div key={i} className="flex flex-col items-center gap-2 flex-1 group/bar cursor-default">
                      <div className="w-full bg-primary/10 rounded-sm relative flex-1 overflow-hidden">
                        <div 
                          className="absolute bottom-0 left-0 w-full bg-primary rounded-sm transition-all group-hover/bar:bg-primary/80" 
                          style={{ height: `${heights[i]}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-medium text-muted-foreground uppercase">{day}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
          
        </div>
      </div>
    </div>
  );
}
