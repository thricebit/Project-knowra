"use client";

import { useState, useRef, KeyboardEvent } from "react";
import { Send, Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MentorComposerProps {
  onSend: (message: string) => void;
  isTyping: boolean;
}

export function MentorComposer({ onSend, isTyping }: MentorComposerProps) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    if (input.trim() && !isTyping) {
      onSend(input.trim());
      setInput("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  };

  return (
    <div className="p-4 bg-background/80 backdrop-blur-md border-t border-border/40 shrink-0">
      <div className="max-w-3xl mx-auto relative flex items-end gap-2 bg-surface border border-border/40 rounded-2xl p-2 shadow-sm focus-within:ring-1 focus-within:ring-primary/50 transition-shadow">
        
        <Button variant="ghost" size="icon" className="shrink-0 mb-0.5 text-muted-foreground hover:text-foreground" disabled>
          <Paperclip className="w-5 h-5" />
        </Button>

        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything..."
          className="flex-1 max-h-[200px] min-h-[40px] resize-none bg-transparent outline-none py-2.5 text-[15px] placeholder:text-muted-foreground"
          rows={1}
          disabled={isTyping}
        />

        <Button 
          onClick={handleSend}
          disabled={!input.trim() || isTyping}
          className="shrink-0 mb-0.5 rounded-xl bg-primary text-primary-foreground h-10 w-10 p-0"
        >
          <Send className="w-4 h-4" />
        </Button>

        <div className="absolute -bottom-6 left-0 right-0 text-center pointer-events-none">
          <span className="text-[10px] text-muted-foreground">
            Press <kbd className="font-mono bg-muted px-1 rounded">Enter</kbd> to send, <kbd className="font-mono bg-muted px-1 rounded">Shift + Enter</kbd> for new line. AI can make mistakes.
          </span>
        </div>
      </div>
    </div>
  );
}
