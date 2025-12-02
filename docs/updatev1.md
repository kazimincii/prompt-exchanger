# FLUX AI PRO - Update v1 (Tum Ozellikler Tamamlandi Sonrasi Iyilestirmeler)

Tum ozelliklerin tamamlandigini varsayarak, her modulu daha stabil, hizli ve kullanisli hale getirmek icin yeni iyilestirmeler ve guvence adimlari. Tumu ASCII, TR.

## Genel Sistem ve Infra
- Saglayici adapterlarinda otomatik failover (primaries + fallback) ve SLA tabanli rotalama.
- Kuyruklarda (image/video/enhance/notification) priority + rate limit kombinasyonu ve stuck job reaper.
- Storage katmaninda co-region replikasyon, imzali URL icin sure/izin profil sablonlari.
- API versiyonlama icin canary header (X-API-Canary) ve A/B rollout metrik takibi.
- CI/CD: blue-green deploy script’i, otomatik schema drift alarmi, gitleaks + npm audit gating.

## Ana Sayfa / Prompt Builder
- Canli birlikte duzenleme (collab cursors) ve panel bazli kilit mekanizmasi.
- Prompt versiyonlama: eski versiyona donus ve fark goruntuleme.
- Asset Browser’da akilli oneriler (son kullanilan + model uyumu).
- AI Chat’te oturumlar arasi konteks paylasimi ve prompt bloklariyla one-click insert.
- ContentTabs icin prefetch + background hydration, memory sızıntısı izlemesi dashboard’u.

## Explore
- Gercek zamanli feed (SSE/WebSocket) ve “top picks” vitrini icin model/etiket karmasi.
- Like/Share islemlerinde anti-spam (cooldown) ve rate limit uyarilari.
- Arama + etiket filtrelerinde sorgu kaydi ve “son aramalar” dropdown’u.
- Onizleme dialogunda kademeli yukleme (progressive image) ve EXIF/prompt meta bilgisi.
- Kopyala islemlerinde prompt guvenlik filtresi (yasakli kelime/PII maske).

## Dashboard
- Gorsel grafikler (sparkline/bar) icin skeleton + streaming data pipeline.
- Anomali tespiti (ani hata/harcama artisinda banner uyarisi).
- Credit/usage icin “forecast” hesaplayici ve limit uyarilari.
- Provider bazli SLA kartlari ve gecikme dagilimi grafikleri.
- Export (CSV/JSON) ve paylasilabilir dashboard snapshot token’i.

## Batch Generation
- Canli ilerleme icin WebSocket; polling fallback otomatik.
- Batch setlerinde oncelik ve eszamanli limit kontrolu (kuyruk bazli throttling).
- Parcali basariyi toplayan “repair” modu (sadece basarisiz varyasyonlari yeniden dener).
- Sonuc paketleme: zip + manifest.json + basari/iptal raporu.
- Uzun calisan islerde otomatik hibernate/continue (job resume token).

## Collections
- Surukle-birak sira ve grup olusturma; optimistic UI + rollback.
- Toplu paylasim token’lari (süreli/tek-kullanim) ve sifreli paylasim secenegi.
- Arama/filtre icin local cache + delta sync (yalnizca degisen kayitlari cek).
- Koleksiyon iceriğini CSV/JSON/ZIP (gorseller dahil) olarak disari aktarma.
- Sahiplik/rol kontrolleri icin detayli audit log ve uyarilar.

## Marketplace
- Kategori + siralama kombinasyonlari icin URL parametreli deeplink.
- Template “bundle” leri (set olarak kaydet/kullan) ve favori paketler.
- Yazar profiline hizli gecis ve sablon gecmisi (versiyon logu) onizlemesi.
- Like/Download sahteciligine karsi heuristic kontrol ve flag mekanizmasi.
- Arama trendleri + “benzer sablonlar” onerisi (etiket + provider eslesmesi).

## Workflows
- Draft auto-save ve sekme kapanis uyarisi; resume link’i.
- Adim bazli yorumlar ve mention (@) bildirimi.
- Workflow versiyonlama ve compare ekrani (diff of steps).
- Player’da hiz/geri-sarma, hatali medya icin retry + placeholder.
- Paylasim token’larinda expiry + tek-kullanim + ip tabanli kural setleri.

## Profile
- Portfolyo icin lazy grid + oncelikli yukleme (priority lanes).
- Sosyal link validasyonu ve zararsiz kilma (safe URL + rel attributes).
- Takip/engelle listeleri ve gizlilik seviyeleri (public/friends/closed).
- Profil kartlarinda etkileşim istatistikleri ve hizli filtre (en cok begeni/son).
- Profil duzenlemede inline form kaydet/geri al, hatalarda alan vurgusu.

