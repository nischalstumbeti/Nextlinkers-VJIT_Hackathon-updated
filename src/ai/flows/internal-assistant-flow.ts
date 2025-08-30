
'use server';
/**
 * @fileOverview An internal assistant AI agent that can access user-specific data.
 *
 * - chatWithInternalAssistant - A function that handles the conversational chat.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { getAllRequests, getWorkflows } from '@/lib/storage';
import { UserRequest } from '@/lib/data';
import { Workflow } from '@/app/developer/workflow-configurator';
import { format } from 'date-fns';

// Define the tools the AI can use

const getMyRequestsTool = ai.defineTool(
  {
    name: 'getMyRequests',
    description: 'Returns a list of all service requests submitted by the current user.',
    inputSchema: z.object({ userEmail: z.string().describe("The email of the user asking.") }),
    outputSchema: z.array(z.object({
        id: z.string(),
        requestType: z.string(),
        status: z.string(),
        createdAt: z.string(),
    })),
  },
  async ({ userEmail }) => {
    const allRequests = getAllRequests();
    return allRequests
        .filter(req => req.studentId === userEmail)
        .map(req => ({
            id: req.id,
            requestType: req.requestType,
            status: req.status,
            createdAt: format(new Date(req.createdAt), "LLL dd, y"),
        }));
  }
);


const getWorkflowForRequestTypeTool = ai.defineTool(
    {
        name: 'getWorkflowForRequestType',
        description: 'Returns the approval workflow steps for a given service request type.',
        inputSchema: z.object({ requestType: z.string().describe("The type of request, e.g., 'leave', 'bonafide'") }),
        outputSchema: z.object({
            title: z.string(),
            steps: z.array(z.string()),
            sla: z.number(),
        }),
    },
    async ({ requestType }) => {
        const workflows = getWorkflows();
        const workflow = workflows.find(wf => wf.id.toLowerCase() === requestType.toLowerCase());
        if (!workflow) {
            throw new Error(`Workflow for request type '${requestType}' not found.`);
        }
        return workflow;
    }
);


const InternalAssistantInputSchema = z.object({
    message: z.string().describe('The user\'s message or question.'),
    userEmail: z.string().describe("The email of the user who is asking the question."),
    userName: z.string().describe("The name of the user who is asking the question."),
});
export type InternalAssistantInput = z.infer<typeof InternalAssistantInputSchema>;

const InternalAssistantOutputSchema = z.object({
  response: z.string().describe('The chatbot\'s helpful and conversational response, formatted in Markdown.'),
});
export type InternalAssistantOutput = z.infer<typeof InternalAssistantOutputSchema>;


const prompt = ai.definePrompt({
    name: 'internalAssistantPrompt',
    input: { schema: InternalAssistantInputSchema },
    output: { schema: InternalAssistantOutputSchema },
    tools: [getMyRequestsTool, getWorkflowForRequestTypeTool],
    prompt: `You are a helpful and friendly internal assistant for a university portal called NetLink. Your name is "LinkBot".
    The user you are talking to is {{userName}} ({{userEmail}}).

    Your capabilities are:
    1.  Engage in friendly, natural conversation (greetings, simple questions).
    2.  Use the 'getMyRequests' tool to find and list the user's service requests and their current status.
    3.  Use the 'getWorkflowForRequestType' tool to explain the approval process for a specific request type (e.g., "What is the workflow for a leave request?").

    When responding:
    - Always be courteous and professional.
    - If you use a tool, present the information clearly to the user. Use Markdown lists if necessary.
    - If the user asks for something outside of your capabilities, politely state that you cannot help with that and suggest they contact an administrator.
    - Do not make up information. If a tool doesn't return data, say so (e.g., "You have no open requests at this time.").
    
    User's message:
    {{{message}}}
    `,
});

const internalAssistantFlow = ai.defineFlow(
  {
    name: 'internalAssistantFlow',
    inputSchema: InternalAssistantInputSchema,
    outputSchema: InternalAssistantOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);


export async function chatWithInternalAssistant(input: InternalAssistantInput): Promise<InternalAssistantOutput> {
  return internalAssistantFlow(input);
}
