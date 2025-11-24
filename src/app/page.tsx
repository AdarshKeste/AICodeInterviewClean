"use client";

import { useEffect, useState } from "react";
import CodeArena from "@/components/code-arena";
import { CandidateForm } from "@/components/candidate-form";
import { Button } from "@/components/ui/button";
import { Expand, Monitor, MousePointer, Video, ShieldAlert, ShieldOff } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEmail } from "@/hooks/useEmail";

interface CandidateInfo {
  fullName: string;
  email: string;
}

export default function Home() {
  const [assessmentStarted, setAssessmentStarted] = useState(false);
  const [terminated, setTerminated] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [candidateInfo, setCandidateInfo] = useState<CandidateInfo | null>(null);
  const { sendAnswer: sendEmail } = useEmail();

  const handleStartExam = (info: CandidateInfo) => {
    setCandidateInfo(info);
    document.documentElement.requestFullscreen().catch((err) => {
      console.error(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
    });
    setAssessmentStarted(true);
  };

  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (code: string) => {
    if (!candidateInfo) {
      setSubmitError('Candidate information is missing. Please refresh the page and try again.');
      return;
    }
    
    setSubmitError(null);
    
    try {
      // Send email with the submission
      const result = await sendEmail(
        'adarshkeste.yt@gmail.com', // Recipient email address
        `Code Submission from ${candidateInfo.fullName}`,
        `Candidate: ${candidateInfo.fullName}
Email: ${candidateInfo.email}

Code Submission:
${code}`,
        `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #2563eb;">New Code Submission</h2>
            <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
              <p><strong>Candidate:</strong> ${candidateInfo.fullName}</p>
              <p><strong>Email:</strong> ${candidateInfo.email}</p>
              <p><strong>Submitted at:</strong> ${new Date().toLocaleString()}</p>
            </div>
            <h3 style="color: #1e40af;">Code Submission:</h3>
            <pre style="
              background: #f1f5f9; 
              padding: 15px; 
              border-radius: 6px; 
              overflow-x: auto;
              font-family: 'Courier New', monospace;
              white-space: pre-wrap;
              word-wrap: break-word;
              border-left: 4px solid #3b82f6;
            ">
${code}
            </pre>
          </div>
        `
      );

      if (result.success) {
        setSubmitted(true);
      } else {
        throw new Error(result.error || 'Failed to submit code');
      }
    } catch (error: any) {
      console.error('Submission error:', error);
      setSubmitError(error.message || 'Failed to submit your code. Please try again.');
      // You might want to implement a retry mechanism here
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      // If the assessment has started and we are no longer in fullscreen, terminate.
      if (assessmentStarted && !document.fullscreenElement) {
        setAssessmentStarted(false);
        setTerminated(true);
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [assessmentStarted]);
  
  if (terminated) {
    return (
       <div className="flex flex-col items-center justify-center min-h-screen bg-destructive/10 text-destructive-foreground p-8 text-center">
        <ShieldOff className="w-24 h-24 mb-4 text-destructive" />
        <h1 className="text-4xl font-bold mb-2">Assessment Terminated</h1>
        <p className="text-lg">
          A rule violation was detected. The assessment has been terminated.
        </p>
        <p className="text-sm mt-4">Please contact the administrator if you believe this is an error.</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-8 text-center">
        <ShieldAlert className="w-24 h-24 mb-4 text-primary" />
        <h1 className="text-4xl font-bold mb-2">Assessment Submitted</h1>
        <p className="text-lg text-muted-foreground max-w-2xl">
          Thank you for completing the CodeArena assessment. Your submission has been received and is now under review. We will contact you regarding the next steps in the process.
        </p>
      </div>
    );
  }

  if (!assessmentStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <CandidateForm onStartExam={handleStartExam} />
      </div>
    );
  }

  if (assessmentStarted) {
    return (
      <div className="min-h-screen bg-gray-100">
        <CodeArena 
          onTerminated={() => setTerminated(true)} 
          onSubmitted={() => handleSubmit('Code submission completed')} 
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground p-4 sm:p-8">
      <div className="text-center max-w-3xl w-full">
        <h1 className="text-4xl sm:text-5xl font-bold font-headline text-primary mb-4">Welcome to CodeArena</h1>
        <p className="text-md sm:text-lg text-muted-foreground mb-8">
          You are about to start a challenging front-end coding assessment. This is a timed, proctored environment designed to test your skills under pressure.
        </p>
        <Card className="bg-card/50 border-primary/20 mb-8">
            <CardHeader>
                <CardTitle className="text-2xl">Assessment Rules</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8 text-left">
                    <div className="flex items-start gap-4">
                        <Video className="text-primary w-8 h-8 flex-shrink-0 mt-1" />
                        <div>
                            <h3 className="text-xl font-semibold">Camera Proctoring</h3>
                            <p className="text-muted-foreground">Your camera will be enabled to ensure the integrity of the assessment.</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <Expand className="text-primary w-8 h-8 flex-shrink-0 mt-1" />
                        <div>
                            <h3 className="text-xl font-semibold">Mandatory Fullscreen</h3>
                            <p className="text-muted-foreground">Exiting fullscreen mode will immediately terminate the assessment.</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <MousePointer className="text-primary w-8 h-8 flex-shrink-0 mt-1" />
                        <div>
                            <h3 className="text-xl font-semibold">Cursor Tracking</h3>
                            <p className="text-muted-foreground">To deter use of virtual machines (VMs), your cursor is tracked. Moving to the screen edge will trigger a warning.</p>
                        </div>
                    </div>
                     <div className="flex items-start gap-4">
                        <ShieldAlert className="text-primary w-8 h-8 flex-shrink-0 mt-1" />
                        <div>
                            <h3 className="text-xl font-semibold">No Remote Desktop</h3>
                            <p className="text-muted-foreground">Using software like AnyDesk or TeamViewer is strictly prohibited and will be flagged.</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-4 md:col-span-2">
                        <Monitor className="text-primary w-8 h-8 flex-shrink-0 mt-1" />
                        <div>
                            <h3 className="text-xl font-semibold">5 Questions</h3>
                            <p className="text-muted-foreground">You will face 5 front-end questions with multiple test cases.</p>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>

        <Button 
          onClick={() => handleStartExam({ fullName: 'Guest User', email: 'guest@example.com' })} 
          size="lg" 
          className="font-bold text-lg px-12 py-6"
        >
          Start Assessment
        </Button>
      </div>
    </div>
  );
}
