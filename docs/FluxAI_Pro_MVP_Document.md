# FLUX AI PRO - MVP DOKÜMANTASYONU

## 📋 İçindekiler
1. [Proje Genel Bakış](#proje-genel-bakış)
2. [Özelliklerin Detaylı Analizi](#özelliklerin-detaylı-analizi)
3. [UI/UX Tasarım Analizi](#uiux-tasarım-analizi)
4. [Teknik Mimari](#teknik-mimari)
5. [Frontend Gereksinimleri](#frontend-gereksinimleri)
6. [Backend Gereksinimleri](#backend-gereksinimleri)
7. [Veritabanı Tasarımı](#veritabanı-tasarımı)
8. [API Endpoints](#api-endpoints)
9. [Üçüncü Parti Entegrasyonlar](#üçüncü-parti-entegrasyonlar)
10. [Güvenlik ve Authentication](#güvenlik-ve-authentication)
11. [Geliştirme Roadmap](#geliştirme-roadmap)
12. [Maliyet Analizi](#maliyet-analizi)

---

## 1. Proje Genel Bakış

### 1.1 Platform Tanımı
**Flux AI Pro**, yapay zeka destekli görsel içerik üretim platformudur. Kullanıcılar text-to-image, image-to-video, image-to-prompt ve gelişmiş düzenleme araçlarıyla profesyonel kalitede görseller ve videolar oluşturabilir.

### 1.2 Hedef Kitle
- 🎨 Dijital sanatçılar ve illüstratörler
- 📱 Sosyal medya içerik üreticileri
- 🎬 Video prodüksiyon ekipleri
- 🏢 Pazarlama ve reklam ajansları
- 🎮 Oyun geliştiriciler
- 📚 Eğitim içeriği oluşturucular
- 🏗️ Mimari görselleştirme uzmanları

### 1.3 Ana Değer Önerisi
- ⚡ 6x daha hızlı görsel üretimi
- 🎯 Yüksek prompt takibi doğruluğu
- 🎭 Karakter tutarlılığı teknolojisi
- 🔧 Profesyonel düzenleme araçları
- 💰 Kredi bazlı esnek fiyatlandırma
- 🌐 Çok dilli destek (Türkçe dahil)

### 1.4 İş Modeli
**Freemium + Credit System**
- Ücretsiz deneme kredileri
- Kredi paketleri satışı
- Abonelik planları (Starter, Premium)
- API erişimi (gelecek)

---

## 2. Özelliklerin Detaylı Analizi

### 2.1 Core Features (MVP İçin Zorunlu)

#### 2.1.1 Image to Prompt Generator ⭐
**Mevcut Durum:** Aktif ve çalışır durumda
**Öncelik:** YÜKSEK (Ana feature)

**Özellikler:**
- Görsel yükleme (drag & drop, paste, file select)
- Maksimum dosya boyutu: 5MB
- Desteklenen formatlar: JPG, PNG, GIF, WEBP
- AI analizi ile otomatik prompt oluşturma
- Düzenlenebilir prompt çıktısı
- Doğrudan görsel üretici entegrasyonu
- 7 gün geçici saklama

**Teknik Gereksinimler:**
```
- Vision AI modeli (örn: CLIP, LLaVA, GPT-4 Vision)
- Image processing pipeline
- Prompt optimization engine
- File upload ve storage sistemi
```

**User Flow:**
```
1. Kullanıcı görseli yükler
2. "Tanımla" butonuna tıklar
3. AI görseli analiz eder
4. Detaylı prompt oluşturulur
5. Kullanıcı prompt'u düzenleyebilir
6. Prompt'u kopyalayabilir veya doğrudan generate edebilir
```

#### 2.1.2 AI Image Generator
**Model Seçenekleri:**

**a) FLUX.1 Pro (20 kredi)**
- En gelişmiş model
- Profesyonel kalite
- Maksimum prompt takibi
- 5-6 saniye üretim süresi
- 4MP'ye kadar çözünürlük

**b) FLUX.1 Dev (10 kredi)**
- Dengeli performans
- Non-commercial kullanım
- Pro'dan türetilmiş
- Orta seviye kalite

**c) FLUX.1 Schnell (1 kredi)**
- En hızlı model
- Local development
- Temel kullanım
- Apache 2.0 lisanslı

**d) FLUX 1.1 Pro Ultra**
- Geliştirilmiş versiyon
- Maksimum kalite
- Premium pricing

**Desteklenen Aspect Ratio'lar:**
```
- Square: 512x512, 1024x1024
- Portrait 4:3: 768x1024
- Portrait 16:9: 576x1024
- Landscape 4:3: 1024x768
- Landscape 16:9: 1024x576
```

**Gelişmiş Parametreler:**
- Safety Tolerance (1-6, default: 2)
- Inference Steps (quality control)
- Seed (reproducibility)
- Guidance Scale
- Negative Prompt

#### 2.1.3 Flux Kontext (Unified Editor)
**Öncelik:** YÜKSEK

**Özellikler:**
- Dual-mode: Image-to-Image + Text-to-Image
- Character consistency
- Local editing (targeted modifications)
- Text replacement in images
- Style transfer
- Multi-image processing (5 görsel)
- Lightning fast (5-6 saniye Pro, 9-10 saniye Max)

**Use Cases:**
- Marketing campaign tutarlılığı
- Karakter tasarımı
- Brand mascot oluşturma
- Visual novel production
- Product visualization

#### 2.1.4 Video Generation Tools
**a) Text-to-Video**
- Text prompt'tan video oluşturma
- Cinematic output
- AI-powered animation

**b) Image-to-Video**
- Statik görsellerden animasyon
- Smooth transitions
- Narrative creation

**c) Consistent Character Video**
- Karakter tutarlılığı
- Story telling
- Universal subject support (people, pets, products)

#### 2.1.5 FLUX.1 Tools Suite

**a) Fill (Inpainting)**
- Image repair
- Content extension
- Object removal/addition

**b) Depth**
- 3D-aware modifications
- Depth map generation
- Spatial understanding

**c) Canny**
- Edge-preserving transformations
- Sketch-to-image
- Structure preservation

**d) Redux**
- Image variations
- Style remixing
- Creative transformations

#### 2.1.6 Image Enhancement Tools

**a) Upscaler**
- 2x - 10x upscaling
- Advanced AI models
- Quality preservation

**b) Background Removal**
- Automatic subject detection
- Clean edge extraction
- Transparent output

**c) Face Swap**
- AI-powered face replacement
- Natural results
- Batch processing support

#### 2.1.7 Credit System
**Pricing Structure:**
```
FLUX.1 Schnell: 1 credit/image
FLUX.1 Dev: 10 credits/image
FLUX.1 Pro: 20 credits/image
Flux Krea AI: 10 credits/image
Video Generation: TBD
Upscaling: TBD
```

**Credit Packages:**
```
Starter: 100 credits
Standard: 500 credits
Professional: 2000 credits
Enterprise: Custom
```

#### 2.1.8 User Dashboard
**Özellikler:**
- Image history (generated images)
- Credit balance tracking
- Private mode toggle
- Favorites/Collections
- Download management
- Usage statistics

#### 2.1.9 Community Showcase
**Özellikler:**
- Public gallery
- User-generated content
- Filtering ve arama
- Like/Share functionality
- Prompt görüntüleme
- Inspiration feed

### 2.2 Secondary Features (Post-MVP)

#### 2.2.1 Prompt Optimizer
- AI-powered prompt enhancement
- Suggestion system
- Best practices integration

#### 2.2.2 Batch Generation
- Multiple image generation
- Queue management
- Bulk processing

#### 2.2.3 API Access
- RESTful API
- Rate limiting
- API key management
- Documentation

#### 2.2.4 Mobile App
- iOS application
- Android application
- Cross-platform sync

#### 2.2.5 Collaboration Features
- Team workspaces
- Shared projects
- Comment system
- Version control

---

## 3. UI/UX Tasarım Analizi

### 3.1 Design System

#### 3.1.1 Renk Paleti
```css
/* Primary Colors */
--primary-blue: #0066FF;
--primary-dark: #1a1a2e;
--primary-light: #ffffff;

/* Secondary Colors */
--accent-purple: #8b5cf6;
--accent-pink: #ec4899;
--success-green: #10b981;
--warning-yellow: #f59e0b;
--error-red: #ef4444;

/* Neutral Colors */
--gray-50: #f9fafb;
--gray-100: #f3f4f6;
--gray-200: #e5e7eb;
--gray-700: #374151;
--gray-900: #111827;

/* Background */
--bg-primary: #ffffff;
--bg-secondary: #f8fafc;
--bg-dark: #0f172a;
```

#### 3.1.2 Typography
```css
/* Font Family */
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

/* Font Sizes */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;     /* 16px */
--text-lg: 1.125rem;   /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */
--text-4xl: 2.25rem;   /* 36px */

/* Font Weights */
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

#### 3.1.3 Spacing System
```css
--space-1: 0.25rem;  /* 4px */
--space-2: 0.5rem;   /* 8px */
--space-3: 0.75rem;  /* 12px */
--space-4: 1rem;     /* 16px */
--space-6: 1.5rem;   /* 24px */
--space-8: 2rem;     /* 32px */
--space-12: 3rem;    /* 48px */
--space-16: 4rem;    /* 64px */
```

#### 3.1.4 Border Radius
```css
--radius-sm: 0.25rem;   /* 4px */
--radius-md: 0.5rem;    /* 8px */
--radius-lg: 0.75rem;   /* 12px */
--radius-xl: 1rem;      /* 16px */
--radius-2xl: 1.5rem;   /* 24px */
--radius-full: 9999px;
```

### 3.2 Component Library

#### 3.2.1 Buttons
```jsx
// Primary Button
<Button variant="primary" size="lg">
  Generate Image
</Button>

// Secondary Button
<Button variant="secondary" size="md">
  Cancel
</Button>

// Ghost Button
<Button variant="ghost" size="sm">
  Learn More
</Button>

// Icon Button
<IconButton icon={<UploadIcon />} />
```

#### 3.2.2 Input Components
```jsx
// Text Input
<Input 
  type="text" 
  placeholder="Enter your prompt..." 
  maxLength={500}
/>

// Textarea
<Textarea 
  rows={4} 
  placeholder="Describe your image..."
/>

// File Upload
<FileUpload 
  accept="image/*"
  maxSize={5 * 1024 * 1024} // 5MB
  onUpload={handleUpload}
/>

// Select/Dropdown
<Select 
  options={modelOptions}
  value={selectedModel}
  onChange={setSelectedModel}
/>

// Slider
<Slider 
  min={1} 
  max={6} 
  value={safetyTolerance}
  onChange={setSafetyTolerance}
/>
```

#### 3.2.3 Cards
```jsx
// Image Card (Gallery)
<ImageCard
  image={imageUrl}
  prompt={promptText}
  likes={120}
  onLike={handleLike}
  onDownload={handleDownload}
