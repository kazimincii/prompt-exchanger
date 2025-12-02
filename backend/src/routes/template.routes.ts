import { Router } from 'express';
import { 
  createTemplate, 
  getTemplates, 
  getTemplateById, 
  updateTemplate, 
  deleteTemplate 
} from '../controllers/template.controller';
import { authenticateToken, optionalAuth } from '../middleware/auth.middleware';

const router = Router();

// Public routes (with optional auth for personalization)
router.get('/', optionalAuth, getTemplates);
router.get('/:id', optionalAuth, getTemplateById);

// Protected routes
router.post('/', authenticateToken, createTemplate);
router.put('/:id', authenticateToken, updateTemplate);
router.delete('/:id', authenticateToken, deleteTemplate);

export default router;
