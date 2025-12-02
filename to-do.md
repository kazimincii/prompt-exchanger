Full System To-Do List – Prompt Builder Platform
0. Proje İskeleti & Ortam

[Inference] [ ] Git repo aç (prompt-builder-suite gibi, monorepo da olabilir)

[Inference] [ ] Node.js sürümünü sabitle (örn. 20.x) – nvm ile .nvmrc

[Inference] [ ] Paket yöneticisi seç (npm / pnpm / yarn) ve standartlaştır

[Inference] [ ] Workspace yapısı kur:

[Inference] [ ] /frontend – React + Vite + TS

[Inference] [ ] /backend – Node + Express (veya Nest) + TS

[Inference] [ ] /infra – Docker, compose, env örnekleri

[Inference] [ ] /docs – MVP, Roadmap, Architecture, JSON Schema vs.

[Inference] [ ] Ortak .editorconfig, .eslintrc, .prettierrc dosyalarını ekle

[Inference] [ ] GitHub / GitLab için temel CI pipeline (lint + test)

1. Database & Backend Altyapısı (MySQL + API)
1.1. MySQL & phpMyAdmin Kurulumu

[Inference] [ ] Docker Compose dosyası oluştur:

[Inference] [ ] mysql servisi (root pw, db adı: prompt_builder)

[Inference] [ ] phpmyadmin servisi (PMA_HOST=mysql)

[Inference] [ ] MySQL için .env değişkenlerini tanımla (host, user, pw, db)

[Inference] [ ] phpMyAdmin’e bağlanıp ilk test bağlantısını yap

1.2. ORM ve DB Şeması

[Inference] [ ] ORM seç (Prisma önerilebilir) ve backend’e ekle

[Inference] [ ] Veritabanı modellerini tanımla:

[Inference] [ ] users (admin)

[Inference] [ ] pages (site sayfaları)

[Inference] [ ] prompt_templates (builder template’leri)

[Inference] [ ] settings (genel ayarlar)

[Inference] [ ] (Opsiyonel) audit_logs

[Inference] [ ] Migration’ları çalıştır (prisma migrate vs.)

[Inference] [ ] phpMyAdmin üzerinden tabloların oluştuğunu kontrol et

1.3. Backend API Skeleton

[Inference] [ ] backend dizininde ts/express projesi başlat

[Inference] [ ] Klasör yapısı:

[Inference] [ ] /src/routes

[Inference] [ ] /src/controllers

[Inference] [ ] /src/services

[Inference] [ ] /src/middleware

[Inference] [ ] /src/config (env, db config)

[Inference] [ ] Express server + health check endpoint (GET /health)

[Inference] [ ] DB bağlantısını test eden küçük endpoint (GET /db-test)

1.4. Auth (Admin)

[Inference] [ ] POST /api/auth/login endpoint’i:

[Inference] [ ] Email + password al

[Inference] [ ] users tablosundan user bul

[Inference] [ ] Bcrypt ile password_hash doğrula

[Inference] [ ] Başarılıysa HttpOnly cookie veya session oluştur

[Inference] [ ] GET /api/auth/me endpoint’i:

[Inference] [ ] Cookie’den user’ı bul

[Inference] [ ] Kullanıcı bilgilerini (id, email, role) döndür

[Inference] [ ] authMiddleware yaz:

[Inference] [ ] Protected route’larda admin kontrolü yapsın

1.5. Admin API’leri

[Inference] [ ] pages için CRUD:

[Inference] [ ] GET /api/pages

[Inference] [ ] GET /api/pages/:id

[Inference] [ ] GET /api/pages/slug/:slug (public taraf için)

[Inference] [ ] POST /api/pages

[Inference] [ ] PUT /api/pages/:id

[Inference] [ ] DELETE /api/pages/:id

[Inference] [ ] prompt_templates için CRUD:

[Inference] [ ] GET /api/templates

[Inference] [ ] GET /api/templates/:id

[Inference] [ ] POST /api/templates

[Inference] [ ] PUT /api/templates/:id

[Inference] [ ] DELETE /api/templates/:id

[Inference] [ ] settings:

[Inference] [ ] GET /api/settings

[Inference] [ ] PUT /api/settings

2. Frontend – Public Site & Prompt Builder UI (React)
2.1. React Projesi Kurulumu

[Inference] [ ] Vite + React + TypeScript projesi başlat (frontend)

[Inference] [ ] TailwindCSS veya tercih ettiğin stil sistemini entegre et

[Inference] [ ] React Router kur

2.2. Routing & Sayfalar

[Inference] [ ] LandingPage (/)

[Inference] [ ] BuilderPage (/builder)

