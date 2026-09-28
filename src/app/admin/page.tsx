"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { 
  Users, BookOpen, Layers, RotateCcw, 
  ArrowUpRight, Plus, Activity, AlertCircle 
} from "lucide-react";

export default function AdminDashboardPage() {
  const stats = [
    { label: "Total Users", value: "2,845", icon: Users, trend: "+12.5%", positive: true },
    { label: "Active Learners", value: "1,432", icon: Activity, trend: "+4.1%", positive: true },
    { label: "Total Subjects", value: "18", icon: BookOpen, trend: "0%", positive: true },
    { label: "Lessons", value: "342", icon: Layers, trend: "+12", positive: true },
    { label: "Reviews Completed", value: "84.2K", icon: RotateCcw, trend: "+14.3%", positive: true }
  ];

  const recentActivity = [
    { id: 1, action: "New user registered", user: "john_doe", time: "5 mins ago", icon: Users },
    { id: 2, action: "Completed Data Structures", user: "alice99", time: "12 mins ago", icon: BookOpen },
    { id: 3, action: "Subject 'Operating Systems' updated", user: "Admin", time: "1 hour ago", icon: AlertCircle },
    { id: 4, action: "Review session completed (34 cards)", user: "mark_z", time: "2 hours ago", icon: RotateCcw },
    { id: 5, action: "New user registered", user: "sara_connor", time: "3 hours ago", icon: Users },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Welcome Section */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back, Admin</h1>
          <p className="text-muted-foreground">Here is what's happening on Knowra today.</p>
        </div>
        <div className="text-sm font-medium text-muted-foreground bg-surface-muted px-4 py-2 rounded-lg border border-border/40">
          {new Date().toLocaleDateString("en-US", { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
      </section>

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat, idx) => (
          <Card key={idx} className="bg-surface shadow-sm">
            <CardContent className="p-5 flex flex-col justify-between h-full">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <stat.icon className="w-5 h-5" />
                </div>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${stat.positive ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'}`}>
                  {stat.trend}
                </span>
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs font-medium text-muted-foreground mt-1">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Activity */}
        <section className="lg:col-span-2 space-y-4">
          <Card className="bg-surface shadow-sm h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-border/40">
              <div className="space-y-1">
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest actions across the platform.</CardDescription>
              </div>
              <Link href="/admin/analytics" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                View All <ArrowUpRight className="w-4 h-4 ml-1"/>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/40">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center gap-4 p-4 hover:bg-surface-muted/50 transition-colors">
                    <div className="p-2 bg-muted rounded-full">
                      <activity.icon className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{activity.action}</p>
                      <p className="text-xs text-muted-foreground truncate">by @{activity.user}</p>
                    </div>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">{activity.time}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Quick Actions */}
        <section className="space-y-4">
          <Card className="bg-surface shadow-sm h-full">
            <CardHeader className="pb-2 border-b border-border/40">
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Frequently used tools</CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <Link href="/admin/users" className={buttonVariants({ variant: "outline", className: "w-full justify-start h-12" })}>
                <Users className="w-4 h-4 mr-3 text-primary" /> Manage Users
              </Link>
              <Link href="/admin/subjects" className={buttonVariants({ variant: "outline", className: "w-full justify-start h-12" })}>
                <Plus className="w-4 h-4 mr-3 text-success" /> Add Subject
              </Link>
              <Link href="/admin/curriculum" className={buttonVariants({ variant: "outline", className: "w-full justify-start h-12" })}>
                <Layers className="w-4 h-4 mr-3 text-info" /> Update Curriculum
              </Link>
              <Link href="/admin/analytics" className={buttonVariants({ variant: "outline", className: "w-full justify-start h-12" })}>
                <BarChart3 className="w-4 h-4 mr-3 text-warning" /> View Analytics
              </Link>
            </CardContent>
          </Card>
        </section>
      </div>

    </div>
  );
}

// Needed because I forgot to import BarChart3 in the component
import { BarChart3 } from "lucide-react";
