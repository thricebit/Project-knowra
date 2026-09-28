import { LayoutDashboard, BookOpen, Library, GraduationCap, RotateCcw, User, Settings } from "lucide-react";

export const primaryNavigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Learn", href: "/learn", icon: BookOpen },
  { name: "Subjects", href: "/subjects", icon: Library },
  { name: "Review", href: "/review", icon: RotateCcw },
  { name: "Mentor", href: "/mentor", icon: GraduationCap },
];

export const secondaryNavigation = [
  { name: "Profile", href: "/profile", icon: User },
  { name: "Settings", href: "/settings", icon: Settings },
];