## Settings
- Tema/dil/tercih reset to default butonu ve anlik uygulama.
- 2FA kurtarma kodlari icin tek-seferlik indirme + tekrar gosterme engeli.
- API key scope/policy sablonlari ve expiration zorunlulugu; mass revoke butonu.
- Guvenlik degisikliklerinde tum oturumlari sonlandir ve bildirim gonder.
- Formlarda alan bazli hata ve klavye/erişilebilirlik taramasi (a11y checklist).

## Auth & Recovery
- OAuth callback’te tum hata kodlarini kullanici dostu mesajlarla haritalama.
- 2FA yanlis giris sayaci + gecici kilit ve captcha tetikleme.
- Refresh token rotation + reuse detection ve aninda oturum kesme.
- Sifre sifirlama token’inda device/ip imzasi; e-posta linkinde tek kullanim.
- Brute force koruma: IP/cihaz bazli limit + gecikmeli yanit stratejisi.

## Notifications
- SSE/WebSocket push; offline iken queue edip tekrar gonderme.
- Kategori/siddet bazli filtre ve sessize alma (mute) kurallari.
- Okunmus/okunmamis durumunda optimistic update + hatada rollback.
- Notification actions (CTA) icin guvenli yonlendirme ve izin kontrolu.
- Depolama limiti (max N) ve otomatik purge politikalari.

## Pricing
- Gercek zamanli fiyat/kur cekme ve vergili fiyat hesaplama.
- Kupon/indirim kodu dogrulamasi ve hata mesajlari.
- Plan karsilastirma tablosu icin klavye gezilebilirligi/a11y duzeltmeleri.
- CTA’larda oturum kontrolu ve onceki secimi hatirla.
- A/B fiyat varyasyonlari icin feature flag + metrik kaydi.

## Guide
- JSON tabanli icerik kaynagi; build-time split, runtime cache.
- Aramada highlight ve “recent searches” listesi, temizle butonu.
- Kirik baglanti tarama (404 checker) ve rapor.
- Kopyala butonlarinda sanitize ve uzun metin uyarisi.
- “Bu sayfa faydali miydi?” geri bildirim ve analitik kaydi.

## Admin
- Rol bazli erisim ve audit trail; degisiklikler icin diff kaydi.
- Sayfalama/filtre/siralama sunucu tarafli; export ve dry-run modlari.
- CSRF/Rate limit korumalari ve JWT/Session tutarlilik kontrolu.
- Staging/production bayraklari; feature flag toggle paneli.
- Kritik degisiklikte iki asamali onay (review + apply).

## API Routes
- Tüm endpoint’lerde Zod/DTO validasyon ve tutarli hata kodlari.
- Latency/error metrikleri, CORS/policy kontrolu ve PII maskesi.
- Backpressure: uzun sureli isleri queue’a delege, 202 Accepted donusu.
- Supertest tabanli kontrat testleri ve snapshot dogrulama.
- Chat/translate/image-analysis/enhance icin rate limit + circuit breaker.

## I18n, Tema, Layout
- Eksik ceviri tespiti raporu ve fallback alertleri.
- Tema kontrast testi, prefers-reduced-motion uyumu, reset to default.
- Layout bileşenlerinde focus trap, skip-to-content ve klavye kisayollari.
- Mobile/desktop breakpoint e2e testleri ve nav davranis izleme.
- ErrorBoundary’de otomatik retry + hata ID gosterimi.

## Mobil, Performans, Erişilebilirlik
- Lighthouse >90 (PWA/A11y/Perf) hedefi ve per-build raporlama.
- next/image + CDN parametreleri, progressive image ve lazy loading.
- ARIA/rol/label denetimi, odak halkasi ve dokunus alani 44px+.
- Motion preference’a gore animasyon azaltma; FPS izleme.
- Yavas ag (Slow 3G) senaryosu icin istek kisaltma ve fallback stratejisi.

## Test ve DevOps
- Backend: Jest + kontrat testleri; queue/job integration; prisma migrate --status gate.
- Frontend: Unit + Playwright e2e (auth, builder, batch, marketplace, settings).
- Guvenlik: gitleaks, npm audit, helmet/rate limit kontrolleri CI’da zorunlu.
- Performans: k6/Artillery ile /api/v1/batch ve /api/v1/ai/chat yuk testi.
- Izleme: /metrics Prometheus scrape, hata oranlari icin alert kurallari, uptime check.
