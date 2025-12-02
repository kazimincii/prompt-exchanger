import apiClient from '@/lib/api-client';

export interface UserProfile {
  id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  avatar: string | null;
  createdAt: string;
  stats: {
    followers: number;
    following: number;
    creations: number;
    likes: number;
  };
  isFollowing: boolean;
  isOwner: boolean;
}

export interface PortfolioItem {
  id: string;
  url: string;
  thumbnailUrl: string | null;
  prompt: string;
  model: string;
  width: number;
  height: number;
  likes: number;
  views: number;
  createdAt: string;
}

export const profileService = {
  getProfile: async (username: string): Promise<UserProfile> => {
    const response = await apiClient.get(`/profiles/${username}`);
    return response.data.data;
  },

  getPortfolio: async (username: string, limit = 20, offset = 0) => {
    const response = await apiClient.get(`/profiles/${username}/portfolio`, {
      params: { limit, offset }
    });
    return response.data;
  },

  getSharedPrompts: async (username: string, limit = 20, offset = 0) => {
    const response = await apiClient.get(`/profiles/${username}/prompts`, {
      params: { limit, offset }
    });
    return response.data;
  },

  followUser: async (username: string) => {
    const response = await apiClient.post(`/profiles/${username}/follow`);
    return response.data;
  },

  unfollowUser: async (username: string) => {
    const response = await apiClient.delete(`/profiles/${username}/follow`);
    return response.data;
  },

  updateProfile: async (data: { firstName?: string; lastName?: string; avatar?: string; bio?: string }) => {
    const response = await apiClient.patch('/profiles/me', data);
    return response.data;
  }
};
