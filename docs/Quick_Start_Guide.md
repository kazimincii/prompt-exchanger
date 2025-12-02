# FLUX AI PRO - QUICK START GUIDE

## 🚀 Hızlı Başlangıç Rehberi

Bu doküman, projeyi hızlıca ayağa kaldırmanız için gereken adımları içerir.

---

## 📋 Gereksinimler

```bash
- Node.js 20.x LTS
- PostgreSQL 15.x
- Redis 7.x
- Docker & Docker Compose (opsiyonel)
- Git
```

---

## 🔧 Backend Setup

### 1. Repository Clone
```bash
git clone https://github.com/your-org/flux-ai-backend.git
cd flux-ai-backend
```

### 2. Dependencies Yükleme
```bash
npm install
```

### 3. Environment Variables
```bash
cp .env.example .env
```

`.env` dosyasını düzenle:
```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/fluxai"

# Redis
REDIS_HOST="localhost"
REDIS_PORT="6379"

# JWT
JWT_ACCESS_SECRET="your-secret-key-here"
JWT_REFRESH_SECRET="your-refresh-secret-here"

# AI Services
REPLICATE_API_TOKEN="your-replicate-token"
OPENAI_API_KEY="your-openai-key"

# Storage
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
AWS_S3_IMAGES_BUCKET="flux-images"

# Payment
STRIPE_SECRET_KEY="your-stripe-secret"
STRIPE_WEBHOOK_SECRET="your-webhook-secret"

# Email
SENDGRID_API_KEY="your-sendgrid-key"
SENDGRID_FROM_EMAIL="noreply@fluxai.pro"

# App
PORT="3000"
NODE_ENV="development"
FRONTEND_URL="http://localhost:5173"
```

### 4. Database Setup
```bash
# Prisma migrations
npx prisma migrate dev --name init

# Seed database
npx prisma db seed
```

### 5. Start Development Server
```bash
npm run dev
```

Backend artık `http://localhost:3000` adresinde çalışıyor!

---

## 🎨 Frontend Setup

### 1. Repository Clone
```bash
git clone https://github.com/your-org/flux-ai-frontend.git
cd flux-ai-frontend
```

### 2. Dependencies Yükleme
```bash
npm install
```

### 3. Environment Variables
```bash
cp .env.example .env
```

`.env` dosyasını düzenle:
```env
VITE_API_URL="http://localhost:3000/api"
VITE_WS_URL="ws://localhost:3000"
VITE_STRIPE_PUBLIC_KEY="your-stripe-public-key"
VITE_GA_ID="your-google-analytics-id"
```

### 4. Start Development Server
```bash
npm run dev
```

Frontend artık `http://localhost:5173` adresinde çalışıyor!

---

## 🐳 Docker ile Kurulum

### 1. Docker Compose ile Tüm Servisleri Başlat
```bash
docker-compose up -d
```

Bu komut şunları başlatır:
- PostgreSQL
- Redis
- Backend API
- Frontend
- Nginx (Reverse Proxy)

### 2. Kontrol Et
```bash
docker-compose ps
```

### 3. Logs
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
```

---

## 🧪 Testing

### Backend Tests
```bash
cd flux-ai-backend
npm run test
npm run test:watch
npm run test:coverage
```

### Frontend Tests
```bash
cd flux-ai-frontend
npm run test
npm run test:ui
```

### E2E Tests
```bash
npm run test:e2e
```

---

## 📦 Production Build

### Backend
```bash
npm run build
npm start
```

### Frontend
```bash
npm run build
npm run preview
```

---

## 🔑 API Keys Alma Rehberi

### Replicate
1. https://replicate.com/account adresine git
2. API Tokens bölümüne tıkla
3. "Create Token" butonuna bas
4. Token'ı `.env` dosyasına ekle

### OpenAI
1. https://platform.openai.com/api-keys adresine git
2. "+ Create new secret key" butonuna tıkla
3. Key'i `.env` dosyasına ekle
4. Kredi yükle: https://platform.openai.com/account/billing

### Stripe
1. https://dashboard.stripe.com/register hesap oluştur
2. Developers > API Keys bölümüne git
3. Publishable key ve Secret key'i al
4. Webhooks için endpoint ekle: `POST /api/payment/webhook`

### AWS S3
1. AWS Console'a giriş yap
2. IAM kullanıcısı oluştur
3. S3 buckets oluştur
4. Access Key ve Secret Key al

### SendGrid
1. https://sendgrid.com/free/ ücretsiz hesap oluştur
2. Settings > API Keys > Create API Key
3. Key'i `.env` dosyasına ekle

---

## 🗃️ Database Migrations

### Yeni Migration Oluşturma
```bash
npx prisma migrate dev --name add_user_preferences
```

### Migration Uygulama (Production)
```bash
npx prisma migrate deploy
```

### Schema'yı Güncelleme
```bash
npx prisma db push
```

### Prisma Studio (GUI)
```bash
npx prisma studio
```

---

## 🔄 Worker Servisleri

### Image Generation Worker
```bash
cd flux-ai-backend
npm run worker:image
```

### Video Generation Worker (Future)
```bash
npm run worker:video
```

---

## 📊 Monitoring

### Logs
```bash
# Backend logs
tail -f logs/app.log
tail -f logs/error.log

