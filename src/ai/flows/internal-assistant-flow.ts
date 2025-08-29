
'use server';

/**
 * @fileOverview A conversational AI assistant for internal users.
 *
 * - chatWithInternalAssistant - A function that handles the conversational logic.
 * - InternalAssistantInput - The input type for the chat function.
 * - InternalAssistantOutput - The return type for the chat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getAllRequests, getWorkflows } from '@/lib/storage';

// Tool: Get all requests for a specific user
const getMyRequests = ai.defineTool(
  {
    name: 'getMyRequests',
    description: 'Returns a list of all service requests submitted by the current user.',
    inputSchema: z.object({
        userId: z.string().describe("The unique email ID of the user making the request."),
    }),
    outputSchema: z.array(z.object({
        id: z.string(),
        requestType: z.string(),
        status: z.string(),
        createdAt: z.string(),
    })),
  },
  async ({ userId }) => {
    const allRequests = getAllRequests();
    // In a real app, this would be a secure DB query. Here we filter from localStorage.
    return allRequests
        .filter(req => req.studentId === userId)
        .map(({ id, requestType, status, createdAt }) => ({ id, requestType, status, createdAt }));
  }
);

// Tool: Get workflow details for a specific request type
const getWorkflowForRequestType = ai.defineTool(
    {
        name: 'getWorkflowForRequestType',
        description: 'Returns the approval workflow steps for a given request type.',
        inputSchema: z.object({
            requestType: z.string().describe("The type of request (e.g., leave, bonafide, medical)."),
        }),
        outputSchema: z.object({
            requestType: z.string(),
            steps: z.array(z.string()),
            sla: z.number(),
        }),
    },
    async ({ requestType }) => {
        const workflows = getWorkflows();
        const workflow = workflows.find(wf => wf.id.toLowerCase() === requestType.toLowerCase());
        if (!workflow) {
            throw new Error(`Workflow for request type "${requestType}" not found.`);
        }
        return {
            requestType: workflow.title,
            steps: workflow.steps,
            sla: workflow.sla,
        };
    }
);


const InternalAssistantInputSchema = z.object({
  userId: z.string().describe("The unique email ID of the user making the request."),
  message: z.string().describe('The user\'s message or question for the assistant.'),
  history: z.array(z.any()).optional().describe('The chat history between the user and the assistant.'),
});
export type InternalAssistantInput = z.infer<typeof InternalAssistantInputSchema>;

export type InternalAssistantOutput = string;

export async function chatWithInternalAssistant(input: InternalAssistantInput): Promise<InternalAssistantOutput> {
  const llm = ai.getModel('googleai/gemini-2.0-flash');
  const { history, message, userId } = input;
  
  const response = await llm.generate({
      system: `You are a friendly and helpful internal assistant for the NetLink University portal.
      Your goal is to help users with their service requests and answer questions about workflows.
      - Use the 'getMyRequests' tool to find a user's request history. The user's ID is ${userId}.
      - Use the 'getWorkflowForRequestType' tool to explain the approval process for a specific request type.
      - When providing information about requests, you can create markdown links to the document viewer page like this: [View Request](/documents/REQ-123456).
      - Be concise and helpful.`,
      prompt: message,
      tools: [getMyRequests, getWorkflowForRequestType],
      toolConfig: { autoToolInference: true },
      history,
    });
    
  return response.text;
}
