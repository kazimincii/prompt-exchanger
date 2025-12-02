/**
 * ===================================
 * SHARED VALIDATION SCHEMAS
 * ===================================
 * Zod schemas shared between frontend and backend
 * Can be imported in both Next.js and Express
 */

import { z } from 'zod';

// ============================================
// COMMON ENUMS
// ============================================

export const ProviderEnum = z.enum(['flux', 'midjourney', 'gemini', 'kling']);
export const QualityEnum = z.enum(['standard', 'hd', 'ultra']);
export const AspectRatioEnum = z.enum(['1:1', '16:9', '9:16', '4:3', '3:4', '21:9']);
export const AssistantModeEnum = z.enum([
  'optimize',
  'negative',
  'style',
  'camera',
  'lens',
  'rewrite',
  'shorten',
  'elaborate',
  'translate',
]);

// ============================================
// USER SCHEMAS
// ============================================

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  name: z.string().min(2, 'Name must be at least 2 characters').max(100).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  bio: z.string().max(500).optional(),
  avatarUrl: z.string().url().optional(),
});

// ============================================
// PROMPT BUILDER SCHEMAS
// ============================================

export const promptBuilderSchema = z.object({
  prompt: z
    .string()
    .min(10, 'Prompt must be at least 10 characters')
    .max(2000, 'Prompt cannot exceed 2000 characters'),
  negativePrompt: z.string().max(1000).optional(),
  provider: ProviderEnum,
  width: z.number().int().min(256).max(2048),
  height: z.number().int().min(256).max(2048),
  aspectRatio: AspectRatioEnum.optional(),
  quality: QualityEnum,
  seed: z.number().int().min(0).max(2147483647).optional(),
  steps: z.number().int().min(1).max(150),
  guidanceScale: z.number().min(1).max(20),
  style: z.string().max(100).optional(),
});

// ============================================
// IMAGE SCHEMAS
// ============================================

export const updateImageSchema = z.object({
  isPublic: z.boolean().optional(),
  tags: z.array(z.string().max(30)).max(20).optional(),
  title: z.string().max(200).optional(),
  description: z.string().max(1000).optional(),
});

// ============================================
// TEMPLATE SCHEMAS
// ============================================

export const templateSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters').max(100),
  description: z.string().max(500).optional(),
  prompt: z.string().min(10).max(2000),
  negativePrompt: z.string().max(1000).optional(),
  provider: ProviderEnum,
  category: z.string().max(50).optional(),
  tags: z.array(z.string().max(30)).max(10).optional(),
  isPublic: z.boolean().default(false),
  config: z.record(z.any()).optional(),
});

// ============================================
// COLLECTION SCHEMAS
// ============================================

export const collectionSchema = z.object({
  name: z.string().min(3).max(100),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().default(false),
  tags: z.array(z.string().max(30)).max(10).optional(),
});

// ============================================
// AI ASSISTANT SCHEMAS
// ============================================

export const aiAssistantSchema = z.object({
  message: z.string().min(1, 'Message cannot be empty').max(2000, 'Message too long'),
  sessionId: z.string().uuid('Invalid session ID'),
  mode: AssistantModeEnum,
  context: z
    .object({
      provider: ProviderEnum.optional(),
      aspectRatio: AspectRatioEnum.optional(),
      style: z.string().optional(),
      quality: QualityEnum.optional(),
    })
    .optional(),
  language: z.enum(['tr', 'en', 'auto']).default('auto'),
});

// ============================================
// BATCH GENERATION SCHEMA
// ============================================

export const batchGenerationSchema = z.object({
  prompt: z.string().min(10).max(2000),
  negativePrompt: z.string().max(1000).optional(),
  variations: z
    .array(
      z.object({
        provider: ProviderEnum,
        aspectRatio: AspectRatioEnum.optional(),
        quality: QualityEnum.optional(),
        seed: z.number().int().optional(),
      })
    )
    .min(1, 'At least one variation required')
    .max(10, 'Maximum 10 variations allowed'),
});

// ============================================
// TYPE EXPORTS
// ============================================

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type PromptBuilderInput = z.infer<typeof promptBuilderSchema>;
export type UpdateImageInput = z.infer<typeof updateImageSchema>;
export type TemplateInput = z.infer<typeof templateSchema>;
export type CollectionInput = z.infer<typeof collectionSchema>;
export type AIAssistantInput = z.infer<typeof aiAssistantSchema>;
export type BatchGenerationInput = z.infer<typeof batchGenerationSchema>;

// ============================================
// VALIDATION HELPERS
// ============================================

export function validateWithZod<T>(schema: z.ZodSchema<T>, data: unknown): {
  success: boolean;
  data?: T;
  errors?: Record<string, string[]>;
} {
  try {
    const validated = schema.parse(data);
    return { success: true, data: validated };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: Record<string, string[]> = {};

      error.errors.forEach((err) => {
        const path = err.path.join('.');
        if (!errors[path]) {
          errors[path] = [];
        }
        errors[path].push(err.message);
      });

      return { success: false, errors };
    }

    return {
      success: false,
      errors: { _general: ['Validation failed'] },
    };
  }
}

export function safeValidate<T>(schema: z.ZodSchema<T>, data: unknown): z.SafeParseReturnType<unknown, T> {
  return schema.safeParse(data);
}