/>

// Feature Card
<FeatureCard
  icon={<SparklesIcon />}
  title="Image to Prompt"
  description="Convert images to AI prompts"
/>

// Pricing Card
<PricingCard
  plan="Professional"
  price={49}
  credits={2000}
  features={features}
/>
```

#### 3.2.4 Navigation
```jsx
// Header Navigation
<Header>
  <Logo />
  <NavMenu items={menuItems} />
  <UserMenu />
</Header>

// Sidebar Navigation
<Sidebar>
  <NavItem icon={<HomeIcon />} label="Home" />
  <NavItem icon={<ImageIcon />} label="Generate" />
  <NavItem icon={<HistoryIcon />} label="History" />
</Sidebar>

// Breadcrumbs
<Breadcrumbs>
  <BreadcrumbItem href="/home">Home</BreadcrumbItem>
  <BreadcrumbItem href="/tools">Tools</BreadcrumbItem>
  <BreadcrumbItem active>Image to Prompt</BreadcrumbItem>
</Breadcrumbs>
```

#### 3.2.5 Modal/Dialog
```jsx
// Confirmation Modal
<Modal
  isOpen={isOpen}
  onClose={handleClose}
  title="Generate Image?"
>
  <ModalBody>
    This will use 20 credits.
  </ModalBody>
  <ModalFooter>
    <Button onClick={handleConfirm}>Confirm</Button>
    <Button variant="ghost" onClick={handleClose}>Cancel</Button>
  </ModalFooter>
</Modal>
```

#### 3.2.6 Toast Notifications
```jsx
// Success Toast
toast.success('Image generated successfully!');

// Error Toast
toast.error('Failed to generate image. Please try again.');

// Info Toast
toast.info('Processing your request...');

// Warning Toast
toast.warning('Low credit balance!');
```

#### 3.2.7 Loading States
```jsx
// Spinner
<Spinner size="lg" />

// Skeleton Loader
<SkeletonLoader width="100%" height="300px" />

// Progress Bar
<ProgressBar value={75} max={100} />

// Pulse Animation
<PulseLoader />
```

### 3.3 Page Layouts

#### 3.3.1 Home Page
```
+-----------------------------------+
|           HEADER                  |
+-----------------------------------+
|                                   |
|     HERO SECTION                  |
|     - Main CTA                    |
|     - Value Proposition           |
|                                   |
+-----------------------------------+
|                                   |
|     FEATURED TOOLS GRID           |
|     [Tool] [Tool] [Tool]          |
|     [Tool] [Tool] [Tool]          |
|                                   |
+-----------------------------------+
|                                   |
|     COMMUNITY SHOWCASE            |
|     (Latest Generations)          |
|                                   |
+-----------------------------------+
|                                   |
|     PRICING SECTION               |
|                                   |
+-----------------------------------+
|           FOOTER                  |
+-----------------------------------+
```

#### 3.3.2 Image to Prompt Page
```
+-----------------------------------+
|           HEADER                  |
+-----------------------------------+
|  Sidebar  |    Main Content       |
|           |                       |
|  [Tools]  |  +------------------+ |
|           |  |                  | |
|  - Home   |  |   Upload Zone    | |
|  - Gen    |  |   (Drag & Drop)  | |
|  - I2P    |  |                  | |
|  - Tools  |  +------------------+ |
|  - Hist   |                       |
|           |  [Describe Button]    |
|           |                       |
|           |  +------------------+ |
|           |  | Generated Prompt | |
|           |  | (Editable)       | |
|           |  +------------------+ |
|           |                       |
|           |  [Copy] [Generate]    |
|           |                       |
+-----------------------------------+
|     HOW TO USE SECTION            |
+-----------------------------------+
|     FAQ SECTION                   |
+-----------------------------------+
|           FOOTER                  |
+-----------------------------------+
```

#### 3.3.3 Image Generator Page
```
+-----------------------------------+
|           HEADER                  |
+-----------------------------------+
|  Settings Panel | Preview Area    |
|                 |                 |
|  Model Select   |  +------------+ |
|  [FLUX.1 Pro]   |  |            | |
|                 |  |   Preview  | |
|  Prompt Input   |  |            | |
|  [________...]  |  +------------+ |
|                 |                 |
|  Aspect Ratio   |  [Regenerate]  |
|  [1:1] [16:9]   |  [Download]    |
|                 |  [Share]       |
|  Advanced       |                 |
|  - Safety       |  Credit: 20    |
|  - Seed         |  Balance: 150  |
|  - Steps        |                 |
|                 |                 |
|  [Generate]     |                 |
+-----------------------------------+
```

#### 3.3.4 Dashboard/History Page
```
+-----------------------------------+
|           HEADER                  |
+-----------------------------------+
|                                   |
|  Stats Overview                   |
|  [Credits] [Generated] [Saved]    |
|                                   |
+-----------------------------------+
|  Filters                          |
|  [All] [Images] [Videos] [Favs]   |
+-----------------------------------+
|                                   |
|  MASONRY GRID GALLERY             |
|  +----+  +----+  +----+  +----+   |
|  |img |  |img |  |img |  |img |   |
|  +----+  +----+  +----+  +----+   |
|  +----+  +----+  +----+  +----+   |
|  |img |  |img |  |img |  |img |   |
|  +----+  +----+  +----+  +----+   |
|                                   |
|  [Load More]                      |
+-----------------------------------+
```

### 3.4 Responsive Breakpoints
```css
/* Mobile First Approach */
--breakpoint-sm: 640px;   /* Mobile */
--breakpoint-md: 768px;   /* Tablet */
--breakpoint-lg: 1024px;  /* Desktop */
--breakpoint-xl: 1280px;  /* Large Desktop */
--breakpoint-2xl: 1536px; /* Extra Large */
```

### 3.5 Animation Guidelines
```css
/* Transition Speeds */
--transition-fast: 150ms;
--transition-base: 200ms;
--transition-slow: 300ms;

/* Easing Functions */
--ease-in: cubic-bezier(0.4, 0, 1, 1);
--ease-out: cubic-bezier(0, 0, 0.2, 1);
--ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);

