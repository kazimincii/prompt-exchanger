/**
 * ============================================
 * SHARED ZOD SCHEMAS (Frontend + Backend)
 * ============================================
 * Type-safe input validation schemas shared between frontend and backend
 */

import { z } from 'zod';

// ============================================
// COMMON SCHEMAS
// ============================================

export const ProviderIdSchema = z.enum(['flux', 'midjourney', 'gemini', 'kling', 'replicate']);

export const AspectRatioSchema = z.enum([
  '1:1',
  '16:9',
  '9:16',
  '4:3',
  '3:4',
  '21:9',
  '9:21',
]);

export const QualitySchema = z.enum(['standard', 'hd', 'ultra']);

export const ImageFormatSchema = z.enum(['png', 'jpg', 'webp']);

// ============================================
// PROMPT BUILDER SCHEMAS
// ============================================

export const PromptBuilderConfigSchema = z.object({
  scene: z.string().optional(),
  environment: z.string().optional(),
  lighting: z.string().optional(),
  camera: z.string().optional(),
  style: z.string().optional(),
  negative: z.string().optional(),
  advanced: z.object({
    seed: z.number().int().min(0).max(4294967295).optional(),
    steps: z.number().int().min(1).max(150).optional(),
    guidanceScale: z.number().min(0).max(30).optional(),
    width: z.number().int().min(256).max(2048).optional(),
    height: z.number().int().min(256).max(2048).optional(),
  }).optional(),
});

export const PromptVariationSchema = z.object({
  id: z.string(),
  prompt: z.string().min(1).max(2000),
  negative: z.string().max(1000).optional(),
  provider: ProviderIdSchema,
  aspectRatio: AspectRatioSchema.optional(),
  quality: QualitySchema.optional(),
  seed: z.number().int().optional(),
});

// ============================================
// IMAGE GENERATION SCHEMAS
// ============================================

export const ImageGenerationRequestSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required').max(2000, 'Prompt too long'),
  negativePrompt: z.string().max(1000).optional(),
  provider: ProviderIdSchema,
  width: z.number().int().min(256).max(2048).default(1024),
  height: z.number().int().min(256).max(2048).default(1024),
  aspectRatio: AspectRatioSchema.optional(),
  quality: QualitySchema.default('standard'),
  seed: z.number().int().min(0).max(4294967295).optional(),
  steps: z.number().int().min(1).max(150).optional(),
  guidanceScale: z.number().min(0).max(30).optional(),
  style: z.string().optional(),
});

export const BatchGenerationRequestSchema = z.object({
  variations: z.array(PromptVariationSchema).min(1).max(10),
  userId: z.string().optional(), // Added on backend
});

// ============================================
// TEMPLATE SCHEMAS
// ============================================

export const TemplateVisibilitySchema = z.enum(['public', 'private', 'unlisted']);

export const TemplateCategorySchema = z.enum([
  'character',
  'landscape',
  'architecture',
  'abstract',
  'product',
  'portrait',
  'fantasy',
  'scifi',
  'nature',
  'urban',
  'other',
]);

export const CreateTemplateSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  prompt: z.string().min(1).max(2000),
  negativePrompt: z.string().max(1000).optional(),
  config: PromptBuilderConfigSchema.optional(),
  category: TemplateCategorySchema,
  tags: z.array(z.string().max(30)).max(10).optional(),
  visibility: TemplateVisibilitySchema.default('private'),
  thumbnailUrl: z.string().url().optional(),
});

export const UpdateTemplateSchema = CreateTemplateSchema.partial();

export const TemplateFilterSchema = z.object({
  category: TemplateCategorySchema.optional(),
  tags: z.array(z.string()).optional(),
  visibility: TemplateVisibilitySchema.optional(),
  search: z.string().optional(),
  sortBy: z.enum(['recent', 'popular', 'likes']).optional(),
  limit: z.number().int().min(1).max(100).default(20),
  offset: z.number().int().min(0).default(0),
});

// ============================================
// COLLECTION SCHEMAS
// ============================================

export const CreateCollectionSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().default(false),
  tags: z.array(z.string().max(30)).max(10).optional(),
});

export const UpdateCollectionSchema = CreateCollectionSchema.partial();

export const AddToCollectionSchema = z.object({
  itemType: z.enum(['template', 'image', 'generation']),
  itemId: z.string(),
});

// ============================================
// AUTH SCHEMAS
// ============================================

export const RegisterSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100)
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(30)
    .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, _ and -'),
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  totpCode: z.string().length(6).optional(), // For 2FA
});

export const ForgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const ResetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100)
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

export const Setup2FASchema = z.object({
  totpCode: z.string().length(6),
});

export const Disable2FASchema = z.object({
  totpCode: z.string().length(6),
  password: z.string().min(1),
});

// ============================================
// API KEY SCHEMAS
// ============================================

