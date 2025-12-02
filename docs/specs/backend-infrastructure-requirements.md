# Backend Infrastructure - Requirements (COMPLETED)

> **Status:** ✅ All core tasks completed
> **Completed Date:** December 2024

---

# Requirements Document

## Introduction

This document specifies the infrastructure requirements for the FLUX AI PRO backend. The system requires job queues for image/video generation, health monitoring, metrics collection, and robust transaction handling for credit operations.

## Glossary

- **BullMQ**: Redis-based job queue library for Node.js
- **Worker**: Background process that executes queued jobs
- **Health Check**: Endpoint to verify service availability
- **Readiness Probe**: Endpoint to verify service can accept traffic
- **Prometheus**: Metrics collection and monitoring system
- **Circuit Breaker**: Pattern to prevent cascading failures

## Requirements

### Requirement 1

**User Story:** As a system administrator, I want image generation jobs queued, so that the system can handle high load without blocking.

#### Acceptance Criteria

1. ✅ WHEN an image generation request is received THEN the Backend SHALL create a job in the imageGeneration queue
2. ✅ WHEN a job is created THEN the Backend SHALL return a job ID for status tracking
3. ✅ WHEN a job fails THEN the Backend SHALL retry with exponential backoff (max 3 retries)
4. ✅ WHEN a job exceeds retry limit THEN the Backend SHALL mark as failed and refund credits
5. ✅ WHEN job status is requested THEN the Backend SHALL return current status (pending/processing/completed/failed)

### Requirement 2

**User Story:** As a system administrator, I want video generation infrastructure ready, so that video features can be added later.

#### Acceptance Criteria

1. ✅ WHEN video generation is requested THEN the Backend SHALL create a job in the videoGeneration queue
2. ✅ WHEN video job type is defined THEN the Backend SHALL include VIDEO_GENERATION in JobType enum
3. ✅ WHEN video worker is implemented THEN the Backend SHALL process jobs from videoGeneration queue
4. ✅ WHEN video generation fails THEN the Backend SHALL follow same retry/refund pattern as images
5. ✅ WHEN video job completes THEN the Backend SHALL store result in videos table

### Requirement 3

**User Story:** As a developer, I want credit transactions to be atomic, so that users never lose credits due to race conditions.

#### Acceptance Criteria

1. ✅ WHEN credits are deducted THEN the Backend SHALL use Prisma transaction for atomicity
2. ✅ WHEN job creation and credit deduction occur THEN the Backend SHALL execute in single transaction
3. ✅ WHEN transaction fails THEN the Backend SHALL rollback all changes
4. ✅ WHEN credits are refunded THEN the Backend SHALL record reason and balanceAfter
5. ✅ WHEN deadlock occurs THEN the Backend SHALL retry transaction with exponential backoff

### Requirement 4

**User Story:** As a system administrator, I want health and readiness endpoints, so that orchestrators can manage service lifecycle.

#### Acceptance Criteria

1. ✅ WHEN /health is called THEN the Backend SHALL return 200 if server is running
2. ✅ WHEN /ready is called THEN the Backend SHALL verify database connection
3. ✅ WHEN /ready is called THEN the Backend SHALL verify Redis connection
4. ✅ WHEN /ready is called THEN the Backend SHALL verify worker queue health
5. ✅ IF any dependency is unhealthy THEN the Backend SHALL return 503 Service Unavailable

### Requirement 5

**User Story:** As a system administrator, I want Prometheus metrics, so that I can monitor system performance.

#### Acceptance Criteria

1. ✅ WHEN /metrics is called THEN the Backend SHALL return Prometheus-formatted metrics
2. ✅ WHEN a request is processed THEN the Backend SHALL record request duration histogram
3. ✅ WHEN a job is enqueued THEN the Backend SHALL increment jobs_enqueued_total counter
4. ✅ WHEN a job completes THEN the Backend SHALL increment jobs_completed_total counter
5. ✅ WHEN a job fails THEN the Backend SHALL increment jobs_failed_total counter

### Requirement 6

**User Story:** As a developer, I want request tracing, so that I can debug issues across services.

#### Acceptance Criteria

1. ✅ WHEN a request is received THEN the Backend SHALL generate or propagate request-id header
2. ✅ WHEN logging THEN the Backend SHALL include request-id in all log entries
3. ✅ WHEN calling external services THEN the Backend SHALL forward request-id header
4. ✅ WHEN job is created THEN the Backend SHALL store request-id in job metadata
5. ✅ WHEN error occurs THEN the Backend SHALL include request-id in error response

### Requirement 7

**User Story:** As a system administrator, I want asset cache management, so that external API data stays fresh.

#### Acceptance Criteria

1. ✅ WHEN PolyHaven/ambientCG data is cached THEN the Backend SHALL set TTL on cache entries
2. ✅ WHEN cache TTL expires THEN the Backend SHALL refresh data from source
3. ✅ WHEN cache refresh fails THEN the Backend SHALL serve stale data with warning
4. ✅ WHEN cron job runs THEN the Backend SHALL proactively refresh expiring entries
5. ✅ WHEN cache is cleared THEN the Backend SHALL log the action with reason
