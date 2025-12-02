# Requirements Document

## Introduction

This document specifies the requirements for upgrading the Visual Analysis System to deliver a deterministic, resilient, zero-surprise image analysis and prompt extraction stack. The system analyzes uploaded images, extracts visual characteristics (category, palette, composition), and generates AI prompts based on the analysis.

## Glossary

- **Image Analysis System**: The component that processes images to extract visual metadata and generate prompts
- **Provider Chain**: Ordered sequence of analysis providers (backend → OpenAI Vision → mock fallback)
- **Deterministic Output**: Same input always produces identical output regardless of execution time
- **FNV-1a Hash**: Fast non-cryptographic hash function used for deterministic selection
- **Fallback Chain**: Metadata tracking which providers were attempted and their outcomes
- **Mock Fallback**: Local deterministic analysis when external providers fail

## Requirements

### Requirement 1

**User Story:** As a user, I want the image analysis to produce consistent results, so that I can rely on the generated prompts being reproducible.

#### Acceptance Criteria

1. WHEN the system analyzes an image with a given URL and seed THEN the Image Analysis System SHALL produce byte-identical output across multiple executions
2. WHEN Math.random is used in category detection or prompt enrichment THEN the Image Analysis System SHALL replace it with hash-based deterministic selection
3. WHEN selecting from template arrays THEN the Image Analysis System SHALL use FNV-1a hash with configurable seed for stable selection
4. WHEN the user provides a seed parameter THEN the Image Analysis System SHALL record the seed in response metadata
5. IF no seed is provided THEN the Image Analysis System SHALL use default seed 1337 for deterministic behavior

### Requirement 2

**User Story:** As a user, I want the system to handle provider failures gracefully, so that I always receive analysis results even when external services are unavailable.

#### Acceptance Criteria

1. WHEN the backend provider times out (3s limit) THEN the Image Analysis System SHALL attempt OpenAI Vision provider
2. WHEN OpenAI Vision times out (4s limit) THEN the Image Analysis System SHALL fall back to deterministic mock analysis
3. WHEN any provider fails THEN the Image Analysis System SHALL record the failure in fallbackChain metadata
4. WHEN all external providers fail THEN the Image Analysis System SHALL return mock analysis with method="mock" in metadata
5. WHILE a provider circuit breaker is open THEN the Image Analysis System SHALL skip that provider and proceed to next in chain

### Requirement 3

**User Story:** As a user, I want to see which analysis method was used, so that I understand the reliability of the results.

#### Acceptance Criteria

1. WHEN analysis completes THEN the Image Analysis System SHALL return metadata with wasAnalyzed, method, fallbackChain, durationMs fields
2. WHEN category is detected THEN the Image Analysis System SHALL include category in response metadata
3. WHEN palette is extracted THEN the Image Analysis System SHALL include palette array in response metadata
4. WHEN cache is hit THEN the Image Analysis System SHALL set cacheHit=true in metadata
5. WHEN provider states are tracked THEN the Image Analysis System SHALL include providerStates array with name, ok, status, durationMs, error fields

### Requirement 4

**User Story:** As a user, I want the UI to clearly indicate the analysis status and method, so that I can make informed decisions about the results.

#### Acceptance Criteria

1. WHEN analysis is in progress THEN the UI SHALL display a loading state with cancel capability
2. WHEN analysis completes THEN the UI SHALL display badges for method, category, and palette
3. WHEN mock fallback is used THEN the UI SHALL display a warning banner indicating offline/mock mode
4. WHEN an error occurs THEN the UI SHALL display distinct toast messages for validation (400), timeout (408), and server (500) errors
5. WHEN seed is provided THEN the UI SHALL display the seed value used for analysis

### Requirement 5

**User Story:** As a developer, I want proper input validation, so that the system handles edge cases safely.

#### Acceptance Criteria

1. WHEN URL is missing or empty THEN the Image Analysis System SHALL return 400 validation error
2. WHEN URL length exceeds 2048 characters THEN the Image Analysis System SHALL return 400 validation error
3. WHEN URL protocol is not http or https THEN the Image Analysis System SHALL return 400 validation error
4. IF image content-length exceeds 10MB THEN the Image Analysis System SHALL return 413 error or graceful fallback
5. WHEN data: URIs are submitted THEN the Image Analysis System SHALL block them unless allowData flag is set

### Requirement 6

**User Story:** As a developer, I want proper encoding handling, so that Turkish and special characters are processed correctly.

#### Acceptance Criteria

1. WHEN processing text with Turkish characters THEN the Image Analysis System SHALL preserve UTF-8 encoding without mojibake
2. WHEN using dynamic regex patterns THEN the Image Analysis System SHALL apply escapeRegExp to prevent regex injection
3. WHEN normalizing URLs THEN the Image Analysis System SHALL trim whitespace, lowercase host, and preserve path/query
4. WHEN generating color labels THEN the Image Analysis System SHALL use deterministic mapping without random wording
5. WHEN cleaning up prompts THEN the Image Analysis System SHALL remove duplicate commas, double spaces, and apply consistent casing

### Requirement 7

**User Story:** As a developer, I want caching and performance optimization, so that repeated requests are fast and efficient.

#### Acceptance Criteria

1. WHEN the same URL+seed combination is requested THEN the Image Analysis System SHALL return cached result if within TTL (10 minutes)
2. WHEN cache is hit THEN the Image Analysis System SHALL set cacheHit=true and return low durationMs
3. WHEN noCache flag is set THEN the Image Analysis System SHALL bypass cache and perform fresh analysis
4. WHEN cache reaches 256 entries THEN the Image Analysis System SHALL evict oldest entries (LRU)
5. WHILE under load (100 RPS) THEN the Image Analysis System SHALL maintain p95 latency under 600ms for mock path

### Requirement 8

**User Story:** As a developer, I want observability and telemetry, so that I can monitor system health and debug issues.

#### Acceptance Criteria

1. WHEN analysis completes THEN the Image Analysis System SHALL log requestId, method, fallbackChain, durations, and errorCode
2. WHEN provider timeout occurs THEN the Image Analysis System SHALL increment provider_timeout_total metric
3. WHEN fallback is triggered THEN the Image Analysis System SHALL increment image_analysis_fallback_total metric
4. WHEN determinism drift is detected THEN the Image Analysis System SHALL increment determinism_drift_total metric (should stay 0)
5. WHEN circuit breaker opens THEN the Image Analysis System SHALL log the event and increment provider_circuit_open_total metric
