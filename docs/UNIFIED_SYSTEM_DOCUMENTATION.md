# FLUX AI PRO - UNIFIED SYSTEM DOCUMENTATION
## Gelişmiş Prompt Builder & AI İçerik Üretim Platformu

**Versiyon:** 2.0 (Unified System)
**Tarih:** 2025
**Proje Tanımı:** FluxAI görsel üretim platformu ile gelişmiş scene-based prompt builder'ın entegre edilmiş kapsamlı sistemi

---

## 📋 İÇİNDEKİLER

1. [Sistem Genel Bakış](#1-sistem-genel-bakış)
2. [Birleşik Özellikler](#2-birleşik-özellikler)
3. [Teknik Mimari](#3-teknik-mimari)
4. [Frontend Yapısı](#4-frontend-yapısı)
5. [Backend Yapısı](#5-backend-yapısı)
6. [Veritabanı Tasarımı](#6-veritabanı-tasarımı)
7. [API Endpoints](#7-api-endpoints)
8. [Entegrasyonlar](#8-entegrasyonlar)
9. [Geliştirme Roadmap](#9-geliştirme-roadmap)

---

## 1. Sistem Genel Bakış

### 1.1 Platform Tanımı

**FLUX AI PRO**, yapay zeka destekli profesyonel görsel ve video içerik üretim platformudur. Platform, gelişmiş sahne tabanlı prompt oluşturma aracı ile çoklu AI sağlayıcı desteğini birleştirerek kullanıcılara maksimum esneklik ve kontrol sağlar.

### 1.2 Ana Değer Önerisi

- 🎨 **Advanced Prompt Builder** - Sinematografi kurallarına dayalı sahne tabanlı prompt oluşturma
- ⚡ **Multi-Provider Support** - Midjourney, FLUX, Gemini, Kling, Nano Banana desteği
- 🔄 **Image to Prompt & Prompt to Image** - İki yönlü dönüşüm
- 🎬 **Cinematic Scene Builder** - HDRI, PBR materyal, kamera ayarları
- 💰 **Flexible Credit System** - Kredi bazlı esnek fiyatlandırma
- 🌐 **Multi-language Support** - Türkçe dahil çoklu dil desteği

### 1.3 Hedef Kitle

- 🎨 Profesyonel dijital sanatçılar
- 🎬 Sinematografi ve konsept artist'ler
- 🏗️ Mimari görselleştirme uzmanları
- 📱 Sosyal medya içerik üreticileri
- 🎮 Oyun geliştiriciler
- 🏢 Pazarlama ve reklam ajansları

---

## 2. Birleşik Özellikler

### 2.1 Core Features (MVP)

#### 2.1.1 Advanced Prompt Builder ⭐

**Öncelik:** YÜKSEK - Sistemin kalbi

**Özellikler:**
- Scene-based prompt construction
- Multi-provider format support (Midjourney, FLUX, Gemini, Kling, Generic)
- Real-time prompt preview
- Template/Preset system
- Export/Import functionality
- Sinematografi kuralları rehberliği

**Sahne Bileşenleri:**

```typescript
interface SceneConfig {
  // Temel Sahne
  title: string;
  category: 'desert' | 'city' | 'forest' | 'interior' | 'exterior' | 'space' | 'other';
  description: string;

  // Çevre & Atmosfer
  environment: {
    weather: 'clear' | 'overcast' | 'storm' | 'fog' | 'sandstorm';
    timeOfDay: 'sunrise' | 'golden_hour' | 'noon' | 'blue_hour' | 'night';
    atmosphere: string[]; // ['dystopian', 'cinematic', 'realistic']
    hdriPreset?: string; // Poly Haven HDRI seçimi
  };

  // Işıklandırma
  lighting: {
    type: 'soft' | 'hard' | 'backlit' | 'rim' | 'three_point';
    sources: string[]; // ['sun', 'neon', 'street_lamps']
    temperature: 'warm' | 'neutral' | 'cool';
    colorTemp?: number; // 3000-6500K
    intensity?: number;
  };

  // Kamera Ayarları
  camera: {
    angle: 'eye_level' | 'low_angle' | 'high_angle' | 'bird_view' | 'dutch';
    lensMm: number; // 24, 28, 35, 50, 85, 135
    aspectRatio: '1:1' | '9:16' | '16:9' | '4:3' | '3:2';
    composition: 'rule_of_thirds' | 'golden_ratio' | 'centered' | 'symmetrical';
    dof?: number; // Depth of field
  };

  // Ana Objeler
  subjects: {
    vehicles: Array<{
      type: string;
      model: string;
      count: number;
      position: string;
    }>;
    people: {
      enabled: boolean;
      style?: 'fashion' | 'explorer' | 'worker' | 'crowd';
      pose?: 'close_up' | 'full_body' | 'distant';
      count?: number;
    };
    buildings: {
      type: string[]; // ['brutalist', 'modern', 'traditional']
      density: 'low' | 'medium' | 'dense';
    };
    extraObjects: string[];
  };

  // Stil & Referanslar
  style: {
    references: string[]; // ['Dune 2024', 'Blade Runner 2049']
    colorPalette: 'muted' | 'pastel' | 'high_contrast' | 'monochrome' | 'teal_orange';
    look: string[]; // ['photorealistic', 'cinematic', 'analog_film']
    materials?: string[]; // PBR materyal referansları
  };

  // Negatif Prompt
  negative: {
    text: string;
    presets?: string[]; // Hazır negatif preset'ler
  };

  // Provider Özel Ayarlar
  advanced: {
    midjourney?: {
      stylize: number; // 0-1000
      weird: number; // 0-3000
      chaos: number; // 0-100
      quality: number; // 0.25, 0.5, 1
      version: string; // 'v6', 'v7'
    };
    flux?: {
      model: 'pro' | 'dev' | 'schnell';
      guidance_scale: number;
      num_inference_steps: number;
      safety_tolerance: number; // 1-6
      seed?: number;
    };
    kling?: {
      duration: number;
      motion_level: 'low' | 'medium' | 'high';
      camera_movement: string;
    };
  };
}
```

#### 2.1.2 Image to Prompt Generator ⭐

**Mevcut Durum:** Aktif ve çalışır durumda + Gelişmiş entegrasyon

**Özellikler:**
- Vision AI ile otomatik prompt analizi (GPT-4 Vision, CLIP, LLaVA)
- Düzenlenebilir prompt çıktısı
- Doğrudan Advanced Prompt Builder'a aktarma
- Sinematografi öğelerini otomatik tespit:
  - Kamera açısı tespiti (CineScale2 dataset)
  - Işık analizi
  - Kompozisyon analizi
  - Stil ve renk paleti çıkarımı

**Enhanced Flow:**
```
1. Kullanıcı görseli yükler
2. AI görseli analiz eder
3. Sinematografi öğeleri tespit edilir
4. Scene-based config oluşturulur
5. Advanced Prompt Builder'da açılır (düzenlenebilir)
6. İstenirse farklı provider'a dönüştürülür
7. Generate veya export
```

#### 2.1.3 AI Image Generator (Multi-Provider)

**Desteklenen Provider'lar:**

**a) FLUX Models (Primary)**
- FLUX.1 Pro (20 kredi) - En yüksek kalite
- FLUX.1 Dev (10 kredi) - Dengeli performans
- FLUX.1 Schnell (1 kredi) - Hızlı üretim
- FLUX 1.1 Pro Ultra - Premium kalite

**b) Midjourney (External)**
- Prompt export
- Parameter optimization
- Style transfer

**c) Other Providers**
- Gemini
- Nano Banana
- Kling AI
- Generic/Custom endpoints

**Provider Switching:**
- Aynı scene config ile farklı provider'lara prompt üret
- Provider-specific parametreleri otomatik optimize et
- Batch generation (çoklu provider'da aynı anda)

#### 2.1.4 Cinematic Data Integration ⭐

**HDRI Entegrasyonu:**
- Poly Haven API entegrasyonu
- AmbientCG API entegrasyonu
- Zaman dilimi bazlı otomatik HDRI seçimi
- Gerçek gökyüzü koşullarıyla eşleşme

**PBR Materyal Kütüphanesi:**
- AmbientCG materyalleri (2000+ asset)
- Poly Haven textures (1000+ asset)
- ShareTextures integration
- Kategori bazlı filtreleme (taş, metal, ahşap, kumaş, su)

**Kamera & Kompozisyon Referansları:**
- ShotDeck film frame database integration
- CineScale2 dataset (kamera açısı eğitimi)
- ShotBench/ShotQA (sinematografi benchmark)
- MovieNet (sahne segmentasyon)

**Prompt Database:**
- PromptHero API integration
- PromptLibrary.org scraping
- Community-driven prompt koleksiyonu
- Auto-complete & suggestions

#### 2.1.5 Template & Preset System

**Preset Türleri:**

**Scene Templates:**
```javascript
const presets = {
  "dune_desert_hotel": {
    name: "Dune 2 Desert Luxury Hotel",
    category: "exterior",
    scene: {
      description: "brutalist luxury desert hotel with massive concrete structures",
      category: "desert"
    },
    environment: {
      weather: "clear",
      timeOfDay: "golden_hour",
      atmosphere: ["dystopian", "cinematic"],
      hdriPreset: "poly_haven_desert_sunset"
    },
    lighting: {
      type: "hard",
      sources: ["sun", "architectural_lights"],
      temperature: "warm",
      colorTemp: 5500
    },
    camera: {
      angle: "low_angle",
      lensMm: 28,
      aspectRatio: "9:16",
      composition: "rule_of_thirds"
    },
    // ... devamı
  },

  "cyberpunk_night_city": {
    name: "Cyberpunk Night Street",
    // ...
  },

  "stranger_things_istanbul": {
    name: "Stranger Things Style Istanbul",
    // ...
  }
};
```

**Quick Presets:**
- Lighting presets (Golden Hour, Blue Hour, Neon Night)
- Camera presets (Cinematic, Portrait, Landscape)
- Style presets (Film Noir, Sci-Fi, Fantasy)

#### 2.1.6 Video Generation Tools

**Text-to-Video:**
- Prompt Builder'dan direkt video prompt
- Cinematic camera movement kontrolü
- Duration & motion level ayarları

**Image-to-Video:**
- Generated image → animated video
- Smooth transitions
- Consistent character support

**Provider Support:**
- Kling AI (primary)
- Future: Runway, Pika, Stable Video Diffusion

#### 2.1.7 Credit & Payment System

**Credit Pricing:**
```
FLUX.1 Schnell:    1 credit/image
FLUX.1 Dev:       10 credits/image
FLUX.1 Pro:       20 credits/image
FLUX 1.1 Ultra:   30 credits/image
Video (Kling):    50 credits/video
Upscaling:         5 credits/operation
Background Removal: 3 credits/operation
```

**Packages:**
```
Starter:      100 credits - $9.99
Standard:     500 credits - $39.99
Professional: 2000 credits - $129.99
Enterprise:   Custom pricing
```

### 2.2 Advanced Features (Post-MVP)

#### 2.2.1 AI-Powered Scene Suggestions
- Otomatik sahne tamamlama
- Eksik öğeleri tespit ve öneri
- Stil tutarlılığı kontrolü

#### 2.2.2 Collaborative Workspaces
- Takım şablonları
- Shared prompt library
- Version control

#### 2.2.3 API Access
- RESTful API
- Webhook support
- Batch processing

#### 2.2.4 Mobile Apps
- iOS & Android
- Cross-platform sync
- Offline template editing

---

## 3. Teknik Mimari

### 3.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      CLIENT LAYER                            │
│  ┌──────────────┐  ┌─────────────┐  ┌──────────────────┐   │
│  │   Web App    │  │ Mobile Apps │  │  API Clients     │   │
│  │ (React+Vite) │  │(React Native│  │  (Future)        │   │
│  └──────────────┘  └─────────────┘  └──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    CDN & STATIC ASSETS                       │
│     Cloudflare / AWS CloudFront                              │
│     - Images, Videos, Static Files                           │
│     - HDRI Thumbnails, Material Previews                     │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                     API GATEWAY                              │
│     Nginx / AWS ALB                                          │
│     - Rate Limiting                                          │
│     - Authentication                                         │
│     - Request Routing                                        │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                   BACKEND SERVICES                           │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │Auth Service │  │Prompt Builder│  │ Image Generation │   │
│  │             │  │   Service    │  │    Service       │   │
│  └─────────────┘  └──────────────┘  └──────────────────┘   │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │   Payment   │  │     User     │  │     Video        │   │
│  │   Service   │  │   Service    │  │   Generation     │   │
│  └─────────────┘  └──────────────┘  └──────────────────┘   │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │  Template   │  │  Asset Data  │  │   Community      │   │
│  │   Service   │  │   Service    │  │   Service        │   │
│  └─────────────┘  └──────────────┘  └──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    MESSAGE QUEUE                             │
│        RabbitMQ / Bull / AWS SQS                             │
│        - Image Generation Jobs                               │
│        - Video Generation Jobs                               │
│        - Asset Fetching Jobs                                 │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    WORKER NODES                              │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │   Image     │  │    Video     │  │      AI          │   │
│  │   Worker    │  │    Worker    │  │    Worker        │   │
│  └─────────────┘  └──────────────┘  └──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                  EXTERNAL AI SERVICES                        │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │   FLUX API  │  │  GPT-4 Vision│  │   Kling AI       │   │
│  │ (Replicate) │  │   (OpenAI)   │  │                  │   │
│  └─────────────┘  └──────────────┘  └──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                  EXTERNAL DATA SERVICES                      │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │  Poly Haven │  │  AmbientCG   │  │  PromptHero      │   │
│  │     API     │  │     API      │  │      API         │   │
│  └─────────────┘  └──────────────┘  └──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    DATABASE LAYER                            │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │ PostgreSQL  │  │    Redis     │  │    MongoDB       │   │
│  │  (Primary)  │  │   (Cache)    │  │   (Logs/Docs)    │   │
│  └─────────────┘  └──────────────┘  └──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    STORAGE LAYER                             │
│  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │    AWS S3   │  │  Cloudinary  │  │   Backup Store   │   │
│  │  (Images)   │  │    (CDN)     │  │   (Glacier)      │   │
│  └─────────────┘  └──────────────┘  └──────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Technology Stack

#### Frontend Stack
```json
{
  "framework": "React 18 + TypeScript",
  "buildTool": "Vite",
  "stateManagement": "Zustand",
  "routing": "React Router v6",
  "styling": "TailwindCSS 3.x",
  "uiComponents": "Radix UI / shadcn/ui",
  "formHandling": "React Hook Form + Zod",
  "dataFetching": "TanStack Query (React Query)",
  "imageHandling": "react-image-crop, react-dropzone",
  "animations": "Framer Motion",
  "testing": "Vitest + React Testing Library"
}
```

#### Backend Stack
```json
{
  "runtime": "Node.js 20.x LTS",
  "framework": "Express.js / Fastify",
  "language": "TypeScript",
  "authentication": "JWT + Passport.js",
  "validation": "Zod",
  "orm": "Prisma",
  "fileProcessing": "Sharp, FFmpeg",
  "jobQueue": "BullMQ + Redis",
  "caching": "Redis 7.x",
  "documentation": "OpenAPI 3.0",
  "testing": "Jest + Supertest"
}
```

#### Database & Storage
```json
{
  "primary": "PostgreSQL 15.x",
  "cache": "Redis 7.x",
  "documentStore": "MongoDB (optional)",
  "objectStorage": "AWS S3",
  "cdn": "Cloudinary / CloudFlare"
}
```

---

## 4. Frontend Yapısı

### 4.1 Project Structure

```
flux-ai-frontend/
├── public/
│   ├── hdri-thumbnails/
│   ├── material-previews/
│   └── presets/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── prompt-builder/         # 🆕 Advanced Prompt Builder
│   │   │   ├── PromptBuilderLayout.tsx
│   │   │   ├── panels/
│   │   │   │   ├── ScenePanel.tsx
│   │   │   │   ├── EnvironmentPanel.tsx
│   │   │   │   ├── LightingPanel.tsx
│   │   │   │   ├── CameraPanel.tsx
│   │   │   │   ├── SubjectsPanel.tsx
│   │   │   │   ├── StylePanel.tsx
│   │   │   │   ├── NegativePanel.tsx
│   │   │   │   └── AdvancedPanel.tsx
│   │   │   ├── preview/
│   │   │   │   ├── PromptPreview.tsx
│   │   │   │   ├── ProviderSwitcher.tsx
│   │   │   │   └── ParameterSummary.tsx
│   │   │   ├── templates/
│   │   │   │   ├── TemplateList.tsx
│   │   │   │   ├── TemplateSaveModal.tsx
│   │   │   │   └── PresetGallery.tsx
│   │   │   └── assets/             # 🆕 Asset Browser
│   │   │       ├── HDRIBrowser.tsx
│   │   │       ├── MaterialBrowser.tsx
│   │   │       ├── CinemaRefBrowser.tsx
│   │   │       └── PromptSuggestions.tsx
│   │   ├── image-generation/
│   │   │   ├── ImageGenerator.tsx
│   │   │   ├── ModelSelector.tsx
│   │   │   ├── AspectRatioSelector.tsx
│   │   │   └── GenerationProgress.tsx
│   │   ├── image-to-prompt/
│   │   │   ├── ImageUpload.tsx
│   │   │   ├── PromptExtraction.tsx
│   │   │   └── SceneAnalysis.tsx    # 🆕 AI scene analysis
│   │   ├── video/
│   │   │   ├── VideoGenerator.tsx
│   │   │   └── VideoPreview.tsx
│   │   └── common/
│   │       ├── Accordion.tsx
│   │       ├── TagInput.tsx
│   │       ├── NumberSlider.tsx
│   │       └── Toast.tsx
│   ├── hooks/
│   │   ├── usePromptBuilder.ts      # 🆕
│   │   ├── useSceneConfig.ts        # 🆕
│   │   ├── useProviderFormat.ts     # 🆕
│   │   ├── useAssetLibrary.ts       # 🆕
│   │   ├── useImageGeneration.ts
│   │   ├── useAuth.ts
│   │   └── useCredits.ts
│   ├── lib/
│   │   ├── promptBuilder.ts         # 🆕 Core prompt building logic
│   │   ├── providerFormatters/      # 🆕 Provider-specific formatters
│   │   │   ├── midjourney.ts
│   │   │   ├── flux.ts
│   │   │   ├── gemini.ts
│   │   │   ├── kling.ts
│   │   │   └── generic.ts
│   │   ├── scenePresets.ts          # 🆕 Scene template definitions
│   │   ├── cinematographyRules.ts   # 🆕 Cinematography guidelines
│   │   └── assetIntegration.ts      # 🆕 External API integrations
│   ├── store/
│   │   ├── promptConfigStore.ts     # 🆕 Prompt builder state
│   │   ├── templateStore.ts         # 🆕 Template management
│   │   ├── providerStore.ts         # 🆕 Provider selection
│   │   ├── assetStore.ts            # 🆕 Asset library state
│   │   ├── authStore.ts
│   │   └── imageStore.ts
│   ├── types/
│   │   ├── promptBuilder.ts         # 🆕 Prompt builder types
│   │   ├── sceneConfig.ts           # 🆕 Scene configuration types
│   │   ├── providers.ts             # 🆕 Provider types
│   │   ├── assets.ts                # 🆕 Asset types
│   │   └── api.types.ts
│   ├── services/
│   │   ├── api/
│   │   │   ├── promptService.ts     # 🆕
│   │   │   ├── assetService.ts      # 🆕
│   │   │   ├── imageService.ts
│   │   │   ├── authService.ts
│   │   │   └── paymentService.ts
│   │   └── external/                # 🆕 External API clients
│   │       ├── polyHavenClient.ts
│   │       ├── ambientCGClient.ts
│   │       ├── promptHeroClient.ts
│   │       └── shotDeckClient.ts
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── PromptBuilder.tsx        # 🆕 Main prompt builder page
│   │   ├── Generate.tsx
│   │   ├── ImageToPrompt.tsx
│   │   ├── Dashboard.tsx
│   │   └── Pricing.tsx
│   └── App.tsx
├── package.json
├── vite.config.ts
└── tsconfig.json
```

### 4.2 Key Components

#### 4.2.1 Prompt Builder Layout

```typescript
// components/prompt-builder/PromptBuilderLayout.tsx

import React from 'react';
import { ScenePanel } from './panels/ScenePanel';
import { EnvironmentPanel } from './panels/EnvironmentPanel';
// ... other panels
import { PromptPreview } from './preview/PromptPreview';
import { TemplateList } from './templates/TemplateList';
import { ProviderSwitcher } from './preview/ProviderSwitcher';

export const PromptBuilderLayout: React.FC = () => {
  return (
    <div className="grid grid-cols-12 gap-6 h-screen p-6">
      {/* Left Sidebar - Templates & Presets */}
      <aside className="col-span-3 overflow-y-auto">
        <ProviderSwitcher />
        <TemplateList />
        <QuickPresets />
      </aside>

      {/* Main Content - Scene Panels */}
      <main className="col-span-6 overflow-y-auto space-y-4">
        <ScenePanel />
        <EnvironmentPanel />
        <LightingPanel />
        <CameraPanel />
        <SubjectsPanel />
        <StylePanel />
        <NegativePanel />
        <AdvancedPanel />
      </main>

      {/* Right Sidebar - Preview & Export */}
      <aside className="col-span-3 overflow-y-auto">
        <PromptPreview />
        <ExportOptions />
        <ParameterSummary />
      </aside>
    </div>
  );
};
```

#### 4.2.2 Scene Panel Example

```typescript
// components/prompt-builder/panels/ScenePanel.tsx

import React from 'react';
import { useSceneConfig } from '@/hooks/useSceneConfig';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

export const ScenePanel: React.FC = () => {
  const { config, updateScene } = useSceneConfig();

  return (
    <Accordion type="single" collapsible defaultValue="scene">
      <AccordionItem value="scene">
        <AccordionTrigger>
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">🎬 Scene & Concept</span>
          </div>
        </AccordionTrigger>
        <AccordionContent>
          <div className="space-y-4 p-4">
            {/* Scene Title */}
            <div>
              <label className="text-sm font-medium">Scene Title</label>
              <Input
                value={config.scene.title}
                onChange={(e) => updateScene({ title: e.target.value })}
                placeholder="e.g., Desert Luxury Hotel"
              />
            </div>

            {/* Category */}
            <div>
              <label className="text-sm font-medium">Category</label>
              <Select
                value={config.scene.category}
                onValueChange={(value) => updateScene({ category: value })}
              >
                <option value="desert">Desert</option>
                <option value="city">City / Urban</option>
                <option value="forest">Forest / Nature</option>
                <option value="interior">Interior</option>
                <option value="exterior">Exterior</option>
                <option value="space">Space / Sci-Fi</option>
                <option value="other">Other</option>
              </Select>
            </div>

            {/* Description */}
            <div>
              <label className="text-sm font-medium">Scene Description</label>
              <Textarea
                value={config.scene.description}
                onChange={(e) => updateScene({ description: e.target.value })}
                placeholder="Describe the main concept of your scene..."
                rows={4}
              />
            </div>
          </div>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
```

### 4.3 State Management (Zustand)

```typescript
// store/promptConfigStore.ts

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { SceneConfig, PromptConfig } from '@/types/promptBuilder';
import { buildPrompt } from '@/lib/promptBuilder';

interface PromptConfigState {
  config: PromptConfig;
  selectedProvider: Provider;
  generatedPrompt: string;

  // Actions
  updateScene: (scene: Partial<SceneConfig>) => void;
  updateEnvironment: (env: Partial<EnvironmentConfig>) => void;
  updateLighting: (lighting: Partial<LightingConfig>) => void;
  updateCamera: (camera: Partial<CameraConfig>) => void;
  updateSubjects: (subjects: Partial<SubjectsConfig>) => void;
  updateStyle: (style: Partial<StyleConfig>) => void;
  updateNegative: (negative: Partial<NegativeConfig>) => void;
  updateAdvanced: (advanced: Partial<AdvancedConfig>) => void;

  setProvider: (provider: Provider) => void;
  resetConfig: () => void;
  loadTemplate: (template: PromptConfig) => void;
  regeneratePrompt: () => void;
}

export const usePromptConfigStore = create<PromptConfigState>()(
  devtools(
    persist(
      (set, get) => ({
        config: getDefaultConfig(),
        selectedProvider: 'flux',
        generatedPrompt: '',

        updateScene: (scene) =>
          set((state) => {
            const newConfig = {
              ...state.config,
              scene: { ...state.config.scene, ...scene }
            };
            return {
              config: newConfig,
              generatedPrompt: buildPrompt(newConfig, state.selectedProvider)
            };
          }),

        updateEnvironment: (env) =>
          set((state) => {
            const newConfig = {
              ...state.config,
              environment: { ...state.config.environment, ...env }
            };
            return {
              config: newConfig,
              generatedPrompt: buildPrompt(newConfig, state.selectedProvider)
            };
          }),

        // ... diğer update fonksiyonları

        setProvider: (provider) =>
          set((state) => ({
            selectedProvider: provider,
            generatedPrompt: buildPrompt(state.config, provider)
          })),

        resetConfig: () =>
          set({
            config: getDefaultConfig(),
            generatedPrompt: ''
          }),

        loadTemplate: (template) =>
          set((state) => ({
            config: template,
            generatedPrompt: buildPrompt(template, state.selectedProvider)
          })),

        regeneratePrompt: () =>
          set((state) => ({
            generatedPrompt: buildPrompt(state.config, state.selectedProvider)
          }))
      }),
      {
        name: 'prompt-config-storage',
        partialize: (state) => ({
          config: state.config,
          selectedProvider: state.selectedProvider
        })
      }
    )
  )
);

function getDefaultConfig(): PromptConfig {
  return {
    scene: {
      title: '',
      category: 'other',
      description: ''
    },
    environment: {
      weather: 'clear',
      timeOfDay: 'noon',
      atmosphere: []
    },
    // ... default values
  };
}
```

### 4.4 Prompt Building Logic

```typescript
// lib/promptBuilder.ts

import { PromptConfig, Provider } from '@/types/promptBuilder';
import { formatForMidjourney } from './providerFormatters/midjourney';
import { formatForFlux } from './providerFormatters/flux';
import { formatForGemini } from './providerFormatters/gemini';
import { formatForKling } from './providerFormatters/kling';
import { formatGeneric } from './providerFormatters/generic';

export function buildPrompt(config: PromptConfig, provider: Provider): string {
  // Provider-specific formatters
  switch (provider) {
    case 'midjourney':
      return formatForMidjourney(config);
    case 'flux':
    case 'flux-pro':
    case 'flux-dev':
    case 'flux-schnell':
      return formatForFlux(config);
    case 'gemini':
      return formatForGemini(config);
    case 'kling':
      return formatForKling(config);
    case 'nano_banana':
    case 'generic':
    default:
      return formatGeneric(config);
  }
}

// lib/providerFormatters/midjourney.ts

export function formatForMidjourney(config: PromptConfig): string {
  const parts: string[] = [];

  // Main scene
  if (config.scene.description) {
    parts.push(config.scene.description);
  }

  // Environment
  if (config.environment) {
    const envParts = [];
    if (config.environment.weather !== 'clear') {
      envParts.push(`${config.environment.weather} weather`);
    }
    if (config.environment.timeOfDay) {
      envParts.push(config.environment.timeOfDay);
    }
    if (config.environment.atmosphere.length > 0) {
      envParts.push(config.environment.atmosphere.join(', '));
    }
    if (envParts.length > 0) {
      parts.push(envParts.join(', '));
    }
  }

  // Lighting
  if (config.lighting) {
    const lightParts = [];
    lightParts.push(`${config.lighting.type} lighting`);
    if (config.lighting.sources.length > 0) {
      lightParts.push(`from ${config.lighting.sources.join(', ')}`);
    }
    lightParts.push(`${config.lighting.temperature} tones`);
    parts.push(lightParts.join(' '));
  }

  // Camera
  if (config.camera) {
    parts.push(`${config.camera.angle} angle`);
    parts.push(`${config.camera.lensMm}mm lens`);
    parts.push(`${config.camera.composition} composition`);
  }

  // Subjects - Vehicles
  if (config.subjects?.vehicles) {
    config.subjects.vehicles.forEach(vehicle => {
      parts.push(`${vehicle.count} ${vehicle.model || vehicle.type} ${vehicle.position}`);
    });
  }

  // Style
  if (config.style) {
    if (config.style.references.length > 0) {
      parts.push(`in the style of ${config.style.references.join(', ')}`);
    }
    parts.push(`${config.style.colorPalette} color palette`);
    parts.push(config.style.look.join(', '));
  }

  let prompt = parts.join(', ');

  // Negative prompt
  if (config.negative?.text) {
    prompt += ` --no ${config.negative.text}`;
  }

  // Midjourney-specific parameters
  const mj = config.advanced?.midjourney;
  if (mj) {
    if (config.camera?.aspectRatio) {
      prompt += ` --ar ${config.camera.aspectRatio.replace(':', ' ')}`;
    }
    if (mj.stylize !== undefined) prompt += ` --stylize ${mj.stylize}`;
    if (mj.weird !== undefined && mj.weird > 0) prompt += ` --weird ${mj.weird}`;
    if (mj.chaos !== undefined && mj.chaos > 0) prompt += ` --chaos ${mj.chaos}`;
    if (mj.quality) prompt += ` --quality ${mj.quality}`;
    if (mj.version) prompt += ` --v ${mj.version}`;
  }

  return prompt;
}

// lib/providerFormatters/flux.ts

export function formatForFlux(config: PromptConfig): string {
  const parts: string[] = [];

  // FLUX prefers natural language descriptions

  // Start with scene description
  if (config.scene.description) {
    parts.push(config.scene.description);
  }

  // Environment details
  if (config.environment) {
    const envDesc = [];
    if (config.environment.timeOfDay) {
      envDesc.push(`during ${config.environment.timeOfDay.replace('_', ' ')}`);
    }
    if (config.environment.weather !== 'clear') {
      envDesc.push(`with ${config.environment.weather} weather`);
    }
    if (config.environment.atmosphere.length > 0) {
      envDesc.push(config.environment.atmosphere.join(', '));
    }
    if (envDesc.length > 0) {
      parts.push(envDesc.join(', '));
    }
  }

  // Lighting - detailed description
  if (config.lighting) {
    let lightDesc = `illuminated by ${config.lighting.type} lighting`;
    if (config.lighting.sources.length > 0) {
      lightDesc += ` from ${config.lighting.sources.join(' and ')}`;
    }
    lightDesc += ` with ${config.lighting.temperature} color temperature`;
    parts.push(lightDesc);
  }

  // Camera work
  if (config.camera) {
    let cameraDesc = `captured from a ${config.camera.angle.replace('_', ' ')} perspective`;
    cameraDesc += ` using a ${config.camera.lensMm}mm lens`;
    cameraDesc += `, ${config.camera.composition.replace('_', ' ')} composition`;
    parts.push(cameraDesc);
  }

  // Subjects
  if (config.subjects) {
    // Vehicles
    config.subjects.vehicles?.forEach(vehicle => {
      let vehicleDesc = `featuring ${vehicle.count > 1 ? vehicle.count : 'a'} ${vehicle.model || vehicle.type}`;
      if (vehicle.position) {
        vehicleDesc += ` positioned ${vehicle.position}`;
      }
      parts.push(vehicleDesc);
    });

    // People
    if (config.subjects.people?.enabled) {
      const peopleDesc = `with ${config.subjects.people.style || 'people'} in ${config.subjects.people.pose || 'natural poses'}`;
      parts.push(peopleDesc);
    }

    // Extra objects
    if (config.subjects.extraObjects?.length > 0) {
      parts.push(`additional elements include ${config.subjects.extraObjects.join(', ')}`);
    }
  }

  // Style and aesthetics
  if (config.style) {
    if (config.style.references.length > 0) {
      parts.push(`inspired by ${config.style.references.join(' and ')}`);
    }
    parts.push(`${config.style.look.join(', ')} aesthetic`);
    parts.push(`${config.style.colorPalette} color grading`);
  }

  let prompt = parts.join('. ') + '.';

  // Negative prompt for FLUX (added at end as guidance)
  if (config.negative?.text) {
    prompt += ` Avoid: ${config.negative.text}.`;
  }

  return prompt;
}
```

---

## 5. Backend Yapısı

### 5.1 Project Structure

```
flux-ai-backend/
├── src/
│   ├── config/
│   │   ├── database.ts
│   │   ├── redis.ts
│   │   ├── aws.ts
│   │   └── providers.ts           # 🆕 AI provider configs
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── prompt.controller.ts   # 🆕 Prompt builder
│   │   ├── template.controller.ts # 🆕 Template management
│   │   ├── asset.controller.ts    # 🆕 Asset API proxy
│   │   ├── image.controller.ts
│   │   ├── video.controller.ts
│   │   ├── user.controller.ts
│   │   └── payment.controller.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── promptBuilder.service.ts      # 🆕
│   │   ├── templateManager.service.ts    # 🆕
│   │   ├── assetIntegration.service.ts   # 🆕
│   │   ├── aiProvider.service.ts         # 🆕 Multi-provider abstraction
│   │   ├── image.service.ts
│   │   ├── video.service.ts
│   │   ├── storage.service.ts
│   │   ├── credit.service.ts
│   │   └── email.service.ts
│   ├── lib/
│   │   ├── promptParser.ts               # 🆕 Parse existing prompts
│   │   ├── sceneAnalyzer.ts              # 🆕 AI-powered scene analysis
│   │   ├── providerAdapters/             # 🆕 Provider API adapters
│   │   │   ├── fluxAdapter.ts
│   │   │   ├── midjourneyAdapter.ts
│   │   │   ├── geminiAdapter.ts
│   │   │   └── klingAdapter.ts
│   │   └── externalAPIs/                 # 🆕 External API clients
│   │       ├── polyHaven.ts
│   │       ├── ambientCG.ts
│   │       ├── promptHero.ts
│   │       └── shotDeck.ts
│   ├── models/
│   │   ├── User.model.ts
│   │   ├── Image.model.ts
│   │   ├── Video.model.ts
│   │   ├── Template.model.ts              # 🆕
│   │   ├── PromptHistory.model.ts         # 🆕
│   │   ├── Transaction.model.ts
│   │   └── Job.model.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── rateLimit.middleware.ts
│   │   ├── validation.middleware.ts
│   │   └── error.middleware.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── prompt.routes.ts               # 🆕
│   │   ├── template.routes.ts             # 🆕
│   │   ├── asset.routes.ts                # 🆕
│   │   ├── image.routes.ts
│   │   ├── video.routes.ts
│   │   ├── user.routes.ts
│   │   └── admin.routes.ts
│   ├── workers/
│   │   ├── imageWorker.ts
│   │   ├── videoWorker.ts
│   │   └── assetFetchWorker.ts            # 🆕
│   ├── app.ts
│   └── server.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── package.json
└── tsconfig.json
```

### 5.2 New API Endpoints

#### Prompt Builder Endpoints

```typescript
// routes/prompt.routes.ts

POST   /api/prompt/build                 // Build prompt from config
POST   /api/prompt/parse                 // Parse existing prompt to config
POST   /api/prompt/optimize              // AI-powered prompt optimization
POST   /api/prompt/suggest               // Get AI suggestions
GET    /api/prompt/history               // Get user's prompt history
POST   /api/prompt/validate              // Validate prompt for provider
```

#### Template Endpoints

```typescript
// routes/template.routes.ts

GET    /api/templates                    // List all templates (public + user's)
GET    /api/templates/:id                // Get specific template
POST   /api/templates                    // Save new template
PUT    /api/templates/:id                // Update template
DELETE /api/templates/:id                // Delete template
GET    /api/templates/presets            // Get default presets
POST   /api/templates/:id/fork           // Fork/duplicate template
GET    /api/templates/community          // Community templates
POST   /api/templates/:id/like           // Like template
```

#### Asset Integration Endpoints

```typescript
// routes/asset.routes.ts

GET    /api/assets/hdri                  // List HDRI assets (Poly Haven + AmbientCG)
GET    /api/assets/hdri/:id              // Get HDRI details
GET    /api/assets/materials             // List PBR materials
GET    /api/assets/materials/:id         // Get material details
GET    /api/assets/prompts/search        // Search PromptHero database
GET    /api/assets/cinema-refs           // Get cinematography references
GET    /api/assets/suggestions           // AI-powered asset suggestions
```

### 5.3 Service Implementations

#### Prompt Builder Service

```typescript
// services/promptBuilder.service.ts

import { PromptConfig, Provider } from '@/types/promptBuilder';
import { buildPrompt } from '@/lib/promptFormatters';
import { prisma } from '@/config/database';
import { openaiClient } from '@/config/openai';

export class PromptBuilderService {

  async buildPrompt(config: PromptConfig, provider: Provider, userId?: string) {
    // Build the prompt
    const prompt = buildPrompt(config, provider);

    // Save to history if user is authenticated
    if (userId) {
      await this.saveToHistory(userId, config, provider, prompt);
    }

    return {
      prompt,
      config,
      provider,
      metadata: this.extractMetadata(config)
    };
  }

  async parsePrompt(promptText: string, targetProvider: Provider) {
    // Use GPT-4 to parse prompt into structured config
    const systemPrompt = `You are a prompt parser. Convert the given prompt into a structured scene configuration JSON. Extract:
    - Scene description and category
    - Environment details (weather, time of day, atmosphere)
    - Lighting (type, sources, temperature)
    - Camera settings (angle, lens, composition)
    - Subjects (vehicles, people, objects)
    - Style references and aesthetics
    - Provider-specific parameters`;

    const response = await openaiClient.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Parse this ${targetProvider} prompt:\n\n${promptText}` }
      ],
      response_format: { type: 'json_object' }
    });

    const parsedConfig = JSON.parse(response.choices[0].message.content);
    return parsedConfig as PromptConfig;
  }

  async optimizePrompt(config: PromptConfig, provider: Provider, goal: string) {
    // AI-powered prompt optimization
    const currentPrompt = buildPrompt(config, provider);

    const systemPrompt = `You are an expert in AI image generation prompts for ${provider}.
    Optimize the given prompt to better achieve the user's goal while maintaining the scene's essence.
    Return improved suggestions for specific config fields.`;

    const response = await openaiClient.chat.completions.create({
      model: 'gpt-4',
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `Current config: ${JSON.stringify(config)}\n\nCurrent prompt: ${currentPrompt}\n\nGoal: ${goal}\n\nProvide optimization suggestions.`
        }
      ],
      response_format: { type: 'json_object' }
    });

    const suggestions = JSON.parse(response.choices[0].message.content);
    return suggestions;
  }

  async getSuggestions(partialConfig: Partial<PromptConfig>, provider: Provider) {
    // Get AI suggestions for incomplete config
    // ... implementation
  }

  private async saveToHistory(
    userId: string,
    config: PromptConfig,
    provider: Provider,
    prompt: string
  ) {
    await prisma.promptHistory.create({
      data: {
        userId,
        config: config as any,
        provider,
        generatedPrompt: prompt,
        metadata: this.extractMetadata(config)
      }
    });
  }

  private extractMetadata(config: PromptConfig) {
    return {
      category: config.scene.category,
      timeOfDay: config.environment?.timeOfDay,
      style: config.style?.references,
      hasVehicles: (config.subjects?.vehicles?.length || 0) > 0,
      hasPeople: config.subjects?.people?.enabled || false
    };
  }
}
```

#### Asset Integration Service

```typescript
// services/assetIntegration.service.ts

