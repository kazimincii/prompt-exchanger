# Implementation Plan

## 1. Core Utility Functions

- [x] 1.1 Create utility module with escapeRegExp and hash functions
  - Create `frontend/src/lib/translate/utils.ts`
  - Implement `escapeRegExp(str: string): string` for regex-safe dictionary keys
  - Implement `fnv1aHash(str: string, seed?: number): number` for deterministic selection
  - Implement `stableSelect<T>(array: T[], hash: number, index: number): T`
  - _Requirements: 1.2, 2.2_

- [x] 1.2 Write property test for escapeRegExp
  - **Property 2: Regex Safety**
  - **Validates: Requirements 1.2**

- [x] 1.3 Create Turkish text utilities
  - Create `frontend/src/lib/translate/turkish.ts`
  - Implement `normalizeTurkish(text: string): string` with proper UTF-8 handling
  - Implement `isTurkish(text: string): boolean` with validated regex `[çğıöşüÇĞİÖŞÜ]`
  - Fix all Turkish character encoding issues in existing dictionaries
  - _Requirements: 1.1, 1.3, 1.4_

- [x] 1.4 Write property test for Turkish character handling
  - **Property 1: Turkish Character Preservation**
  - **Property 3: Turkish Language Detection**
  - **Validates: Requirements 1.1, 1.3**

- [x] 1.5 Create text cleanup pipeline
  - Create `frontend/src/lib/translate/cleanup.ts`
  - Implement `cleanupText(text: string): string` with deterministic rules
  - Implement `sanitizeInput(text: string): string` for HTML/JS removal
  - Implement Unicode NFC normalization
  - _Requirements: 2.3, 7.2, 7.4_

- [x] 1.6 Write property test for sanitization and normalization
  - **Property 14: HTML/JS Sanitization**
  - **Property 15: Unicode Normalization**
  - **Validates: Requirements 7.2, 7.4**

## 2. Dictionary Module Refactoring

- [x] 2.1 Modularize dictionary structure
  - Create `frontend/src/lib/translate/dictionaries/` folder
  - Split PROMPT_TERMS into modules: camera.ts, lighting.ts, atmosphere.ts, style.ts, automotive.ts
  - Apply escapeRegExp to all dictionary keys
  - Sort terms by length (longest first) for correct matching
  - _Requirements: 1.2_

- [x] 2.2 Create dictionary matcher with glossary tracking
  - Create `frontend/src/lib/translate/dictionary-matcher.ts`
  - Implement `applyDictionary(text: string): { result: string, hits: string[] }`
  - Track matched terms in glossaryHits array
  - _Requirements: 3.4_

- [x] 2.3 Write property test for glossary hit tracking
  - **Property 8: Glossary Hit Tracking**
  - **Validates: Requirements 3.4**

## 3. Checkpoint - Ensure all tests pass ✅
  - Ensure all tests pass, ask the user if questions arise.

## 4. Translation Service Implementation

- [x] 4.1 Create translation provider interfaces
  - Create `frontend/src/lib/translate/providers/types.ts`
  - Define `TranslationProvider` interface
  - Define `ProviderConfig` with timeout and retry settings
  - _Requirements: 4.1, 4.5_

- [x] 4.2 Implement individual translation providers
  - Create `frontend/src/lib/translate/providers/mymemory.ts` (timeout: 3s)
  - Create `frontend/src/lib/translate/providers/lingva.ts` (timeout: 3s)
  - Create `frontend/src/lib/translate/providers/libretranslate.ts` (timeout: 4s)
  - Add proper User-Agent headers and AbortController for timeouts
  - _Requirements: 4.5, 7.3_

- [x] 4.3 Implement translation service with fallback chain
  - Create `frontend/src/lib/translate/translation-service.ts`
  - Implement provider chain: MyMemory → Lingva → LibreTranslate → terminology-only
  - Add retry with exponential backoff (max 1 retry per provider)
  - Track fallbackChain in response metadata
  - _Requirements: 4.1, 4.2, 4.3, 4.4_

