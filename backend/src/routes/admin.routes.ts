import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

const router = Router();

// All admin routes require authentication and ADMIN role
router.use(authenticate);
router.use(requireRole('ADMIN'));

// Dashboard statistics
router.get('/stats', (req, res) => adminController.getStats(req, res));

// User management
router.get('/users', (req, res) => adminController.getUsers(req, res));
router.patch('/users/:userId/status', (req, res) => adminController.updateUserStatus(req, res));
router.patch('/users/:userId/role', (req, res) => adminController.updateUserRole(req, res));
router.delete('/users/:userId', (req, res) => adminController.deleteUser(req, res));

// Template management
router.get('/templates', (req, res) => adminController.getTemplates(req, res));
router.patch('/templates/:templateId/status', (req, res) => adminController.updateTemplateStatus(req, res));
router.delete('/templates/:templateId', (req, res) => adminController.deleteTemplate(req, res));

export default router;
