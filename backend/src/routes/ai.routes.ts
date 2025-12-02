// backend/src/routes/ai.routes.ts
import { Router } from 'express';
import {
  getPromptSuggestions,
  enhancePrompt,
  getNegativePrompts,
  getNegativeCategories,
  getChatSuggestion,
  translatePrompt,
  clearChatHistory,
} from '../controllers/ai.controller';
import { validateBody } from '../middleware/validation.middleware';
import { getSuggestionsSchema, enhancePromptSchema, negativePromptSchema } from '../schemas/ai.schema';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// Prompt suggestions
router.post('/suggestions', validateBody(getSuggestionsSchema), getPromptSuggestions);

// Prompt enhancement (LLM-powered)
router.post('/enhance', validateBody(enhancePromptSchema), enhancePrompt);

// Negative prompts
router.get('/negative-prompts/categories', getNegativeCategories);
router.post('/negative-prompts', validateBody(negativePromptSchema), getNegativePrompts);

// ============================================
// ENHANCED AI ASSISTANT ROUTES
// ============================================

// Chat with AI assistant (multi-turn context)
router.post('/chat', authenticateToken, getChatSuggestion);

// Translate prompt
router.post('/translate', translatePrompt);

// Clear chat history
router.delete('/chat/:sessionId', authenticateToken, clearChatHistory);

export default router;
