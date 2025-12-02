import { Response, NextFunction } from 'express';
import { profileService } from '../services/profile.service';
import { AuthRequest } from '../middleware/auth.middleware';

export class ProfileController {
  /**
   * GET /api/profiles/:username
   * Get public profile by username
   */
  async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { username } = req.params;
      const currentUserId = req.user?.userId;

      const profile = await profileService.getProfile(username, currentUserId);
      res.json({ data: profile });
    } catch (error) {
      if (error instanceof Error && error.message === 'User not found') {
        return res.status(404).json({ error: 'User not found' });
      }
      next(error);
    }
  }

  /**
   * GET /api/profiles/:username/portfolio
   * Get user's public images
   */
  async getPortfolio(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { username } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const result = await profileService.getPortfolio(username, limit, offset);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/profiles/:username/prompts
   * Get user's shared prompts
   */
  async getSharedPrompts(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { username } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const result = await profileService.getSharedPrompts(username, limit, offset);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/profiles/:username/follow
   * Follow a user
   */
  async followUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { username } = req.params;
      const followerId = req.user?.userId;

      if (!followerId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      await profileService.followUser(followerId, username);
      res.json({ message: `You are now following ${username}` });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Cannot follow yourself') {
          return res.status(400).json({ error: error.message });
        }
        if (error.message === 'User not found') {
          return res.status(404).json({ error: error.message });
        }
      }
      next(error);
    }
  }

  /**
   * DELETE /api/profiles/:username/follow
   * Unfollow a user
   */
  async unfollowUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { username } = req.params;
      const followerId = req.user?.userId;

      if (!followerId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      await profileService.unfollowUser(followerId, username);
      res.json({ message: `You have unfollowed ${username}` });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/profiles/me
   * Update current user's profile
   */
  async updateMyProfile(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { firstName, lastName, avatar, bio } = req.body;
      
      const updatedUser = await profileService.updateProfile(userId, {
        firstName,
        lastName,
        avatar,
        bio
      });

      res.json({
        message: 'Profile updated successfully',
        data: updatedUser
      });
    } catch (error) {
      next(error);
    }
  }
}

export const profileController = new ProfileController();
