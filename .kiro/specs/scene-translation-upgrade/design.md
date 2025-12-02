# Design Document: Scene Translation Upgrade

## Overview

Bu tasarım, sahne açıklaması çeviri ve prompt geliştirme sisteminin yeniden yapılandırılmasını kapsar. Mevcut sistemdeki UTF-8 kodlama sorunları, rastgele enhancement seçimleri ve API güvenilirlik problemleri çözülecektir.

Ana hedefler:
- Deterministik çıktı: Aynı girdi her zaman aynı sonucu üretecek
- UTF-8 uyumluluğu: Türkçe karakterler doğru işlenecek
- Güvenilir fallback: Çeviri sağlayıcıları sıralı olarak denenecek
- Tutarlı metadata: UI ve API arasında metadata uyumu sağlanacak

## Architecture

```mermaid
flowchart TD
    subgraph Frontend
        UI[EnhancedTextarea]
        UI --> |POST /api/translate| API
    end
    
    subgraph API Layer
        API[Translate Route]
        API --> Validator[Input Validator]
        Validator --> |valid| Router[Mode Router]
        Validator --> |invalid| Error[Error Response]
        
        Router --> |translate| TranslateService
        Router --> |enhance| EnhanceService
        Router --> |translate_then_enhance| TranslateService
        TranslateService --> |if enhance mode| EnhanceService
    end
    
    subgraph Translation Service
        TranslateService[Translation Service]
        TranslateService --> LangDetect[Language Detector]
        LangDetect --> |Turkish| ProviderChain
        LangDetect --> |English| PassThrough[Pass Through]
        
        ProviderChain[Provider Chain]
        ProviderChain --> MyMemory[MyMemory API]
        MyMemory --> |fail| Lingva[Lingva API]
        Lingva --> |fail| Libre[LibreTranslate]
        Libre --> |fail| Terminology[Terminology Only]
    end
    
    subgraph Enhancement Service
        EnhanceService[Enhancement Service]
        EnhanceService --> HashSelect[Hash-based Selector]
        HashSelect --> SceneDetect[Scene Type Detector]
        SceneDetect --> Enhancements[Enhancement Terms]
        Enhancements --> Cleanup[Cleanup Pipeline]
    end
    
    subgraph Utilities
        Normalize[normalizeTurkish]
        EscapeRegex[escapeRegExp]
        HashFn[FNV-1a Hash]
    end
```

## Components and Interfaces

### 1. Input Validator

```typescript
interface TranslateRequest {
  text: string;           // Max 8000 chars
  mode: 'translate' | 'enhance' | 'translate_then_enhance';
  seed?: number;          // Optional seed for deterministic output
}

interface ValidationResult {
  valid: boolean;
  error?: string;
  sanitizedText?: string;
}

function validateInput(request: TranslateRequest): ValidationResult;
```

### 2. Translation Service

```typescript
interface TranslationResult {
  translatedText: string;
  wasTranslated: boolean;
  translationMethod: 'mymemory' | 'lingva' | 'libretranslate' | 'terminology' | 'none';
  fallbackChain: string[];
  durationMs: number;
}

interface TranslationProvider {
  name: string;
  timeout: number;
  translate(text: string, from: string, to: string): Promise<string>;
}

class TranslationService {
  private providers: TranslationProvider[];
  
  async translate(text: string): Promise<TranslationResult>;
  private async tryProvider(provider: TranslationProvider, text: string): Promise<string | null>;
  private terminologyOnlyTranslate(text: string): string;
}
```

### 3. Enhancement Service

```typescript
interface EnhancementResult {
  enhancedText: string;
  sceneType: string;
  detectedBrand?: string;
  detectedModel?: string;
  glossaryHits: string[];
}

class EnhancementService {
  enhance(text: string, seed: number): EnhancementResult;
  private detectSceneType(text: string): string;
  private detectBrand(text: string): BrandInfo | null;
  private selectEnhancements(text: string, sceneType: string, seed: number): string[];
}
```

### 4. Utility Functions

```typescript
// Regex escape helper
function escapeRegExp(str: string): string;

// Turkish text normalization
function normalizeTurkish(text: string): string;

// Turkish language detection
function isTurkish(text: string): boolean;

// Deterministic hash function (FNV-1a)
function fnv1aHash(str: string, seed?: number): number;

// Deterministic selection from array
function stableSelect<T>(array: T[], hash: number, index: number): T;

// Text cleanup pipeline
function cleanupText(text: string): string;
```

## Data Models

### API Response Schema

```typescript
interface TranslateResponse {
  success: boolean;
  original: string;
  enhanced: string;
  metadata: TranslateMetadata;
}

interface TranslateMetadata {
  wasTranslated: boolean;
  translationMethod: string;
  mode: string;
  sceneType?: string;
  detectedBrand?: string;
  detectedModel?: string;
  glossaryHits?: string[];
  fallbackChain: string[];
  durationMs: number;
}

interface TranslateErrorResponse {
  success: false;
  error: string;
  metadata: {
    fallbackChain: string[];
    translationMethod: string;
  };
}
```

### Dictionary Structure

```typescript
// Modular dictionary structure
interface DictionaryModule {
  name: string;
  terms: Record<string, string>;
}

const DICTIONARY_MODULES: DictionaryModule[] = [
  { name: 'camera', terms: { /* camera terms */ } },
  { name: 'lighting', terms: { /* lighting terms */ } },
  { name: 'atmosphere', terms: { /* atmosphere terms */ } },
  { name: 'style', terms: { /* style terms */ } },
  { name: 'automotive', terms: { /* automotive terms */ } },
];
```

### Provider Configuration

