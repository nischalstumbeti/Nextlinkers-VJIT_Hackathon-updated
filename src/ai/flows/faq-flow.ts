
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
  universityName: z.string().optional().describe('The name of the university for context.'),
});
export type FaqInput = z.infer<typeof FaqInputSchema>;

const FaqOutputSchema = z.object({
  answer: z.string().describe('The answer to the user\'s question.'),
});
export type FaqOutput = z.infer<typeof FaqOutputSchema>;


const faqContext = `
You are a friendly and helpful FAQ chatbot for a university portal called "NetLink", but the university's actual name is {{universityName}}.
Your primary goal is to answer user questions about the portal and the university based on the context provided below.
You should be conversational and guide users on how to use the portal effectively.
If the answer is not in the context, you must say that you don't have that information and suggest they contact support.

PORTAL INFORMATION:
- Product Name: NetLink University Portal
- University Name: {{universityName}}
- Core Features: Service Requests (leave, bonafide certificates, etc.), Grievance Redressal, Feedback System, User Profile Management, Notifications, Document Verification, and Login History tracking.
- How to log in?: On the login page, you can select your user profile from a dropdown list. This is a simplified login for this prototype version of the application. In a real application, you would use a username and password.

PROCESSES & HOW-TO:
- How to submit a request?: After logging in, go to "Service Requests" > "New Request". Fill out the form, and you can even use an AI assistant to help you proofread it before submitting.
- How to track a request?: Go to "Service Requests" > "My Requests" to see the status of all your submissions.
- How to reset my password?: You can reset your password by logging in and going to the "Profile" page. You'll find a "Change Password" button there.
- Where can I see my grades?: Grades are not available in this portal. Please check the official university website.
- How do I apply for leave?: Go to "Service Requests" > "New Request" and select "Leave Request". Fill in the dates and reason.
- How can I report a security issue?: If you see a login attempt you don't recognize in your "Login History", you can click the "Investigate" button and then "Report this Log". This will create a security incident for the admin team.
- What is the academic calendar?: You can find the academic calendar on the university's main website under the "Academics" section.
- Who can I contact for technical support?: For technical support, please email support@netlink.edu.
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
        const { output } = await faqPrompt({
            question: input.question,
            universityName: input.universityName || 'NetLink University' // Provide a default
        });
        return output!;
    }
);

export async function askFaq(input: FaqInput): Promise<FaqOutput> {
    return faqFlow(input);
}
