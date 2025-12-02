# FLUX AI PRO - IMPLEMENTATION CHECKLIST
## Unified System - Geliştirme Kontrol Listesi

**Versiyon:** 2.0
**Güncelleme:** 2025

---

## 📋 Genel Bakış

Bu checklist, FLUX AI PRO Unified System'in adım adım implementasyonu için hazırlanmıştır. Her fazın tamamlanma yüzdesi ve önem derecesi belirtilmiştir.

**İşaretleme:**
- ✅ Tamamlandı
- 🚧 Devam ediyor
- ⏳ Bekliyor
- ❌ Bloke olmuş

---

## Phase 1: Foundation & Setup (Week 1-2)

### 1.1 Project Setup
- [x] Git repository oluştur
- [x] Monorepo yapısı kur (frontend + backend)
- [x] Package.json dependencies listele
- [x] ESLint + Prettier config
- [x] TypeScript configuration
- [x] .gitignore dosyası
- [x] README.md temel yapı

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 2 gün

### 1.2 Backend Foundation
- [ ] Express.js server setup
- [ ] TypeScript configuration
- [ ] Folder structure oluştur
- [ ] Basic middleware'ler (error, logger, cors)
- [ ] Environment variables setup
- [ ] Health check endpoint

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 2 gün

### 1.3 Database Setup
- [ ] PostgreSQL kurulumu
- [ ] Prisma ORM integration
- [ ] Initial schema design
- [ ] Migration system setup
- [ ] Seed data scripts
- [ ] Database connection pooling

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 2 gün

### 1.4 Frontend Foundation
- [x] Vite + React setup (Next.js used instead)
- [x] TypeScript configuration
- [x] TailwindCSS integration
- [x] Folder structure oluştur
- [x] Router setup (Next.js App Router)
- [x] Basic layout components

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 2 gün

### 1.5 Redis Setup
- [ ] Redis kurulumu
- [ ] Connection configuration
- [ ] Cache helper utilities
- [ ] Session store setup

**Önem:** ⭐⭐⭐⭐
**Tahmini Süre:** 1 gün

---

## Phase 2: Authentication & User Management (Week 2-3)

### 2.1 Backend Auth
- [ ] User model (Prisma schema)
- [ ] JWT implementation (access + refresh tokens)
- [ ] Password hashing (bcrypt)
- [ ] Register endpoint
- [ ] Login endpoint
- [ ] Logout endpoint
- [ ] Refresh token endpoint
- [ ] Password reset flow
- [ ] Email verification
- [ ] Auth middleware

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 4 gün

### 2.2 Frontend Auth
- [ ] Auth store (Zustand)
- [ ] Login page UI
- [ ] Register page UI
- [ ] Forgot password page
- [ ] Auth context/hooks
- [ ] Protected routes
- [ ] Token refresh logic
- [ ] Logout functionality

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 3 gün

### 2.3 User Profile
- [x] Profile model updates
- [x] Profile endpoints (GET, UPDATE)
- [x] Avatar upload
- [x] Profile page UI
- [x] Settings page

**Önem:** ⭐⭐⭐
**Tahmini Süre:** 2 gün

---

## Phase 3: Core Prompt Builder (Week 3-5)

### 3.1 Prompt Builder Data Models
- [x] PromptConfig type definitions
- [x] SceneConfig interface
- [x] EnvironmentConfig interface
- [x] LightingConfig interface
- [x] CameraConfig interface
- [x] SubjectsConfig interface
- [x] StyleConfig interface
- [x] NegativeConfig interface
- [x] AdvancedConfig interface
- [x] Provider types

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 2 gün

### 3.2 Prompt Builder State Management
- [x] promptConfigStore (Zustand)
- [x] templateStore (Zustand)
- [x] providerStore (Zustand)
- [x] localStorage persistence
- [x] State sync logic

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 2 gün

