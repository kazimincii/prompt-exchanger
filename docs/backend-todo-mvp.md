# Backend - Yeni To-Do ve MVP Seti
_Güncelleme: 2025-11-28 • Sahip: Platform Squad_

## To-Do (0-30 Gün)
- [ ] Sosyal/SocialFeed veritabaný migrasyonlarýný finalize et ve `npx prisma migrate deploy` sürecini CI'ya baðla.
- [ ] API anahtarý middleware'ini (`x-api-key`) tüm korunan rotalara ekle, oran limitleri ile loglamayý çalýþtýr.
- [ ] WebSocket kimlik doðrulamasý ve oran limitini production konfigürasyonuna taþýrken yük testleri (5k eþzamanlý baðlantý) planla.
- [ ] Prometheus metriklerini Grafana dashboard'larýna baðla; kritik alarm kurallarý (API latency, kuyruk derinliði, kredi tüketimi) oluþtur.
- [ ] Stripe kredi muhasebesi için entegre bir entegrasyon testi yaz ve sahte webhook senaryolarýný otomatikleþtir.
- [ ] Repository seviyesinde Jest tabanlý servis entegrasyon testleri (auth, collections, api-keys, payments) için temel test runner'ý ayarla.

## MVP Teslim Kapsamý
- Kimlik doðrulama + oturum yönetimi (JWT refresh, RBAC, rate limiting).
- Prompt üretim/analiz servisleri (stable diffusion adapteri + kuyruklayýcý) ve kredi muhasebesi.
- Koleksiyonlar + API Anahtarlarý + Ödeme rotalarý için üretim seviyesinde controller/servis katmanlarý.
- Ýzleme (metrics endpoint, healthcheck, structured logging) ve acil durum yedekleme scriptleri.
- Prod .env þablonlarý, migrate/generate scriptleri ve docker-compose.prod hizmetleri.
