/**
 * Analytics & Tracking Utilities
 * Google Analytics, Mixpanel vb. entegrasyonlar için
 */

// Event types
export type AnalyticsEvent = 
  | 'page_view'
  | 'button_click'
  | 'form_submit'
  | 'search'
  | 'filter_change'
  | 'theme_change'
  | 'language_change'
  | 'generation_start'
  | 'generation_complete'
  | 'generation_error'
  | 'template_create'
  | 'template_use'
  | 'collection_create'
  | 'share'
  | 'download'
  | 'signup'
  | 'login'
  | 'logout'
  | 'upgrade'
  | 'purchase';

export interface AnalyticsEventData {
  event: AnalyticsEvent;
  properties?: Record<string, unknown>;
  userId?: string;
  sessionId?: string;
  timestamp?: number;
}

// Analytics configuration
interface AnalyticsConfig {
  enabled: boolean;
  debug: boolean;
  googleAnalyticsId?: string;
  mixpanelToken?: string;
}

let config: AnalyticsConfig = {
  enabled: process.env.NODE_ENV === 'production',
  debug: process.env.NODE_ENV === 'development',
};

// Initialize analytics
export function initAnalytics(customConfig?: Partial<AnalyticsConfig>): void {
  config = { ...config, ...customConfig };

  if (!config.enabled) {
    console.log('[Analytics] Disabled in development mode');
    return;
  }

  // Initialize Google Analytics
  if (config.googleAnalyticsId && typeof window !== 'undefined') {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${config.googleAnalyticsId}`;
    document.head.appendChild(script);

    (window as any).dataLayer = (window as any).dataLayer || [];
    function gtag(...args: unknown[]) {
      (window as any).dataLayer.push(args);
    }
    gtag('js', new Date());
    gtag('config', config.googleAnalyticsId);
  }

  console.log('[Analytics] Initialized');
}

// Track event
export function trackEvent(data: AnalyticsEventData): void {
  const eventData = {
    ...data,
    timestamp: data.timestamp || Date.now(),
  };

  if (config.debug) {
    console.log('[Analytics Event]', eventData);
  }

  if (!config.enabled) return;

  // Send to Google Analytics
  if (config.googleAnalyticsId && typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('event', data.event, data.properties);
  }

  // Send to custom endpoint
  if (process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT) {
    fetch(process.env.NEXT_PUBLIC_ANALYTICS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(eventData),
    }).catch(() => {
      // Silently fail
    });
  }
}

// Track page view
export function trackPageView(path: string, title?: string): void {
  trackEvent({
    event: 'page_view',
    properties: { path, title, referrer: document.referrer },
  });
}

// Track button click
export function trackClick(buttonName: string, properties?: Record<string, unknown>): void {
  trackEvent({
    event: 'button_click',
    properties: { buttonName, ...properties },
  });
}

// Track form submission
export function trackFormSubmit(formName: string, success: boolean, properties?: Record<string, unknown>): void {
  trackEvent({
    event: 'form_submit',
    properties: { formName, success, ...properties },
  });
}

// Track search
export function trackSearch(query: string, resultsCount: number): void {
  trackEvent({
    event: 'search',
    properties: { query, resultsCount },
  });
}

// Track generation
export function trackGeneration(
  action: 'start' | 'complete' | 'error',
  provider: string,
  properties?: Record<string, unknown>
): void {
  const event = action === 'start' 
    ? 'generation_start' 
    : action === 'complete' 
    ? 'generation_complete' 
    : 'generation_error';

  trackEvent({
    event,
    properties: { provider, ...properties },
  });
}

// Track user actions
export function trackUserAction(action: 'signup' | 'login' | 'logout', method?: string): void {
  trackEvent({
    event: action,
    properties: { method },
  });
}

// Track conversion
export function trackConversion(type: 'upgrade' | 'purchase', value?: number, currency?: string): void {
  trackEvent({
    event: type,
    properties: { value, currency },
  });
}

// Identify user
export function identifyUser(userId: string, traits?: Record<string, unknown>): void {
  if (config.debug) {
    console.log('[Analytics] Identify user:', userId, traits);
  }

  if (!config.enabled) return;

  // Set user ID in Google Analytics
  if (config.googleAnalyticsId && typeof window !== 'undefined' && (window as any).gtag) {
    (window as any).gtag('set', { user_id: userId });
  }
}

// Reset user (on logout)
export function resetUser(): void {
  if (config.debug) {
    console.log('[Analytics] Reset user');
  }

  // Clear user data
}