/* Common Animations */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}
```

### 3.6 Accessibility (a11y)
```
✅ WCAG 2.1 Level AA Compliance
✅ Keyboard navigation support
✅ Screen reader friendly
✅ Focus indicators
✅ Alt text for images
✅ ARIA labels
✅ Color contrast ratios
✅ Skip to content links
```

---

## 4. Teknik Mimari

### 4.1 High-Level Architecture
```
┌─────────────────────────────────────────────────────┐
│                   CLIENT LAYER                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐ │
│  │   Web App   │  │  Mobile App │  │   API CLI   │ │
│  │  (React)    │  │(React Native│  │   (Future)  │ │
│  └─────────────┘  └─────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│                    CDN LAYER                         │
│              (Cloudflare / AWS CloudFront)           │
│          - Static Assets                             │
│          - Image Caching                             │
│          - DDoS Protection                           │
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│                 LOAD BALANCER                        │
│              (Nginx / AWS ALB)                       │
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│                 API GATEWAY                          │
│         - Rate Limiting                              │
│         - Authentication                             │
│         - Request Routing                            │
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│              BACKEND SERVICES                        │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │   Auth       │  │   Image      │  │   Video   │ │
│  │   Service    │  │   Service    │  │  Service  │ │
│  └──────────────┘  └──────────────┘  └───────────┘ │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │   Payment    │  │   User       │  │   Admin   │ │
│  │   Service    │  │   Service    │  │  Service  │ │
│  └──────────────┘  └──────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│              MESSAGE QUEUE                           │
│              (RabbitMQ / AWS SQS)                    │
│         - Async Processing                           │
│         - Job Scheduling                             │
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│              WORKER NODES                            │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │   Image      │  │   Video      │  │   AI      │ │
│  │   Worker     │  │   Worker     │  │  Worker   │ │
│  └──────────────┘  └──────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│                AI MODEL LAYER                        │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │  FLUX.1 Pro  │  │  Vision AI   │  │   Video   │ │
│  │              │  │   (CLIP)     │  │   Models  │ │
│  └──────────────┘  └──────────────┘  └───────────┘ │
│  (Replicate / RunPod / HuggingFace)                 │
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│              DATABASE LAYER                          │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │  PostgreSQL  │  │    Redis     │  │  MongoDB  │ │
│  │  (Primary)   │  │   (Cache)    │  │  (Logs)   │ │
│  └──────────────┘  └──────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│              STORAGE LAYER                           │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │     S3       │  │   Cloudinary │  │   Backup  │ │
│  │  (Images)    │  │   (CDN)      │  │  (Glacier)│ │
│  └──────────────┘  └──────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────┘
                         ↓
┌─────────────────────────────────────────────────────┐
│          MONITORING & LOGGING                        │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐ │
│  │  Prometheus  │  │   Grafana    │  │   Sentry  │ │
│  │  (Metrics)   │  │  (Dashboard) │  │  (Errors) │ │
│  └──────────────┘  └──────────────┘  └───────────┘ │
└─────────────────────────────────────────────────────┘
```

### 4.2 Technology Stack

#### 4.2.1 Frontend Stack
```json
{
  "framework": "React 18.x",
  "language": "TypeScript 5.x",
  "stateManagement": "Zustand / Redux Toolkit",
  "routing": "React Router v6",
  "styling": "Tailwind CSS 3.x",
  "uiComponents": "Radix UI / shadcn/ui",
  "formHandling": "React Hook Form + Zod",
  "httpClient": "Axios / TanStack Query",
  "imageHandling": "react-image-crop, react-dropzone",
  "animations": "Framer Motion",
  "testing": "Vitest + React Testing Library",
  "buildTool": "Vite",
  "codeQuality": ["ESLint", "Prettier", "Husky"]
}
```

#### 4.2.2 Backend Stack
```json
{
  "runtime": "Node.js 20.x LTS",
  "framework": "Express.js / Fastify",
  "language": "TypeScript",
  "authentication": "JWT + Passport.js",
  "validation": "Joi / Zod",
  "orm": "Prisma / TypeORM",
  "fileProcessing": "Sharp, FFmpeg",
  "jobQueue": "Bull / BullMQ",
  "caching": "Redis",
  "rateLimit": "express-rate-limit",
  "documentation": "Swagger / OpenAPI",
  "testing": "Jest + Supertest",
  "monitoring": "Winston + Morgan"
}
```

#### 4.2.3 Database
```json
{
  "primary": "PostgreSQL 15.x",
  "cache": "Redis 7.x",
  "searchEngine": "Elasticsearch (optional)",
  "objectStorage": "AWS S3 / Cloudinary"
}
```

#### 4.2.4 Infrastructure
```json
{
  "hosting": "AWS / Google Cloud / DigitalOcean",
  "containerization": "Docker",
  "orchestration": "Kubernetes / Docker Compose",
  "cicd": "GitHub Actions / GitLab CI",
  "cdn": "Cloudflare / AWS CloudFront",
  "monitoring": "Prometheus + Grafana",
  "errorTracking": "Sentry",
  "analytics": "Google Analytics 4 / Mixpanel"
}
```

#### 4.2.5 AI/ML Infrastructure
```json
{
  "modelHosting": "Replicate / RunPod / HuggingFace",
  "models": {
    "imageGeneration": "FLUX.1 (Pro/Dev/Schnell)",
    "imageToPrompt": "CLIP / LLaVA / GPT-4V",
    "videoGeneration": "Stable Video Diffusion / Veo3",
    "upscaling": "Real-ESRGAN / GFPGAN",
    "backgroundRemoval": "U2-Net / SAM"
  },
  "mlOps": "Weights & Biases / MLflow"
}
```

### 4.3 Data Flow Architecture

#### 4.3.1 Image Generation Flow
```
User Input (Prompt)
    ↓
Frontend Validation
    ↓
API Request (POST /api/generate)
    ↓
Authentication & Authorization Check
    ↓
Credit Deduction (Atomic Transaction)
    ↓
Job Creation (UUID, Status: pending)
    ↓
Message Queue (RabbitMQ/SQS)
    ↓
Worker Node Picks Job
    ↓
AI Model API Call (Replicate)
    ↓
Image Processing (Optimization)
    ↓
Storage Upload (S3/Cloudinary)
    ↓
Database Update (Status: completed, URL)
    ↓
WebSocket Notification to Client
    ↓
Frontend Display Result
```

#### 4.3.2 Image to Prompt Flow
```
User Upload Image
    ↓
Frontend Validation (5MB limit, format check)
    ↓
File Upload to Temp Storage
    ↓
API Request (POST /api/image-to-prompt)
    ↓
Image Preprocessing (Resize, Optimize)
    ↓
Vision AI Model Analysis
    ↓
Prompt Generation Algorithm
    ↓
Prompt Optimization & Formatting
    ↓
Response to Client
    ↓
Frontend Display Editable Prompt
    ↓
Optional: Direct Integration to Generator
```

#### 4.3.3 Credit Transaction Flow
```
User Initiates Action
    ↓
Check Credit Balance
    ↓
Sufficient? 
    ├─ Yes → Continue
    └─ No → Return Error (402 Payment Required)
    ↓
Begin Database Transaction
    ↓
Lock User Credits Row
    ↓
Deduct Credits
    ↓
Create Transaction Record
    ↓
Commit Transaction
    ↓
Release Lock
    ↓
Proceed with Action
```

### 4.4 Scalability Considerations

#### 4.4.1 Horizontal Scaling
```
- Stateless API servers (scale out easily)
- Load balancer distribution
- Worker node auto-scaling
- Database read replicas
```

#### 4.4.2 Vertical Scaling
```
- GPU instances for AI models
- High-memory cache servers
- Database optimization (indexes, partitioning)
```

#### 4.4.3 Caching Strategy
```
L1: Browser Cache (static assets)
L2: CDN Cache (images, videos)
L3: Redis Cache (API responses, user sessions)
L4: Database Query Cache
```

#### 4.4.4 Performance Targets
```
- API Response Time: < 200ms (p95)
- Image Generation: 5-10 seconds
- Image Upload: < 2 seconds
- Page Load Time: < 3 seconds (FCP)
- Uptime: 99.9% SLA
```

---

## 5. Frontend Gereksinimleri

### 5.1 Project Structure
```
flux-ai-frontend/
├── public/
│   ├── favicon.ico
│   ├── robots.txt
│   └── manifest.json
├── src/
│   ├── assets/
│   │   ├── images/
│   │   ├── icons/
│   │   └── fonts/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   └── Toast.tsx
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── features/
│   │   │   ├── ImageGenerator/
│   │   │   ├── ImageToPrompt/
│   │   │   ├── VideoGenerator/
│   │   │   └── Dashboard/
│   │   └── ui/ (shadcn components)
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   ├── useCredits.ts
│   │   ├── useImageGeneration.ts
│   │   └── useWebSocket.ts
│   ├── services/
│   │   ├── api.ts
│   │   ├── auth.ts
│   │   ├── image.ts
│   │   └── payment.ts
│   ├── store/
│   │   ├── authSlice.ts
│   │   ├── imageSlice.ts
│   │   └── userSlice.ts
│   ├── types/
│   │   ├── api.types.ts
│   │   ├── image.types.ts
│   │   └── user.types.ts
│   ├── utils/
│   │   ├── constants.ts
│   │   ├── helpers.ts
│   │   └── validators.ts
│   ├── styles/
│   │   ├── globals.css
│   │   └── tailwind.css
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── Generate.tsx
│   │   ├── ImageToPrompt.tsx
│   │   ├── Dashboard.tsx
│   │   └── Pricing.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── router.tsx
├── .env.example
├── .eslintrc.js
├── .prettierrc
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── package.json
```

### 5.2 Core Components Implementation

#### 5.2.1 Image Upload Component
```typescript
// components/features/ImageToPrompt/ImageUpload.tsx

import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X } from 'lucide-react';

interface ImageUploadProps {
  onImageUpload: (file: File) => void;
  maxSize?: number;
  acceptedFormats?: string[];
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  onImageUpload,
  maxSize = 5 * 1024 * 1024, // 5MB
  acceptedFormats = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
}) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    
    if (file.size > maxSize) {
      setError(`File size must be less than ${maxSize / 1024 / 1024}MB`);
      return;
    }

    if (!acceptedFormats.includes(file.type)) {
      setError('Invalid file format');
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
    onImageUpload(file);
  }, [maxSize, acceptedFormats, onImageUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': acceptedFormats.map(f => f.replace('image/', '.'))
    },
    maxFiles: 1
  });

  const clearPreview = () => {
    setPreview(null);
    setError(null);
  };

  return (
    <div className="w-full">
      {!preview ? (
        <div
          {...getRootProps()}
          className={`
            border-2 border-dashed rounded-xl p-12
            transition-all duration-200 cursor-pointer
            ${isDragActive ? 'border-primary bg-primary/5' : 'border-gray-300'}
            hover:border-primary hover:bg-primary/5
          `}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center justify-center text-center">
            <Upload className="w-12 h-12 text-gray-400 mb-4" />
            <p className="text-lg font-medium mb-2">
              {isDragActive ? 'Drop your image here' : 'Drag & drop your image'}
            </p>
            <p className="text-sm text-gray-500">
              or click to browse (Max 5MB)
            </p>
          </div>
        </div>
      ) : (
        <div className="relative rounded-xl overflow-hidden">
          <img 
            src={preview} 
            alt="Preview" 
            className="w-full h-auto rounded-xl"
          />
          <button
            onClick={clearPreview}
            className="absolute top-4 right-4 p-2 bg-black/50 rounded-full 
                     hover:bg-black/70 transition-colors"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
      )}
      {error && (
        <p className="text-red-500 text-sm mt-2">{error}</p>
      )}
    </div>
  );
};
```

#### 5.2.2 Model Selector Component
```typescript
// components/features/ImageGenerator/ModelSelector.tsx

import React from 'react';
import { Zap, Crown, Rocket } from 'lucide-react';

interface Model {
  id: string;
  name: string;
  description: string;
  credits: number;
  speed: string;
  icon: React.ReactNode;
}

const models: Model[] = [
  {
    id: 'flux-pro',
    name: 'FLUX.1 Pro',
    description: 'Highest quality, professional use',
    credits: 20,
    speed: '5-6s',
    icon: <Crown className="w-5 h-5" />
  },
  {
    id: 'flux-dev',
    name: 'FLUX.1 Dev',
    description: 'Balanced quality and speed',
    credits: 10,
    speed: '7-8s',
    icon: <Rocket className="w-5 h-5" />
  },
  {
    id: 'flux-schnell',
    name: 'FLUX.1 Schnell',
    description: 'Fastest generation',
    credits: 1,
    speed: '2-3s',
    icon: <Zap className="w-5 h-5" />
  }
];

interface ModelSelectorProps {
  selectedModel: string;
  onModelChange: (modelId: string) => void;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedModel,
  onModelChange
}) => {
  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">Select Model</label>
      {models.map((model) => (
        <button
          key={model.id}
          onClick={() => onModelChange(model.id)}
          className={`
            w-full p-4 rounded-lg border-2 transition-all
            ${selectedModel === model.id 
              ? 'border-primary bg-primary/5' 
              : 'border-gray-200 hover:border-primary/50'}
          `}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`
                p-2 rounded-lg
                ${selectedModel === model.id ? 'bg-primary text-white' : 'bg-gray-100'}
              `}>
                {model.icon}
              </div>
              <div className="text-left">
                <p className="font-semibold">{model.name}</p>
                <p className="text-sm text-gray-500">{model.description}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-primary">{model.credits} credits</p>
              <p className="text-xs text-gray-500">{model.speed}</p>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
};
```

#### 5.2.3 Generation Progress Component
```typescript
// components/features/ImageGenerator/GenerationProgress.tsx

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface GenerationProgressProps {
  status: 'idle' | 'pending' | 'processing' | 'completed' | 'failed';
  estimatedTime?: number;
}

export const GenerationProgress: React.FC<GenerationProgressProps> = ({
  status,
  estimatedTime = 10
}) => {
  const [progress, setProgress] = useState(0);
  const [timeLeft, setTimeLeft] = useState(estimatedTime);

  useEffect(() => {
    if (status === 'processing') {
      const interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 95) return prev;
          return prev + (100 - prev) * 0.1;
        });
        setTimeLeft(prev => Math.max(0, prev - 0.1));
      }, 100);

      return () => clearInterval(interval);
    } else if (status === 'completed') {
      setProgress(100);
    }
  }, [status]);

  if (status === 'idle') return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
        <div className="flex flex-col items-center space-y-6">
          <Loader2 className="w-16 h-16 text-primary animate-spin" />
          
          <div className="text-center w-full">
            <h3 className="text-xl font-bold mb-2">
              {status === 'processing' ? 'Generating your image...' : 'Processing...'}
            </h3>
            <p className="text-gray-500 text-sm">
              Estimated time: {Math.ceil(timeLeft)}s remaining
            </p>
          </div>

          <div className="w-full">
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-center text-sm text-gray-600 mt-2">
              {Math.round(progress)}%
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
```

### 5.3 State Management

#### 5.3.1 Image Store (Zustand)
```typescript
// store/imageStore.ts

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  model: string;
  timestamp: Date;
  aspectRatio: string;
  isFavorite: boolean;
}

interface ImageState {
  images: GeneratedImage[];
  currentImage: GeneratedImage | null;
  isGenerating: boolean;
  generationProgress: number;
  
