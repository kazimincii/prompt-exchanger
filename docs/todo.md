# TODO

## Kritik Backend
- [ ] WebSocket securityyi calistir: `backend/src/services/websocket.service.ts` su anda olmayan `createWebSocketAuthMiddleware`yi cagiriyor; `ws-auth.middleware.ts` icindeki mevcut guard/ratelimit fonksiyonlarini kullanacak sekilde duzelt.
- [ ] Social controller gercek implemente edilsin (`backend/src/controllers/social.controller.ts`): Follow/ImageLike/ImageComment modelleri icin Prisma sorgulari, sahiplik kontrolleri ve pagination ekle.
- [ ] 2FA akisi semayla uyumlu degil: `twoFactor.controller.ts` ve `twoFactor.service.ts` User tablosunda olmayan `twoFactorSecret` alanina yaziyor. `TwoFactorAuth` modeliyle secret/backup code saklama, login dogrulamasi ve disable akisi eklenmeli.
- [ ] OAuth stratejilerini semayla hizala: `config/passport.ts` su an schema disi alanlar (password, name, provider) yaziyor ve JWT_SECRET kullanan callback var. `AuthService` token uretimini yeniden kullan, `OAuthProvider` tablosuna kaydet ve zorunlu env kontrollerini ekle.
- [ ] API key auth middleware eksik ve `validateApiKey` semada olmayan `user.isActive` alanina bakiyor. API key header/dogrulama middlewareni ekle, gerekli user alani icin semayi ya da kodu guncelle.
- [ ] Query optimization util’leri (`src/utils/queryOptimization.ts`) servislerde kullanilmiyor. Listeleme/search endpoint’lerinde `getPaginationParams`, `buildSearchClause`, `buildOrderBy` uygulanarak limitler zorunlu hale getirilmeli.
- [ ] Backup otomasyonu tamamla: `scripts/backup-db.sh` icin cron/scheduler ekle, opsiyonel S3 upload ve restore testleriyle dogrula.
- [ ] Prisma migration’lari calistir/guncel tut: `npx prisma migrate dev && prisma generate` CI adimi ve dokumantasyonuna eklenmeli.
- [ ] Swagger dokumani eksik endpoint’lerle doldur (API Keys, Collections, Social, 2FA, OAuth) ve `/api-docs`’ta build sirasinda dogrulayan test ekle.
- [ ] API key usage stats ve audit log baglantisi tamamlanmamis (`getApiKeyStats` TODO). Gercek sayac/logdan veri cek ve istatistikleri doldur.
- [ ] Kalan console.log temizligi ve logger standardizasyonu (Implementation Status’ta 15+ adet oldugu notlu).

## Frontend
- [ ] `frontend/src/lib/api/twoFactor.ts` yanlis import kullaniyor; `apiClient` ile `/api/2fa` endpointlerine baglanacak sekilde duzelt ve UI’da kullan.
- [ ] `components/NotificationCenter.tsx` Next.js ile uyumsuz (react-router navigate, dogrudan axios). useRouter + `apiClient` + websocket entegre edilip okunma/silme aksiyonlari baglanmali.
- [ ] Eksik context/hook’lar: NotificationContext, PreferencesContext, useToast, useKeyboardShortcuts, useInfiniteScroll planlandigi halde yok; ilgili bileşenlere entegre et.
- [ ] Auth akisi guclendir: refresh token desteği, 2FA/OAuth login, global hata/yeniden deneme interceptorleri ve guarded routing ekle (bkz. `frontend-update.md`).
- [ ] Buyuk UI parcaciklarini router’a bagla: SocialFeed, CollectionsManager, ApiKeysManager, PreferencesPanel vb. gercek API servisleriyle calisacak sayfalara yerlestir; eksik sayfalar (AnalyticsDashboard, ExportCenter, BatchOperations, TwoFactorSetup, OAuthButtons) tamamlanmali.
- [ ] i18n uyarlamasi: EN/TR/DE/FR/ES anahtarlarini UI’ya tasiyip dil toggle ekle; backend i18n middleware ile uyumlu hale getir.
- [ ] Asset Browser/galeri iyilestirmeleri (arama/filtre/lazy load) ve gercek veri kaynaklarina baglanti ekle.

## Guvenlik ve Operasyon
- [ ] CAPTCHA ve IP filtering middleware’lerini ekle; login/register ve kritik endpoint’lerde aktif et.
- [ ] Sentry DSN/env kurulumu ve `@sentry/node` / profiling paketlerini projeye ekle; prod’da error tracking’i dogrula.
- [ ] Prometheus + Grafana kurulumu, dashboard’lar ve alarm kurallari tamamlanmali; metrics endpoint’leriyle entegre et.
- [ ] Production gizli anahtar rotasyonu, HTTPS enforcement ve CORS whitelist kontrolleri icin otomatik test/denetim adimlari ekle.

## Test ve CI
- [ ] Backend icin unit/integration testleri yok (auth, api keys, collections, social, websocket guard). Jest konfigu ile CI’da calisan paket haline getir.
- [ ] Frontend icin component ve E2E (auth -> builder -> gallery) testleri ekle; Next test runner veya Playwright kullan.
- [ ] K6 load testleri ve guvenlik taramalari (gitleaks/snyk) CI pipeline’ina baglanmali.
