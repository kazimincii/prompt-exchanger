/**
 * Social API Service
 * Handles follow, like, and comment features
 */

import { apiClient, PaginatedResponse } from './client';

export interface Follow {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: string;
  follower?: UserProfile;
  following?: UserProfile;
}

export interface UserProfile {
  id: string;
  username: string;
  email?: string;
  avatarUrl?: string;
}

export interface ImageLike {
  id: string;
  userId: string;
  imageId: string;
  createdAt: string;
  user?: UserProfile;
}

export interface ImageComment {
  id: string;
  userId: string;
  imageId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  user?: UserProfile;
}

export interface CreateCommentData {
  content: string;
}

export interface ListParams {
  limit?: number;
  offset?: number;
}

export interface SuccessResponse {
  success: boolean;
  message?: string;
}

class SocialService {
  /**
   * Follow a user
   */
  async followUser(userId: string): Promise<Follow> {
    return apiClient.post<Follow>(`/api/social/users/${userId}/follow`);
  }

  /**
   * Unfollow a user
   */
  async unfollowUser(userId: string): Promise<SuccessResponse> {
    return apiClient.delete<SuccessResponse>(
      `/api/social/users/${userId}/follow`
    );
  }

  /**
   * Get user's followers
   */
  async getFollowers(
    userId: string,
    params: ListParams = {}
  ): Promise<PaginatedResponse<Follow>> {
    return apiClient.get<PaginatedResponse<Follow>>(
      `/api/social/users/${userId}/followers`,
      params
    );
  }

  /**
   * Get users that a user is following
   */
  async getFollowing(
    userId: string,
    params: ListParams = {}
  ): Promise<PaginatedResponse<Follow>> {
    return apiClient.get<PaginatedResponse<Follow>>(
      `/api/social/users/${userId}/following`,
      params
    );
  }

  /**
   * Like an image
   */
  async likeImage(imageId: string): Promise<ImageLike> {
    return apiClient.post<ImageLike>(`/api/social/images/${imageId}/like`);
  }

  /**
   * Unlike an image
   */
  async unlikeImage(imageId: string): Promise<SuccessResponse> {
    return apiClient.delete<SuccessResponse>(
      `/api/social/images/${imageId}/like`
    );
  }

  /**
   * Add comment to an image
   */
  async commentOnImage(
    imageId: string,
    data: CreateCommentData
  ): Promise<ImageComment> {
    return apiClient.post<ImageComment>(
      `/api/social/images/${imageId}/comments`,
      data
    );
  }

  /**
   * Get comments for an image
   */
  async getImageComments(
    imageId: string,
    params: ListParams = {}
  ): Promise<PaginatedResponse<ImageComment>> {
    return apiClient.get<PaginatedResponse<ImageComment>>(
      `/api/social/images/${imageId}/comments`,
      params
    );
  }

  /**
   * Delete a comment
   */
  async deleteComment(commentId: string): Promise<SuccessResponse> {
    return apiClient.delete<SuccessResponse>(
      `/api/social/comments/${commentId}`
    );
  }

  /**
   * Check if current user follows a specific user
   */
  isFollowing(
    userId: string,
    followers: Follow[]
  ): boolean {
    const currentUserId = this.getCurrentUserId();
    if (!currentUserId) return false;

    return followers.some((follow) => follow.followerId === currentUserId);
  }

  /**
   * Check if current user liked an image
   */
  isLiked(
    imageId: string,
    likes: ImageLike[]
  ): boolean {
    const currentUserId = this.getCurrentUserId();
    if (!currentUserId) return false;

    return likes.some((like) => like.userId === currentUserId);
  }

  /**
   * Get current user ID from localStorage/context
   * This is a helper method - in real app, would use auth context
   */
  private getCurrentUserId(): string | null {
    // TODO: Integrate with actual auth context
    const user = localStorage.getItem('user');
    if (user) {
      try {
        const parsed = JSON.parse(user);
        return parsed.id || parsed.userId || null;
      } catch {
        return null;
      }
    }
    return null;
  }

  /**
   * Format follower/following count for display
   */
  formatCount(count: number): string {
    if (count >= 1000000) {
      return `${(count / 1000000).toFixed(1)}M`;
    }
    if (count >= 1000) {
      return `${(count / 1000).toFixed(1)}K`;
    }
    return count.toString();
  }

  /**
   * Get relative time string for comments
   */
  getRelativeTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)}mo ago`;
    return `${Math.floor(diffDays / 365)}y ago`;
  }
}

export const socialService = new SocialService();
