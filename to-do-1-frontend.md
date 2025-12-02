# TO-DO-1 – Frontend (min 10 özellik)

- [ ] API client katmanı: Base URL + auth token attach + error interceptor; tüm api çağrılarını buna taşı.
- [ ] Auth flow: Login/signup formları, Zustand auth store, `me` çağrısı, guarded routes (SSR & client).
- [ ] Prompt builder form validasyonu: Zod şemaları, inline hata mesajları, “eksik alan” highlight.
- [ ] Prompt history sayfası: `/api/history` listeleme, provider filtresi, pagination, silme.
- [ ] Image gallery: `/api/images` grid, public/private etiketi, indirme, silme; boş durum/skeleton.
- [ ] Template marketplace: `/api/marketplace/templates` kartları, like/unlike, usage counter, search/filter.
- [ ] Upload/analysis flow: Image-to-prompt için upload dropzone, loading state, error handling, copy/export.
- [ ] i18n temel: en/tr JSON sözlük, basit dil toggle; UI metinlerini anahtarlaştır.
- [ ] UI state iyileştirme: Global error boundary + toast; Suspense ile lazy yüklenen paneller.
- [ ] Temalar: Light/Dark/Neon tema toggle; preview panelinde tema değişimini yansıt.
- [ ] Performans: Heavy bileşenler için dynamic import; animation’larda `prefers-reduced-motion` desteği.
