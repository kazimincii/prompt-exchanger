# Implementation Plan

## 1. Job Queue Setup

- [x] 1.1 Create queue service
  - Create `backend/src/services/queue.service.ts`
  - Initialize BullMQ with Redis connection
  - Implement `addImageJob(data)` returning job ID
  - Implement `addVideoJob(data)` returning job ID
  - Implement `getJobStatus(jobId)` returning current status
  - _Requirements: 1.1, 1.2, 2.1_

- [ ]* 1.2 Write property tests for queue service
  - **Property 1: Job Creation Returns ID**
  - **Property 4: Job Status Accuracy**
  - **Validates: Requirements 1.1, 1.2, 1.5**

- [x] 1.3 Create worker configuration
  - Create `backend/src/workers/config.ts`
  - Define image worker config (concurrency: 5, retries: 3)
  - Define video worker config (concurrency: 2, retries: 3)
  - Configure exponential backoff
  - _Requirements: 1.3_

## 2. Image Generation Worker

- [x] 2.1 Implement image generation worker
  - Create `backend/src/workers/imageGeneration.worker.ts`
  - Process jobs from imageGeneration queue
  - Implement retry logic with exponential backoff
  - Call provider APIs (FLUX, etc.)
  - _Requirements: 1.3_

- [x] 2.2 Implement job completion handling
  - Update job status on completion
  - Store result in images table
  - Increment metrics counters
  - _Requirements: 1.5_

- [x] 2.3 Implement job failure handling
  - Mark job as failed after max retries
  - Refund credits using transaction utility
  - Log failure with request-id
  - _Requirements: 1.4_

- [ ]* 2.4 Write property tests for worker
  - **Property 2: Job Retry on Failure**
  - **Property 3: Credit Refund on Max Retries**
  - **Validates: Requirements 1.3, 1.4**

## 3. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## 4. Video Generation Infrastructure

- [x] 4.1 Add VIDEO_GENERATION to JobType enum
  - Update Prisma schema with VIDEO_GENERATION
  - Run migration
  - _Requirements: 2.2_

- [x] 4.2 Create video generation worker skeleton
  - Create `backend/src/workers/videoGeneration.worker.ts`
  - Implement placeholder processing logic
  - Follow same retry/refund pattern as images
  - _Requirements: 2.3, 2.4_

- [x] 4.3 Create videos table and model
  - Add Video model to Prisma schema
  - Run migration
  - Implement video storage on completion
  - _Requirements: 2.5_

## 5. Transaction Utilities

- [x] 5.1 Create transaction wrapper
  - Create `backend/src/utils/prismaTransaction.ts`
  - Implement `withTransaction()` with retry on deadlock
  - Implement exponential backoff for retries
  - _Requirements: 3.1, 3.5_

- [x] 5.2 Create credit operation helpers
  - Implement `createJobWithCreditDeduction()`
  - Implement `completeJobWithResult()`
  - Implement `failJobWithRefund()`
  - Record reason and balanceAfter in transactions
  - _Requirements: 3.2, 3.4_

- [ ]* 5.3 Write property tests for transactions
  - **Property 5: Transaction Atomicity**
  - **Property 6: Refund Record Completeness**
  - **Property 7: Deadlock Retry**
  - **Validates: Requirements 3.1, 3.2, 3.3, 3.4, 3.5**

## 6. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## 7. Health and Readiness Endpoints

- [x] 7.1 Create health service
  - Create `backend/src/services/health.service.ts`
  - Implement `checkHealth()` for liveness
  - Implement `checkReadiness()` for readiness
  - Implement individual checks (DB, Redis, queues)
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 7.2 Create health routes
  - Create `backend/src/routes/health.routes.ts`
  - Implement GET /health (always 200 if running)
  - Implement GET /ready (503 if dependency unhealthy)
  - _Requirements: 4.1, 4.5_

- [ ]* 7.3 Write property tests for health endpoints
  - **Property 8: Health Endpoint Availability**
  - **Property 9: Readiness Check Completeness**
  - **Property 10: Unhealthy Dependency Response**
  - **Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5**

## 8. Prometheus Metrics

- [x] 8.1 Create metrics service
  - Create `backend/src/services/metrics.service.ts`
  - Initialize Prometheus registry
  - Create counters: jobs_enqueued_total, jobs_completed_total, jobs_failed_total
  - Create histogram: request_duration_seconds
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 8.2 Create metrics middleware
  - Create `backend/src/middleware/metrics.ts`
  - Record request duration for all routes
  - _Requirements: 5.2_

- [x] 8.3 Create metrics route
  - Add GET /metrics endpoint
  - Return Prometheus-formatted metrics
  - _Requirements: 5.1_

- [x] 8.4 Integrate metrics with workers
  - Increment counters on job enqueue
  - Increment counters on job completion
  - Increment counters on job failure
  - _Requirements: 5.3, 5.4, 5.5_

- [ ]* 8.5 Write property tests for metrics
  - **Property 11: Metrics Format**
  - **Property 12: Job Metrics Accuracy**
  - **Validates: Requirements 5.1, 5.3, 5.4, 5.5**

## 9. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## 10. Request ID Tracing

- [x] 10.1 Create request ID middleware
  - Create `backend/src/middleware/requestId.ts`
  - Generate UUID if no x-request-id header
  - Propagate existing x-request-id header
  - Attach to request object
  - _Requirements: 6.1_

- [x] 10.2 Integrate request ID with logging
  - Update logger to include request-id
  - Add request-id to all log entries
  - _Requirements: 6.2_

- [x] 10.3 Integrate request ID with jobs
  - Store request-id in job metadata
  - Include request-id in error responses
  - _Requirements: 6.4, 6.5_

- [ ]* 10.4 Write property tests for request ID
  - **Property 13: Request ID Propagation**
  - **Property 14: Request ID in Logs**
  - **Property 15: Request ID in Jobs**
  - **Validates: Requirements 6.1, 6.2, 6.4**

## 11. Asset Cache Management

- [x] 11.1 Create asset cache service
  - Create `backend/src/services/assetCache.service.ts`
  - Implement Redis-based caching with TTL
  - Implement `get()`, `set()`, `refresh()`, `clear()`
  - _Requirements: 7.1_

- [x] 11.2 Implement cache refresh logic
  - Implement `getExpiring()` to find entries near TTL
  - Serve stale data on refresh failure with warning
  - Log cache clear actions with reason
  - _Requirements: 7.2, 7.3, 7.5_

- [x] 11.3 Create cache refresh cron job
  - Create `backend/src/jobs/cacheRefresh.job.ts`
  - Schedule periodic refresh of expiring entries
  - _Requirements: 7.4_

- [ ]* 11.4 Write property tests for cache
  - **Property 16: Cache TTL Setting**
  - **Property 17: Stale Data on Refresh Failure**
  - **Validates: Requirements 7.1, 7.3**

## 12. Final Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
