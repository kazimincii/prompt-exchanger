import { Router } from 'express';
import { promptBuilderController } from '../controllers/promptBuilder.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authenticateToken);

// Prompt generation
router.post('/generate', promptBuilderController.generatePrompt.bind(promptBuilderController));

// Prompt history
router.get('/history', promptBuilderController.getPromptHistory.bind(promptBuilderController));

// Templates
router.get('/templates', promptBuilderController.getTemplates.bind(promptBuilderController));
router.get('/templates/:id', promptBuilderController.getTemplate.bind(promptBuilderController));
router.post('/templates', promptBuilderController.saveTemplate.bind(promptBuilderController));
router.put('/templates/:id', promptBuilderController.updateTemplate.bind(promptBuilderController));
router.delete('/templates/:id', promptBuilderController.deleteTemplate.bind(promptBuilderController));
router.post('/templates/:id/use', promptBuilderController.useTemplate.bind(promptBuilderController));

export default router;
