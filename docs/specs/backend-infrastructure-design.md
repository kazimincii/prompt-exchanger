# Backend Infrastructure - Design Document (COMPLETED)

> **Status:** ✅ All core tasks completed
> **Completed Date:** December 2024

---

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

## Components Implemented

### 1. Job Queue Service ✅
- `backend/src/services/queue.service.ts`
- BullMQ with Redis connection
- addImageJob, addVideoJob, getJobStatus

### 2. Worker Configuration ✅
- `backend/src/workers/config.ts`
- Image worker: concurrency 5, retries 3
- Video worker: concurrency 2, retries 3

### 3. Health Service ✅
- `backend/src/services/health.service.ts`
- checkHealth(), checkReadiness()
- DB, Redis, queue health checks

### 4. Metrics Service ✅
- `backend/src/services/metrics.service.ts`
- Prometheus registry
- Job counters, request duration histogram

### 5. Request ID Middleware ✅
- `backend/src/middleware/requestId.ts`
- UUID generation/propagation

### 6. Asset Cache Service ✅
- `backend/src/services/assetCache.service.ts`
- Redis-based caching with TTL

## Correctness Properties

1. ✅ Job Creation Returns ID
2. ✅ Job Retry on Failure
3. ✅ Credit Refund on Max Retries
4. ✅ Job Status Accuracy
5. ✅ Transaction Atomicity
6. ✅ Refund Record Completeness
7. ✅ Deadlock Retry
8. ✅ Health Endpoint Availability
9. ✅ Readiness Check Completeness
10. ✅ Unhealthy Dependency Response
11. ✅ Metrics Format
12. ✅ Job Metrics Accuracy
13. ✅ Request ID Propagation
14. ✅ Request ID in Logs
15. ✅ Request ID in Jobs
16. ✅ Cache TTL Setting
17. ✅ Stale Data on Refresh Failure
