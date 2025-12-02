# Full Sistem Guncelleme ve Kontrol Notu (TR)

Bu dokuman, FLUX AI PRO platformundaki tum sayfa, icerik ve islevler icin (>=5 ozellik, >=5 gelistirme) bazli kontrol ve guncelleme rehberidir. Amac: her disiplinde hatasiz calisan, monitor edilen ve test edilmis bir sistem saglamak.

## Genel Sistem (Backend + Infra)

**Ozellikler**
- Coklu saglayici katmani (Flux, Midjourney, Gemini, Kling) ve saglayici sagligi izlemesi
- API versiyonlama (v1/v2), geriye uyumlu middleware ve deprecation uyarilari
- Kuyruk orkestrasyonu (image/video/enhance/notification), exponential backoff ve webhook bildirimleri
- Depolama soyutlamasi (Local, S3, Cloudinary) ve imzali URL olusturma
- Ortak Zod semalari (frontend+backend) ile tip guvenli giris dogrulama
- Gozlemlenebilirlik: Prometheus metrikleri, istek ID loglama, yavas sorgu tespiti

**Gelistirme / Guvence**
- Tum kritik servisler icin rate limit + circuit breaker ek kontrolleri
- Saglayici adapterlari icin smoke test + kontrat testleri (success/timeout/error senaryolari)
- Queue idempotency anahtarlari ve yinelenen is engelleme dogrulamasi
- S3/Cloudinary icin lifecycle policy ve bekletme (retention) suresi ayarlari
- CI pipelineda gitleaks + npm audit + prisma migrate --status kontrolu
- Prod parity icin .env sekronizasyonu ve gizli anahtar rotasyonu takvimi

## Sayfa ve Islev Bazli Kontroller

### Ana Sayfa / Prompt Builder (`/`)
**Ozellikler**
- Builder panelleri (scene/environment/lighting/camera/style/negative/advanced) ile adim adim prompt kurgu
- Prompt onizleme, varyasyon sekmesi ve saglayiciya gore ozellestirilmis ayarlar
- AI Chat (9 mod), saglayici farkindaligi ve tek tikla uygula aksiyonlari
- Asset Browser (HDRI/material) ac/kapat, filtreleme ve secilen varligi prompta baglama
- Content Tabs + Sidebar + TopBar ile hizli baglam degisimi ve durum gostergeleri
- Hata toleransli ProgressBar ve auto-trim token yonetimi

**Gelistirme / Guvence**
- Otomatik kayit (localStorage) + geri al/yeniden yap destegi; panel bazli debounce
- Panellerde Zod sema dogrulamasini UI hatalariyla eslestirme ve zorunlu alan vurgusu
- AI Chat ve asset indirmede offline/timeout yakalama, tekrar dene ve fall-back mesajlari
- Varyasyon listesi icin sanallastirma (virtualization) ve islem siralamasinda cancelation
- Klavye kisa yollar (tab/fokus), ekran okuyucu etiketleri ve renk kontrast kontrolu
- Build once render politikasiyla ContentTabs icin durum cache ve hafiza sznts izlemesi

### Explore (`/explore`)
**Ozellikler**
- Kart bazli prompt paylasimlari (gorsel, baslik, prompt, yazar, model)
- Prompt kopyala butonu ve kopyalandi bildirimi
- Like/Unlike durumu ve sayac guncellemesi
- Share modal/dialog ve link kopyalama
- Etiket (tag) rozeti ve modellerle filtreleme alanlari
- Dialog ile buyuk onizleme ve detayli prompt gosterimi

**Gelistirme / Guvence**
- Gercek feed entegrasyonu: pagination, sonsuz kaydirma ve 60sn cache
- Like/Share islemlerinde optimistik guncelleme + rollback hatalarda
- Arama/etiket filtreleri icin debounce ve sorgu iptali (AbortController)
- Zararsiz kopyalama: prompt sanitizasyonu ve max-karakter uyarisi
- Bo durum/sunucu hatasi ekranlari ve yenile butonlari
- Performans izleme: LCP/CLS kaydi ve resimlerde otomatik kalite/format secimi

