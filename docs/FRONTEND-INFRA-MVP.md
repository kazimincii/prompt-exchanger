# Prompt Builder – FRONTEND INFRASTRUCTURE (React MVP)

## 1. Amaç

[Inference] Bu doküman, Prompt Builder mini web uygulamasının **React web altyapısını** tanımlar.  
[Inference] Hedef:  
- [Inference] Kullanıcı tarafında çalışan bir SPA (Single Page Application)  
- [Inference] Prompt Builder arayüzü + Admin Panel + basit marketing sayfalarını tek codebase içinde yönetmek  
- [Inference] Backend API (Node/Express) ve MySQL ile konuşabilen bir yapı kurmak

---

## 2. Teknoloji Stack (Frontend)

[Inference] Önerilen stack:

- [Inference] React + TypeScript
- [Inference] Vite (geliştirme + build)
- [Inference] React Router (çoklu sayfa için)
- [Inference] TailwindCSS (veya basit CSS, ama MVP’de Tailwind öneriliyor)
- [Inference] State yönetimi:
  - [Inference] Global konfig için Zustand veya React Context
- [Inference] HTTP istekleri:
  - [Inference] `fetch` veya `axios` (MVP’de fetch bile yeter)

---

## 3. Sayfa Yapısı & Routing

[Inference] Temel sayfalar:

- [Inference] `/` – Landing / Home
- [Inference] `/builder` – Prompt Builder arayüzü (asıl ürün)
- [Inference] `/admin` – Admin Panel (login gerektirir)
- [Inference] `/admin/login` – Admin giriş sayfası
- [Inference] `/admin/pages` – Sayfa yönetimi (liste + CRUD)
- [Inference] `/admin/templates` – Prompt şablon yönetimi
- [Inference] `/admin/settings` – Sistem ayarları (provider ayarları vs.)

[Inference] Basit React Router config (pseudo):

```tsx
<BrowserRouter>
  <Routes>
    <Route path="/" element={<LandingPage />} />
    <Route path="/builder" element={<BuilderPage />} />

    <Route path="/admin/login" element={<AdminLoginPage />} />
    
    <Route element={<AdminProtectedLayout />}>
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/admin/pages" element={<AdminPages />} />
      <Route path="/admin/templates" element={<AdminTemplates />} />
      <Route path="/admin/settings" element={<AdminSettings />} />
    </Route>
  </Routes>
</BrowserRouter>