import axios from 'axios';
import { polyHavenClient } from '@/lib/externalAPIs/polyHaven';
import { ambientCGClient } from '@/lib/externalAPIs/ambientCG';
import { promptHeroClient } from '@/lib/externalAPIs/promptHero';

export class AssetIntegrationService {

  async searchHDRI(filters: {
    timeOfDay?: string;
    weather?: string;
    category?: string;
    limit?: number;
  }) {
    // Combine results from Poly Haven and AmbientCG
    const [polyHavenResults, ambientCGResults] = await Promise.all([
      polyHavenClient.searchHDRI(filters),
      ambientCGClient.searchHDRI(filters)
    ]);

    return {
      polyHaven: polyHavenResults,
      ambientCG: ambientCGResults,
      combined: [...polyHavenResults, ...ambientCGResults]
    };
  }

  async searchMaterials(filters: {
    category?: string;
    tags?: string[];
    resolution?: string;
  }) {
    const [polyHavenMats, ambientCGMats] = await Promise.all([
      polyHavenClient.searchTextures(filters),
      ambientCGClient.searchMaterials(filters)
    ]);

    return {
      polyHaven: polyHavenMats,
      ambientCG: ambientCGMats,
      combined: [...polyHavenMats, ...ambientCGMats]
    };
  }