### 3.3 Prompt Builder UI - Layout
- [x] PromptBuilderLayout component
- [x] Three-column grid layout
- [x] Sidebar (left) - Templates & Presets
- [x] Main content (center) - Panels
- [x] Preview sidebar (right)
- [x] Responsive design (mobile)

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 3 gün

### 3.4 Scene Panels - Implementation
- [x] ScenePanel component
  - [x] Title input
  - [x] Category select
  - [x] Description textarea
- [x] EnvironmentPanel component
  - [x] Weather select
  - [x] Time of day select
  - [x] Atmosphere multi-select
- [x] LightingPanel component
  - [x] Lighting type select
  - [x] Light sources multi-select
  - [x] Temperature select
  - [x] Color temperature slider
- [x] CameraPanel component
  - [x] Camera angle select
  - [x] Lens mm input
  - [x] Aspect ratio select
  - [x] Composition select
- [x] SubjectsPanel component
  - [x] Vehicles list (add/remove)
  - [x] People toggle + options
  - [x] Buildings config
  - [x] Extra objects tags
- [x] StylePanel component
  - [x] Style references multi-select
  - [x] Color palette select
  - [x] Look multi-select
- [x] NegativePanel component
  - [x] Negative prompt textarea
  - [x] Preset negative prompts
- [x] AdvancedPanel component
  - [x] Provider-specific settings
  - [x] Midjourney params
  - [x] FLUX params
  - [x] Kling params

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 6 gün

### 3.5 Common UI Components
- [x] Accordion component
- [x] TagInput component
- [x] NumberSlider component
- [x] SelectWithLabel component
- [x] TextAreaWithLabel component
- [x] MultiSelect component
- [x] ToggleSwitch component
- [x] Button variants

**Önem:** ⭐⭐⭐⭐
**Tahmini Süre:** 3 gün

### 3.6 Prompt Building Logic
- [x] buildPrompt() core function
- [x] Provider formatters:
  - [x] formatForMidjourney()
  - [x] formatForFlux()
  - [x] formatForGemini()
  - [x] formatForKling()
  - [x] formatGeneric()
- [x] Prompt optimization helpers
- [x] Validation logic

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 4 gün

### 3.7 Prompt Preview & Export
- [x] PromptPreview component
- [x] Real-time preview update
- [x] Copy to clipboard
- [x] Provider switcher
- [x] Parameter summary display
- [x] Export options (JSON, TXT)

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 2 gün

---

## Phase 4: Template System (Week 5-6)

### 4.1 Backend Template API
- [ ] Template model (Prisma schema)
- [ ] Create template endpoint
- [ ] List templates endpoint (public + private)
- [ ] Get template by ID
- [ ] Update template
- [ ] Delete template
- [ ] Fork template
- [ ] Search templates
- [ ] Template likes system

**Önem:** ⭐⭐⭐⭐
**Tahmini Süre:** 3 gün

### 4.2 Frontend Template Management
- [x] TemplateList component
- [x] TemplateSaveModal component
- [x] Template card component
- [x] Template gallery view
- [x] Template search/filter
- [x] Load template action
- [x] Save template action
- [x] Delete template action

**Önem:** ⭐⭐⭐⭐
**Tahmini Süre:** 3 gün

### 4.3 Default Presets
- [x] Define default presets (10-15 adet)
  - [x] Dune Desert Hotel
  - [x] Cyberpunk Night Street
  - [x] Stranger Things Istanbul
  - [x] Forest Morning Fog
  - [x] Brutalist Architecture
  - [x] Sci-Fi Space Station
  - [x] Film Noir City
  - [x] Golden Hour Beach
  - [x] Neon Tokyo Night
  - [x] Industrial Warehouse
- [x] Preset loader utility
- [x] Preset gallery UI
- [x] Quick preset buttons

**Önem:** ⭐⭐⭐⭐
**Tahmini Süre:** 2 gün

---

## Phase 5: AI Image Generation (Week 6-8)

