'use server';

/**
 * @fileOverview A code correctness verification AI agent.
 *
 * - verifyCodeCorrectness - A function that handles the code correctness verification process.
 * - VerifyCodeCorrectnessInput - The input type for the verifyCodeCorrectness function.
 * - VerifyCodeCorrectnessOutput - The return type for the verifyCodeCorrectness function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VerifyCodeCorrectnessInputSchema = z.object({
  code: z.string().describe('The code submitted by the user.'),
  question: z.string().describe('The coding question asked to the user.'),
  testCases: z.array(z.object({
    input: z.string().describe('The input for the test case.'),
    expectedOutput: z.string().describe('The expected output for the test case.'),
    actualOutput: z.string().describe('The actual output from the user\'s code.'),
  })).describe('An array of test cases, including inputs, expected outputs, and actual outputs.'),
});
export type VerifyCodeCorrectnessInput = z.infer<typeof VerifyCodeCorrectnessInputSchema>;

const VerifyCodeCorrectnessOutputSchema = z.object({
  correctness: z.boolean().describe('Whether the code is correct based on the test cases.'),
  reasoning: z.string().describe('The reasoning behind the correctness determination.'),
});
export type VerifyCodeCorrectnessOutput = z.infer<typeof VerifyCodeCorrectnessOutputSchema>;

export async function verifyCodeCorrectness(input: VerifyCodeCorrectnessInput): Promise<VerifyCodeCorrectnessOutput> {
  return verifyCodeCorrectnessFlow(input);
}

const prompt = ai.definePrompt({
  name: 'verifyCodeCorrectnessPrompt',
  input: {schema: VerifyCodeCorrectnessInputSchema},
  output: {schema: VerifyCodeCorrectnessOutputSchema},
  prompt: `You are an expert coding evaluator.

You are given a coding question, the user's code, and the results of running the code against several test cases.

Your task is to determine whether the code is correct based on the test cases and provide reasoning for your determination.

Question: {{{question}}}

Code: {{{code}}}

Test Cases:
{{#each testCases}}
Input: {{{input}}}
Expected Output: {{{expectedOutput}}}
Actual Output: {{{actualOutput}}}
{{/each}}

Determine whether the code is correct and provide reasoning.
`,
});

const verifyCodeCorrectnessFlow = ai.defineFlow(
  {
    name: 'verifyCodeCorrectnessFlow',
    inputSchema: VerifyCodeCorrectnessInputSchema,
    outputSchema: VerifyCodeCorrectnessOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
