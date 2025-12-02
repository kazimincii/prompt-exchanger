// backend/src/schemas/ai.schema.ts
import { z } from 'zod';

export const getSuggestionsSchema = z.object({
  body: z.object({
    prompt: z.string().min(1, 'Prompt cannot be empty'),
    context: z.record(z.any()).optional(),
  }),
});

export const enhancePromptSchema = z.object({
  body: z.object({
    prompt: z.string().min(1, 'Prompt cannot be empty'),
    style: z.string().optional(),
    aspectRatio: z.string().optional(),
    mood: z.string().optional(),
    options: z.record(z.any()).optional(),
  }),
});

export const negativePromptSchema = z.object({
  body: z.object({
    category: z.string().optional().default('general'),
    customExclusions: z.array(z.string()).optional().default([]),
  }),
});
