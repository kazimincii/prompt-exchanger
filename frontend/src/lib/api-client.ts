/**
 * ===================================
 * UNIFIED API CLIENT
 * ===================================
 * Centralized HTTP client with:
 * - Authentication header management
 * - Token refresh logic
 * - Exponential backoff retry
 * - Request/response interceptors
 * - Error standardization
 * - Toast notifications
 * - Request deduplication
 */

import axios, { AxiosError, AxiosInstance, AxiosRequestConfig } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';
const TIMEOUT = 30000; // 30 seconds
const MAX_RETRIES = 3;
const RETRY_DELAY_BASE = 1000; // 1 second

/**
 * Create axios instance with default config
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Send cookies
});

/**
 * Request interceptor - Add auth token and request deduplication
 */
apiClient.interceptors.request.use(
  (config) => {
    // Get token from localStorage (client-side only)
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    // Add API version header
    config.headers['X-API-Version'] = '1';

    // Add request ID for tracking
    config.headers['X-Request-ID'] = `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Add request timestamp
    (config as any).requestStartTime = Date.now();

    return config;
  },
  (error) => {
    showToast('Request preparation failed', 'error');
    return Promise.reject(error);
  }
);

/**
 * Response interceptor - Handle errors, refresh token, and show notifications
 */
apiClient.interceptors.response.use(
  (response) => {
    // Log request duration for monitoring
    const config = response.config as any;
    if (config.requestStartTime) {
      const duration = Date.now() - config.requestStartTime;
      if (duration > 5000) {
        console.warn(`Slow request detected: ${config.url} took ${duration}ms`);
      }
    }

    return response;
  },
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // Handle 401 Unauthorized - Try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');

        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        // Request new access token
        const response = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken,
        });

        const { accessToken } = response.data;

        // Save new access token
        localStorage.setItem('accessToken', accessToken);

        // Retry original request
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        }

        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed - redirect to login
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          showToast('Session expired. Please log in again.', 'error');
          const currentPath = `${window.location.pathname}${window.location.search}`;
          const target =
            currentPath && !currentPath.startsWith('/login')
              ? currentPath
              : '/';
          const redirect = encodeURIComponent(target);
          window.location.href = `/login?redirect=${redirect}`;
        }

        return Promise.reject(refreshError);
      }
    }

    // Handle network errors
    if (!error.response) {
      const message = 'Network error. Please check your internet connection.';
      showToast(message, 'error');
      return Promise.reject({
        message,
        code: 'NETWORK_ERROR',
      });
    }

    // Handle timeout
    if (error.code === 'ECONNABORTED') {
      const message = 'Request timeout. Please try again.';
      showToast(message, 'error');
      return Promise.reject({
        message,
        code: 'TIMEOUT',
      });
    }

    // Handle specific status codes
    const status = error.response?.status;
    const errorData = error.response?.data as any;
    let message = errorData?.message || 'An error occurred';

    switch (status) {
      case 400:
        message = errorData?.message || 'Invalid request';
        break;
      case 403:
        message = 'You do not have permission to perform this action';
        break;
      case 404:
        message = 'Resource not found';
        break;
      case 409:
        message = errorData?.message || 'Conflict - resource already exists';
        break;
      case 429:
        message = 'Too many requests. Please slow down.';
        break;
      case 500:
        message = 'Server error. Please try again later.';
        break;
      case 503:
        message = 'Service temporarily unavailable';
        break;
    }

    // Show error toast (except for 401 handled above)
    if (status !== 401) {
      showToast(message, 'error');
    }

    // Return formatted error
    return Promise.reject({
      message,
      code: errorData?.error || errorData?.code || 'UNKNOWN_ERROR',
      status,
      details: errorData?.details,
    });
  }
);

/**
 * Toast notification helper (can be replaced with your toast library)
 */
let toastHandler: ((message: string, type: 'error' | 'success' | 'info') => void) | null = null;

export function setToastHandler(handler: (message: string, type: 'error' | 'success' | 'info') => void) {
  toastHandler = handler;
}

function showToast(message: string, type: 'error' | 'success' | 'info') {
  if (toastHandler) {
    toastHandler(message, type);
  } else {
    console.log(`[${type.toUpperCase()}] ${message}`);
  }
}

/**
 * Request deduplication cache
 */
const pendingRequests = new Map<string, Promise<any>>();

function getRequestKey(config: AxiosRequestConfig): string {
  return `${config.method}:${config.url}:${JSON.stringify(config.params || {})}`;
}

function deduplicateRequest<T>(config: AxiosRequestConfig, execute: () => Promise<T>): Promise<T> {
  const key = getRequestKey(config);

  if (pendingRequests.has(key)) {
    return pendingRequests.get(key)!;
  }

  const promise = execute().finally(() => {
    pendingRequests.delete(key);
  });

  pendingRequests.set(key, promise);
  return promise;
}

/**
 * Exponential backoff retry wrapper
 */
export async function withRetry<T>(
  request: () => Promise<T>,
  maxRetries = MAX_RETRIES,
  baseDelay = RETRY_DELAY_BASE
): Promise<T> {
  let lastError: any;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await request();
    } catch (error) {
      lastError = error;

      // Don't retry on client errors (4xx) except 429 (rate limit)
      if (error && typeof error === 'object' && 'status' in error) {
        const status = (error as any).status;
        if (status >= 400 && status < 500 && status !== 429) {
          throw error;
        }
      }

      // Calculate exponential backoff delay
      const delay = baseDelay * Math.pow(2, attempt);
      const jitter = Math.random() * 1000; // Add jitter to prevent thundering herd
      const totalDelay = delay + jitter;

      // Show retry notification
      if (attempt < maxRetries - 1) {
        showToast(`Request failed, retrying in ${Math.round(totalDelay / 1000)}s...`, 'info');
        await new Promise((resolve) => setTimeout(resolve, totalDelay));
      }
    }
  }

  showToast('Request failed after multiple retries', 'error');
  throw lastError;
}

/**
 * Upload file with progress
 */
export async function uploadFile(
  url: string,
  file: File,
  onProgress?: (progress: number) => void
) {
  const formData = new FormData();
  formData.append('file', file);

  return apiClient.post(url, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    timeout: 120000, // 2 minutes for uploads
    onUploadProgress: (progressEvent) => {
      if (onProgress && progressEvent.total) {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(progress);
      }
    },
  });
}

/**
 * Deduplicated GET request wrapper
 */
export function deduplicatedGet<T>(url: string, config?: AxiosRequestConfig) {
  return deduplicateRequest({ method: 'GET', url, ...config }, () =>
    apiClient.get<T>(url, config)
  );
}

/**
 * API helper methods with type safety and error handling
 */
export const api = {
  auth: {
    register: (data: { email: string; password: string; name?: string }) =>
      apiClient.post('/auth/register', data),
    login: (data: { email: string; password: string }) =>
      apiClient.post('/auth/login', data),
    logout: () => apiClient.post('/auth/logout'),
    refresh: (refreshToken: string) => apiClient.post('/auth/refresh', { refreshToken }),
    me: () => deduplicatedGet('/auth/me'),
    verifyTwoFactor: (data: { userId: string; token: string }) =>
      apiClient.post('/2fa/validate', data),
    forgotPassword: (email: string) =>
      apiClient.post('/auth/forgot-password', { email }),
    resetPassword: (token: string, password: string) =>
      apiClient.post('/auth/reset-password', { token, password }),
  },
  images: {
    list: (params?: { limit?: number; offset?: number; provider?: string }) =>
      deduplicatedGet('/images', { params }),
    get: (id: string) => apiClient.get(`/images/${id}`),
    generate: (data: {
      prompt: string;
      negativePrompt?: string;
      provider?: string;
      width?: number;
      height?: number;
      seed?: number;
    }) => apiClient.post('/images/generate', data),
    delete: (id: string) => apiClient.delete(`/images/${id}`),
    update: (id: string, data: { isPublic?: boolean; tags?: string[] }) =>
      apiClient.patch(`/images/${id}`, data),
  },
  templates: {
    list: (params?: { category?: string; search?: string; limit?: number }) =>
      deduplicatedGet('/templates', { params }),
    get: (id: string) => apiClient.get(`/templates/${id}`),
    create: (data: any) => apiClient.post('/templates', data),
    update: (id: string, data: any) => apiClient.put(`/templates/${id}`, data),
    delete: (id: string) => apiClient.delete(`/templates/${id}`),
    like: (id: string) => apiClient.post(`/templates/${id}/like`),
    unlike: (id: string) => apiClient.delete(`/templates/${id}/like`),
  },
  history: {
    list: (params?: { limit?: number; offset?: number; provider?: string; dateFrom?: string }) =>
      deduplicatedGet('/history', { params }),
    get: (id: string) => apiClient.get(`/history/${id}`),
    delete: (id: string) => apiClient.delete(`/history/${id}`),
  },
  collections: {
    list: (params?: { limit?: number; offset?: number }) =>
      deduplicatedGet('/collections', { params }),
    get: (id: string) => apiClient.get(`/collections/${id}`),
    create: (data: { name: string; description?: string; isPublic?: boolean }) =>
      apiClient.post('/collections', data),
    update: (id: string, data: { name?: string; description?: string; isPublic?: boolean }) =>
      apiClient.patch(`/collections/${id}`, data),
    delete: (id: string) => apiClient.delete(`/collections/${id}`),
    addItem: (id: string, itemId: string, itemType: 'image' | 'prompt') =>
      apiClient.post(`/collections/${id}/items`, { itemId, itemType }),
    removeItem: (id: string, itemId: string) =>
      apiClient.delete(`/collections/${id}/items/${itemId}`),
  },
  ai: {
    suggest: (data: { prompt: string; provider?: string; mode?: string }) =>
      apiClient.post('/ai/suggest', data),
    optimize: (data: { prompt: string; provider?: string }) =>
      apiClient.post('/ai/optimize', data),
    chat: (data: { message: string; sessionId?: string; context?: any }) =>
      apiClient.post('/ai/chat', data),
  },
  twoFactor: {
    generate: () => apiClient.post('/2fa/generate'),
    verify: (token: string) => apiClient.post('/2fa/verify', { token }),
    enable: (token: string) => apiClient.post('/2fa/enable', { token }),
    disable: (token: string) => apiClient.post('/2fa/disable', { token }),
    regenerateBackupCodes: () => apiClient.post('/2fa/backup-codes/regenerate'),
    getStatus: () => deduplicatedGet('/2fa/status'),
  },
  analytics: {
    overview: () => deduplicatedGet('/analytics/overview'),
    charts: (params?: { dateFrom?: string; dateTo?: string }) =>
      deduplicatedGet('/analytics/charts', { params }),
  },
  notifications: {
    list: () => deduplicatedGet('/notifications'),
    getUnreadCount: () => deduplicatedGet('/notifications/unread-count'),
    markAsRead: (id: string) => apiClient.post(`/notifications/${id}/read`),
    markAllAsRead: () => apiClient.post('/notifications/read-all'),
    delete: (id: string) => apiClient.delete(`/notifications/${id}`),
  },
  batch: {
    submit: (data: {
      prompt: string;
      negativePrompt?: string;
      variations: Array<{
        provider: string;
        aspectRatio: string;
        quality: string;
        seed?: number;
      }>;
    }) => apiClient.post('/batch', data),
    get: (batchId: string) => apiClient.get(`/batch/${batchId}`),
    list: (userId: string, params?: { status?: string; limit?: number }) =>
      deduplicatedGet(`/batch/user/${userId}`, { params }),
    cancel: (batchId: string) => apiClient.delete(`/batch/${batchId}`),
  },
  workflows: {
    list: (params?: { limit?: number; isPublic?: boolean }) =>
      deduplicatedGet('/workflows', { params }),
    get: (workflowId: string) => apiClient.get(`/workflows/${workflowId}`),
    create: (data: {
      name: string;
      description?: string;
      steps: any[];
      isPublic?: boolean;
      tags?: string[];
    }) => apiClient.post('/workflows', data),
    update: (workflowId: string, data: any) =>
      apiClient.put(`/workflows/${workflowId}`, data),
    delete: (workflowId: string) => apiClient.delete(`/workflows/${workflowId}`),
    clone: (workflowId: string) => apiClient.post(`/workflows/${workflowId}/clone`),
    getPublic: () => deduplicatedGet('/workflows/public'),
    getByShareToken: (token: string) => apiClient.get(`/workflows/share/${token}`),
    export: (workflowId: string) =>
      apiClient.get(`/workflows/${workflowId}/export`, { responseType: 'blob' }),
    import: (data: any) => apiClient.post('/workflows/import', data),
  },
};

// Named export for backward compatibility
export const twoFactorApi = api.twoFactor;

export default apiClient;
