"use client";

import { useEffect, useRef } from "react";
import { Message } from "@/lib/mock-mentor-data";
import { Copy, RefreshCw, ThumbsUp, ThumbsDown, Sparkles, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MentorChatAreaProps {
  messages: Message[];
  onPromptClick: (prompt: string) => void;
  isTyping: boolean;
}

const SUGGESTED_PROMPTS = [
  "Explain a difficult concept in simple terms.",
  "Help me understand this programming problem.",
  "Compare two networking concepts.",
  "Give me a step-by-step explanation of a topic.",
  "Quiz me on what I have learned."
];

export function MentorChatArea({ messages, onPromptClick, isTyping }: MentorChatAreaProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 overflow-y-auto">
        <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
          <Sparkles className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight mb-2 text-center">How can I help you learn today?</h2>
        <p className="text-muted-foreground text-center max-w-md mb-8">
          I am your AI Mentor. Ask me questions, request explanations, or test your knowledge on any topic.
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
          {SUGGESTED_PROMPTS.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => onPromptClick(prompt)}
              className="text-left px-4 py-3 rounded-xl border border-border/40 bg-surface hover:border-primary/50 hover:bg-surface-muted transition-colors text-sm text-foreground/80"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
      <div className="max-w-3xl mx-auto space-y-8 pb-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 mt-1">
                <GraduationCap className="w-4 h-4 text-primary-foreground" />
              </div>
            )}
            
            <div className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-5 py-3.5 text-[15px] leading-relaxed shadow-sm ${
              msg.role === 'user' 
                ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                : 'bg-surface border border-border/40 rounded-tl-sm'
            }`}>
              <div className="whitespace-pre-wrap">{msg.content}</div>
              
              {msg.role === 'assistant' && (
                <div className="flex items-center gap-1 mt-3 pt-3 border-t border-border/40 text-muted-foreground">
                  <Button variant="ghost" size="icon" className="w-7 h-7 hover:text-foreground" title="Copy">
                    <Copy className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="w-7 h-7 hover:text-foreground" title="Regenerate">
                    <RefreshCw className="w-3.5 h-3.5" />
                  </Button>
                  <div className="flex-1" />
                  <Button variant="ghost" size="icon" className="w-7 h-7 hover:text-success" title="Helpful">
                    <ThumbsUp className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="w-7 h-7 hover:text-destructive" title="Not Helpful">
                    <ThumbsDown className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
            </div>

            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-surface-muted border border-border/40 flex items-center justify-center shrink-0 mt-1 font-semibold text-sm">
                ME
              </div>
            )}
          </div>
        ))}
        
        {isTyping && (
          <div className="flex gap-4 justify-start">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0 mt-1">
              <GraduationCap className="w-4 h-4 text-primary-foreground" />
            </div>
            <div className="bg-surface border border-border/40 rounded-2xl rounded-tl-sm px-5 py-4 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary/40 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
