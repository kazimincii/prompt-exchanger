import { Router } from 'express';
import { profileController } from '../controllers/profile.controller';
import { authenticate, optionalAuthenticate } from '../middleware/auth.middleware';

const router = Router();

// Public routes (some with optional auth for "isFollowing" check)
router.get('/:username', optionalAuthenticate, profileController.getProfile);
router.get('/:username/portfolio', optionalAuthenticate, profileController.getPortfolio);
router.get('/:username/prompts', optionalAuthenticate, profileController.getSharedPrompts);

// Protected routes
router.post('/:username/follow', authenticate, profileController.followUser);
router.delete('/:username/follow', authenticate, profileController.unfollowUser);
router.patch('/me', authenticate, profileController.updateMyProfile);

export default router;