  async searchPrompts(query: string, provider?: string) {
    // Search PromptHero database
    const results = await promptHeroClient.search({
      query,
      model: provider,
      limit: 20
    });

    return results;
  }

  async getAssetSuggestions(config: PromptConfig) {
    // AI-powered asset suggestions based on scene config
    const suggestions = {
      hdri: [],
      materials: [],
      prompts: []
    };

    // Suggest HDRI based on time of day and weather
    if (config.environment) {
      suggestions.hdri = await this.searchHDRI({
        timeOfDay: config.environment.timeOfDay,
        weather: config.environment.weather,
        limit: 5
      });
    }

    // Suggest materials based on scene category
    if (config.scene.category) {
      const materialCategories = this.getMaterialCategoriesForScene(config.scene.category);
      suggestions.materials = await this.searchMaterials({
        category: materialCategories[0],
        resolution: '4K'
      });
    }

    // Suggest similar prompts
    if (config.scene.description) {
      suggestions.prompts = await this.searchPrompts(
        config.scene.description,
        config.advanced?.provider
      );
    }

    return suggestions;
  }

  private getMaterialCategoriesForScene(category: string): string[] {
    const mapping = {
      'desert': ['sand', 'rock', 'stone'],
      'city': ['concrete', 'metal', 'glass'],
      'forest': ['wood', 'bark', 'leaves', 'moss'],
      'interior': ['wood', 'fabric', 'marble'],
      'exterior': ['concrete', 'stone', 'metal'],
      'space': ['metal', 'sci-fi']
    };
    return mapping[category] || ['generic'];
  }
}
```

---

## 6. Veritabanı Tasarımı

### 6.1 Extended Prisma Schema

```prisma
// prisma/schema.prisma

