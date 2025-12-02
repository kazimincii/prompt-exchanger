/**
 * ============================================
 * CIRCUIT BREAKER SERVICE
 * ============================================
 * Implements circuit breaker pattern for provider resilience
 */

import { logger } from '../utils/logger';

export enum CircuitState {
  CLOSED = 'CLOSED', // Normal operation
  OPEN = 'OPEN', // Failing, reject requests
  HALF_OPEN = 'HALF_OPEN', // Testing if service recovered
}

interface CircuitBreakerOptions {
  failureThreshold: number; // Number of failures before opening
  successThreshold: number; // Number of successes to close from half-open
  timeout: number; // Time in ms before attempting to close
  volumeThreshold: number; // Minimum number of requests before checking failure rate
}

interface CircuitBreakerState {
  state: CircuitState;
  failureCount: number;
  successCount: number;
  lastFailureTime?: number;
  nextAttemptTime?: number;
  requestCount: number;
}

export class CircuitBreaker {
  private state: CircuitBreakerState;
  private readonly options: CircuitBreakerOptions;
  private readonly name: string;

  constructor(name: string, options?: Partial<CircuitBreakerOptions>) {
    this.name = name;
    this.options = {
      failureThreshold: options?.failureThreshold ?? 5,
      successThreshold: options?.successThreshold ?? 2,
      timeout: options?.timeout ?? 60000, // 60 seconds
      volumeThreshold: options?.volumeThreshold ?? 10,
    };

    this.state = {
      state: CircuitState.CLOSED,
      failureCount: 0,
      successCount: 0,
      requestCount: 0,
    };
  }

  /**
   * Execute a function with circuit breaker protection
   */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    // Check if circuit is open
    if (this.state.state === CircuitState.OPEN) {
      if (this.shouldAttemptReset()) {
        this.state.state = CircuitState.HALF_OPEN;
        logger.info(`Circuit breaker ${this.name}: Transitioning to HALF_OPEN`);
      } else {
        const error = new Error(`Circuit breaker is OPEN for ${this.name}`);
        error.name = 'CircuitBreakerOpen';
        throw error;
      }
    }

    this.state.requestCount++;

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  /**
   * Handle successful execution
   */
  private onSuccess(): void {
    this.state.failureCount = 0;

    if (this.state.state === CircuitState.HALF_OPEN) {
      this.state.successCount++;

      if (this.state.successCount >= this.options.successThreshold) {
        this.state.state = CircuitState.CLOSED;
        this.state.successCount = 0;
        this.state.requestCount = 0;
        logger.info(`Circuit breaker ${this.name}: CLOSED after successful recovery`);
      }
    }
  }

  /**
   * Handle failed execution
   */
  private onFailure(): void {
    this.state.failureCount++;
    this.state.lastFailureTime = Date.now();

    if (this.state.state === CircuitState.HALF_OPEN) {
      // Immediately open on failure in half-open state
      this.open();
    } else if (
      this.state.requestCount >= this.options.volumeThreshold &&
      this.state.failureCount >= this.options.failureThreshold
    ) {
      this.open();
    }
  }

  /**
   * Open the circuit breaker
   */
  private open(): void {
    this.state.state = CircuitState.OPEN;
    this.state.successCount = 0;
    this.state.nextAttemptTime = Date.now() + this.options.timeout;
    logger.warn(
      `Circuit breaker ${this.name}: OPEN after ${this.state.failureCount} failures`
    );
  }

  /**
   * Check if should attempt to reset from OPEN to HALF_OPEN
   */
  private shouldAttemptReset(): boolean {
    return (
      this.state.nextAttemptTime !== undefined &&
      Date.now() >= this.state.nextAttemptTime
    );
  }

  /**
   * Manually reset the circuit breaker
   */
  reset(): void {
    this.state = {
      state: CircuitState.CLOSED,
      failureCount: 0,
      successCount: 0,
      requestCount: 0,
    };
    logger.info(`Circuit breaker ${this.name}: Manually reset`);
  }

  /**
   * Get current state information
   */
  getState(): CircuitBreakerState & { name: string } {
    return {
      name: this.name,
      ...this.state,
    };
  }
}

/**
 * Circuit Breaker Registry
 */
class CircuitBreakerRegistry {
  private breakers: Map<string, CircuitBreaker> = new Map();
  private static instance: CircuitBreakerRegistry;

  private constructor() {}

  static getInstance(): CircuitBreakerRegistry {
    if (!CircuitBreakerRegistry.instance) {
      CircuitBreakerRegistry.instance = new CircuitBreakerRegistry();
    }
    return CircuitBreakerRegistry.instance;
  }

  getOrCreate(name: string, options?: Partial<CircuitBreakerOptions>): CircuitBreaker {
    if (!this.breakers.has(name)) {
      this.breakers.set(name, new CircuitBreaker(name, options));
    }
    return this.breakers.get(name)!;
  }

  get(name: string): CircuitBreaker | undefined {
    return this.breakers.get(name);
  }

  getAllStates(): Array<CircuitBreakerState & { name: string }> {
    return Array.from(this.breakers.values()).map((breaker) => breaker.getState());
  }

  resetAll(): void {
    for (const breaker of this.breakers.values()) {
      breaker.reset();
    }
  }
}

export const circuitBreakerRegistry = CircuitBreakerRegistry.getInstance();