  // Actions
  addImage: (image: GeneratedImage) => void;
  removeImage: (id: string) => void;
  toggleFavorite: (id: string) => void;
  setCurrentImage: (image: GeneratedImage | null) => void;
  setGenerating: (status: boolean) => void;
  setProgress: (progress: number) => void;
  clearHistory: () => void;
}

export const useImageStore = create<ImageState>()(
  devtools(
    persist(
      (set) => ({
        images: [],
        currentImage: null,
        isGenerating: false,
        generationProgress: 0,

        addImage: (image) =>
          set((state) => ({
            images: [image, ...state.images]
          })),

        removeImage: (id) =>
          set((state) => ({
            images: state.images.filter((img) => img.id !== id)
          })),

        toggleFavorite: (id) =>
          set((state) => ({
            images: state.images.map((img) =>
              img.id === id ? { ...img, isFavorite: !img.isFavorite } : img
            )
          })),

        setCurrentImage: (image) =>
          set({ currentImage: image }),

        setGenerating: (status) =>
          set({ isGenerating: status }),

        setProgress: (progress) =>
          set({ generationProgress: progress }),

        clearHistory: () =>
          set({ images: [] })
      }),
      {
        name: 'image-storage',
        partialize: (state) => ({
          images: state.images,
          currentImage: state.currentImage
        })
      }
    )
  )
);
```

### 5.4 API Service Layer

#### 5.4.1 Image Service
```typescript
// services/imageService.ts

import axios from 'axios';
import type { 
  GenerateImageRequest, 
  GenerateImageResponse,
  ImageToPromptRequest,
  ImageToPromptResponse 
} from '@/types/api.types';

const API_BASE_URL = import.meta.env.VITE_API_URL;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor for auth token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const imageService = {
  // Generate image from prompt
  generateImage: async (data: GenerateImageRequest): Promise<GenerateImageResponse> => {
    const response = await apiClient.post('/api/generate', data);
    return response.data;
  },

  // Convert image to prompt
  imageToPrompt: async (data: ImageToPromptRequest): Promise<ImageToPromptResponse> => {
    const formData = new FormData();
    formData.append('image', data.image);
    
    const response = await apiClient.post('/api/image-to-prompt', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },

  // Get generation status
  getGenerationStatus: async (jobId: string) => {
    const response = await apiClient.get(`/api/generate/status/${jobId}`);
    return response.data;
  },

  // Get user's generated images
  getImages: async (page: number = 1, limit: number = 20) => {
    const response = await apiClient.get('/api/images', {
      params: { page, limit }
    });
    return response.data;
  },

  // Delete image
  deleteImage: async (imageId: string) => {
    const response = await apiClient.delete(`/api/images/${imageId}`);
    return response.data;
  },

  // Toggle favorite
  toggleFavorite: async (imageId: string) => {
    const response = await apiClient.patch(`/api/images/${imageId}/favorite`);
    return response.data;
  },

  // Upscale image
  upscaleImage: async (imageId: string, scale: number) => {
    const response = await apiClient.post(`/api/images/${imageId}/upscale`, {
      scale
    });
    return response.data;
  }
};
```

### 5.5 Custom Hooks

#### 5.5.1 useImageGeneration Hook
```typescript
// hooks/useImageGeneration.ts

import { useState, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { imageService } from '@/services/imageService';
import { useImageStore } from '@/store/imageStore';
import { toast } from 'sonner';

interface GenerateOptions {
  prompt: string;
  model: string;
  aspectRatio: string;
  negativePrompt?: string;
  seed?: number;
  safetyTolerance?: number;
}

export const useImageGeneration = () => {
  const [jobId, setJobId] = useState<string | null>(null);
  const { addImage, setGenerating, setProgress } = useImageStore();

  const generateMutation = useMutation({
    mutationFn: imageService.generateImage,
    onMutate: () => {
      setGenerating(true);
      setProgress(0);
    },
    onSuccess: (data) => {
      setJobId(data.jobId);
      pollGenerationStatus(data.jobId);
    },
    onError: (error: any) => {
      setGenerating(false);
      toast.error(error?.response?.data?.message || 'Generation failed');
    }
  });

  const pollGenerationStatus = useCallback(async (jobId: string) => {
    const pollInterval = setInterval(async () => {
      try {
        const status = await imageService.getGenerationStatus(jobId);
        
        setProgress(status.progress);

        if (status.status === 'completed') {
          clearInterval(pollInterval);
          addImage({
            id: status.imageId,
            url: status.imageUrl,
            prompt: status.prompt,
            model: status.model,
            timestamp: new Date(),
            aspectRatio: status.aspectRatio,
            isFavorite: false
          });
          setGenerating(false);
          toast.success('Image generated successfully!');
        } else if (status.status === 'failed') {
          clearInterval(pollInterval);
          setGenerating(false);
          toast.error('Generation failed. Please try again.');
        }
      } catch (error) {
        clearInterval(pollInterval);
        setGenerating(false);
        toast.error('Failed to check generation status');
      }
    }, 1000);
  }, [addImage, setGenerating, setProgress]);

  const generate = useCallback((options: GenerateOptions) => {
    generateMutation.mutate(options);
  }, [generateMutation]);

  return {
    generate,
    isGenerating: generateMutation.isPending,
    error: generateMutation.error
  };
};
```

---

## 6. Backend Gereksinimleri

### 6.1 Project Structure
```
flux-ai-backend/
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   ├── redis.ts
│   │   ├── aws.ts
│   │   └── app.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── image.controller.ts
│   │   ├── video.controller.ts
│   │   ├── user.controller.ts
│   │   └── payment.controller.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── image.service.ts
│   │   ├── ai.service.ts
│   │   ├── storage.service.ts
│   │   ├── credit.service.ts
│   │   └── email.service.ts
│   ├── models/
│   │   ├── User.model.ts
│   │   ├── Image.model.ts
│   │   ├── Transaction.model.ts
│   │   └── Job.model.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── rateLimit.middleware.ts
│   │   ├── validation.middleware.ts
│   │   └── error.middleware.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── image.routes.ts
│   │   ├── video.routes.ts
│   │   ├── user.routes.ts
│   │   └── admin.routes.ts
│   ├── validators/
│   │   ├── auth.validator.ts
│   │   └── image.validator.ts
│   ├── utils/
│   │   ├── logger.ts
│   │   ├── encryption.ts
│   │   └── helpers.ts
│   ├── workers/
│   │   ├── imageWorker.ts
│   │   └── videoWorker.ts
│   ├── types/
│   │   └── index.d.ts
│   ├── app.ts
│   └── server.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── tests/
│   ├── unit/
│   └── integration/
├── .env.example
├── .gitignore
├── docker-compose.yml
├── Dockerfile
├── package.json
└── tsconfig.json
```

### 6.2 Core API Endpoints

#### 6.2.1 Authentication Endpoints
```typescript
// routes/auth.routes.ts

POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/refresh
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
GET    /api/auth/verify-email/:token
POST   /api/auth/resend-verification
```

#### 6.2.2 Image Generation Endpoints
```typescript
// routes/image.routes.ts

POST   /api/generate                    // Generate image from prompt
POST   /api/image-to-prompt             // Convert image to prompt
GET    /api/generate/status/:jobId      // Get generation status
GET    /api/images                      // Get user's images (paginated)
GET    /api/images/:id                  // Get single image details
DELETE /api/images/:id                  // Delete image
PATCH  /api/images/:id/favorite         // Toggle favorite
POST   /api/images/:id/upscale          // Upscale image
POST   /api/images/:id/variations       // Generate variations
```

#### 6.2.3 Video Generation Endpoints
```typescript
// routes/video.routes.ts

POST   /api/video/text-to-video         // Generate video from text
POST   /api/video/image-to-video        // Animate image
GET    /api/video/status/:jobId         // Get video generation status
GET    /api/videos                      // Get user's videos
DELETE /api/videos/:id                  // Delete video
```

#### 6.2.4 User & Credit Endpoints
```typescript
// routes/user.routes.ts

GET    /api/user/profile                // Get user profile
PATCH  /api/user/profile                // Update profile
GET    /api/user/credits                // Get credit balance
GET    /api/user/transactions           // Get transaction history
POST   /api/user/credits/purchase       // Purchase credits
GET    /api/user/usage-stats            // Get usage statistics
```

#### 6.2.5 Community Endpoints
```typescript
// routes/community.routes.ts

GET    /api/community/showcase          // Get public gallery
GET    /api/community/showcase/:id      // Get specific showcase image
POST   /api/community/showcase/:id/like // Like image
GET    /api/community/trending          // Get trending creations
```

### 6.3 Controller Implementation Examples

#### 6.3.1 Image Controller
```typescript
// controllers/image.controller.ts

import { Request, Response, NextFunction } from 'express';
import { imageService } from '@/services/image.service';
import { aiService } from '@/services/ai.service';
import { creditService } from '@/services/credit.service';
import { queueService } from '@/services/queue.service';

export class ImageController {
  
  // Generate image from prompt
  async generateImage(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user.id;
      const { prompt, model, aspectRatio, negativePrompt, seed, safetyTolerance } = req.body;

      // Validate credit balance
      const creditCost = this.getModelCreditCost(model);
      const hasCredits = await creditService.checkBalance(userId, creditCost);
      
      if (!hasCredits) {
        return res.status(402).json({
          success: false,
          message: 'Insufficient credits'
        });
      }

      // Deduct credits (atomic transaction)
      await creditService.deductCredits(userId, creditCost, 'image_generation');

      // Create job
      const job = await imageService.createJob({
        userId,
        prompt,
        model,
        aspectRatio,
        negativePrompt,
        seed,
        safetyTolerance,
        status: 'pending'
      });

      // Add to queue
      await queueService.addImageGenerationJob(job.id, {
        prompt,
        model,
        aspectRatio,
        seed
      });

      res.status(202).json({
        success: true,
        jobId: job.id,
        message: 'Image generation started',
        estimatedTime: this.getEstimatedTime(model)
      });

    } catch (error) {
      next(error);
    }
  }

  // Convert image to prompt
  async imageToPrompt(req: Request, res: Response, next: NextFunction) {
    try {
      const file = req.file;
      
      if (!file) {
        return res.status(400).json({
          success: false,
          message: 'No image file provided'
        });
      }

      // Validate file size and type
      if (file.size > 5 * 1024 * 1024) {
        return res.status(400).json({
          success: false,
          message: 'File size exceeds 5MB limit'
        });
      }

      // Process image
      const processedImage = await imageService.preprocessImage(file.buffer);

      // Analyze with Vision AI
      const prompt = await aiService.imageToPrompt(processedImage);

      // Save to temp storage (7 days)
      const imageUrl = await storageService.uploadTemp(file.buffer, 7);

      // Log activity
      await imageService.logImageToPrompt(req.user?.id, imageUrl);

      res.json({
        success: true,
        prompt: prompt,
        imageUrl: imageUrl
      });

    } catch (error) {
      next(error);
    }
  }

  // Get generation status
  async getGenerationStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { jobId } = req.params;
      const userId = req.user.id;

      const job = await imageService.getJobStatus(jobId, userId);

      if (!job) {
        return res.status(404).json({
          success: false,
          message: 'Job not found'
        });
      }

      res.json({
        success: true,
        status: job.status,
        progress: job.progress,
        imageUrl: job.imageUrl,
        imageId: job.imageId,
        prompt: job.prompt,
        model: job.model,
        aspectRatio: job.aspectRatio
      });

    } catch (error) {
      next(error);
    }
  }

  // Helper methods
  private getModelCreditCost(model: string): number {
    const costs = {
      'flux-pro': 20,
      'flux-dev': 10,
      'flux-schnell': 1,
      'flux-krea': 10
    };
    return costs[model] || 10;
  }

  private getEstimatedTime(model: string): number {
    const times = {
      'flux-pro': 6,
      'flux-dev': 8,
      'flux-schnell': 3
    };
    return times[model] || 8;
  }
}
```

### 6.4 Service Layer Implementation

#### 6.4.1 AI Service
```typescript
// services/ai.service.ts

