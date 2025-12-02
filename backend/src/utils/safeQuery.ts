/**
 * Safe Query Utilities
 * 
 * Helpers for ensuring all database queries include proper authorization filters.
 * 
 * @module utils/safeQuery
 */

import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

// ============================================
// TYPES
// ============================================

type ResourceType = 'image' | 'video' | 'template' | 'job' | 'collection' | 'promptHistory';

// ============================================
// SAFE QUERY HELPERS
// ============================================

/**
 * Finds a single image ensuring it belongs to the user.
 */
export async function findUserImage(userId: string, imageId: string) {
  return prisma.image.findFirst({
    where: { id: imageId, userId }
  });
}

/**
 * Finds user's images with filters.
 */
export async function findUserImages(
  userId: string,
  options?: {
    where?: Prisma.ImageWhereInput;
    orderBy?: Prisma.ImageOrderByWithRelationInput;
    take?: number;
    skip?: number;
  }
) {
  return prisma.image.findMany({
    where: { ...options?.where, userId },
    orderBy: options?.orderBy,
    take: options?.take,
    skip: options?.skip
  });
}

/**
 * Finds a single video ensuring it belongs to the user.
 */
export async function findUserVideo(userId: string, videoId: string) {
  return prisma.video.findFirst({
    where: { id: videoId, userId }
  });
}

/**
 * Finds user's videos with filters.
 */
export async function findUserVideos(
  userId: string,
  options?: {
    where?: Prisma.VideoWhereInput;
    orderBy?: Prisma.VideoOrderByWithRelationInput;
    take?: number;
    skip?: number;
  }
) {
  return prisma.video.findMany({
    where: { ...options?.where, userId },
    orderBy: options?.orderBy,
    take: options?.take,
    skip: options?.skip
  });
}

/**
 * Finds a single template ensuring it belongs to the user.
 */
export async function findUserTemplate(userId: string, templateId: string) {
  return prisma.template.findFirst({
    where: { id: templateId, userId }
  });
}

/**
 * Finds user's templates with filters.
 */
export async function findUserTemplates(
  userId: string,
  options?: {
    where?: Prisma.TemplateWhereInput;
    orderBy?: Prisma.TemplateOrderByWithRelationInput;
    take?: number;
    skip?: number;
  }
) {
  return prisma.template.findMany({
    where: { ...options?.where, userId },
    orderBy: options?.orderBy,
    take: options?.take,
    skip: options?.skip
  });
}

/**
 * Finds a single job ensuring it belongs to the user.
 */
export async function findUserJob(userId: string, jobId: string) {
  return prisma.job.findFirst({
    where: { id: jobId, userId }
  });
}

/**
 * Finds user's jobs with filters.
 */
export async function findUserJobs(
  userId: string,
  options?: {
    where?: Prisma.JobWhereInput;
    orderBy?: Prisma.JobOrderByWithRelationInput;
    take?: number;
    skip?: number;
  }
) {
  return prisma.job.findMany({
    where: { ...options?.where, userId },
    orderBy: options?.orderBy,
    take: options?.take,
    skip: options?.skip
  });
}

/**
 * Validates ownership of multiple images.
 */
export async function validateImageOwnership(
  userId: string,
  imageIds: string[]
): Promise<{ valid: boolean; invalidIds: string[] }> {
  if (imageIds.length === 0) {
    return { valid: true, invalidIds: [] };
  }

  const ownedImages = await prisma.image.findMany({
    where: { id: { in: imageIds }, userId },
    select: { id: true }
  });

  const ownedIds = new Set(ownedImages.map(img => img.id));
  const invalidIds = imageIds.filter(id => !ownedIds.has(id));

  return { valid: invalidIds.length === 0, invalidIds };
}

/**
 * Validates ownership of multiple videos.
 */
export async function validateVideoOwnership(
  userId: string,
  videoIds: string[]
): Promise<{ valid: boolean; invalidIds: string[] }> {
  if (videoIds.length === 0) {
    return { valid: true, invalidIds: [] };
  }

  const ownedVideos = await prisma.video.findMany({
    where: { id: { in: videoIds }, userId },
    select: { id: true }
  });

  const ownedIds = new Set(ownedVideos.map(v => v.id));
  const invalidIds = videoIds.filter(id => !ownedIds.has(id));

  return { valid: invalidIds.length === 0, invalidIds };
}

/**
 * Validates ownership of multiple templates.
 */
export async function validateTemplateOwnership(
  userId: string,
  templateIds: string[]
): Promise<{ valid: boolean; invalidIds: string[] }> {
  if (templateIds.length === 0) {
    return { valid: true, invalidIds: [] };
  }

  const ownedTemplates = await prisma.template.findMany({
    where: { id: { in: templateIds }, userId },
    select: { id: true }
  });

  const ownedIds = new Set(ownedTemplates.map(t => t.id));
  const invalidIds = templateIds.filter(id => !ownedIds.has(id));

  return { valid: invalidIds.length === 0, invalidIds };
}

/**
 * Generic ownership validation.
 */
export async function validateBulkOwnership(
  type: ResourceType,
  userId: string,
  resourceIds: string[]
): Promise<{ valid: boolean; invalidIds: string[] }> {
  switch (type) {
    case 'image':
      return validateImageOwnership(userId, resourceIds);
    case 'video':
      return validateVideoOwnership(userId, resourceIds);
    case 'template':
      return validateTemplateOwnership(userId, resourceIds);
    default:
      return { valid: false, invalidIds: resourceIds };
  }
}

/**
 * Deletes user's image after ownership verification.
 */
export async function deleteUserImage(userId: string, imageId: string): Promise<boolean> {
  const image = await prisma.image.findFirst({
    where: { id: imageId, userId }
  });

  if (!image) return false;

  await prisma.image.delete({ where: { id: imageId } });
  return true;
}

/**
 * Deletes user's video after ownership verification.
 */
export async function deleteUserVideo(userId: string, videoId: string): Promise<boolean> {
  const video = await prisma.video.findFirst({
    where: { id: videoId, userId }
  });

  if (!video) return false;

  await prisma.video.delete({ where: { id: videoId } });
  return true;
}

/**
 * Deletes user's template after ownership verification.
 */
export async function deleteUserTemplate(userId: string, templateId: string): Promise<boolean> {
  const template = await prisma.template.findFirst({
    where: { id: templateId, userId }
  });

  if (!template) return false;

  await prisma.template.delete({ where: { id: templateId } });
  return true;
}

/**
 * Bulk deletes user's images after ownership verification.
 */
export async function bulkDeleteUserImages(
  userId: string,
  imageIds: string[]
): Promise<{ deleted: number; failed: string[] }> {
  const { valid, invalidIds } = await validateImageOwnership(userId, imageIds);

  if (!valid) {
    return { deleted: 0, failed: invalidIds };
  }

  const result = await prisma.image.deleteMany({
    where: { id: { in: imageIds }, userId }
  });

  return { deleted: result.count, failed: [] };
}

export default {
  findUserImage,
  findUserImages,
  findUserVideo,
  findUserVideos,
  findUserTemplate,
  findUserTemplates,
  findUserJob,
  findUserJobs,
  validateImageOwnership,
  validateVideoOwnership,
  validateTemplateOwnership,
  validateBulkOwnership,
  deleteUserImage,
  deleteUserVideo,
  deleteUserTemplate,
  bulkDeleteUserImages
};
