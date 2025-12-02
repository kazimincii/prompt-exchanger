# Design Document - Image Analysis Upgrade

## Overview

This design document describes the architecture and implementation approach for upgrading the Visual Analysis System to be deterministic, resilient, and observable. The system processes images to extract visual metadata (category, palette, composition) and generates AI prompts based on the analysis.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (Next.js)                        │
├─────────────────────────────────────────────────────────────────┤
│  Image Analyzer UI                                               │
│  ├── Upload/URL Input                                           │
│  ├── Loading State + Cancel                                     │
│  ├── Result Display (badges, palette, prompt)                   │
│  └── Error/Warning Banners                                      │
├─────────────────────────────────────────────────────────────────┤
│  API Client (lib/api/image-analysis.ts)                         │
│  ├── analyzeImage(url, options)                                 │
│  ├── AbortController support                                    │
│  └── Error mapping                                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API Route (/api/image-analysis)               │
├─────────────────────────────────────────────────────────────────┤
│  Input Validator                                                 │
│  ├── URL validation (required, length, protocol)                │
│  ├── Seed validation (optional number)                          │
│  └── Sanitization                                               │
├─────────────────────────────────────────────────────────────────┤
│  Cache Layer (LRU)                                              │
│  ├── Key: normalized URL + seed                                 │
│  ├── TTL: 10 minutes                                            │
│  └── Max entries: 256                                           │
├─────────────────────────────────────────────────────────────────┤
│  Provider Chain                                                  │
│  ├── Backend Provider (timeout: 3s, 1 retry)                    │
│  ├── OpenAI Vision Provider (timeout: 4s, 1 retry)              │
│  └── Mock Fallback (deterministic)                              │
├─────────────────────────────────────────────────────────────────┤
│  Analysis Pipeline                                               │
│  ├── Category Detection (hash-based)                            │
│  ├── Palette Extraction (deterministic labels)                  │
│  ├── Prompt Generation (stable selection)                       │
│  └── Cleanup Pipeline                                           │
└─────────────────────────────────────────────────────────────────┘
```

## Components and Interfaces

### 1. Hash Utilities (`lib/image-analysis/hash.ts`)

```typescript
// FNV-1a 32-bit hash for deterministic selection
function fnv1aHash(str: string, seed?: number): number;

// Stable selection from array using hash
function stableSelect<T>(array: T[], hash: number, index: number): T;

// URL normalization for consistent hashing
function normalizeUrl(url: string): string;
```

### 2. Input Validator (`lib/image-analysis/validator.ts`)

```typescript
interface ValidationResult {
  valid: boolean;
  error?: string;
  normalizedUrl?: string;
}

function validateImageInput(input: {
  url?: string;
  seed?: number;
  allowData?: boolean;
}): ValidationResult;
```

### 3. Provider Interface (`lib/image-analysis/providers/types.ts`)

```typescript
interface AnalysisProvider {
  name: string;
  timeout: number;
  analyze(url: string, options: AnalysisOptions): Promise<AnalysisResult>;
}

interface ProviderState {
  name: string;
  ok: boolean;
  status?: number;
  durationMs?: number;
  error?: string;
}

interface AnalysisOptions {
  seed: number;
  signal?: AbortSignal;
}
```

### 4. Cache Layer (`lib/image-analysis/cache.ts`)

```typescript
interface CacheEntry {
  result: AnalyzedImage;
  metadata: AnalysisMetadata;
  timestamp: number;
}

class LRUCache {
  constructor(maxSize: number, ttlMs: number);
  get(key: string): CacheEntry | null;
  set(key: string, entry: CacheEntry): void;
  has(key: string): boolean;
  clear(): void;
}
```

### 5. Analysis Service (`lib/image-analysis/service.ts`)

```typescript
interface AnalyzeImageOptions {
  seed?: number;
  noCache?: boolean;
  allowData?: boolean;
  signal?: AbortSignal;
}

interface AnalysisResponse {
  success: boolean;
  data?: AnalyzedImage;
  error?: string;
  metadata: AnalysisMetadata;
}

