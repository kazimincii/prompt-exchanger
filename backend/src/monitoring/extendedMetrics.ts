/**
 * Extended Prometheus Metrics for Production Monitoring
 * MVP Implementation - Covers API latency, queue depth, credit consumption
 */

import { Gauge, Counter, Histogram, Summary } from 'prom-client';
import { register } from './metrics';

// ============================================
// API LATENCY METRICS (Critical Alarm)
// ============================================

export const apiLatencyHistogram = new Histogram({
  name: 'api_latency_seconds',
  help: 'API endpoint latency in seconds by endpoint and method',
  labelNames: ['endpoint', 'method', 'status'],
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
  registers: [register],
});

export const apiLatencySummary = new Summary({
  name: 'api_latency_summary_seconds',
  help: 'API latency percentiles',
  labelNames: ['endpoint'],
  percentiles: [0.5, 0.9, 0.95, 0.99],
  registers: [register],
});

export const apiSlowRequests = new Counter({
  name: 'api_slow_requests_total',
  help: 'Count of requests exceeding latency threshold (>2s)',
  labelNames: ['endpoint', 'method'],
  registers: [register],
});

// ============================================
// QUEUE DEPTH METRICS (Critical Alarm)
// ============================================

export const queueDepth = new Gauge({
  name: 'queue_depth_current',
  help: 'Current number of jobs in queue',
  labelNames: ['queue_name', 'status'],
  registers: [register],
});

export const queueWaitTime = new Histogram({
  name: 'queue_wait_time_seconds',
  help: 'Time jobs spend waiting in queue',
  labelNames: ['queue_name'],
  buckets: [1, 5, 15, 30, 60, 120, 300, 600],
  registers: [register],
});

export const queueProcessingTime = new Histogram({
  name: 'queue_processing_time_seconds',
  help: 'Time spent processing queue jobs',
  labelNames: ['queue_name', 'job_type'],
  buckets: [1, 5, 10, 30, 60, 120, 300],
  registers: [register],
});

export const queueFailures = new Counter({
  name: 'queue_failures_total',
  help: 'Total queue job failures',
  labelNames: ['queue_name', 'error_type'],
  registers: [register],
});

export const queueRetries = new Counter({
  name: 'queue_retries_total',
  help: 'Total queue job retries',
  labelNames: ['queue_name'],
  registers: [register],
});

// ============================================
// CREDIT CONSUMPTION METRICS (Critical Alarm)
// ============================================

export const creditBalance = new Gauge({
  name: 'credit_balance_total',
  help: 'Total credit balance across all users',
  registers: [register],
});

export const creditConsumed = new Counter({
  name: 'credits_consumed_total',
  help: 'Total credits consumed',
  labelNames: ['operation_type', 'tier'],
  registers: [register],
});

export const creditPurchased = new Counter({
  name: 'credits_purchased_total',
  help: 'Total credits purchased',
  labelNames: ['package_type', 'payment_method'],
  registers: [register],
});

export const creditLowBalanceUsers = new Gauge({
  name: 'credit_low_balance_users_count',
  help: 'Number of users with low credit balance (<100)',
  registers: [register],
});

export const creditOperationLatency = new Histogram({
  name: 'credit_operation_latency_seconds',
  help: 'Latency of credit operations',
  labelNames: ['operation'],
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1],
  registers: [register],
});

// ============================================
// WEBSOCKET METRICS
// ============================================

export const wsConnectionsActive = new Gauge({
  name: 'websocket_connections_active',
  help: 'Current active WebSocket connections',
  labelNames: ['namespace'],
  registers: [register],
});

export const wsMessagesTotal = new Counter({
  name: 'websocket_messages_total',
  help: 'Total WebSocket messages sent/received',
  labelNames: ['direction', 'event_type'],
  registers: [register],
});

export const wsConnectionDuration = new Histogram({
  name: 'websocket_connection_duration_seconds',
  help: 'Duration of WebSocket connections',
  buckets: [10, 60, 300, 600, 1800, 3600],
  registers: [register],
});

