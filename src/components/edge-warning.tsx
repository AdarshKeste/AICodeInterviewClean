
"use client";

import { useState, useEffect, useRef } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { AlertTriangle } from "lucide-react";
import { Progress } from "@/components/ui/progress";

const EDGE_THRESHOLD = 15; // pixels from the edge
const GRACE_PERIOD_MS = 5000; // 5 seconds
const TICK_INTERVAL_MS = 50;

interface EdgeWarningProps {
    onTimeout: () => void;
}

export default function EdgeWarning({ onTimeout }: EdgeWarningProps) {
  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(GRACE_PERIOD_MS);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const isAtEdge =
        e.clientX <= EDGE_THRESHOLD ||
        e.clientX >= window.innerWidth - EDGE_THRESHOLD ||
        e.clientY <= EDGE_THRESHOLD ||
        e.clientY >= window.innerHeight - EDGE_THRESHOLD;

      if (isAtEdge && !showWarning) {
        setShowWarning(true);
      } else if (!isAtEdge && showWarning) {
        // User moved away from the edge, reset
        setShowWarning(false);
      }
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [showWarning]);

  useEffect(() => {
    if (showWarning) {
      setCountdown(GRACE_PERIOD_MS);
      timerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= TICK_INTERVAL_MS) {
            clearInterval(timerRef.current!);
            onTimeout();
            return 0;
          }
          return prev - TICK_INTERVAL_MS;
        });
      }, TICK_INTERVAL_MS);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  }, [showWarning, onTimeout]);

  const handleContinue = () => {
    setShowWarning(false);
  };

  const progress = (countdown / GRACE_PERIOD_MS) * 100;

  return (
    <AlertDialog open={showWarning}>
      <AlertDialogContent>
        <AlertDialogHeader className="text-center items-center">
          <AlertTriangle className="w-16 h-16 text-destructive mb-4" />
          <AlertDialogTitle className="text-2xl font-bold">Rule Violation Warning</AlertDialogTitle>
          <AlertDialogDescription className="text-muted-foreground">
            You have moved your cursor to the edge of the screen, which is prohibited during the assessment. Please return to the test area immediately.
            Failure to comply will result in the termination of your assessment.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="flex flex-col gap-4 py-4">
            <Progress value={progress} className="w-full h-2 bg-destructive/20 [&>div]:bg-destructive" />
            <p className="text-center text-sm font-mono text-muted-foreground">
                Terminating in {(countdown / 1000).toFixed(1)}s
            </p>
        </div>
        <AlertDialogFooter className="sm:justify-center">
          <AlertDialogAction onClick={handleContinue}>Continue Assessment</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
