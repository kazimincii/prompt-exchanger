# Requirements Document

## Introduction

Bu özellik, sahne açıklaması çeviri ve prompt geliştirme (enhancement) sistemini yeniden tasarlayarak deterministik, güvenilir ve hataya dayanıklı hale getirmeyi amaçlar. Mevcut sistemdeki UTF-8 kodlama bozuklukları, rastgele enhancement seçimleri ve API güvenilirlik sorunları çözülecektir.

## Glossary

- **Translation System**: Türkçe sahne açıklamalarını İngilizce'ye çeviren API ve bileşenler bütünü
- **Enhancement System**: Çevrilmiş metni prompt kalitesini artırmak için zenginleştiren sistem
- **Terminology Dictionary**: TR->EN terim çevirileri içeren sözlük (PROMPT_TERMS)
- **Fallback Chain**: Çeviri sağlayıcılarının sıralı deneme zinciri (MyMemory -> Lingva -> LibreTranslate -> terminology-only)
- **Deterministic Enhancement**: Aynı girdi için her zaman aynı çıktı üreten geliştirme sistemi
- **Scene Type**: Sahne kategorisi (portrait, landscape, urban, automotive vb.)
- **Metadata**: Çeviri/enhancement işlemi hakkında dönen ek bilgiler (wasTranslated, translationMethod, sceneType vb.)

## Requirements

### Requirement 1: UTF-8 Encoding ve Regex Güvenliği

**User Story:** Bir geliştirici olarak, Türkçe karakterlerin doğru işlenmesini istiyorum, böylece sözlük eşleşmeleri ve dil tespiti güvenilir çalışsın.

#### Acceptance Criteria

1. WHEN the system processes Turkish text THEN the Translation System SHALL correctly handle all Turkish characters (ç, ğ, ı, ö, ş, ü, Ç, Ğ, İ, Ö, Ş, Ü) without encoding corruption
2. WHEN the system uses dictionary terms in regex patterns THEN the Translation System SHALL escape all special regex characters using an escapeRegExp helper function
3. WHEN the system detects Turkish language THEN the Translation System SHALL use a validated regex pattern containing proper Turkish character classes [çğıöşüÇĞİÖŞÜ]
4. WHEN the system normalizes Turkish text THEN the Translation System SHALL apply the normalizeTurkish function before language detection and dictionary matching

### Requirement 2: Deterministik Enhancement

**User Story:** Bir kullanıcı olarak, aynı sahne açıklamasını her gönderdiğimde aynı sonucu almak istiyorum, böylece tutarlı prompt'lar oluşturabileyim.

#### Acceptance Criteria

1. WHEN the system enhances a prompt THEN the Enhancement System SHALL produce identical output for identical input text and seed combination
2. WHEN the system selects enhancement terms THEN the Enhancement System SHALL use a hash-based deterministic selection (FNV-1a or similar) instead of Math.random
3. WHEN the system applies cleanup rules THEN the Enhancement System SHALL execute cleanup operations in a fixed, deterministic order
4. WHEN the system receives an optional seed parameter THEN the Enhancement System SHALL use the provided seed for hash calculation to enable reproducible results

### Requirement 3: API Contract ve Metadata Hizalama

**User Story:** Bir frontend geliştiricisi olarak, API'den dönen metadata'nın UI beklentileriyle uyumlu olmasını istiyorum, böylece kullanıcıya doğru bilgi gösterebileyim.

#### Acceptance Criteria

1. WHEN the API returns a successful response THEN the Translation System SHALL include all metadata fields: wasTranslated, translationMethod, mode, sceneType, detectedBrand, detectedModel, glossaryHits, fallbackChain, and durationMs
2. WHEN the UI displays translation results THEN the Translation System SHALL provide metadata that matches the UI component expectations (badges, tooltips)
3. WHEN the system detects scene type or brand THEN the Translation System SHALL populate sceneType and detectedBrand fields with actual detected values
4. WHEN the system uses glossary terms THEN the Translation System SHALL return matched terms in the glossaryHits array

### Requirement 4: Çeviri Sağlayıcı Güvenilirliği

**User Story:** Bir kullanıcı olarak, çeviri servisi başarısız olduğunda sistemin otomatik olarak alternatif servislere geçmesini istiyorum, böylece işlemim kesintiye uğramasın.

#### Acceptance Criteria

1. WHEN the primary translation provider (MyMemory) fails or times out THEN the Translation System SHALL automatically attempt the next provider in the fallback chain (Lingva)
2. WHEN a translation provider returns an error THEN the Translation System SHALL retry with exponential backoff (max 1 retry per provider) before moving to the next provider
3. WHEN all external providers fail THEN the Translation System SHALL fall back to terminology-only translation using the local dictionary
4. WHEN the system completes a translation THEN the Translation System SHALL record the fallback chain in metadata showing which providers were attempted
5. WHEN a provider exceeds its timeout (3s for MyMemory/Lingva, 4s for LibreTranslate) THEN the Translation System SHALL abort the request and try the next provider

### Requirement 5: Mode Ayrımı

**User Story:** Bir kullanıcı olarak, sadece çeviri veya sadece enhancement istediğimde sistemin buna uygun davranmasını istiyorum, böylece ihtiyacıma göre işlem yapabileyim.

#### Acceptance Criteria

1. WHEN the request mode is "translate" THEN the Translation System SHALL only perform translation without applying any enhancement
2. WHEN the request mode is "enhance" THEN the Enhancement System SHALL apply prompt enhancement to the text
3. WHEN the request mode is "translate_then_enhance" THEN the Translation System SHALL first translate the text and then apply enhancement
4. WHEN processing a request THEN the Translation System SHALL clearly separate translation and enhancement logic into distinct functions

### Requirement 6: Hata Yönetimi ve UI Geri Bildirimi

**User Story:** Bir kullanıcı olarak, bir hata oluştuğunda ne olduğunu anlamak istiyorum, böylece gerekirse farklı bir işlem yapabileyim.

#### Acceptance Criteria

1. WHEN a translation error occurs THEN the Translation System SHALL return a descriptive error message suitable for user display
2. WHEN the system falls back to terminology-only mode THEN the UI SHALL display a warning banner indicating limited translation capability
3. WHEN the system successfully completes a request THEN the UI SHALL display the translation method used (badge showing MyMemory/Lingva/Libre/terminology)
4. WHEN the request exceeds the character limit (8000 chars) THEN the Translation System SHALL return an error before processing

### Requirement 7: Input Validation ve Güvenlik

**User Story:** Bir sistem yöneticisi olarak, gelen isteklerin güvenli ve geçerli olmasını istiyorum, böylece sistem güvenliği korunsun.

#### Acceptance Criteria

1. WHEN the system receives input text THEN the Translation System SHALL validate that text length does not exceed 8000 characters
2. WHEN the system receives input text THEN the Translation System SHALL sanitize HTML and JavaScript content to prevent injection attacks
3. WHEN the system makes external API calls THEN the Translation System SHALL include appropriate User-Agent headers and respect timeout limits
4. WHEN the system processes text THEN the Translation System SHALL normalize Unicode to NFC form before processing
