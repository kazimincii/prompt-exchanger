/**
 * Monitoring & Telemetry Utilities
 * Sentry ve performance izleme için yardımcı fonksiyonlar
 */

// Error tracking
export interface ErrorContext {
  userId?: string;
  email?: string;
  theme?: string;
  locale?: string;
  route?: string;
  component?: string;
  action?: string;
  extra?: Record<string, unknown>;
}

export function captureError(error: Error, context?: ErrorContext): void {
  // Sentry entegrasyonu için placeholder
  // import * as Sentry from '@sentry/nextjs';
  // Sentry.captureException(error, { extra: context });
  
  console.error('[Error Captured]', {
    message: error.message,
    stack: error.stack,
    ...context,
  });
}

export function captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info'): void {
  // Sentry.captureMessage(message, level);
  console.log(`[${level.toUpperCase()}]`, message);
}

// Performance monitoring
export interface PerformanceMetric {
  name: string;
  value: number;
  unit: 'ms' | 's' | 'bytes' | 'count';
  tags?: Record<string, string>;
}

export function trackPerformance(metric: PerformanceMetric): void {
  // Sentry.metrics.distribution(metric.name, metric.value, { unit: metric.unit, tags: metric.tags });
  console.log('[Performance]', metric);
}

// Web Vitals tracking
export function trackWebVitals(): void {
  if (typeof window === 'undefined') return;

  // LCP - Largest Contentful Paint
  const lcpObserver = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    const lastEntry = entries[entries.length - 1];
    trackPerformance({
      name: 'lcp',
      value: lastEntry.startTime,
      unit: 'ms',
    });
  });
  lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });

  // FID - First Input Delay
  const fidObserver = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    entries.forEach((entry) => {
      if ('processingStart' in entry) {
        trackPerformance({
          name: 'fid',
          value: (entry as PerformanceEventTiming).processingStart - entry.startTime,
          unit: 'ms',
        });
      }
    });
  });
  fidObserver.observe({ type: 'first-input', buffered: true });

  // CLS - Cumulative Layout Shift
  let clsValue = 0;
  const clsObserver = new PerformanceObserver((list) => {
    const entries = list.getEntries();
    entries.forEach((entry) => {
      if ('value' in entry && !(entry as any).hadRecentInput) {
        clsValue += (entry as any).value;
      }
    });
    trackPerformance({
      name: 'cls',
      value: clsValue,
      unit: 'count',
    });
  });
  clsObserver.observe({ type: 'layout-shift', buffered: true });
}

// User action tracking
export function trackUserAction(action: string, properties?: Record<string, unknown>): void {
  console.log('[User Action]', action, properties);
}

// Page view tracking
export function trackPageView(path: string, title?: string): void {
  console.log('[Page View]', { path, title });
}

// Feature flag tracking
export function trackFeatureFlag(flagName: string, enabled: boolean): void {
  console.log('[Feature Flag]', { flagName, enabled });
}

// Image load tracking
export function trackImageLoad(src: string, loadTime: number, success: boolean): void {
  trackPerformance({
    name: 'image_load',
    value: loadTime,
    unit: 'ms',
    tags: { success: success.toString() },
  });
}

// API call tracking
export function trackApiCall(
  endpoint: string,
  method: string,
  duration: number,
  status: number
): void {
  trackPerformance({
    name: 'api_call',
    value: duration,
    unit: 'ms',
    tags: { endpoint, method, status: status.toString() },
  });
}

// Animation FPS tracking
export function trackAnimationFPS(componentName: string, fps: number): void {
  trackPerformance({
    name: 'animation_fps',
    value: fps,
    unit: 'count',
    tags: { component: componentName },
  });
}

// Initialize monitoring
export function initMonitoring(): void {
  if (typeof window === 'undefined') return;

  // Track web vitals
  trackWebVitals();

  // Track unhandled errors
  window.addEventListener('error', (event) => {
    captureError(event.error || new Error(event.message), {
      component: 'window',
      action: 'unhandled_error',
    });
  });

  // Track unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    captureError(
      event.reason instanceof Error ? event.reason : new Error(String(event.reason)),
      {
        component: 'window',
        action: 'unhandled_rejection',
      }
    );
  });

  console.log('[Monitoring] Initialized');
}
