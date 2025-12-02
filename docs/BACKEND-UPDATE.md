# Backend Update (min 10 yeni özellik/geliştirme)

- [ ] API versiyonlama: `/api/v1` ile başlayıp yeni rotaları v2’de deneme; backward compatibility middleware’i.
- [ ] Provider adapter katmanı: Flux/Midjourney/Gemini/Kling için interface + adapter; mock/real mod switch.
- [ ] Queue orchestrator: BullMQ ile image/video/enhance kuyruğu; job event’leri (progress, completed, failed) ve webhooks.
- [ ] Idempotent job submission: `clientRequestId` desteği, duplicate job engelleme, lock mekanizması.
- [ ] Preset/Template API genişletme: Kategori/tag search, public/personal ayrımı, trend endpoint’i, like/usage atomik sayaçları.
- [ ] Prompt history filtreleme: Tarih aralığı, provider, içerik arama; sayfalama + toplam istatistikler.
- [ ] Storage abstraction: S3/Cloudinary/local için provider interface; upload/delete için tek noktadan yönetim.
- [ ] Config validation katmanı: Zod şemaları + DTO’lar; tek tip hata yanıtı (code/message/details).
- [ ] Observability: /health ve /ready; Prometheus /metrics; request-id ve job-id log korelasyonu.
- [ ] Security middleware paketi: Rate-limit (auth/generate), helmet CSP, CORS allowlist, input sanitization.
- [ ] Audit log: Auth başarısız giriş, silme işlemleri (image/template/history) ve admin aksiyonlarını kayıt altına alma.
- [ ] Migration & seed task runner: Prisma migrate + seed komutu için tek script; env doğrulama (JWT secrets, DB/Redis).
