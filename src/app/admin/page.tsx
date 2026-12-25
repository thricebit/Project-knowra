import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { 
  Users, BookOpen, Layers, RotateCcw, BarChart3,
  ArrowUpRight, Plus, Activity, AlertCircle 
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/db";
import { Role } from "@prisma/client";

function formatRelativeTime(date: Date): string {
  const now = Date.now();
  const diffInSeconds = Math.max(0, Math.floor((now - date.getTime()) / 1000));

  if (diffInSeconds < 60) {
    return "just now";
  }
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) {
    return `${diffInMinutes}m ago`;
  }
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) {
    return `${diffInHours}h ago`;
  }
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) {
    return `${diffInDays}d ago`;
  }
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

interface StatCard {
  label: string;
  value: string;
  icon: typeof Users;
  trend: string;
  trendType: "positive" | "negative" | "neutral";
}

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user: currentUser },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !currentUser) {
    redirect("/login");
  }

  // Authoritative server-side administrator authorization verification
  const currentProfile = await prisma.profile.findUnique({
    where: { id: currentUser.id },
    select: { role: true, displayName: true },
  });

  if (!currentProfile || currentProfile.role !== Role.ADMIN) {
    redirect("/dashboard");
  }

  let dbError: string | null = null;
  let stats: StatCard[] = [];
  let recentActivities: Array<{
    id: string;
    action: string;
    description: string;
    actor: string;
    time: string;
    icon: typeof Users;
  }> = [];

  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    // Parallel aggregate queries to avoid N+1 latency
    const [
      totalUsers,
      usersRecent30d,
      usersPrior30d,
      activeLearners,
      totalSubjects,
      totalLessons,
      totalReviews,
      rawActivities,
    ] = await Promise.all([
      // 1. Total registered USER accounts (excluding administrators)
      prisma.profile.count({
        where: { role: Role.USER },
      }),
      // Users registered in the last 30 days
      prisma.profile.count({
        where: { role: Role.USER, createdAt: { gte: thirtyDaysAgo } },
      }),
      // Users registered in the prior 30-day window for genuine baseline trend calculation
      prisma.profile.count({
        where: { role: Role.USER, createdAt: { gte: sixtyDaysAgo, lt: thirtyDaysAgo } },
      }),
      // 2. Active learners (distinct USER accounts with genuine activity timestamp in last 30 days)
      prisma.userStats.count({
        where: {
          profile: { role: Role.USER },
          lastActiveAt: { gte: thirtyDaysAgo },
        },
      }),
      // 3. Total active subjects in database
      prisma.subject.count({
        where: { isArchived: false },
      }),
      // 4. Total active lessons in database
      prisma.lesson.count({
        where: { isArchived: false },
      }),
      // 5. Total completed flashcard reviews
      prisma.flashcardReview.count(),
      // 6. Recent genuine activity records
      prisma.userActivity.findMany({
        take: 6,
        orderBy: { occurredAt: "desc" },
        include: {
          profile: {
            select: {
              username: true,
              displayName: true,
            },
          },
        },
      }),
    ]);

    // Calculate genuine user growth trend against previous period if baseline exists
    let userTrend = "—";
    let userTrendType: "positive" | "negative" | "neutral" = "neutral";
    if (usersPrior30d > 0) {
      const diff = usersRecent30d - usersPrior30d;
      const pct = (diff / usersPrior30d) * 100;
      userTrend = `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`;
      userTrendType = pct >= 0 ? "positive" : "negative";
    } else if (usersRecent30d > 0) {
      userTrend = `+${usersRecent30d} new`;
      userTrendType = "positive";
    }

    stats = [
      {
        label: "Total Users",
        value: totalUsers.toLocaleString(),
        icon: Users,
        trend: userTrend,
        trendType: userTrendType,
      },
      {
        label: "Active Learners",
        value: activeLearners.toLocaleString(),
        icon: Activity,
        trend: "—",
        trendType: "neutral",
      },
      {
        label: "Total Subjects",
        value: totalSubjects.toLocaleString(),
        icon: BookOpen,
        trend: "—",
        trendType: "neutral",
      },
      {
        label: "Lessons",
        value: totalLessons.toLocaleString(),
        icon: Layers,
        trend: "—",
        trendType: "neutral",
      },
      {
        label: "Reviews Completed",
        value: totalReviews.toLocaleString(),
        icon: RotateCcw,
        trend: "—",
        trendType: "neutral",
      },
    ];

    recentActivities = rawActivities.map((act) => {
      let icon = Activity;
      const upper = act.action.toUpperCase();
      if (upper.includes("USER") || upper.includes("REGISTER") || upper.includes("SIGNUP")) {
        icon = Users;
      } else if (upper.includes("SUBJECT") || upper.includes("CURRICULUM") || upper.includes("LESSON")) {
        icon = BookOpen;
      } else if (upper.includes("REVIEW") || upper.includes("FLASHCARD")) {
        icon = RotateCcw;
      }

      return {
        id: act.id,
        action: act.description || act.action,
        description: act.description,
        actor: act.profile?.username || act.profile?.displayName || "user",
        time: formatRelativeTime(act.occurredAt),
        icon,
      };
    });
  } catch (err) {
    console.error("AdminDashboardPage: Failed to query live statistics:", err);
    dbError = "Unable to load live dashboard statistics. Please verify database connectivity.";
  }

  const adminName = currentProfile.displayName || "Admin";

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
      {/* Welcome Section */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome back, {adminName}</h1>
          <p className="text-muted-foreground">Here is what&apos;s happening on Knowra today.</p>
        </div>
        <div className="text-sm font-medium text-muted-foreground bg-surface-muted px-4 py-2 rounded-lg border border-border/40">
          {new Date().toLocaleDateString("en-US", { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
      </section>

      {/* Database Error Banner */}
      {dbError && (
        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{dbError}</span>
        </div>
      )}

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat, idx) => (
          <Card key={idx} className="bg-surface shadow-sm">
            <CardContent className="p-5 flex flex-col justify-between h-full">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <stat.icon className="w-5 h-5" />
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  stat.trendType === 'positive'
                    ? 'bg-success/10 text-success'
                    : stat.trendType === 'negative'
                    ? 'bg-destructive/10 text-destructive'
                    : 'bg-muted text-muted-foreground'
                }`}>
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
              {recentActivities.length > 0 ? (
                <div className="divide-y divide-border/40">
                  {recentActivities.map((activity) => (
                    <div key={activity.id} className="flex items-center gap-4 p-4 hover:bg-surface-muted/50 transition-colors">
                      <div className="p-2 bg-muted rounded-full">
                        <activity.icon className="w-4 h-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{activity.action}</p>
                        <p className="text-xs text-muted-foreground truncate">by @{activity.actor}</p>
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">{activity.time}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center flex flex-col items-center justify-center space-y-2">
                  <div className="p-3 bg-muted/40 rounded-full text-muted-foreground mb-1">
                    <Activity className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-medium text-foreground">No recent activity recorded</p>
                  <p className="text-xs text-muted-foreground max-w-sm">
                    Platform events such as learner registrations, lesson progress, and reviews will appear here as they occur.
                  </p>
                </div>
              )}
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
