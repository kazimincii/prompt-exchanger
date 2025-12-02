/**
 * ============================================
 * CLIENT-SIDE VALIDATION UTILITIES
 * ============================================
 * Uses shared Zod schemas for consistent validation
 */

import { z } from 'zod';
import {
  PromptBuilderConfigSchema,
  ImageGenerationRequestSchema,
  CreateTemplateSchema,
  CreateCollectionSchema,
} from '@shared/schemas';

export { PromptBuilderConfigSchema, ImageGenerationRequestSchema };

/**
 * Validate prompt builder config
 */
export function validatePromptConfig(data: unknown) {
  return PromptBuilderConfigSchema.safeParse(data);
}

/**
 * Validate image generation request
 */
export function validateImageRequest(data: unknown) {
  return ImageGenerationRequestSchema.safeParse(data);
}

/**
 * Validate template creation
 */
export function validateTemplate(data: unknown) {
  return CreateTemplateSchema.safeParse(data);
}

/**
 * Validate collection creation
 */
export function validateCollection(data: unknown) {
  return CreateCollectionSchema.safeParse(data);
}

/**
 * Format validation errors for display
 */
export function formatValidationErrors(error: z.ZodError): Record<string, string> {
  const formatted: Record<string, string> = {};

  error.issues.forEach((err) => {
    const path = err.path.join('.');
    formatted[path] = err.message;
  });

  return formatted;
}

/**
 * Get field error message
 */
export function getFieldError(
  errors: Record<string, string> | undefined,
  field: string
): string | undefined {
  return errors?.[field];
}
