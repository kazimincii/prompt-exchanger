# TO-DO-1 – Güvenlik (min 10 özellik)

- [ ] JWT secret zorunluluğu: CI’da prod için default secret kullanımını bloklayan kontrol.
- [ ] Rate limiting: Login/register/refresh + image generate uçlarına IP bazlı limit (Redis store).
- [ ] Input validation: Tüm POST/PUT body’leri Zod ile validate; string trim/length limit; JSON payload boyut sınırı.
- [ ] Upload erişimi: Public/private dosyalar için imzalı URL veya token-gated indirme; statik servis sadece public’e açık.
- [ ] CORS sıkılaştırma: Prod’da domain allowlist; credentials kullanımında origin doğrulama.
- [ ] Helmet CSP/referrer: CSP default-src/self, img-src data: blob: https:; referrer-policy strict-origin-when-cross-origin.
- [ ] Session hijack koruması: Refresh token’larda IP/UA kaydı; şüpheli değişimde revoke.
- [ ] Audit log: Başarısız login, kritik delete/update aksiyonlarını kaydet ve alarmla.
- [ ] Secrets yönetimi: `.env` denetimi, gereksiz keylerin build output’a taşınmadığından emin ol.
- [ ] Dependency scanning: Otomatik SCA (npm audit/GH Dependabot) + build fail eşiği.
- [ ] SQL/Prisma guard: Tüm where koşullarında userId bağlama; “findUnique” sonrası sahiplik doğrulama (defansif).