// ... existing User, Image, Video, Transaction models ...

// Template Model - Scene templates
model Template {
  id            String   @id @default(uuid())
  userId        String?  // null = public/default preset
  name          String
  description   String?  @db.Text
  category      String   // preset category
  isPublic      Boolean  @default(false)
  isPreset      Boolean  @default(false) // System preset vs user template

  // Scene configuration (JSON)
  config        Json     // PromptConfig as JSON

  // Metadata
  provider      String   // midjourney, flux, gemini, etc.
  tags          String[] // searchable tags
  thumbnail     String?  // preview image URL

  // Stats
  usageCount    Int      @default(0)
  likes         Int      @default(0)

  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  user          User?    @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
  @@index([isPublic, isPreset])
  @@index([category])
  @@index([tags])
}

// Prompt History - Track generated prompts
model PromptHistory {
  id              String   @id @default(uuid())
  userId          String

  // Configuration
  config          Json     // PromptConfig
  provider        String
  generatedPrompt String   @db.Text

  // Metadata for search/filtering
  metadata        Json?    // Extracted metadata (category, style, etc.)

  // Result (if generated)
  imageId         String?
  videoId         String?

  createdAt       DateTime @default(now())

  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  image           Image?   @relation(fields: [imageId], references: [id])
  video           Video?   @relation(fields: [videoId], references: [id])

  @@index([userId, createdAt])
  @@index([provider])
}

