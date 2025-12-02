import { Response } from 'express';
import { prisma } from '../config/database';
import { AuthRequest } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';
import { notificationService } from '../services/notification.service';
import { NotificationType } from '@prisma/client';

export class SocialController {
  /**
   * Follow a user
   */
  async follow(req: AuthRequest, res: Response) {
    try {
      const { userId: followingId } = req.params;
      const followerId = req.user?.userId;

      if (!followerId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Authentication required',
        });
      }

      if (followerId === followingId) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'You cannot follow yourself',
        });
      }

      // Check if target user exists
      const targetUser = await prisma.user.findUnique({
        where: { id: followingId },
      });

      if (!targetUser) {
        return res.status(404).json({
          error: 'Not Found',
          message: 'User not found',
        });
      }

      // Check if already following
      const existingFollow = await prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId,
            followingId,
          },
        },
      });

      if (existingFollow) {
        return res.status(409).json({
          error: 'Conflict',
          message: 'Already following this user',
        });
      }

      // Create follow relationship
      const follow = await prisma.follow.create({
        data: {
          followerId,
          followingId,
        },
        include: {
          following: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
        },
      });

      logger.info(`User ${followerId} followed user ${followingId}`);

      // Send notification to the followed user
      try {
        const follower = await prisma.user.findUnique({
          where: { id: followerId },
          select: { username: true, avatar: true },
        });

        await notificationService.createNotification({
          userId: followingId,
          type: NotificationType.FOLLOW,
          title: 'Yeni Takipçi',
          message: `${follower?.username || 'Bir kullanıcı'} sizi takip etmeye başladı`,
          actionUrl: `/profile/${follower?.username}`,
          metadata: {
            followerId,
            followerUsername: follower?.username,
            followerAvatar: follower?.avatar,
          },
        });
      } catch (notifError) {
        // Don't fail the follow operation if notification fails
        logger.error('Failed to send follow notification:', notifError);
      }

      res.status(201).json({
        success: true,
        message: 'Successfully followed user',
        data: follow,
      });
    } catch (error: any) {
      logger.error('Follow user error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }

  /**
   * Unfollow a user
   */
  async unfollow(req: AuthRequest, res: Response) {
    try {
      const { userId: followingId } = req.params;
      const followerId = req.user?.userId;

      if (!followerId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Authentication required',
        });
      }

      // Delete follow relationship
      const deleted = await prisma.follow.deleteMany({
        where: {
          followerId,
          followingId,
        },
      });

      if (deleted.count === 0) {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Follow relationship not found',
        });
      }

      logger.info(`User ${followerId} unfollowed user ${followingId}`);

      res.json({
        success: true,
        message: 'Successfully unfollowed user',
      });
    } catch (error: any) {
      logger.error('Unfollow user error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }

  /**
   * Get user's followers
   */
  async getFollowers(req: AuthRequest, res: Response) {
    try {
      const { userId } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const [followers, total] = await Promise.all([
        prisma.follow.findMany({
          where: { followingId: userId },
          skip: offset,
          take: limit,
          include: {
            follower: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
                avatar: true,
                createdAt: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.follow.count({
          where: { followingId: userId },
        }),
      ]);

      res.json({
        success: true,
        data: followers.map((f) => f.follower),
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total,
        },
      });
    } catch (error: any) {
      logger.error('Get followers error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }

  /**
   * Get users that a user is following
   */
  async getFollowing(req: AuthRequest, res: Response) {
    try {
      const { userId } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const [following, total] = await Promise.all([
        prisma.follow.findMany({
          where: { followerId: userId },
          skip: offset,
          take: limit,
          include: {
            following: {
              select: {
                id: true,
                username: true,
                firstName: true,
                lastName: true,
                avatar: true,
                createdAt: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.follow.count({
          where: { followerId: userId },
        }),
      ]);

      res.json({
        success: true,
        data: following.map((f) => f.following),
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total,
        },
      });
    } catch (error: any) {
      logger.error('Get following error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }

  /**
   * Like an image
   */
  async likeImage(req: AuthRequest, res: Response) {
    try {
      const { imageId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Authentication required',
        });
      }

      // Check if image exists
      const image = await prisma.image.findUnique({
        where: { id: imageId },
      });

      if (!image) {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Image not found',
        });
      }

      // Check if already liked
      const existingLike = await prisma.imageLike.findUnique({
        where: {
          userId_imageId: {
            userId,
            imageId,
          },
        },
      });

      if (existingLike) {
        return res.status(409).json({
          error: 'Conflict',
          message: 'Image already liked',
        });
      }

      // Create like and update like count atomically using transaction
      const [like, updatedImage] = await prisma.$transaction([
        prisma.imageLike.create({
          data: {
            userId,
            imageId,
          },
        }),
        prisma.image.update({
          where: { id: imageId },
          data: {
            likeCount: {
              increment: 1,
            },
          },
          select: {
            id: true,
            likeCount: true,
          },
        }),
      ]);

      logger.info(`User ${userId} liked image ${imageId}, new count: ${updatedImage.likeCount}`);

      res.status(201).json({
        success: true,
        message: 'Image liked successfully',
        data: {
          ...like,
          likeCount: updatedImage.likeCount,
        },
      });
    } catch (error: any) {
      logger.error('Like image error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }

  /**
   * Unlike an image
   */
  async unlikeImage(req: AuthRequest, res: Response) {
    try {
      const { imageId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Authentication required',
        });
      }

      // Check if like exists first
      const existingLike = await prisma.imageLike.findUnique({
        where: {
          userId_imageId: {
            userId,
            imageId,
          },
        },
      });

      if (!existingLike) {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Like not found',
        });
      }

      // Delete like and decrement count atomically using transaction
      const [, updatedImage] = await prisma.$transaction([
        prisma.imageLike.delete({
          where: {
            userId_imageId: {
              userId,
              imageId,
            },
          },
        }),
        prisma.image.update({
          where: { id: imageId },
          data: {
            likeCount: {
              decrement: 1,
            },
          },
          select: {
            id: true,
            likeCount: true,
          },
        }),
      ]);

      logger.info(`User ${userId} unliked image ${imageId}, new count: ${updatedImage.likeCount}`);

      res.json({
        success: true,
        message: 'Image unliked successfully',
        data: {
          likeCount: Math.max(0, updatedImage.likeCount), // Ensure non-negative
        },
      });
    } catch (error: any) {
      logger.error('Unlike image error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }

  /**
   * Comment on an image
   */
  async commentOnImage(req: AuthRequest, res: Response) {
    try {
      const { imageId } = req.params;
      const { content, parentId } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Authentication required',
        });
      }

      if (!content || content.trim().length === 0) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'Comment content is required',
        });
      }

      // Check if image exists
      const image = await prisma.image.findUnique({
        where: { id: imageId },
      });

      if (!image) {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Image not found',
        });
      }

      // If replying to a comment, check if parent exists
      if (parentId) {
        const parentComment = await prisma.imageComment.findUnique({
          where: { id: parentId },
        });

        if (!parentComment || parentComment.imageId !== imageId) {
          return res.status(404).json({
            error: 'Not Found',
            message: 'Parent comment not found',
          });
        }
      }

      // Create comment
      const comment = await prisma.imageComment.create({
        data: {
          userId,
          imageId,
          content: content.trim(),
          parentId: parentId || null,
        },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              avatar: true,
            },
          },
        },
      });

      logger.info(`User ${userId} commented on image ${imageId}`);

      res.status(201).json({
        success: true,
        message: 'Comment added successfully',
        data: comment,
      });
    } catch (error: any) {
      logger.error('Comment on image error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }

  /**
   * Get comments for an image
   */
  async getImageComments(req: AuthRequest, res: Response) {
    try {
      const { imageId } = req.params;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      const [comments, total] = await Promise.all([
        prisma.imageComment.findMany({
          where: {
            imageId,
            parentId: null, // Top-level comments only
          },
          skip: offset,
          take: limit,
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
              },
            },
            replies: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                    avatar: true,
                  },
                },
              },
              orderBy: { createdAt: 'asc' },
            },
          },
          orderBy: { createdAt: 'desc' },
        }),
        prisma.imageComment.count({
          where: {
            imageId,
            parentId: null,
          },
        }),
      ]);

      res.json({
        success: true,
        data: comments,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total,
        },
      });
    } catch (error: any) {
      logger.error('Get image comments error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }

  /**
   * Delete a comment
   */
  async deleteComment(req: AuthRequest, res: Response) {
    try {
      const { commentId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Authentication required',
        });
      }

      // Find comment
      const comment = await prisma.imageComment.findUnique({
        where: { id: commentId },
      });

      if (!comment) {
        return res.status(404).json({
          error: 'Not Found',
          message: 'Comment not found',
        });
      }

      // Check ownership
      if (comment.userId !== userId) {
        return res.status(403).json({
          error: 'Forbidden',
          message: 'You can only delete your own comments',
        });
      }

      // Delete comment (cascades to replies)
      await prisma.imageComment.delete({
        where: { id: commentId },
      });

      logger.info(`User ${userId} deleted comment ${commentId}`);

      res.json({
        success: true,
        message: 'Comment deleted successfully',
      });
    } catch (error: any) {
      logger.error('Delete comment error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }
  /**
   * Get activity feed for followed users
   */
  async getActivityFeed(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.userId;
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;

      if (!userId) {
        return res.status(401).json({
          error: 'Unauthorized',
          message: 'Authentication required',
        });
      }

      // Get list of users the current user is following
      const following = await prisma.follow.findMany({
        where: { followerId: userId },
        select: { followingId: true },
      });

      const followingIds = following.map((f) => f.followingId);

      if (followingIds.length === 0) {
        return res.json({
          success: true,
          data: [],
          pagination: {
            total: 0,
            limit,
            offset,
            hasMore: false,
          },
        });
      }

      // Get recent images from followed users
      const [images, total] = await Promise.all([
        prisma.image.findMany({
          where: {
            userId: { in: followingIds },
            isPublic: true,
          },
          orderBy: { createdAt: 'desc' },
          take: limit,
          skip: offset,
          select: {
            id: true,
            url: true,
            thumbnailUrl: true,
            prompt: true,
            model: true,
            width: true,
            height: true,
            likeCount: true,
            createdAt: true,
            // user relation is not available on Image model per schema; remove
            // counts selection not supported directly; compute separately if needed
          },
        }),
        prisma.image.count({
          where: {
            userId: { in: followingIds },
            isPublic: true,
          },
        }),
      ]);

      // Check if current user has liked each image
      const userLikes = await prisma.imageLike.findMany({
        where: {
          userId,
          imageId: { in: images.map((img) => img.id) },
        },
        select: { imageId: true },
      });

      const likedImageIds = new Set(userLikes.map((l) => l.imageId));

      const feedItems = images.map((image) => ({
        type: 'image' as const,
        id: image.id,
        url: image.url,
        thumbnailUrl: image.thumbnailUrl,
        prompt: image.prompt,
        model: image.model,
        width: image.width,
        height: image.height,
        likeCount: image.likeCount,
        commentCount: 0,
        isLiked: likedImageIds.has(image.id),
        createdAt: image.createdAt,
        user: undefined,
      }));

      logger.info(`Activity feed fetched for user ${userId}, ${feedItems.length} items`);

      res.json({
        success: true,
        data: feedItems,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total,
        },
      });
    } catch (error: any) {
      logger.error('Get activity feed error:', error);
      res.status(500).json({
        error: 'Internal Server Error',
        message: error.message,
      });
    }
  }
}

export const socialController = new SocialController();
