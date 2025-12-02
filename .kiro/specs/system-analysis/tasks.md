# Implementation Plan - FLUX AI PRO Sistem İyileştirmeleri

## BACKEND KRİTİK

- [x] 1. Backend Güvenlik ve Altyapı Düzeltmeleri




  - [x] 1.1 WebSocket security düzeltmesi
    - `backend/src/services/websocket.service.ts` dosyasında dynamic require yerine static import kullan
    - `createWebSocketAuthMiddleware` fonksiyonunu dosya başında import et
    - _Requirements: 1.1_
  - [x] 1.2 2FA schema uyumluluğu


    - `twoFactor.controller.ts` ve `twoFactor.service.ts` dosyalarını TwoFactorAuth modeli ile uyumlu hale getir
    - Secret ve backup code'ları TwoFactorAuth tablosunda sakla
    - Login doğrulaması ve disable akışını ekle
    - _Requirements: 2.1, 2.2, 2.4_


  - [x] 1.3 OAuth passport konfigürasyonu
    - `config/passport.ts` dosyasını schema ile uyumlu hale getir
    - AuthService token üretimini kullan
    - OAuthProvider tablosuna kaydet
    - Zorunlu env kontrollerini ekle
    - _Requirements: 2.3, 2.5_


  - [x] 1.4 API key middleware düzeltmesi
    - `apiKey.middleware.ts` dosyasındaki `user.isActive` kontrolünü düzelt
    - Schema ile uyumlu hale getir veya User modeline isActive ekle
    - _Requirements: 4.1, 4.2_

- [x] 2. Backend Query ve Performance İyileştirmeleri
  - [x] 2.1 Query optimization utility'lerini entegre et
    - `getPaginationParams`, `buildSearchClause`, `buildOrderBy` fonksiyonlarını servislerde kullan
    - Tüm listeleme endpoint'lerinde pagination zorunlu hale getir








    - _Requirements: 9.1, 9.2_
  - [x] 2.2 API key usage stats implementasyonu
    - `getApiKeyStats` TODO'sunu tamamla
    - Gerçek sayaç ve audit log'dan veri çek


    - _Requirements: 4.5_
  - [x] 2.3 Console.log temizliği
    - 15+ adet console.log'u Winston logger ile değiştir


    - _Requirements: 11.3_










- [x] 3. Backend Swagger ve Dokümantasyon
  - [x] 3.1 Eksik endpoint'leri Swagger'a ekle
    - API Keys endpoints
    - Collections endpoints
    - Social endpoints
    - 2FA endpoints
    - OAuth endpoints
    - Batch endpoints
    - Workflow endpoints
    - _Requirements: 4.1_
  - [x] 3.2 API dokümantasyon testleri
    - Build sırasında Swagger doğrulama testi ekle
    - _Requirements: 10.1_

- [x] 4. Backend Veritabanı ve Migration
  - [x] 4.1 Prisma migration çalıştır
    - `npx prisma migrate dev` komutunu çalıştır
    - `npx prisma generate` ile client'ı güncelle
    - _Requirements: 1.3_
  - [x] 4.2 Backup otomasyonu
    - `scripts/backup-db.sh` için cron/scheduler ekle
    - S3 upload opsiyonu ekle
    - Restore testleri ile doğrula
    - _Requirements: 9.4_

---





## FRONTEND KRİTİK

- [x] 5. Frontend Auth Flow İyileştirmeleri


  - [x] 5.1 2FA login flow implementasyonu
    - Login formuna 2FA token girişi ekle
    - 2FA doğrulama API çağrısını entegre et
    - _Requirements: 5.1, 2.2_













  - [x] 5.2 OAuth login flow tamamlama









    - OAuth callback handling'i düzelt









    - Token storage ve redirect işlemlerini tamamla
    - _Requirements: 5.1, 2.3_













  - [x] 5.3 Password reset flow
    - Şifre sıfırlama sayfası oluştur
    - Email gönderimi ve token doğrulama entegre et
    - _Requirements: 5.1_







