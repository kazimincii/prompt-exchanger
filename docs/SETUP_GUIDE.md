# ===================================
# COMPLETE PROJECT SETUP GUIDE
# ===================================

## 📋 Prerequisites

- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- Docker & Docker Compose (optional)

## 🚀 Quick Start (Development)

### 1. Clone Repository
```bash
git clone <your-repo-url>
cd Prompt-Exchanger
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Edit .env and fill in your values:
# - DATABASE_URL
# - JWT_ACCESS_SECRET
# - JWT_REFRESH_SECRET
# - OPENAI_API_KEY (optional)
# - REPLICATE_API_TOKEN (optional)

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Seed database (optional)
npm run db:seed

# Start development server
npm run dev
```

Backend will run on: http://localhost:3000

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Edit .env.local:
# NEXT_PUBLIC_API_URL=http://localhost:3000/api

# Start development server
npm run dev
```

Frontend will run on: http://localhost:3001

### 4. Prompt Builder Setup
```bash
cd prompt-builder

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local

# Edit .env.local:
# NEXT_PUBLIC_API_URL=http://localhost:3000/api

# Start development server
npm run dev
```

Prompt Builder will run on: http://localhost:3000

## 🐳 Docker Setup (Recommended)

### Development
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Services:
- Backend: http://localhost:3000
- Frontend: http://localhost:3001
- PostgreSQL: localhost:5432
- Redis: localhost:6380

### Production
```bash
# Copy production environment
cp .env.prod.example .env

# Edit .env with production values

# Start production containers
docker-compose -f docker-compose.prod.yml up -d

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
npm run test:coverage
```

### Frontend Tests
```bash
cd frontend
npm test
```

### E2E Tests (Prompt Builder)
```bash
cd prompt-builder
npm run test:e2e
```

### Load Testing
```bash
# Install k6
# macOS: brew install k6
# Linux: sudo apt install k6
# Windows: choco install k6

# Run load tests
k6 run tests/load-test.js
```

## 📊 Monitoring

### Prometheus Metrics
```
http://localhost:3000/metrics
```

### Health Checks
```
http://localhost:3000/health    # Liveness
http://localhost:3000/ready     # Readiness
```

### Queue Stats
```
http://localhost:3000/api/queues/stats
```

## 🔒 Security

### Generate Strong Secrets
```bash
# JWT secrets (32+ characters)
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Environment Variables Security
- Never commit `.env` files
- Use strong passwords in production
- Rotate secrets regularly
- Use secret management systems (AWS Secrets Manager, HashiCorp Vault)

### GitHub Secrets (CI/CD)
Add these secrets to your GitHub repository:
- `GITLEAKS_LICENSE` (optional)
- `SENTRY_DSN` (optional)
- `DOCKER_USERNAME` (for deployment)
- `DOCKER_PASSWORD` (for deployment)

## 📚 Documentation

### API Documentation
```
http://localhost:3000/api-docs (coming soon - Swagger UI)
```

### Database Schema
```bash
cd backend
npx prisma studio
```

## 🛠️ Development Tools

### Pre-commit Hooks (Recommended)
```bash
# Install Husky
npm install -D husky lint-staged

# Setup hooks
npx husky install

# Copy example hooks
cp .husky/pre-commit.example .husky/pre-commit
cp .husky/commit-msg.example .husky/commit-msg

# Make executable
chmod +x .husky/pre-commit
chmod +x .husky/commit-msg
```

### Linting
```bash
# Backend
cd backend
npm run lint
npm run format

# Frontend
cd frontend
npm run lint
```

### Type Checking
```bash
# Backend
cd backend
npm run type-check

# Frontend
cd frontend
npm run type-check
```

## 📦 Database Management

### Migrations
```bash
cd backend

# Create migration
npx prisma migrate dev --name migration_name

# Deploy migration (production)
npx prisma migrate deploy

# Reset database (development only)
npx prisma migrate reset
```

### Backup Database
```bash
# Automated backup script
./scripts/backup-db.sh

# Manual backup
docker exec fluxai-postgres pg_dump -U fluxai fluxai_unified > backup.sql

# Restore backup
docker exec -i fluxai-postgres psql -U fluxai fluxai_unified < backup.sql
```

## 🚢 Deployment

### Build for Production
```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build

# Prompt Builder
cd prompt-builder
npm run build
```

### Environment Variables (Production)
Ensure these are set:
- `NODE_ENV=production`
- Strong `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`
- Production `DATABASE_URL`
- Production `REDIS_URL`
- `FRONTEND_URL` (your domain)

### Docker Deployment
```bash
# Build images
docker-compose -f docker-compose.prod.yml build

# Start services
docker-compose -f docker-compose.prod.yml up -d

# Check logs
docker-compose -f docker-compose.prod.yml logs -f
```

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Docker Issues
```bash
# Remove all containers and volumes
docker-compose down -v

# Rebuild without cache
docker-compose build --no-cache

# Check container logs
docker logs <container-name>
```

### Database Connection Issues
```bash
# Test PostgreSQL connection
docker exec fluxai-postgres psql -U fluxai -d fluxai_unified -c "SELECT 1"

# Test Redis connection
docker exec prompt-builder-redis redis-cli ping
```

## 📖 Additional Resources

- [Architecture Documentation](./ARCHITECTURE.md)
- [API Documentation](./docs/api/)
- [Security Guidelines](./SECURITY_AND_BACKEND_IMPROVEMENTS.md)
- [Contribution Guidelines](./CONTRIBUTING.md)

## 💬 Support

For issues and questions:
- GitHub Issues: <your-repo-url>/issues
- Discord: (coming soon)
- Email: support@promptbuilder.com

## 📝 License

MIT License - see LICENSE file for details
