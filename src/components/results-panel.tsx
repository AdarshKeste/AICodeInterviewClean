"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { TestCase } from "@/app/lib/questions";
import { SubmissionState } from "@/app/actions";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";

interface ResultsPanelProps {
  state: SubmissionState;
  testCases: TestCase[];
  isPending: boolean;
  maxScore: number;
}

export default function ResultsPanel({ state, testCases, isPending, maxScore }: ResultsPanelProps) {
    if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[200px] space-y-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <h3 className="text-lg font-semibold text-muted-foreground">
          Verifying your code...
        </h3>
        <p className="text-sm text-muted-foreground/80">
          The AI is analyzing your solution. Please wait.
        </p>
      </div>
    );
  }
  
  if (!state.submitted) {
    return (
      <div>
        <h3 className="text-lg font-semibold mb-2">Test Cases</h3>
        <p className="text-sm text-muted-foreground">
          Your results will appear here after you run the code. There are {testCases.length} test cases to pass.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
        <div className="border rounded-md p-4 bg-muted/30">
          <p className="text-sm font-semibold text-foreground">
            Score: {state.score} / {maxScore}
          </p>
          <p className="text-sm text-muted-foreground">
            Passed {state.passedTests} of {state.totalTests} test cases
          </p>
        </div>
        {state.error && (
            <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{state.error}</AlertDescription>
            </Alert>
        )}
      <Accordion type="single" collapsible className="w-full" defaultValue="item-0">
        {state.testResults.map((result, index) => (
          <AccordionItem value={`item-${index}`} key={index}>
            <AccordionTrigger>
              <div className="flex items-center gap-4">
                {result.passed ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-destructive" />
                )}
                <span>Test Case {index + 1}</span>
              </div>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 font-code text-sm">
                <div>
                  <p className="font-semibold text-muted-foreground">Expected:</p>
                  <p>{result.expectedOutput}</p>
                </div>
                <div>
                  <p className="font-semibold text-muted-foreground">Actual:</p>
                  <p>{result.actualOutput}</p>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {state.aiResponse && (
        <Alert className={state.aiResponse.correctness ? 'border-green-500/50' : 'border-destructive/50'}>
            <div className="flex items-center gap-4">
                 {state.aiResponse.correctness ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                ) : (
                  <XCircle className="h-5 w-5 text-destructive" />
                )}
                <AlertTitle>AI Code Verification</AlertTitle>
            </div>
          <AlertDescription className="pl-9 pt-2">
            {state.aiResponse.reasoning}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
