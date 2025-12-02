/**
 * Error Tracking Utility
 * Sentry-compatible interface for error tracking
 */

// Configuration interface
interface ErrorTrackingConfig {
  dsn?: string;
  environment: string;
  release?: string;
  enabled: boolean;
}

// Default configuration
const defaultConfig: ErrorTrackingConfig = {
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV || 'development',
  release: process.env.NEXT_PUBLIC_APP_VERSION,
  enabled: process.env.NODE_ENV === 'production' && !!process.env.NEXT_PUBLIC_SENTRY_DSN,
};

let isInitialized = false;
let currentConfig = defaultConfig;

/**
 * Initialize error tracking
 */
export async function initSentry(customConfig?: Partial<ErrorTrackingConfig>): Promise<void> {
  if (isInitialized) return;

  currentConfig = { ...defaultConfig, ...customConfig };

  if (!currentConfig.enabled) {
    console.log('[ErrorTracking] Disabled in development');
    return;
  }

  console.log('[ErrorTracking] Initialized');
  isInitialized = true;
}

/**
 * Capture an exception
 */
export async function captureException(
  error: Error,
  context?: Record<string, unknown>
): Promise<void> {
  console.error('[ErrorTracking] Exception:', error.message, context);

  if (!isInitialized || !currentConfig.enabled) return;

  if (process.env.NEXT_PUBLIC_ERROR_ENDPOINT) {
    try {
      await fetch(process.env.NEXT_PUBLIC_ERROR_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          error: {
            message: error.message,
            stack: error.stack,
            name: error.name,
          },
          context,
          environment: currentConfig.environment,
          timestamp: new Date().toISOString(),
        }),
      });
    } catch {
      // Silently fail
    }
  }
}


/**
 * Capture a message
 */
export async function captureMessage(
  message: string,
  level: 'info' | 'warning' | 'error' = 'info'
): Promise<void> {
  console.log(`[${level.toUpperCase()}] ${message}`);

  if (!isInitialized || !currentConfig.enabled) return;
}

/**
 * Set user context
 */
export async function setUser(user: {
  id: string;
  email?: string;
  username?: string;
} | null): Promise<void> {
  if (!isInitialized) return;
  console.log('[ErrorTracking] Set user:', user?.id);
}

/**
 * Clear user context
 */
export async function clearUser(): Promise<void> {
  if (!isInitialized) return;
  console.log('[ErrorTracking] Cleared user context');
}

/**
 * Set a tag
 */
export async function setTag(key: string, value: string): Promise<void> {
  if (!isInitialized) return;
  console.log('[ErrorTracking] Set tag:', key, value);
}

/**
 * Add breadcrumb
 */
export async function addBreadcrumb(breadcrumb: {
  category: string;
  message: string;
  level?: 'debug' | 'info' | 'warning' | 'error';
  data?: Record<string, unknown>;
}): Promise<void> {
  if (!isInitialized) return;
  console.log('[ErrorTracking] Breadcrumb:', breadcrumb.message);
}

/**
 * Start a transaction for performance monitoring
 */
export function startTransaction(
  name: string,
  op: string
): { finish: () => void; setStatus: (status: string) => void } {
  const startTime = performance.now();

  return {
    finish: () => {
      const duration = performance.now() - startTime;
      console.log(`[Performance] ${name} (${op}): ${duration.toFixed(2)}ms`);
    },
    setStatus: (status: string) => {
      console.log(`[Performance] ${name} status: ${status}`);
    },
  };
}

export default {
  initSentry,
  captureException,
  captureMessage,
  setUser,
  clearUser,
  setTag,
  addBreadcrumb,
  startTransaction,
};
