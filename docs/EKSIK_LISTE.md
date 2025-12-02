# 📋 Eksik/Tamamlanması Gereken Liste

## ✅ Tamamlanan (17/17)
Tüm backend servisleri ve frontend componentleri başarıyla oluşturuldu.

---

## ⚠️ Entegrasyonda Eksik/Yapılması Gerekenler

### 1. 🗄️ **Veritabanı Migrasyonu** (KRİTİK - ÖNCE YAPILMALI)
Backend'e eklenen `Batch` ve `Workflow` modellerini veritabanına eklemek için:

```bash
cd backend
npx prisma migrate dev --name add_batch_and_workflow_models
npx prisma generate
```

**Neden gerekli?** Yeni özellikler çalışmaz çünkü veritabanı tabloları henüz oluşturulmadı.

---

### 2. 📡 **API Client - Batch ve Workflow Metodları**
**Dosya:** `frontend/src/lib/api-client.ts`

API client'a batch ve workflow metodlarını ekle:

```typescript
// Mevcut api object'e ekle (satır 382 civarı):

export const api = {
  // ... mevcut metodlar ...

  batch: {
    submit: (data: {
      prompt: string;
      negativePrompt?: string;
      variations: Array<{
        provider: string;
        aspectRatio: string;
        quality: string;
        seed?: number;
      }>;
    }) => apiClient.post('/batch', data),

    get: (batchId: string) => apiClient.get(`/batch/${batchId}`),

    list: (userId: string, params?: { status?: string; limit?: number }) =>
      deduplicatedGet(`/batch/user/${userId}`, { params }),

    cancel: (batchId: string) => apiClient.delete(`/batch/${batchId}`),
  },

  workflows: {
    list: (params?: { limit?: number; isPublic?: boolean }) =>
      deduplicatedGet('/workflows', { params }),

    get: (workflowId: string) => apiClient.get(`/workflows/${workflowId}`),

    create: (data: {
      name: string;
      description?: string;
      steps: any[];
      isPublic?: boolean;
      tags?: string[];
    }) => apiClient.post('/workflows', data),

    update: (workflowId: string, data: any) =>
      apiClient.put(`/workflows/${workflowId}`, data),

    delete: (workflowId: string) =>
      apiClient.delete(`/workflows/${workflowId}`),

    clone: (workflowId: string) =>
      apiClient.post(`/workflows/${workflowId}/clone`),

    getPublic: () => deduplicatedGet('/workflows/public'),

    getByShareToken: (token: string) =>
      apiClient.get(`/workflows/share/${token}`),

    export: (workflowId: string) =>
      apiClient.get(`/workflows/${workflowId}/export`, {
        responseType: 'blob',
      }),

    import: (data: any) =>
      apiClient.post('/workflows/import', data),
  },
};
```

---

### 3. 🎨 **Theme Provider Integration**
**Dosya:** `frontend/src/app/layout.tsx`

ThemeProvider'ı root layout'a entegre et:

```typescript
import { ThemeProvider } from '@/theme/ThemeProvider';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className="dark" suppressHydrationWarning>
      <body className={`${figtree.variable} font-sans antialiased`}>
        <ThemeProvider defaultTheme="dark">
          {children}
          <GradualBlur position="bottom" height="10rem" strength={8} opacity={0.6} />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
```

---

### 4. 🌍 **i18n Durumu (NOT)**
**Mevcut Durum:** Proje zaten `next-intl` kullanıyor.

**Seçenekler:**
1. **Önerilen:** Mevcut next-intl'i kullanmaya devam et, bizim oluşturduğumuz custom i18n'i KULLANMA
2. **Alternatif:** Bizim i18n'e geçiş yap (gereksiz, next-intl daha profesyonel)

**Tavsiye:** `frontend/src/i18n/*` dosyalarını SİLMEYİN ama kullanmayın. next-intl ile devam edin.

Translation dosyalarını next-intl formatına çevirmek için:
- `frontend/src/i18n/locales/en.json` → next-intl mesajlarına kopyala
- `frontend/src/i18n/locales/tr.json` → next-intl mesajlarına kopyala

---

### 5. 📄 **Yeni Sayfalar Oluştur**

#### a) Collections Sayfası
**Dosya:** `frontend/src/app/collections/page.tsx`

```typescript
'use client';

import { CollectionsList } from '@/components/Collections/CollectionsList';

export default function CollectionsPage() {
  return (
    <div className="container mx-auto py-8">
      <CollectionsList />
    </div>
  );
}
```

**Dosya:** `frontend/src/app/collections/[id]/page.tsx`

```typescript
'use client';

import { CollectionDetail } from '@/components/Collections/CollectionDetail';

export default function CollectionDetailPage({ params }: { params: { id: string } }) {
  return (
    <div className="container mx-auto">
      <CollectionDetail collectionId={params.id} />
    </div>
  );
}
```

#### b) Template Marketplace Sayfası
**Dosya:** `frontend/src/app/marketplace/page.tsx`

```typescript
'use client';

import { TemplateMarketplace } from '@/components/TemplateMarketplace/TemplateMarketplace';

export default function MarketplacePage() {
  return (
    <div className="container mx-auto">
      <TemplateMarketplace />
    </div>
  );
}
```

#### c) Batch Generation Sayfası
**Dosya:** `frontend/src/app/batch/page.tsx`

```typescript
'use client';

import { BatchGenerator } from '@/components/BatchGeneration/BatchGenerator';

export default function BatchGenerationPage() {
  return (
    <div className="container mx-auto">
      <BatchGenerator />
    </div>
  );
}
```

**Dosya:** `frontend/src/app/batch/[id]/page.tsx`

