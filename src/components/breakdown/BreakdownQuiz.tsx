"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Loader2,
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Award,
} from "lucide-react";
import { submitQuizAction, QuestionResult } from "@/actions/learning";

export interface ClientQuizQuestion {
  id: string;
  question: string;
  options: string[];
  order: number;
}

interface BreakdownQuizProps {
  lessonId: string;
  questions: ClientQuizQuestion[];
  onQuizCompleted?: (score: number, total: number) => void;
}

export function BreakdownQuiz({ lessonId, questions, onQuizCompleted }: BreakdownQuizProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  // Map of questionId -> selectedOptionIndex
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Results state populated exclusively after server-side validation
  const [submissionResults, setSubmissionResults] = useState<{
    score: number;
    totalQuestions: number;
    percentage: number;
    passed: boolean;
    results: QuestionResult[];
  } | null>(null);

  if (!questions || questions.length === 0) {
    return (
      <Card className="bg-surface shadow-sm border-border/40 text-center py-6">
        <CardContent>
          <p className="text-muted-foreground text-sm">
            No quiz questions authored for this lesson yet.
          </p>
        </CardContent>
      </Card>
    );
  }

  const currentQuestion = questions[currentIdx];
  const currentSelectedOption = selectedAnswers[currentQuestion.id] ?? null;
  const answeredCount = Object.keys(selectedAnswers).length;
  const allAnswered = questions.every((q) => typeof selectedAnswers[q.id] === "number");

  const handleSelectOption = (optionIndex: number) => {
    if (submissionResults) return; // Cannot edit after submission
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx((i) => i - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    const answersPayload = questions.map((q) => ({
      questionId: q.id,
      selectedOptionIndex: selectedAnswers[q.id] ?? -1,
    }));

    try {
      const res = await submitQuizAction({
        lessonId,
        answers: answersPayload,
      });

      if (!res.success || !res.data) {
        setSubmitError(res.error || "Failed to submit quiz. Please try again.");
        setIsSubmitting(false);
        return;
      }

      setSubmissionResults(res.data);
      if (onQuizCompleted) {
        onQuizCompleted(res.data.score, res.data.totalQuestions);
      }
    } catch {
      setSubmitError("An unexpected network or server error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRestart = () => {
    setSelectedAnswers({});
    setSubmissionResults(null);
    setCurrentIdx(0);
    setSubmitError(null);
  };

  // ============================================================================
  // Post-Submission Result & Review View
  // ============================================================================
  if (submissionResults) {
    const { score, totalQuestions, percentage, passed, results } = submissionResults;
    const resultMap = new Map(results.map((r) => [r.questionId, r]));

    return (
      <Card className="bg-surface shadow-sm border-border/40 overflow-hidden">
        <CardContent className="p-6 md:p-8 space-y-8">
          {/* Header Score Banner */}
          <div className="text-center space-y-4">
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
                passed ? "bg-success/15 text-success" : "bg-warning/15 text-warning"
              }`}
            >
              {passed ? <Award className="w-8 h-8" /> : <Sparkles className="w-8 h-8" />}
            </div>
            <div>
              <h3 className="text-2xl font-bold tracking-tight">
                {passed ? "Knowledge Check Passed!" : "Quiz Completed"}
              </h3>
              <p className="text-muted-foreground text-sm mt-1">
                You scored <strong className="text-foreground">{score}</strong> out of{" "}
                <strong className="text-foreground">{totalQuestions}</strong> ({percentage}%).
              </p>
            </div>
            <div className="flex justify-center">
              <Button onClick={handleRestart} variant="outline" size="sm" className="gap-2">
                <RotateCcw className="w-4 h-4" /> Retake Quiz
              </Button>
            </div>
          </div>

          {/* Question Review Section with Server-Verified Explanations */}
          <div className="space-y-6 pt-6 border-t border-border/40">
            <h4 className="text-base font-semibold">Answer Review & Explanations</h4>
            {questions.map((q, qIndex) => {
              const res = resultMap.get(q.id);
              const userSelected = res?.selectedOptionIndex ?? -1;
              const isCorrect = res?.isCorrect ?? false;
              const correctIndex = res?.correctOptionIndex ?? -1;

              return (
                <div
                  key={q.id}
                  className="p-5 rounded-xl border border-border/50 bg-surface-muted/30 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      Question {qIndex + 1}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                        isCorrect
                          ? "bg-success/15 text-success border border-success/30"
                          : "bg-destructive/15 text-destructive border border-destructive/30"
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" /> Incorrect
                        </>
                      )}
                    </span>
                  </div>

                  <h5 className="font-semibold text-foreground text-sm">{q.question}</h5>

                  <div className="space-y-2">
                    {q.options.map((option, optIdx) => {
                      const isOptionCorrect = optIdx === correctIndex;
                      const isUserChoice = optIdx === userSelected;

                      let optClass = "border-border/40 bg-surface text-muted-foreground";
                      if (isOptionCorrect) {
                        optClass = "border-success bg-success/10 text-success-foreground font-medium";
                      } else if (isUserChoice && !isCorrect) {
                        optClass =
                          "border-destructive bg-destructive/10 text-destructive-foreground font-medium";
                      }

                      return (
                        <div
                          key={optIdx}
                          className={`w-full text-left px-4 py-2.5 rounded-lg border text-xs flex items-center justify-between ${optClass}`}
                        >
                          <span>{option}</span>
                          {isOptionCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                          )}
                          {isUserChoice && !isCorrect && (
                            <XCircle className="w-4 h-4 text-destructive shrink-0" />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {res?.explanation && (
                    <div className="p-3.5 rounded-lg bg-surface border border-border/40 text-xs text-muted-foreground leading-relaxed">
                      <span className="font-semibold text-foreground block mb-0.5">Explanation:</span>
                      {res.explanation}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    );
  }

  // ============================================================================
  // Active Interactive Quiz View
  // ============================================================================
  return (
    <Card className="bg-surface shadow-sm border-border/40">
      <CardContent className="p-6 md:p-8">
        {/* Navigation & Progress Header */}
        <div className="mb-6 flex items-center justify-between">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Question {currentIdx + 1} of {questions.length}
          </span>
          <span className="text-xs text-muted-foreground">
            {answeredCount} of {questions.length} answered
          </span>
        </div>

        {/* Question Title */}
        <h4 className="text-lg font-semibold mb-6 text-foreground">
          {currentQuestion.question}
        </h4>

        {/* Option Selection List */}
        <div className="space-y-3 mb-6">
          {currentQuestion.options.map((option, idx) => {
            const isSelected = currentSelectedOption === idx;
            const btnClass = isSelected
              ? "border-primary bg-primary/10 text-primary font-medium"
              : "border-border/40 hover:border-primary/50 hover:bg-surface-muted text-foreground/80";

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors ${btnClass}`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-full border text-xs flex items-center justify-center shrink-0 ${
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground font-bold"
                        : "border-border/80 text-muted-foreground"
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{option}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Error Alert */}
        {submitError && (
          <div className="mb-6 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Controls Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-border/40">
          <Button
            variant="ghost"
            size="sm"
            onClick={handlePrev}
            disabled={currentIdx === 0}
            className="gap-1.5 text-xs text-muted-foreground"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </Button>

          <div className="flex items-center gap-2">
            {currentIdx < questions.length - 1 ? (
              <Button size="sm" onClick={handleNext} className="gap-1.5 text-xs">
                Next <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                size="sm"
                onClick={handleSubmitQuiz}
                disabled={isSubmitting || !allAnswered}
                className="gap-2 text-xs"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Submitting...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" /> Submit Quiz
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
