import { z } from 'zod';

// ============================================
// VIDEO GENERATION VALIDATION SCHEMAS
// ============================================

export const generateVideoSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(3, 'Prompt must be at least 3 characters')
    .max(5000, 'Prompt must not exceed 5000 characters'),

  provider: z.enum(['runway', 'pika', 'sora'], {
    errorMap: () => ({ message: 'Invalid video provider. Must be one of: runway, pika, sora' }),
  }),

  duration: z
    .number()
    .int()
    .min(2, 'Duration must be at least 2 seconds')
    .max(60, 'Duration must not exceed 60 seconds')
    .optional()
    .default(4),

  resolution: z
    .enum(['720p', '1080p', '4k'])
    .optional()
    .default('1080p'),

  fps: z
    .number()
    .int()
    .min(15, 'FPS must be at least 15')
    .max(60, 'FPS must not exceed 60')
    .optional()
    .default(24),

  aspectRatio: z
    .string()
    .trim()
    .regex(/^\d+:\d+$/, 'Invalid aspect ratio format (e.g., 16:9)')
    .max(10)
    .optional()
    .default('16:9'),

  style: z
    .enum(['realistic', 'animated', 'cinematic', 'artistic'])
    .optional(),

  motionAmount: z
    .enum(['low', 'medium', 'high'])
    .optional()
    .default('medium'),

  seed: z
    .number()
    .int()
    .min(0)
    .max(2147483647)
    .optional(),

  negativePrompt: z
    .string()
    .trim()
    .max(2000)
    .optional(),
});

export const getVideosSchema = z.object({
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
    .enum(['runway', 'pika', 'sora'])
    .optional(),

  status: z
    .enum(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'])
    .optional(),

  sortBy: z
    .enum(['createdAt', 'duration', 'provider'])
    .optional()
    .default('createdAt'),

  sortOrder: z
    .enum(['asc', 'desc'])
    .optional()
    .default('desc'),
});

export const videoIdSchema = z.object({
  id: z.string().uuid('Invalid video ID format'),
});

export type GenerateVideoInput = z.infer<typeof generateVideoSchema>;
export type GetVideosInput = z.infer<typeof getVideosSchema>;
export type VideoIdInput = z.infer<typeof videoIdSchema>;
