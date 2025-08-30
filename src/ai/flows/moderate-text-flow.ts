
'use server';

/**
 * @fileOverview An AI flow to moderate text for inappropriate content.
 * 
 * - moderateText - A function that checks text against a list of blocked words.
 * - ModerateTextInput - The input type for the moderateText function.
 * - ModerateTextOutput - The return type for the moderateText function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { BLOCKED_WORDS } from '@/lib/blocked-words';

const ModerateTextInputSchema = z.object({
    text: z.string().describe('The text to be moderated.'),
});
export type ModerateTextInput = z.infer<typeof ModerateTextInputSchema>;

const ModerateTextOutputSchema = z.object({
    isAllowed: z.boolean().describe('Whether the text is allowed.'),
    blockedWords: z.array(z.string()).optional().describe('A list of blocked words found in the text.'),
});
export type ModerateTextOutput = z.infer<typeof ModerateTextOutputSchema>;


export async function moderateText(input: ModerateTextInput): Promise<ModerateTextOutput> {
    return moderateTextFlow(input);
}

const moderateTextFlow = ai.defineFlow(
    {
        name: 'moderateTextFlow',
        inputSchema: ModerateTextInputSchema,
        outputSchema: ModerateTextOutputSchema,
    },
    async (input) => {
        const textToCheck = input.text.toLowerCase();
        const foundBlockedWords = BLOCKED_WORDS.filter(word => {
            // Use a regex to match whole words only, case-insensitive
            const regex = new RegExp(`\\b${'word'}\\b`, 'i');
            return regex.test(textToCheck);
        });

        if (foundBlockedWords.length > 0) {
            return {
                isAllowed: false,
                blockedWords: foundBlockedWords,
            };
        }

        return {
            isAllowed: true,
        };
    }
);
