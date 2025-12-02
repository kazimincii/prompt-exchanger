# TODO – Frontend (Next.js)

- [ ] API client’ı merkezi hale getir: `NEXT_PUBLIC_API_URL` tabanlı fetch wrapper + auth token attach + error toast; mevcut api dosyalarını buna geçir.
- [ ] Auth akışı: Login/signup formları, Zustand store’da token saklama, `me` endpoint entegrasyonu, protected routes guard.
- [ ] Prompt Builder panel validasyonları: Zod şeması ile form state doğrulama ve hataları inline göster.
- [ ] Prompt history UI: Kullanıcının `/api/history` verisini listeleyen sayfa; filtre (provider) + pagination + silme.
- [ ] Image gallery: `/api/images` listesini grid’de göster, “public/private” etiketi, indirme ve silme aksiyonları.
- [ ] Template marketplace entegrasyonu: `/api/marketplace/templates` endpoint’lerinden kartlar, like/unlike ve kullanım sayacı.
- [ ] Global hata sınırı: Next error boundary + API error toasts; loading skeleton’ları ekle.
- [ ] i18n hazırlığı: Dil anahtarları için JSON sözlük (en/tr) ve basit toggle.