[Inference] [ ] AdminLoginPage (/admin/login)

[Inference] [ ] AdminDashboard (/admin)

[Inference] [ ] AdminPages (/admin/pages)

[Inference] [ ] AdminTemplates (/admin/templates)

[Inference] [ ] AdminSettings (/admin/settings)

2.3. Layout & Ortak Bileşenler

[Inference] [ ] AppLayout – public taraf genel layout

[Inference] [ ] AdminLayout – admin panel layout (sidebar + topbar)

[Inference] [ ] Ortak bileşenler:

[Inference] [ ] Button

[Inference] [ ] Input

[Inference] [ ] Select

[Inference] [ ] Textarea

[Inference] [ ] Modal

[Inference] [ ] Table

[Inference] [ ] TagInput

[Inference] [ ] Toast (bildirim sistemi)

3. Prompt Builder – Sahne Panelleri & Store
3.1. Global State / Store

[Inference] [ ] PromptConfig TypeScript interface’lerini yaz (types/PromptConfig.ts)

[Inference] [ ] provider tipi ("midjourney" | "gemini" | "nano_banana" | "kling" | "generic")

[Inference] [ ] Zustand veya Context ile promptConfigStore:

[Inference] [ ] config (scene, environment, lighting, camera, subjects, style, negative, advanced)

[Inference] [ ] setConfig, updateConfig, resetConfig

[Inference] [ ] providerStore (selectedProvider, setProvider)

3.2. Builder Panelleri

[Inference] [ ] ScenePanel

[Inference] [ ] EnvironmentPanel

[Inference] [ ] LightingPanel

[Inference] [ ] CameraPanel

[Inference] [ ] SubjectsPanel

[Inference] [ ] StylePanel

[Inference] [ ] NegativePanel

[Inference] [ ] AdvancedPanel (Midjourney & diğer provider parametreleri)

[Inference] [ ] PromptPreview (sağ panel, copy butonu ile)

3.3. Prompt Engine

[Inference] [ ] lib/promptBuilder.ts oluştur:

[Inference] [ ] buildPrompt(config, provider)

[Inference] [ ] formatForMidjourney(config)

[Inference] [ ] formatForGeneric(config)

[Inference] [ ] formatForKling(config) (şimdilik text açıklama)

[Inference] [ ] Frontend’de config değiştikçe preview’ı otomatik güncelle

3.4. Template Yönetimi (Frontend)

[Inference] [ ] templatesStore (Zustand):

[Inference] [ ] templates[]

[Inference] [ ] addTemplate, removeTemplate, updateTemplate

[Inference] [ ] LocalStorage entegrasyonu:

[Inference] [ ] Template’leri local’de sakla

[Inference] [ ] App açılışında local’den oku

[Inference] [ ] API ile sync (isteğe bağlı):

[Inference] [ ] GET /api/templates → store’a yükle

[Inference] [ ] POST/PUT/DELETE ile backend’e yaz

4. Admin Panel – Site & Template Kontrolü
4.1. Admin Login

[Inference] [ ] AdminLoginPage:

[Inference] [ ] Form (email, password)

[Inference] [ ] POST /api/auth/login çağrısı

[Inference] [ ] Başarılıysa /admin redirect

[Inference] [ ] AdminProtectedLayout:

[Inference] [ ] İlk açılışta GET /api/auth/me çağrısı

[Inference] [ ] Auth yoksa /admin/login’e yönlendir

4.2. Admin Dashboard

[Inference] [ ] Küçük kartlar:

[Inference] [ ] Toplam sayfa sayısı

[Inference] [ ] Toplam template sayısı

[Inference] [ ] Son güncellenen 5 sayfa

[Inference] [ ] Son güncellenen 5 template

[Inference] [ ] Hızlı linkler (Manage Pages, Manage Templates, Settings)

4.3. Pages Yönetimi

[Inference] [ ] AdminPages:

[Inference] [ ] GET /api/pages ile liste

[Inference] [ ] Tablo + filtre (published, search)

[Inference] [ ] “New Page” butonu

[Inference] [ ] AdminPageForm (/admin/pages/:id):

[Inference] [ ] Title

[Inference] [ ] Slug

[Inference] [ ] Published checkbox

[Inference] [ ] content_json için JSON textarea (MVP)

[Inference] [ ] Save → POST/PUT /api/pages

[Inference] [ ] Delete → DELETE /api/pages/:id

[Inference] [ ] Public link: /{slug}

4.4. Templates Yönetimi

[Inference] [ ] AdminTemplates:

[Inference] [ ] GET /api/templates ile liste

[Inference] [ ] Tablo (name, provider, updatedAt)

