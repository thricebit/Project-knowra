"use client";

import { useState } from "react";
import { QuizQuestion } from "@/lib/mock-breakdown-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, XCircle, RotateCcw } from "lucide-react";

interface BreakdownQuizProps {
  questions: QuizQuestion[];
}

export function BreakdownQuiz({ questions }: BreakdownQuizProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const question = questions[currentIdx];
  const isComplete = currentIdx >= questions.length;

  const handleSelect = (idx: number) => {
    if (showResult) return;
    setSelectedOption(idx);
    setShowResult(true);
    
    if (idx === question.correctOptionIndex) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    setSelectedOption(null);
    setShowResult(false);
    setCurrentIdx(i => i + 1);
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setShowResult(false);
    setScore(0);
  };

  if (isComplete) {
    return (
      <Card className="bg-surface shadow-sm border-border/40 text-center py-8">
        <CardContent className="space-y-4">
          <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-success" />
          </div>
          <div>
            <h3 className="text-xl font-bold">Knowledge Check Complete!</h3>
            <p className="text-muted-foreground mt-1">You scored {score} out of {questions.length}.</p>
          </div>
          <Button onClick={handleRestart} variant="outline" className="gap-2">
            <RotateCcw className="w-4 h-4" /> Restart Quiz
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-surface shadow-sm border-border/40">
      <CardContent className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
            Question {currentIdx + 1} of {questions.length}
          </span>
          <span className="text-sm font-medium text-primary">
            Score: {score}
          </span>
        </div>
        
        <h4 className="text-lg font-semibold mb-6">{question.question}</h4>
        
        <div className="space-y-3 mb-6">
          {question.options.map((option, idx) => {
            const isSelected = selectedOption === idx;
            const isCorrect = idx === question.correctOptionIndex;
            let btnClass = "border-border/40 hover:border-primary/50 hover:bg-surface-muted";
            
            if (showResult) {
              if (isCorrect) {
                btnClass = "border-success bg-success/10 text-success-foreground";
              } else if (isSelected) {
                btnClass = "border-destructive bg-destructive/10 text-destructive-foreground";
              } else {
                btnClass = "border-border/40 opacity-50";
              }
            }

            return (
              <button
                key={idx}
                disabled={showResult}
                onClick={() => handleSelect(idx)}
                className={`w-full text-left px-4 py-3 rounded-xl border transition-colors ${btnClass}`}
              >
                <div className="flex items-center justify-between">
                  <span>{option}</span>
                  {showResult && isCorrect && <CheckCircle2 className="w-5 h-5 text-success" />}
                  {showResult && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-destructive" />}
                </div>
              </button>
            );
          })}
        </div>

        {showResult && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className={`p-4 rounded-xl mb-6 text-sm ${selectedOption === question.correctOptionIndex ? 'bg-success/10 text-success-foreground' : 'bg-surface-muted border border-border/40 text-muted-foreground'}`}>
              <p className="font-semibold mb-1">{selectedOption === question.correctOptionIndex ? 'Correct!' : 'Incorrect.'}</p>
              <p>{question.explanation}</p>
            </div>
            <Button onClick={handleNext} className="w-full">
              {currentIdx === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
