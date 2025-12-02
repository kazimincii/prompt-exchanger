# TO-DO-1 – Backend (min 10 özellik)

- [ ] Kuyruklu üretim: BullMQ ile `imageGeneration` queue + worker; retry/backoff + job status endpoint’i.
- [ ] Video işleme altyapısı: JobType `VIDEO_GENERATION` için skeleton servis, kuyruk ve placeholder worker.
- [ ] API schema validation: Zod ile tüm POST/PUT body’leri (auth, prompt, image generate, template) doğrula; global 400 yanıt formatı.
- [ ] Rate limiting: Auth (login/register/refresh) ve generate uçlarına IP bazlı limit, Redis store ile.
- [ ] Credit/transaction tutarlılığı: Prisma transaction ile DEBIT/CREDIT işlemlerini atomik yap; reason ve balanceAfter alanlarını doldur.
- [ ] Access kontrol testleri: Image/template/history endpoint’lerinde owner/public kontrolü için otomatik testler (supertest).
- [ ] Metrics & tracing: /metrics (Prometheus) + request-id logging + job metrics (enqueued/failed/completed).
- [ ] Audit log tablosu: Kritik aksiyonlar (login fail, template delete, image delete) için audit kayıtları.
- [ ] Config management: Helmet CSP, CORS allowlist (prod), JSON body size limiti, uploads boyut limiti.
- [ ] Refresh token yönetimi: Device/UA/IP bilgisi sakla; logout-all seçeneği; refresh rotasında rate-limit.
- [ ] Asset cache TTL: PolyHaven/ambientCG cache kayıtları için TTL yenileme cron’u.
- [ ] Health/ready: /health + /ready; DB/Redis bağlantı kontrolü ve worker kuyruğu sağlığı.
