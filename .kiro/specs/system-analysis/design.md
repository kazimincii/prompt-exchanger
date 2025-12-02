# Design Document - FLUX AI PRO Sistem Analizi

## Overview

Bu doküman, FLUX AI PRO platformunun kapsamlı analizini ve tespit edilen tüm hataları, bugları, iyileştirmeleri ve yapılması gerekenleri kategorize eder.

---

## 1. BACKEND KRİTİK HATALAR VE BUGLAR

### 1.1 WebSocket Security Sorunu
**Dosya:** `backend/src/services/websocket.service.ts`
**Sorun:** WebSocket servisi `createWebSocketAuthMiddleware` fonksiyonunu `require` ile dinamik olarak çağırıyor, bu güvenlik açığı oluşturabilir.
**Çözüm:** Import'u dosya başında static olarak yapılmalı.

### 1.2 2FA Schema Uyumsuzluğu
**Dosyalar:** `backend/src/controllers/twoFactor.controller.ts`, `backend/src/services/twoFactor.service.ts`
**Sorun:** User tablosundaki `twoFactorSecret` alanı ile `TwoFactorAuth` modeli arasında tutarsızlık var.
**Çözüm:** TwoFactorAuth modelini kullanacak şekilde servis güncellenmeli.

### 1.3 OAuth Passport Konfigürasyonu
**Dosya:** `backend/src/config/passport.ts`
**Sorun:** Schema dışı alanlar (password, name, provider) yazılıyor ve JWT_SECRET kullanımı tutarsız.
**Çözüm:** AuthService token üretimini kullanmalı, OAuthProvider tablosuna kaydetmeli.

### 1.4 API Key Middleware Eksik
**Dosya:** `backend/src/middleware/apiKey.middleware.ts`
**Sorun:** `validateApiKey` fonksiyonu schema'da olmayan `user.isActive` alanına bakıyor.
**Çözüm:** Schema ile uyumlu hale getirilmeli veya User modeline isActive eklenmeli.

### 1.5 Query Optimization Kullanılmıyor
**Dosya:** `backend/src/utils/queryOptimization.ts`
**Sorun:** `getPaginationParams`, `buildSearchClause`, `buildOrderBy` fonksiyonları servislerde kullanılmıyor.
**Çözüm:** Tüm listeleme endpoint'lerinde bu utility'ler kullanılmalı.

---

## 2. BACKEND İYİLEŞTİRMELER

### 2.1 Veritabanı Migration
```bash
cd backend
npx prisma migrate dev --name sync_schema
npx prisma generate
```

### 2.2 Swagger Dokümantasyonu Eksik Endpoint'ler
- API Keys endpoints
- Collections endpoints
- Social endpoints
- 2FA endpoints
- OAuth endpoints
- Batch endpoints
- Workflow endpoints

### 2.3 API Key Usage Stats
**Dosya:** `backend/src/controllers/apiKeys.controller.ts`
**Sorun:** `getApiKeyStats` TODO olarak bırakılmış.
**Çözüm:** Gerçek sayaç ve audit log'dan veri çekilmeli.

### 2.4 Console.log Temizliği
15+ adet console.log logger ile değiştirilmeli.

### 2.5 Backup Otomasyonu
**Dosya:** `scripts/backup-db.sh`
**Eksik:** Cron/scheduler, S3 upload, restore test.

---

## 3. FRONTEND KRİTİK HATALAR VE BUGLAR

### 3.1 2FA API Import Hatası
**Dosya:** `frontend/src/lib/api/twoFactor.ts`
**Sorun:** Yanlış import kullanıyor.
**Çözüm:** `apiClient` ile `/api/2fa` endpoint'lerine bağlanmalı.

### 3.2 NotificationCenter Uyumsuzluk
**Dosya:** `frontend/src/components/NotificationCenter.tsx`
**Durum:** ✅ Düzeltilmiş - Next.js router ve apiClient kullanıyor.

### 3.3 Eksik Context/Hook'lar
- NotificationContext
- PreferencesContext
- useKeyboardShortcuts
- useInfiniteScroll

