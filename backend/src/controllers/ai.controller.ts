// backend/src/controllers/ai.controller.ts
import { Request, Response, NextFunction } from 'express';
import { AIService } from '../services/ai/ai.service';
import { promptEnhancerService } from '../services/promptEnhancer.service';
import { aiAssistant, AssistantMode } from '../services/ai/aiAssistant.service';

export const getPromptSuggestions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { prompt, context } = req.body;
    const suggestions = await AIService.getSuggestions(prompt, context);
    res.status(200).json({ data: suggestions });
  } catch (error) {
    next(error);
  }
};

export const enhancePrompt = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { prompt, style, aspectRatio, mood, options } = req.body;
    const result = await promptEnhancerService.enhancePrompt({
      prompt,
      style,
      aspectRatio,
      mood,
      options,
    });
    res.status(200).json({ 
      success: true,
      data: {
        enhanced: result.enhancedPrompt,
        additions: result.addedKeywords,
        reasoning: result.reasoning,
        suggestions: result.suggestions,
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getNegativeCategories = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    // Return basic categories for now
    const categories = ['general', 'quality', 'artifacts', 'anatomy', 'style'];
    res.status(200).json({ 
      success: true,
      data: categories 
    });
  } catch (error) {
    next(error);
  }
};

export const getNegativePrompts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { customExclusions } = req.body;
    // Return basic negative prompts
    const negativePrompts = [
      'blurry', 'low quality', 'bad anatomy', 'deformed', 'ugly',
      ...(customExclusions || [])
    ];
    res.status(200).json({
      success: true,
      data: { negativePrompt: negativePrompts.join(', ') }
    });
  } catch (error) {
    next(error);
  }
};

// ============================================
// ENHANCED AI ASSISTANT ENDPOINTS
// ============================================

/**
 * Get AI chat suggestions with multi-turn context
 */
export const getChatSuggestion = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { message, sessionId, mode, context, language } = req.body;
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!message || !sessionId) {
      return res.status(400).json({ error: 'Message and sessionId are required' });
    }

    const result = await aiAssistant.getSuggestion({
      message,
      sessionId,
      userId,
      mode: mode as AssistantMode || 'optimize',
      context,
      language,
    });

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Translate prompt
 */
export const translatePrompt = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { prompt, targetLanguage } = req.body;

    if (!prompt || !targetLanguage) {
      return res.status(400).json({ error: 'Prompt and targetLanguage are required' });
    }

    const translated = await aiAssistant.translatePrompt(prompt, targetLanguage);

    res.status(200).json({
      success: true,
      data: { translated },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Clear chat history
 */
export const clearChatHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { sessionId } = req.params;
    const userId = (req as any).user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    await aiAssistant.clearHistory(sessionId, userId);

    res.status(200).json({
      success: true,
      message: 'Chat history cleared',
    });
  } catch (error) {
    next(error);
  }
};