// Template Likes - Many-to-many for template likes
model TemplateLike {
  id          String   @id @default(uuid())
  userId      String
  templateId  String
  createdAt   DateTime @default(now())

  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  template    Template @relation(fields: [templateId], references: [id], onDelete: Cascade)

  @@unique([userId, templateId])
  @@index([templateId])
}

// Asset Cache - Cache external API responses
model AssetCache {
  id          String   @id @default(uuid())
  source      String   // 'poly_haven', 'ambientcg', 'prompthero'
  assetType   String   // 'hdri', 'material', 'prompt'
  assetId     String   // External asset ID

  data        Json     // Cached asset data

  expiresAt   DateTime
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([source, assetType, assetId])
  @@index([expiresAt])
}

// Add relations to existing User model
model User {
  // ... existing fields ...

  templates       Template[]
  promptHistory   PromptHistory[]
  templateLikes   TemplateLike[]
}

// Add relation to existing Image model
model Image {
  // ... existing fields ...

  promptHistory   PromptHistory[]
}

// Add relation to existing Video model
model Video {
  // ... existing fields ...

  promptHistory   PromptHistory[]
}
```

---

## 7. API Endpoints

### 7.1 Complete API Reference

```yaml
# Prompt Builder APIs

POST   /api/prompt/build
  Request:
    {
      "config": PromptConfig,
      "provider": "flux" | "midjourney" | "gemini" | "kling" | "generic"
    }
  Response:
    {
      "prompt": "string",
      "config": PromptConfig,
      "provider": "string",
      "metadata": {}
    }

