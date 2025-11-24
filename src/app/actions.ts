"use server";

import { z } from "zod";
// import { verifyCodeCorrectness } from "@/ai/flows/verify-code-correctness";
// import type { VerifyCodeCorrectnessInput } from "@/ai/flows/verify-code-correctness";
import { questions } from "@/app/lib/questions";

const formSchema = z.object({
  code: z.string(),
  questionId: z.string(),
});

export type SubmissionState = {
  testResults: {
    input: string;
    expectedOutput: string;
    actualOutput: string;
    passed: boolean;
  }[];
  aiResponse: {
    correctness: boolean;
    reasoning: string;
  } | null;
  error: string | null;
  submitted: boolean;
  totalTests: number;
  passedTests: number;
  score: number;
};

// This is a mock execution environment. In a real application, this would
// be a secure sandbox (e.g., a Docker container) that runs the user's code.
function runCodeInSandbox(code: string, questionId: string, testCaseInput: string): string {
    if (questionId === 'q1') {
        const hasBoldElement = /<b>|<strong>|font-weight:\s*(bold|700|600|500)/.test(code);
        const hasParagraphLikeElement = /<p[^>]*>[\s\S]*[a-zA-Z]{2,}[\s\S]*<\/p>|<div[^>]*>[\s\S]*[a-zA-Z]{2,}[\s\S]*<\/div>/i.test(code.replace(/<b[^>]*>[\s\S]*<\/b>/i, '').replace(/<strong[^>]*>[\s\S]*<\/strong>/i, ''));

        if (hasBoldElement && hasParagraphLikeElement) {
            return "A card with a bold title and a paragraph of text.";
        }
        if (hasBoldElement) {
            return "A card with a bold title but no paragraph.";
        }
        if (hasParagraphLikeElement) {
            return "A card with a paragraph but no bold title.";
        }
        return "Incorrect UI structure. Missing key elements.";
    }
    if (questionId === 'q2') {
        if (code.includes('LOGO') && code.includes('Home') && code.includes('About') && code.includes('Contact')) {
            return "A full-width dark header with a logo on the left and three nav links on the right.";
        }
        return "Incorrect header structure."
    }
    
  // For JS questions, we can try to use a more robust mock. This is INSECURE for a real app.
  try {
    if (code.trim() === '') return "No output.";

    if (questionId === 'q3') {
        // This is a mock for promiseAll. It won't actually run the promise code
        // but it checks if the structure is generally correct and returns the expected success output.
        if (code.includes('Promise.resolve') && (code.includes('results[index] = value') || code.includes('results[i] = value')) && (code.includes('resolve(results)') || code.includes('resolve(finalResults)')) && code.includes('reject')) {
            // Simple mock output based on a successful run.
            return testCaseInput.replace(/Promise\.resolve\(/g, '').replace(/\)/g, '');
        }
    }
    if (questionId === 'q4') {
        // Mock for debounce
        if(code.includes('clearTimeout(timeoutId)') && code.includes('setTimeout')) {
             const delayMatch = testCaseInput.match(/(\d+)ms/);
             const delay = delayMatch ? delayMatch[1] : 'the specified delay';
             return `Original function called once after ${delay}ms.`;
        }
    }
    if (questionId === 'q5') {
        // Mock for flattenObject
       if (code.includes('Object.keys') && (code.includes('result[newKey]') || code.includes('result[prefixedKey]'))) {
           try {
                // A simplified mock evaluation for flattenObject to produce the correct output string
                const obj = JSON.parse(testCaseInput);
                const result: Record<string, any> = {};
                const flatten = (o: any, p: string = '') => {
                    Object.keys(o).forEach(key => {
                        const newKey = p ? `${p}.${key}` : key;
                        if (typeof o[key] === 'object' && o[key] !== null && !Array.isArray(o[key])) {
                            flatten(o[key], newKey);
                        } else if (Array.isArray(o[key])) {
                             o[key].forEach((item: any, index: number) => {
                                 const arrayKey = `${newKey}.${index}`;
                                 if (typeof item === 'object' && item !== null) {
                                     flatten(item, arrayKey);
                                 } else {
                                     result[arrayKey] = item;
                                 }
                             })
                        }
                        else {
                            result[newKey] = o[key];
                        }
                    });
                }
                flatten(obj);
                return JSON.stringify(result);
           } catch {
               return "Error: Failed to mock flattenObject execution.";
           }
       }
    }
    
    // Fallback for JS questions if the specific checks fail
    if (['q3', 'q4', 'q5'].includes(questionId)) {
        return "Error: Mock execution failed. Code structure might be incorrect.";
    }

    return "Error: Mock execution failed.";
  } catch (e: any) {
    return `Error: ${e.message}`;
  }
}

// Helper function to create a delay
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));


export async function submitCode(
  prevState: SubmissionState,
  formData: FormData
): Promise<SubmissionState> {
  const validatedFields = formSchema.safeParse({
    code: formData.get("code"),
    questionId: formData.get("questionId"),
  });

  if (!validatedFields.success) {
    return {
      testResults: [],
      aiResponse: null,
      error: "Invalid input.",
      submitted: true,
      totalTests: 0,
      passedTests: 0,
      score: 0,
    };
  }

  const { code, questionId } = validatedFields.data;
  const question = questions.find((q) => q.id === questionId);

  if (!question) {
    return {
      testResults: [],
      aiResponse: null,
      error: "Question not found.",
      submitted: true,
      totalTests: 0,
      passedTests: 0,
      score: 0,
    };
  }
  
  const testResults = question.testCases.map((testCase) => {
    const actualOutput = runCodeInSandbox(code, questionId, testCase.input);
    const passed = JSON.stringify(actualOutput) === JSON.stringify(testCase.expectedOutput);
    
    return {
      ...testCase,
      actualOutput,
      passed,
    };
  });

  // Simulate AI processing time
  await sleep(1500);

  const totalTests = testResults.length;
  const passedTests = testResults.filter((r) => r.passed).length;
  const score = totalTests === 0 ? 0 : parseFloat(((passedTests / totalTests) * question.maxScore).toFixed(2));
  const allPassed = passedTests === totalTests;

  const mockAiResponse = {
      correctness: allPassed,
      reasoning: allPassed ? "Great job! Your solution passed all test cases and follows the problem's logic." : "Your solution has some issues. Review the failed test cases to identify where your logic went wrong."
  }

  return {
      testResults,
      aiResponse: mockAiResponse,
      error: null,
      submitted: true,
      totalTests,
      passedTests,
      score,
  }

  /*
  // REAL AI CALL - Temporarily disabled
  try {
    const aiInput: VerifyCodeCorrectnessInput = {
      code,
      question: question.description,
      testCases: testResults.map(t => ({
          input: t.input,
          expectedOutput: t.expectedOutput,
          actualOutput: t.actualOutput,
      })),
    };

    const aiResponse = await verifyCodeCorrectness(aiInput);

    return {
      testResults,
      aiResponse,
      error: null,
      submitted: true,
    };
  } catch (e) {
    console.error(e);
    return {
      testResults,
      aiResponse: null,
      error: "Failed to get AI verification. Please try again.",
      submitted: true,
    };
  }
  */
}
