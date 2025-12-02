# Security - Yeni To-Do ve MVP Seti
_Güncelleme: 2025-11-28 • Sahip: Trust & Safety_

## To-Do (0-30 Gün)
- [ ] 2FA kurulum akýþýný (QR üretimi, yedek kodlar) hem backend servisine hem de frontend ayar ekranýna baðla.
- [ ] Google/GitHub OAuth stratejilerini Passport.js ile tamamla, token baðlama ve audit log kaydý ekle.
- [ ] API key doðrulamasýný middleware seviyesine taþý ve kullaným loglarýný (userId, scope, rate) Sakla.
- [ ] Gizli anahtar rotasyonu için Vault/SM entegrasyonu ve belge güncellemesi hazýrla.
- [ ] CI boru hattýnda Snyk/semgrep taramalarýný zorunlu koþul yap, raporlarý SECURITY.md'ye baðla.
- [ ] Pen-test bulgu listesi oluþtur ve önceliklendirilmiþ düzeltme planý çýkar.

## MVP Teslim Kapsamý
- Çok faktörlü kimlik doðrulama, OAuth 2.0 sosyal giriþleri, oturum yönetimi.
- Rol tabanlý eriþim (RBAC) + API anahtarý daðýtýmý ve kullaným takibi.
- Hýz sýnýrlama, IP filtreleme, giriþ denetimi ve audit log pipelines.
- Gizli yönetimi (.env þablonlarý, üretim sýrrý kasasý) ve otomatik rotasyon prosedürleri.
- Güvenlik dokümantasyonu (olay müdahale planý, veri sýnýflandýrma tablosu).
