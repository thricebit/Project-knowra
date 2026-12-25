"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Calendar, Clock, BookOpen, Target, Award, 
  Edit2, Camera, Shield, LogOut, Settings as SettingsIcon, 
  Trash2, AlertTriangle, Flame, Loader2
} from "lucide-react";
import { signOutAction } from "@/actions/auth";
import { getInitials } from "@/lib/utils";
import type { UserLayoutProfile } from "@/types/user";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

interface ProfileClientProps {
  userProfile?: UserLayoutProfile | null;
}

export function ProfileClient({ userProfile }: ProfileClientProps) {
  const router = useRouter();
  
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  const formattedJoinDate = userProfile?.createdAt
    ? new Date(userProfile.createdAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "Recently";

  const [profile, setProfile] = useState({
    name: userProfile?.displayName || "User",
    username: userProfile?.username || "user",
    email: userProfile?.email || "",
    bio: userProfile?.bio || "Learning enthusiast exploring computer science and modern systems.",
    joinDate: formattedJoinDate,
    interests: ["Computer Science", "Machine Learning", "System Design"],
    avatarUrl: userProfile?.avatarUrl || ""
  });

  const [editForm, setEditForm] = useState({ ...profile, avatarUrl: userProfile?.avatarUrl || "" });

  const handlePictureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const url = URL.createObjectURL(e.target.files[0]);
      setEditForm({ ...editForm, avatarUrl: url });
    }
  };

  const handleSaveProfile = () => {
    setIsSaving(true);
    setTimeout(() => {
      setProfile({ ...editForm, name: editForm.name });
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        setIsEditing(false);
      }, 1500);
    }, 800);
  };

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    setLogoutError("");

    try {
      const result = await signOutAction();
      if (!result.success) {
        setLogoutError(result.error || "Failed to sign out. Please try again.");
        setIsLoggingOut(false);
        return;
      }
      router.push("/login");
      router.refresh();
    } catch {
      setLogoutError("An unexpected error occurred during sign out. Please try again.");
      setIsLoggingOut(false);
    }
  };

  return (
    <div className="pb-12 max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border/40">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Your Profile</h1>
          <p className="text-muted-foreground mt-1">View your progress and manage your personal information.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2" onClick={() => router.push("/settings")}>
            <SettingsIcon className="w-4 h-4" /> Settings
          </Button>
          <Dialog open={isEditing} onOpenChange={setIsEditing}>
            <DialogTrigger render={<Button className="gap-2" />}>
              <Edit2 className="w-4 h-4" /> Edit Profile
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Edit Profile</DialogTitle>
                <DialogDescription>
                  Make changes to your personal information here.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="flex justify-center">
                  <Label htmlFor="avatar-upload" className="relative group cursor-pointer inline-block">
                    <Avatar className="w-24 h-24 border-2 border-border transition-all group-hover:opacity-75">
                      {editForm.avatarUrl ? (
                        <AvatarImage src={editForm.avatarUrl} className="object-cover" />
                      ) : null}
                      <AvatarFallback className="bg-primary/10 text-primary text-2xl">
                        {getInitials(editForm.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-background/50 rounded-full">
                      <Camera className="w-8 h-8 text-foreground" />
                    </div>
                    <input 
                      id="avatar-upload" 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handlePictureChange} 
                    />
                  </Label>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input 
                       id="name" 
                       value={editForm.name} 
                       onChange={(e) => setEditForm({...editForm, name: e.target.value})} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input 
                       id="username" 
                       value={editForm.username} 
                       onChange={(e) => setEditForm({...editForm, username: e.target.value})} 
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <textarea 
                    id="bio"
                    rows={3} 
                    className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    placeholder="Tell us a little about yourself"
                    value={editForm.bio}
                    onChange={(e) => setEditForm({...editForm, bio: e.target.value})}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Learning Interests</Label>
                  <Input 
                    placeholder="Comma separated interests..." 
                    value={editForm.interests.join(", ")}
                    onChange={(e) => setEditForm({...editForm, interests: e.target.value.split(",").map(s => s.trim()).filter(Boolean)})}
                  />
                </div>
              </div>
              <DialogFooter className="flex items-center justify-between sm:justify-between w-full">
                <div className="flex items-center">
                  {saveSuccess && (
                    <span className="text-sm text-success flex items-center gap-2 animate-in fade-in duration-300">
                      <Award className="w-4 h-4" /> Profile saved
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                  <Button onClick={handleSaveProfile} disabled={isSaving || saveSuccess} className="gap-2">
                    {isSaving ? "Saving..." : saveSuccess ? "Saved!" : "Save Changes"}
                  </Button>
                </div>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column - Main Profile Info */}
        <div className="space-y-8 lg:col-span-1">
          {/* Profile Card */}
          <Card className="bg-surface shadow-sm overflow-hidden border-border/60">
            <div className="h-24 bg-gradient-to-r from-primary/20 via-primary/10 to-transparent"></div>
            <CardContent className="px-6 pb-6 pt-0 relative">
              <div className="flex justify-between items-end mb-4">
                <Avatar className="w-24 h-24 border-4 border-surface -mt-12 bg-surface shadow-sm">
                  {profile.avatarUrl ? (
                    <AvatarImage src={profile.avatarUrl} className="object-cover" />
                  ) : null}
                  <AvatarFallback className="bg-primary/10 text-primary text-3xl font-medium">
                    {getInitials(profile.name)}
                  </AvatarFallback>
                </Avatar>
              </div>
              
              <div className="space-y-1 mb-6">
                <h2 className="text-2xl font-bold tracking-tight">{profile.name}</h2>
                <p className="text-muted-foreground text-sm font-medium">@{profile.username}</p>
              </div>
              
              <p className="text-sm leading-relaxed mb-6">{profile.bio}</p>
              
              <div className="space-y-4">
                <div className="flex items-center text-sm text-muted-foreground gap-3">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {profile.joinDate}</span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground gap-3">
                  <Target className="w-4 h-4" />
                  <span>Focus: Advanced Learning</span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Interests Card */}
          <Card className="bg-surface shadow-sm border-border/60">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Interests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {profile.interests.map((interest, i) => (
                  <Badge key={i} variant="secondary" className="px-2.5 py-1 text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20">
                    {interest}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Activity, Analytics & Account Controls */}
        <div className="space-y-8 lg:col-span-2">
          
          {/* Quick Learning Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="bg-surface border-border/60">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                <Clock className="w-5 h-5 text-primary mb-2" />
                <span className="text-2xl font-bold">45h</span>
                <span className="text-xs text-muted-foreground mt-1">Study Time</span>
              </CardContent>
            </Card>
            <Card className="bg-surface border-border/60">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                <BookOpen className="w-5 h-5 text-info mb-2" />
                <span className="text-2xl font-bold">142</span>
                <span className="text-xs text-muted-foreground mt-1">Lessons</span>
              </CardContent>
            </Card>
            <Card className="bg-surface border-border/60">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                <Target className="w-5 h-5 text-warning mb-2" />
                <span className="text-2xl font-bold">92%</span>
                <span className="text-xs text-muted-foreground mt-1">Accuracy</span>
              </CardContent>
            </Card>
            <Card className="bg-surface border-border/60">
              <CardContent className="p-4 flex flex-col items-center justify-center text-center">
                <Flame className="w-5 h-5 text-destructive mb-2" />
                <span className="text-2xl font-bold">7</span>
                <span className="text-xs text-muted-foreground mt-1">Day Streak</span>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card className="bg-surface border-border/60">
            <CardHeader>
              <CardTitle className="text-lg">Recent Achievements</CardTitle>
              <CardDescription>Badges and milestones you have earned.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-3 rounded-lg border border-border/40 bg-surface-muted/30">
                  <div className="w-10 h-10 rounded-full bg-warning/10 text-warning flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold">Master of Systems</h4>
                    <p className="text-xs text-muted-foreground">Completed Distributed Systems track</p>
                  </div>
                  <Badge variant="outline" className="text-xs">Jan 28</Badge>
                </div>
                <div className="flex items-center gap-4 p-3 rounded-lg border border-border/40 bg-surface-muted/30">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold">Consistency Champion</h4>
                    <p className="text-xs text-muted-foreground">Maintained a 7-day study streak</p>
                  </div>
                  <Badge variant="outline" className="text-xs">Jan 24</Badge>
                </div>
                <div className="flex items-center gap-4 p-3 rounded-lg border border-border/40 bg-surface-muted/30">
                  <div className="w-10 h-10 rounded-full bg-info/10 text-info flex items-center justify-center shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold">Fast Learner</h4>
                    <p className="text-xs text-muted-foreground">Finished 10 lessons in a single day</p>
                  </div>
                  <Badge variant="outline" className="text-xs">Jan 18</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Account & Security Zone */}
          <div className="pt-4 space-y-4">
            <h3 className="text-lg font-semibold tracking-tight">Security & Account</h3>
            
            {logoutError && (
              <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
                {logoutError}
              </div>
            )}

            <Card className="bg-surface border-border/60">
              <CardContent className="p-6 space-y-4">
                <Button 
                  variant="outline" 
                  className="w-full justify-start gap-3"
                  onClick={() => router.push("/settings")}
                >
                  <Shield className="w-4 h-4 text-muted-foreground" />
                  Change Password
                </Button>
                <Button 
                  variant="ghost" 
                  className="w-full justify-start gap-3 hover:text-destructive hover:bg-destructive/10"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? (
                    <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                  ) : (
                    <LogOut className="w-4 h-4 text-muted-foreground" />
                  )}
                  {isLoggingOut ? "Signing Out..." : "Sign Out"}
                </Button>
              </CardContent>
              <CardFooter className="border-t border-border/40 pt-4">
                <Dialog>
                  <DialogTrigger render={<Button variant="ghost" className="w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10" />}>
                    <Trash2 className="w-4 h-4" />
                    Delete Account
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2 text-destructive">
                        <AlertTriangle className="w-5 h-5" /> Delete Account
                      </DialogTitle>
                      <DialogDescription>
                        This action cannot be undone. This will permanently delete your account
                        and remove your data from our servers.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 space-y-3">
                      <Label htmlFor="confirm-delete" className="text-sm">Please type <strong className="select-none">DELETE</strong> to confirm.</Label>
                      <Input id="confirm-delete" placeholder="DELETE" />
                    </div>
                    <DialogFooter>
                      <DialogClose render={<Button variant="ghost" />}>
                        Cancel
                      </DialogClose>
                      <Button variant="destructive">Confirm Deletion</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardFooter>
            </Card>
          </div>

        </div>
      </div>
    </div>
  );
}
