# 🎨 FLUX AI PRO - Advanced AI Image Generation Platform

A comprehensive platform for AI-powered image generation with support for multiple providers (FLUX, Midjourney, Gemini, Kling), batch processing, workflow automation, and collaborative features.

![Version](https://img.shields.io/badge/version-2.0.0-blue)
![Status](https://img.shields.io/badge/status-production--ready-green)

---

## ✨ Features

### 🚀 Core Features
- **Multi-Provider Support** - FLUX, Midjourney, Gemini, Kling integration
- **Advanced Prompt Builder** - Interactive UI for crafting perfect prompts
- **Batch Generation** - Generate across multiple providers simultaneously
- **Workflow Recording** - Record and share your creative process
- **Collections** - Organize images with drag-and-drop interface
- **Template Marketplace** - Browse and share prompt templates

### 🤖 AI Features
- **Enhanced AI Assistant** - 9 modes (optimize, negative, style, translate, etc.)
- **Multi-turn Conversations** - Context-aware prompt suggestions
- **Provider-Specific Optimization** - Tailored suggestions per AI model
- **Multi-language Support** - Turkish & English with auto-detection

### 🎨 UI/UX Features
- **Three Theme Modes** - Light, Dark, and Neon themes
- **Responsive Design** - Mobile, tablet, and desktop optimized
- **Real-time Updates** - Live progress tracking for generations
- **Drag & Drop** - Intuitive file uploads and organization

---

## 📦 Quick Start

### Prerequisites
- Node.js 18+ and npm
- PostgreSQL database
- Redis server

### 1. Clone & Install

```bash
# Clone repository
git clone <repository-url>
cd Prompt-Exchanger

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment

#### Backend (.env)
```bash
cd backend
cp .env.example .env
```

Edit `.env` with your configuration:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/fluxaipro"
REDIS_HOST="localhost"
REDIS_PORT="6379"
JWT_ACCESS_SECRET="your-secret-key"
OPENAI_API_KEY="sk-..."
FLUX_API_KEY="your-flux-key"
```

#### Frontend (.env.local)
```bash
cd frontend
cp .env.example .env.local
```

Edit `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

### 3. Setup Database

```bash
cd backend

# Run migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate
```

### 4. Start Services

```bash
# Backend (Terminal 1)
cd backend
npm run dev
# → http://localhost:3000

# Frontend (Terminal 2)
cd frontend
npm run dev
# → http://localhost:3001
```

---

## 🐳 Docker Quick Start

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Services:
- Frontend: http://localhost:3001
- Backend API: http://localhost:3000
- PostgreSQL: localhost:5432
- Redis: localhost:6379

---

## 🏗️ Tech Stack

### Backend
- Node.js 18+ & Express.js
- PostgreSQL with Prisma ORM
- BullMQ with Redis for job queues
- Passport.js & JWT for authentication
- OpenAI GPT-4 for AI assistant

### Frontend
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS 4
- Framer Motion
- Zustand state management
- React Hook Form + Zod

---

## 📁 Project Structure

```
Prompt-Exchanger/
├── backend/
│   ├── src/
│   │   ├── controllers/        # Request handlers
│   │   ├── services/          # Business logic
│   │   │   ├── ai/           # AI assistant
│   │   │   ├── storage/      # Storage providers
│   │   │   ├── batchGeneration.service.ts
│   │   │   └── workflow.service.ts
│   │   ├── routes/
│   │   │   └── v1/           # API v1 routes
│   │   ├── middleware/       # Express middleware
│   │   └── config/          # Configuration
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js pages
│   │   │   ├── collections/
│   │   │   ├── marketplace/
│   │   │   ├── batch/
│   │   │   └── workflows/
│   │   ├── components/      # React components
│   │   ├── lib/
│   │   │   └── api-client.ts # API client
│   │   ├── theme/           # Theme system
│   │   └── i18n/            # Translations
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

---

## 🚀 New Features (v2.0)

### Collections
Organize and manage your generated images with drag-and-drop interface.

**Pages:**
- `/collections` - List all collections
- `/collections/[id]` - View collection details

### Template Marketplace
Browse, search, and share prompt templates with the community.

**Pages:**
- `/marketplace` - Browse templates

### Batch Generation
Generate the same prompt across multiple AI providers to compare results.

**Pages:**
- `/batch` - Create new batch
- `/batch/[id]` - View batch results

### Workflows
Record step-by-step creative processes and share with others.

**Pages:**
- `/workflows` - List workflows
- `/workflows/new` - Record new workflow
- `/workflows/[id]` - Play workflow

---

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

### Key Endpoints

#### Batch Generation
```
POST   /batch              - Submit batch
GET    /batch/:id          - Get batch status
DELETE /batch/:id          - Cancel batch
```

#### Workflows
```
POST   /workflows          - Create workflow
GET    /workflows/:id      - Get workflow
DELETE /workflows/:id      - Delete workflow
POST   /workflows/:id/clone - Clone workflow
GET    /workflows/share/:token - Get shared workflow
```

#### Collections
```
GET    /collections        - List collections
POST   /collections        - Create collection
GET    /collections/:id    - Get collection
PUT    /collections/:id    - Update collection
DELETE /collections/:id    - Delete collection
```

Full API docs at `/api-docs` when server is running.

---

## 🎨 Theme System

Three beautiful themes available:
- **Light** - Clean and bright
- **Dark** - Professional dark mode (default)
- **Neon** - Vibrant and colorful

Users can switch themes via sidebar. Preference saved to localStorage.

---

## 🌍 Internationalization

Supported languages:
- 🇬🇧 English (en)
- 🇹🇷 Türkçe (tr)

Auto-detection based on browser settings.

---

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

---

## 📊 Monitoring

### Health Checks
- **Health:** `/health` - Basic health check
- **Ready:** `/ready` - Readiness probe (DB + Redis)
- **Metrics:** `/metrics` - Prometheus metrics

### Logging
- Winston for structured logging
- Request ID tracking
- Slow query detection

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Open Pull Request

---

## 📝 Documentation

- **[Integration Guide](./INTEGRATION_COMPLETE.md)** - Deployment guide
- **[Implementation Summary](./FINAL_IMPLEMENTATION_SUMMARY.md)** - Feature details
- **[Quick Start](./SON_ADIMLAR.md)** - Turkish quick start guide

---

## 📞 Support

For issues and questions:
- GitHub Issues
- Documentation files in `/docs`

---

## 🗺️ Roadmap

### v2.1 (Planned)
- Video generation support
- Advanced image editing
- Team collaboration
- Mobile apps

---

**Version:** 2.0.0
**Status:** Production Ready
**Last Updated:** 2025-11-29

**Built with ❤️ using FLUX AI**
