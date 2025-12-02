/**
 * Generation Schemas
 * 
 * Zod validation schemas for image/video generation endpoints.
 * 
 * @module schemas/generate
 */

import { z } from 'zod';

/**
 * Image generation schema
 */
export const imageGenerationSchema = z.object({
  prompt: z.string()
    .trim()
    .min(1, 'Prompt is required')
    .max(2000, 'Prompt too long'),
  negativePrompt: z.string()
    .trim()
    .max(1000, 'Negative prompt too long')
    .optional(),
  provider: z.enum(['flux', 'midjourney', 'dalle', 'stable-diffusion'])
    .default('flux'),
  model: z.string().max(100).optional(),
  width: z.number().int().min(256).max(2048).optional(),
  height: z.number().int().min(256).max(2048).optional(),
  steps: z.number().int().min(1).max(150).optional(),
  seed: z.number().int().optional(),
  aspectRatio: z.string().max(20).optional()
});

/**
 * Video generation schema
 */
export const videoGenerationSchema = z.object({
  prompt: z.string()
    .trim()
    .min(1, 'Prompt is required')
    .max(2000, 'Prompt too long'),
  negativePrompt: z.string()
    .trim()
    .max(1000, 'Negative prompt too long')
    .optional(),
  provider: z.enum(['kling', 'runway', 'pika'])
    .default('kling'),
  model: z.string().max(100).optional(),
  duration: z.number().int().min(1).max(60).optional(),
  fps: z.number().int().min(12).max(60).optional(),
  width: z.number().int().min(256).max(1920).optional(),
  height: z.number().int().min(256).max(1080).optional(),
  sourceImageUrl: z.string().url().optional()
});

/**
 * Enhancement schema (upscale, background removal)
 */
export const enhancementSchema = z.object({
  imageUrl: z.string().url('Invalid image URL'),
  type: z.enum(['upscale', 'background-removal', 'enhance']),
  scale: z.number().min(1).max(4).optional()
});

export type ImageGenerationInput = z.infer<typeof imageGenerationSchema>;
export type VideoGenerationInput = z.infer<typeof videoGenerationSchema>;
export type EnhancementInput = z.infer<typeof enhancementSchema>;
