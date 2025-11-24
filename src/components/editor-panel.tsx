"use client";

import { useActionState, RefObject, useEffect } from "react";
import { useFormStatus } from "react-dom";
import type { Question } from "@/app/lib/questions";
import { submitCode, SubmissionState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import CodeEditor from "./code-editor";
import ResultsPanel from "./results-panel";
import QuestionPanel from "./question-panel";
import { Separator } from "./ui/separator";
import { Loader2, Lock } from "lucide-react";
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";


interface EditorPanelProps {
  question: Question;
  code: string;
  onCodeChange: (newCode: string) => void;
  isSubmitted: boolean;
  onQuestionSubmit: () => void;
  formRef: RefObject<HTMLFormElement>;
  onResultsUpdate: (questionId: string, payload: { code: string; state: SubmissionState }) => void;
}

const initialState: SubmissionState = {
  testResults: [],
  aiResponse: null,
  error: null,
  submitted: false,
  totalTests: 0,
  passedTests: 0,
  score: 0,
};

function ActionButtons({ isSubmitted, onQuestionSubmit }: { isSubmitted: boolean; onQuestionSubmit: () => void; }) {
  const { pending } = useFormStatus();

  if (isSubmitted) {
    return (
        <Button disabled className="w-full font-semibold" variant="secondary">
            <Lock className="mr-2 h-4 w-4" />
            Code Submitted & Locked
        </Button>
    )
  }

  return (
    <TooltipProvider>
        <div className="grid grid-cols-2 gap-2">
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button type="submit" disabled={pending} className="w-full font-semibold" variant="secondary">
                        {pending ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Running...
                        </>
                        ) : (
                        "Run Code"
                        )}
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Ctrl + Enter</p>
                </TooltipContent>
            </Tooltip>
          <AlertDialog>
              <Tooltip>
                <TooltipTrigger asChild>
                    <AlertDialogTrigger asChild>
                        <Button variant="default" className="w-full font-semibold" data-lock-btn>Submit & Lock</Button>
                    </AlertDialogTrigger>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Ctrl + Shift + Enter</p>
                </TooltipContent>
              </Tooltip>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Submit code for this question?</AlertDialogTitle>
                  <AlertDialogDescription>
                    You will not be able to edit your code for this question after submitting. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={onQuestionSubmit}>Yes, Submit Code</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
        </div>
    </TooltipProvider>
  );
}

export default function EditorPanel({ question, code, onCodeChange, isSubmitted, onQuestionSubmit, formRef, onResultsUpdate }: EditorPanelProps) {
  const [state, formAction] = useActionState(submitCode, initialState);
  const { pending } = useFormStatus();

  useEffect(() => {
    if (state.submitted) {
      onResultsUpdate(question.id, { code, state });
    }
  }, [state, question.id, code, onResultsUpdate]);

  return (
    <form action={formAction} className="h-full" ref={formRef}>
      <input type="hidden" name="questionId" value={question.id} />
      <input type="hidden" name="code" value={code} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-full" style={{gridTemplateRows: 'auto 1fr'}}>
        <div className="lg:col-span-2">
            <QuestionPanel title={question.title} description={question.description} />
        </div>
        
        <Card className="flex flex-col h-full">
          <CardContent className="p-2 flex-grow">
            <CodeEditor
              value={code}
              onChange={onCodeChange}
              className="h-full min-h-[400px] lg:min-h-0"
              readOnly={isSubmitted}
            />
          </CardContent>
        </Card>
        
        <div className="flex flex-col h-full gap-4">
            <Card className="flex-grow flex flex-col">
              <ScrollArea className="flex-grow">
                <CardContent className="p-4">
                  <ResultsPanel state={state} testCases={question.testCases} isPending={pending} maxScore={question.maxScore} />
                </CardContent>
              </ScrollArea>
              <Separator />
              <div className="p-4">
                <ActionButtons isSubmitted={isSubmitted} onQuestionSubmit={onQuestionSubmit}/>
              </div>
            </Card>
        </div>
      </div>
    </form>
  );
}
