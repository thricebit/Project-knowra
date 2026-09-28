"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { 
  User, Shield, Bell, Palette, BookOpen, 
  Settings as SettingsIcon, Camera, Save, 
  X, Trash2, LogOut, Monitor, Moon, Sun,
  CheckCircle2, AlertTriangle, ArrowLeft
} from "lucide-react";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const SETTINGS_SECTIONS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "account", label: "Account", icon: SettingsIcon },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "learning", label: "Learning Preferences", icon: BookOpen },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
];

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("profile");
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Mock Form State
  const [profile, setProfile] = useState({
    name: "Jane Doe",
    username: "janedoe",
    email: "jane.doe@example.com",
    bio: "Computer Science student passionate about distributed systems.",
    institution: "University of Technology",
    fieldOfStudy: "Computer Science"
  });

  const [learningPrefs, setLearningPrefs] = useState({
    dailyGoal: "30",
    difficulty: "intermediate",
    styles: { reading: true, videos: true, interactive: false, flashcards: true },
    reminders: true
  });

  const [notifications, setNotifications] = useState({
    studyReminders: true,
    reviewReminders: true,
    progressUpdates: false,
    achievements: true,
    announcements: false
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 800);
  };

  const renderSection = () => {
    switch (activeSection) {
      case "profile":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Card className="bg-surface shadow-sm">
              <CardHeader>
                <CardTitle>Profile Picture</CardTitle>
                <CardDescription>Update your avatar</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center gap-6">
                <Avatar className="w-24 h-24 border border-border">
                  <AvatarFallback className="bg-primary/10 text-primary text-2xl">JD</AvatarFallback>
                </Avatar>
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <Button variant="outline" size="sm" className="gap-2">
                      <Camera className="w-4 h-4" /> Change Picture
                    </Button>
                    <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                      Remove
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">Recommended: Square JPG or PNG, max 2MB.</p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-surface shadow-sm">
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update your personal details here.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" value={profile.username} onChange={e => setProfile({...profile, username: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <textarea 
                    id="bio"
                    rows={3} 
                    className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    placeholder="Tell us a little about yourself"
                    value={profile.bio}
                    onChange={e => setProfile({...profile, bio: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="institution">Institution (Optional)</Label>
                    <Input id="institution" value={profile.institution} onChange={e => setProfile({...profile, institution: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fieldOfStudy">Field of Study (Optional)</Label>
                    <Input id="fieldOfStudy" value={profile.fieldOfStudy} onChange={e => setProfile({...profile, fieldOfStudy: e.target.value})} />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-border/40 bg-surface-muted/30 pt-4 flex justify-between">
                <span className="text-sm text-success flex items-center gap-2 opacity-0 transition-opacity" style={{ opacity: saveSuccess ? 1 : 0 }}>
                  <CheckCircle2 className="w-4 h-4" /> Saved successfully
                </span>
                <div className="flex gap-3">
                  <Button variant="ghost">Cancel</Button>
                  <Button onClick={handleSave} disabled={isSaving} className="gap-2">
                    <Save className="w-4 h-4" /> {isSaving ? "Saving..." : "Save Changes"}
                  </Button>
                </div>
              </CardFooter>
            </Card>
          </div>
        );
      
      case "account":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Card className="bg-surface shadow-sm">
              <CardHeader>
                <CardTitle>Account Details</CardTitle>
                <CardDescription>View and manage your account status.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between py-2 border-b border-border/40">
                  <span className="text-muted-foreground text-sm font-medium">Account ID</span>
                  <span className="font-mono text-sm">user_3f8f4d4b</span>
                </div>
                <div className="flex flex-col sm:flex-row justify-between py-2 border-b border-border/40">
                  <span className="text-muted-foreground text-sm font-medium">Member Since</span>
                  <span className="text-sm font-medium">January 15, 2026</span>
                </div>
                <div className="flex flex-col sm:flex-row justify-between py-2 border-b border-border/40">
                  <span className="text-muted-foreground text-sm font-medium">Account Status</span>
                  <span className="text-sm font-medium text-success flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4"/> Active</span>
                </div>
                
                <div className="pt-2 space-y-3">
                  <Label htmlFor="email">Email Address</Label>
                  <div className="flex gap-3">
                    <Input id="email" type="email" value={profile.email} onChange={e => setProfile({...profile, email: e.target.value})} className="max-w-md" />
                  </div>
                  <p className="text-xs text-muted-foreground">For security, changing your email requires verification.</p>
                </div>
              </CardContent>
              <CardFooter className="border-t border-border/40 bg-surface-muted/30 pt-4 flex justify-end">
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving ? "Updating..." : "Update Account"}
                </Button>
              </CardFooter>
            </Card>
          </div>
        );

      case "appearance":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Card className="bg-surface shadow-sm">
              <CardHeader>
                <CardTitle>Theme Preferences</CardTitle>
                <CardDescription>Customize how Knowra looks on your device.</CardDescription>
              </CardHeader>
              <CardContent>
                {mounted && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <button 
                      onClick={() => setTheme("light")}
                      className={`flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all ${theme === "light" ? "border-primary bg-primary/5" : "border-border/40 bg-surface hover:border-primary/40"}`}
                    >
                      <div className="p-3 bg-background rounded-full shadow-sm border border-border/40"><Sun className="w-6 h-6 text-foreground" /></div>
                      <span className="font-medium text-sm">Light</span>
                    </button>
                    <button 
                      onClick={() => setTheme("dark")}
                      className={`flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all ${theme === "dark" ? "border-primary bg-primary/5" : "border-border/40 bg-surface hover:border-primary/40"}`}
                    >
                      <div className="p-3 bg-slate-900 rounded-full shadow-sm border border-slate-800"><Moon className="w-6 h-6 text-slate-100" /></div>
                      <span className="font-medium text-sm">Dark</span>
                    </button>
                    <button 
                      onClick={() => setTheme("system")}
                      className={`flex flex-col items-center gap-3 p-4 rounded-xl border-2 transition-all ${theme === "system" ? "border-primary bg-primary/5" : "border-border/40 bg-surface hover:border-primary/40"}`}
                    >
                      <div className="p-3 bg-muted rounded-full shadow-sm border border-border/40"><Monitor className="w-6 h-6 text-foreground" /></div>
                      <span className="font-medium text-sm">System</span>
                    </button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        );

      case "learning":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Card className="bg-surface shadow-sm">
              <CardHeader>
                <CardTitle>Learning Preferences</CardTitle>
                <CardDescription>Tailor the curriculum to your goals and styles.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                
                {/* Daily Goal */}
                <div className="space-y-4">
                  <div>
                    <Label className="text-base">Daily Learning Goal</Label>
                    <p className="text-sm text-muted-foreground mb-3">How much time do you want to spend learning each day?</p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {["15", "30", "45", "60"].map(mins => (
                      <button 
                        key={mins}
                        onClick={() => setLearningPrefs({...learningPrefs, dailyGoal: mins})}
                        className={`px-4 py-2 rounded-full border text-sm font-medium transition-colors ${learningPrefs.dailyGoal === mins ? "border-primary bg-primary text-primary-foreground" : "border-border/60 bg-surface hover:bg-surface-muted"}`}
                      >
                        {mins} minutes
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preferred Styles */}
                <div className="space-y-4">
                  <div>
                    <Label className="text-base">Preferred Materials</Label>
                    <p className="text-sm text-muted-foreground mb-3">Select the types of content you learn best from.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Label className="flex items-center gap-3 p-3 rounded-lg border border-border/40 bg-surface cursor-pointer hover:bg-surface-muted">
                      <Checkbox 
                        checked={learningPrefs.styles.reading} 
                        onCheckedChange={c => setLearningPrefs({...learningPrefs, styles: {...learningPrefs.styles, reading: c === true}})} 
                      />
                      <span>Reading (Articles & Books)</span>
                    </Label>
                    <Label className="flex items-center gap-3 p-3 rounded-lg border border-border/40 bg-surface cursor-pointer hover:bg-surface-muted">
                      <Checkbox 
                        checked={learningPrefs.styles.videos} 
                        onCheckedChange={c => setLearningPrefs({...learningPrefs, styles: {...learningPrefs.styles, videos: c === true}})} 
                      />
                      <span>Watching Videos</span>
                    </Label>
                    <Label className="flex items-center gap-3 p-3 rounded-lg border border-border/40 bg-surface cursor-pointer hover:bg-surface-muted">
                      <Checkbox 
                        checked={learningPrefs.styles.interactive} 
                        onCheckedChange={c => setLearningPrefs({...learningPrefs, styles: {...learningPrefs.styles, interactive: c === true}})} 
                      />
                      <span>Interactive Exercises</span>
                    </Label>
                    <Label className="flex items-center gap-3 p-3 rounded-lg border border-border/40 bg-surface cursor-pointer hover:bg-surface-muted">
                      <Checkbox 
                        checked={learningPrefs.styles.flashcards} 
                        onCheckedChange={c => setLearningPrefs({...learningPrefs, styles: {...learningPrefs.styles, flashcards: c === true}})} 
                      />
                      <span>Flashcards (Spaced Repetition)</span>
                    </Label>
                  </div>
                </div>

                {/* Difficulty */}
                <div className="space-y-4">
                  <div>
                    <Label className="text-base">Preferred Difficulty</Label>
                    <p className="text-sm text-muted-foreground mb-3">Set the baseline difficulty for your recommendations.</p>
                  </div>
                  <div className="flex gap-4">
                    {["beginner", "intermediate", "advanced"].map(level => (
                      <Label key={level} className="flex items-center gap-2 cursor-pointer">
                        <input 
                          type="radio" 
                          name="difficulty"
                          value={level}
                          checked={learningPrefs.difficulty === level}
                          onChange={() => setLearningPrefs({...learningPrefs, difficulty: level})}
                          className="accent-primary w-4 h-4"
                        />
                        <span className="capitalize">{level}</span>
                      </Label>
                    ))}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-border/40 bg-surface-muted/30 pt-4 flex justify-end">
                <Button onClick={handleSave} disabled={isSaving}>Save Preferences</Button>
              </CardFooter>
            </Card>
          </div>
        );

      case "notifications":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Card className="bg-surface shadow-sm">
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>Choose what updates you want to receive.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-surface-muted/50 transition-colors">
                  <Checkbox 
                    id="n-study" 
                    checked={notifications.studyReminders} 
                    onCheckedChange={c => setNotifications({...notifications, studyReminders: c === true})} 
                  />
                  <div className="space-y-1 leading-none">
                    <Label htmlFor="n-study" className="font-medium cursor-pointer">Study Reminders</Label>
                    <p className="text-sm text-muted-foreground">Receive alerts when it's time for your daily session.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-surface-muted/50 transition-colors">
                  <Checkbox 
                    id="n-review" 
                    checked={notifications.reviewReminders} 
                    onCheckedChange={c => setNotifications({...notifications, reviewReminders: c === true})} 
                  />
                  <div className="space-y-1 leading-none">
                    <Label htmlFor="n-review" className="font-medium cursor-pointer">Review Reminders</Label>
                    <p className="text-sm text-muted-foreground">Get notified when flashcards are due for spaced repetition.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-surface-muted/50 transition-colors">
                  <Checkbox 
                    id="n-progress" 
                    checked={notifications.progressUpdates} 
                    onCheckedChange={c => setNotifications({...notifications, progressUpdates: c === true})} 
                  />
                  <div className="space-y-1 leading-none">
                    <Label htmlFor="n-progress" className="font-medium cursor-pointer">Weekly Progress Updates</Label>
                    <p className="text-sm text-muted-foreground">A summary of your learning activity sent every Sunday.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-surface-muted/50 transition-colors">
                  <Checkbox 
                    id="n-achieve" 
                    checked={notifications.achievements} 
                    onCheckedChange={c => setNotifications({...notifications, achievements: c === true})} 
                  />
                  <div className="space-y-1 leading-none">
                    <Label htmlFor="n-achieve" className="font-medium cursor-pointer">Achievements</Label>
                    <p className="text-sm text-muted-foreground">Celebrate milestones, level ups, and streaks.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-surface-muted/50 transition-colors">
                  <Checkbox 
                    id="n-announce" 
                    checked={notifications.announcements} 
                    onCheckedChange={c => setNotifications({...notifications, announcements: c === true})} 
                  />
                  <div className="space-y-1 leading-none">
                    <Label htmlFor="n-announce" className="font-medium cursor-pointer">Product Announcements</Label>
                    <p className="text-sm text-muted-foreground">News about major features and curriculum updates.</p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-border/40 bg-surface-muted/30 pt-4 flex justify-end">
                <Button onClick={handleSave} disabled={isSaving}>Save Preferences</Button>
              </CardFooter>
            </Card>
          </div>
        );

      case "security":
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Change Password */}
            <Card className="bg-surface shadow-sm">
              <CardHeader>
                <CardTitle>Change Password</CardTitle>
                <CardDescription>Update your password to keep your account secure.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 max-w-md">
                  <Label htmlFor="current-pw">Current Password</Label>
                  <Input id="current-pw" type="password" />
                </div>
                <div className="space-y-2 max-w-md">
                  <Label htmlFor="new-pw">New Password</Label>
                  <Input id="new-pw" type="password" />
                </div>
                <div className="space-y-2 max-w-md">
                  <Label htmlFor="confirm-pw">Confirm New Password</Label>
                  <Input id="confirm-pw" type="password" />
                </div>
              </CardContent>
              <CardFooter className="border-t border-border/40 bg-surface-muted/30 pt-4">
                <Button onClick={handleSave} disabled={isSaving}>Update Password</Button>
              </CardFooter>
            </Card>

            {/* Active Sessions */}
            <Card className="bg-surface shadow-sm">
              <CardHeader>
                <CardTitle>Active Sessions</CardTitle>
                <CardDescription>Manage devices currently logged into your account.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start justify-between p-4 border border-border/40 rounded-xl bg-primary/5">
                    <div className="flex items-center gap-4">
                      <Monitor className="w-8 h-8 text-primary" />
                      <div>
                        <p className="font-medium text-sm">Windows • Chrome</p>
                        <p className="text-xs text-muted-foreground">New York, US • Active Now</p>
                      </div>
                    </div>
                    <Badge variant="default" className="text-[10px] uppercase">Current</Badge>
                  </div>
                  
                  <div className="flex items-start justify-between p-4 border border-border/40 rounded-xl">
                    <div className="flex items-center gap-4">
                      <Monitor className="w-8 h-8 text-muted-foreground" />
                      <div>
                        <p className="font-medium text-sm">iOS • Safari</p>
                        <p className="text-xs text-muted-foreground">New York, US • Last active 2 hours ago</p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive">Revoke</Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Account Deletion */}
            <Card className="border-destructive/30 bg-destructive/5 shadow-sm">
              <CardHeader>
                <CardTitle className="text-destructive">Danger Zone</CardTitle>
                <CardDescription>Irreversible actions related to your account.</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm mb-4">
                  Once you delete your account, there is no going back. Please be certain. All your progress, reviews, and settings will be permanently erased.
                </p>
                <Dialog>
                  <DialogTrigger render={<Button variant="destructive" className="gap-2" />}>
                    <Trash2 className="w-4 h-4" /> Delete Account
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
                    <div className="py-4">
                      <Label htmlFor="confirm-delete" className="mb-2 block text-sm">Please type <strong>DELETE</strong> to confirm.</Label>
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
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="pb-12 max-w-6xl mx-auto space-y-8">
      
      {/* Page Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-border/40">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Link href="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Link>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your account preferences and learning settings.</p>
        </div>
        
        <div className="flex items-center gap-4 bg-surface p-3 rounded-xl border border-border/40">
          <Avatar className="w-10 h-10 border border-border">
            <AvatarFallback className="bg-primary/10 text-primary">JD</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium text-sm leading-none">{profile.name}</p>
            <p className="text-xs text-muted-foreground mt-1">@{profile.username}</p>
          </div>
        </div>
      </header>

      <div className="flex flex-col md:flex-row gap-8 lg:gap-12 items-start">
        
        {/* Settings Navigation */}
        <aside className="w-full md:w-56 lg:w-64 shrink-0">
          {/* Mobile dropdown/select approach (hidden on md+) */}
          <div className="md:hidden mb-6">
            <Label className="sr-only" htmlFor="mobile-nav">Settings Section</Label>
            <select 
              id="mobile-nav"
              value={activeSection}
              onChange={(e) => setActiveSection(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-input bg-surface text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              {SETTINGS_SECTIONS.map(sec => (
                <option key={sec.id} value={sec.id}>{sec.label}</option>
              ))}
            </select>
          </div>

          {/* Desktop sidebar nav */}
          <nav className="hidden md:flex flex-col gap-1">
            {SETTINGS_SECTIONS.map((section) => {
              const isActive = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium text-left ${
                    isActive 
                      ? "bg-primary/10 text-primary" 
                      : "text-muted-foreground hover:bg-surface hover:text-foreground"
                  }`}
                >
                  <section.icon className="h-4 w-4 shrink-0" />
                  {section.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 w-full min-w-0">
          {renderSection()}
        </main>
        
      </div>
    </div>
  );
}