POST   /api/prompt/parse
  Request:
    {
      "prompt": "string",
      "targetProvider": "flux"
    }
  Response:
    {
      "config": PromptConfig,
      "confidence": 0.95
    }

POST   /api/prompt/optimize
  Request:
    {
      "config": PromptConfig,
      "provider": "string",
      "goal": "more cinematic" | "higher quality" | "specific style"
    }
  Response:
    {
      "suggestions": {},
      "optimizedConfig": PromptConfig,
      "explanation": "string"
    }

# Template APIs

GET    /api/templates
  Query: ?category=desert&isPublic=true&limit=20&offset=0
  Response:
    {
      "templates": Template[],
      "pagination": {}
    }

POST   /api/templates
  Request:
    {
      "name": "string",
      "description": "string",
      "config": PromptConfig,
      "provider": "string",
      "tags": ["tag1", "tag2"],
      "isPublic": false
    }
  Response:
    {
      "template": Template
    }

# Asset Integration APIs

GET    /api/assets/hdri
  Query: ?timeOfDay=golden_hour&weather=clear&limit=10
  Response:
    {
      "polyHaven": HDRIAsset[],
      "ambientCG": HDRIAsset[],
      "combined": HDRIAsset[]
    }

GET    /api/assets/materials
  Query: ?category=stone&resolution=4K&limit=10
  Response:
    {
      "materials": MaterialAsset[]
    }

