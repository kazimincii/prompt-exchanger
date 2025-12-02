/**
 * Prometheus Metrics Service
 */

import { Registry, Counter, Histogram, Gauge } from 'prom-client';

export class MetricsService {
  public registry: Registry;

  // API Metrics
  public httpRequestTotal: Counter;
  public httpRequestDuration: Histogram;

  // Queue Metrics
  public queueDepth: Gauge;
  public queueProcessingTime: Histogram;

  // Credit Metrics
  public creditUsageTotal: Counter;
  public creditBalance: Gauge;

  // Error Metrics
  public errorTotal: Counter;

  // Job Metrics
  public jobsEnqueuedTotal: Counter;
  public jobsCompletedTotal: Counter;
  public jobsFailedTotal: Counter;

  constructor() {
    this.registry = new Registry();

    // HTTP Request Counter
    this.httpRequestTotal = new Counter({
      name: 'http_requests_total',
      help: 'Total HTTP requests',
      labelNames: ['method', 'route', 'status'],
      registers: [this.registry],
    });

    // HTTP Request Duration
    this.httpRequestDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'HTTP request latency',
      labelNames: ['method', 'route'],
      buckets: [0.1, 0.5, 1, 2, 5, 10],
      registers: [this.registry],
    });

    // Queue Depth
    this.queueDepth = new Gauge({
      name: 'vision_queue_depth',
      help: 'Number of jobs in vision analysis queue',
      labelNames: ['status'],
      registers: [this.registry],
    });

    // Queue Processing Time
    this.queueProcessingTime = new Histogram({
      name: 'queue_processing_duration_seconds',
      help: 'Queue job processing time',
      labelNames: ['queue'],
      buckets: [1, 5, 10, 30, 60, 120],
      registers: [this.registry],
    });

    // Credit Usage
    this.creditUsageTotal = new Counter({
      name: 'credit_usage_total',
      help: 'Total credits used',
      labelNames: ['userId', 'feature'],
      registers: [this.registry],
    });

    // Credit Balance
    this.creditBalance = new Gauge({
      name: 'credit_balance',
      help: 'Current credit balance',
      labelNames: ['userId'],
      registers: [this.registry],
    });

    // Error Counter
    this.errorTotal = new Counter({
      name: 'errors_total',
      help: 'Total errors',
      labelNames: ['type', 'service'],
      registers: [this.registry],
    });

    // Job Counters
    this.jobsEnqueuedTotal = new Counter({
      name: 'jobs_enqueued_total',
      help: 'Total jobs enqueued',
      labelNames: ['queue', 'type'],
      registers: [this.registry],
    });

    this.jobsCompletedTotal = new Counter({
      name: 'jobs_completed_total',
      help: 'Total jobs completed',
      labelNames: ['queue', 'type'],
      registers: [this.registry],
    });

    this.jobsFailedTotal = new Counter({
      name: 'jobs_failed_total',
      help: 'Total jobs failed',
      labelNames: ['queue', 'type'],
      registers: [this.registry],
    });
  }

  /**
   * Get metrics in Prometheus format
   */
  async getMetrics(): Promise<string> {
    return this.registry.metrics();
  }

  /**
   * Record HTTP request
   */
  recordHttpRequest(method: string, route: string, status: number, duration: number) {
    this.httpRequestTotal.inc({ method, route, status: status.toString() });
    this.httpRequestDuration.observe({ method, route }, duration / 1000);
  }

  /**
   * Update queue metrics
   */
  updateQueueMetrics(waiting: number, active: number, completed: number, failed: number) {
    this.queueDepth.set({ status: 'waiting' }, waiting);
    this.queueDepth.set({ status: 'active' }, active);
    this.queueDepth.set({ status: 'completed' }, completed);
    this.queueDepth.set({ status: 'failed' }, failed);
  }

  /**
   * Record credit usage
   */
  recordCreditUsage(userId: string, feature: string, amount: number) {
    this.creditUsageTotal.inc({ userId, feature }, amount);
  }

  /**
   * Update credit balance
   */
  updateCreditBalance(userId: string, balance: number) {
    this.creditBalance.set({ userId }, balance);
  }

  /**
   * Record error
   */
  recordError(type: string, service: string) {
    this.errorTotal.inc({ type, service });
  }

  /**
   * Record job enqueued
   */
  recordJobEnqueued(queue: string, type: string) {
    this.jobsEnqueuedTotal.inc({ queue, type });
  }

  /**
   * Record job completed
   */
  recordJobCompleted(queue: string, type: string) {
    this.jobsCompletedTotal.inc({ queue, type });
  }

  /**
   * Record job failed
   */
  recordJobFailed(queue: string, type: string) {
    this.jobsFailedTotal.inc({ queue, type });
  }
}

// Singleton
let metricsService: MetricsService | null = null;

export const getMetricsService = (): MetricsService => {
  if (!metricsService) {
    metricsService = new MetricsService();
  }
  return metricsService;
};
