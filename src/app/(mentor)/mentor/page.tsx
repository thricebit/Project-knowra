"use client";

import { useState, useEffect } from "react";
import { MentorSidebar } from "@/components/mentor/MentorSidebar";
import { MentorChatArea } from "@/components/mentor/MentorChatArea";
import { MentorComposer } from "@/components/mentor/MentorComposer";
import { Conversation, Message, MOCK_CONVERSATIONS, MOCK_RESPONSES } from "@/lib/mock-mentor-data";
import { PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MentorPage() {
  const [conversations, setConversations] = useState<Conversation[]>(MOCK_CONVERSATIONS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isTyping, setIsTyping] = useState(false);

  // Responsive sidebar
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      } else {
        setIsSidebarOpen(true);
      }
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const activeConversation = conversations.find(c => c.id === activeId) || null;
  const messages = activeConversation?.messages || [];

  const handleNewChat = () => {
    setActiveId(null);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const handleSelectChat = (id: string) => {
    setActiveId(id);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const handleDeleteChat = (id: string) => {
    setConversations(prev => prev.filter(c => c.id !== id));
    if (activeId === id) setActiveId(null);
  };

  const handleSendMessage = (content: string) => {
    let convId = activeId;
    
    // Create new conversation if none active
    if (!convId) {
      convId = `conv-${Date.now()}`;
      const newConv: Conversation = {
        id: convId,
        title: content.slice(0, 30) + (content.length > 30 ? "..." : ""),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: []
      };
      setConversations(prev => [newConv, ...prev]);
      setActiveId(convId);
    }

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: "user",
      content,
      timestamp: new Date().toISOString()
    };

    setConversations(prev => prev.map(c => {
      if (c.id === convId) {
        return {
          ...c,
          updatedAt: new Date().toISOString(),
          messages: [...c.messages, userMessage]
        };
      }
      return c;
    }));

    // Mock AI response
    setIsTyping(true);
    setTimeout(() => {
      const randomResponse = MOCK_RESPONSES[Math.floor(Math.random() * MOCK_RESPONSES.length)];
      const aiMessage: Message = {
        id: `msg-${Date.now()+1}`,
        role: "assistant",
        content: randomResponse,
        timestamp: new Date().toISOString()
      };
      
      setConversations(prev => prev.map(c => {
        if (c.id === convId) {
          return {
            ...c,
            updatedAt: new Date().toISOString(),
            messages: [...c.messages, aiMessage]
          };
        }
        return c;
      }));
      setIsTyping(false);
    }, 1500 + Math.random() * 1000);
  };

  return (
    <div className="flex-1 flex overflow-hidden relative">
      {/* Mobile overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar container */}
      <div className={`
        absolute md:static top-0 left-0 bottom-0 z-40 transition-transform duration-300
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0 md:hidden'}
      `}>
        <MentorSidebar 
          conversations={conversations}
          activeId={activeId}
          onSelect={handleSelectChat}
          onNew={handleNewChat}
          onDelete={handleDeleteChat}
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-background relative h-full">
        <div className="absolute top-4 left-4 z-10 md:hidden">
          {!isSidebarOpen && (
            <Button variant="outline" size="icon" onClick={() => setIsSidebarOpen(true)} className="bg-background shadow-sm">
              <PanelLeft className="w-5 h-5 text-muted-foreground" />
            </Button>
          )}
        </div>
        
        <MentorChatArea 
          messages={messages} 
          onPromptClick={handleSendMessage}
          isTyping={isTyping}
        />
        <MentorComposer 
          onSend={handleSendMessage}
          isTyping={isTyping}
        />
      </div>
    </div>
  );
}
