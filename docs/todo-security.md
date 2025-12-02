# TODO – Güvenlik

- [ ] JWT gizli anahtarları: `.env` zorunlu kontrolleri, prod’da default dev secret kullanımını CI’da blokla.
- [ ] Rate limiting: `/api/auth/login`, `/api/auth/register`, `/api/images/generate` için IP bazlı limit + Redis store.
- [ ] Input validation ve sanitizasyon: Tüm POST/PUT body’leri Zod ile doğrula; string girişlerde trim/length sınırı; JSON config boyut limiti.
- [ ] Dosya erişimi: `/uploads` için imzalı URL veya token-gated indirme; statik servis sadece public flag’li varlıklara açık olsun.
- [ ] CORS sıkılaştırma: Prod ortamında allowlist domain; `credentials` kullanımında origin kontrolü.
- [ ] Helmet ayarları: `contentSecurityPolicy`, `referrerPolicy`, `crossOriginEmbedderPolicy` (gerekirse dev’de kapat).
- [ ] Depolama şifreleme: Env’de S3 kullanılıyorsa SSE-AES256 zorunlu kıl; lokal storage’da (uploads) en azından path obfuscation + erişim kontrolü.
- [ ] Denetim kayıtları: Başarısız login ve kritik aksiyonlar (template delete, image delete) için audit log tablosu + rate-limit alarmı.
