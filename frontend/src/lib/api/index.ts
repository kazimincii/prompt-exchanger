/**
 * API Services Index
 * Centralized export for all API services
 */

// Export API client
export { apiClient, ApiClient } from './client';
export type { ApiResponse, PaginatedResponse } from './client';

// Export Notifications service
export { notificationsService } from './notifications';
export type {
  AppNotification,
  NotificationType,
  NotificationListParams,
  UnreadCountResponse,
} from './notifications';

// Export Social service
export { socialService } from './social';
export type {
  Follow,
  UserProfile,
  ImageLike,
  ImageComment,
  CreateCommentData,
  ListParams,
} from './social';

// Export Collections service
export { collectionsService } from './collections';
export type {
  Collection,
  CollectionItem,
  CreateCollectionData,
  UpdateCollectionData,
  AddItemData,
  ReorderItemsData,
} from './collections';

// Export API Keys service
export { apiKeysService } from './apiKeys';
export type {
  ApiKey,
  ApiKeyPermissions,
  CreateApiKeyData,
  UpdateApiKeyData,
  ApiKeyWithWarning,
  ApiKeyStats,
  ApiKeysListResponse,
} from './apiKeys';

// Export Preferences service
export { preferencesService, DEFAULT_PREFERENCES } from './preferences';
export type {
  UserPreferences,
  UpdatePreferencesData,
} from './preferences';

// Shared types
export type { SuccessResponse } from './notifications';