GET    /api/assets/prompts/search
  Query: ?q=desert%20hotel&provider=midjourney&limit=20
  Response:
    {
      "prompts": PromptExample[]
    }

GET    /api/assets/suggestions
  Request Body:
    {
      "config": PartialPromptConfig
    }
  Response:
    {
      "hdri": HDRIAsset[],
      "materials": MaterialAsset[],
      "prompts": PromptExample[]
    }
```

---

## 8. Entegrasyonlar

### 8.1 External API Integrations

#### Poly Haven API

```typescript
// lib/externalAPIs/polyHaven.ts

import axios from 'axios';

export class PolyHavenClient {
  private baseURL = 'https://api.polyhaven.com';
  private apiKey = process.env.POLY_HAVEN_API_KEY;

  async searchHDRI(filters: {
    timeOfDay?: string;
    weather?: string;
    category?: string;
    limit?: number;
  }) {
    const response = await axios.get(`${this.baseURL}/assets`, {
      params: {
        type: 'hdris',
        ...this.mapFiltersToPolyHaven(filters)
      },
      headers: {
        'User-Agent': 'FluxAI-Pro/1.0'
      }
    });

    return response.data.map(this.mapHDRIResponse);
  }

  async searchTextures(filters: any) {
    // ... implementation
  }

  async getAssetDetails(assetId: string) {
    const response = await axios.get(`${this.baseURL}/assets/${assetId}`);
    return response.data;
  }

  private mapFiltersToPolyHaven(filters: any) {
    // Map our filters to Poly Haven's filter format
    const mapped: any = {};

    if (filters.timeOfDay) {
      // Map timeOfDay to Poly Haven categories
      const timeMapping = {
        'sunrise': 'sunrise',
        'golden_hour': 'sunrise,sunset',
        'noon': 'midday',
        'blue_hour': 'dusk',
        'night': 'night'
      };
      mapped.category = timeMapping[filters.timeOfDay];
    }

    return mapped;
  }

  private mapHDRIResponse(data: any) {
    return {
      id: data.id,
      name: data.name,
      thumbnail: data.thumbnail_url,
      downloadUrl: data.download_url,
      resolution: data.resolution,
      source: 'poly_haven',
      category: data.category,
      tags: data.tags
    };
  }
}

