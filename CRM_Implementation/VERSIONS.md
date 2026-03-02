# ApnaStack — Pinned Dependency Versions

> **Purpose**: Lock all dependency versions to prevent breaking changes during development  
> **Last Verified**: 2026-02-14  
> **Rule**: Always use **exact versions** (`5.22.0`) — never ranges (`^5.22.0` or `~5.22.0`)

---

## Runtime & Tooling

| Tool | Pinned Version | Notes |
|------|---------------|-------|
| **Node.js** | `20.11.0` LTS | Use nvm: `nvm install 20.11.0 && nvm use 20.11.0` |
| **pnpm** | `9.1.0` | Set via `corepack enable && corepack prepare pnpm@9.1.0 --activate` |
| **Turborepo** | `2.3.3` | `"turbo": "2.3.3"` in root `package.json` |
| **Docker Desktop** | `4.37+` | For `docker-compose.dev.yml` |
| **Git** | `2.43+` | — |

---

## Backend (apps/api)

| Package | Pinned Version | Sprint | Notes |
|---------|---------------|--------|-------|
| **@nestjs/core** | `10.4.15` | 01 | NestJS 10.x (do NOT upgrade to 11.x — breaking changes) |
| **@nestjs/common** | `10.4.15` | 01 | Must match @nestjs/core |
| **@nestjs/platform-express** | `10.4.15` | 01 | Must match @nestjs/core |
| **@nestjs/config** | `3.3.0` | 01 | — |
| **@nestjs/event-emitter** | `2.1.1` | 01 | EventEmitter2 wrapper |
| **@nestjs/bull** | `10.2.3` | 06 | BullMQ job queue integration |
| **@nestjs/swagger** | `7.4.2` | 01 | API docs |
| **nestjs-pino** | `4.1.0` | 01 | Structured logging |
| **pino** | `9.6.0` | 01 | — |
| **pino-pretty** | `11.3.0` | 01 | Dev log formatting |
| **zod** | `3.24.1` | 01 | Env + input validation |
| **@nestjs/jwt** | `10.2.0` | 02 | JWT auth |
| **@nestjs/passport** | `10.0.3` | 02 | Auth strategies |
| **passport-jwt** | `4.0.1` | 02 | JWT strategy |
| **bcryptjs** | `2.4.3` | 02 | Password hashing |
| **helmet** | `8.0.0` | 01 | Security headers |
| **@nestjs/throttler** | `6.3.0` | 01 | Rate limiting |
| **eventemitter2** | `6.4.9` | 01 | Event bus |
| **dayjs** | `1.11.13` | 01 | Date/time utilities |

---

## Database

| Package | Pinned Version | Sprint | Notes |
|---------|---------------|--------|-------|
| **prisma** (CLI) | `5.22.0` | 01 | Schema management (do NOT upgrade to 6.x) |
| **@prisma/client** | `5.22.0` | 01 | Must match prisma CLI |
| **PostgreSQL** | `16` | 01 | Docker image: `postgres:16-alpine` |
| **Redis** | `7` | 01 | Docker image: `redis:7-alpine` |
| **ioredis** | `5.4.2` | 01 | Redis client |
| **bullmq** | `5.34.8` | 06 | Job queue (email sync, campaigns) |

---

## Frontend (apps/web)

| Package | Pinned Version | Sprint | Notes |
|---------|---------------|--------|-------|
| **vite** | `6.0.x` | 01 | Vite 6 build tool + dev server (HMR < 50ms) |
| **react** | `19.0.x` | 01 | React 19 (latest, Actions, use(), transitions) |
| **react-dom** | `19.0.x` | 01 | Must match react |
| **shadcn/ui** | `2.1.8` | 01 | `npx shadcn@2.1.8 init` (pin the CLI version) |
| **tailwindcss** | `3.4.17` | 01 | Tailwind CSS 3.x (do NOT upgrade to 4.x) |
| **@radix-ui/*** | `1.x` | 01 | Shadcn underlying primitives — auto-installed |
| **lucide-react** | `0.468.0` | 01 | Icons |
| **react-hook-form** | `7.54.2` | 03 | Form management |
| **@hookform/resolvers** | `3.9.1` | 03 | Zod + react-hook-form bridge |
| **@tanstack/react-query** | `5.62.16` | 03 | Server state management |
| **@tanstack/react-table** | `8.20.6` | 03 | Data tables |
| **reactflow** | `11.11.4` | 09 | Visual flow builder (chatbot, workflows) |
| **recharts** | `2.15.0` | 08 | Dashboard charts |
| **socket.io-client** | `4.8.1` | 09 | Real-time messaging |

---

## Email & Messaging (Sprint 06, 09)

| Package | Pinned Version | Sprint | Notes |
|---------|---------------|--------|-------|
| **imapflow** | `1.0.171` | 06 | IMAP client |
| **nodemailer** | `6.9.16` | 06 | SMTP send |
| **mailparser** | `3.7.1` | 06 | MIME parsing |
| **socket.io** | `4.8.1` | 09 | Server-side real-time |

---

## AI (Sprint 18+)

| Package | Pinned Version | Sprint | Notes |
|---------|---------------|--------|-------|
| **openai** | `4.77.0` | 18 | OpenAI SDK |
| **ai** (Vercel AI SDK) | `3.x` | 18 | LLM streaming + function calling (Agent framework — NOT LangChain) |
| **@langchain/textsplitters** | `0.1.x` | 18 | Text chunking for RAG only (⚠️ NOT used as agent framework — see Master Plan D9) |
| **pgvector** | `0.2.0` | 18 | Vector search in PostgreSQL |

---

## Testing & DevOps

| Package | Pinned Version | Sprint | Notes |
|---------|---------------|--------|-------|
| **typescript** | `5.7.2` | 01 | —  |
| **prettier** | `3.4.2` | 01 | Code formatting |
| **eslint** | `9.17.0` | 01 | Linting |
| **vitest** | `2.1.8` | 01 | Unit tests |
| **@playwright/test** | `1.49.1` | 01 | E2E tests |
| **@types/node** | `20.11.0` | 01 | Must match Node.js version |

---

## Docker Images

| Image | Tag | Sprint |
|-------|-----|--------|
| `postgres` | `16-alpine` | 01 |
| `redis` | `7-alpine` | 01 |
| `minio/minio` | `latest` | 01 |
| `mailhog/mailhog` | `latest` | 01 |

---

## Version Update Policy

1. **During development**: Do NOT update any version unless there's a specific bug fix needed
2. **After MVP**: Review and update one package at a time with full test suite
3. **Major versions** (e.g., Vite 6→7, NestJS 10→11, Prisma 5→6): Require a dedicated migration sprint
4. **Security patches**: Apply only to the pinned minor version (e.g., `5.22.0` → `5.22.1`)
