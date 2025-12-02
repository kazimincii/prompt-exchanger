# Deployment Guide - FLUX AI MVP

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 14+
- Redis 7+
- Docker & Docker Compose (optional)
- NVIDIA GPU (for vision AI service)

---

## 📦 Installation

### 1. Clone & Install Dependencies

```bash
# Backend
cd backend
npm install
npx prisma generate
npx prisma migrate deploy

# Frontend
cd ../frontend
npm install
```

### 2. Environment Configuration

**Backend (.env):**
```env
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/fluxai"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-super-secret-key-change-this

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# OpenAI
OPENAI_API_KEY=sk-...

# Pinecone (RAG)
PINECONE_API_KEY=...
PINECONE_INDEX=prompts

# AWS Secrets Manager (optional)
AWS_REGION=us-east-1
SECRET_PROVIDER=aws

# Vision AI Service
VISION_AI_SERVICE_URL=http://localhost:8000
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

---

## 🐳 Docker Deployment

### Full Stack with Docker Compose

```bash
docker-compose -f docker-compose.yml up -d
```

This starts:
- PostgreSQL
- Redis
- Backend API
- Frontend (Next.js)
- Vision AI microservice (GPU)

### Individual Services

```bash
# Backend only
cd backend
docker build -t flux-backend .
docker run -p 3001:3001 --env-file .env flux-backend

# Vision AI (GPU required)
cd services/vision-ai
docker-compose up -d
```

---

## ☸️ Kubernetes Deployment

### 1. Apply Vision AI Service

```bash
kubectl apply -f services/vision-ai/k8s/deployment.yaml
```

### 2. Deploy Backend

```bash
kubectl create secret generic flux-secrets \
  --from-env-file=backend/.env

kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/backend-service.yaml
```

### 3. Deploy Frontend

```bash
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/frontend-service.yaml
kubectl apply -f k8s/ingress.yaml
```

---

## 🔧 Development Mode

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev

# Terminal 3: Vision AI (optional)
cd services/vision-ai
python app/main.py
```

**Access:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Vision AI: http://localhost:8000
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3000 (admin/admin)

---

## 🧪 Testing

### Run All Tests

```bash
# Backend
cd backend
npm test

# E2E Tests
npm run test:e2e

# Load Tests
npm run test:load
```

### Individual Test Suites

```bash
# Auth tests
npm test auth.service.test.ts

# Collections tests
npm test collections.service.test.ts

# WebSocket load test (5k connections)
npm run test:websocket
```

---

## 📊 Monitoring

### Metrics Access
- **Prometheus:** http://localhost:9090
- **Grafana:** http://localhost:3000
- **Backend Metrics:** http://localhost:3001/metrics

### Key Metrics
- `http_requests_total` - Total API requests
- `http_request_duration_seconds` - Request latency
- `vision_queue_depth` - Vision analysis queue
- `credit_usage_total` - Credit consumption
- `errors_total` - Error counts

---

## 🔐 Security Checklist

- [ ] Change all default secrets
- [ ] Configure Vault for secret rotation
- [ ] Enable 2FA for admin accounts
- [ ] Set up OAuth apps (Google/GitHub)
- [ ] Configure rate limiting
- [ ] Enable Snyk/Semgrep scans
- [ ] Review pentest findings
- [ ] Set up SSL/TLS certificates

---

## 🔄 CI/CD

### GitHub Actions Workflows

```bash
# Prisma migrations (auto-deploy on push to main)
.github/workflows/prisma-deploy.yml

# Security scanning (weekly + on PR)
.github/workflows/security-scan.yml
```

### Manual Deployment

```bash
# Production build
cd backend && npm run build
cd frontend && npm run build

# Deploy to server
rsync -avz dist/ user@server:/app/
pm2 restart flux-backend
```

---

## 📈 Scaling

### Horizontal Scaling
```bash
# Backend replicas
kubectl scale deployment/flux-backend --replicas=5

# Vision AI replicas (GPU nodes)
kubectl scale deployment/vision-ai --replicas=3
```

### Database
- Enable connection pooling (PgBouncer)
- Set up read replicas
- Configure backup strategy

### Redis
- Enable cluster mode
- Configure persistence
- Set up sentinel for HA

---

## 🆘 Troubleshooting

### Vision AI Not Working
```bash
# Check GPU availability
nvidia-smi

# Check service logs
kubectl logs -f deployment/vision-ai

# Test endpoint
curl http://vision-ai-service/health
```

### Database Connection Issues
```bash
# Test connection
psql $DATABASE_URL

# Check migrations
npx prisma migrate status

# Reset database (DEV ONLY)
npx prisma migrate reset
```

### WebSocket Errors
```bash
# Check auth
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3001/api/auth/me

# Monitor connections
# See backend logs for connection count
```

---

## 📝 Maintenance

### Daily
- Monitor error rates
- Check queue depths
- Review credit usage

### Weekly
- Security scans
- Database backups
- Performance benchmarks

### Monthly
- Rotate secrets
- Update dependencies
- Review and address pentest findings
- Capacity planning

---

## 🎯 Performance Targets

- API latency: < 200ms (p95)
- WebSocket concurrent: 5,000+ connections
- Vision analysis: < 5s per image
- Uptime: 99.9%

---

## 📞 Support

- Documentation: `/docs`
- Issues: GitHub Issues
- Security: security@yourcompany.com

---

**Last Updated:** 2025-11-28
**Version:** MVP 1.0
