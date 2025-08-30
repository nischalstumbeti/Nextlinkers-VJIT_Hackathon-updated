
'use server';
/**
 * @fileOverview An AI flow to summarize feedback submissions.
 * 
 * - summarizeFeedback - A function that takes feedback data and returns a summary.
 * - SummarizeFeedbackInput - The input type for the summarizeFeedback function.
 * - SummarizeFeedbackOutput - The return type for the summarizeFeedback function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const QuestionAnswerPairSchema = z.object({
  question: z.string(),
  answers: z.array(z.string()),
});

const SummarizeFeedbackInputSchema = z.object({
  surveyTitle: z.string().describe('The title of the survey.'),
  feedback: z.array(QuestionAnswerPairSchema).describe('An array of questions and their corresponding answers.'),
});
export type SummarizeFeedbackInput = z.infer<typeof SummarizeFeedbackInputSchema>;

const SummarizeFeedbackOutputSchema = z.object({
  overallSummary: z.string().describe('A brief, overall summary of the feedback.'),
  sentiment: z.enum(['Positive', 'Negative', 'Neutral', 'Mixed']).describe('The overall sentiment of the feedback.'),
  questionSummaries: z.array(z.object({
    question: z.string(),
    summary: z.string(),
  })).describe('A summary for each individual question.'),
});
export type SummarizeFeedbackOutput = z.infer<typeof SummarizeFeedbackOutputSchema>;


export async function summarizeFeedback(input: SummarizeFeedbackInput): Promise<SummarizeFeedbackOutput> {
  return summarizeFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeFeedbackPrompt',
  input: { schema: SummarizeFeedbackInputSchema },
  output: { schema: SummarizeFeedbackOutputSchema },
  prompt: `You are an expert at analyzing and summarizing user feedback for a university.
  Analyze the provided feedback for the survey titled "{{{surveyTitle}}}".

  Your task is to:
  1. Determine the overall sentiment of the feedback (Positive, Negative, Neutral, or Mixed).
  2. Write a concise overall summary of all the feedback provided.
  3. For each question, provide a summary of the answers given by the users. Focus on common themes and key points.

  Here is the feedback data:
  {{#each feedback}}
  Question: {{{question}}}
  Answers:
  {{#each answers}}
  - {{{this}}}
  {{/each}}

  {{/each}}
  `,
});

const summarizeFeedbackFlow = ai.defineFlow(
  {
    name: 'summarizeFeedbackFlow',
    inputSchema: SummarizeFeedbackInputSchema,
    outputSchema: SummarizeFeedbackOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
