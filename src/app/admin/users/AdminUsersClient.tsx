"use client";

import { useState, useTransition } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Users, UserPlus, Search, Filter, MoreVertical, 
  Trash2, ShieldCheck, Mail, Shield, ShieldAlert,
  Loader2, Calendar, Zap, Flame, Target, Info,
  CheckCircle2, AlertTriangle, Eye, UserCog, UserCheck, X
} from "lucide-react";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuSeparator, DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, 
  DialogHeader, DialogTitle, DialogClose 
} from "@/components/ui/dialog";
import { getInitials } from "@/lib/utils";
import { updateUserRoleAction } from "@/actions/admin";
import type { AdminUserListItem, AdminUserMetrics } from "@/types/admin";

interface AdminUsersClientProps {
  users: AdminUserListItem[];
  metrics: AdminUserMetrics;
  currentAdminId: string;
}

export function AdminUsersClient({
  users: initialUsers,
  metrics,
  currentAdminId,
}: AdminUsersClientProps) {
  const [users, setUsers] = useState<AdminUserListItem[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "ADMIN" | "USER">("ALL");

  // Inspection & role management state
  const [selectedUser, setSelectedUser] = useState<AdminUserListItem | null>(null);
  const [roleModalUser, setRoleModalUser] = useState<AdminUserListItem | null>(null);
  const [newSelectedRole, setNewSelectedRole] = useState<"USER" | "ADMIN">("USER");
  const [roleActionError, setRoleActionError] = useState<string | null>(null);
  const [roleActionSuccess, setRoleActionSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Deletion modal state (explains why deletion is disabled)
  const [deletionInfoUser, setDeletionInfoUser] = useState<AdminUserListItem | null>(null);

  // Filter users based on search query and selected role filter
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.displayName.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.username.toLowerCase().includes(search.toLowerCase());

    const matchesRole =
      roleFilter === "ALL" ? true : user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const handleOpenRoleModal = (user: AdminUserListItem) => {
    setRoleModalUser(user);
    setNewSelectedRole(user.role);
    setRoleActionError(null);
    setRoleActionSuccess(null);
  };

  const handleUpdateRole = () => {
    if (!roleModalUser) return;

    setRoleActionError(null);
    setRoleActionSuccess(null);

    startTransition(async () => {
      const result = await updateUserRoleAction({
        targetUserId: roleModalUser.id,
        newRole: newSelectedRole,
      });

      if (!result.success) {
        setRoleActionError(result.error || "Failed to update user role.");
        return;
      }

      setRoleActionSuccess(result.message || "Role updated successfully.");
      // Optimistically update local list
      setUsers((prev) =>
        prev.map((u) =>
          u.id === roleModalUser.id ? { ...u, role: newSelectedRole } : u
        )
      );

      // Auto close dialog after brief success indicator
      setTimeout(() => {
        setRoleModalUser(null);
        setRoleActionSuccess(null);
      }, 1200);
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Directory</h1>
          <p className="text-muted-foreground text-sm">
            Manage registered accounts, inspect learning profiles, and assign administrative roles.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="px-3 py-1 text-xs">
            {metrics.totalUsers} Registered Accounts
          </Badge>
        </div>
      </div>

      {/* Real Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-surface shadow-sm border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Total Users
              </p>
              <p className="text-2xl font-bold mt-1">{metrics.totalUsers}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-surface shadow-sm border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Administrators
              </p>
              <p className="text-2xl font-bold mt-1 text-primary">{metrics.adminUsers}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-surface shadow-sm border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Learners (Users)
              </p>
              <p className="text-2xl font-bold mt-1 text-success">{metrics.regularUsers}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-success/10 text-success flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-surface shadow-sm border-border/60">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                New (30 Days)
              </p>
              <p className="text-2xl font-bold mt-1 text-info">{metrics.newUsersLast30Days}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-info/10 text-info flex items-center justify-center shrink-0">
              <UserPlus className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card className="bg-surface shadow-sm border-border/60">
        <CardHeader className="pb-3 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-border/40">
          {/* Search Box */}
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder="Search by name, username, or email..." 
              className="pl-9 h-9 bg-background/50 border-border/50 text-sm" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button 
                onClick={() => setSearch("")} 
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Role Filter Tabs */}
          <div className="flex items-center gap-1.5 w-full md:w-auto">
            <span className="text-xs font-medium text-muted-foreground mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Filter:
            </span>
            <Button
              variant={roleFilter === "ALL" ? "default" : "outline"}
              size="sm"
              className="h-8 text-xs"
              onClick={() => setRoleFilter("ALL")}
            >
              All ({users.length})
            </Button>
            <Button
              variant={roleFilter === "ADMIN" ? "default" : "outline"}
              size="sm"
              className="h-8 text-xs"
              onClick={() => setRoleFilter("ADMIN")}
            >
              Admin ({metrics.adminUsers})
            </Button>
            <Button
              variant={roleFilter === "USER" ? "default" : "outline"}
              size="sm"
              className="h-8 text-xs"
              onClick={() => setRoleFilter("USER")}
            >
              Learner ({metrics.regularUsers})
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-surface-muted/30 border-b border-border/40">
                <tr>
                  <th className="px-4 py-3 font-medium">User Profile</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Learning Stats</th>
                  <th className="px-4 py-3 font-medium">Registered</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Users className="w-8 h-8 opacity-40 mb-1" />
                        <p className="font-medium text-foreground">No users match your search criteria</p>
                        <p className="text-xs">Try adjusting your keyword or role filter.</p>
                        {(search || roleFilter !== "ALL") && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="mt-2 text-xs"
                            onClick={() => { setSearch(""); setRoleFilter("ALL"); }}
                          >
                            Reset filters
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => {
                    const initials = getInitials(user.displayName);
                    const formattedDate = new Date(user.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    });
                    const isSelf = user.id === currentAdminId;

                    return (
                      <tr key={user.id} className="hover:bg-surface-muted/20 transition-colors">
                        {/* User Identity Column */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-9 w-9 border border-border/50">
                              {user.avatarUrl && (
                                <AvatarImage src={user.avatarUrl} alt={user.displayName} />
                              )}
                              <AvatarFallback className="bg-primary/10 text-primary font-semibold text-xs">
                                {initials}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="font-medium text-foreground">{user.displayName}</p>
                                {isSelf && (
                                  <Badge variant="outline" className="text-[10px] py-0 px-1.5 border-primary/40 text-primary">
                                    You
                                  </Badge>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                <span className="font-mono text-[11px]">@{user.username}</span>
                                <span>•</span>
                                <Mail className="w-3 h-3 shrink-0" />
                                <span>{user.email}</span>
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Role Column */}
                        <td className="px-4 py-3">
                          <Badge 
                            variant="outline" 
                            className={
                              user.role === "ADMIN" 
                                ? "border-primary/50 text-primary bg-primary/5 font-semibold" 
                                : "border-border text-muted-foreground"
                            }
                          >
                            {user.role === "ADMIN" ? (
                              <span className="flex items-center gap-1">
                                <Shield className="w-3 h-3 text-primary" /> ADMIN
                              </span>
                            ) : (
                              <span>USER</span>
                            )}
                          </Badge>
                        </td>

                        {/* Learning Stats Column */}
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3 text-xs">
                            <span className="font-medium bg-surface-muted px-2 py-0.5 rounded border border-border/40">
                              Lvl {user.stats?.level ?? 1}
                            </span>
                            <span className="text-muted-foreground">
                              {user.stats?.xp ?? 0} XP
                            </span>
                          </div>
                        </td>

                        {/* Registration Date Column */}
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {formattedDate}
                        </td>

                        {/* Actions Column */}
                        <td className="px-4 py-3 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="h-8 w-8" />}>
                              <MoreVertical className="h-4 w-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <DropdownMenuItem onClick={() => setSelectedUser(user)}>
                                <Eye className="w-4 h-4 mr-2 text-primary" /> View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleOpenRoleModal(user)}>
                                <UserCog className="w-4 h-4 mr-2 text-info" /> Change Role
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                                onClick={() => setDeletionInfoUser(user)}
                              >
                                <Trash2 className="w-4 h-4 mr-2" /> Delete Account
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* 1. User Details Modal */}
      <Dialog open={!!selectedUser} onOpenChange={(open) => !open && setSelectedUser(null)}>
        <DialogContent className="sm:max-w-[540px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Users className="w-5 h-5 text-primary" /> User Profile & Records
            </DialogTitle>
            <DialogDescription>
              Verified database records for this registered account.
            </DialogDescription>
          </DialogHeader>

          {selectedUser && (
            <div className="space-y-5 py-2">
              {/* Header Pill */}
              <div className="flex items-center gap-4 p-4 rounded-xl border border-border/50 bg-surface-muted/30">
                <Avatar className="h-14 w-14 border-2 border-border/60">
                  {selectedUser.avatarUrl && (
                    <AvatarImage src={selectedUser.avatarUrl} alt={selectedUser.displayName} />
                  )}
                  <AvatarFallback className="bg-primary/10 text-primary font-bold text-lg">
                    {getInitials(selectedUser.displayName)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold truncate">{selectedUser.displayName}</h3>
                    <Badge variant={selectedUser.role === "ADMIN" ? "default" : "secondary"}>
                      {selectedUser.role}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground font-mono">@{selectedUser.username}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <Mail className="w-3.5 h-3.5" /> {selectedUser.email}
                  </p>
                </div>
              </div>

              {/* Bio Section */}
              <div className="p-3 rounded-lg border border-border/40 bg-background/50 text-xs">
                <span className="font-semibold text-muted-foreground block mb-1 uppercase tracking-wider text-[10px]">
                  Bio
                </span>
                <p className="leading-relaxed">
                  {selectedUser.bio || "No biography provided by user."}
                </p>
              </div>

              {/* Database & Learning Details Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg border border-border/40 bg-surface">
                  <span className="text-muted-foreground block text-[11px] mb-1 font-medium">User ID (UUID)</span>
                  <span className="font-mono text-[11px] break-all select-all">{selectedUser.id}</span>
                </div>
                <div className="p-3 rounded-lg border border-border/40 bg-surface">
                  <span className="text-muted-foreground block text-[11px] mb-1 font-medium">Registered Date</span>
                  <span className="font-medium flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-primary" />
                    {new Date(selectedUser.createdAt).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>

              {/* Learning Stats (UserStats Table Record) */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Learning Stats Record
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl border border-border/40 bg-surface text-center">
                    <Zap className="w-4 h-4 text-primary mx-auto mb-1" />
                    <span className="text-lg font-bold block">{selectedUser.stats?.xp ?? 0}</span>
                    <span className="text-[10px] text-muted-foreground uppercase font-medium">Total XP</span>
                  </div>
                  <div className="p-3 rounded-xl border border-border/40 bg-surface text-center">
                    <Flame className="w-4 h-4 text-warning mx-auto mb-1" />
                    <span className="text-lg font-bold block">{selectedUser.stats?.streak ?? 0}d</span>
                    <span className="text-[10px] text-muted-foreground uppercase font-medium">Streak</span>
                  </div>
                  <div className="p-3 rounded-xl border border-border/40 bg-surface text-center">
                    <Target className="w-4 h-4 text-info mx-auto mb-1" />
                    <span className="text-lg font-bold block">
                      {selectedUser.stats?.reviewSuccessRate ? `${Math.round(selectedUser.stats.reviewSuccessRate)}%` : "0%"}
                    </span>
                    <span className="text-[10px] text-muted-foreground uppercase font-medium">Success Rate</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <DialogClose render={<Button variant="outline" className="w-full sm:w-auto" />}>
              Close
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 2. Role Management Dialog */}
      <Dialog open={!!roleModalUser} onOpenChange={(open) => !open && !isPending && setRoleModalUser(null)}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCog className="w-5 h-5 text-primary" /> Change User Role
            </DialogTitle>
            <DialogDescription>
              Assign or revoke administrative privileges for this account.
            </DialogDescription>
          </DialogHeader>

          {roleModalUser && (
            <div className="space-y-4 py-2">
              {/* Target User Info */}
              <div className="p-3 rounded-lg border border-border/40 bg-surface-muted/30 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{roleModalUser.displayName}</p>
                  <p className="text-xs text-muted-foreground">{roleModalUser.email}</p>
                </div>
                <Badge variant={roleModalUser.role === "ADMIN" ? "default" : "secondary"}>
                  Current: {roleModalUser.role}
                </Badge>
              </div>

              {/* Self Warning */}
              {roleModalUser.id === currentAdminId && (
                <div className="p-3 rounded-lg bg-warning/10 border border-warning/30 text-xs text-warning flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    You are editing your own administrator account. You cannot remove your own ADMIN role.
                  </span>
                </div>
              )}

              {/* Role Selection */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Select New Role
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setNewSelectedRole("USER")}
                    disabled={isPending || (roleModalUser.id === currentAdminId && roleModalUser.role === "ADMIN")}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      newSelectedRole === "USER"
                        ? "border-primary bg-primary/10 text-primary shadow-sm ring-1 ring-primary/30"
                        : "border-border/50 bg-surface hover:border-primary/30 text-foreground"
                    }`}
                  >
                    <div className="font-semibold text-sm flex items-center gap-1.5 mb-1">
                      <Users className="w-4 h-4" /> USER
                    </div>
                    <p className="text-xs text-muted-foreground leading-snug">
                      Standard learner account with access to student features.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewSelectedRole("ADMIN")}
                    disabled={isPending}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      newSelectedRole === "ADMIN"
                        ? "border-primary bg-primary/10 text-primary shadow-sm ring-1 ring-primary/30"
                        : "border-border/50 bg-surface hover:border-primary/30 text-foreground"
                    }`}
                  >
                    <div className="font-semibold text-sm flex items-center gap-1.5 mb-1">
                      <Shield className="w-4 h-4" /> ADMIN
                    </div>
                    <p className="text-xs text-muted-foreground leading-snug">
                      Full administrative access to manage users, curriculum, and settings.
                    </p>
                  </button>
                </div>
              </div>

              {/* Feedback messages */}
              {roleActionError && (
                <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-xs text-destructive flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{roleActionError}</span>
                </div>
              )}

              {roleActionSuccess && (
                <div className="p-3 rounded-lg bg-success/10 border border-success/20 text-xs text-success flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{roleActionSuccess}</span>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="ghost"
              onClick={() => setRoleModalUser(null)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdateRole}
              disabled={
                isPending ||
                !roleModalUser ||
                newSelectedRole === roleModalUser.role ||
                (roleModalUser.id === currentAdminId && newSelectedRole !== "ADMIN")
              }
              className="gap-2"
            >
              {isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Role Change
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 3. Safe Deletion Disabled Dialog */}
      <Dialog open={!!deletionInfoUser} onOpenChange={(open) => !open && setDeletionInfoUser(null)}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <ShieldAlert className="w-5 h-5 text-destructive" /> Account Deletion Disabled
            </DialogTitle>
            <DialogDescription>
              Security policy regarding database user deletion.
            </DialogDescription>
          </DialogHeader>

          {deletionInfoUser && (
            <div className="space-y-4 py-2 text-xs leading-relaxed text-muted-foreground">
              <div className="p-3 rounded-lg border border-border/40 bg-surface-muted/30 text-foreground font-medium">
                Target Account: <span className="font-semibold">{deletionInfoUser.displayName}</span> ({deletionInfoUser.email})
              </div>

              <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20 text-foreground space-y-2">
                <p className="font-semibold flex items-center gap-1.5 text-destructive">
                  <Info className="w-4 h-4" /> Why is direct deletion unavailable?
                </p>
                <p>
                  Knowra authentication relies on Supabase Auth (<code>auth.users</code>) as the identity provider. 
                  Deleting rows directly from the application database via Prisma would cause orphaned credentials, 
                  broken JWT sessions, and foreign-key integrity failures.
                </p>
                <p>
                  To safely delete an account, a specialized administrative flow utilizing the authorized 
                  Supabase Auth Admin API is required. Simulated or partial deletion is strictly disabled to prevent data corruption.
                </p>
              </div>
            </div>
          )}

          <DialogFooter>
            <DialogClose render={<Button variant="outline" className="w-full sm:w-auto" />}>
              Acknowledge
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

