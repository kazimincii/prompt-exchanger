# FLUX AI PRO - QUICK START GUIDE
## Unified System - Hızlı Başlangıç Rehberi

**Versiyon:** 2.0
**Güncelleme:** 2025

---

## 📋 Sistem Gereksinimleri

### Yazılım Gereksinimleri
```bash
- Node.js 20.x LTS veya üzeri
- PostgreSQL 15.x
- Redis 7.x
- Git
- npm veya yarn
```

### Opsiyonel
```bash
- Docker & Docker Compose (önerilir)
- Visual Studio Code
```

---

## 🚀 Kurulum Adımları

### 1. Repository Clone

```bash
# Ana projeyi klonla
git clone https://github.com/your-org/flux-ai-unified.git
cd flux-ai-unified
```

### 2. Backend Kurulumu

```bash
cd backend

# Dependencies yükle
npm install

# Environment variables kopyala
cp .env.example .env
```

#### .env Dosyası Konfigürasyonu

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/fluxai_unified"

# Redis
REDIS_HOST="localhost"
REDIS_PORT="6379"
REDIS_PASSWORD=""

# JWT
JWT_ACCESS_SECRET="your-super-secret-access-key-min-32-chars"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-min-32-chars"

# AI Services
REPLICATE_API_TOKEN="your-replicate-token"
OPENAI_API_KEY="your-openai-key"

# Storage
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_S3_IMAGES_BUCKET="flux-ai-images"

# Payment
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PUBLIC_KEY="pk_test_..."

# Email
SENDGRID_API_KEY="SG...."
SENDGRID_FROM_EMAIL="noreply@fluxai.pro"

# External APIs (Optional for MVP)
POLY_HAVEN_API_KEY=""  # Non-commercial free
PROMPTHERO_API_KEY=""  # First 2000 requests free

# App Config
PORT="3000"
NODE_ENV="development"
FRONTEND_URL="http://localhost:5173"
```

#### Database Setup

```bash
# Prisma migrate
npx prisma generate
npx prisma migrate dev --name init

# Seed database
npx prisma db seed
```

#### Start Backend

```bash
npm run dev
```

Backend şimdi `http://localhost:3000` adresinde çalışıyor! ✅

---

### 3. Frontend Kurulumu

```bash
cd ../frontend

# Dependencies yükle
npm install

# Environment variables
cp .env.example .env
```

#### .env Dosyası (Frontend)

```env
VITE_API_URL="http://localhost:3000/api"
VITE_WS_URL="ws://localhost:3000"
VITE_STRIPE_PUBLIC_KEY="pk_test_..."
```

#### Start Frontend

```bash
npm run dev
```

Frontend şimdi `http://localhost:5173` adresinde çalışıyor! ✅

---

## 🐳 Docker ile Kurulum (Önerilen)

```bash
# Root dizinde
docker-compose up -d

# Logları izle
docker-compose logs -f

# Servisleri durdur
docker-compose down
```

---

## 🎯 İlk Kullanım

### 1. Admin Girişi

```
URL: http://localhost:5173
Email: admin@fluxai.pro
Password: admin123
```

### 2. İlk Prompt Oluştur

1. Sidebar'dan "Prompt Builder" seç
2. Scene Panel'i doldur
3. Provider seç (FLUX/Midjourney)
4. "Generate" butonuna bas

---

**Detaylı bilgi için:**
- [UNIFIED_SYSTEM_DOCUMENTATION.md](UNIFIED_SYSTEM_DOCUMENTATION.md)
- [IMPLEMENTATION_CHECKLIST.md](IMPLEMENTATION_CHECKLIST.md)

**Happy Building! 🚀**
