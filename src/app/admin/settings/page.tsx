"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Monitor, Moon, Sun, Save, CheckCircle2 } from "lucide-react";

export default function AdminSettingsPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 800);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">System Settings</h1>
          <p className="text-muted-foreground text-sm">Configure global platform preferences and appearance.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-success flex items-center gap-2 transition-opacity" style={{ opacity: saveSuccess ? 1 : 0 }}>
            <CheckCircle2 className="w-4 h-4" /> Saved
          </span>
          <Button onClick={handleSave} disabled={isSaving} className="gap-2">
            <Save className="w-4 h-4" /> {isSaving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6">
        
        {/* General Settings */}
        <Card className="bg-surface shadow-sm">
          <CardHeader>
            <CardTitle>General Information</CardTitle>
            <CardDescription>Basic details about the Knowra platform instance.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="platform-name">Platform Name</Label>
                <Input id="platform-name" defaultValue="Knowra" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-email">Support Email</Label>
                <Input id="admin-email" defaultValue="support@knowra.com" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="desc">Platform Description</Label>
              <textarea 
                id="desc"
                rows={3} 
                className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-ring"
                defaultValue="Knowra is an advanced learning platform with spaced repetition."
              />
            </div>
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card className="bg-surface shadow-sm">
          <CardHeader>
            <CardTitle>Admin Appearance</CardTitle>
            <CardDescription>Customize the look and feel of the administrative shell.</CardDescription>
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

        {/* Preferences */}
        <Card className="bg-surface shadow-sm">
          <CardHeader>
            <CardTitle>Administrative Preferences</CardTitle>
            <CardDescription>Configure notifications and dashboard behavior.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start space-x-3 p-3 rounded-lg border border-border/40 bg-surface-muted/30">
              <Checkbox id="pref-1" defaultChecked />
              <div className="space-y-1 leading-none">
                <Label htmlFor="pref-1" className="font-medium cursor-pointer">Email me weekly reports</Label>
                <p className="text-sm text-muted-foreground">Receive a summary of platform activity every Monday.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-3 rounded-lg border border-border/40 bg-surface-muted/30">
              <Checkbox id="pref-2" defaultChecked />
              <div className="space-y-1 leading-none">
                <Label htmlFor="pref-2" className="font-medium cursor-pointer">Alert on new user registrations</Label>
                <p className="text-sm text-muted-foreground">Send an immediate notification when a new user signs up.</p>
              </div>
            </div>
            <div className="flex items-start space-x-3 p-3 rounded-lg border border-border/40 bg-surface-muted/30">
              <Checkbox id="pref-3" />
              <div className="space-y-1 leading-none">
                <Label htmlFor="pref-3" className="font-medium cursor-pointer">Require approval for new reviews</Label>
                <p className="text-sm text-muted-foreground">Admins must manually approve newly submitted user reviews.</p>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