### Dashboard (`/dashboard`)
**Ozellikler**
- Kimlik dogrulamali erisim (useProtectedRoute) ve token tabanli veri cekme
- Kredi ozeti kartlari (harcanan/kazanilan/bakiye) ve ay bazli kullanim
- Uretim metrikleri (basari orani, saglayici ve tur bazli dagilim)
- Sablon istatistikleri (toplam, public sayisi, son kullanilanlar)
- Aktivite bilgisi (son giris, toplam giris, hesap yasi)
- Sekmeli icerik: Credits, Generations, Templates detay listeleri

**Gelistirme / Guvence**
- Dashboard endpointi icin SWR/RTK query cache ve art alan yenilemesi
- Bos veri/sifir kayit senaryolari icin detayli bos durum kartlari
- Grafik/tablo bileenlerinde tarih/saat yerellesmesi ve timezone farklari icin test
- Retry with backoff stratejisi ve token yenileme pathi kontrolu
- Yavas istekler icin loader + iptal butonu ve hatalarda copy trace ID
- Otomatik QA: Mock API ile kontrat testi ve snapshotli UI testi

### Batch Generation (`/batch`, `/batch/[id]`)
**Ozellikler**
- Saglayici basina varyasyon listesi ve AR/kalite/seed ayarlari
- Multi-provider ayni anda gonderim ve durum izleme
- Tahmini sure ve kredi/maliyet hesaplama
- Batch iptal etme ve durum pollingi
- Sonuclari grid ve karsilastirma gorunumunde izleme
- Kimlik dogrulama korumasi ve yukleme isaretcileri

**Gelistirme / Guvence**
- Max 10 varyasyon ve toplam dosya boyutu limitini zorunlu kilma
- Kuyruk gorevlerinde idempotent anahtar ve yeniden deneme tavaninin dogrulanmasi
- Webhook/WebSocket ile anlik ilerleme; polling geri-uyumlu fallback
- Sonuclari zip/JSON olarak toplu indirme ve paylasilabilir token olusturma
- Hatali saglayici ciktisinda parcali basari mantigi ve kullaniciya acik hata kodlari
- Yavas calismalarda otomatik iptal/sure asimi ve yeniden dener misin bildirimleri

### Collections (`/collections`, `/collections/[id]`)
**Ozellikler**
- Koleksiyon listesi, arama ve public/private filtresi
- Coklu secim (select all) ve toplu silme
- Toplu public/private degistirme aksiyonu
- Yeni koleksiyon olusturma modali ve toast geri bildirimleri
- Koleksiyon kartlarinda sayi/etiket/guncelleme tarihi bilgisi
- Detay sayfasinda koleksiyon icerigi gosterimi ve item islemleri

**Gelistirme / Guvence**
- Ssurukle-birak ile sira degistirme ve gruplama; optimistic guncelleme
- Bos durum CTAlari (ilk koleksiyon ekle, templateden import)
- Paylasilabilir baglanti, export (JSON/CSV) ve sifreli paylasim secenegi
- Eriim kontrolleri: yalnizca sahip toplu islem yapabilsin; audit log kaydi
- API hatalarinda yeniden deneme + toast geri bildirimi; batch islemlere loader
- Buyuk liste icin sanallastirma ve art alan getirme (prefetch)

### Marketplace (`/marketplace`)
**Ozellikler**
- Sablon gridi, kategori (10+) secimi ve siralama (popular/recent/likes)
- Arama cubugu ve aninda filtreleme
- Template preview modal (prompt/negative/provider/etiket)
- Like/Unlike islevi ve sayac guncellemesi
- Load in builder akisi (localStoragea kaydedip buildera yonlendirme)
- Toast bildirimleri ve loading durumlari

**Gelistirme / Guvence**
- Arama ve kategori degisiminde debounce + istek iptali
- Yetkisiz kullaniciya like engeli ve logine yonlendirme
- Sablon kartlarinda skeleton ve hata/yenile butonlari
- Yetersiz veri durumunda Top picks seed dataset ile doldurma
- Kopya sablonlari ayiklama (id tabanli set) ve siralama stabilitesi
- Analitik: arama terimi/toplam yukleme hatasi metrikleri

