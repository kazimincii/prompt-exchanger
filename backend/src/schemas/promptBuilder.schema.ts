import { z } from 'zod';

// ============================================
// PROMPT BUILDER VALIDATION SCHEMAS
// ============================================

// Subject schema
const subjectSchema = z.object({
  type: z.string().trim().max(50),
  description: z.string().trim().max(500).optional(),
  position: z.string().trim().max(100).optional(),
  pose: z.string().trim().max(100).optional(),
  details: z.string().trim().max(500).optional(),
});

// Style schema
const styleSchema = z.object({
  artists: z.array(z.string().trim().max(100)).max(10).optional(),
  renderEngine: z.string().trim().max(100).optional(),
});

// Prompt config schema
const promptConfigSchema = z.object({
  // Scene
  sceneType: z.string().trim().max(100).optional(),
  sceneSetting: z.string().trim().max(1000).optional(),
  timeOfDay: z.string().trim().max(50).optional(),
  weather: z.string().trim().max(50).optional(),

  // Environment
  location: z.string().trim().max(500).optional(),
  atmosphere: z.string().trim().max(500).optional(),
  environmentDetails: z.array(z.string().trim().max(200)).max(20).optional(),

  // Lighting
  lightingType: z.string().trim().max(100).optional(),
  intensity: z.string().trim().max(50).optional(),
  direction: z.string().trim().max(50).optional(),
  colorTemperature: z.string().trim().max(50).optional(),

  // Camera
  cameraAngle: z.string().trim().max(100).optional(),
  cameraDistance: z.string().trim().max(50).optional(),
  lens: z.string().trim().max(100).optional(),
  composition: z.string().trim().max(100).optional(),

  // Subjects
  subjects: z.array(subjectSchema).max(10).optional(),

  // Style
  artStyle: z.string().trim().max(100).optional(),
  mood: z.string().trim().max(100).optional(),
  colorPalette: z.string().trim().max(200).optional(),
  style: styleSchema.optional(),

  // Technical
  quality: z.string().trim().max(50).optional(),
  resolution: z.string().trim().max(50).optional(),
  detailLevel: z.string().trim().max(50).optional(),
});

export const generatePromptSchema = z.object({
  config: promptConfigSchema,
  provider: z.enum(['FLUX', 'MIDJOURNEY', 'GEMINI', 'KLING'], {
    errorMap: () => ({ message: 'Invalid provider' }),
  }),
  saveToHistory: z.boolean().optional().default(false),
});

export const saveTemplateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Template name is required')
    .max(100, 'Template name must not exceed 100 characters'),

  description: z
    .string()
    .trim()
    .max(500, 'Description must not exceed 500 characters')
    .optional(),

  category: z.enum([
    'LANDSCAPE',
    'URBAN',
    'FANTASY',
    'PRODUCT',
    'PORTRAIT',
    'ABSTRACT',
    'OTHER',
  ]),

  config: promptConfigSchema,

  provider: z.enum(['FLUX', 'MIDJOURNEY', 'GEMINI', 'KLING']),

  tags: z
    .array(z.string().trim().max(50))
    .max(10, 'Maximum 10 tags allowed')
    .optional(),

  isPublic: z.boolean().optional().default(false),

  thumbnail: z
    .string()
    .trim()
    .max(500)
    .url('Invalid thumbnail URL')
    .optional(),
});

export const updateTemplateSchema = saveTemplateSchema.partial();

export type PromptConfig = z.infer<typeof promptConfigSchema>;
export type GeneratePromptInput = z.infer<typeof generatePromptSchema>;
export type SaveTemplateInput = z.infer<typeof saveTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;