### 5.1 FLUX Integration
- [ ] Replicate client setup
- [ ] FLUX Pro adapter
- [ ] FLUX Dev adapter
- [ ] FLUX Schnell adapter
- [ ] Error handling
- [ ] Retry logic

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 2 gün

### 5.2 Job Queue System
- [ ] BullMQ setup
- [ ] Image generation queue
- [ ] Worker implementation
- [ ] Job status tracking
- [ ] Progress updates
- [ ] Error handling
- [ ] Retry mechanism

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 3 gün

### 5.3 Image Generation API
- [ ] Generate image endpoint
- [ ] Job status endpoint
- [ ] Cancel job endpoint
- [ ] Image model (Prisma schema)
- [ ] Credit deduction logic
- [ ] Image storage (S3/Cloudinary)
- [ ] Thumbnail generation

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 4 gün

### 5.4 Frontend Image Generation
- [x] ImageGenerator component (Integrated into PromptPreview)
- [x] Model selector UI (In PromptBuilder)
- [x] GenerationProgress component (Inline loading state)
- [x] Real-time status updates (polling)
- [x] Image preview
- [x] Download functionality
- [ ] Regenerate option

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 3 gün

### 5.5 Image Management
- [ ] Image history API
- [ ] Dashboard/Gallery view
- [ ] Image grid component
- [ ] Favorite/Like system
- [ ] Delete image
- [ ] Image filters
- [ ] Pagination/Infinite scroll

**Önem:** ⭐⭐⭐⭐
**Tahmini Süre:** 3 gün

---

## Phase 6: Image to Prompt (Week 8-9)

### 6.1 Backend Image Analysis
- [ ] OpenAI Vision API integration
- [ ] Image preprocessing
- [ ] Prompt extraction logic
- [ ] Scene analysis (AI-powered)
- [ ] Config generation from analysis
- [ ] Image upload endpoint
- [ ] Temp storage (7 days)

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 3 gün

### 6.2 Frontend Image to Prompt
- [x] ImageUpload component (drag & drop)
- [x] File validation
- [x] Preview uploaded image
- [x] Analysis loading state
- [x] Extracted prompt display
- [x] Edit prompt option
- [x] "Open in Prompt Builder" action
- [x] Copy prompt

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 3 gün

### 6.3 Enhanced Scene Analysis
- [ ] Camera angle detection (CineScale2 inspired)
- [ ] Lighting analysis
- [ ] Composition detection
- [ ] Style/aesthetic identification
- [ ] Color palette extraction
- [ ] Object detection
- [ ] Confidence scores

**Önem:** ⭐⭐⭐⭐
**Tahmini Süre:** 3 gün

---

## Phase 7: Credit & Payment System (Week 9-10)

### 7.1 Credit System Backend
- [ ] Credit balance tracking
- [ ] Transaction model
- [ ] Deduct credits (atomic)
- [ ] Add credits
- [ ] Transaction history
- [ ] Credit packages config
- [ ] Insufficient credits handling

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 2 gün

### 7.2 Stripe Integration
- [ ] Stripe client setup
- [ ] Checkout session creation
- [ ] Webhook handler
- [ ] Payment success flow
- [ ] Payment failure handling
- [ ] Refund logic (optional)

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 3 gün

### 7.3 Frontend Payment
- [ ] Pricing page UI
- [ ] Credit package cards
- [ ] Purchase flow
- [ ] Stripe checkout redirect
- [ ] Payment success page
- [ ] Payment failure page
- [ ] Credit balance display
- [ ] Transaction history page

**Önem:** ⭐⭐⭐⭐
**Tahmini Süre:** 3 gün

---

## Phase 8: External Asset Integration (Week 10-12)

### 8.1 Poly Haven Integration
- [ ] Poly Haven API client
- [ ] HDRI search endpoint
- [ ] Texture search endpoint
- [ ] Asset detail fetch
- [ ] Response caching
- [ ] Rate limiting

**Önem:** ⭐⭐⭐⭐
**Tahmini Süre:** 2 gün