### Workflows (`/workflows`, `/workflows/new`, `/workflows/[id]`)
**Ozellikler**
- WorkflowRecorder ile adim adim kayit (prompt/generate/enhance/adjust)
- WorkflowPlayer ile oynatma ve zaman damgali adim gecisleri
- Kaydetme modali (isim/aciklama/public) ve APIye gonderme
- Adim silme/duzenleme ve yeniden siralama
- Paylasilabilir workflow baglanti mantigi (token) ve clone akisi
- Kimlik dogrulamali erisim ve geri bildirimler

**Gelistirme / Guvence**
- Kayit esnasinda otomatik taslak kaydi ve sekme kapanmaya karsi uyarilar
- Buyuk adim listesinde sanallastirma ve bellek ayak izi izlemesi
- Paylasim tokenlari icin sure siniri ve tek-kullanim opsiyonu
- Adim tiplerine gore validasyon (zorunlu alanlar, kare/seed vs)
- Import/Export (JSON) ve versiyonlama (v1/v2) destekleri
- Playerda hatali medya linkleri icin graceful fallback ve retry

### Profile (`/profile`, `/profile/[username]`)
**Ozellikler**
- Profil basligi (avatar, bio, sosyal linkler) ve durum rozetleri
- Portfolyo gridi ve gorsel onizlemeler
- Kullanicinin koleksiyon/sablon sayilari ve etkileim metrikleri
- Takip/takipten cikma aksiyonlari icin hazir buton yerlesimi
- Yerellesme destekli metinler ve responsive tasarim

**Gelistirme / Guvence**
- Profil verisi yoksa hata ekranlari ve kendine ait degil engellemesi
- Gorsel gridde lazy load + blur-up onizleme
- Sosyal baglantilar icin URL dogrulamasi ve XSS filtrelemesi
- Takip aksiyonlarinda optimistik durum ve rollback hatada
- Gizlilik modlari (public/private) ve URL tabanli erisim kontrolu
- Portfolyo siralama/filtreleme (en yeni, en cok begeni) icin caching

### Settings (`/settings`, `/settings/2fa`, `/settings/api-keys`)
**Ozellikler**
- Genel tercih paneli (tema, dil, bildirim tercihleri)
- 2FA kurulum akisi (QRCode, TOTP dogrulama, recovery kodlari)
- API Key yonetimi (listele, olustur, rotasyon, sil)
- Hesap guvenlik kartlari ve durum rozetleri
- ReCaptcha entegrasyonu ve hassas islemlerde ek koruma
- Kimlik dogrulama kontrolleri ve toast bildirimleri

**Gelistirme / Guvence**
- 2FA kurtarma kodlari icin tek seferlik indirme ve sifreli saklama uyarisi
- API keylerde kapsam/rol bazli yetki ve son kullanma tarihi zorunlulugu
- Kaydet/geri al akislari icin optimistic UI + server dogrulamasi
- Guvenlik degisimlerinde oturum sonlandirma ve cihazi tanima
- Formlarda field-level hata gosterimi ve klavye erisilebilirligi
- Ayar degisikliklerinde audit log ve bildirim kanali (email/push) kontrolu

### Auth & Recovery (`/login`, `/auth/callback`, `/forgot-password`, `/reset-password`)
**Ozellikler**
- Form dogrulama (email/sifre) ve hata mesajlari
- OAuth provider butonlari (Google/GitHub) ve callback yonlendirmesi
- 2FA isteme adimi ve kod dogrulama alani
- ReCaptcha bileeni ile bot korumasi
- Parola sifirlama talebi ve tokenli sifre yenileme ekrani
- Basarili login sonras korunan sayfaya geri yonlendirme

**Gelistirme / Guvence**
- Hatalarda genel mesaj + teknik detay icin log ID; brute force rate limit
- OAuth callbackte state/nonce dogrulama ve hatada geri donus sayfasi
- Reset-token suresi ve tek-kullanim garantisi, token theft uyarilari
- Tarayici depolamasinda sifreleme (access/refresh icin secure, httpOnly cookie tercih)
- Form alanlarinda paste disabled opsiyonu ve hatali deneme sayaci
- E2E test senaryolari: basarili login, yanlis parola, 2FA yanlis, token expired