import Replicate from 'replicate';
import axios from 'axios';

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN
});

export class AIService {
  
  // Generate image using FLUX model
  async generateImage(params: {
    prompt: string;
    model: string;
    aspectRatio: string;
    seed?: number;
  }) {
    try {
      const modelVersions = {
        'flux-pro': 'black-forest-labs/flux-1.1-pro',
        'flux-dev': 'black-forest-labs/flux-dev',
        'flux-schnell': 'black-forest-labs/flux-schnell'
      };

      const output = await replicate.run(
        modelVersions[params.model],
        {
          input: {
            prompt: params.prompt,
            aspect_ratio: params.aspectRatio,
            seed: params.seed,
            output_format: 'png',
            output_quality: 100
          }
        }
      );

      return {
        imageUrl: output[0],
        seed: params.seed
      };

    } catch (error) {
      console.error('AI generation error:', error);
      throw new Error('Failed to generate image');
    }
  }

  // Convert image to prompt using Vision AI
  async imageToPrompt(imageBuffer: Buffer): Promise<string> {
    try {
      // Convert buffer to base64
      const base64Image = imageBuffer.toString('base64');

      // Call Vision API (example with GPT-4 Vision)
      const response = await axios.post(
        'https://api.openai.com/v1/chat/completions',
        {
          model: 'gpt-4-vision-preview',
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: 'Analyze this image and create a detailed prompt that could be used to generate a similar image with AI. Focus on: subject, style, composition, lighting, colors, mood, and technical details.'
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:image/jpeg;base64,${base64Image}`
                  }
                }
              ]
            }
          ],
          max_tokens: 500
        },
        {
          headers: {
            'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.choices[0].message.content;

    } catch (error) {
      console.error('Image to prompt error:', error);
      throw new Error('Failed to analyze image');
    }
  }

  // Upscale image
  async upscaleImage(imageUrl: string, scale: number = 2) {
    try {
      const output = await replicate.run(
        'nightmareai/real-esrgan:42fed1c4974146d4d2414e2be2c5277c7fcf05fcc3a73abf41610695738c1d7b',
        {
          input: {
            image: imageUrl,
            scale: scale,
            face_enhance: false
          }
        }
      );

      return output;

    } catch (error) {
      console.error('Upscale error:', error);
      throw new Error('Failed to upscale image');
    }
  }

  // Remove background
  async removeBackground(imageUrl: string) {
    try {
      const output = await replicate.run(
        'cjwbw/rembg:fb8af171cfa1616ddcf1242c093f9c46bcada5ad4cf6f2fbe8b81b330ec5c003',
        {
          input: {
            image: imageUrl
          }
        }
      );

      return output;

    } catch (error) {
      console.error('Background removal error:', error);
      throw new Error('Failed to remove background');
    }
  }
}

export const aiService = new AIService();
```

#### 6.4.2 Credit Service
```typescript
// services/credit.service.ts

import { prisma } from '@/config/database';

export class CreditService {
  
  // Check if user has sufficient credits
  async checkBalance(userId: string, requiredCredits: number): Promise<boolean> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { credits: true }
    });

    return user ? user.credits >= requiredCredits : false;
  }

  // Deduct credits (atomic transaction)
  async deductCredits(
    userId: string, 
    amount: number, 
    reason: string
  ): Promise<void> {
    await prisma.$transaction(async (tx) => {
      // Lock user row
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { credits: true }
      });

      if (!user || user.credits < amount) {
        throw new Error('Insufficient credits');
      }

      // Deduct credits
      await tx.user.update({
        where: { id: userId },
        data: { credits: { decrement: amount } }
      });

      // Create transaction record
      await tx.transaction.create({
        data: {
          userId,
          type: 'debit',
          amount,
          reason,
          balanceAfter: user.credits - amount
        }
      });
    });
  }

  // Add credits
  async addCredits(
    userId: string, 
    amount: number, 
    reason: string
  ): Promise<void> {
    await prisma.$transaction(async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: { credits: true }
      });

      await tx.user.update({
        where: { id: userId },
        data: { credits: { increment: amount } }
      });

      await tx.transaction.create({
        data: {
          userId,
          type: 'credit',
          amount,
          reason,
          balanceAfter: (user?.credits || 0) + amount
        }
      });
    });
  }

  // Get transaction history
  async getTransactionHistory(
    userId: string, 
    page: number = 1, 
    limit: number = 20
  ) {
    const transactions = await prisma.transaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit
    });

    const total = await prisma.transaction.count({
      where: { userId }
    });

    return {
      transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
}

export const creditService = new CreditService();
```

### 6.5 Worker Implementation

#### 6.5.1 Image Generation Worker
```typescript
// workers/imageWorker.ts

import Bull from 'bull';
import { aiService } from '@/services/ai.service';
import { storageService } from '@/services/storage.service';
import { prisma } from '@/config/database';

const imageQueue = new Bull('image-generation', {
  redis: {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT || '6379')
  }
});

imageQueue.process(async (job) => {
  const { jobId, prompt, model, aspectRatio, seed } = job.data;

  try {
    // Update job status
    await prisma.job.update({
      where: { id: jobId },
      data: { status: 'processing', progress: 10 }
    });

    // Generate image
    job.progress(30);
    const result = await aiService.generateImage({
      prompt,
      model,
      aspectRatio,
      seed
    });

    // Download image
    job.progress(60);
    const imageBuffer = await downloadImage(result.imageUrl);

    // Upload to permanent storage
    job.progress(80);
    const permanentUrl = await storageService.uploadPermanent(
      imageBuffer,
      `images/${jobId}.png`
    );

    // Save to database
    const image = await prisma.image.create({
      data: {
        jobId,
        userId: job.data.userId,
        url: permanentUrl,
        prompt,
        model,
        aspectRatio,
        seed: result.seed
      }
    });

    // Update job status
    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: 'completed',
        progress: 100,
        imageId: image.id,
        imageUrl: permanentUrl
      }
    });

    job.progress(100);

    return { success: true, imageId: image.id };

  } catch (error) {
    console.error('Worker error:', error);

    // Update job as failed
    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: 'failed',
        error: error.message
      }
    });

    throw error;
  }
});

async function downloadImage(url: string): Promise<Buffer> {
  const response = await fetch(url);
  return Buffer.from(await response.arrayBuffer());
}

export default imageQueue;
```

---

## 7. Veritabanı Tasarımı

### 7.1 Prisma Schema
```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// User Model
model User {
  id                String        @id @default(uuid())
  email             String        @unique
  username          String?       @unique
  passwordHash      String
  firstName         String?
  lastName          String?
  avatar            String?
  credits           Int           @default(100)
  role              Role          @default(USER)
  isEmailVerified   Boolean       @default(false)
  emailVerifyToken  String?
  resetPasswordToken String?
  resetPasswordExpiry DateTime?
  language          String        @default("en")
  
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt
  lastLoginAt       DateTime?
  
  // Relations
  images            Image[]
  videos            Video[]
  transactions      Transaction[]
  jobs              Job[]
  refreshTokens     RefreshToken[]
  
  @@index([email])
  @@index([username])
}

enum Role {
  USER
  PREMIUM
  ADMIN
}

// Image Model
model Image {
  id            String   @id @default(uuid())
  userId        String
  jobId         String?  @unique
  url           String
  thumbnailUrl  String?
  prompt        String   @db.Text
  negativePrompt String? @db.Text
  model         String
  aspectRatio   String
  width         Int?
  height        Int?
  seed          Int?
  safetyTolerance Int?
  isPublic      Boolean  @default(false)
  isFavorite    Boolean  @default(false)
  isNSFW        Boolean  @default(false)
  views         Int      @default(0)
  likes         Int      @default(0)
  downloads     Int      @default(0)
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  job           Job?     @relation(fields: [jobId], references: [id])
  
  @@index([userId])
  @@index([createdAt])
  @@index([isPublic, createdAt])
}

// Video Model
model Video {
  id            String   @id @default(uuid())
  userId        String
  jobId         String?  @unique
  url           String
  thumbnailUrl  String?
  prompt        String?  @db.Text
  sourceImageUrl String?
  type          VideoType
  duration      Int?     // in seconds
  width         Int?
  height        Int?
  isPublic      Boolean  @default(false)
  isFavorite    Boolean  @default(false)
  views         Int      @default(0)
  likes         Int      @default(0)
  
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  job           Job?     @relation(fields: [jobId], references: [id])
  
  @@index([userId])
  @@index([createdAt])
}

enum VideoType {
  TEXT_TO_VIDEO
  IMAGE_TO_VIDEO
}

// Job Model (for async processing)
model Job {
  id            String    @id @default(uuid())
  userId        String
  type          JobType
  status        JobStatus @default(PENDING)
  progress      Int       @default(0)
  
  // Input parameters
  prompt        String?   @db.Text
  model         String?
  aspectRatio   String?
  seed          Int?
  
  // Output
  imageId       String?
  videoId       String?
  imageUrl      String?
  videoUrl      String?
  
  error         String?   @db.Text
  
  startedAt     DateTime?
  completedAt   DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  
  user          User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  image         Image?
  video         Video?
  
  @@index([userId, status])
  @@index([status, createdAt])
}

enum JobType {
  IMAGE_GENERATION
  VIDEO_GENERATION
  IMAGE_UPSCALE
  BACKGROUND_REMOVAL
}

enum JobStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
}

// Transaction Model (credit transactions)
model Transaction {
  id            String          @id @default(uuid())
  userId        String
  type          TransactionType
  amount        Int
  reason        String
  balanceAfter  Int
  
  // Payment related (for purchases)
  paymentId     String?
  paymentMethod String?
  currency      String?
  
  createdAt     DateTime        @default(now())
  
  user          User            @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId, createdAt])
}

enum TransactionType {
  CREDIT  // Adding credits
  DEBIT   // Using credits
}

// Refresh Token Model
model RefreshToken {
  id        String   @id @default(uuid())
  userId    String
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@index([userId])
  @@index([token])
}

// Image Upload Temp Storage (for image-to-prompt)
model TempUpload {
  id        String   @id @default(uuid())
  userId    String?
  url       String
  expiresAt DateTime
  createdAt DateTime @default(now())
  
  @@index([expiresAt])
}
```

### 7.2 Database Indexes Strategy
```sql
-- Performance optimization indexes

-- Users
CREATE INDEX idx_users_email ON "User"(email);
CREATE INDEX idx_users_username ON "User"(username);
CREATE INDEX idx_users_role ON "User"(role);

-- Images
CREATE INDEX idx_images_user_created ON "Image"(userId, createdAt DESC);
CREATE INDEX idx_images_public_created ON "Image"(isPublic, createdAt DESC) WHERE isPublic = true;
CREATE INDEX idx_images_likes ON "Image"(likes DESC) WHERE isPublic = true;
CREATE INDEX idx_images_model ON "Image"(model);

-- Jobs
CREATE INDEX idx_jobs_user_status ON "Job"(userId, status);
CREATE INDEX idx_jobs_status_created ON "Job"(status, createdAt);
CREATE INDEX idx_jobs_type ON "Job"(type);

-- Transactions
CREATE INDEX idx_transactions_user_created ON "Transaction"(userId, createdAt DESC);

-- Full-text search on prompts (PostgreSQL specific)
CREATE INDEX idx_images_prompt_search ON "Image" USING gin(to_tsvector('english', prompt));
```

### 7.3 Database Migrations
```bash
# Create migration
npx prisma migrate dev --name init

# Apply migrations
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate

# Seed database
npx prisma db seed
```

### 7.4 Seed Data
```typescript
// prisma/seed.ts

import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@fluxai.pro' },
    update: {},
    create: {
      email: 'admin@fluxai.pro',
      username: 'admin',
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      credits: 10000,
      role: Role.ADMIN,
      isEmailVerified: true
    }
  });

  console.log('✅ Admin user created:', admin.email);

  // Create test users
  for (let i = 1; i <= 5; i++) {
    const password = await bcrypt.hash('test123', 10);
    await prisma.user.upsert({
      where: { email: `user${i}@test.com` },
      update: {},
      create: {
        email: `user${i}@test.com`,
        username: `testuser${i}`,
        passwordHash: password,
        firstName: `Test`,
        lastName: `User ${i}`,
        credits: 100,
        isEmailVerified: true
      }
    });
  }

  console.log('✅ Test users created');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

---

## 8. API Endpoints

### 8.1 API Documentation (OpenAPI/Swagger)
```yaml
# swagger.yaml

openapi: 3.0.0
info:
  title: Flux AI Pro API
  version: 1.0.0
  description: AI-powered image and video generation platform

servers:
  - url: https://api.fluxai.pro/v1
    description: Production server
  - url: http://localhost:3000/api
    description: Development server

components:
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT

  schemas:
    User:
      type: object
      properties:
        id:
          type: string
          format: uuid
        email:
          type: string
          format: email
        username:
          type: string
        credits:
          type: integer
        role:
          type: string
          enum: [USER, PREMIUM, ADMIN]

    Image:
      type: object
      properties:
        id:
          type: string
          format: uuid
        url:
          type: string
          format: uri
        prompt:
          type: string
        model:
          type: string
        aspectRatio:
          type: string
        createdAt:
          type: string
          format: date-time

    GenerateImageRequest:
      type: object
      required:
        - prompt
        - model
      properties:
        prompt:
          type: string
          maxLength: 1000
        model:
          type: string
          enum: [flux-pro, flux-dev, flux-schnell]
        aspectRatio:
          type: string
          enum: ["1:1", "16:9", "4:3", "9:16", "3:4"]
        negativePrompt:
          type: string
        seed:
          type: integer
        safetyTolerance:
          type: integer
          minimum: 1
          maximum: 6

paths:
  /auth/register:
    post:
      tags:
        - Authentication
      summary: Register new user
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - email
                - password
              properties:
                email:
                  type: string
                  format: email
                password:
                  type: string
                  minLength: 8
                username:
                  type: string
      responses:
        '201':
          description: User created successfully
        '400':
          description: Invalid input

  /auth/login:
    post:
      tags:
        - Authentication
      summary: Login user
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required:
                - email
                - password
              properties:
                email:
                  type: string
                password:
                  type: string
      responses:
        '200':
          description: Login successful
          content:
            application/json:
              schema:
                type: object
                properties:
                  accessToken:
                    type: string
                  refreshToken:
                    type: string
                  user:
                    $ref: '#/components/schemas/User'

  /generate:
    post:
      tags:
        - Image Generation
      summary: Generate image from prompt
      security:
        - BearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/GenerateImageRequest'
      responses:
        '202':
          description: Generation started
          content:
            application/json:
              schema:
                type: object
                properties:
                  jobId:
                    type: string
                  estimatedTime:
                    type: integer
        '402':
          description: Insufficient credits
        '401':
          description: Unauthorized

  /generate/status/{jobId}:
    get:
      tags:
        - Image Generation
      summary: Get generation status
      security:
        - BearerAuth: []
      parameters:
        - name: jobId
          in: path
          required: true
          schema:
            type: string
      responses:
        '200':
          description: Job status retrieved
          content:
            application/json:
              schema:
                type: object
                properties:
                  status:
                    type: string
                    enum: [pending, processing, completed, failed]
                  progress:
                    type: integer
                  imageUrl:
                    type: string
                  imageId:
                    type: string

  /image-to-prompt:
    post:
      tags:
        - Image Tools
      summary: Convert image to prompt
      requestBody:
        required: true
        content:
          multipart/form-data:
            schema:
              type: object
              properties:
                image:
                  type: string
                  format: binary
      responses:
        '200':
          description: Prompt generated
          content:
            application/json:
              schema:
                type: object
                properties:
                  prompt:
                    type: string
                  imageUrl:
                    type: string

  /images:
    get:
      tags:
        - Images
      summary: Get user's images
      security:
        - BearerAuth: []
      parameters:
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: limit
          in: query
          schema:
            type: integer
            default: 20
        - name: filter
          in: query
          schema:
            type: string
            enum: [all, favorites, public]
      responses:
        '200':
          description: Images retrieved
          content:
            application/json:
              schema:
                type: object
                properties:
                  images:
                    type: array
                    items:
                      $ref: '#/components/schemas/Image'
                  pagination:
                    type: object
                    properties:
                      page:
                        type: integer
                      totalPages:
                        type: integer
                      total:
                        type: integer
```

---

## 9. Üçüncü Parti Entegrasyonlar

### 9.1 AI Model Providers

#### 9.1.1 Replicate Integration
```typescript
// config/replicate.ts

import Replicate from 'replicate';

export const replicateClient = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN
});

// Model versions
export const MODELS = {
  FLUX_PRO: 'black-forest-labs/flux-1.1-pro',
  FLUX_DEV: 'black-forest-labs/flux-dev',
  FLUX_SCHNELL: 'black-forest-labs/flux-schnell',
  ESRGAN: 'nightmareai/real-esrgan',
  REMBG: 'cjwbw/rembg',
  STABLE_VIDEO: 'stability-ai/stable-video-diffusion'
};
```

#### 9.1.2 OpenAI Integration (Vision API)
```typescript
// config/openai.ts

import OpenAI from 'openai';

export const openaiClient = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});
```

### 9.2 Payment Integration

#### 9.2.1 Stripe Setup
```typescript
// config/stripe.ts

import Stripe from 'stripe';

export const stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16'
});