// ============================================
// AI SERVICE METRICS
// ============================================

export const aiRequestsTotal = new Counter({
  name: 'ai_requests_total',
  help: 'Total AI service requests',
  labelNames: ['service', 'model', 'status'],
  registers: [register],
});

export const aiRequestLatency = new Histogram({
  name: 'ai_request_latency_seconds',
  help: 'AI request latency',
  labelNames: ['service', 'model'],
  buckets: [0.5, 1, 2, 5, 10, 30, 60],
  registers: [register],
});

export const aiTokensUsed = new Counter({
  name: 'ai_tokens_used_total',
  help: 'Total AI tokens consumed',
  labelNames: ['service', 'model', 'type'],
  registers: [register],
});

// ============================================
// IMAGE ANALYSIS METRICS
// ============================================

export const imageAnalysisTotal = new Counter({
  name: 'image_analysis_total',
  help: 'Total image analysis requests',
  labelNames: ['type', 'status'],
  registers: [register],
});

export const imageAnalysisLatency = new Histogram({
  name: 'image_analysis_latency_seconds',
  help: 'Image analysis processing time',
  labelNames: ['type'],
  buckets: [0.5, 1, 2, 5, 10, 30],
  registers: [register],
});

export const imageAnalysisQueueDepth = new Gauge({
  name: 'image_analysis_queue_depth',
  help: 'Current image analysis queue depth',
  registers: [register],
});

// ============================================
// DATABASE METRICS
// ============================================

export const dbConnectionPoolSize = new Gauge({
  name: 'db_connection_pool_size',
  help: 'Current database connection pool size',
  labelNames: ['status'],
  registers: [register],
});

export const dbQueryErrors = new Counter({
  name: 'db_query_errors_total',
  help: 'Total database query errors',
  labelNames: ['model', 'operation', 'error_type'],
  registers: [register],
});

// ============================================
// AUTHENTICATION METRICS
// ============================================

export const authAttemptsTotal = new Counter({
  name: 'auth_attempts_total',
  help: 'Total authentication attempts',
  labelNames: ['method', 'status'],
  registers: [register],
});

export const authFailures = new Counter({
  name: 'auth_failures_total',
  help: 'Total authentication failures',
  labelNames: ['reason'],
  registers: [register],
});

export const apiKeyUsage = new Counter({
  name: 'api_key_usage_total',
  help: 'Total API key usage',
  labelNames: ['key_id', 'endpoint'],
  registers: [register],
});

export const twoFactorVerifications = new Counter({
  name: 'two_factor_verifications_total',
  help: 'Total 2FA verification attempts',
  labelNames: ['status'],
  registers: [register],
});

// ============================================
// PAYMENT METRICS
// ============================================

export const paymentTransactions = new Counter({
  name: 'payment_transactions_total',
  help: 'Total payment transactions',
  labelNames: ['type', 'status', 'provider'],
  registers: [register],
});

export const paymentAmount = new Counter({
  name: 'payment_amount_total',
  help: 'Total payment amount in cents',
  labelNames: ['type', 'currency'],
  registers: [register],
});

export const stripeWebhookEvents = new Counter({
  name: 'stripe_webhook_events_total',
  help: 'Total Stripe webhook events',
  labelNames: ['event_type', 'status'],
  registers: [register],
});


// ============================================
// ALERT THRESHOLDS
// ============================================

export const ALERT_THRESHOLDS = {
  API_LATENCY_WARNING: 1, // seconds
  API_LATENCY_CRITICAL: 5, // seconds
  QUEUE_DEPTH_WARNING: 100,
  QUEUE_DEPTH_CRITICAL: 500,
  CREDIT_LOW_BALANCE: 100,
  MEMORY_WARNING: 75, // percent
  MEMORY_CRITICAL: 90, // percent
  ERROR_RATE_WARNING: 0.01, // 1%
  ERROR_RATE_CRITICAL: 0.05, // 5%
};

