import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class ProfileService {
  /**
   * Get user profile with statistics
   */
  async getProfile(username: string, currentUserId?: string) {
    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        avatar: true,
        createdAt: true,
        preferences: true,
        _count: {
          select: {
            followers: true,
            following: true,
            images: { where: { isPublic: true } },
            sharedPrompts: true,
          }
        }
      }
    });

    if (!user) {
      throw new Error('User not found');
    }

    // Calculate total likes received
    const imageLikes = await prisma.imageLike.count({
      where: {
        image: {
          userId: user.id
        }
      }
    });

    const promptVotes = await prisma.promptVote.count({
      where: {
        sharedPrompt: {
          userId: user.id
        },
        value: 1
      }
    });

    const totalLikes = imageLikes + promptVotes;

    // Check if current user is following this profile
    let isFollowing = false;
    if (currentUserId) {
      const follow = await prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId: currentUserId,
            followingId: user.id
          }
        }
      });
      isFollowing = !!follow;
    }

    // Extract bio from preferences if it exists
    const bio = (user.preferences as any)?.bio || null;

    return {
      ...user,
      bio,
      stats: {
        followers: user._count.followers,
        following: user._count.following,
        creations: user._count.images + user._count.sharedPrompts,
        likes: totalLikes
      },
      isFollowing,
      isOwner: currentUserId === user.id
    };
  }

  /**
   * Get user's public portfolio (images)
   */
  async getPortfolio(username: string, limit = 20, offset = 0) {
    const user = await prisma.user.findUnique({
      where: { username },
      select: { id: true }
    });

    if (!user) {
      throw new Error('User not found');
    }

    const images = await prisma.image.findMany({
      where: {
        userId: user.id,
        isPublic: true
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
        likes: true,
        views: true,
        createdAt: true
      }
    });

    const total = await prisma.image.count({
      where: {
        userId: user.id,
        isPublic: true
      }
    });

    return {
      data: images,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    };
  }

  /**
   * Get user's shared prompts
   */
  async getSharedPrompts(username: string, limit = 20, offset = 0) {
    const user = await prisma.user.findUnique({
      where: { username },
      select: { id: true }
    });

    if (!user) {
      throw new Error('User not found');
    }

    const prompts = await prisma.sharedPrompt.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
      include: {
        _count: {
          select: {
            promptVotes: { where: { value: 1 } },
            promptComments: true
          }
        }
      }
    });

    const total = await prisma.sharedPrompt.count({
      where: { userId: user.id }
    });

    return {
      data: prompts.map(p => ({
        ...p,
        likes: p._count.promptVotes,
        comments: p._count.promptComments
      })),
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    };
  }

  /**
   * Follow a user
   */
  async followUser(followerId: string, targetUsername: string) {
    const targetUser = await prisma.user.findUnique({
      where: { username: targetUsername },
      select: { id: true }
    });

    if (!targetUser) {
      throw new Error('User not found');
    }

    if (followerId === targetUser.id) {
      throw new Error('Cannot follow yourself');
    }

    await prisma.follow.create({
      data: {
        followerId,
        followingId: targetUser.id
      }
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: targetUser.id,
        type: 'NEW_FOLLOWER',
        title: 'New Follower',
        message: 'Someone started following you',
        metadata: { followerId }
      }
    });

    return { success: true };
  }

  /**
   * Unfollow a user
   */
  async unfollowUser(followerId: string, targetUsername: string) {
    const targetUser = await prisma.user.findUnique({
      where: { username: targetUsername },
      select: { id: true }
    });

    if (!targetUser) {
      throw new Error('User not found');
    }

    await prisma.follow.delete({
      where: {
        followerId_followingId: {
          followerId,
          followingId: targetUser.id
        }
      }
    });

    return { success: true };
  }

  /**
   * Update profile details
   */
  async updateProfile(userId: string, data: {
    firstName?: string;
    lastName?: string;
    avatar?: string;
    bio?: string;
  }) {
    const updateData: any = {};
    if (data.firstName !== undefined) updateData.firstName = data.firstName;
    if (data.lastName !== undefined) updateData.lastName = data.lastName;
    if (data.avatar !== undefined) updateData.avatar = data.avatar;

    // Handle bio in preferences
    if (data.bio !== undefined) {
      const currentUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { preferences: true }
      });
      
      const currentPreferences = (currentUser?.preferences as any) || {};
      updateData.preferences = {
        ...currentPreferences,
        bio: data.bio
      };
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        username: true,
        firstName: true,
        lastName: true,
        avatar: true,
        preferences: true
      }
    });

    return {
      ...user,
      bio: (user.preferences as any)?.bio
    };
  }
}

export const profileService = new ProfileService();