```typescript
interface ProviderConfig {
  name: string;
  baseUrl: string;
  timeout: number;
  maxRetries: number;
  enabled: boolean;
}

const PROVIDER_CONFIGS: ProviderConfig[] = [
  { name: 'mymemory', baseUrl: 'https://api.mymemory.translated.net', timeout: 3000, maxRetries: 1, enabled: true },
  { name: 'lingva', baseUrl: 'https://lingva.ml/api/v1', timeout: 3000, maxRetries: 1, enabled: true },
  { name: 'libretranslate', baseUrl: 'https://libretranslate.com', timeout: 4000, maxRetries: 1, enabled: true },
];
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Turkish Character Preservation
*For any* Turkish text containing special characters (ç, ğ, ı, ö, ş, ü, Ç, Ğ, İ, Ö, Ş, Ü), when processed through the normalization pipeline, the output SHALL contain the same Turkish characters without encoding corruption.
**Validates: Requirements 1.1**

### Property 2: Regex Safety
*For any* dictionary term containing special regex characters (. * + ? ^ $ { } [ ] | ( ) \), when used in pattern matching, the system SHALL not throw regex errors and SHALL match the term correctly.
**Validates: Requirements 1.2**

### Property 3: Turkish Language Detection
*For any* text containing Turkish-specific characters or common Turkish words, the isTurkish function SHALL return true. For any text containing only ASCII English characters, it SHALL return false.
**Validates: Requirements 1.3**

### Property 4: Deterministic Enhancement
*For any* input text and seed combination, calling the enhance function multiple times SHALL produce byte-identical output every time.
**Validates: Requirements 2.1, 2.2, 2.3**

### Property 5: Seed Variation
*For any* input text, using different seed values SHALL produce different enhancement selections (with high probability), while using the same seed SHALL always produce identical output.
**Validates: Requirements 2.4**

### Property 6: Metadata Completeness
*For any* successful API response, the metadata object SHALL contain all required fields: wasTranslated, translationMethod, mode, fallbackChain, and durationMs.
**Validates: Requirements 3.1, 4.4**

### Property 7: Brand Detection Accuracy
*For any* text containing a known car brand name, the detectedBrand field SHALL be populated with the correct brand name.
**Validates: Requirements 3.3**

### Property 8: Glossary Hit Tracking
*For any* text containing terms from the dictionary, the glossaryHits array SHALL contain all matched terms.
**Validates: Requirements 3.4**

### Property 9: Fallback Chain Execution
*For any* translation request where the primary provider fails, the system SHALL attempt the next provider in the chain and record all attempted providers in fallbackChain.
**Validates: Requirements 4.1, 4.2, 4.3**

### Property 10: Mode Separation - Translate Only
*For any* request with mode="translate", the output SHALL contain translated text without any enhancement terms added.
**Validates: Requirements 5.1**

### Property 11: Mode Separation - Enhance Only
*For any* request with mode="enhance", the output SHALL contain the original text plus enhancement terms.
**Validates: Requirements 5.2**

### Property 12: Mode Separation - Translate Then Enhance
*For any* request with mode="translate_then_enhance" on Turkish text, the output SHALL contain translated text plus enhancement terms.
**Validates: Requirements 5.3**

### Property 13: Input Length Validation
*For any* input text exceeding 8000 characters, the API SHALL return an error response without processing the text.
**Validates: Requirements 6.4, 7.1**

### Property 14: HTML/JS Sanitization
*For any* input text containing HTML tags or JavaScript code, the sanitized output SHALL not contain executable code.
**Validates: Requirements 7.2**

### Property 15: Unicode Normalization
*For any* two strings that are canonically equivalent but use different Unicode representations, after NFC normalization they SHALL produce identical output.
**Validates: Requirements 7.4**

## Error Handling

### Error Categories

1. **Validation Errors (4xx)**
   - Empty text: 400 Bad Request
   - Text too long: 400 Bad Request
   - Invalid mode: 400 Bad Request

2. **Provider Errors (handled internally)**
   - Timeout: Try next provider
   - Rate limit (429): Try next provider
   - Server error (5xx): Try next provider

3. **System Errors (5xx)**
   - All providers failed: Return terminology-only result with warning
   - Internal error: 500 Internal Server Error

### Error Response Format

```typescript
{
  success: false,
  error: "Human-readable error message",
  metadata: {
    fallbackChain: ["mymemory", "lingva", "libretranslate"],
    translationMethod: "terminology"
  }
}
```

## Testing Strategy

### Unit Testing (Jest)

Unit tests will cover:
- `escapeRegExp` function with special characters
- `normalizeTurkish` function with various inputs
- `isTurkish` detection accuracy
- `fnv1aHash` determinism
- `cleanupText` formatting rules
- Individual provider response parsing

### Property-Based Testing (fast-check)

Property-based tests will use the `fast-check` library to verify correctness properties:

1. **Turkish Character Preservation**: Generate random Turkish strings, verify no corruption
2. **Regex Safety**: Generate strings with regex special chars, verify no errors
3. **Deterministic Enhancement**: Same input + seed = same output
4. **Metadata Completeness**: All responses have required fields
5. **Mode Separation**: Each mode produces expected output type

Each property test will run minimum 100 iterations.

Test file location: `frontend/__tests__/api/translate.property.test.ts`

### Integration Testing

Integration tests will cover:
- Full API request/response cycle
- Provider fallback scenarios (with mocked providers)
- Error handling paths

### Test Annotations

All property-based tests must include:
```typescript
/**
 * Feature: scene-translation-upgrade, Property 4: Deterministic Enhancement
 * Validates: Requirements 2.1, 2.2, 2.3
 */
```
