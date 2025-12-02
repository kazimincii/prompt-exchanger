/**
 * ===================================
 * PROMPT VALIDATION SCHEMAS
 * ===================================
 * Zod schemas for prompt-related endpoints
 */

import { z } from 'zod';

// ============================================
// BASE SCHEMAS
// ============================================

const ProviderEnum = z.enum(['flux', 'midjourney', 'gemini', 'kling']);
const QualityEnum = z.enum(['standard', 'hd', 'ultra']);
const AspectRatioEnum = z.enum(['1:1', '16:9', '9:16', '4:3', '3:4', '21:9']);

// ============================================
// IMAGE GENERATION SCHEMAS
// ============================================

export const generateImageSchema = z.object({
  prompt: z.string().min(10, 'Prompt must be at least 10 characters').max(2000, 'Prompt too long'),
  negativePrompt: z.string().max(1000).optional(),
  provider: ProviderEnum.default('flux'),
  width: z.number().int().min(256).max(2048).default(1024),
  height: z.number().int().min(256).max(2048).default(1024),
  aspectRatio: AspectRatioEnum.optional(),
  quality: QualityEnum.default('standard'),
  seed: z.number().int().min(0).max(2147483647).optional(),
  steps: z.number().int().min(1).max(150).default(50),
  guidanceScale: z.number().min(1).max(20).default(7.5),
  style: z.string().max(100).optional(),
});

export type GenerateImageInput = z.infer<typeof generateImageSchema>;

// ============================================
// BATCH GENERATION SCHEMA
// ============================================

export const batchGenerationSchema = z.object({
  prompt: z.string().min(10).max(2000),
  negativePrompt: z.string().max(1000).optional(),
  variations: z.array(
    z.object({
      provider: ProviderEnum,
      aspectRatio: AspectRatioEnum.optional(),
      quality: QualityEnum.optional(),
      seed: z.number().int().optional(),
    })
  ).min(1).max(10, 'Maximum 10 variations allowed'),
});

export type BatchGenerationInput = z.infer<typeof batchGenerationSchema>;

// ============================================
// PROMPT HISTORY SCHEMAS
// ============================================

export const promptHistoryFilterSchema = z.object({
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0),
  provider: ProviderEnum.optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
  search: z.string().max(200).optional(),
});

export type PromptHistoryFilterInput = z.infer<typeof promptHistoryFilterSchema>;

// ============================================
// TEMPLATE SCHEMAS
// ============================================

export const createTemplateSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters').max(100),
  description: z.string().max(500).optional(),
  prompt: z.string().min(10).max(2000),
  negativePrompt: z.string().max(1000).optional(),
  provider: ProviderEnum,
  category: z.string().max(50).optional(),
  tags: z.array(z.string().max(30)).max(10).optional(),
  isPublic: z.boolean().default(false),
  config: z.record(z.any()).optional(),
  thumbnailUrl: z.string().url().optional(),
});

export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;

export const updateTemplateSchema = createTemplateSchema.partial();

export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;

export const templateFilterSchema = z.object({
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0),
  category: z.string().max(50).optional(),
  search: z.string().max(200).optional(),
  tags: z.array(z.string()).optional(),
  sortBy: z.enum(['popular', 'recent', 'likes']).default('recent'),
});

export type TemplateFilterInput = z.infer<typeof templateFilterSchema>;

// ============================================
// COLLECTION SCHEMAS
// ============================================

export const createCollectionSchema = z.object({
  name: z.string().min(3).max(100),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().default(false),
  tags: z.array(z.string().max(30)).max(10).optional(),
});

export type CreateCollectionInput = z.infer<typeof createCollectionSchema>;

export const updateCollectionSchema = createCollectionSchema.partial();

export const addCollectionItemSchema = z.object({
  itemId: z.string().uuid(),
  itemType: z.enum(['image', 'prompt', 'template']),
});

export type AddCollectionItemInput = z.infer<typeof addCollectionItemSchema>;

// ============================================
// AI ASSISTANT SCHEMAS
// ============================================

const AssistantModeEnum = z.enum([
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

export const aiChatSchema = z.object({
  message: z.string().min(1).max(2000),
  sessionId: z.string().uuid(),
  mode: AssistantModeEnum.default('optimize'),
  context: z.object({
    provider: ProviderEnum.optional(),
    aspectRatio: AspectRatioEnum.optional(),
    style: z.string().optional(),
    quality: QualityEnum.optional(),
  }).optional(),
  language: z.enum(['tr', 'en', 'auto']).default('auto'),
});

export type AIChatInput = z.infer<typeof aiChatSchema>;

export const translatePromptSchema = z.object({
  prompt: z.string().min(1).max(2000),
  targetLanguage: z.enum(['tr', 'en']),
});

export type TranslatePromptInput = z.infer<typeof translatePromptSchema>;

// ============================================
// EXPORT ALL SCHEMAS
// ============================================

export const promptSchemas = {
  generateImage: generateImageSchema,
  batchGeneration: batchGenerationSchema,
  promptHistory: promptHistoryFilterSchema,
  createTemplate: createTemplateSchema,
  updateTemplate: updateTemplateSchema,
  templateFilter: templateFilterSchema,
  createCollection: createCollectionSchema,
  updateCollection: updateCollectionSchema,
  addCollectionItem: addCollectionItemSchema,
  aiChat: aiChatSchema,
  translatePrompt: translatePromptSchema,
};