export const polyHavenClient = new PolyHavenClient();
```

#### AmbientCG API

```typescript
// lib/externalAPIs/ambientCG.ts

export class AmbientCGClient {
  private baseURL = 'https://ambientcg.com/api/v2';

  async searchHDRI(filters: any) {
    const response = await axios.get(`${this.baseURL}/full_json`, {
      params: {
        type: 'HDRI',
        ...filters
      }
    });

    return response.data.foundAssets.map(this.mapHDRIResponse);
  }

  async searchMaterials(filters: any) {
    // ... implementation
  }

  private mapHDRIResponse(data: any) {
    return {
      id: data.assetId,
      name: data.displayName,
      thumbnail: data.previewImage?.url,
      downloadUrl: data.downloadFolders?.default?.downloadFiletypeCategories?.hdri?.downloads[0]?.downloadLink,
      resolution: data.downloadFolders?.default?.downloadFiletypeCategories?.hdri?.downloads[0]?.attribute,
      source: 'ambientcg',
      category: data.category,
      tags: data.tags
    };
  }
}

export const ambientCGClient = new AmbientCGClient();
```

#### PromptHero API

```typescript
// lib/externalAPIs/promptHero.ts

export class PromptHeroClient {
  private baseURL = 'https://prompthero.com/api/v1';
  private apiKey = process.env.PROMPTHERO_API_KEY;

  async search(params: {
    query: string;
    model?: string;
    limit?: number;
  }) {
    const response = await axios.get(`${this.baseURL}/prompts/search`, {
      params,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`
      }
    });

    return response.data.results.map(this.mapPromptResponse);
  }

  async autocomplete(partial: string) {
    const response = await axios.get(`${this.baseURL}/autocomplete`, {
      params: { q: partial },
      headers: {
        'Authorization': `Bearer ${this.apiKey}`
      }
    });

    return response.data.suggestions;
  }

  private mapPromptResponse(data: any) {
    return {
      id: data.id,
      prompt: data.prompt,
      model: data.model,
      image: data.image_url,
      likes: data.likes,
      source: 'prompthero'
    };
  }
}

export const promptHeroClient = new PromptHeroClient();
```

### 8.2 AI Provider Adapters

```typescript
// lib/providerAdapters/fluxAdapter.ts

import Replicate from 'replicate';

export class FluxAdapter {
  private replicate: Replicate;

  constructor() {
    this.replicate = new Replicate({
      auth: process.env.REPLICATE_API_TOKEN
    });
  }

  async generate(params: {
    prompt: string;
    model: 'pro' | 'dev' | 'schnell';
    aspectRatio: string;
    guidance_scale?: number;
    num_inference_steps?: number;
    seed?: number;
  }) {
    const modelVersions = {
      'pro': 'black-forest-labs/flux-1.1-pro',
      'dev': 'black-forest-labs/flux-dev',
      'schnell': 'black-forest-labs/flux-schnell'
    };

    const output = await this.replicate.run(
      modelVersions[params.model],
      {
        input: {
          prompt: params.prompt,
          aspect_ratio: params.aspectRatio,
          guidance_scale: params.guidance_scale || 3.5,
          num_inference_steps: params.num_inference_steps || 28,
          seed: params.seed,
          output_format: 'png',
          output_quality: 100
        }
      }
    );

    return {
      imageUrl: output[0],
      seed: params.seed,
      model: params.model
    };
  }
}
```

---

## 9. Geliştirme Roadmap

### Phase 1: MVP (Month 1-3)

**Sprint 1-2 (Hafta 1-4): Foundation**
- [x] Project setup (frontend + backend)
- [x] Authentication system
- [x] Basic prompt builder UI
- [x] Scene panel implementation
- [x] Environment panel implementation
- [x] Provider selection

**Sprint 3-4 (Hafta 5-8): Core Prompt Builder**
- [ ] Lighting panel
- [ ] Camera panel
- [ ] Subjects panel
- [ ] Style panel
- [ ] Real-time prompt preview
- [ ] Provider-specific formatters

**Sprint 5-6 (Hafta 9-12): Templates & Integration**
- [ ] Template save/load system
- [ ] Default preset library
- [ ] FLUX image generation integration
- [ ] Basic credit system
- [ ] User dashboard

### Phase 2: Enhanced Features (Month 4-5)

**Sprint 7-8 (Hafta 13-16): External Integrations**
- [ ] Poly Haven API integration
- [ ] AmbientCG API integration
- [ ] HDRI browser component
- [ ] Material browser component
- [ ] Asset suggestions

**Sprint 9-10 (Hafta 17-20): Advanced Tools**
- [ ] PromptHero integration
- [ ] AI-powered prompt optimization
- [ ] Prompt parser (reverse engineering)
- [ ] Image to Prompt with scene analysis
- [ ] Community templates

### Phase 3: Multi-Provider & Video (Month 6)

**Sprint 11-12 (Hafta 21-24): Provider Expansion**
- [ ] Midjourney export support
- [ ] Gemini integration
- [ ] Kling AI integration
- [ ] Video generation features
- [ ] Batch generation

### Phase 4: Polish & Launch (Month 7)

**Sprint 13-14 (Hafta 25-28): Final Touches**
- [ ] Performance optimization
- [ ] Mobile responsiveness
- [ ] Documentation
- [ ] Beta testing
- [ ] Bug fixes
- [ ] Public launch

---

## 10. Önemli Notlar

### 10.1 Birleşik Sistemin Avantajları

1. **Tek Platform Deneyimi**
   - Kullanıcı tek bir platformda hem gelişmiş prompt oluşturuyor hem de generate ediyor
   - Template'ler provider'lar arası taşınabilir
   - Unified credit system

2. **AI-Powered Workflow**
   - Image to Prompt → Advanced editing → Multi-provider generation
   - Otomatik scene analysis ve optimizasyon
   - Prompt suggestions

3. **Professional Tools**
   - Sinematografi kuralları entegrasyonu
   - Gerçek HDRI ve materyal kütüphaneleri
   - Film referans database'leri

4. **Flexibility**
   - Aynı scene config ile farklı provider'lara üretim
   - Template paylaşımı ve collaboration
   - API access gelecekte

### 10.2 Teknik Dikkat Noktaları

1. **Performance**
   - Real-time prompt preview optimize edilmeli (debounce)
   - Asset browser lazy loading kullanmalı
   - External API responses cache'lenmeli

2. **Data Management**
   - Scene config JSON olarak saklanıyor (esnek ama type-safe olmalı)
   - Template versioning ileride gerekebilir
   - Asset cache TTL stratejisi önemli

3. **External API Limits**
   - Poly Haven: Non-commercial free, commercial sponsorship gerektirir
   - PromptHero: First 2000 requests free, sonrası $0.005/req
   - Rate limiting stratejisi gerekli

### 10.3 Gelecek Vizyonu

- Mobile apps (React Native)
- API marketplace
- Plugin system (community extensions)
- AI model training data contribution
- Collaborative workspaces
- White-label solutions

---

**Son Güncelleme:** 2025
**Doküman Versiyonu:** 2.0 (Unified)
**Proje Durumu:** Architecture Design Complete - Ready for Implementation

