# Implementation Plan

## 1. Core Utility Functions

- [x] 1.1 Create hash utilities module
  - Create `frontend/src/lib/image-analysis/hash.ts`
  - Implement `fnv1aHash(str: string, seed?: number): number` for deterministic selection
  - Implement `stableSelect<T>(array: T[], hash: number, index: number): T`
  - Implement `normalizeUrl(url: string): string` for consistent hashing
  - _Requirements: 1.2, 1.3, 6.3_

- [ ]* 1.2 Write property tests for hash utilities
  - **Property 2: Hash Function Consistency**
  - **Property 3: Stable Selection Consistency**
  - **Property 15: URL Normalization**
  - **Validates: Requirements 1.2, 1.3, 6.3**

- [x] 1.3 Create encoding utilities
  - Create `frontend/src/lib/image-analysis/encoding.ts`
  - Implement `escapeRegExp(str: string): string` for regex safety
  - Implement `preserveTurkishChars(text: string): string` for UTF-8 handling
  - Implement `cleanupPrompt(text: string): string` for consistent formatting
  - _Requirements: 6.1, 6.2, 6.5_

- [ ]* 1.4 Write property tests for encoding utilities
  - **Property 13: Turkish Character Preservation**
  - **Property 14: Regex Escape Safety**
  - **Property 17: Prompt Cleanup Consistency**
  - **Validates: Requirements 6.1, 6.2, 6.5**

## 2. Input Validation

- [x] 2.1 Create input validator module
  - Create `frontend/src/lib/image-analysis/validator.ts`
  - Implement URL validation (required, length <= 2048, protocol http/https)
  - Implement seed validation (optional number)
  - Implement data URI blocking (unless allowData flag)
  - _Requirements: 5.1, 5.2, 5.3, 5.5_

- [ ]* 2.2 Write property tests for input validation
  - **Property 9: URL Validation - Empty**
  - **Property 10: URL Validation - Length**
  - **Property 11: URL Validation - Protocol**
  - **Property 12: Data URI Blocking**
  - **Validates: Requirements 5.1, 5.2, 5.3, 5.5**

## 3. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## 4. Cache Layer Implementation

- [x] 4.1 Create LRU cache module
  - Create `frontend/src/lib/image-analysis/cache.ts`
  - Implement LRU cache with max 256 entries
  - Implement TTL of 10 minutes
  - Implement cache key generation from normalized URL + seed
  - _Requirements: 7.1, 7.4_

- [ ]* 4.2 Write property tests for cache
  - **Property 8: Cache Hit Behavior**
  - **Property 18: NoCache Flag Bypass**
  - **Property 19: LRU Eviction**
  - **Validates: Requirements 7.1, 7.2, 7.3, 7.4**

## 5. Provider Implementation

- [x] 5.1 Create provider interfaces and types
  - Create `frontend/src/lib/image-analysis/providers/types.ts`
  - Define `AnalysisProvider` interface
  - Define `ProviderState` interface
  - Define `AnalysisOptions` interface
  - _Requirements: 2.1, 3.5_

- [x] 5.2 Implement backend provider
  - Create `frontend/src/lib/image-analysis/providers/backend.ts`
  - Implement timeout (3s) with AbortController
  - Implement 1 retry with exponential backoff
  - Track provider state in response
  - _Requirements: 2.1, 2.3_

- [x] 5.3 Implement OpenAI Vision provider
  - Create `frontend/src/lib/image-analysis/providers/openai.ts`
  - Implement timeout (4s) with AbortController
  - Implement 1 retry with exponential backoff
  - Track provider state in response
  - _Requirements: 2.2, 2.3_

- [x] 5.4 Implement mock fallback provider
  - Create `frontend/src/lib/image-analysis/providers/mock.ts`
  - Implement deterministic mock analysis using hash
  - Use category templates with stable selection
  - Generate deterministic prompts
  - _Requirements: 2.4, 1.1_

- [ ]* 5.5 Write property tests for providers
  - **Property 5: Fallback Chain Recording**
  - **Property 6: Mock Fallback Guarantee**
  - **Validates: Requirements 2.1, 2.2, 2.3, 2.4**

## 6. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## 7. Analysis Service Implementation

- [x] 7.1 Create color labeling module
  - Create `frontend/src/lib/image-analysis/colors.ts`
  - Implement deterministic color-to-label mapping
  - Remove any random wording selection
  - _Requirements: 6.4_

- [ ]* 7.2 Write property test for color labeling
  - **Property 16: Color Label Determinism**
  - **Validates: Requirements 6.4**

- [x] 7.3 Create category detection module
  - Create `frontend/src/lib/image-analysis/category.ts`
  - Implement keyword-based heuristic detection
  - Implement hash-based fallback for tie-breaking
  - Remove Math.random usage
  - _Requirements: 1.2, 3.2_

- [x] 7.4 Create main analysis service
  - Create `frontend/src/lib/image-analysis/service.ts`
  - Implement provider chain orchestration
  - Integrate cache layer
  - Implement metadata assembly
  - Track seed in response
  - _Requirements: 1.4, 3.1, 3.4_

- [ ]* 7.5 Write property tests for analysis service
  - **Property 1: Deterministic Output**
  - **Property 4: Seed Recording**
  - **Property 7: Metadata Completeness**
  - **Validates: Requirements 1.1, 1.4, 3.1**

## 8. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## 9. API Route Implementation

- [x] 9.1 Refactor /api/image-analysis route
  - Update `frontend/src/app/api/image-analysis/route.ts`
  - Integrate new analysis service
  - Implement proper error responses (400, 408, 413, 500)
  - Return complete metadata schema
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [ ]* 9.2 Write integration tests for API route
  - Test validation error responses
  - Test successful analysis flow
  - Test fallback scenarios
  - Test cache behavior
  - _Requirements: All_

## 10. UI Integration

- [x] 10.1 Update API client
  - Update `frontend/src/lib/api/image-analysis.ts`
  - Add AbortController support for cancellation
  - Implement error mapping for toast messages
  - Handle all metadata fields
  - _Requirements: 4.1, 4.4_

- [x] 10.2 Update Image Analyzer UI component
  - Update image analyzer component
  - Display method/category/palette badges
  - Display seed value when provided
  - Add warning banner for mock fallback mode
  - Add loading state with cancel button
  - _Requirements: 4.1, 4.2, 4.3, 4.5_

- [x] 10.3 Implement error toast mapping
  - Map 400 errors to validation messages
  - Map 408 errors to timeout messages
  - Map 413 errors to size limit messages
  - Map 500 errors to generic error messages
  - _Requirements: 4.4_

## 11. Cleanup and Migration

- [x] 11.1 Remove deprecated code
  - Remove Math.random usage from category detection
  - Remove random prompt enrichment
  - Remove old non-deterministic helpers
  - _Requirements: 1.2_

- [x] 11.2 Create shared types
  - Create `frontend/src/lib/image-analysis/types.ts`
  - Export AnalyzedImage interface
  - Export AnalysisMetadata interface
  - Export all provider types
  - _Requirements: 3.1, 3.5_

- [x] 11.3 Create module index
  - Create `frontend/src/lib/image-analysis/index.ts`
  - Export all public APIs
  - Document usage examples
  - _Requirements: All_

## 12. Final Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