// Credit packages
export const CREDIT_PACKAGES = [
  {
    id: 'starter',
    name: 'Starter Pack',
    credits: 100,
    price: 999, // $9.99 in cents
    priceId: process.env.STRIPE_PRICE_STARTER
  },
  {
    id: 'standard',
    name: 'Standard Pack',
    credits: 500,
    price: 3999, // $39.99
    priceId: process.env.STRIPE_PRICE_STANDARD
  },
  {
    id: 'professional',
    name: 'Professional Pack',
    credits: 2000,
    price: 12999, // $129.99
    priceId: process.env.STRIPE_PRICE_PROFESSIONAL
  }
];
```

#### 9.2.2 Payment Controller
```typescript
// controllers/payment.controller.ts

import { Request, Response } from 'express';
import { stripeClient, CREDIT_PACKAGES } from '@/config/stripe';
import { creditService } from '@/services/credit.service';

export class PaymentController {
  
  async createCheckoutSession(req: Request, res: Response) {
    try {
      const { packageId } = req.body;
      const userId = req.user.id;

      const package = CREDIT_PACKAGES.find(p => p.id === packageId);
      if (!package) {
        return res.status(400).json({ message: 'Invalid package' });
      }

      const session = await stripeClient.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price: package.priceId,
            quantity: 1
          }
        ],
        mode: 'payment',
        success_url: `${process.env.FRONTEND_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${process.env.FRONTEND_URL}/pricing`,
        metadata: {
          userId,
          packageId,
          credits: package.credits.toString()
        }
      });

      res.json({ sessionId: session.id });

    } catch (error) {
      console.error('Payment error:', error);
      res.status(500).json({ message: 'Payment failed' });
    }
  }

  async handleWebhook(req: Request, res: Response) {
    const sig = req.headers['stripe-signature'];

    try {
      const event = stripeClient.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );

      if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        const { userId, credits } = session.metadata;

        // Add credits to user
        await creditService.addCredits(
          userId,
          parseInt(credits),
          'credit_purchase'
        );
      }

      res.json({ received: true });

    } catch (error) {
      console.error('Webhook error:', error);
      res.status(400).send(`Webhook Error: ${error.message}`);
    }
  }
}
```

### 9.3 Storage Integration

#### 9.3.1 AWS S3 Configuration
```typescript
// config/aws.ts

import { S3Client } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';

export const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

export const BUCKETS = {
  IMAGES: process.env.AWS_S3_IMAGES_BUCKET,
  VIDEOS: process.env.AWS_S3_VIDEOS_BUCKET,
  TEMP: process.env.AWS_S3_TEMP_BUCKET
};
```

#### 9.3.2 Storage Service
```typescript
// services/storage.service.ts

import { PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { s3Client, BUCKETS } from '@/config/aws';
import { v4 as uuidv4 } from 'uuid';

export class StorageService {
  
  async uploadPermanent(buffer: Buffer, key: string): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: BUCKETS.IMAGES,
      Key: key,
      Body: buffer,
      ContentType: 'image/png',
      ACL: 'public-read'
    });

    await s3Client.send(command);

    return `https://${BUCKETS.IMAGES}.s3.amazonaws.com/${key}`;
  }

  async uploadTemp(buffer: Buffer, expiryDays: number = 7): Promise<string> {
    const key = `temp/${uuidv4()}.png`;
    
    const command = new PutObjectCommand({
      Bucket: BUCKETS.TEMP,
      Key: key,
      Body: buffer,
      ContentType: 'image/png',
      Expires: new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000)
    });

    await s3Client.send(command);

    return `https://${BUCKETS.TEMP}.s3.amazonaws.com/${key}`;
  }

  async delete(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: BUCKETS.IMAGES,
      Key: key
    });

    await s3Client.send(command);
  }
}

export const storageService = new StorageService();
```

### 9.4 Email Service

#### 9.4.1 SendGrid Integration
```typescript
// services/email.service.ts

import sgMail from '@sendgrid/mail';

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

export class EmailService {
  
  async sendVerificationEmail(email: string, token: string) {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

    await sgMail.send({
      to: email,
      from: process.env.SENDGRID_FROM_EMAIL,
      subject: 'Verify your Flux AI account',
      html: `
        <h1>Welcome to Flux AI!</h1>
        <p>Please verify your email address by clicking the link below:</p>
        <a href="${verificationUrl}">Verify Email</a>
        <p>This link will expire in 24 hours.</p>
      `
    });
  }

  async sendPasswordResetEmail(email: string, token: string) {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    await sgMail.send({
      to: email,
      from: process.env.SENDGRID_FROM_EMAIL,
      subject: 'Reset your Flux AI password',
      html: `
        <h1>Password Reset Request</h1>
        <p>Click the link below to reset your password:</p>
        <a href="${resetUrl}">Reset Password</a>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `
    });
  }

  async sendCreditPurchaseConfirmation(email: string, credits: number, amount: number) {
    await sgMail.send({
      to: email,
      from: process.env.SENDGRID_FROM_EMAIL,
      subject: 'Credit Purchase Confirmation',
      html: `
        <h1>Thank you for your purchase!</h1>
        <p>You have successfully purchased ${credits} credits for $${amount / 100}.</p>
        <p>Your new credit balance is now available in your account.</p>
      `
    });
  }
}

export const emailService = new EmailService();
```

### 9.5 Analytics Integration

#### 9.5.1 Google Analytics 4
```typescript
// utils/analytics.ts

export const trackEvent = (eventName: string, params?: Record<string, any>) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, params);
  }
};

export const trackPageView = (url: string) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', process.env.NEXT_PUBLIC_GA_ID, {
      page_path: url
    });
  }
};

// Common events
export const analyticsEvents = {
  imageGenerated: (model: string, credits: number) => {
    trackEvent('image_generated', { model, credits });
  },
  creditPurchased: (package: string, amount: number) => {
    trackEvent('credit_purchased', { package, value: amount });
  },
  userSignup: (method: string) => {
    trackEvent('sign_up', { method });
  }
};
```

---

## 10. Güvenlik ve Authentication

### 10.1 JWT Implementation
```typescript
// utils/jwt.ts

import jwt from 'jsonwebtoken';

const ACCESS_TOKEN_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_TOKEN_SECRET = process.env.JWT_REFRESH_SECRET;

export const generateAccessToken = (userId: string): string => {
  return jwt.sign(
    { userId, type: 'access' },
    ACCESS_TOKEN_SECRET,
    { expiresIn: '15m' }
  );
};

export const generateRefreshToken = (userId: string): string => {
  return jwt.sign(
    { userId, type: 'refresh' },
    REFRESH_TOKEN_SECRET,
    { expiresIn: '7d' }
  );
};

export const verifyAccessToken = (token: string) => {
  return jwt.verify(token, ACCESS_TOKEN_SECRET);
};

export const verifyRefreshToken = (token: string) => {
  return jwt.verify(token, REFRESH_TOKEN_SECRET);
};
```

### 10.2 Authentication Middleware
```typescript
// middleware/auth.middleware.ts

import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '@/utils/jwt';
import { prisma } from '@/config/database';

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token) as { userId: string };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    req.user = user;
    next();

  } catch (error) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    next();
  };
};
```

### 10.3 Rate Limiting
```typescript
// middleware/rateLimit.middleware.ts

import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { redisClient } from '@/config/redis';

// General API rate limit
export const apiLimiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:api:'
  }),
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests, please try again later.'
});

// Image generation rate limit
export const generationLimiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:gen:'
  }),
  windowMs: 60 * 1000, // 1 minute
  max: 5, // 5 generations per minute
  message: 'Generation rate limit exceeded.'
});

// Auth rate limit (stricter)
export const authLimiter = rateLimit({
  store: new RedisStore({
    client: redisClient,
    prefix: 'rl:auth:'
  }),
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many authentication attempts.'
});
```

### 10.4 Input Validation
```typescript
// validators/image.validator.ts

import { z } from 'zod';

export const generateImageSchema = z.object({
  prompt: z.string()
    .min(1, 'Prompt is required')
    .max(1000, 'Prompt too long'),
  
  model: z.enum(['flux-pro', 'flux-dev', 'flux-schnell']),
  
  aspectRatio: z.enum(['1:1', '16:9', '4:3', '9:16', '3:4'])
    .default('1:1'),
  
  negativePrompt: z.string()
    .max(500)
    .optional(),
  
  seed: z.number()
    .int()
    .min(0)
    .max(2147483647)
    .optional(),
  
  safetyTolerance: z.number()
    .int()
    .min(1)
    .max(6)
    .default(2)
});

export const validateGenerateImage = (data: unknown) => {
  return generateImageSchema.parse(data);
};
```

### 10.5 CORS Configuration
```typescript
// config/cors.ts

import cors from 'cors';