### 8.2 AmbientCG Integration
- [ ] AmbientCG API client
- [ ] HDRI search endpoint
- [ ] Material search endpoint
- [ ] Asset caching
- [ ] Filter mapping

**Önem:** ⭐⭐⭐⭐
**Tahmini Süre:** 2 gün

### 8.3 PromptHero Integration
- [ ] PromptHero API client
- [ ] Prompt search endpoint
- [ ] Autocomplete endpoint
- [ ] Response caching
- [ ] API key management

**Önem:** ⭐⭐⭐
**Tahmini Süre:** 2 gün

### 8.4 Asset Browser UI
- [ ] HDRIBrowser component
- [ ] MaterialBrowser component
- [ ] Asset grid view
- [ ] Asset detail modal
- [ ] Filter/search UI
- [ ] Lazy loading
- [ ] "Use in scene" action

**Önem:** ⭐⭐⭐⭐
**Tahmini Süre:** 4 gün

### 8.5 Asset Cache System
- [ ] AssetCache model (Prisma)
- [ ] Cache middleware
- [ ] TTL management
- [ ] Cache invalidation
- [ ] Background refresh jobs

**Önem:** ⭐⭐⭐
**Tahmini Süre:** 2 gün

---

## Phase 9: Advanced Features (Week 12-14)

### 9.1 Prompt Parser (Reverse Engineering)
- [ ] Parse prompt to config (AI-powered)
- [ ] Provider-specific parsers
- [ ] Confidence scoring
- [ ] Validation
- [ ] Parser API endpoint
- [ ] Frontend integration

**Önem:** ⭐⭐⭐
**Tahmini Süre:** 3 gün

### 9.2 Prompt Optimization
- [ ] AI-powered optimization
- [ ] Goal-based suggestions
- [ ] Provider-specific tips
- [ ] Optimization API endpoint
- [ ] UI for suggestions
- [ ] Apply optimization action

**Önem:** ⭐⭐⭐
**Tahmini Süre:** 3 gün

### 9.3 Asset Suggestions
- [ ] AI-powered asset suggestions
- [ ] Scene-based recommendations
- [ ] HDRI auto-suggest
- [ ] Material auto-suggest
- [ ] Similar prompt suggestions
- [ ] Suggestions API
- [ ] UI integration

**Önem:** ⭐⭐⭐
**Tahmini Süre:** 3 gün

### 9.4 Batch Generation
- [ ] Multiple provider generation
- [ ] Queue management
- [ ] Progress tracking
- [ ] Batch results view
- [ ] Comparison UI

**Önem:** ⭐⭐
**Tahmini Süre:** 3 gün

---

## Phase 10: Video Generation (Week 14-15)

### 10.1 Kling AI Integration
- [ ] Kling API client
- [ ] Text-to-video endpoint
- [ ] Image-to-video endpoint
- [ ] Video generation job queue
- [ ] Video storage
- [ ] Video model (Prisma)

**Önem:** ⭐⭐⭐
**Tahmini Süre:** 4 gün

### 10.2 Video Generation UI
- [x] VideoGenerator component
- [x] Video preview player
- [x] Generation progress
- [x] Video gallery
- [x] Download video

**Önem:** ⭐⭐⭐
**Tahmini Süre:** 3 gün

---

## Phase 11: Community Features (Week 15-16)

### 11.1 Community Templates
- [x] Public template gallery
- [x] Template discovery
- [x] Like/favorite system
- [x] Template comments (optional)
- [x] Report template
- [x] Trending templates

**Önem:** ⭐⭐⭐
**Tahmini Süre:** 3 gün

### 11.2 Community Showcase
- [x] Public image gallery
- [x] Featured images
- [x] Like/share system
- [x] Prompt visibility toggle
- [x] Community page UI

**Önem:** ⭐⭐⭐
**Tahmini Süre:** 3 gün

---

## Phase 12: Admin Panel (Week 16-17)

### 12.1 Admin Backend
- [ ] Admin role & permissions
- [ ] User management endpoints
- [ ] Template moderation
- [ ] Image moderation
- [ ] Analytics endpoints
- [ ] System stats

