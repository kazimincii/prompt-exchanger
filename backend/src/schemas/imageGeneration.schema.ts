import { z } from 'zod';

// ============================================
// IMAGE GENERATION VALIDATION SCHEMAS
// ============================================

export const generateImageSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(3, 'Prompt must be at least 3 characters')
    .max(5000, 'Prompt must not exceed 5000 characters'),

  provider: z.enum(['FLUX', 'MIDJOURNEY', 'GEMINI', 'KLING'], {
    errorMap: () => ({ message: 'Invalid provider' }),
  }),

  width: z
    .number()
    .int()
    .min(256, 'Width must be at least 256')
    .max(4096, 'Width must not exceed 4096')
    .optional()
    .default(1024),

  height: z
    .number()
    .int()
    .min(256, 'Height must be at least 256')
    .max(4096, 'Height must not exceed 4096')
    .optional()
    .default(1024),

  aspectRatio: z
    .string()
    .trim()
    .regex(/^\d+:\d+$/, 'Invalid aspect ratio format (e.g., 16:9)')
    .max(10)
    .optional(),

  quality: z
    .enum(['draft', 'standard', 'high', 'ultra'])
    .optional()
    .default('standard'),

  promptConfig: z
    .record(z.any())
    .optional(),
});

export const getImagesSchema = z.object({
  limit: z
    .number()
    .int()
    .min(1)
    .max(100)
    .optional()
    .default(20),

  offset: z
    .number()
    .int()
    .min(0)
    .optional()
    .default(0),

  provider: z
    .enum(['FLUX', 'MIDJOURNEY', 'GEMINI', 'KLING'])
    .optional(),
});

export type GenerateImageInput = z.infer<typeof generateImageSchema>;
export type GetImagesInput = z.infer<typeof getImagesSchema>;
