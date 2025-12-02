# Frontend - Yeni To-Do ve MVP Seti
_Güncelleme: 2025-11-28 • Sahip: Experience Squad_

## To-Do (0-30 Gün)
- [ ] AuthContext, NotificationCenter ve Builder panellerini yeni `apiClient` servisine geçir; hata durumlarýný Toast merkezi ile bütünleþtir.
- [ ] AnalyticsDashboard + ExportCenter bileþenlerini tamamla ve koleksiyon/marketplace verilerine baðla.
- [ ] Batch Operations (çoklu seçim), API Key yönetimi ve CollectionsManager için responsive düzenleri QA'dan geçir.
- [ ] I18n altyapýsýný (Next-intl) sayfa düzeyine taþý, yerelleþtirilebilir kopya rehberini oluþtur.
- [ ] Workbox tabanlý offline cache + yenileme akýþýný ("yeniden baðlan" banner'ý) ekle.
- [ ] Vitest + Playwright ile kritik E2E senaryolarýný (oturum, prompt oluþturma, paylaþým) otomasyona al.

## MVP Teslim Kapsamý
- Next.js 14 App Router tabanlý arayüz, shadcn/ui bileþen sistemi ve theming.
- Prompt Builder (form panelleri, ön izleme, geçmiþ) + AI Chat yardýmcý paneli.
- Gerçek zamanlý bildirimler (WebSocket) ve koleksiyon/API anahtarý yönetim ekranlarý.
- PWA desteði (manifest, SW, offline fallback) ve metrik/ping ekranlarý.
- Tasarým tokenlerine baðlý Tailwind katmaný ve eriþilebilirlik (WCAG 2.1 AA) gereksinimleri.