- [x] 4.4 Write property test for fallback chain
  - **Property 9: Fallback Chain Execution**
  - **Validates: Requirements 4.1, 4.2, 4.3**

## 5. Enhancement Service Implementation

- [x] 5.1 Create scene and brand detection
  - Create `frontend/src/lib/translate/detection.ts`
  - Implement `detectSceneType(text: string): string`
  - Implement `detectBrand(text: string): BrandInfo | null`
  - Use existing CAR_BRANDS data structure
  - _Requirements: 3.3_

- [x] 5.2 Write property test for brand detection
  - **Property 7: Brand Detection Accuracy**
  - **Validates: Requirements 3.3**

- [x] 5.3 Implement deterministic enhancement service
  - Create `frontend/src/lib/translate/enhancement-service.ts`
  - Replace Math.random with fnv1aHash-based selection
  - Implement `enhance(text: string, seed: number): EnhancementResult`
  - Select enhancements based on hash of input text + seed
  - _Requirements: 2.1, 2.2, 2.4_

- [x] 5.4 Write property test for deterministic enhancement
  - **Property 4: Deterministic Enhancement**
  - **Property 5: Seed Variation**
  - **Validates: Requirements 2.1, 2.2, 2.3, 2.4**

## 6. Checkpoint - Ensure all tests pass ✅
  - Ensure all tests pass, ask the user if questions arise.

## 7. API Route Refactoring

- [x] 7.1 Create input validator
  - Create `frontend/src/lib/translate/validator.ts`
  - Implement text length validation (max 8000 chars)
  - Implement mode validation
  - Integrate sanitization and normalization
  - _Requirements: 6.4, 7.1, 7.2, 7.4_

- [x] 7.2 Write property test for input validation
  - **Property 13: Input Length Validation**
  - **Validates: Requirements 6.4, 7.1**

- [x] 7.3 Refactor /api/translate route
  - Update `frontend/src/app/api/translate/route.ts`
  - Integrate new translation and enhancement services
  - Implement mode router (translate, enhance, translate_then_enhance)
  - Return complete metadata schema
  - _Requirements: 3.1, 5.1, 5.2, 5.3, 5.4_

- [x] 7.4 Write property tests for mode separation
  - **Property 10: Mode Separation - Translate Only**
  - **Property 11: Mode Separation - Enhance Only**
  - **Property 12: Mode Separation - Translate Then Enhance**
  - **Validates: Requirements 5.1, 5.2, 5.3**

- [x] 7.5 Write property test for metadata completeness
  - **Property 6: Metadata Completeness**
  - **Validates: Requirements 3.1, 4.4**

## 8. Checkpoint - Ensure all tests pass ✅
  - Ensure all tests pass, ask the user if questions arise.

## 9. UI Integration

- [x] 9.1 Update EnhancedTextarea component
  - Update `frontend/src/components/builder/panels.tsx`
  - Display translationMethod badge
  - Display fallbackChain in tooltip
  - Display glossaryHits count
  - Show warning banner for terminology-only fallback
  - _Requirements: 6.2, 6.3_

- [x] 9.2 Add error handling UI
  - Display descriptive error messages from API
  - Add loading state with AbortController support
  - Show character count and limit warning
  - _Requirements: 6.1, 6.4_

## 10. Final Integration and Cleanup

- [x] 10.1 Remove deprecated code
  - Remove old random-based enhancement logic
  - Remove duplicate dictionary entries
  - Clean up unused imports
  - _Requirements: 2.1_

- [x] 10.2 Update /api/enhance-prompt route (optional consolidation)
  - Either merge with /api/translate or update to use new services
  - Ensure consistent metadata schema
  - _Requirements: 3.1, 3.2_

- [x] 10.3 Write integration tests
  - Test full API request/response cycle
  - Test error handling paths
  - Test UI component rendering with various metadata
  - _Requirements: All_

## 11. Final Checkpoint - Ensure all tests pass ✅
  - Ensure all tests pass, ask the user if questions arise.
