/**
 * User Preferences API Service
 */

import { apiClient, ApiResponse } from './client';

export interface UserPreferences {
  // Theme
  theme: 'light' | 'dark' | 'system';

  // Notifications
  emailNotifications: boolean;
  pushNotifications: boolean;
  notificationTypes: {
    jobCompleted: boolean;
    jobFailed: boolean;
    creditAdded: boolean;
    lowCredits: boolean;
    newFollower: boolean;
    newComment: boolean;
    newLike: boolean;
    announcements: boolean;
  };

  // Generation Defaults
  defaultModel: string;
  defaultQuality: string;
  defaultAspectRatio: string;
  autoSave: boolean;

  // Privacy
  profilePublic: boolean;
  showEmail: boolean;
  allowFollowers: boolean;
  twoFactorEnabled: boolean;

  // Language
  language: string;
}

export interface UpdatePreferencesData {
  theme?: 'light' | 'dark' | 'system';
  emailNotifications?: boolean;
  pushNotifications?: boolean;
  notificationTypes?: Partial<UserPreferences['notificationTypes']>;
  defaultModel?: string;
  defaultQuality?: string;
  defaultAspectRatio?: string;
  autoSave?: boolean;
  profilePublic?: boolean;
  showEmail?: boolean;
  allowFollowers?: boolean;
  language?: string;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'system',
  emailNotifications: true,
  pushNotifications: true,
  notificationTypes: {
    jobCompleted: true,
    jobFailed: true,
    creditAdded: true,
    lowCredits: true,
    newFollower: true,
    newComment: true,
    newLike: true,
    announcements: true,
  },
  defaultModel: 'flux-pro',
  defaultQuality: 'high',
  defaultAspectRatio: '1:1',
  autoSave: true,
  profilePublic: false,
  showEmail: false,
  allowFollowers: true,
  twoFactorEnabled: false,
  language: 'tr',
};

class PreferencesService {
  private readonly LOCAL_STORAGE_KEY = 'userPreferences';

  /**
   * Get user preferences from API or localStorage
   */
  async getPreferences(): Promise<UserPreferences> {
    try {
      const response = await apiClient.get<ApiResponse<UserPreferences>>('/profiles/me/preferences');
      const prefs = response?.data;
      
      // Merge with defaults to ensure all fields exist
      if (prefs) {
        return { ...DEFAULT_PREFERENCES, ...prefs };
      }
      return this.getLocalPreferences();
    } catch (error) {
      // Fallback to localStorage
      return this.getLocalPreferences();
    }
  }

  /**
   * Update user preferences
   */
  async updatePreferences(data: UpdatePreferencesData): Promise<UserPreferences> {
    try {
      const response = await apiClient.patch<ApiResponse<UserPreferences>>('/profiles/me/preferences', data);
      const prefs = response?.data;
      
      // Also save to localStorage as backup
      const updated: UserPreferences = {
        ...DEFAULT_PREFERENCES,
        ...prefs,
        notificationTypes: {
          ...DEFAULT_PREFERENCES.notificationTypes,
          ...prefs?.notificationTypes,
        },
      };
      this.saveLocalPreferences(updated);
      
      return updated;
    } catch (error) {
      // Fallback to localStorage only
      const current = this.getLocalPreferences();
      const updated: UserPreferences = {
        ...current,
        ...data,
        notificationTypes: {
          ...current.notificationTypes,
          ...data.notificationTypes,
        },
      };
      this.saveLocalPreferences(updated);
      return updated;
    }
  }

  /**
   * Get preferences from localStorage
   */
  getLocalPreferences(): UserPreferences {
    if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
    
    try {
      const stored = localStorage.getItem(this.LOCAL_STORAGE_KEY);
      if (stored) {
        return { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) };
      }
    } catch (error) {
      console.error('Failed to load preferences from localStorage:', error);
    }
    return DEFAULT_PREFERENCES;
  }

  /**
   * Save preferences to localStorage
   */
  saveLocalPreferences(preferences: UserPreferences): void {
    if (typeof window === 'undefined') return;
    
    try {
      localStorage.setItem(this.LOCAL_STORAGE_KEY, JSON.stringify(preferences));
    } catch (error) {
      console.error('Failed to save preferences to localStorage:', error);
    }
  }

  /**
   * Reset preferences to defaults
   */
  async resetPreferences(): Promise<UserPreferences> {
    try {
      await apiClient.delete('/profiles/me/preferences');
    } catch (error) {
      // Ignore API errors
    }
    
    this.saveLocalPreferences(DEFAULT_PREFERENCES);
    return DEFAULT_PREFERENCES;
  }

  /**
   * Get available models
   */
  getAvailableModels(): { value: string; label: string }[] {
    return [
      { value: 'flux-pro', label: 'FLUX Pro' },
      { value: 'flux-dev', label: 'FLUX Dev' },
      { value: 'flux-schnell', label: 'FLUX Schnell' },
      { value: 'stable-diffusion', label: 'Stable Diffusion XL' },
      { value: 'dall-e-3', label: 'DALL-E 3' },
    ];
  }

  /**
   * Get available quality options
   */
  getQualityOptions(): { value: string; label: string }[] {
    return [
      { value: 'draft', label: 'Taslak (Hızlı)' },
      { value: 'standard', label: 'Standart' },
      { value: 'high', label: 'Yüksek Kalite' },
      { value: 'ultra', label: 'Ultra (Yavaş)' },
    ];
  }

  /**
   * Get available aspect ratios
   */
  getAspectRatios(): string[] {
    return ['1:1', '16:9', '9:16', '4:3', '3:4', '21:9', '9:21', '2:3'];
  }

  /**
   * Get available languages
   */
  getAvailableLanguages(): { value: string; label: string }[] {
    return [
      { value: 'tr', label: 'Türkçe' },
      { value: 'en', label: 'English' },
    ];
  }
}

export const preferencesService = new PreferencesService();
