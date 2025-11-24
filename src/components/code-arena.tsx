"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { questions } from "@/app/lib/questions";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CameraView from "./camera-view";
import EditorPanel from "./editor-panel";
import EdgeWarning from "./edge-warning";
import { Button } from "./ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { SubmissionState } from "@/app/actions";

export type QuestionSummary = {
  questionId: string;
  title: string;
  code: string;
  totalTests: number;
  passedTests: number;
  score: number;
  maxScore: number;
  aiCorrectness: boolean;
  aiReasoning: string;
};

export type AssessmentSummary = {
  questions: QuestionSummary[];
  totalScore: number;
  maxScore: number;
  totalTestCases: number;
  totalPassed: number;
};

export default function CodeArena({ onTerminated, onSubmitted }: { onTerminated: () => void, onSubmitted: (summary: AssessmentSummary) => void }) {
  const [activeTab, setActiveTab] = useState(questions[0].id);
  const [codeStates, setCodeStates] = useState<Record<string, string>>(() =>
    questions.reduce((acc, q) => ({ ...acc, [q.id]: q.starterCode }), {})
  );
  const [submittedQuestions, setSubmittedQuestions] = useState<Record<string, boolean>>({});
  const [questionResults, setQuestionResults] = useState<Record<string, { code: string; state: SubmissionState }>>({});
  const { toast } = useToast();
  
  const formRefs = useRef<Record<string, HTMLFormElement | null>>({});

  const handleCodeChange = (questionId: string, newCode: string) => {
    setCodeStates((prev) => ({ ...prev, [questionId]: newCode }));
  };

  const handleQuestionSubmit = (questionId: string) => {
    setSubmittedQuestions((prev) => ({ ...prev, [questionId]: true }));
    toast({
        title: `Question ${questions.findIndex(q => q.id === questionId) + 1} Submitted`,
        description: "Your code for this question has been locked.",
    })
  };

  const handleResultsUpdate = useCallback((questionId: string, payload: { code: string; state: SubmissionState }) => {
    setQuestionResults((prev) => ({ ...prev, [questionId]: payload }));
  }, []);

  const handleFinalSubmit = () => {
    const summaries: QuestionSummary[] = questions.map((question) => {
      const result = questionResults[question.id];
      const totalTests = result?.state.totalTests ?? question.testCases.length;
      const passedTests = result?.state.passedTests ?? 0;
      const score = result?.state.score ?? 0;
      return {
        questionId: question.id,
        title: question.title,
        code: codeStates[question.id],
        totalTests,
        passedTests,
        score,
        maxScore: question.maxScore,
        aiCorrectness: result?.state.aiResponse?.correctness ?? false,
        aiReasoning: result?.state.aiResponse?.reasoning ?? "No AI assessment captured.",
      };
    });

    const totalScore = parseFloat(
      summaries.reduce((sum, item) => sum + item.score, 0).toFixed(2)
    );
    const maxScore = questions.reduce((sum, q) => sum + q.maxScore, 0);
    const totalTestCases = summaries.reduce((sum, item) => sum + item.totalTests, 0);
    const totalPassed = summaries.reduce((sum, item) => sum + item.passedTests, 0);

    onSubmitted({
      questions: summaries,
      totalScore,
      maxScore,
      totalTestCases,
      totalPassed,
    });
  };

  const currentQuestionIndex = questions.findIndex((q) => q.id === activeTab);

  const goToNextQuestion = useCallback(() => {
    if (currentQuestionIndex < questions.length - 1) {
      setActiveTab(questions[currentQuestionIndex + 1].id);
    }
  }, [currentQuestionIndex]);

  const goToPreviousQuestion = useCallback(() => {
    if (currentQuestionIndex > 0) {
      setActiveTab(questions[currentQuestionIndex - 1].id);
    }
  }, [currentQuestionIndex]);
  
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Shortcuts for navigation
    if (e.altKey) {
        if (e.key === 'ArrowRight') {
            e.preventDefault();
            goToNextQuestion();
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goToPreviousQuestion();
        }
    }
    
    // Shortcuts for form actions
    if (e.ctrlKey || e.metaKey) {
        const form = formRefs.current[activeTab];
        if (form) {
            if (e.key === 'Enter') {
                e.preventDefault();
                const runButton = form.querySelector('button[type="submit"]') as HTMLButtonElement | null;
                runButton?.click();
            } else if (e.shiftKey && e.key === 'Enter') {
                e.preventDefault();
                const lockButton = form.querySelector('button[data-lock-btn]') as HTMLButtonElement | null;
                lockButton?.click();
            }
        }
    }
    
  }, [activeTab, goToNextQuestion, goToPreviousQuestion]);
  
  useEffect(() => {
    const preventDefault = (e: Event) => {
      e.preventDefault();
      toast({
        variant: "destructive",
        title: "Action Disabled",
        description: "This action is not allowed during the assessment.",
      });
    };
    document.addEventListener('contextmenu', preventDefault);
    document.addEventListener('copy', preventDefault);
    document.addEventListener('cut', preventDefault);
    document.addEventListener('paste', preventDefault);
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
        document.removeEventListener('contextmenu', preventDefault);
        document.removeEventListener('copy', preventDefault);
        document.removeEventListener('cut', preventDefault);
        document.removeEventListener('paste', preventDefault);
        document.removeEventListener('keydown', handleKeyDown);
    };
  }, [toast, handleKeyDown]);


  return (
    <div className="min-h-screen w-full bg-background p-4 flex flex-col select-none">
      <CameraView />
      <EdgeWarning onTimeout={onTerminated} />
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col flex-grow">
        <TooltipProvider>
            <div className="flex justify-center items-center relative mb-4 gap-4">
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button onClick={goToPreviousQuestion} disabled={currentQuestionIndex === 0} variant="outline">
                            Previous
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Alt + Left Arrow</p>
                    </TooltipContent>
                </Tooltip>

                <TabsList className="bg-card border">
                  {questions.map((q, index) => (
                    <TabsTrigger key={q.id} value={q.id} disabled={!!submittedQuestions[q.id]}>
                      Question {index + 1}
                    </TabsTrigger>
                  ))}
                </TabsList>
                
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button onClick={goToNextQuestion} disabled={currentQuestionIndex === questions.length - 1} variant="outline">
                            Next
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Alt + Right Arrow</p>
                    </TooltipContent>
                </Tooltip>
            </div>
        </TooltipProvider>

        {questions.map((q) => (
          <TabsContent key={q.id} value={q.id} className="flex-grow">
            <EditorPanel
              question={q}
              code={codeStates[q.id]}
              onCodeChange={(newCode) => handleCodeChange(q.id, newCode)}
              isSubmitted={!!submittedQuestions[q.id]}
              onQuestionSubmit={() => handleQuestionSubmit(q.id)}
              formRef={(el) => formRefs.current[q.id] = el}
              onResultsUpdate={handleResultsUpdate}
            />
          </TabsContent>
        ))}
      </Tabs>
      <div className="mt-4 flex justify-center">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" className="px-8 py-4 text-lg">Submit Final Assessment</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action is final and cannot be undone. You will not be able to return to the assessment.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleFinalSubmit}>Yes, Submit Assessment</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