[Inference] [ ] “New Template”

[Inference] [ ] AdminTemplateForm:

[Inference] [ ] Name

[Inference] [ ] Description

[Inference] [ ] Provider

[Inference] [ ] config_json için JSON textarea (PromptConfig)

[Inference] [ ] Save / Delete

4.5. Settings Sayfası

[Inference] [ ] AdminSettings:

[Inference] [ ] Midjourney default stylize / weird / aspect ratio

[Inference] [ ] UI language

[Inference] [ ] API key alanları (Gemini, PromptHero vb. – maskelenmiş)

[Inference] [ ] Save → PUT /api/settings

5. Sinematografi & Materyal Kaynak Entegrasyonu
5.1. Dahili “Bilgi Kütüphanesi” JSON’ları

[Inference] [ ] data/cameraAngles.json:

[Inference] [ ] eye-level, low-angle, high-angle, bird-view, dutch angle açıklamaları

[Inference] [ ] data/shotSizes.json:

[Inference] [ ] extreme wide, wide, medium, close-up vs. açıklamaları

[Inference] [ ] data/lightingSetups.json:

[Inference] [ ] three-point lighting, chiaroscuro, backlit, silhouette vb.

[Inference] [ ] data/materialCategories.json:

[Inference] [ ] stone, metal, fabric, glass, concrete vb. PBR kategorileri

[Inference] [ ] Builder UI’de:

[Inference] [ ] Bu JSON’lardaki bilgilerden dropdown / tooltips üret

5.2. Poly Haven / ambientCG Entegrasyonu

[Inference] [ ] Backend’de polyhavenClient.ts:

[Inference] [ ] API’den HDRI listesi çek

[Inference] [ ] Kategori, etiket, çözünürlük bilgilerini parse et

[Inference] [ ] Backend’de ambientCgClient.ts:

[Inference] [ ] PBR materyal listesi çek (kategorilere göre)

[Inference] [ ] Frontend’de:

[Inference] [ ] “Sky / HDRI seç” modalı:

[Inference] [ ] API’den gelen listeden filtrele (gün, gece, hava durumu)

[Inference] [ ] “Surface Material seç” modalı:

[Inference] [ ] Kategori + isim + resolution göster

(İlk etapta gerçek indirme yerine sadece “referans adı + link” göstermen bile yeterli olabilir.)

5.3. PromptHero / Prompt Veri Kaynakları

[Inference] [ ] promptsClient.ts:

[Inference] [ ] PromptHero API key’i için config

[Inference] [ ] “benzer prompt önerisi” için fonksiyon (örn. getRelatedPrompts(text))

[Inference] [ ] Builder’da:

[Inference] [ ] “Suggest prompt” butonu:

[Inference] [ ] Mevcut scene description → PromptHero’dan öneri çek

[Inference] [ ] Kullanıcıya 3–5 öneri listele, seçileni merge et / replace et

6. Validasyon, JSON Schema & Export/Import

[Inference] [ ] schemas/promptConfig.schema.json oluştur:

[Inference] [ ] Tüm alanların tiplerini, required’larını tanımla

[Inference] [ ] Backend’de:

[Inference] [ ] Template kaydederken JSON Schema ile validate et

[Inference] [ ] Frontend’de:

[Inference] [ ] Admin Template JSON textarea’sı kaydedilmeden önce schema validate

[Inference] [ ] Builder için:

[Inference] [ ] “Export Config” – JSON olarak indirt

[Inference] [ ] “Import Config” – JSON upload + schema validate

7. Test, Quality & Dokümantasyon

[Inference] [ ] Backend için:

[Inference] [ ] Temel unit test (auth, pages, templates)

[Inference] [ ] API için minimal integration test

[Inference] [ ] Frontend için:

[Inference] [ ] Prompt builder panelleri için basic render testleri

[Inference] [ ] docs/ klasörüne:

[Inference] [ ] MVP.md (zaten yazdığımız)

[Inference] [ ] ROADMAP.md (zaten yazdığımız)

[Inference] [ ] ARCHITECTURE.md (zaten yazdığımız)

[Inference] [ ] Kısa “Developer Onboarding” dokümanı

8. Yerel Geliştirme & Dağıtım

[Inference] [ ] Tek komutla tüm stack’i kaldır:

[Inference] [ ] docker-compose up → MySQL + phpMyAdmin + backend

[Inference] [ ] npm run dev (frontend)

[Inference] [ ] Prod için:

[Inference] [ ] Backend build & start script

[Inference] [ ] Frontend production build (npm run build)

[Inference] [ ] Nginx veya benzeri sunucuyla frontend + backend reverse proxy