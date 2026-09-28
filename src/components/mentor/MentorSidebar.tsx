"use client";

import { useState } from "react";
import { MessageSquare, Plus, MoreVertical, Trash2, Edit2, PanelLeftClose, PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Conversation } from "@/lib/mock-mentor-data";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

interface MentorSidebarProps {
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export function MentorSidebar({ 
  conversations, activeId, onSelect, onNew, onDelete, isOpen, setIsOpen 
}: MentorSidebarProps) {
  
  if (!isOpen) {
    return (
      <div className="absolute top-4 left-4 z-10">
        <Button variant="outline" size="icon" onClick={() => setIsOpen(true)} className="bg-background shadow-sm">
          <PanelLeft className="w-5 h-5 text-muted-foreground" />
        </Button>
      </div>
    );
  }

  return (
    <div className="w-72 border-r border-border/40 bg-surface/30 h-full flex flex-col shrink-0">
      <div className="p-4 border-b border-border/40 flex items-center justify-between gap-2">
        <Button onClick={onNew} className="flex-1 justify-start gap-2 shadow-sm" variant="outline">
          <Plus className="w-4 h-4" /> New Chat
        </Button>
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)}>
          <PanelLeftClose className="w-5 h-5 text-muted-foreground" />
        </Button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-1">
        <p className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 mt-2">
          Recent
        </p>
        
        {conversations.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center p-4">No conversations yet.</p>
        ) : (
          conversations.map((conv) => (
            <div 
              key={conv.id}
              onClick={() => onSelect(conv.id)}
              className={`group flex items-center justify-between px-3 py-2.5 rounded-lg cursor-pointer transition-colors text-sm ${
                activeId === conv.id ? "bg-primary/10 text-primary font-medium" : "hover:bg-surface-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span className="truncate">{conv.title}</span>
              </div>
              
              <div className="shrink-0 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                <DropdownMenu>
                  <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="w-6 h-6" />}>
                    <MoreVertical className="w-3 h-3" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40">
                    <DropdownMenuItem render={<button className="w-full text-left" />}>
                      <Edit2 className="w-4 h-4 mr-2" /> Rename
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      render={<button className="w-full text-left" onClick={() => onDelete(conv.id)} />}
                      className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                    >
                      <Trash2 className="w-4 h-4 mr-2" /> Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