**Önem:** ⭐⭐⭐
**Tahmini Süre:** 3 gün

### 12.2 Admin UI
- [ ] Admin layout
- [ ] User management page
- [ ] Template moderation
- [ ] Analytics dashboard
- [ ] System health monitor
- [ ] Logs viewer

**Önem:** ⭐⭐⭐
**Tahmini Süre:** 4 gün

---

## Phase 13: Testing & Quality (Week 17-18)

### 13.1 Backend Testing
- [ ] Unit tests (services)
- [ ] Integration tests (API)
- [ ] E2E tests (critical flows)
- [ ] Test coverage >80%
- [ ] Load testing
- [ ] Security testing

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 5 gün

### 13.2 Frontend Testing
- [ ] Component unit tests
- [ ] Integration tests
- [ ] E2E tests (Playwright)
- [ ] Visual regression tests
- [ ] Accessibility testing
- [ ] Performance testing

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 5 gün

### 13.3 Code Quality
- [ ] ESLint rules enforcement
- [ ] Prettier formatting
- [ ] TypeScript strict mode
- [ ] Code review checklist
- [ ] Documentation review
- [ ] Performance optimization

**Önem:** ⭐⭐⭐⭐
**Tahmini Süre:** 2 gün

---

## Phase 14: Documentation & DevOps (Week 18-19)

### 14.1 Documentation
- [ ] API documentation (OpenAPI/Swagger)
- [ ] README files
- [ ] Architecture documentation
- [ ] Deployment guide
- [ ] User guide
- [ ] Developer guide
- [ ] Troubleshooting guide

**Önem:** ⭐⭐⭐⭐
**Tahmini Süre:** 3 gün

### 14.2 DevOps Setup
- [ ] Docker containerization
- [ ] Docker Compose setup
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Production build scripts
- [ ] Monitoring setup (Prometheus/Grafana)
- [ ] Error tracking (Sentry)
- [ ] Log aggregation

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 4 gün

### 14.3 Deployment
- [ ] Choose hosting (AWS/GCP/DigitalOcean)
- [ ] Setup production server
- [ ] Database migration
- [ ] Environment variables config
- [ ] SSL certificates
- [ ] Domain & DNS setup
- [ ] CDN configuration

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 3 gün

---

## Phase 15: Beta & Launch (Week 19-20)

### 15.1 Beta Testing
- [ ] Select beta testers (50-100)
- [ ] Beta signup page
- [ ] Feedback collection system
- [ ] Bug tracking
- [ ] Feature request collection
- [ ] Beta feedback analysis

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 1 hafta

### 15.2 Launch Preparation
- [ ] Marketing website
- [ ] Landing page optimization
- [ ] Product Hunt submission prep
- [ ] Social media accounts
- [ ] Press kit
- [ ] Launch announcement
- [ ] Pricing finalization

**Önem:** ⭐⭐⭐⭐
**Tahmini Süre:** 1 hafta

### 15.3 Public Launch
- [ ] Production deployment
- [ ] Launch on Product Hunt
- [ ] Social media campaign
- [ ] Email announcement
- [ ] Monitor systems
- [ ] Handle feedback
- [ ] Bug fixes

**Önem:** ⭐⭐⭐⭐⭐
**Tahmini Süre:** 1 hafta

---

## Post-Launch Tasks

### Immediate (Week 1-2)
- [ ] Monitor error rates
- [ ] Collect user feedback
- [ ] Fix critical bugs
- [ ] Performance optimization
- [ ] Scale infrastructure as needed
- [ ] User onboarding improvements

### Short-term (Month 1-3)
- [ ] Implement top user requests
- [ ] Add missing features
- [ ] Improve documentation
- [ ] Mobile optimization
- [ ] SEO improvements
- [ ] Marketing campaigns