### Notifications (`/notifications`)
**Ozellikler**
- Okunmus/okunmamis durumlari ve toplu isaretleme
- Bildirim tiplerine gore ikon/renk ayrimi (basari, uyar, hata)
- Bildirim basligi/aciklamasi ve zaman damgasi gosterimi
- Sayfalama veya load more destegi
- Silme/temizleme aksiyonu ve toast geri bildirimleri
- Gercek zamanli guncelleme icin hook hazirligi

**Gelistirme / Guvence**
- WebSocket/SSE entegrasyonu, fallback olarak polling
- Gurultu filtreleri: onemsiz bildirimleri sessize alma ve kategori bazli filtre
- Okuma/temizlemede optimistic update ve hatada geri donus
- Bildirim ic linkleri icin guvenli yonlendirme (same-origin kontrolu)
- Ekran okuyucu icin live region destei ve fokus yakalama
- Depolama siniri (max N kayit) ve eski kayit purge mekanizmasi

### Pricing (`/pricing`)
**Ozellikler**
- Paket kartlari (ucret, kredi, ozellik listesi) ve CTA butonlari
- Plan karsilastirma (ozellik matrisi) ve vurgulu onerilen plan
- SSS/sik sorulan sorular alani
- Guven/gizlilik rozeti ve odeme guvenligi bilgisi
- Deneme/kupon alanlari icin placeholder
- Mobil dostu grid yapisi

**Gelistirme / Guvence**
- Gercek fiyat/kur bilgisi icin config-driven veri kaynagi
- CTA butonlarinda oturum kontrolu ve plan secimi durumunun cachei
- Matris satirlarinda klavye erisimi ve ekran okuyucu etiketleri
- AB test noktasi: iki fiyat varyasyonunu destekleyen flag
- Hata/indirim durumlarinda fiyat format validasyonu ve vergi dahil hesaplama
- Metinlerin i18n kapsami ve yerel para birimi formatlama kontrolu

### Guide (`/guide`)
**Ozellikler**
- Sekmeli yardim icerigi (getting started, builder, analyzer, assets, providers, formats, advanced)
- Arama cubugu ve filtreleme
- Adim adim kartlar, ikonlu basliklar ve video/JSON ornek slotlari
- Kopyala butonlari ve onay kontrolu
- Scrollable alanlar ve responsive kart yerlesimi
- Baglantili alt basliklar ve anchor navigasyonu

**Gelistirme / Guvence**
- Icerik veri kaynagini JSON yapip build-timedan ayrtrma
- Arama/filtrede hizli temizle ve highlight term ozelligi
- Kopuk baglanti tespiti (404 checker) ve dead-link raporu
- Kopyala butonlarinda XSS korumali sanitize + uzun metinlerde uyar
- Mobile table-of-contents ve sticky baslik iyilestirmesi
- Kullanici geri bildirim butonu (faydal/faydasiz) ve analitik kayitlari

### Admin (`/admin`, `/admin/pages`, `/admin/templates`, `/admin/settings`)
**Ozellikler**
- Admin ana paneli ve yetki kontrolu (rol bazli)
- Sayfa yonetimi: listeleme, olusturma/duzenleme aksiyon yerlesimleri
- Sablon yonetimi: liste, filtre, onizleme ve durum guncelleme
- Ayarlar sayfasi: sistem bayraklari ve konfigurasyon kartlari
- Admin layout (sidebar/topbar) ve breadcumb yol gosterimi
- Hata durumlari icin guvenli mesajlar

**Gelistirme / Guvence**
- Rol/eskiyet kontrolu: sadece admin yetkisi ile erisim ve loglama
- Aksiyonlarda audit trail (kim, ne zaman, hangi alan degisti)
- Form alanlarinda sunucu tarafli dogrulama ve CSRF korumasi
- Listeleme icin sunucu tarafli sayfalama ve filtre/siralama
- Toplu islem onay modallari ve dry-run modu
- Admin degisikliklerini staginge baglama ve feature flaglerle yayina alma