async function analyzeImage(
  url: string,
  options?: AnalyzeImageOptions
): Promise<AnalysisResponse>;
```

## Data Models

### AnalyzedImage

```typescript
interface AnalyzedImage {
  scene: string;
  subjects: string[];
  lighting: string;
  mood: string;
  colors: string[];
  composition: string;
  style: string;
  prompt: string;
  negativePrompt?: string;
}
```

### AnalysisMetadata

```typescript
interface AnalysisMetadata {
  wasAnalyzed: boolean;
  method: 'backend' | 'openai' | 'mock';
  fallbackChain: string[];
  category?: string;
  palette?: string[];
  durationMs: number;
  cacheHit?: boolean;
  seed?: number;
  providerStates?: ProviderState[];
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Deterministic Output
*For any* valid image URL and seed combination, analyzing the image multiple times SHALL produce byte-identical output.
**Validates: Requirements 1.1, 1.2, 1.3**

### Property 2: Hash Function Consistency
*For any* string input and seed, the FNV-1a hash function SHALL return the same value across all invocations.
**Validates: Requirements 1.2, 1.3**

### Property 3: Stable Selection Consistency
*For any* array and hash value, stableSelect SHALL always return the same element at the same index.
**Validates: Requirements 1.3**

### Property 4: Seed Recording
*For any* analysis request with a provided seed, the response metadata SHALL contain that exact seed value.
**Validates: Requirements 1.4**

### Property 5: Fallback Chain Recording
*For any* provider failure during analysis, the failure SHALL be recorded in the fallbackChain metadata array.
**Validates: Requirements 2.1, 2.2, 2.3**

### Property 6: Mock Fallback Guarantee
*For any* scenario where all external providers fail, the system SHALL return a valid mock analysis with method="mock".
**Validates: Requirements 2.4**

### Property 7: Metadata Completeness
*For any* successful analysis response, the metadata SHALL contain wasAnalyzed, method, fallbackChain, and durationMs fields.
**Validates: Requirements 3.1**

### Property 8: Cache Hit Behavior
*For any* repeated request with the same URL+seed within TTL, the response SHALL have cacheHit=true.
**Validates: Requirements 3.4, 7.1, 7.2**

### Property 9: URL Validation - Empty
*For any* empty or missing URL input, the system SHALL return a 400 validation error.
**Validates: Requirements 5.1**

### Property 10: URL Validation - Length
*For any* URL exceeding 2048 characters, the system SHALL return a 400 validation error.
**Validates: Requirements 5.2**

### Property 11: URL Validation - Protocol
*For any* URL with protocol other than http or https, the system SHALL return a 400 validation error.
**Validates: Requirements 5.3**

### Property 12: Data URI Blocking
*For any* data: URI without allowData flag, the system SHALL return a 400 validation error.
**Validates: Requirements 5.5**

### Property 13: Turkish Character Preservation
*For any* text containing Turkish characters (çğıöşüÇĞİÖŞÜ), the system SHALL preserve them without mojibake.
**Validates: Requirements 6.1**

### Property 14: Regex Escape Safety
*For any* string used in dynamic regex, escapeRegExp SHALL escape all special regex characters.
**Validates: Requirements 6.2**

### Property 15: URL Normalization
*For any* URL input, normalization SHALL trim whitespace, lowercase the host, and preserve path/query.
**Validates: Requirements 6.3**

### Property 16: Color Label Determinism
*For any* color hex value, the label mapping SHALL always return the same label.
**Validates: Requirements 6.4**

### Property 17: Prompt Cleanup Consistency
*For any* prompt text, cleanup SHALL remove duplicate commas, double spaces, and apply consistent casing.
**Validates: Requirements 6.5**

### Property 18: NoCache Flag Bypass
*For any* request with noCache=true, the system SHALL perform fresh analysis regardless of cache state.
**Validates: Requirements 7.3**

### Property 19: LRU Eviction
*For any* cache exceeding 256 entries, the oldest entries SHALL be evicted first.
**Validates: Requirements 7.4**

## Error Handling

### Error Types

| Error Code | Description | User Message |
|------------|-------------|--------------|
| 400 | Validation error (URL, seed) | "Invalid input: {details}" |
| 408 | Provider timeout | "Analysis timed out. Please try again." |
| 413 | Image too large | "Image exceeds size limit (10MB)" |
| 429 | Rate limit exceeded | "Too many requests. Please wait." |
| 500 | Internal server error | "Analysis failed. Please try again." |

### Circuit Breaker

- Opens after 5 consecutive failures
- Half-open after 30 seconds
- Closes after 2 successful requests

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required:
- Unit tests verify specific examples and edge cases
- Property tests verify universal properties across all inputs

### Property-Based Testing

- Library: **fast-check** (TypeScript PBT library)
- Minimum iterations: 100 per property
- Each test must reference the correctness property it implements
- Format: `**Feature: image-analysis-upgrade, Property {number}: {property_text}**`

### Test Categories

1. **Hash Function Tests**: Verify FNV-1a consistency
2. **Validation Tests**: URL, seed, protocol validation
3. **Provider Tests**: Timeout, fallback, circuit breaker
4. **Cache Tests**: Hit, miss, TTL, LRU eviction
5. **Determinism Tests**: Same input → same output
6. **Encoding Tests**: Turkish characters, regex safety
7. **Integration Tests**: Full API request/response cycle