export const CreateApiKeySchema = z.object({
  name: z.string().min(1).max(100),
  scopes: z.array(z.string()).optional(),
  expiresAt: z.string().datetime().optional(),
});

export const UpdateApiKeySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
});

// ============================================
// PROFILE SCHEMAS
// ============================================

export const UpdateProfileSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_-]+$/)
    .optional(),
  bio: z.string().max(500).optional(),
  avatar: z.string().url().optional(),
  website: z.string().url().optional(),
  twitter: z.string().max(50).optional(),
  instagram: z.string().max(50).optional(),
  github: z.string().max(50).optional(),
});

// ============================================
// NOTIFICATION SCHEMAS
// ============================================

export const NotificationTypeSchema = z.enum([
  'info',
  'success',
  'warning',
  'error',
  'generation_complete',
  'generation_failed',
  'credit_low',
  'credit_added',
]);

export const CreateNotificationSchema = z.object({
  type: NotificationTypeSchema,
  title: z.string().min(1).max(200),
  message: z.string().max(1000),
  actionUrl: z.string().url().optional(),
  metadata: z.record(z.unknown()).optional(),
});

// ============================================
// ANALYTICS SCHEMAS
// ============================================

export const AnalyticsEventSchema = z.object({
  event: z.string().min(1).max(100),
  properties: z.record(z.unknown()).optional(),
  timestamp: z.string().datetime().optional(),
});

export const AnalyticsFilterSchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  event: z.string().optional(),
  groupBy: z.enum(['hour', 'day', 'week', 'month']).optional(),
});

// ============================================
// WORKFLOW SCHEMAS
// ============================================

export const WorkflowStepTypeSchema = z.enum([
  'prompt',
  'generate',
  'enhance',
  'adjust',
  'export',
]);

export const WorkflowStepSchema = z.object({
  id: z.string(),
  type: WorkflowStepTypeSchema,
  data: z.record(z.unknown()),
  timestamp: z.string().datetime(),
});

export const CreateWorkflowSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  steps: z.array(WorkflowStepSchema).min(1),
  isPublic: z.boolean().default(false),
  thumbnailUrl: z.string().url().optional(),
});

export const UpdateWorkflowSchema = CreateWorkflowSchema.partial();

// ============================================
// EXPORT TYPES (for TypeScript)
// ============================================

export type ProviderId = z.infer<typeof ProviderIdSchema>;
export type AspectRatio = z.infer<typeof AspectRatioSchema>;
export type Quality = z.infer<typeof QualitySchema>;
export type ImageFormat = z.infer<typeof ImageFormatSchema>;
export type PromptBuilderConfig = z.infer<typeof PromptBuilderConfigSchema>;
export type PromptVariation = z.infer<typeof PromptVariationSchema>;
export type ImageGenerationRequest = z.infer<typeof ImageGenerationRequestSchema>;
export type BatchGenerationRequest = z.infer<typeof BatchGenerationRequestSchema>;
export type TemplateVisibility = z.infer<typeof TemplateVisibilitySchema>;
export type TemplateCategory = z.infer<typeof TemplateCategorySchema>;
export type CreateTemplate = z.infer<typeof CreateTemplateSchema>;
export type UpdateTemplate = z.infer<typeof UpdateTemplateSchema>;
export type TemplateFilter = z.infer<typeof TemplateFilterSchema>;
export type CreateCollection = z.infer<typeof CreateCollectionSchema>;
export type UpdateCollection = z.infer<typeof UpdateCollectionSchema>;
export type AddToCollection = z.infer<typeof AddToCollectionSchema>;
export type Register = z.infer<typeof RegisterSchema>;
export type Login = z.infer<typeof LoginSchema>;
export type ForgotPassword = z.infer<typeof ForgotPasswordSchema>;
export type ResetPassword = z.infer<typeof ResetPasswordSchema>;
export type Setup2FA = z.infer<typeof Setup2FASchema>;
export type Disable2FA = z.infer<typeof Disable2FASchema>;
export type CreateApiKey = z.infer<typeof CreateApiKeySchema>;
export type UpdateApiKey = z.infer<typeof UpdateApiKeySchema>;
export type UpdateProfile = z.infer<typeof UpdateProfileSchema>;
export type NotificationType = z.infer<typeof NotificationTypeSchema>;
export type CreateNotification = z.infer<typeof CreateNotificationSchema>;
export type AnalyticsEvent = z.infer<typeof AnalyticsEventSchema>;
export type AnalyticsFilter = z.infer<typeof AnalyticsFilterSchema>;
export type WorkflowStepType = z.infer<typeof WorkflowStepTypeSchema>;
export type WorkflowStep = z.infer<typeof WorkflowStepSchema>;
export type CreateWorkflow = z.infer<typeof CreateWorkflowSchema>;
export type UpdateWorkflow = z.infer<typeof UpdateWorkflowSchema>;
