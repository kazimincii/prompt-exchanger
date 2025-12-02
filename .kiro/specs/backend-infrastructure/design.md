# Design Document - Backend Infrastructure

## Overview

This design document describes the infrastructure components for the FLUX AI PRO backend, including job queues, health monitoring, metrics collection, and transaction handling.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Express Server                            │
├─────────────────────────────────────────────────────────────────┤
│  Request Pipeline                                                │
│  ├── Request ID Middleware (generate/propagate)                 │
│  ├── Metrics Middleware (duration histogram)                    │
│  └── Route Handlers                                             │
├─────────────────────────────────────────────────────────────────┤
│  Health Endpoints                                                │
│  ├── GET /health (liveness)                                     │
│  ├── GET /ready (readiness)                                     │
│  └── GET /metrics (Prometheus)                                  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        Job Queue System                          │
├─────────────────────────────────────────────────────────────────┤
│  BullMQ Queues (Redis-backed)                                    │
│  ├── imageGeneration queue                                      │
│  ├── videoGeneration queue                                      │
│  └── assetCacheRefresh queue                                    │
├─────────────────────────────────────────────────────────────────┤
│  Workers                                                         │
│  ├── ImageGenerationWorker                                      │
│  ├── VideoGenerationWorker (skeleton)                           │
│  └── AssetCacheWorker                                           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Transaction Layer                            │
├─────────────────────────────────────────────────────────────────┤
│  Prisma Transaction Utilities                                    │
│  ├── withTransaction() - retry on deadlock                      │
│  ├── createJobWithCreditDeduction()                             │
│  ├── completeJobWithResult()                                    │
│  └── failJobWithRefund()                                        │
└─────────────────────────────────────────────────────────────────┘
```

## Components and Interfaces

### 1. Job Queue Service (`services/queue.service.ts`)

```typescript
interface JobData {
  userId: string;
  requestId: string;
  prompt: string;
  model: string;
  options: Record<string, unknown>;
}

interface JobResult {
  success: boolean;
  url?: string;
  error?: string;
}

class QueueService {
  addImageJob(data: JobData): Promise<string>;
  addVideoJob(data: JobData): Promise<string>;
  getJobStatus(jobId: string): Promise<JobStatus>;
  getJobProgress(jobId: string): Promise<number>;
}

enum JobStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}
```

### 2. Worker Configuration (`workers/config.ts`)

```typescript
interface WorkerConfig {
  concurrency: number;
  maxRetries: number;
  backoffType: 'exponential' | 'fixed';
  backoffDelay: number;
  timeout: number;
}

const imageWorkerConfig: WorkerConfig = {
  concurrency: 5,
  maxRetries: 3,
  backoffType: 'exponential',
  backoffDelay: 1000,
  timeout: 120000,
};

const videoWorkerConfig: WorkerConfig = {
  concurrency: 2,
  maxRetries: 3,
  backoffType: 'exponential',
  backoffDelay: 2000,
  timeout: 300000,
};
```

### 3. Health Service (`services/health.service.ts`)

```typescript
interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
}

interface ReadinessStatus {
  status: 'ready' | 'not_ready';
  checks: {
    database: boolean;
    redis: boolean;
    queues: boolean;
  };
}

class HealthService {
  checkHealth(): HealthStatus;
  checkReadiness(): Promise<ReadinessStatus>;
  checkDatabase(): Promise<boolean>;
  checkRedis(): Promise<boolean>;
  checkQueues(): Promise<boolean>;
}
```

### 4. Metrics Service (`services/metrics.service.ts`)

```typescript
import { Registry, Counter, Histogram } from 'prom-client';

class MetricsService {
  private registry: Registry;
  
  // Counters
  jobsEnqueued: Counter;
  jobsCompleted: Counter;
  jobsFailed: Counter;
  
  // Histograms
  requestDuration: Histogram;
  jobDuration: Histogram;
  
  getMetrics(): Promise<string>;
  incrementJobEnqueued(type: string): void;
  incrementJobCompleted(type: string): void;
  incrementJobFailed(type: string): void;
  recordRequestDuration(method: string, path: string, duration: number): void;
}
```

### 5. Request ID Middleware (`middleware/requestId.ts`)

```typescript
interface RequestWithId extends Request {
  requestId: string;
}

function requestIdMiddleware(): RequestHandler;
function getRequestId(req: Request): string;
function propagateRequestId(headers: Record<string, string>): Record<string, string>;
```

### 6. Asset Cache Service (`services/assetCache.service.ts`)

```typescript
interface CacheEntry<T> {
  data: T;
  cachedAt: Date;
  expiresAt: Date;
  source: string;
}

