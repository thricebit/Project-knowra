"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, Users, BookOpen, Layers } from "lucide-react";

export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground text-sm">Platform growth and learning activity.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* User Growth */}
        <Card className="bg-surface shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Users className="w-5 h-5 text-primary"/> User Growth</CardTitle>
            <CardDescription>New registrations over the past 6 months.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-end gap-2 h-48 mt-4 pt-4 border-t border-border/40">
              {/* Mock Bar Chart using div heights */}
              <div className="flex-1 flex flex-col justify-end items-center gap-2 group">
                <div className="w-full bg-primary/20 group-hover:bg-primary/40 rounded-t-md transition-colors h-[30%]" />
                <span className="text-xs text-muted-foreground">Jan</span>
              </div>
              <div className="flex-1 flex flex-col justify-end items-center gap-2 group">
                <div className="w-full bg-primary/20 group-hover:bg-primary/40 rounded-t-md transition-colors h-[40%]" />
                <span className="text-xs text-muted-foreground">Feb</span>
              </div>
              <div className="flex-1 flex flex-col justify-end items-center gap-2 group">
                <div className="w-full bg-primary/30 group-hover:bg-primary/50 rounded-t-md transition-colors h-[45%]" />
                <span className="text-xs text-muted-foreground">Mar</span>
              </div>
              <div className="flex-1 flex flex-col justify-end items-center gap-2 group">
                <div className="w-full bg-primary/40 group-hover:bg-primary/60 rounded-t-md transition-colors h-[60%]" />
                <span className="text-xs text-muted-foreground">Apr</span>
              </div>
              <div className="flex-1 flex flex-col justify-end items-center gap-2 group">
                <div className="w-full bg-primary/60 group-hover:bg-primary/80 rounded-t-md transition-colors h-[85%]" />
                <span className="text-xs text-muted-foreground">May</span>
              </div>
              <div className="flex-1 flex flex-col justify-end items-center gap-2 group">
                <div className="w-full bg-primary group-hover:bg-primary/90 rounded-t-md transition-colors h-[100%]" />
                <span className="text-xs text-muted-foreground">Jun</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subject Popularity */}
        <Card className="bg-surface shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BookOpen className="w-5 h-5 text-info"/> Subject Popularity</CardTitle>
            <CardDescription>Most enrolled subjects across the platform.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-4 border-t border-border/40 mt-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Data Structures and Algorithms</span>
                <span className="text-muted-foreground">1,240 learners</span>
              </div>
              <Progress value={90} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Database Management Systems</span>
                <span className="text-muted-foreground">980 learners</span>
              </div>
              <Progress value={75} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Operating Systems</span>
                <span className="text-muted-foreground">850 learners</span>
              </div>
              <Progress value={60} className="h-2" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium">Computer Networks</span>
                <span className="text-muted-foreground">620 learners</span>
              </div>
              <Progress value={45} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Learning Activity */}
        <Card className="bg-surface shadow-sm lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><TrendingUp className="w-5 h-5 text-success"/> Learning Activity Overview</CardTitle>
            <CardDescription>Overall engagement metrics for the past 30 days.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-border/40 mt-4 text-center">
              <div>
                <p className="text-4xl font-bold text-primary mb-2">45K</p>
                <p className="text-sm font-medium">Lessons Completed</p>
                <p className="text-xs text-success mt-1">+12% vs last month</p>
              </div>
              <div className="sm:border-l sm:border-r border-border/40">
                <p className="text-4xl font-bold text-primary mb-2">1.2M</p>
                <p className="text-sm font-medium">Flashcards Reviewed</p>
                <p className="text-xs text-success mt-1">+8% vs last month</p>
              </div>
              <div>
                <p className="text-4xl font-bold text-primary mb-2">32m</p>
                <p className="text-sm font-medium">Avg. Daily Session</p>
                <p className="text-xs text-muted-foreground mt-1">Steady</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
      </div>
    </div>
  );
}