- [x] 6. Frontend Eksik Sayfalar
  - [x] 6.1 Settings sayfası oluştur

    - `/settings` route'u ekle
    - Kullanıcı profil ayarları
    - Bildirim tercihleri
    - Dil seçimi

    - _Requirements: 6.1, 7.1_
  - [x] 6.2 2FA Setup sayfası oluştur
    - `/settings/2fa` route'u ekle
    - QR kod gösterimi
    - Backup code'ları göster
    - Enable/disable toggle
    - _Requirements: 2.1, 2.4_




  - [x] 6.3 API Keys sayfası oluştur
    - `/settings/api-keys` route'u ekle

    - Key oluşturma, listeleme, silme
    - Scope seçimi
    - Usage stats gösterimi
    - _Requirements: 4.1, 4.5_


  - [x] 6.4 Notifications sayfası oluştur
    - `/notifications` route'u ekle
    - Tüm bildirimleri listele




    - Filtreleme ve arama
    - _Requirements: 8.1, 8.2_


- [x] 7. Frontend Component Entegrasyonları
  - [x] 7.1 ApiKeysManager entegrasyonu
    - Component'i settings sayfasına bağla
    - API client metodlarını kullan
    - _Requirements: 4.1_
  - [x] 7.2 PreferencesPanel entegrasyonu
    - Component'i settings sayfasına bağla
    - Tercih kaydetme API'sini entegre et


    - _Requirements: 7.1_
  - [x] 7.3 TwoFactorSetup component oluştur
    - QR kod gösterimi
    - Token doğrulama formu
    - Backup code'ları göster
    - _Requirements: 2.1_

- [x] 8. Frontend UI/UX İyileştirmeleri
  - [x] 8.1 Loading state'leri iyileştir
    - Tüm sayfalara skeleton loader ekle
    - Consistent loading indicator kullan
    - _Requirements: 7.2_
  - [x] 8.2 Error handling iyileştir
    - User-friendly error mesajları
    - Recovery options ekle
    - _Requirements: 7.3_
  - [x] 8.3 Mobile responsive iyileştirmeleri
    - Sidebar mobile toggle
    - Touch-friendly interactions
    - _Requirements: 7.4_

---

## GÜVENLİK

- [x] 9. Güvenlik İyileştirmeleri
  - [x] 9.1 CAPTCHA entegrasyonu
    - Login/register formlarına CAPTCHA ekle
    - reCAPTCHA veya hCaptcha kullan
    - _Requirements: 1.5_
  - [x] 9.2 Rate limiting güçlendirme
    - Auth endpoint'lerinde rate limit artır
    - IP bazlı blocking ekle
    - _Requirements: 1.5_
  - [x] 9.3 Pentest bulgularını düzelt
    - PT-001: SQL Injection düzelt
    - PT-004: CORS konfigürasyonu düzelt
    - PT-005: CSP headers ekle
    - PT-006: Input validation güçlendir
    - _Requirements: 1.4, 1.5_
  - [x] 9.4 Sentry entegrasyonu tamamla
    - DSN environment variable ekle
    - Error tracking doğrula
    - _Requirements: 11.2_








---



## MONITORING VE LOGGING

- [x] 10. Monitoring Kurulumu
  - [x] 10.1 Grafana dashboard kurulumu
    - `monitoring/grafana-dashboard.json` kullanarak dashboard oluştur
    - API latency, error rates, queue depths metrikleri
    - _Requirements: 11.5_
  - [x] 10.2 Alert kuralları oluştur
    - High error rate alert
    - Slow response time alert
    - Queue depth alert
    - _Requirements: 11.4_
  - [x] 10.3 Log aggregation
    - Structured JSON logging doğrula
    - Log rotation ayarla
    - _Requirements: 11.3_

---

## TEST VE CI/CD