// ============================================
// METRIC HELPERS
// ============================================

import { logger } from '../utils/logger';

/**
 * Record API latency with automatic slow request detection
 */
export function recordApiLatency(
  endpoint: string,
  method: string,
  status: number,
  durationSeconds: number
) {
  apiLatencyHistogram.observe({ endpoint, method, status: status.toString() }, durationSeconds);
  apiLatencySummary.observe({ endpoint }, durationSeconds);

  if (durationSeconds > ALERT_THRESHOLDS.API_LATENCY_WARNING) {
    apiSlowRequests.inc({ endpoint, method });
    
    if (durationSeconds > ALERT_THRESHOLDS.API_LATENCY_CRITICAL) {
      logger.warn('Critical API latency detected', {
        endpoint,
        method,
        duration: durationSeconds,
        threshold: ALERT_THRESHOLDS.API_LATENCY_CRITICAL
      });
    }
  }
}

/**
 * Update queue depth metrics
 */
export function updateQueueDepth(queueName: string, waiting: number, active: number, completed: number, failed: number) {
  queueDepth.set({ queue_name: queueName, status: 'waiting' }, waiting);
  queueDepth.set({ queue_name: queueName, status: 'active' }, active);
  queueDepth.set({ queue_name: queueName, status: 'completed' }, completed);
  queueDepth.set({ queue_name: queueName, status: 'failed' }, failed);

  const totalPending = waiting + active;
  if (totalPending > ALERT_THRESHOLDS.QUEUE_DEPTH_CRITICAL) {
    logger.error('Critical queue depth detected', {
      queueName,
      depth: totalPending,
      threshold: ALERT_THRESHOLDS.QUEUE_DEPTH_CRITICAL
    });
  } else if (totalPending > ALERT_THRESHOLDS.QUEUE_DEPTH_WARNING) {
    logger.warn('High queue depth detected', {
      queueName,
      depth: totalPending,
      threshold: ALERT_THRESHOLDS.QUEUE_DEPTH_WARNING
    });
  }
}

/**
 * Record credit consumption
 */
export function recordCreditConsumption(operationType: string, tier: string, amount: number) {
  creditConsumed.inc({ operation_type: operationType, tier }, amount);
}

/**
 * Record credit purchase
 */
export function recordCreditPurchase(packageType: string, paymentMethod: string, amount: number) {
  creditPurchased.inc({ package_type: packageType, payment_method: paymentMethod }, amount);
}

/**
 * Update credit balance metrics
 */
export function updateCreditMetrics(totalBalance: number, lowBalanceUserCount: number) {
  creditBalance.set(totalBalance);
  creditLowBalanceUsers.set(lowBalanceUserCount);
}

/**
 * Record AI service usage
 */
export function recordAiUsage(
  service: string,
  model: string,
  status: 'success' | 'error',
  latencySeconds: number,
  inputTokens?: number,
  outputTokens?: number
) {
  aiRequestsTotal.inc({ service, model, status });
  aiRequestLatency.observe({ service, model }, latencySeconds);

  if (inputTokens) {
    aiTokensUsed.inc({ service, model, type: 'input' }, inputTokens);
  }
  if (outputTokens) {
    aiTokensUsed.inc({ service, model, type: 'output' }, outputTokens);
  }
}

/**
 * Record authentication metrics
 */
export function recordAuthAttempt(method: string, status: 'success' | 'failure', reason?: string) {
  authAttemptsTotal.inc({ method, status });
  
  if (status === 'failure' && reason) {
    authFailures.inc({ reason });
  }
}

/**
 * Record payment transaction
 */
export function recordPayment(
  type: string,
  status: 'success' | 'failed' | 'pending',
  provider: string,
  amountCents: number,
  currency: string
) {
  paymentTransactions.inc({ type, status, provider });
  
  if (status === 'success') {
    paymentAmount.inc({ type, currency }, amountCents);
  }
}

logger.info('Extended metrics initialized');