# Docker logs
docker-compose logs -f
```

### Health Check
```bash
curl http://localhost:3000/health
```

### Metrics
```bash
# Prometheus metrics
curl http://localhost:3000/metrics
```

---

## 🛠️ Useful Commands

### Database
```bash
# Backup
pg_dump -U postgres fluxai > backup.sql

# Restore
psql -U postgres fluxai < backup.sql

# Reset database
npx prisma migrate reset
```

### Redis
```bash
# Connect to Redis CLI
redis-cli

# Flush all data
redis-cli FLUSHALL

# Monitor commands
redis-cli MONITOR
```

### Package Management
```bash
# Update dependencies
npm update

# Check outdated packages
npm outdated

# Clean install
rm -rf node_modules package-lock.json
npm install
```

---

## 🐛 Common Issues & Solutions

### Issue: Port already in use
```bash
# Find process using port
lsof -i :3000
# or
netstat -ano | findstr :3000

# Kill process
kill -9 <PID>
```

### Issue: Database connection error
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Restart PostgreSQL
sudo systemctl restart postgresql
```

### Issue: Redis connection error
```bash
# Check Redis status
redis-cli ping

# Restart Redis
sudo systemctl restart redis
```

### Issue: Prisma generate errors
```bash
# Regenerate Prisma Client
npx prisma generate

# Clear cache
rm -rf node_modules/.prisma
npx prisma generate
```

---

## 📚 Ek Kaynaklar

### Documentation
- API Docs: http://localhost:3000/api-docs
- Prisma Studio: http://localhost:5555

### Useful Tools
- Postman Collection: `/docs/postman_collection.json`
- Insomnia Workspace: `/docs/insomnia_workspace.json`

### Learning Resources
- Replicate Docs: https://replicate.com/docs
- Prisma Tutorial: https://www.prisma.io/docs/getting-started
- React Query Guide: https://tanstack.com/query/latest/docs

---

## 🎯 Next Steps

1. ✅ Backend ve Frontend'i ayağa kaldır
2. ✅ Test kullanıcısı oluştur (seed ile otomatik)
3. ✅ API'yi Postman ile test et
4. ✅ İlk görsel üret
5. ✅ Image to Prompt'u dene
6. ✅ Kredi sistemi çalışmasını kontrol et

---

## 💡 Development Tips

### Hot Reload
Backend ve Frontend otomatik olarak değişiklikleri algılar, refresh'e gerek yok.

### Debug Mode
```bash
# Backend debug
npm run dev:debug

# Frontend debug
npm run dev -- --debug
```

### Code Quality
```bash
# Lint
npm run lint

# Format
npm run format

# Type check
npm run type-check
```

---

## 🤝 Contribution Guidelines

1. Feature branch oluştur: `git checkout -b feature/amazing-feature`
2. Değişiklikleri commit et: `git commit -m 'Add amazing feature'`
3. Branch'i push et: `git push origin feature/amazing-feature`
4. Pull Request aç

---

## 📞 Support

- 📧 Email: dev@fluxai.pro
- 💬 Discord: https://discord.gg/fluxai
- 📖 Wiki: https://github.com/your-org/flux-ai/wiki

---

**Happy Coding! 🚀**