### API Routes (`/api/chat`, `/api/translate`, `/api/image-analysis`, `/api/enhance-prompt`, `/api/assets/*`)
**Ozellikler**
- Chat endpointi ile AI asistan baglantisi ve saglayici secimi
- Ceviri endpointi (TR/EN) ve dil otomatik algilama
- Gorsel analiz endpointi ve detayli cikti yapisi
- Prompt iyilestirme (enhance) servisi ve mod secimi
- Asset katalogu (HDRI, materials) icin JSON donusleri
- Rate limit ve hata yakalama middlewareleri

**Gelistirme / Guvence**
- Input schema validasyonu (body/query) ve tutarli HTTP hata kodlari
- Observability: her endpoint icin latency/err rate metrii
- CORS/policy kontrolu ve tokensiz erisime karsi koruma
- Loglarda PII maskesi ve prompt temizleyici
- Otomatik kontrat testi (supertest) ve snapshotli cevap dogrulama
- Backpressure: uzun sureli islerde queuea delege ve 202 Accepted donusu

### I18n, Tema ve Layout (`/[locale]`, theme provider, layout bileenleri)
**Ozellikler**
- TR/EN ceviri dosyalari ve dil algilama + toggle
- Tema secenekleri (light/dark/neon) ve localStorage kalicilik
- Layout bileenleri (TopBar/Sidebar/MobileBottomNav/PageLayout) ve responsive tasarim
- ContentTabs ile modlar arasi hizli gecis ve durum yonetimi
- ThemeDemo/ThemeSwitcher gosterimleri ve animasyonlu gecisler
- ErrorBoundary ve OfflineBanner hazirliklari

**Gelistirme / Guvence**
- Ceviri kapsami testleri: eksik anahtar tespiti ve fallback raporu
- Tema degisiminde renk kontrast testi ve motion-reduce uyumu
- Layout bileenleri icin focus trap ve klavye kisa yol destegi
- Mobile/desktop breakpointlerinde nav icin e2e viewport testleri
- Persisted state reset (tema/dil) icin reset to default aksiyonu
- ErrorBoundaryde otomatik yeniden dene ve hata kimligi gosterimi

### Mobil, Performans ve Eriilebilirlik (Tum sayfalar icin)
**Ozellikler**
- Responsive grid ve mobil nav (MobileBottomNav)
- Skeleton loadarlar, spinner ve progress gostergeleri
- PageSkeleton/ErrorState bileenleri ile ortak durum yonetimi
- Tooltip/Dropdown menuleri ve keyboard navigasyonu
- Performans icin SVG/ikon setleri ve lazy loaded bilesenler
- Toast/toaster altyapisi ve bildirim altyapisi

**Gelistirme / Guvence**
- Lighthouse denetimleri (PWA, Eriilebilirlik, Performans) ve 90+ hedefi
- Resim optimizasyonu (next/image) ve CDN parametreleri
- ARIA etiketleri, odak halkasi ve skip-to-content baglantilari
- Motion preferencea gore animasyon azaltma ve FPS izleme
- Yavas ag senaryolarinda (Slow 3G) fallback planlari ve request ksaltma
- Mobil dokunus alanlari 44px ve ustu; hit-test e2e testleri

## Test ve DevOps Notlari
- Backend: `npm test`, queue/job kontrat testleri, prisma migrate --status, seed verisiyle smoke test
- Frontend: `npm test` + Playwright e2e (auth, builder, batch, marketplace, settings)
- Guvenlik: gitleaks, npm audit, Sentry DSN dogrulama, rate limit ve helmet kontrolu
- Performans: k6 veya Artillery ile /api/v1/batch ve /api/v1/ai/chat icin yuk testi
- Srmleme: CHANGELOG guncelle, semantic version bump, Docker image tagleri senkronize
- Izleme: /metrics Prometheus scrape, hata oranlari icin alert kural seti, uptime checkleri
