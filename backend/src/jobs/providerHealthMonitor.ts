/**
 * ============================================
 * PROVIDER HEALTH MONITOR
 * ============================================
 * Monitors provider health and updates status
 */

import { providerRegistry } from '../services/providerAdapter.service';
import { logger } from '../utils/logger';
import { circuitBreakerRegistry } from '../services/circuitBreaker.service';

interface HealthCheckResult {
  providerId: string;
  providerName: string;
  available: boolean;
  responseTime: number;
  message?: string;
  timestamp: Date;
  quotaRemaining?: number;
  circuitBreakerState?: string;
}

class ProviderHealthMonitor {
  private results: Map<string, HealthCheckResult> = new Map();
  private intervalId?: NodeJS.Timeout;

  /**
   * Start monitoring
   */
  start(intervalMs: number = 60000): void {
    if (this.intervalId) {
      logger.warn('Provider health monitor already running');
      return;
    }

    logger.info(`Starting provider health monitor (interval: ${intervalMs}ms)`);

    // Initial check
    this.checkAll();

    // Periodic checks
    this.intervalId = setInterval(() => {
      this.checkAll();
    }, intervalMs);
  }

  /**
   * Stop monitoring
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
      logger.info('Provider health monitor stopped');
    }
  }

  /**
   * Check all providers
   */
  async checkAll(): Promise<void> {
    const providers = providerRegistry.getAll();
    const checks = providers.map((provider) => this.checkProvider(provider.id));

    await Promise.allSettled(checks);

    // Log summary
    const available = Array.from(this.results.values()).filter((r) => r.available).length;
    const total = this.results.size;

    logger.info(`Provider health check complete: ${available}/${total} available`);
  }

  /**
   * Check single provider
   */
  private async checkProvider(providerId: string): Promise<void> {
    const provider = providerRegistry.get(providerId);
    if (!provider) {
      logger.warn(`Provider not found: ${providerId}`);
      return;
    }

    const startTime = Date.now();

    try {
      const status = await provider.checkStatus();
      const responseTime = Date.now() - startTime;

      // Get circuit breaker state
      const circuitBreaker = circuitBreakerRegistry.get(`provider:${providerId}`);

      const result: HealthCheckResult = {
        providerId: provider.id,
        providerName: provider.name,
        available: status.available,
        responseTime,
        message: status.message,
        timestamp: new Date(),
        quotaRemaining: status.quotaRemaining,
        circuitBreakerState: circuitBreaker?.getState().state,
      };

      this.results.set(providerId, result);

      if (!status.available) {
        logger.warn(
          `Provider ${provider.name} is unavailable: ${status.message}`,
          { providerId, responseTime }
        );
      } else {
        logger.debug(
          `Provider ${provider.name} is healthy`,
          { providerId, responseTime, quotaRemaining: status.quotaRemaining }
        );
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;

      const result: HealthCheckResult = {
        providerId: provider.id,
        providerName: provider.name,
        available: false,
        responseTime,
        message: error instanceof Error ? error.message : 'Health check failed',
        timestamp: new Date(),
      };

      this.results.set(providerId, result);

      logger.error(
        `Provider ${provider.name} health check failed`,
        { providerId, error, responseTime }
      );
    }
  }

  /**
   * Get health results
   */
  getResults(): HealthCheckResult[] {
    return Array.from(this.results.values());
  }

  /**
   * Get result for specific provider
   */
  getResult(providerId: string): HealthCheckResult | undefined {
    return this.results.get(providerId);
  }

  /**
   * Check if provider is healthy
   */
  isHealthy(providerId: string): boolean {
    const result = this.results.get(providerId);
    return result?.available ?? false;
  }
}

// Export singleton
export const providerHealthMonitor = new ProviderHealthMonitor();
