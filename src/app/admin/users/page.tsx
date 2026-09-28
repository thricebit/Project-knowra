"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Users, UserPlus, Search, Filter, MoreVertical, 
  Edit, Trash2, Ban, ShieldCheck, Mail
} from "lucide-react";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
  DropdownMenuSeparator, DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";

const MOCK_USERS = [
  { id: "u1", name: "Alice Smith", email: "alice@example.com", role: "Student", status: "Active", date: "2026-01-15" },
  { id: "u2", name: "Bob Jones", email: "bob@example.com", role: "Student", status: "Inactive", date: "2026-02-10" },
  { id: "u3", name: "Carol White", email: "carol@example.com", role: "Mentor", status: "Active", date: "2026-03-05" },
  { id: "u4", name: "David Black", email: "david@example.com", role: "Admin", status: "Active", date: "2025-11-20" },
  { id: "u5", name: "Eve Davis", email: "eve@example.com", role: "Student", status: "Active", date: "2026-04-12" },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState(MOCK_USERS);
  const [search, setSearch] = useState("");
  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(search.toLowerCase()) || 
    user.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = () => {
    if (userToDelete) {
      setUsers(users.filter(u => u.id !== userToDelete));
      setUserToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground text-sm">Manage users, roles, and account statuses.</p>
        </div>
        <Button className="gap-2 shrink-0">
          <UserPlus className="w-4 h-4" /> Add User
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-surface shadow-sm"><CardContent className="p-4 flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Total Users</p><p className="text-2xl font-bold">{users.length}</p></div><Users className="w-5 h-5 text-muted-foreground" /></CardContent></Card>
        <Card className="bg-surface shadow-sm"><CardContent className="p-4 flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Active</p><p className="text-2xl font-bold">{users.filter(u => u.status === 'Active').length}</p></div><ShieldCheck className="w-5 h-5 text-success" /></CardContent></Card>
        <Card className="bg-surface shadow-sm"><CardContent className="p-4 flex items-center justify-between"><div><p className="text-sm text-muted-foreground">Inactive</p><p className="text-2xl font-bold">{users.filter(u => u.status === 'Inactive').length}</p></div><Ban className="w-5 h-5 text-warning" /></CardContent></Card>
        <Card className="bg-surface shadow-sm"><CardContent className="p-4 flex items-center justify-between"><div><p className="text-sm text-muted-foreground">New (30d)</p><p className="text-2xl font-bold">1</p></div><UserPlus className="w-5 h-5 text-info" /></CardContent></Card>
      </div>

      <Card className="bg-surface shadow-sm">
        <CardHeader className="pb-3 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-border/40">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder="Search users..." 
              className="pl-9 h-9" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline" size="sm" className="gap-2 w-full md:w-auto">
            <Filter className="w-4 h-4" /> Filter
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-surface-muted/30 border-b border-border/40">
                <tr>
                  <th className="px-4 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Registered</th>
                  <th className="px-4 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/40">
                {filteredUsers.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No users found.</td></tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-surface-muted/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
                            {user.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium">{user.name}</p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1"><Mail className="w-3 h-3"/> {user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={
                          user.role === 'Admin' ? 'border-primary text-primary' : 
                          user.role === 'Mentor' ? 'border-info text-info' : ''
                        }>{user.role}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${user.status === 'Active' ? 'text-success' : 'text-muted-foreground'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'Active' ? 'bg-success' : 'bg-muted-foreground'}`}></span>
                          {user.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{new Date(user.date).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="h-8 w-8" />}>
                            <MoreVertical className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem><Edit className="w-4 h-4 mr-2" /> Edit</DropdownMenuItem>
                            <DropdownMenuItem><Ban className="w-4 h-4 mr-2" /> Suspend</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                              onSelect={() => setUserToDelete(user.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this user? This action cannot be undone and will remove all their data.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
            <Button variant="destructive" onClick={handleDelete}>Delete User</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  );
}
