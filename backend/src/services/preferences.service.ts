import { prisma } from '../config/database';
import { logger } from '../utils/logger';

export interface UserPreferences {
  theme?: 'light' | 'dark' | 'system';
  language?: string;
  defaultProvider?: string;
  defaultAspectRatio?: string;
  defaultQuality?: string;
  emailNotifications?: boolean;
  pushNotifications?: boolean;
  autoSavePrompts?: boolean;
  showTutorials?: boolean;
  gridView?: 'compact' | 'comfortable' | 'spacious';
  resultsPerPage?: number;
}

export class PreferencesService {
  /**
   * Get user preferences from database
   */
  async getPreferences(userId: string): Promise<UserPreferences> {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { preferences: true },
      });

      if (!user || !user.preferences) {
        return this.getDefaultPreferences();
      }

      // Merge with defaults to ensure all keys exist
      return {
        ...this.getDefaultPreferences(),
        ...(user.preferences as UserPreferences),
      };
    } catch (error) {
      logger.error('Get preferences error:', error);
      return this.getDefaultPreferences();
    }
  }

  /**
   * Update user preferences in database
   */
  async updatePreferences(userId: string, preferences: Partial<UserPreferences>) {
    try {
      // Get current preferences
      const current = await this.getPreferences(userId);

      // Merge with new preferences
      const updated = { ...current, ...preferences };

      // Save to database
      await prisma.user.update({
        where: { id: userId },
        data: { preferences: updated as any },
      });

      logger.info('User preferences updated', { userId, keys: Object.keys(preferences) });

      return updated;
    } catch (error) {
      logger.error('Update preferences error:', error);
      throw new Error('Failed to update preferences');
    }
  }

  /**
   * Reset preferences to default
   */
  async resetPreferences(userId: string) {
    try {
      const defaults = this.getDefaultPreferences();

      await prisma.user.update({
        where: { id: userId },
        data: { preferences: defaults as any },
      });

      logger.info('User preferences reset', { userId });

      return defaults;
    } catch (error) {
      logger.error('Reset preferences error:', error);
      throw new Error('Failed to reset preferences');
    }
  }

  /**
   * Get default preferences
   */
  private getDefaultPreferences(): UserPreferences {
    return {
      theme: 'system',
      language: 'en',
      defaultProvider: 'FLUX',
      defaultAspectRatio: '1:1',
      defaultQuality: 'standard',
      emailNotifications: true,
      pushNotifications: true,
      autoSavePrompts: true,
      showTutorials: true,
      gridView: 'comfortable',
      resultsPerPage: 20,
    };
  }

  /**
   * Get preference by key
   */
  async getPreference<K extends keyof UserPreferences>(
    userId: string,
    key: K
  ): Promise<UserPreferences[K]> {
    const preferences = await this.getPreferences(userId);
    return preferences[key];
  }

  /**
   * Set preference by key
   */
  async setPreference<K extends keyof UserPreferences>(
    userId: string,
    key: K,
    value: UserPreferences[K]
  ) {
    return await this.updatePreferences(userId, { [key]: value });
  }

  /**
   * Bulk update multiple preferences
   */
  async bulkUpdatePreferences(userId: string, preferences: Partial<UserPreferences>[]) {
    const merged = preferences.reduce((acc, pref) => ({ ...acc, ...pref }), {});
    return await this.updatePreferences(userId, merged);
  }

  /**
   * Get preferences for multiple users (for admin/analytics)
   */
  async getBulkPreferences(userIds: string[]): Promise<Map<string, UserPreferences>> {
    try {
      const users = await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, preferences: true },
      });

      const result = new Map<string, UserPreferences>();

      users.forEach(user => {
        const prefs = user.preferences
          ? { ...this.getDefaultPreferences(), ...(user.preferences as UserPreferences) }
          : this.getDefaultPreferences();
        result.set(user.id, prefs);
      });

      return result;
    } catch (error) {
      logger.error('Get bulk preferences error:', error);
      return new Map();
    }
  }
}

export const preferencesService = new PreferencesService();
