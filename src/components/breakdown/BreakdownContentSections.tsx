import { BreakdownQuiz, ClientQuizQuestion } from "./BreakdownQuiz";
import { CheckCircle2, ChevronRight, Copy, Terminal, ListChecks, BookOpen, Key, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export interface BreakdownContentData {
  lessonId: string;
  subjectId: string;
  subjectName: string;
  topicTitle: string;
  readingTime: string;
  overview: string;
  summary: string;
  keyConcepts: Array<{ title: string; explanation: string }>;
  steps?: Array<{ title: string; description: string }>;
  example?: {
    description: string;
    codeSnippet?: string;
    language?: string;
  };
  importantTerms: Array<{ term: string; definition: string }>;
  quiz: ClientQuizQuestion[];
}

interface BreakdownContentSectionsProps {
  content: BreakdownContentData;
  onCopyCode: (code: string) => void;
  onComplete: () => void;
  isCompleted: boolean;
}

export function BreakdownContentSections({
  content,
  onCopyCode,
  onComplete,
  isCompleted,
}: BreakdownContentSectionsProps) {
  return (
    <div className="space-y-12 pb-16">
      {/* 1. Overview */}
      <section id="overview" className="scroll-mt-24">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-5 h-5 text-primary" />
          <h2 className="text-2xl font-bold tracking-tight">Overview</h2>
        </div>
        <p className="text-lg text-foreground/80 leading-relaxed bg-surface/50 p-6 rounded-2xl border border-border/40 shadow-sm">
          {content.overview}
        </p>
      </section>

      {/* 2. Key Concepts */}
      {content.keyConcepts && content.keyConcepts.length > 0 && (
        <section id="key-concepts" className="scroll-mt-24">
          <div className="flex items-center gap-2 mb-6">
            <AlertCircle className="w-5 h-5 text-warning" />
            <h2 className="text-2xl font-bold tracking-tight">Key Concepts</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {content.keyConcepts.map((concept, idx) => (
              <div
                key={idx}
                className="bg-surface border border-border/40 p-5 rounded-xl hover:border-primary/40 transition-colors"
              >
                <h3 className="font-semibold text-lg mb-2">{concept.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {concept.explanation}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. Step-by-Step */}
      {content.steps && content.steps.length > 0 && (
        <section id="steps" className="scroll-mt-24">
          <div className="flex items-center gap-2 mb-6">
            <ListChecks className="w-5 h-5 text-info" />
            <h2 className="text-2xl font-bold tracking-tight">Step-by-Step Breakdown</h2>
          </div>
          <div className="space-y-4">
            {content.steps.map((step, idx) => (
              <div
                key={idx}
                className="flex items-start gap-4 p-4 rounded-xl border border-border/40 bg-surface/30"
              >
                <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold shrink-0 mt-0.5">
                  {idx + 1}
                </div>
                <div>
                  <h3 className="font-semibold text-base mb-1">{step.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Practical Example (if authored) */}
      {content.example && (
        <section id="example" className="scroll-mt-24">
          <div className="flex items-center gap-2 mb-4">
            <Terminal className="w-5 h-5 text-success" />
            <h2 className="text-2xl font-bold tracking-tight">Practical Example</h2>
          </div>
          <div className="rounded-xl border border-border/40 overflow-hidden bg-surface">
            <div className="p-4 bg-surface-muted/50 border-b border-border/40 text-sm text-foreground/80">
              {content.example.description}
            </div>
            {content.example.codeSnippet && (
              <div className="relative group">
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onCopyCode(content.example!.codeSnippet!)}
                    className="h-8 gap-2 bg-background/80 backdrop-blur-sm"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy
                  </Button>
                </div>
                <pre className="p-4 bg-slate-950 text-slate-50 overflow-x-auto text-sm font-mono leading-relaxed">
                  <code>{content.example.codeSnippet}</code>
                </pre>
                {content.example.language && (
                  <div className="absolute bottom-3 right-3">
                    <Badge variant="outline" className="bg-slate-900 border-slate-700 text-slate-400">
                      {content.example.language}
                    </Badge>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 5. Important Terms */}
      {content.importantTerms && content.importantTerms.length > 0 && (
        <section id="terms" className="scroll-mt-24">
          <div className="flex items-center gap-2 mb-6">
            <Key className="w-5 h-5 text-primary/70" />
            <h2 className="text-2xl font-bold tracking-tight">Important Terms</h2>
          </div>
          <div className="bg-surface border border-border/40 rounded-xl divide-y divide-border/40">
            {content.importantTerms.map((term, idx) => (
              <div
                key={idx}
                className="p-4 flex flex-col md:flex-row md:items-start gap-2 md:gap-6 hover:bg-surface-muted/30 transition-colors"
              >
                <div className="md:w-1/4 font-semibold text-primary">{term.term}</div>
                <div className="md:w-3/4 text-muted-foreground text-sm">{term.definition}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. Summary */}
      <section id="summary" className="scroll-mt-24">
        <h2 className="text-2xl font-bold tracking-tight mb-4">Summary</h2>
        <div className="p-6 bg-primary/5 border-l-4 border-primary rounded-r-xl">
          <p className="text-foreground/90 leading-relaxed font-medium">{content.summary}</p>
        </div>
      </section>

      {/* 7. Knowledge Check / Interactive Quiz */}
      <section id="quiz" className="scroll-mt-24">
        <h2 className="text-2xl font-bold tracking-tight mb-6">Knowledge Check</h2>
        <BreakdownQuiz lessonId={content.lessonId} questions={content.quiz} />
      </section>

      {/* Completion */}
      <div className="pt-8 border-t border-border/40 flex justify-center">
        <Button
          size="lg"
          onClick={onComplete}
          disabled={isCompleted}
          className={`gap-2 min-w-[200px] transition-all ${
            isCompleted ? "bg-success text-success-foreground" : ""
          }`}
        >
          {isCompleted ? (
            <>
              <CheckCircle2 className="w-5 h-5" /> Topic Completed
            </>
          ) : (
            <>
              Mark as Completed <ChevronRight className="w-4 h-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
