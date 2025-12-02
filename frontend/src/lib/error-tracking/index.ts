/**
 * Error Tracking Utility
 * Lightweight error tracking without external dependencies
 */

interface ErrorTrackingConfig {
  enabled: boolean;
  environment: string;
  endpoint?: string;
}

const config: ErrorTrackingConfig = {
  enabled: process.env.NODE_ENV === 'production',
  environment: process.env.NODE_ENV || 'development',
  endpoint: process.env.NEXT_PUBLIC_ERROR_ENDPOINT,
};

let isInitialized = false;

export function initErrorTracking(): void {
  if (isInitialized) return;
  isInitialized = true;
  console.log('[ErrorTracking] Initialized');
}

export function captureException(
  error: Error,
  context?: Record<string, unknown>
): void {
  console.error('[Error]', error.message, context);

  if (!config.enabled || !config.endpoint) return;

  fetch(config.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      error: { message: error.message, stack: error.stack },
      context,
      environment: config.environment,
      timestamp: new Date().toISOString(),
    }),
  }).catch(() => {});
}

export function captureMessage(
  message: string,
  level: 'info' | 'warning' | 'error' = 'info'
): void {
  console.log(`[${level.toUpperCase()}]`, message);
}

export function setUser(user: { id: string; email?: string } | null): void {
  console.log('[ErrorTracking] User:', user?.id);
}

export function addBreadcrumb(breadcrumb: {
  category: string;
  message: string;
}): void {
  console.log('[Breadcrumb]', breadcrumb.category, breadcrumb.message);
}
