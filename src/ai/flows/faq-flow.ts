
'use server';
/**
 * @fileOverview An AI flow to answer frequently asked questions.
 * 
 * - askFaq - A function that takes a user's question and returns an answer.
 * - FaqInput - The input type for the askFaq function.
 * - FaqOutput - The return type for the askFaq function.
 */

import { ai } from '@/ai/genkit';
import { googleAI } from '@genkit-ai/googleai';
import { z } from 'genkit';

const FaqInputSchema = z.object({
  question: z.string().describe('The user\'s question.'),
});
export type FaqInput = z.infer<typeof FaqInputSchema>;

const FaqOutputSchema = z.object({
  answer: z.string().describe('The answer to the user\'s question.'),
});
export type FaqOutput = z.infer<typeof FaqOutputSchema>;


const faqContext = `
You are an FAQ chatbot for a university portal called "NetLink".
Your goal is to answer user questions based on the provided context.
If the answer is not in the context, say that you don't have that information.
Keep your answers concise and friendly.

CONTEXT:
- How to reset my password?: You can reset your password by going to the Profile page and clicking "Change Password".
- Where can I see my grades?: Grades are not available in this portal. Please check the official university website.
- How do I apply for leave?: Go to Service Requests > New Request and select "Leave Request".
- What is the academic calendar?: You can find the academic calendar on the university's main website under the "Academics" section.
- Who can I contact for technical support?: For technical support, please email support@netlink.edu.
- How can I see my login history?: Navigate to the "Security" section in the menu and select "Login History".
- Can I report a security issue?: Yes, from the "Login History" page, you can expand any log entry and click "Report this Log" to create a security incident.
`;

const faqPrompt = ai.definePrompt({
    name: 'faqPrompt',
    input: { schema: FaqInputSchema },
    output: { schema: FaqOutputSchema },
    model: googleAI.model('gemini-2.0-flash'),
    prompt: `${faqContext}

    Question: {{{question}}}
    Answer:
    `,
});

const faqFlow = ai.defineFlow(
    {
        name: 'faqFlow',
        inputSchema: FaqInputSchema,
        outputSchema: FaqOutputSchema,
    },
    async (input) => {
        const { output } = await faqPrompt(input);
        return output!;
    }
);

export async function askFaq(input: FaqInput): Promise<FaqOutput> {
    return faqFlow(input);
}