```typescript
'use client';

import { BatchResults } from '@/components/BatchGeneration/BatchResults';

export default function BatchResultsPage({ params }: { params: { id: string } }) {
  return (
    <div className="container mx-auto">
      <BatchResults batchId={params.id} />
    </div>
  );
}
```

#### d) Workflows Sayfaları
**Dosya:** `frontend/src/app/workflows/page.tsx`

```typescript
'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api-client';
import Link from 'next/link';

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState([]);

  useEffect(() => {
    const fetchWorkflows = async () => {
      const response = await api.workflows.list();
      setWorkflows(response.data.data);
    };
    fetchWorkflows();
  }, []);

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">My Workflows</h1>
        <Link href="/workflows/new" className="btn-primary">
          Create Workflow
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {workflows.map((workflow: any) => (
          <Link
            key={workflow.id}
            href={`/workflows/${workflow.id}`}
            className="card hover:shadow-lg transition"
          >
            <h3 className="font-semibold text-lg">{workflow.name}</h3>
            <p className="text-sm text-secondary">{workflow.description}</p>
            <div className="mt-2 text-xs text-tertiary">
              {workflow.steps.length} steps
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
```

**Dosya:** `frontend/src/app/workflows/new/page.tsx`

```typescript
'use client';

import { WorkflowRecorder } from '@/components/Workflow/WorkflowRecorder';

export default function NewWorkflowPage() {
  return (
    <div className="container mx-auto">
      <WorkflowRecorder />
    </div>
  );
}
```

**Dosya:** `frontend/src/app/workflows/[id]/page.tsx`

```typescript
'use client';

import { WorkflowPlayer } from '@/components/Workflow/WorkflowPlayer';

export default function WorkflowPlayerPage({ params }: { params: { id: string } }) {
  return (
    <div className="container mx-auto">
      <WorkflowPlayer workflowId={params.id} />
    </div>
  );
}
```

---

### 6. 🧭 **Navigation Menüsüne Ekle**

Ana navigasyon menüsüne yeni sayfaları ekle:

```typescript
const navigation = [
  { name: 'Dashboard', href: '/dashboard' },
  { name: 'Explore', href: '/explore' },
  { name: 'Collections', href: '/collections' }, // YENİ
  { name: 'Marketplace', href: '/marketplace' }, // YENİ
  { name: 'Batch Generation', href: '/batch' }, // YENİ
  { name: 'Workflows', href: '/workflows' }, // YENİ
  { name: 'Profile', href: '/profile' },
];
```

---

### 7. 🔧 **Environment Variables**

`.env.local` dosyasına ekle (frontend):

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

`.env` dosyasına ekle (backend):

```env
# Batch Generation
BATCH_MAX_VARIATIONS=10
BATCH_TIMEOUT=600000

# Workflow
WORKFLOW_MAX_STEPS=50
```

---

### 8. 🎨 **CSS/Tailwind Class'ları**

Bazı componentlerde kullanılan custom class'lar:

**Dosya:** `frontend/src/styles/globals.css` veya `frontend/src/app/globals.css`

```css
/* Mevcut class'lara ekle */
.btn-primary {
  @apply px-4 py-2 bg-brand-primary text-white rounded-lg hover:opacity-90 transition;
}

.btn-secondary {
  @apply px-4 py-2 bg-secondary text-primary rounded-lg hover:bg-hover transition;
}

.card {
  @apply p-4 bg-primary rounded-lg border border-primary;
}

.input {
  @apply w-full px-3 py-2 bg-secondary border border-primary rounded-lg text-primary focus:outline-none focus:ring-2 focus:ring-brand-primary;
}
```

---

### 9. 🎯 **Theme Toggle Component Yerleştir**

**Header/Navbar component'ine ekle:**

```typescript
import { ThemeToggle } from '@/components/ThemeToggle';

// Header component'inde:
<div className="flex items-center gap-4">
  <ThemeToggle variant="button" />
  {/* Diğer navbar itemları */}
</div>
```

---

## 📊 Özet Checklist

### Kritik (Önce Yapılmalı)
- [ ] Veritabanı migrasyonu çalıştır (`npx prisma migrate dev`)
- [ ] API Client'a batch ve workflow metodlarını ekle
- [ ] ThemeProvider'ı root layout'a entegre et

### Önemli (Özelliklerin Çalışması İçin)
- [ ] Collections sayfaları oluştur (`/collections`, `/collections/[id]`)
- [ ] Marketplace sayfası oluştur (`/marketplace`)
- [ ] Batch generation sayfaları oluştur (`/batch`, `/batch/[id]`)
- [ ] Workflow sayfaları oluştur (`/workflows`, `/workflows/new`, `/workflows/[id]`)
- [ ] Navigation menüsüne yeni linkleri ekle

### İsteğe Bağlı (UX İyileştirmeleri)
- [ ] Theme toggle'ı header'a ekle
- [ ] Custom CSS class'larını ekle
- [ ] Environment variables ayarla
- [ ] next-intl'e translation'ları taşı

---

## 🚀 Hızlı Başlangıç

Hemen şimdi şunları yap:

```bash
# 1. Backend - Veritabanı migration
cd backend
npx prisma migrate dev --name add_batch_and_workflow_models
npx prisma generate

# 2. Backend - Servisi başlat
npm run dev

# 3. Frontend - Yeni terminalde
cd ../frontend
npm run dev
```

Sonra yukarıdaki listedeki dosyaları oluştur.

---

**Son Güncelleme:** 2025-11-29
**Durum:** 17/17 özellik tamamlandı, entegrasyon bekleniyor
