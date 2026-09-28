"use client";

import { Bell } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function NotificationMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={`${buttonVariants({ variant: "ghost", size: "icon" })} relative`}>
        <Bell className="h-5 w-5 text-muted-foreground" />
        <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-primary" />
        <span className="sr-only">Toggle notifications</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <div className="flex flex-col gap-1 p-2">
          <div className="flex items-start gap-3 rounded-md p-2 hover:bg-surface-muted transition-colors cursor-default">
            <div className="h-2 w-2 mt-2 rounded-full bg-primary shrink-0" />
            <div className="space-y-1">
              <p className="text-sm font-medium leading-none">Review Due</p>
              <p className="text-xs text-muted-foreground">You have 14 items due for spaced repetition.</p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-md p-2 hover:bg-surface-muted transition-colors cursor-default">
            <div className="h-2 w-2 mt-2 rounded-full bg-transparent shrink-0" />
            <div className="space-y-1">
              <p className="text-sm font-medium leading-none">Module Completed</p>
              <p className="text-xs text-muted-foreground">You mastered Distributed Systems.</p>
            </div>
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