- [x] 11. Test Coverage Artırma
  - [x] 11.1 Frontend unit testleri
    - Component testleri ekle
    - Hook testleri ekle
    - _Requirements: 10.1_
  - [x] 11.2 Frontend E2E testleri
    - Auth flow testi
    - Builder flow testi
    - Gallery flow testi
    - _Requirements: 10.1_
  - [x] 11.3 Backend test coverage artır
    - Social controller testleri
    - Workflow service testleri
    - Batch service testleri
    - _Requirements: 10.2_

- [x] 12. CI/CD Pipeline
  - [x] 12.1 GitHub Actions workflow güncelle
    - Lint check
    - Test run
    - Security scan (gitleaks/snyk)
    - _Requirements: 10.1, 10.3_
  - [x] 12.2 Auto deployment
    - Staging deployment
    - Production deployment
    - Database migration
    - _Requirements: 10.5_

---

## i18n

- [x] 13. Internationalization Tamamlama

  - [x] 13.1 Eksik çevirileri tamamla

    - Tüm UI metinlerini çevir
    - Error mesajlarını çevir
    - _Requirements: 12.1, 12.3_
  - [x] 13.2 Backend i18n uyumu


    - Accept-Language header desteği
    - Error mesajları çevirisi
    - _Requirements: 12.5_

---

## PROMPT BUILDER

- [x] 14. Prompt Builder İyileştirmeleri




  - [x] 14.1 AI suggestions entegrasyonu

    - AI önerilerini prompt builder'a entegre et
    - Provider-specific öneriler
    - _Requirements: 13.1_
  - [x] 14.2 Karakter sayacı iyileştirmesi





    - Provider bazlı limit gösterimi
    - Uyarı mesajları
    - _Requirements: 13.2_

  - [x] 14.3 Yeni preset'ler ekle

    - 5-10 yeni hazır preset
    - Kategori bazlı organizasyon

    - _Requirements: 13.5_

---

## SOCIAL FEATURES

- [x] 15. Social Features İyileştirmeleri




  - [x] 15.1 Follow notification

    - Takip edildiğinde bildirim gönder
    - _Requirements: 3.1_

  - [x] 15.2 Like count atomic update

    - Image like count'u atomic olarak güncelle
    - _Requirements: 3.2_

  - [x] 15.3 Activity feed

    - Takip edilen kullanıcıların aktivitelerini göster
    - _Requirements: 3.1_

---

## NAVIGATION VE LAYOUT

- [x] 16. Navigation Güncellemeleri
  - [x] 16.1 Sidebar'a eksik linkleri ekle
    - Settings
    - Notifications
    - API Keys
    - _Requirements: 6.5_
  - [x] 16.2 Mobile navigation iyileştir
    - Hamburger menu
    - Bottom navigation
    - _Requirements: 7.4_

---

## ÖNCELİK SIRASI

### P0 - Kritik (Hemen Yapılmalı)
1. Task 1.1 - WebSocket security
2. Task 1.2 - 2FA schema uyumu
3. Task 4.1 - Prisma migration
4. Task 9.3 - Pentest bulguları

### P1 - Yüksek (1 Hafta İçinde)
1. Task 1.3 - OAuth passport
2. Task 1.4 - API key middleware
3. Task 5.1 - 2FA login flow
4. Task 5.2 - OAuth login flow
5. Task 9.1 - CAPTCHA
6. Task 9.2 - Rate limiting

### P2 - Orta (2 Hafta İçinde)
1. Task 2.1 - Query optimization
2. Task 6.1-6.4 - Eksik sayfalar
3. Task 7.1-7.3 - Component entegrasyonları
4. Task 8.1-8.3 - UI/UX iyileştirmeleri
5. Task 10.1-10.2 - Monitoring

### P3 - Düşük (1 Ay İçinde)
1. Task 3.1 - Swagger dokümantasyon
2. Task 11.1-11.3 - Test coverage
3. Task 12.1-12.2 - CI/CD
4. Task 13.1-13.2 - i18n
5. Task 14.1-14.3 - Prompt builder
6. Task 15.1-15.3 - Social features

