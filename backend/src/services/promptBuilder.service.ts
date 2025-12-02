import { PrismaClient } from '@prisma/client';
import { 
  getPaginationParams, 
  buildWhereClause, 
  withRetry 
} from '../utils/queryOptimization';

const prisma = new PrismaClient();

// ============================================
// TYPES
// ============================================

export interface PromptConfig {
  scene?: {
    type?: string;
    setting?: string;
    timeOfDay?: string;
    weather?: string;
  };
  environment?: {
    location?: string;
    atmosphere?: string;
    details?: string[];
  };
  lighting?: {
    type?: string;
    intensity?: string;
    direction?: string;
    colorTemp?: string;
  };
  camera?: {
    angle?: string;
    distance?: string;
    lens?: string;
    composition?: string;
  };
  subjects?: Array<{
    type?: string;
    description?: string;
    position?: string;
    pose?: string;
    details?: string;
  }>;
  style?: {
    artStyle?: string;
    mood?: string;
    colorPalette?: string;
    renderEngine?: string;
    artists?: string[];
  };
  technical?: {
    quality?: string;
    resolution?: string;
    details?: string;
  };
}

export type Provider = 'FLUX' | 'MIDJOURNEY' | 'GEMINI' | 'KLING';

export interface GeneratePromptInput {
  config: PromptConfig;
  provider: Provider;
  userId?: string;
  saveToHistory?: boolean;
}

export interface SaveTemplateInput {
  userId: string;
  name: string;
  description?: string;
  category: string;
  config: PromptConfig;
  provider: Provider;
  tags?: string[];
  isPublic?: boolean;
}

// ============================================
// PROMPT BUILDER SERVICE
// ============================================

export class PromptBuilderService {
  /**
   * Generate prompt text from configuration
   */
  async generatePrompt(input: GeneratePromptInput): Promise<string> {
    const { config, provider, userId, saveToHistory = true } = input;

    // Generate base prompt
    let prompt = this.buildBasePrompt(config);

    // Apply provider-specific formatting
    prompt = this.formatForProvider(prompt, config, provider);

    // Save to history if user is logged in
    if (userId && saveToHistory) {
      await prisma.promptHistory.create({
        data: {
          userId,
          config: config as any,
          provider,
          generatedPrompt: prompt,
        },
      });
    }

    return prompt;
  }

  /**
   * Build base prompt from configuration
   */
  private buildBasePrompt(config: PromptConfig): string {
    const parts: string[] = [];

    // Subjects
    if (config.subjects && config.subjects.length > 0) {
      const subjectParts = config.subjects.map((subject) => {
        const desc = [
          subject.description,
          subject.pose,
          subject.details,
        ].filter(Boolean).join(', ');
        return desc;
      });
      parts.push(subjectParts.join(', '));
    }

    // Scene
    if (config.scene) {
      const sceneParts = [
        config.scene.setting,
        config.scene.type,
        config.scene.timeOfDay,
        config.scene.weather,
      ].filter(Boolean);
      if (sceneParts.length > 0) {
        parts.push(sceneParts.join(', '));
      }
    }

    // Environment
    if (config.environment) {
      const envParts = [
        config.environment.location,
        config.environment.atmosphere,
        ...(config.environment.details || []),
      ].filter(Boolean);
      if (envParts.length > 0) {
        parts.push(envParts.join(', '));
      }
    }

    // Lighting
    if (config.lighting) {
      const lightParts = [
        config.lighting.type && `${config.lighting.type} lighting`,
        config.lighting.intensity,
        config.lighting.direction,
        config.lighting.colorTemp,
      ].filter(Boolean);
      if (lightParts.length > 0) {
        parts.push(lightParts.join(', '));
      }
    }

    // Camera
    if (config.camera) {
      const cameraParts = [
        config.camera.angle,
        config.camera.distance && `${config.camera.distance} shot`,
        config.camera.lens,
        config.camera.composition,
      ].filter(Boolean);
      if (cameraParts.length > 0) {
        parts.push(cameraParts.join(', '));
      }
    }

    // Style
    if (config.style) {
      const styleParts = [
        config.style.artStyle,
        config.style.mood,
        config.style.colorPalette,
        config.style.renderEngine,
        ...(config.style.artists || []).map(artist => `style of ${artist}`),
      ].filter(Boolean);
      if (styleParts.length > 0) {
        parts.push(styleParts.join(', '));
      }
    }

    // Technical
    if (config.technical) {
      const techParts = [
        config.technical.quality,
        config.technical.resolution,
        config.technical.details,
      ].filter(Boolean);
      if (techParts.length > 0) {
        parts.push(techParts.join(', '));
      }
    }

    return parts.join(', ');
  }