class AssetCacheService {
  get<T>(key: string): Promise<CacheEntry<T> | null>;
  set<T>(key: string, data: T, ttlSeconds: number): Promise<void>;
  refresh(key: string): Promise<void>;
  clear(key: string, reason: string): Promise<void>;
  getExpiring(withinSeconds: number): Promise<string[]>;
}
```

## Data Models

### Job (Prisma - existing)

```prisma
model Job {
  id          String    @id @default(cuid())
  userId      String
  type        JobType
  status      JobStatus
  prompt      String
  model       String
  inputData   Json
  outputData  Json?
  error       String?
  requestId   String?
  attempts    Int       @default(0)
  createdAt   DateTime  @default(now())
  startedAt   DateTime?
  completedAt DateTime?
  user        User      @relation(fields: [userId], references: [id])
}

enum JobType {
  IMAGE_GENERATION
  VIDEO_GENERATION
}

enum JobStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Job Creation Returns ID
*For any* valid image generation request, the system SHALL return a job ID that can be used for status tracking.
**Validates: Requirements 1.1, 1.2**

### Property 2: Job Retry on Failure
*For any* failed job with attempts < maxRetries, the system SHALL retry with exponential backoff.
**Validates: Requirements 1.3**

### Property 3: Credit Refund on Max Retries
*For any* job that exceeds retry limit, the system SHALL mark as failed and refund credits.
**Validates: Requirements 1.4**

### Property 4: Job Status Accuracy
*For any* job status request, the system SHALL return the current accurate status.
**Validates: Requirements 1.5**

### Property 5: Transaction Atomicity
*For any* job creation with credit deduction, both operations SHALL succeed or both SHALL fail.
**Validates: Requirements 3.1, 3.2, 3.3**

### Property 6: Refund Record Completeness
*For any* credit refund, the transaction record SHALL include reason and balanceAfter.
**Validates: Requirements 3.4**

### Property 7: Deadlock Retry
*For any* transaction that encounters deadlock, the system SHALL retry with exponential backoff.
**Validates: Requirements 3.5**

### Property 8: Health Endpoint Availability
*For any* call to /health while server is running, the system SHALL return 200 OK.
**Validates: Requirements 4.1**

### Property 9: Readiness Check Completeness
*For any* call to /ready, the system SHALL verify database, Redis, and queue health.
**Validates: Requirements 4.2, 4.3, 4.4**

### Property 10: Unhealthy Dependency Response
*For any* unhealthy dependency, the /ready endpoint SHALL return 503.
**Validates: Requirements 4.5**

### Property 11: Metrics Format
*For any* call to /metrics, the response SHALL be valid Prometheus format.
**Validates: Requirements 5.1**

### Property 12: Job Metrics Accuracy
*For any* job lifecycle event, the corresponding counter SHALL be incremented.
**Validates: Requirements 5.3, 5.4, 5.5**

### Property 13: Request ID Propagation
*For any* incoming request, the system SHALL generate or propagate a request-id.
**Validates: Requirements 6.1**

### Property 14: Request ID in Logs
*For any* log entry during request processing, the entry SHALL include request-id.
**Validates: Requirements 6.2**

### Property 15: Request ID in Jobs
*For any* created job, the job metadata SHALL include the originating request-id.
**Validates: Requirements 6.4**

### Property 16: Cache TTL Setting
*For any* cached asset data, the cache entry SHALL have a TTL set.
**Validates: Requirements 7.1**

### Property 17: Stale Data on Refresh Failure
*For any* cache refresh failure, the system SHALL serve stale data with warning.
**Validates: Requirements 7.3**

## Error Handling

### Job Errors

| Scenario | Action |
|----------|--------|
| Provider timeout | Retry with backoff |
| Provider 5xx | Retry with backoff |
| Invalid input | Fail immediately, refund |
| Max retries exceeded | Mark failed, refund |
| Credit insufficient | Reject before queue |

### Health Check Errors

| Check | Failure Response |
|-------|------------------|
| Database | 503 with `database: false` |
| Redis | 503 with `redis: false` |
| Queue | 503 with `queues: false` |

## Testing Strategy

### Property-Based Testing

- Library: **fast-check** for TypeScript
- Minimum iterations: 100 per property
- Format: `**Feature: backend-infrastructure, Property {number}: {property_text}**`

### Test Categories

1. **Queue Tests**: Job creation, status, retry behavior
2. **Transaction Tests**: Atomicity, rollback, deadlock retry
3. **Health Tests**: Endpoint responses, dependency checks
4. **Metrics Tests**: Counter increments, histogram recording
5. **Request ID Tests**: Generation, propagation, logging
6. **Cache Tests**: TTL, refresh, stale data serving
