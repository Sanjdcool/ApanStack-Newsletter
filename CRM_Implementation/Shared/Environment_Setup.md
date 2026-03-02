# Environment Setup Guide

> **Purpose**: Local development environment setup for ApnaStack  
> **Version**: 2.0 | **Updated**: 2026-02-16  
> **Prerequisites**: Node.js 20.11.0, pnpm 9.1.0, Docker Desktop 4.37+, Git 2.43+  
> **Version Reference**: See [VERSIONS.md](../VERSIONS.md) for all pinned dependency versions

---

## Quick Start

```bash
# 0. Install prerequisites (one-time)
nvm install 20.11.0 && nvm use 20.11.0
corepack enable && corepack prepare pnpm@9.1.0 --activate

# 1. Clone & install
git clone <repo-url> apnastack
cd apnastack
pnpm install

# 2. Start infrastructure
docker compose -f docker-compose.dev.yml up -d  # PostgreSQL + Redis + MinIO + Mailhog

# 3. Setup database
cp .env.example .env  # Edit with your values
pnpm prisma migrate dev
pnpm prisma db seed

# 4. Run development servers
pnpm dev  # Starts API (:4000) + Web (:3000) + Worker concurrently
```

---

## Infrastructure (Docker Compose)

```yaml
# docker-compose.dev.yml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine  # pgvector added via extension in migration
    environment:
      POSTGRES_DB: apnastack_dev
      POSTGRES_USER: apnastack
      POSTGRES_PASSWORD: dev_password
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U apnastack"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5

  minio:
    image: minio/minio
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    ports:
      - "9000:9000"    # API
      - "9001:9001"    # Console UI
    volumes:
      - miniodata:/data

  mailhog:
    image: mailhog/mailhog
    ports:
      - "1025:1025"    # SMTP
      - "8025:8025"    # Web UI (http://localhost:8025)

volumes:
  pgdata:
  miniodata:
```

### Standard Port Map

| Service | Port | URL |
|:--|:--:|:--|
| Vite Dev Server | **5173** | http://localhost:5173 |
| NestJS API | **4000** | http://localhost:4000 |
| PostgreSQL | **5432** | `postgresql://localhost:5432/apnastack_dev` |
| Redis | **6379** | `redis://localhost:6379` |
| MinIO API | **9000** | http://localhost:9000 |
| MinIO Console | **9001** | http://localhost:9001 |
| Mailhog SMTP | **1025** | (SMTP only, no browser) |
| Mailhog Web | **8025** | http://localhost:8025 |

---

## Environment Variables (.env)

```bash
# ─── Database ───
DATABASE_URL="postgresql://apnastack:dev_password@localhost:5432/apnastack_dev"

# ─── Redis ───
REDIS_URL="redis://localhost:6379"

# ─── Auth ───
JWT_SECRET="your-dev-jwt-secret-change-in-production"
JWT_EXPIRY="1h"
REFRESH_TOKEN_EXPIRY="7d"
NEXTAUTH_SECRET="your-nextauth-secret"
NEXTAUTH_URL="http://localhost:3000"

# ─── Encryption ───
ENCRYPTION_KEY="your-32-char-encryption-key-here"

# ─── Storage (MinIO) ───
S3_ENDPOINT="http://localhost:9000"
S3_ACCESS_KEY="minioadmin"
S3_SECRET_KEY="minioadmin"
S3_BUCKET="apnastack-uploads"

# ─── WhatsApp (Cloud API) ───
WHATSAPP_ACCESS_TOKEN=""
WHATSAPP_PHONE_NUMBER_ID=""
WHATSAPP_BUSINESS_ACCOUNT_ID=""
WHATSAPP_WEBHOOK_VERIFY_TOKEN="your-verify-token"

# ─── Meta (Instagram + Facebook) ───
META_APP_ID=""
META_APP_SECRET=""
META_WEBHOOK_VERIFY_TOKEN=""

# ─── AI (OpenAI) ───
OPENAI_API_KEY=""

# ─── Push Notifications ───
VAPID_PUBLIC_KEY=""
VAPID_PRIVATE_KEY=""

# ─── Email (SMTP) ───
SMTP_HOST=""
SMTP_PORT=587
SMTP_USER=""
SMTP_PASSWORD=""
SMTP_FROM="noreply@apnastack.com"

# ─── App ───
NODE_ENV="development"
API_PORT=4000
WEB_PORT=3000
ALLOWED_ORIGINS="http://localhost:3000"
```

---

## Monorepo Structure

> **Authoritative source**: Sprint 01 specification

```
apnastack/
├── apps/
│   ├── api/              # NestJS backend (:4000)
│   ├── web/              # React 19 + Vite frontend (:5173)
│   └── worker/           # BullMQ background workers
├── packages/
│   ├── database/         # Prisma schema, migrations, seed
│   ├── shared/           # Shared types, utils, constants, validators
│   ├── config/           # Environment config, Zod schemas
│   ├── ui/               # Shared React components (shadcn/ui based)
│   └── eslint-config/    # Shared ESLint rules
├── docker-compose.dev.yml
├── turbo.json
├── package.json          # "packageManager": "pnpm@9.1.0"
├── pnpm-workspace.yaml
├── .env.example
└── .env
```

---

## Key Commands

| Command | What It Does |
|:--|:--|
| `pnpm dev` | Start all apps (API + Web + Worker) via Turborepo |
| `pnpm dev --filter api` | Start API only |
| `pnpm dev --filter web` | Start Web only |
| `pnpm prisma migrate dev` | Run pending migrations |
| `pnpm prisma studio` | Open Prisma database browser |
| `pnpm prisma db seed` | Seed development data |
| `pnpm test` | Run all unit tests (Vitest) |
| `pnpm test:e2e` | Run E2E tests (Playwright) |
| `pnpm lint` | Lint all packages (ESLint 9) |
| `pnpm build` | Build for production |
| `pnpm turbo run build --filter=api` | Build specific package |