export const corsOptions = {
  origin: process.env.NODE_ENV === 'production'
    ? [
        'https://fluxai.pro',
        'https://www.fluxai.pro'
      ]
    : ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

export const corsMiddleware = cors(corsOptions);
```

---

## 11. Geliştirme Roadmap

### 11.1 MVP Phase (2-3 Months)

#### Sprint 1-2: Foundation (Weeks 1-4)
**Backend:**
- [ ] Project setup ve boilerplate
- [ ] Database schema ve migrations
- [ ] Authentication sistemi (JWT)
- [ ] User CRUD operations
- [ ] Credit sistemi temel implementasyonu

**Frontend:**
- [ ] Project setup (React + TypeScript + Vite)
- [ ] Design system ve component library
- [ ] Layout components (Header, Footer, Sidebar)
- [ ] Authentication pages (Login, Register)
- [ ] Routing setup

**DevOps:**
- [ ] Docker containerization
- [ ] Development environment setup
- [ ] CI/CD pipeline (GitHub Actions)

#### Sprint 3-4: Core Features (Weeks 5-8)
**Backend:**
- [ ] Replicate API entegrasyonu
- [ ] Image generation endpoint
- [ ] Job queue sistemi (Bull/RabbitMQ)
- [ ] Worker nodes implementasyonu
- [ ] S3 storage entegrasyonu

**Frontend:**
- [ ] Image generator interface
- [ ] Model selector component
- [ ] Generation progress tracker
- [ ] Image gallery / history
- [ ] Credit balance display

#### Sprint 5-6: Image to Prompt (Weeks 9-12)
**Backend:**
- [ ] Vision AI entegrasyonu (GPT-4V/CLIP)
- [ ] Image upload ve processing
- [ ] Prompt generation algoritması
- [ ] Temp storage management

**Frontend:**
- [ ] Image upload component (drag & drop)
- [ ] Image to prompt interface
- [ ] Prompt editor
- [ ] Direct integration ile generator

### 11.2 Beta Phase (1-2 Months)

#### Sprint 7: Enhancement Tools (Weeks 13-14)
- [ ] Image upscaler entegrasyonu
- [ ] Background removal tool
- [ ] Basic image editing features
- [ ] Batch download functionality

#### Sprint 8: User Experience (Weeks 15-16)
- [ ] Dashboard ve analytics
- [ ] User preferences
- [ ] Favorite/collection system
- [ ] Search ve filter functionality

#### Sprint 9: Payment & Monetization (Weeks 17-18)
- [ ] Stripe entegrasyonu
- [ ] Credit packages
- [ ] Payment flow
- [ ] Invoice system
- [ ] Subscription management

#### Sprint 10: Testing & Optimization (Weeks 19-20)
- [ ] Performance optimization
- [ ] Load testing
- [ ] Security audit
- [ ] Bug fixes
- [ ] User acceptance testing

### 11.3 Launch Phase (1 Month)

#### Sprint 11: Pre-Launch (Weeks 21-22)
- [ ] Marketing website
- [ ] Documentation
- [ ] Tutorial videos
- [ ] Community guidelines
- [ ] Terms of service & Privacy policy

#### Sprint 12: Launch (Weeks 23-24)
- [ ] Soft launch (limited beta)
- [ ] Monitoring ve error tracking
- [ ] User feedback collection
- [ ] Hot fixes
- [ ] Public launch

### 11.4 Post-Launch Features (3-6 Months)

#### Phase 1: Advanced Features
- [ ] Video generation (Text-to-Video, Image-to-Video)
- [ ] Flux Kontext (unified editor)
- [ ] Advanced editing tools (Inpainting, Canny, etc.)
- [ ] Character consistency features

#### Phase 2: Community & Social
- [ ] Public showcase/gallery
- [ ] Like ve comment system
- [ ] User profiles
- [ ] Following system
- [ ] Leaderboards

#### Phase 3: API & Integrations
- [ ] Public API
- [ ] API documentation
- [ ] Webhooks
- [ ] Third-party integrations
- [ ] Plugin system

#### Phase 4: Mobile
- [ ] Mobile app (React Native)
- [ ] iOS release
- [ ] Android release
- [ ] Mobile-specific features

#### Phase 5: Enterprise
- [ ] Team workspaces
- [ ] Admin panel
- [ ] Usage analytics
- [ ] White-label solution
- [ ] Custom models

---

## 12. Maliyet Analizi

### 12.1 Geliştirme Maliyetleri

#### 12.1.1 İnsan Kaynakları (3-4 Aylık MVP)
```
Tam Zamanlı Ekip:
- 2x Full-Stack Developer: $10,000/ay x 4 = $40,000
- 1x UI/UX Designer: $5,000/ay x 3 = $15,000
- 1x DevOps Engineer: $7,000/ay x 2 = $14,000
- 1x Project Manager (Part-time): $3,000/ay x 4 = $12,000

TOPLAM İNSAN KAYNAĞI: ~$81,000

Alternatif (Freelance/Outsource):
- Freelance developerlar: $40-60/saat
- MVP için tahmini 800-1000 saat
- TOPLAM: $32,000 - $60,000
```

#### 12.1.2 Lisanslar ve Araçlar
```
Geliştirme Araçları (Yıllık):
- GitHub Pro Team: $44/ay = $528/yıl
- Figma Professional: $12/kullanıcı/ay x 3 = $432/yıl
- Postman Team: $25/kullanıcı/ay x 3 = $900/yıl
- JetBrains All Products: $249/kullanıcı/yıl x 3 = $747/yıl

TOPLAM ARAÇLAR: ~$2,607/yıl
```

### 12.2 İnfrastruktur Maliyetleri

#### 12.2.1 Hosting ve Cloud (Aylık)
```
AWS/DigitalOcean:
- Application Servers (2x): $40/ay
- Database (PostgreSQL): $15/ay
- Redis Cache: $10/ay
- Load Balancer: $20/ay
- CDN (CloudFlare Pro): $20/ay

TOPLAM HOSTING: ~$105/ay = $1,260/yıl
```

#### 12.2.2 AI Model API Maliyetleri
```
Replicate (Pay-per-use):
- FLUX.1 Pro: ~$0.055/image
- FLUX.1 Dev: ~$0.025/image
- FLUX.1 Schnell: ~$0.003/image

OpenAI (Vision API):
- GPT-4 Vision: ~$0.01-0.03/image

Tahmini Aylık (1000 generation):
- $50 - $200/ay (kullanıma göre değişir)

ÖNEMLİ: Bu maliyet kullanıcılar tarafından karşılanır (kredi sistemi)
```

#### 12.2.3 Storage Maliyetleri
```
AWS S3:
- Storage: $0.023/GB/ay
- Requests: $0.005/1000 GET
- Data Transfer: $0.09/GB

Cloudinary (Alternatif):
- Free Plan: 25 GB storage, 25 GB bandwidth
- Plus Plan: $99/ay (99 GB storage)

Tahmini: $20-50/ay
```

#### 12.2.4 Diğer Servisler
```
Aylık Maliyetler:
- Email Service (SendGrid): $15/ay
- Payment Processing (Stripe): %2.9 + $0.30/transaction
- Monitoring (Sentry): $26/ay
- Analytics (Mixpanel): $25/ay
- Domain ve SSL: $15/ay

TOPLAM: ~$81/ay = $972/yıl
```

### 12.3 Operasyonel Maliyetler (Yıllık)

```
Marketing ve Satış:
- Digital Marketing: $12,000/yıl
- Content Creation: $6,000/yıl
- SEO/SEM: $8,000/yıl

Müşteri Desteği:
- Support Software (Intercom): $79/ay = $948/yıl
- Part-time Support: $2,000/ay = $24,000/yıl

Legal:
- Terms of Service: $2,000
- Privacy Policy: $1,500
- Business Registration: $500

TOPLAM OPERASYONEL: ~$54,948/yıl
```

### 12.4 Toplam Maliyet Özeti

#### İlk Yıl (MVP + Launch)
```
Geliştirme: $81,000
Araçlar ve Lisanslar: $2,607
İnfrastruktur: $2,232 (hosting + storage + servisler)
Operasyonel: $54,948

TOPLAM İLK YIL: ~$140,787

NOT: AI API maliyetleri kullanıcılar tarafından karşılanır (kredi sistemi)
```

#### Aylık İşletme Maliyeti (Post-MVP)
```
Hosting ve Cloud: $186
Servisler: $81
Support: $2,000
Marketing: $2,000

TOPLAM AYLIK: ~$4,267
```

### 12.5 Revenue Projections

#### Pricing Strategy
```
Credit Packages:
- Starter (100 credits): $9.99
- Standard (500 credits): $39.99
- Professional (2000 credits): $129.99

Conversion Assumptions:
- 1000 aktif kullanıcı/ay
- %10 paid conversion rate = 100 paying users
- Ortalama basket: $40

AYLIK GELIR: $4,000
YILLIK GELIR: $48,000

Break-even Point: ~35 aylık paying kullanıcı ile operasyonel maliyetler karşılanır
```

### 12.6 Ölçeklenme Maliyetleri

#### 10,000 Aktif Kullanıcı Senaryosu
```
İnfrastruktur:
- Application Servers: $200/ay (auto-scaling)
- Database: $100/ay (read replicas)
- Cache: $50/ay
- CDN: $100/ay
- AI API: Kullanıcılardan karşılanır

Ek İnsan Kaynağı:
- 1x Backend Developer: $8,000/ay
- 2x Customer Support: $4,000/ay

TOPLAM: ~$12,450/ay

Tahmini Gelir (10K kullanıcı, %10 conversion):
- 1000 paying users x $40 = $40,000/ay
- NET: $40,000 - $12,450 = $27,550/ay profit
```

---

## 13. Risk Analizi ve Mitigation

### 13.1 Teknik Riskler

#### Risk 1: AI Model API Downtime
**Olasılık:** Orta
**Etki:** Yüksek
**Mitigation:**
- Multiple AI provider entegrasyonu (failover)
- Queue retry mekanizması
- Status page ile kullanıcı bilgilendirme
- Credits otomatik refund

#### Risk 2: High Generation Costs
**Olasılık:** Yüksek
**Etki:** Yüksek
**Mitigation:**
- Dynamic pricing model
- Model tier'larına göre maliyet optimizasyonu
- Bulk discounts
- Cache mekanizması (benzer prompt'lar)

#### Risk 3: Scalability Issues
**Olasılık:** Orta
**Etki:** Yüksek
**Mitigation:**
- Microservices architecture
- Horizontal scaling capability
- Load balancing
- CDN kullanımı
- Database sharding (gelecek)

### 13.2 Business Risks

#### Risk 1: Market Competition
**Olasılık:** Yüksek
**Etki:** Orta
**Mitigation:**
- Unique features (Image to Prompt, Kontext)
- Superior UX
- Competitive pricing
- Community building
- Fast iteration

#### Risk 2: Regulatory Changes (AI)
**Olasılık:** Orta
**Etki:** Yüksek
**Mitigation:**
- Legal compliance monitoring
- Terms of Service flexibility
- NSFW content filtering
- Copyright protection measures

#### Risk 3: Payment Fraud
**Olasılık:** Orta
**Etki:** Orta
**Mitigation:**
- Stripe fraud protection
- Rate limiting
- User verification
- Suspicious activity monitoring

### 13.3 Security Risks

#### Risk 1: Data Breach
**Olasılık:** Düşük
**Etki:** Kritik
**Mitigation:**
- Encryption at rest ve in transit
- Regular security audits
- Penetration testing
- GDPR compliance
- Incident response plan

#### Risk 2: Account Takeover
**Olasılık:** Orta
**Etki:** Yüksek
**Mitigation:**
- JWT with short expiry
- 2FA (future feature)
- IP rate limiting
- Suspicious login detection

#### Risk 3: API Abuse
**Olasılık:** Yüksek
**Etki:** Orta
**Mitigation:**
- Rate limiting (multi-tier)
- API key rotation
- Usage monitoring
- Automated ban system

---

## 14. Sonuç ve Öneriler

### 14.1 MVP Önceliklendirmesi

**Phase 1 - Must Have (MVP Launch):**
1. ✅ User authentication
2. ✅ Image to Prompt generator
3. ✅ Text to Image generation (3 FLUX models)
4. ✅ Credit system
5. ✅ Payment integration
6. ✅ Image history/dashboard
7. ✅ Basic admin panel

**Phase 2 - Should Have (Post-MVP):**
1. Image upscaler
2. Background removal
3. Community showcase
4. Video generation
5. Advanced editing tools

**Phase 3 - Nice to Have (Future):**
1. API access
2. Mobile apps
3. Team features
4. White-label solution

### 14.2 Teknik Stack Önerileri

**Önerilen Stack:**
- Frontend: React 18 + TypeScript + Vite + Tailwind CSS
- Backend: Node.js + Express + TypeScript + Prisma
- Database: PostgreSQL + Redis
- Storage: AWS S3 + Cloudinary CDN
- AI: Replicate (FLUX models) + OpenAI (Vision)
- Payment: Stripe
- Hosting: AWS / DigitalOcean
- Monitoring: Sentry + Prometheus

**Alternatif Stack (Daha Hızlı MVP):**
- Frontend: Next.js 14 (App Router)
- Backend: Next.js API Routes + tRPC
- Database: Supabase (PostgreSQL + Auth + Storage)
- AI: Same (Replicate + OpenAI)

### 14.3 Geliştirme Approach

**Önerilen Yaklaşım:**
1. **Agile/Scrum**: 2 haftalık sprint'ler
2. **CI/CD**: Automated testing ve deployment
3. **Documentation**: Swagger/OpenAPI
4. **Code Review**: Pull request bazlı
5. **Testing**: Unit + Integration + E2E

### 14.4 Launch Strategy

**Soft Launch (Week 21-22):**
- Beta test grubu (100-200 kullanıcı)
- Free credits (500 credits/user)
- Feedback collection
- Bug fixes
- Performance tuning

**Public Launch (Week 23-24):**
- Product Hunt launch
- Social media campaign
- Influencer partnerships
- Press release
- Free tier (100 credits)

### 14.5 Success Metrics (KPIs)

**User Metrics:**
- Monthly Active Users (MAU)
- Daily Active Users (DAU)
- User Retention Rate
- Conversion Rate (Free to Paid)

**Business Metrics:**
- Monthly Recurring Revenue (MRR)
- Customer Lifetime Value (CLV)
- Customer Acquisition Cost (CAC)
- Churn Rate

**Product Metrics:**
- Average Images Generated per User
- Credit Usage per User
- Generation Success Rate
- Average Generation Time

**Target (6 Months Post-Launch):**
- 10,000 MAU
- 1,000 Paying Users
- $40,000 MRR
- 95%+ Generation Success Rate
- <10s Average Generation Time

---

## 15. Ek Kaynaklar

### 15.1 Useful Links
- Replicate Docs: https://replicate.com/docs
- FLUX Models: https://blackforestlabs.ai/
- Stripe Docs: https://stripe.com/docs
- Prisma Docs: https://www.prisma.io/docs
- AWS S3 Docs: https://docs.aws.amazon.com/s3/

### 15.2 Competitor Analysis
- Midjourney: https://midjourney.com
- Leonardo AI: https://leonardo.ai
- Freepik AI: https://www.freepik.com/ai
- Runway ML: https://runwayml.com

### 15.3 Design Inspiration
- Dribbble: https://dribbble.com/tags/ai
- Awwwards: https://www.awwwards.com/
- Behance: https://www.behance.net/

---

**Doküman Versiyonu:** 1.0
**Son Güncelleme:** 2024
**Hazırlayan:** Claude AI Assistant
**Durum:** DRAFT - MVP Planning Phase

---

Bu MVP dokümanı, Flux AI Pro platformunun baştan sona geliştirilmesi için gereken tüm teknik ve işletme detaylarını içermektedir. Gerçek dünya uygulamasında bazı detaylar değişebilir ve iterasyon gerektirebilir.
