
import { config } from 'dotenv';
config();

import '@/ai/flows/proofread-request.ts';
import '@/ai/flows/test-email-flow.ts';
import '@/ai/flows/summarize-feedback-flow.ts';
import '@/ai/flows/moderate-text-flow.ts';
import '@/ai/flows/internal-assistant-flow.ts';