  /**
   * Format prompt for specific provider
   */
  private formatForProvider(
    basePrompt: string,
    config: PromptConfig,
    provider: Provider
  ): string {
    switch (provider) {
      case 'MIDJOURNEY':
        return this.formatMidjourney(basePrompt, config);
      case 'FLUX':
        return this.formatFlux(basePrompt, config);
      case 'GEMINI':
        return this.formatGemini(basePrompt, config);
      case 'KLING':
        return this.formatKling(basePrompt, config);
      default:
        return basePrompt;
    }
  }

  /**
   * Midjourney format: prompt --ar 16:9 --style raw --v 6
   */
  private formatMidjourney(prompt: string, config: PromptConfig): string {
    const params: string[] = [];

    // Aspect ratio (default 16:9)
    params.push('--ar 16:9');

    // Version
    params.push('--v 6');

    // Quality
    if (config.technical?.quality?.includes('high')) {
      params.push('--q 2');
    }

    // Style
    if (config.style?.artStyle?.includes('photorealistic')) {
      params.push('--style raw');
    }

    return `${prompt} ${params.join(' ')}`;
  }

  /**
   * FLUX format: natural language, detailed description
   */
  private formatFlux(prompt: string, _config: PromptConfig): string {
    // FLUX works best with natural language
    return prompt;
  }

  /**
   * Gemini format: descriptive, natural language
   */
  private formatGemini(prompt: string, _config: PromptConfig): string {
    // Gemini works best with clear, descriptive prompts
    return prompt;
  }

  /**
   * Kling format: video-focused descriptors
   */
  private formatKling(prompt: string, config: PromptConfig): string {
    // Add video-specific descriptors
    const videoParts: string[] = [prompt];

    if (config.camera) {
      videoParts.push('smooth camera movement');
    }

    if (config.lighting) {
      videoParts.push('cinematic lighting');
    }

    return videoParts.join(', ');
  }

  /**
   * Get user's prompt history with optimized pagination
   */
  async getPromptHistory(userId: string, limit = 20, page = 1) {
    return await withRetry(async () => {
      const { skip, take } = getPaginationParams({ page, limit });
      const where = buildWhereClause({ userId });
      
      const [data, total] = await Promise.all([
        prisma.promptHistory.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          include: {
            image: true,
            video: true,
          },
          skip,
          take,
        }),
        prisma.promptHistory.count({ where })
      ]);
      
      return {
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
          hasNext: page < Math.ceil(total / limit),
          hasPrev: page > 1
        }
      };
    }, 3, 1000);
  }

  /**
   * Save template
   */
  async saveTemplate(input: SaveTemplateInput) {
    const template = await prisma.template.create({
      data: {
        userId: input.userId,
        name: input.name,
        description: input.description,
        category: input.category,
        config: input.config as any,
        provider: input.provider,
        tags: input.tags || [],
        isPublic: input.isPublic || false,
        isPreset: false,
      },
    });

    return template;
  }

  /**
   * Get user's templates
   */
  async getUserTemplates(userId: string) {
    return prisma.template.findMany({
      where: {
        OR: [
          { userId },
          { isPublic: true },
          { isPreset: true },
        ],
      },
      orderBy: [
        { isPreset: 'desc' },
        { createdAt: 'desc' },
      ],
    });
  }

  /**
   * Get template by ID
   */
  async getTemplate(templateId: string, userId?: string) {
    const template = await prisma.template.findUnique({
      where: { id: templateId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!template) {
      throw new Error('Template not found');
    }

    // Check access
    if (!template.isPublic && !template.isPreset && template.userId !== userId) {
      throw new Error('Access denied');
    }

    return template;
  }

  /**
   * Update template
   */
  async updateTemplate(
    templateId: string,
    userId: string,
    data: Partial<SaveTemplateInput>
  ) {
    // Check ownership
    const template = await prisma.template.findUnique({
      where: { id: templateId },
    });

    if (!template || template.userId !== userId) {
      throw new Error('Access denied');
    }

    return prisma.template.update({
      where: { id: templateId },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.category && { category: data.category }),
        ...(data.config && { config: data.config as any }),
        ...(data.provider && { provider: data.provider }),
        ...(data.tags && { tags: data.tags }),
        ...(data.isPublic !== undefined && { isPublic: data.isPublic }),
      },
    });
  }

  /**
   * Delete template
   */
  async deleteTemplate(templateId: string, userId: string) {
    // Check ownership
    const template = await prisma.template.findUnique({
      where: { id: templateId },
    });

    if (!template || template.userId !== userId) {
      throw new Error('Access denied');
    }

    await prisma.template.delete({
      where: { id: templateId },
    });

    return { success: true };
  }

  /**
   * Increment template usage count
   */
  async incrementTemplateUsage(templateId: string) {
    await prisma.template.update({
      where: { id: templateId },
      data: {
        usageCount: { increment: 1 },
      },
    });
  }
}

export const promptBuilderService = new PromptBuilderService();
