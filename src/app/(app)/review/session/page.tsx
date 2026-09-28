"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { X, Lightbulb, CheckCircle2, RotateCcw, Frown, Meh, Smile, ArrowRight } from "lucide-react";
import { MOCK_FLASHCARDS, ReviewStatus, calculateNextReview } from "@/lib/mock-review-data";

export default function ReviewSessionPage() {
  const router = useRouter();
  
  // State for the session
  const [cards] = useState(() => MOCK_FLASHCARDS.filter(c => c.isDue));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isFinished, setIsFinished] = useState(cards.length === 0);
  
  // State for session summary stats
  const [stats, setStats] = useState({ again: 0, hard: 0, good: 0, easy: 0 });

  const currentCard = cards[currentIndex];
  const progressPercent = cards.length > 0 ? (currentIndex / cards.length) * 100 : 100;

  const handleReveal = () => {
    setIsRevealed(true);
  };

  const handleRating = (rating: ReviewStatus) => {
    // 1. Record stats
    setStats(prev => ({ ...prev, [rating]: prev[rating] + 1 }));
    
    // 2. Simulate saving the next review date (in a real app, this would be an API call)
    // const nextDate = calculateNextReview(rating);
    // console.log(`Card ${currentCard.id} rated ${rating}. Next review: ${nextDate}`);

    // 3. Move to next card or finish
    if (currentIndex < cards.length - 1) {
      setIsRevealed(false);
      setCurrentIndex(prev => prev + 1);
    } else {
      setIsFinished(true);
    }
  };

  if (isFinished) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto space-y-8 animate-in fade-in zoom-in duration-500">
        <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center text-success mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div>
          <h1 className="text-3xl font-bold mb-3">Session Complete!</h1>
          <p className="text-muted-foreground text-lg">
            Great job! You reviewed {cards.length} concepts.
          </p>
        </div>

        <div className="w-full bg-surface border border-border/60 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground text-left mb-4">Summary</h3>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2"><Frown className="w-4 h-4 text-destructive" /> <span className="text-sm font-medium">Again</span></div>
            <span className="font-bold">{stats.again}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2"><Meh className="w-4 h-4 text-warning" /> <span className="text-sm font-medium">Hard</span></div>
            <span className="font-bold">{stats.hard}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2"><Smile className="w-4 h-4 text-primary" /> <span className="text-sm font-medium">Good</span></div>
            <span className="font-bold">{stats.good}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-success" /> <span className="text-sm font-medium">Easy</span></div>
            <span className="font-bold">{stats.easy}</span>
          </div>
        </div>

        <div className="w-full flex flex-col gap-3">
          <Link href="/review" className={buttonVariants({ className: "w-full h-12 text-base" })}>
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-24">
      
      {/* A. Session Header */}
      <header className="flex items-center justify-between mb-8 sticky top-0 bg-background/80 backdrop-blur py-4 z-10 border-b border-border/40">
        <Button variant="ghost" size="icon" onClick={() => router.push("/review")} className="text-muted-foreground hover:text-foreground shrink-0">
          <X className="w-5 h-5" />
          <span className="sr-only">Exit session</span>
        </Button>
        
        <div className="flex-1 px-6 text-center">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            {currentCard.subject} • {currentCard.topic}
          </p>
          <div className="flex items-center gap-3">
            <Progress value={progressPercent} className="h-1.5 flex-1 bg-surface-muted" />
            <span className="text-xs font-medium tabular-nums w-8 text-right">{currentIndex + 1}/{cards.length}</span>
          </div>
        </div>
        
        <div className="w-9 shrink-0" /> {/* Spacer for alignment */}
      </header>

      {/* B. Flashcard Interface */}
      <div className="[perspective:1000px] relative min-h-[400px]">
        {/* We use a simple flip animation approach */}
        <div 
          className={`w-full transition-all duration-500 [transform-style:preserve-3d] ${
            isRevealed ? "[transform:rotateY(180deg)]" : ""
          }`}
        >
          {/* FRONT */}
          <div 
            className={`absolute inset-0 w-full [backface-visibility:hidden] [-webkit-backface-visibility:hidden] ${isRevealed ? "pointer-events-none opacity-0" : "opacity-100 z-10"}`}
            aria-hidden={isRevealed}
          >
            <button 
              onClick={handleReveal}
              className="w-full h-full min-h-[400px] bg-surface border border-border/60 rounded-3xl p-8 flex flex-col items-center justify-center text-center hover:border-primary/30 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary group shadow-sm cursor-pointer"
            >
              <Badge variant="outline" className="mb-8">{currentCard.topic}</Badge>
              <h2 className="text-2xl md:text-3xl font-medium leading-relaxed mb-8">
                {currentCard.question}
              </h2>
              <div className="mt-auto text-sm font-medium text-muted-foreground flex items-center gap-2 group-hover:text-primary transition-colors">
                Tap to reveal <ArrowRight className="w-4 h-4" />
              </div>
            </button>
          </div>

          {/* BACK */}
          <div 
            className={`absolute inset-0 w-full min-h-[400px] bg-surface border border-primary/20 rounded-3xl p-8 flex flex-col justify-center [backface-visibility:hidden] [-webkit-backface-visibility:hidden] [transform:rotateY(180deg)] shadow-md ${
              !isRevealed ? "pointer-events-none opacity-0" : "opacity-100 z-10"
            }`}
            aria-hidden={!isRevealed}
          >
            <div className="flex items-center gap-2 text-primary mb-6">
              <Lightbulb className="w-5 h-5" />
              <span className="text-sm font-semibold uppercase tracking-wider">Answer</span>
            </div>
            
            <p className="text-xl md:text-2xl font-medium leading-relaxed mb-6">
              {currentCard.answer}
            </p>
            
            {currentCard.explanation && (
              <div className="bg-surface-muted/50 p-4 rounded-xl border border-border/40">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {currentCard.explanation}
                </p>
              </div>
            )}
            
            {currentCard.example && (
              <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/10">
                <p className="text-xs font-semibold text-primary uppercase mb-1">Example</p>
                <code className="text-sm font-mono text-foreground break-words">
                  {currentCard.example}
                </code>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* C. Self-Assessment Controls */}
      <div className={`mt-12 transition-all duration-300 ${isRevealed ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"}`}>
        <p className="text-center text-sm font-medium text-muted-foreground mb-4">How well did you know this?</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Button 
            variant="outline" 
            className="h-14 flex flex-col gap-1 border-destructive/20 hover:bg-destructive/10 hover:border-destructive/40 hover:text-destructive"
            onClick={() => handleRating("again")}
          >
            <span className="font-semibold text-base">Again</span>
            <span className="text-[10px] text-muted-foreground font-normal">Forgot it (&lt; 1m)</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-14 flex flex-col gap-1 border-warning/20 hover:bg-warning/10 hover:border-warning/40 hover:text-warning"
            onClick={() => handleRating("hard")}
          >
            <span className="font-semibold text-base">Hard</span>
            <span className="text-[10px] text-muted-foreground font-normal">Remembered (1d)</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-14 flex flex-col gap-1 border-primary/20 hover:bg-primary/10 hover:border-primary/40 hover:text-primary"
            onClick={() => handleRating("good")}
          >
            <span className="font-semibold text-base">Good</span>
            <span className="text-[10px] text-muted-foreground font-normal">Remembered (3d)</span>
          </Button>
          <Button 
            variant="outline" 
            className="h-14 flex flex-col gap-1 border-success/20 hover:bg-success/10 hover:border-success/40 hover:text-success"
            onClick={() => handleRating("easy")}
          >
            <span className="font-semibold text-base">Easy</span>
            <span className="text-[10px] text-muted-foreground font-normal">Too simple (7d)</span>
          </Button>
        </div>
      </div>

    </div>
  );
}
