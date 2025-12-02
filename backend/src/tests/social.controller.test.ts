/**
 * ===================================
 * SOCIAL CONTROLLER TESTS
 * ===================================
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';

// Mock Prisma
const mockPrisma = {
  user: {
    findUnique: jest.fn(),
  },
  follow: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    deleteMany: jest.fn(),
    count: jest.fn(),
  },
  image: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    update: jest.fn(),
    count: jest.fn(),
  },
  imageLike: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
  },
  imageComment: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    delete: jest.fn(),
    count: jest.fn(),
  },
  $transaction: jest.fn(),
};

jest.mock('../config/database', () => ({
  prisma: mockPrisma,
}));

// Mock logger
jest.mock('../utils/logger', () => ({
  logger: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
  },
}));

// Mock notification service
jest.mock('../services/notification.service', () => ({
  notificationService: {
    createNotification: jest.fn(),
  },
}));

import { SocialController } from '../controllers/social.controller';

describe('SocialController', () => {
  let socialController: SocialController;
  let mockReq: Partial<AuthRequest>;
  let mockRes: Partial<Response>;

  beforeEach(() => {
    socialController = new SocialController();
    
    mockReq = {
      user: { userId: 'user-1', email: 'test@test.com' },
      params: {},
      query: {},
      body: {},
    };

    mockRes = {
      status: jest.fn().mockReturnThis() as any,
      json: jest.fn().mockReturnThis() as any,
    };

    jest.clearAllMocks();
  });

  describe('follow', () => {
    it('should return 401 if not authenticated', async () => {
      mockReq.user = undefined;
      mockReq.params = { userId: 'user-2' };

      await socialController.follow(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'Unauthorized',
        message: 'Authentication required',
      });
    });

    it('should return 400 if trying to follow self', async () => {
      mockReq.params = { userId: 'user-1' };

      await socialController.follow(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        error: 'Bad Request',
        message: 'You cannot follow yourself',
      });
    });

    it('should return 404 if target user not found', async () => {
      mockReq.params = { userId: 'user-2' };
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await socialController.follow(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('should return 409 if already following', async () => {
      mockReq.params = { userId: 'user-2' };
      mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-2' });
      mockPrisma.follow.findUnique.mockResolvedValue({ id: 'follow-1' });

      await socialController.follow(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(409);
    });
  });

  describe('unfollow', () => {
    it('should return 401 if not authenticated', async () => {
      mockReq.user = undefined;
      mockReq.params = { userId: 'user-2' };

      await socialController.unfollow(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(401);
    });

    it('should return 404 if follow relationship not found', async () => {
      mockReq.params = { userId: 'user-2' };
      mockPrisma.follow.deleteMany.mockResolvedValue({ count: 0 });

      await socialController.unfollow(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });
  });

  describe('getFollowers', () => {
    it('should return followers with pagination', async () => {
      mockReq.params = { userId: 'user-1' };
      mockReq.query = { limit: '10', offset: '0' };
      
      mockPrisma.follow.findMany.mockResolvedValue([
        { follower: { id: 'user-2', username: 'user2' } },
      ]);
      mockPrisma.follow.count.mockResolvedValue(1);

      await socialController.getFollowers(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          pagination: expect.objectContaining({
            total: 1,
            limit: 10,
            offset: 0,
          }),
        })
      );
    });
  });

  describe('getFollowing', () => {
    it('should return following users with pagination', async () => {
      mockReq.params = { userId: 'user-1' };
      mockReq.query = { limit: '10', offset: '0' };
      
      mockPrisma.follow.findMany.mockResolvedValue([
        { following: { id: 'user-2', username: 'user2' } },
      ]);
      mockPrisma.follow.count.mockResolvedValue(1);

      await socialController.getFollowing(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
        })
      );
    });
  });

  describe('likeImage', () => {
    it('should return 401 if not authenticated', async () => {
      mockReq.user = undefined;
      mockReq.params = { imageId: 'image-1' };

      await socialController.likeImage(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(401);
    });

    it('should return 404 if image not found', async () => {
      mockReq.params = { imageId: 'image-1' };
      mockPrisma.image.findUnique.mockResolvedValue(null);

      await socialController.likeImage(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('should return 409 if already liked', async () => {
      mockReq.params = { imageId: 'image-1' };
      mockPrisma.image.findUnique.mockResolvedValue({ id: 'image-1' });
      mockPrisma.imageLike.findUnique.mockResolvedValue({ id: 'like-1' });

      await socialController.likeImage(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(409);
    });
  });

  describe('unlikeImage', () => {
    it('should return 401 if not authenticated', async () => {
      mockReq.user = undefined;
      mockReq.params = { imageId: 'image-1' };

      await socialController.unlikeImage(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(401);
    });

    it('should return 404 if like not found', async () => {
      mockReq.params = { imageId: 'image-1' };
      mockPrisma.imageLike.findUnique.mockResolvedValue(null);

      await socialController.unlikeImage(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });
  });

  describe('commentOnImage', () => {
    it('should return 401 if not authenticated', async () => {
      mockReq.user = undefined;
      mockReq.params = { imageId: 'image-1' };

      await socialController.commentOnImage(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(401);
    });

    it('should return 400 if content is empty', async () => {
      mockReq.params = { imageId: 'image-1' };
      mockReq.body = { content: '' };

      await socialController.commentOnImage(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(400);
    });

    it('should return 404 if image not found', async () => {
      mockReq.params = { imageId: 'image-1' };
      mockReq.body = { content: 'Test comment' };
      mockPrisma.image.findUnique.mockResolvedValue(null);

      await socialController.commentOnImage(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });
  });

  describe('deleteComment', () => {
    it('should return 401 if not authenticated', async () => {
      mockReq.user = undefined;
      mockReq.params = { commentId: 'comment-1' };

      await socialController.deleteComment(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(401);
    });

    it('should return 404 if comment not found', async () => {
      mockReq.params = { commentId: 'comment-1' };
      mockPrisma.imageComment.findUnique.mockResolvedValue(null);

      await socialController.deleteComment(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(404);
    });

    it('should return 403 if not comment owner', async () => {
      mockReq.params = { commentId: 'comment-1' };
      mockPrisma.imageComment.findUnique.mockResolvedValue({
        id: 'comment-1',
        userId: 'user-2', // Different user
      });

      await socialController.deleteComment(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(403);
    });
  });

  describe('getActivityFeed', () => {
    it('should return 401 if not authenticated', async () => {
      mockReq.user = undefined;

      await socialController.getActivityFeed(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.status).toHaveBeenCalledWith(401);
    });

    it('should return empty feed if not following anyone', async () => {
      mockReq.query = { limit: '20', offset: '0' };
      mockPrisma.follow.findMany.mockResolvedValue([]);

      await socialController.getActivityFeed(mockReq as AuthRequest, mockRes as Response);

      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          data: [],
        })
      );
    });
  });
});