### 3.4 Auth Flow Eksiklikleri
- Refresh token otomatik yenileme ✅ (api-client.ts'de var)
- 2FA login flow eksik
- OAuth login flow eksik
- Global hata interceptor ✅ (api-client.ts'de var)

---

## 4. FRONTEND SAYFA DURUMU

### 4.1 Mevcut Sayfalar (✅ Var)
| Sayfa | Yol | Durum |
|-------|-----|-------|
| Ana Sayfa | `/` | ✅ Çalışıyor |
| Login | `/login` | ✅ Çalışıyor |
| Dashboard | `/dashboard` | ✅ Çalışıyor |
| Explore | `/explore` | ✅ Çalışıyor |
| Profile | `/profile` | ✅ Çalışıyor |
| Profile Detail | `/profile/[username]` | ✅ Var |
| Collections | `/collections` | ✅ Var |
| Collection Detail | `/collections/[id]` | ✅ Var |
| Marketplace | `/marketplace` | ✅ Var |
| Batch | `/batch` | ✅ Var |
| Batch Detail | `/batch/[id]` | ✅ Var |
| Workflows | `/workflows` | ✅ Var |
| Workflow New | `/workflows/new` | ✅ Var |
| Workflow Detail | `/workflows/[id]` | ✅ Var |
| Pricing | `/pricing` | ✅ Var |
| Guide | `/guide` | ✅ Var |
| Admin | `/admin` | ✅ Var |
| Admin Pages | `/admin/pages` | ✅ Var |
| Admin Templates | `/admin/templates` | ✅ Var |
| Admin Settings | `/admin/settings` | ✅ Var |

### 4.2 Eksik/Tamamlanması Gereken Sayfalar
| Sayfa | Yol | Durum |
|-------|-----|-------|
| Settings | `/settings` | ❌ Eksik |
| 2FA Setup | `/settings/2fa` | ❌ Eksik |
| API Keys | `/settings/api-keys` | ❌ Eksik |
| Notifications | `/notifications` | ❌ Eksik |
| Analytics | `/analytics` | ❌ Eksik |
| Export Center | `/export` | ❌ Eksik |

---

## 5. FRONTEND COMPONENT DURUMU

### 5.1 Builder Components (✅ Var)
- `panels.tsx` - Sahne panelleri
- `prompt-preview.tsx` - Prompt önizleme
- `prompt-variations.tsx` - Varyasyonlar
- `QuickPresets.tsx` - Hızlı preset'ler
- `ConfigExportImport.tsx` - Config import/export

### 5.2 UI Components (✅ Var)
- Button, Input, Card, Dialog, Dropdown
- Tabs, Slider, Switch, Progress
- Avatar, Badge, Tooltip, Toast
- ThemeSwitcher, Navigation

### 5.3 Feature Components (✅ Var)
- Collections (List, Card, Detail, Modal)
- BatchGeneration (Generator, Results)
- Workflow (Recorder, Player)
- TemplateMarketplace (List, Card, Preview)
- ImageAnalyzer
- AI Chat

### 5.4 Eksik/İyileştirilmesi Gereken Components
| Component | Durum | Açıklama |
|-----------|-------|----------|
| TwoFactorSetup | ❌ Eksik | 2FA kurulum UI |
| OAuthButtons | ✅ Var | OAuth login butonları |
| ApiKeysManager | ⚠️ Entegre değil | API key yönetimi |
| PreferencesPanel | ⚠️ Entegre değil | Kullanıcı tercihleri |
| AnalyticsDashboard | ⚠️ Entegre değil | Analytics görünümü |
| ExportCenter | ⚠️ Entegre değil | Export merkezi |

---

## 6. LOGIN SİSTEMİ ANALİZİ

### 6.1 Mevcut Durum
- ✅ Email/Password login
- ✅ Register
- ✅ Token storage (accessToken, refreshToken)
- ✅ Auto token refresh
- ✅ Protected routes
- ✅ OAuth buttons (Google, GitHub)
- ⚠️ OAuth callback handling (kısmi)
- ❌ 2FA login flow
- ❌ Password reset flow
- ❌ Email verification flow

### 6.2 Güvenlik Durumu
- ✅ JWT token kullanımı
- ✅ HttpOnly cookie desteği
- ✅ CORS konfigürasyonu
- ✅ Rate limiting (backend)
- ⚠️ CAPTCHA eksik
- ⚠️ IP filtering eksik

---

## 7. İŞLEVSEL SİSTEMLER ANALİZİ

### 7.1 Image Generation System
| Özellik | Durum | Notlar |
|---------|-------|--------|
| Text-to-Image | ✅ | FLUX, Midjourney, Gemini |
| Image-to-Image | ✅ | Kontext editor |
| Upscaling | ✅ | 2x-10x |
| Background Removal | ✅ | AI-powered |
| Job Queue | ✅ | BullMQ |
| Progress Tracking | ✅ | WebSocket |
| Credit Deduction | ✅ | Atomic transaction |

### 7.2 Prompt Builder System
| Özellik | Durum | Notlar |
|---------|-------|--------|
| Scene Panels | ✅ | 7 panel |
| Provider Selection | ✅ | Multi-provider |
| Prompt Preview | ✅ | Real-time |
| Template Save | ✅ | LocalStorage + API |
| Quick Presets | ✅ | Hazır preset'ler |
| Export/Import | ✅ | JSON format |
| AI Suggestions | ⚠️ | Kısmi entegrasyon |

### 7.3 Collection System
| Özellik | Durum | Notlar |
|---------|-------|--------|
| Create Collection | ✅ | API + UI |
| Add Items | ✅ | Drag-drop |
| Remove Items | ✅ | |
| Public/Private | ✅ | |
| Share | ⚠️ | Kısmi |

### 7.4 Workflow System
| Özellik | Durum | Notlar |
|---------|-------|--------|
| Create Workflow | ✅ | |
| Record Steps | ✅ | |
| Playback | ✅ | |
| Share Token | ✅ | |
| Clone | ✅ | |
| Export/Import | ⚠️ | Kısmi |

### 7.5 Batch Generation System
| Özellik | Durum | Notlar |
|---------|-------|--------|
| Multi-provider | ✅ | |
| Progress Tracking | ✅ | |
| Results Comparison | ✅ | |
| Cancel | ✅ | |

### 7.6 Payment System
| Özellik | Durum | Notlar |
|---------|-------|--------|
| Stripe Integration | ✅ | |
| Credit Purchase | ✅ | |
| Subscription | ✅ | |
| Webhook Handling | ✅ | |
| Transaction History | ✅ | |

### 7.7 Notification System
| Özellik | Durum | Notlar |
|---------|-------|--------|
| In-app Notifications | ✅ | |
| WebSocket Real-time | ✅ | |
| Browser Notifications | ✅ | |
| Mark as Read | ✅ | |
| Email Notifications | ⚠️ | Kısmi |

---

## 8. GÜVENLİK ANALİZİ

### 8.1 Pentest Bulguları (docs/PENTEST_FINDINGS.md)
| ID | Bulgu | Önem | Durum |
|----|-------|------|-------|
| PT-001 | SQL Injection in search | HIGH | ❌ Açık |
| PT-002 | Missing rate limiting on auth | HIGH | ⚠️ Devam ediyor |
| PT-003 | Weak JWT secret config | HIGH | ❌ Planlandı |
| PT-004 | CORS misconfiguration | MEDIUM | ❌ Açık |
| PT-005 | Missing CSP headers | MEDIUM | ❌ Planlandı |
| PT-006 | Insufficient input validation | MEDIUM | ❌ Açık |

### 8.2 Güvenlik İyileştirmeleri
- ❌ CAPTCHA entegrasyonu
- ❌ IP filtering middleware
- ⚠️ Sentry DSN kurulumu
- ⚠️ Secret rotation otomasyonu
- ✅ Helmet security headers
- ✅ Input sanitization
- ✅ Rate limiting (kısmi)

---

## 9. TEST DURUMU

### 9.1 Backend Tests
| Test Türü | Durum | Dosyalar |
|-----------|-------|----------|
| Auth Integration | ✅ | auth.integration.test.ts |
| Auth Service | ✅ | auth.service.test.ts |
| API Keys | ✅ | apiKeys.*.test.ts |
| Collections | ✅ | collections.*.test.ts |
| Credit Service | ✅ | credit.service.test.ts |
| Image Service | ✅ | image.service.test.ts |
| Payments | ✅ | payments.*.test.ts |
| WebSocket | ✅ | websocket.loadtest.ts |
| Access Control | ✅ | access-control.test.ts |

### 9.2 Frontend Tests
| Test Türü | Durum |
|-----------|-------|
| Unit Tests | ❌ Eksik |
| Component Tests | ❌ Eksik |
| E2E Tests | ⚠️ Kısmi (e2e klasörü var) |

### 9.3 CI/CD
| Özellik | Durum |
|---------|-------|
| GitHub Actions | ⚠️ Kısmi |
| Lint Check | ✅ |
| Test Run | ⚠️ |
| Security Scan | ❌ |
| Auto Deploy | ❌ |

---

## 10. MONITORING VE LOGGING

### 10.1 Mevcut Durum
| Özellik | Durum | Notlar |
|---------|-------|--------|
| Winston Logger | ✅ | Structured logging |
| Request ID | ✅ | Traceability |
| Prometheus Metrics | ✅ | /metrics endpoint |
| Grafana Dashboard | ⚠️ | Config var, kurulum eksik |
| Sentry | ⚠️ | Config var, DSN eksik |
| Health Checks | ✅ | /health, /ready |

---

## 11. i18n DURUMU

### 11.1 Mevcut Durum
- ✅ next-intl entegrasyonu
- ✅ TR/EN dil dosyaları
- ✅ Dil değiştirme toggle
- ⚠️ Tüm UI metinleri çevrilmemiş
- ❌ Backend i18n middleware ile tam uyum

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│  Next.js 14 + TypeScript + Tailwind + Zustand               │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐           │
│  │ Pages   │ │Components│ │ Hooks   │ │ Store   │           │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘           │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        BACKEND                               │
│  Express + TypeScript + Prisma + BullMQ                     │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐           │
│  │ Routes  │ │Controllers│ │Services │ │Middleware│          │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘           │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      DATA LAYER                              │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐           │
│  │PostgreSQL│ │  Redis  │ │   S3    │ │Cloudinary│          │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘           │
└─────────────────────────────────────────────────────────────┘
```

---

## Error Handling

### Backend Error Handling
- ✅ Global error handler
- ✅ Async handler wrapper
- ✅ Structured error responses
- ⚠️ Sentry integration (config var, DSN eksik)

### Frontend Error Handling
- ✅ ErrorBoundary component
- ✅ API error interceptor
- ✅ Toast notifications
- ⚠️ Offline handling (OfflineBanner var)

---

## Testing Strategy

### Unit Tests
- Backend: Jest + Supertest
- Frontend: Vitest + React Testing Library (önerilir)

### Integration Tests
- API endpoint tests
- Database transaction tests

### E2E Tests
- Playwright (frontend/e2e klasörü var)
- Auth flow → Builder → Gallery flow

