import { z } from 'zod';

export const imageGenerateSchema = z.object({
  prompt: z.string().min(5),
  provider: z.enum(['FLUX', 'MIDJOURNEY', 'GEMINI', 'KLING']),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  aspectRatio: z.string().optional(),
  quality: z.string().optional(),
  promptConfig: z.record(z.any()).optional(),
});