### Long-term (Month 3+)
- [ ] Mobile apps (iOS/Android)
- [ ] API marketplace
- [ ] Advanced analytics
- [ ] Team features
- [ ] White-label options
- [ ] Enterprise features

---

## 📊 Progress Tracking

### Overall Progress by Phase

| Phase | Status | Progress | Priority |
|-------|--------|----------|----------|
| 1. Foundation | ✅ | 100% | ⭐⭐⭐⭐⭐ |
| 2. Authentication | ✅ | 100% | ⭐⭐⭐⭐⭐ |
| 3. Prompt Builder | ✅ | 100% | ⭐⭐⭐⭐⭐ |
| 4. Templates | 🚧 | 60% | ⭐⭐⭐⭐ |
| 5. Image Generation | ✅ | 90% | ⭐⭐⭐⭐⭐ |
| 6. Image to Prompt | 🚧 | 50% | ⭐⭐⭐⭐⭐ |
| 7. Credit & Payment | ⏳ | 0% | ⭐⭐⭐⭐⭐ |
| 8. Asset Integration | ⏳ | 0% | ⭐⭐⭐⭐ |
| 9. Advanced Features | ⏳ | 0% | ⭐⭐⭐ |
| 10. Video Generation | 🚧 | 50% | ⭐⭐⭐ |
| 11. Community | 🚧 | 50% | ⭐⭐⭐ |
| 12. Admin Panel | ⏳ | 0% | ⭐⭐⭐ |
| 13. Testing | ⏳ | 0% | ⭐⭐⭐⭐⭐ |
| 14. DevOps | ⏳ | 0% | ⭐⭐⭐⭐⭐ |
| 15. Launch | ⏳ | 0% | ⭐⭐⭐⭐⭐ |

### MVP Completion Criteria

**Must Have (MVP):**
- ✅ Authentication system
- ✅ Advanced Prompt Builder (all panels)
- ✅ Template system (save/load)
- ✅ FLUX image generation
- ✅ Image to Prompt
- ✅ Credit system
- ✅ Payment integration
- ✅ Basic dashboard

**Should Have (Post-MVP):**
- Asset browser (HDRI, Materials)
- Community templates
- Video generation
- Prompt optimization
- Advanced analytics

**Nice to Have (Future):**
- Mobile apps
- API access
- Collaborative features
- White-label options

---

## 🎯 Critical Path

**MVP'ye ulaşmak için kritik path:**

1. Foundation (Week 1-2) ⭐⭐⭐⭐⭐
2. Authentication (Week 2-3) ⭐⭐⭐⭐⭐
3. Prompt Builder Core (Week 3-5) ⭐⭐⭐⭐⭐
4. Image Generation (Week 6-8) ⭐⭐⭐⭐⭐
5. Credit & Payment (Week 9-10) ⭐⭐⭐⭐⭐
6. Testing (Week 17-18) ⭐⭐⭐⭐⭐
7. Launch (Week 19-20) ⭐⭐⭐⭐⭐

**Tahmini MVP Süresi:** 12-14 hafta (3-3.5 ay)

---

## 📝 Notes & Tips

### Development Tips
- Her phase için ayrı branch aç
- Daily standups yap (solo dev'de bile)
- Her gün progress güncelle
- Haftalık review yap
- Documentation'ı kod yazarken yap (sonraya bırakma)

### Priority Guidelines
- ⭐⭐⭐⭐⭐ Kritik - MVP için zorunlu
- ⭐⭐⭐⭐ Yüksek - MVP'ye çok yakın, erken yapılmalı
- ⭐⭐⭐ Orta - Post-MVP, önemli ama ertelenebilir
- ⭐⭐ Düşük - Nice to have
- ⭐ Çok düşük - Future consideration

### Risk Management
- External API downtime → Cache responses, fallback strategies
- Scope creep → Stick to MVP, feature freeze period
- Technical debt → Allocate 20% time for refactoring
- Team burnout → Realistic timelines, breaks

---

**Bu checklist'i her gün güncelleyin ve takım ile paylaşın!** 🚀
