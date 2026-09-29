"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type NotificationType = {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  href: string;
};

const INITIAL_NOTIFICATIONS: NotificationType[] = [
  {
    id: "1",
    title: "Review Due",
    message: "You have 14 items due for spaced repetition.",
    isRead: false,
    href: "/review"
  },
  {
    id: "2",
    title: "Module Completed",
    message: "You mastered Distributed Systems.",
    isRead: true,
    href: "/subjects"
  },
  {
    id: "3",
    title: "Learning Streak",
    message: "You hit a 7-day streak! Keep it up.",
    isRead: false,
    href: "/profile"
  }
];

export function NotificationMenu() {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleMarkAllAsRead = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={`${buttonVariants({ variant: "ghost", size: "icon" })} relative`}>
        <Bell className="h-5 w-5 text-muted-foreground" />
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary shadow-[0_0_4px_var(--color-primary)]" />
        )}
        <span className="sr-only">Toggle notifications</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <div className="flex items-center justify-between px-2 pt-2">
          <DropdownMenuLabel className="py-0 text-sm font-semibold">Notifications</DropdownMenuLabel>
          {unreadCount > 0 && (
            <button 
              onClick={handleMarkAllAsRead}
              className="text-xs text-primary hover:text-primary/80 transition-colors font-medium flex items-center gap-1 px-2 py-1 rounded-md hover:bg-primary/10"
            >
              <Check className="w-3 h-3" /> Mark all read
            </button>
          )}
        </div>
        <DropdownMenuSeparator className="mt-2" />
        <div className="flex flex-col gap-1 p-2 max-h-[300px] overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">
              No notifications yet.
            </div>
          ) : (
            notifications.map(notification => (
              <DropdownMenuItem
                key={notification.id}
                className={`p-0 focus:bg-transparent ${!notification.isRead ? "bg-primary/5" : ""}`}
                render={<Link href={notification.href} onClick={() => handleMarkAsRead(notification.id)} />}
              >
                <div className={`flex items-start gap-3 rounded-md p-2 w-full hover:bg-surface-muted transition-colors cursor-pointer ${!notification.isRead ? "opacity-100" : "opacity-80"}`}>
                  <div className={`h-2 w-2 mt-2 rounded-full shrink-0 ${!notification.isRead ? "bg-primary shadow-[0_0_4px_var(--color-primary)]" : "bg-transparent"}`} />
                  <div className="space-y-1">
                    <p className={`text-sm leading-none ${!notification.isRead ? "font-semibold text-foreground" : "font-medium text-foreground/80"}`}>
                      {notification.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{notification.message}</p>
                  </div>
                </div>
              </DropdownMenuItem>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
