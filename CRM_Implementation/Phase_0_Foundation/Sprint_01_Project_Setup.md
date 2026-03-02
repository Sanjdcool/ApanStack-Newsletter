# Sprint 01: Project Setup & Scaffolding

> **Phase**: 0 — Foundation | **Duration**: 2 weeks (Days 1–14)  
> **Goal**: Monorepo scaffolding, design system, shared utilities, Docker dev environment  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: Node.js 20.11.0, pnpm 9.1.0, Docker Desktop, PostgreSQL 16, Redis 7, Git  
> **Version Lock**: All dependency versions pinned in [`VERSIONS.md`](file:///d:/Interview%20Prep/GitHub/CRM%20WA/Future%20SMB%20CRM/Implementation/VERSIONS.md) — use exact versions only

---

## 📋 Sprint Checklist

### Day 1–2: Monorepo Initialization
- [ ] **T1.1** Initialize Turborepo monorepo
- [ ] **T1.2** Configure workspace packages structure
- [ ] **T1.3** Setup shared TypeScript config
- [ ] **T1.4** Setup shared ESLint + Prettier config
- [ ] **T1.5** Initialize Git repo with `.gitignore`, `.editorconfig`
- [ ] **T1.6** Create README.md with project overview

### Day 3–4: Database & ORM Foundation
- [ ] **T2.1** Initialize Prisma in `packages/database`
- [ ] **T2.2** Create base schema with `Organization` and `User` models
- [ ] **T2.3** Implement RLS helper functions
- [ ] **T2.4** Create seed script for development data
- [ ] **T2.5** Setup migration workflow

### Day 5–6: Backend Scaffolding (NestJS)
- [ ] **T3.1** Initialize NestJS app in `apps/api`
- [ ] **T3.2** Configure module structure (core, shared, health)
- [ ] **T3.3** Setup environment config with Zod validation
- [ ] **T3.4** Create health check endpoint
- [ ] **T3.5** Setup Pino structured logging
- [ ] **T3.6** Configure CORS, helmet, rate limiting

### Day 7–8: Frontend Scaffolding (React 19 + Vite)
- [ ] **T4.1** Initialize React 19 + Vite app in `apps/web`
- [ ] **T4.2** Configure App Router structure
- [ ] **T4.3** Setup Shadcn/ui component library
  - [ ] **T4.3a** Install Sprint 01 base components (button, input, card, dialog, dropdown-menu, sidebar, sheet, avatar, badge, separator, table, tabs, toast, tooltip)
  - [ ] **T4.3b** Install Sprint 03–08 CRM components (select, combobox, command, popover, form, label, textarea, checkbox, radio-group, switch, calendar, date-picker, slider, progress, skeleton, scroll-area, pagination, alert, collapsible, accordion, hover-card, context-menu, menubar, navigation-menu, resizable, sonner, chart)
  - [ ] **T4.3c** Wire design tokens into Shadcn `globals.css` (map `--color-*` → Shadcn CSS variables)
- [ ] **T4.4** Create design system tokens (colors, typography, spacing)
  - [ ] **T4.4a** Define responsive breakpoints (`sm:640px`, `md:768px`, `lg:1024px`, `xl:1280px`, `2xl:1536px`)
  - [ ] **T4.4b** Create mobile-first layout utilities (sidebar collapse, stacked layouts)
- [ ] **T4.5** Build layout shell (sidebar, topbar, main content area)
- [ ] **T4.6** Create design system preview page (`/dev/design-system`)

### Day 9–10: Shared Packages & Utilities
- [ ] **T5.1** Create `packages/shared` with common types/interfaces
- [ ] **T5.2** Create `packages/config` for shared env/config schemas
- [ ] **T5.3** Extract event bus pattern (from Chatwoot Wisper → NestJS EventEmitter)
- [ ] **T5.4** Create API response/error standard formats
- [ ] **T5.5** Setup date/time utilities (dayjs with IST default)

### Day 11–12: Docker & Dev Environment
- [ ] **T6.1** Create `docker-compose.dev.yml` with all services
- [ ] **T6.2** Create `.env.example` with all variables documented
- [ ] **T6.3** Setup MinIO for local S3-compatible storage
- [ ] **T6.4** Setup Mailhog for email testing
- [ ] **T6.5** Create `scripts/setup.sh` one-command bootstrap
- [ ] **T6.6** Test full stack startup from clean checkout

### Day 13–14: CI/CD & Testing Foundation
- [ ] **T7.1** Setup Vitest for unit testing
- [ ] **T7.2** Setup Playwright for E2E testing
- [ ] **T7.3** Create GitHub Actions PR check workflow
- [ ] **T7.4** Configure test database factory
- [ ] **T7.5** Write smoke tests (health endpoint, frontend render, DB connection)
- [ ] **T7.6** Create license-debt scanner script

---

## 🔧 Detailed Implementation Guide

### T1.1–T1.6: Monorepo Initialization

#### Workspace Structure

```
apnastack/
├── apps/
│   ├── api/                    # NestJS backend
│   └── web/                    # React 19 + Vite frontend
├── packages/
│   ├── database/               # Prisma schema + client + migrations
│   ├── shared/                 # Shared TypeScript types, utilities
│   ├── config/                 # Environment config schemas (Zod)
│   ├── ui/                     # Shared UI components (Shadcn/ui extensions)
│   └── eslint-config/          # Shared ESLint configuration
├── docker/
│   └── docker-compose.dev.yml  # Development services
├── scripts/
│   ├── setup.sh                # One-command bootstrap
│   └── license-debt-scan.sh    # AGPL debt scanner
├── turbo.json                  # Turborepo pipeline config
├── package.json                # Root workspace config
├── tsconfig.base.json          # Base TypeScript config
├── .env.example                # Environment template
├── .gitignore
├── .editorconfig
└── README.md
```

#### Commands to Execute

```bash
# Step 1: Create project directory
mkdir apnastack && cd apnastack

# Step 2: Initialize with pnpm (recommended for Turborepo)
pnpm init

# Step 3: Install Turborepo
pnpm add -D turbo

# Step 4: Create workspace structure
mkdir -p apps/api apps/web
mkdir -p packages/database packages/shared packages/config packages/ui packages/eslint-config
mkdir -p docker scripts
```

#### turbo.json Configuration

```json
{
  "$schema": "https://turbo.build/schema.json",
  "globalDependencies": [".env"],
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "dependsOn": ["^build"]
    },
    "test": {
      "dependsOn": ["^build"]
    },
    "test:e2e": {
      "dependsOn": ["build"]
    },
    "db:generate": {
      "cache": false
    },
    "db:migrate": {
      "cache": false
    }
  }
}
```

#### Root package.json

```json
{
  "name": "apnastack",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "turbo dev",
    "build": "turbo build",
    "lint": "turbo lint",
    "test": "turbo test",
    "test:e2e": "turbo test:e2e",
    "db:generate": "turbo db:generate",
    "db:migrate": "turbo db:migrate",
    "db:seed": "pnpm --filter @apnastack/database seed",
    "format": "prettier --write \"**/*.{ts,tsx,js,jsx,json,md}\"",
    "clean": "turbo clean && rm -rf node_modules"
  },
  "devDependencies": {
    "turbo": "2.3.3",
    "prettier": "3.4.2",
    "typescript": "5.7.2"
  },
  "packageManager": "pnpm@9.1.0",
  "engines": {
    "node": "20.11.0"
  }
}
```

#### tsconfig.base.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "paths": {
      "@apnastack/database": ["./packages/database/src"],
      "@apnastack/shared": ["./packages/shared/src"],
      "@apnastack/config": ["./packages/config/src"],
      "@apnastack/ui": ["./packages/ui/src"]
    }
  },
  "exclude": ["node_modules", "dist", ".next"]
}
```

---

### T2.1–T2.5: Database & ORM Foundation

#### Prisma Schema (Initial — `packages/database/prisma/schema.prisma`)

```prisma
generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["multiSchema", "postgresqlExtensions"]
}

datasource db {
  provider   = "postgresql"
  url        = env("DATABASE_URL")
  extensions = [pgcrypto, pg_trgm]
}

// ========================
// CORE: Multi-Tenant Foundation
// ========================

model Organization {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  name        String   @db.VarChar(255)
  slug        String   @unique @db.VarChar(100)
  domain      String?  @db.VarChar(255)
  logo        String?  @db.Text
  settings    Json     @default("{}")
  plan        Plan     @default(FREE)
  maxUsers    Int      @default(3) @map("max_users")
  isActive    Boolean  @default(true) @map("is_active")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  // Relations
  users       OrganizationUser[]

  @@map("organizations")
}

model User {
  id              String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  email           String    @unique @db.VarChar(320)
  name            String    @db.VarChar(255)
  avatarUrl       String?   @map("avatar_url") @db.Text
  passwordHash    String?   @map("password_hash") @db.Text
  emailVerifiedAt DateTime? @map("email_verified_at")
  lastLoginAt     DateTime? @map("last_login_at")
  isActive        Boolean   @default(true) @map("is_active")
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")

  // Relations
  organizations   OrganizationUser[]

  @@map("users")
}

model OrganizationUser {
  id        String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId     String   @map("org_id") @db.Uuid
  userId    String   @map("user_id") @db.Uuid
  role      Role     @default(MEMBER)
  isActive  Boolean  @default(true) @map("is_active")
  joinedAt  DateTime @default(now()) @map("joined_at")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  // Relations
  organization Organization @relation(fields: [orgId], references: [id], onDelete: Cascade)
  user         User         @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([orgId, userId])
  @@index([orgId])
  @@index([userId])
  @@map("organization_users")
}

// ========================
// ENUMS
// ========================

enum Plan {
  FREE
  STARTER    // $15/user/month
  GROWTH     // $30/user/month
  BUSINESS   // $50/user/month

  @@map("plan")
}

enum Role {
  OWNER
  ADMIN
  MANAGER
  MEMBER
  VIEWER

  @@map("role")
}
```

#### RLS Helper SQL (Applied via migration)

```sql
-- Enable RLS on tenant-scoped tables
-- This will be added as tables are created in future sprints

-- Template for every tenant-scoped table:
-- ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY tenant_isolation ON table_name
--   USING (org_id = current_setting('app.current_org_id')::uuid);

-- Helper function to set current tenant context
CREATE OR REPLACE FUNCTION set_tenant_context(tenant_id UUID)
RETURNS VOID AS $$
BEGIN
  PERFORM set_config('app.current_org_id', tenant_id::text, true);
END;
$$ LANGUAGE plpgsql;

-- Helper function to get current tenant
CREATE OR REPLACE FUNCTION get_current_tenant()
RETURNS UUID AS $$
BEGIN
  RETURN current_setting('app.current_org_id', true)::uuid;
END;
$$ LANGUAGE plpgsql;
```

#### Seed Script (`packages/database/prisma/seed.ts`)

```typescript
import { PrismaClient, Plan, Role } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create demo organization
  const org = await prisma.organization.upsert({
    where: { slug: 'demo-company' },
    update: {},
    create: {
      name: 'Demo Company',
      slug: 'demo-company',
      plan: Plan.GROWTH,
      maxUsers: 10,
      settings: {
        timezone: 'Asia/Kolkata',
        currency: 'INR',
        language: 'en',
        dateFormat: 'DD/MM/YYYY',
      },
    },
  });

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@demo.apnastack.com' },
    update: {},
    create: {
      email: 'admin@demo.apnastack.com',
      name: 'Admin User',
      emailVerifiedAt: new Date(),
    },
  });

  // Create sales user
  const sales = await prisma.user.upsert({
    where: { email: 'sales@demo.apnastack.com' },
    update: {},
    create: {
      email: 'sales@demo.apnastack.com',
      name: 'Sales Rep',
      emailVerifiedAt: new Date(),
    },
  });

  // Link users to org
  await prisma.organizationUser.upsert({
    where: { orgId_userId: { orgId: org.id, userId: admin.id } },
    update: {},
    create: { orgId: org.id, userId: admin.id, role: Role.OWNER },
  });

  await prisma.organizationUser.upsert({
    where: { orgId_userId: { orgId: org.id, userId: sales.id } },
    update: {},
    create: { orgId: org.id, userId: sales.id, role: Role.MEMBER },
  });

  console.log('✅ Seeded:', { org: org.slug, users: [admin.email, sales.email] });
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
```

---

### T3.1–T3.6: Backend Scaffolding (NestJS)

#### NestJS Initialization Commands

```bash
# Install NestJS CLI globally
pnpm add -g @nestjs/cli

# Create NestJS app (inside apps/api)
cd apps/api
nest new . --package-manager pnpm --skip-git

# Install core dependencies
pnpm add @nestjs/config @nestjs/throttler helmet
pnpm add pino pino-http nestjs-pino
pnpm add zod @anatine/zod-nestjs
pnpm add @apnastack/database @apnastack/shared @apnastack/config
```

#### Module Structure

```
apps/api/src/
├── main.ts                        # Bootstrap with Pino, CORS, Helmet
├── app.module.ts                  # Root module
├── modules/
│   ├── core/
│   │   ├── core.module.ts         # Database, cache, events
│   │   ├── database/
│   │   │   ├── database.module.ts # Prisma connection
│   │   │   ├── prisma.service.ts  # PrismaClient lifecycle
│   │   │   └── tenant.middleware.ts  # Set RLS context per request
│   │   ├── events/
│   │   │   ├── events.module.ts   # EventEmitter2 setup
│   │   │   └── event-bus.service.ts  # Typed event dispatcher
│   │   └── config/
│   │       └── env.validation.ts  # Zod schema for env vars
│   ├── health/
│   │   ├── health.module.ts
│   │   └── health.controller.ts   # /api/health endpoint
│   └── shared/
│       ├── decorators/
│       │   ├── current-user.decorator.ts
│       │   └── current-org.decorator.ts
│       ├── guards/
│       │   └── api-key.guard.ts
│       ├── interceptors/
│       │   └── transform.interceptor.ts  # Standard API response
│       ├── filters/
│       │   └── http-exception.filter.ts  # Standard error response
│       └── pipes/
│           └── zod-validation.pipe.ts
```

#### Environment Config Schema (`packages/config/src/env.ts`)

```typescript
import { z } from 'zod';

export const envSchema = z.object({
  // App
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  PORT: z.coerce.number().default(3001),
  API_URL: z.string().url().default('http://localhost:3001'),
  WEB_URL: z.string().url().default('http://localhost:3000'),
  
  // Database
  DATABASE_URL: z.string().url(),
  
  // Redis
  REDIS_URL: z.string().url().default('redis://localhost:6379'),
  
  // Auth (Sprint 02)
  JWT_SECRET: z.string().min(32).optional(),
  JWT_EXPIRY: z.string().default('15m'),
  REFRESH_TOKEN_EXPIRY: z.string().default('7d'),
  
  // Storage
  S3_ENDPOINT: z.string().url().default('http://localhost:9000'),
  S3_ACCESS_KEY: z.string().default('minioadmin'),
  S3_SECRET_KEY: z.string().default('minioadmin'),
  S3_BUCKET: z.string().default('apnastack'),
  S3_REGION: z.string().default('us-east-1'),
  
  // Email (Dev)
  SMTP_HOST: z.string().default('localhost'),
  SMTP_PORT: z.coerce.number().default(1025),
  
  // Feature Flags
  ENABLE_SOCIAL: z.coerce.boolean().default(false),
  ENABLE_WHATSAPP: z.coerce.boolean().default(false),
});

export type Env = z.infer<typeof envSchema>;
```

#### Standard API Response Format (`packages/shared/src/api-response.ts`)

```typescript
// Standard API response envelope — used across all endpoints
export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  meta?: {
    page?: number;
    pageSize?: number;
    total?: number;
    totalPages?: number;
  };
  timestamp: string;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
  timestamp: string;
}

// Standard error codes
export const ErrorCodes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  CONFLICT: 'CONFLICT',
  RATE_LIMITED: 'RATE_LIMITED',
  TENANT_NOT_FOUND: 'TENANT_NOT_FOUND',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;
```

#### Event Bus Service (Extracted from Chatwoot's Wisper pattern)

```typescript
// packages/shared/src/events/event-bus.types.ts
// Modeled after Chatwoot's Wisper pub/sub — ported to TypeScript

export interface DomainEvent<T = unknown> {
  type: string;
  payload: T;
  metadata: {
    orgId: string;
    userId: string;
    timestamp: Date;
    correlationId: string;
  };
}

// Registry of all domain events — add per sprint
export interface EventRegistry {
  // Sprint 01: Core
  'system.health_check': { status: string };
  
  // Sprint 02: Auth (placeholder — defined in Sprint 02 file)
  'auth.user_signed_up': { userId: string; orgId: string };
  'auth.user_logged_in': { userId: string };
  
  // Sprint 03: Contacts (placeholder)
  'contact.created': { contactId: string; orgId: string };
  'contact.updated': { contactId: string; changes: Record<string, unknown> };
  
  // Sprint 04: Deals (placeholder)
  'deal.stage_changed': { dealId: string; fromStage: string; toStage: string };
  
  // More events added per sprint...
}

export type EventType = keyof EventRegistry;
```

```typescript
// apps/api/src/modules/core/events/event-bus.service.ts
import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Logger } from 'nestjs-pino';
import { DomainEvent, EventRegistry, EventType } from '@apnastack/shared';
import { randomUUID } from 'crypto';

@Injectable()
export class EventBusService {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly logger: Logger,
  ) {}

  emit<T extends EventType>(
    type: T,
    payload: EventRegistry[T],
    metadata: { orgId: string; userId: string },
  ): void {
    const event: DomainEvent<EventRegistry[T]> = {
      type,
      payload,
      metadata: {
        ...metadata,
        timestamp: new Date(),
        correlationId: randomUUID(),
      },
    };

    this.logger.log(`Event dispatched: ${type}`, {
      eventType: type,
      orgId: metadata.orgId,
      correlationId: event.metadata.correlationId,
    });

    this.eventEmitter.emit(type, event);
  }
}
```

#### Health Check Controller

```typescript
// apps/api/src/modules/health/health.controller.ts
import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../core/database/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async check() {
    const dbHealthy = await this.prisma.$queryRaw`SELECT 1`
      .then(() => true)
      .catch(() => false);

    return {
      status: dbHealthy ? 'healthy' : 'degraded',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '0.1.0',
      services: {
        database: dbHealthy ? 'up' : 'down',
        // redis: added in Sprint 02
      },
    };
  }
}
```

---

### T4.1–T4.6: Frontend Scaffolding (React 19 + Vite)

#### Vite + React 19 Initialization

```bash
cd apps/web

# Initialize Vite + React 19 + TypeScript (SPA — no SSR needed for CRM dashboard)
# ADR-004: React 19 + Vite chosen over Next.js (SSR unnecessary, hydration issues with interactive components)
npm create vite@latest . -- --template react-ts

# Install Tailwind CSS 3.x (required by Shadcn/ui)
pnpm add -D tailwindcss@3.4.17 postcss autoprefixer
npx tailwindcss init -p

# Install Shadcn/ui CLI (pinned version)
npx -y shadcn@2.1.8 init
```

#### T4.3a: Shadcn Component Inventory — Sprint 01 (Base)

```bash
# Layout & Navigation
npx shadcn-ui@latest add sidebar sheet navigation-menu menubar

# Data Display
npx shadcn-ui@latest add card table badge avatar separator

# Form Inputs
npx shadcn-ui@latest add button input label

# Feedback
npx shadcn-ui@latest add toast tooltip sonner

# Overlays
npx shadcn-ui@latest add dialog dropdown-menu tabs
```

#### T4.3b: Shadcn Component Inventory — Sprint 03–08 (CRM Features)

```bash
# Sprint 03 (Contacts): Forms, filters, data tables
npx shadcn-ui@latest add form select combobox command popover textarea checkbox radio-group switch

# Sprint 04 (Pipeline): Kanban, popovers, context menus
npx shadcn-ui@latest add context-menu hover-card collapsible scroll-area

# Sprint 05 (Activities): Calendar, date pickers, timeline
npx shadcn-ui@latest add calendar date-picker accordion

# Sprint 06 (Email): Rich editor, attachments, pagination
npx shadcn-ui@latest add pagination resizable

# Sprint 07 (Automation): Workflow builder, conditional UI
npx shadcn-ui@latest add alert slider progress

# Sprint 08 (Dashboard): Charts, skeleton loading
npx shadcn-ui@latest add skeleton chart
```

> **Total**: ~40 Shadcn components. All installed upfront so the design system is complete from Day 1.

#### T4.3c: Theme Wiring — Map Tokens to Shadcn (`apps/web/src/app/globals.css`)

```css
/* Wire ApnaStack design tokens into Shadcn's CSS variable system */
@import '../styles/tokens.css';

@layer base {
  :root {
    /* Map ApnaStack tokens → Shadcn variables */
    --background: var(--color-bg-primary);
    --foreground: var(--color-text-primary);
    --card: var(--color-bg-secondary);
    --card-foreground: var(--color-text-primary);
    --popover: var(--color-bg-secondary);
    --popover-foreground: var(--color-text-primary);
    --primary: var(--color-primary-600);
    --primary-foreground: #ffffff;
    --secondary: var(--color-bg-tertiary);
    --secondary-foreground: var(--color-text-primary);
    --muted: var(--color-bg-tertiary);
    --muted-foreground: var(--color-text-secondary);
    --accent: var(--color-primary-100);
    --accent-foreground: var(--color-primary-900);
    --destructive: var(--color-danger);
    --destructive-foreground: #ffffff;
    --border: var(--color-border);
    --input: var(--color-border);
    --ring: var(--color-primary-500);
    --radius: var(--radius-md);
  }

  .dark {
    --background: #0a0a0f;
    --foreground: #e4e4e7;
    --card: #18181b;
    --card-foreground: #e4e4e7;
    --popover: #18181b;
    --popover-foreground: #e4e4e7;
    --primary: #3b82f6;
    --primary-foreground: #ffffff;
    --secondary: #27272a;
    --secondary-foreground: #e4e4e7;
    --muted: #27272a;
    --muted-foreground: #a1a1aa;
    --accent: #1e3a5f;
    --accent-foreground: #93c5fd;
    --destructive: #ef4444;
    --destructive-foreground: #ffffff;
    --border: #27272a;
    --input: #27272a;
    --ring: #3b82f6;
  }
}
```

#### T4.4a: Responsive Breakpoints (`tailwind.config.ts`)

```typescript
// apps/web/tailwind.config.ts — extend with ApnaStack breakpoints
import type { Config } from 'tailwindcss';

const config: Config = {
  // ... existing shadcn config
  theme: {
    screens: {
      'xs': '475px',    // Small phones (portrait)
      'sm': '640px',    // Large phones (landscape)
      'md': '768px',    // Tablets
      'lg': '1024px',   // Small laptops — sidebar collapses below this
      'xl': '1280px',   // Desktops
      '2xl': '1536px',  // Large monitors
    },
    extend: {
      // Sidebar responsive widths
      width: {
        'sidebar': '260px',
        'sidebar-collapsed': '60px',
      },
      // Max content widths
      maxWidth: {
        'content': '1400px',
      },
    },
  },
};

export default config;
```

**Responsive layout rules:**
| Breakpoint | Sidebar | Layout | Use Case |
|-----------|---------|--------|----------|
| `< 768px` (mobile) | Hidden (hamburger toggle) | Single column, stacked | Phone users |
| `768–1024px` (tablet) | Collapsed (icons only, 60px) | Main content fills rest | Tablet / small laptop |
| `> 1024px` (desktop) | Full (260px with labels) | Sidebar + content | Primary desktop |

#### T4.6: Design System Preview Page (`apps/web/src/app/(dashboard)/dev/design-system/page.tsx`)

```tsx
// Only visible in development — preview all components + tokens
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function DesignSystemPage() {
  if (process.env.NODE_ENV === 'production') return null;

  return (
    <div className="max-w-5xl mx-auto space-y-12 py-8">
      <h1 className="text-3xl font-bold">🎨 ApnaStack Design System</h1>

      {/* Color Palette */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Colors</h2>
        <div className="grid grid-cols-5 gap-3">
          {['50','100','200','300','400','500','600','700','800','900'].map(shade => (
            <div key={shade} className="text-center">
              <div className="h-12 rounded-md" style={{ background: `var(--color-primary-${shade})` }} />
              <span className="text-xs text-muted-foreground">primary-{shade}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-4">
          <div className="flex-1 h-12 rounded-md bg-[var(--color-success)] flex items-center justify-center text-white text-sm">Success</div>
          <div className="flex-1 h-12 rounded-md bg-[var(--color-warning)] flex items-center justify-center text-white text-sm">Warning</div>
          <div className="flex-1 h-12 rounded-md bg-[var(--color-danger)] flex items-center justify-center text-white text-sm">Danger</div>
          <div className="flex-1 h-12 rounded-md bg-[var(--color-info)] flex items-center justify-center text-white text-sm">Info</div>
        </div>
      </section>

      <Separator />

      {/* Typography */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Typography</h2>
        <div className="space-y-2">
          <p className="text-3xl font-bold">Heading 1 — text-3xl bold</p>
          <p className="text-2xl font-semibold">Heading 2 — text-2xl semibold</p>
          <p className="text-xl font-medium">Heading 3 — text-xl medium</p>
          <p className="text-base">Body text — text-base (1rem/16px)</p>
          <p className="text-sm text-muted-foreground">Secondary text — text-sm muted</p>
          <p className="text-xs text-muted-foreground">Caption — text-xs muted</p>
        </div>
      </section>

      <Separator />

      {/* Buttons */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Buttons</h2>
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
        </div>
      </section>

      <Separator />

      {/* Inputs */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Form Inputs</h2>
        <div className="grid grid-cols-2 gap-4 max-w-xl">
          <Input placeholder="Text input" />
          <Input type="email" placeholder="Email input" />
          <Input disabled placeholder="Disabled" />
        </div>
      </section>

      <Separator />

      {/* Badges */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Badges</h2>
        <div className="flex gap-2">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Destructive</Badge>
        </div>
      </section>

      <Separator />

      {/* Cards */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Cards</h2>
        <div className="grid grid-cols-3 gap-4">
          {['Total Contacts', 'Open Deals', 'Revenue'].map(title => (
            <Card key={title}>
              <CardHeader><CardTitle className="text-sm font-medium">{title}</CardTitle></CardHeader>
              <CardContent><p className="text-2xl font-bold">1,234</p></CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Separator />

      {/* Spacing & Radius Preview */}
      <section>
        <h2 className="text-xl font-semibold mb-4">Spacing & Radius</h2>
        <div className="flex gap-4 items-end">
          {['sm','md','lg','xl','full'].map(r => (
            <div key={r} className="text-center">
              <div className="w-16 h-16 bg-primary" style={{ borderRadius: `var(--radius-${r})` }} />
              <span className="text-xs mt-1">radius-{r}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
```

> **Access**: Visit `http://localhost:3000/dev/design-system` during development to visually verify all tokens and components.

#### Design System Tokens (`apps/web/src/styles/tokens.css`)

```css
:root {
  /* Brand Colors — Premium dark theme inspired by Linear/Vercel */
  --color-primary-50: #eff6ff;
  --color-primary-100: #dbeafe;
  --color-primary-200: #bfdbfe;
  --color-primary-300: #93c5fd;
  --color-primary-400: #60a5fa;
  --color-primary-500: #3b82f6;
  --color-primary-600: #2563eb;
  --color-primary-700: #1d4ed8;
  --color-primary-800: #1e40af;
  --color-primary-900: #1e3a8a;

  /* Accent / CTA */
  --color-accent: #8b5cf6;
  --color-accent-hover: #7c3aed;

  /* Status Colors */
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-error: #ef4444;
  --color-info: #3b82f6;

  /* Neutrals (Dark Mode First) */
  --color-bg-primary: #0a0a0f;
  --color-bg-secondary: #111118;
  --color-bg-tertiary: #1a1a24;
  --color-bg-elevated: #22222e;
  --color-bg-hover: #2a2a38;

  --color-text-primary: #f0f0f5;
  --color-text-secondary: #a0a0b0;
  --color-text-muted: #606070;
  --color-text-inverse: #0a0a0f;

  --color-border: #2a2a38;
  --color-border-hover: #3a3a4a;

  /* Typography */
  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', monospace;

  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.125rem;
  --text-xl: 1.25rem;
  --text-2xl: 1.5rem;
  --text-3xl: 1.875rem;

  /* Spacing */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-10: 2.5rem;
  --space-12: 3rem;
  --space-16: 4rem;

  /* Border Radius */
  --radius-sm: 0.25rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  --radius-xl: 1rem;
  --radius-full: 9999px;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 8px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.5);
  --shadow-glow: 0 0 20px rgba(59, 130, 246, 0.15);

  /* Transitions */
  --transition-fast: 150ms ease;
  --transition-normal: 250ms ease;
  --transition-slow: 350ms ease;

  /* Z-Index Scale */
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-modal: 300;
  --z-toast: 400;
  --z-tooltip: 500;
}
```

#### App Layout Shell (`apps/web/src/app/(dashboard)/layout.tsx`)

```tsx
// Sidebar + Topbar shell — content area renders per page
import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-[var(--color-bg-primary)]">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
```

---

### T6.1–T6.6: Docker & Dev Environment

#### `docker/docker-compose.dev.yml`

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: apnastack-db
    restart: unless-stopped
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: apnastack
      POSTGRES_PASSWORD: apnastack_dev_2026
      POSTGRES_DB: apnastack_dev
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init-extensions.sql:/docker-entrypoint-initdb.d/01-extensions.sql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U apnastack"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: apnastack-redis
    restart: unless-stopped
    ports:
      - "6379:6379"
    command: redis-server --appendonly yes --maxmemory 256mb --maxmemory-policy allkeys-lru
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5

  minio:
    image: minio/minio:latest
    container_name: apnastack-storage
    restart: unless-stopped
    ports:
      - "9000:9000"    # API
      - "9001:9001"    # Console
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    command: server /data --console-address ":9001"
    volumes:
      - minio_data:/data

  mailhog:
    image: mailhog/mailhog:latest
    container_name: apnastack-mail
    restart: unless-stopped
    ports:
      - "1025:1025"    # SMTP
      - "8025:8025"    # Web UI

volumes:
  postgres_data:
  redis_data:
  minio_data:
```

#### PostgreSQL Extensions Init (`docker/init-extensions.sql`)

```sql
-- Extensions needed by ApnaStack
CREATE EXTENSION IF NOT EXISTS "pgcrypto";      -- UUID generation
CREATE EXTENSION IF NOT EXISTS "pg_trgm";       -- Fuzzy text search
CREATE EXTENSION IF NOT EXISTS "btree_gin";      -- GIN index support
-- CREATE EXTENSION IF NOT EXISTS "vector";      -- pgvector (Phase 4, AI)
```

#### `.env.example`

```bash
# ========================
# ApnaStack Environment Configuration
# ========================
# Copy this to .env and fill in values
# See packages/config/src/env.ts for validation schema

# -- App --
NODE_ENV=development
PORT=3001
API_URL=http://localhost:3001
WEB_URL=http://localhost:3000

# -- Database --
DATABASE_URL=postgresql://apnastack:apnastack_dev_2026@localhost:5432/apnastack_dev

# -- Redis --
REDIS_URL=redis://localhost:6379

# -- Auth (Sprint 02 — generate with: openssl rand -hex 32) --
JWT_SECRET=change_me_to_random_64_char_hex_string
JWT_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d

# -- Storage (MinIO) --
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_BUCKET=apnastack
S3_REGION=us-east-1

# -- Email (Mailhog) --
SMTP_HOST=localhost
SMTP_PORT=1025

# -- Feature Flags --
ENABLE_SOCIAL=false
ENABLE_WHATSAPP=false
```

---

### T7.1–T7.6: CI/CD & Testing Foundation

#### GitHub Actions PR Check (`.github/workflows/pr-check.yml`)

```yaml
name: PR Check
on:
  pull_request:
    branches: [main, develop]

jobs:
  check:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: apnastack_test
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
        with:
          version: 9.1.0
      - uses: actions/setup-node@v4
        with:
          node-version: 20.11.0
          cache: pnpm

      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm build
      - run: pnpm test
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/apnastack_test
      
      # AGPL Contamination Guard — BLOCKS PR if untagged AGPL code is found
      - name: License Debt Scan (STRICT)
        run: bash scripts/license-debt-scan.sh --strict
```

#### License Debt Scanner (`scripts/license-debt-scan.sh`)

> **CRITICAL**: This script has two modes:  
> 1. **Report mode** (default) — shows AGPL debt stats  
> 2. **Guard mode** (`--strict`) — **fails with exit code 1** if untagged AGPL-derived code is detected  
> CI runs in `--strict` mode to block PRs with untagged AGPL code.

```bash
#!/bin/bash
# =================================================================
# ApnaStack License Debt Scanner & AGPL Contamination Guard
# =================================================================
# Usage:
#   bash scripts/license-debt-scan.sh          # Report mode (always passes)
#   bash scripts/license-debt-scan.sh --strict # Guard mode (fails if untagged AGPL found)
#
# What it does:
#   1. Reports all LICENSE-DEBT tagged files (legitimate, tracked AGPL-derived code)
#   2. Scans for KNOWN AGPL source patterns that are NOT tagged with LICENSE-DEBT
#   3. In --strict mode, exits 1 if any untagged AGPL pattern is found
#
# Required LICENSE-DEBT tag format (in source code):
#   // LICENSE-DEBT: Source: <repo>, License: AGPL-3.0, Rewrite-By: Sprint <N>
#   // Example:
#   // LICENSE-DEBT: Source: Frappe CRM, License: AGPL-3.0, Rewrite-By: Sprint 12
# =================================================================

set -euo pipefail

STRICT_MODE=false
[[ "${1:-}" == "--strict" ]] && STRICT_MODE=true

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

SCAN_DIRS="apps/ packages/"
EXTENSIONS="--include=*.ts --include=*.tsx --include=*.js --include=*.jsx"
VIOLATIONS=0

echo ""
echo "======================================"
echo "📊 ApnaStack License Debt Report"
echo "======================================"

# ----- SECTION 1: Tagged AGPL debt (legitimate, tracked) -----
TAGGED_FILES=$(grep -rl "LICENSE-DEBT" $EXTENSIONS $SCAN_DIRS 2>/dev/null | wc -l || echo 0)
TAGGED_LINES=$(grep -c "LICENSE-DEBT" $EXTENSIONS -r $SCAN_DIRS 2>/dev/null || echo 0)

echo ""
echo -e "${YELLOW}📋 Tracked AGPL Debt (tagged with LICENSE-DEBT):${NC}"
echo "   Files with debt: $TAGGED_FILES"
echo "   Total markers:   $TAGGED_LINES"

if [[ "$TAGGED_FILES" -gt 0 ]]; then
  echo ""
  echo "   By source repository:"
  grep -r "LICENSE-DEBT" $EXTENSIONS $SCAN_DIRS 2>/dev/null | \
    grep -oP 'Source: \K[^,]+' | sort | uniq -c | sort -rn | \
    while read count source; do
      echo "     $count files ← $source"
    done

  echo ""
  echo "   By rewrite deadline:"
  grep -r "LICENSE-DEBT" $EXTENSIONS $SCAN_DIRS 2>/dev/null | \
    grep -oP 'Rewrite-By: \K[^,\n]+' | sort | uniq -c | sort -t' ' -k3 -n | \
    while read count sprint; do
      echo "     $count files → $sprint"
    done
fi

# ----- SECTION 2: Untagged AGPL pattern detection -----
# These are KNOWN patterns from AGPL repositories that should NOT appear
# in our codebase without a LICENSE-DEBT tag.

echo ""
echo "======================================"
echo -e "${RED}🔍 Scanning for UNTAGGED AGPL patterns...${NC}"
echo "======================================"

# Known AGPL repository fingerprints (class names, function patterns, comments)
AGPL_PATTERNS=(
  # Frappe CRM patterns
  "frappe\\.call"
  "frappe\\.get_doc"
  "crm_deal"
  "crm_lead"
  "crm_organization"
  "fcrm"
  # EspoCRM patterns
  "Espo\\\\Core"
  "Espo\\\\Modules"
  "Espo\\\\Tools"
  "EspoCRM"
  # Postiz patterns
  "@gitroom"
  "gitroom"
  "postiz"
  # Twenty CRM patterns
  "twenty-server"
  "twenty-front"
  "@twenty/"
  # Whatomate patterns
  "whatomate"
  "chatbot_processor"
  "agent_transfers"
  "sla_processor"
)

# File/directory name patterns from AGPL repos
AGPL_FILE_PATTERNS=(
  "crm_deal"
  "crm_lead"
  "frappe"
  "espo"
  "gitroom"
  "postiz"
  "whatomate"
)

echo ""
echo "   Checking code content patterns..."

for pattern in "${AGPL_PATTERNS[@]}"; do
  # Find files matching pattern but NOT having LICENSE-DEBT tag
  MATCHES=$(grep -rl "$pattern" $EXTENSIONS $SCAN_DIRS 2>/dev/null || true)
  for file in $MATCHES; do
    if ! grep -q "LICENSE-DEBT" "$file" 2>/dev/null; then
      echo -e "   ${RED}❌ UNTAGGED${NC}: $file contains '$pattern' without LICENSE-DEBT tag"
      VIOLATIONS=$((VIOLATIONS + 1))
    fi
  done
done

echo ""
echo "   Checking file names..."

for pattern in "${AGPL_FILE_PATTERNS[@]}"; do
  FOUND=$(find $SCAN_DIRS -name "*${pattern}*" -type f \( -name "*.ts" -o -name "*.tsx" \) 2>/dev/null || true)
  for file in $FOUND; do
    if ! grep -q "LICENSE-DEBT" "$file" 2>/dev/null; then
      echo -e "   ${RED}❌ UNTAGGED${NC}: File named '$file' matches AGPL repo pattern"
      VIOLATIONS=$((VIOLATIONS + 1))
    fi
  done
done

# ----- SECTION 3: Check for raw copy-paste indicators -----
echo ""
echo "   Checking for copy-paste indicators..."

COPYPASTE_PATTERNS=(
  "Copyright.*Frappe"
  "Copyright.*Postiz"
  "Copyright.*Twenty"
  "Copyright.*Whatomate"
  "Copyright.*EspoCRM"
  "AGPL-3.0"
  "GNU Affero General"
)

for pattern in "${COPYPASTE_PATTERNS[@]}"; do
  MATCHES=$(grep -rl "$pattern" $EXTENSIONS $SCAN_DIRS 2>/dev/null || true)
  for file in $MATCHES; do
    if ! grep -q "LICENSE-DEBT" "$file" 2>/dev/null; then
      echo -e "   ${RED}🚨 CRITICAL${NC}: $file contains '$pattern' — possible raw AGPL copy!"
      VIOLATIONS=$((VIOLATIONS + 1))
    fi
  done
done

# ----- SUMMARY -----
echo ""
echo "======================================"
echo "📊 Summary"
echo "======================================"
echo "   Tagged AGPL debt files:    $TAGGED_FILES"
echo "   Untagged AGPL violations:  $VIOLATIONS"

if [[ "$VIOLATIONS" -eq 0 ]]; then
  echo ""
  echo -e "   ${GREEN}✅ CLEAN — No untagged AGPL contamination detected${NC}"
  echo ""
  exit 0
else
  echo ""
  echo -e "   ${RED}❌ FAILED — $VIOLATIONS untagged AGPL pattern(s) found!${NC}"
  echo ""
  echo "   To fix: Add LICENSE-DEBT tag to each flagged file:"
  echo "   // LICENSE-DEBT: Source: <RepoName>, License: AGPL-3.0, Rewrite-By: Sprint <N>"
  echo ""
  echo "   Or if the code was independently written (false positive),"
  echo "   add to scripts/license-debt-allowlist.txt"
  echo ""

  if $STRICT_MODE; then
    echo -e "   ${RED}BUILD BLOCKED — Fix violations before merging.${NC}"
    exit 1
  else
    echo -e "   ${YELLOW}⚠ Warning only (run with --strict to enforce)${NC}"
    exit 0
  fi
fi
```

#### Allowlist for False Positives (`scripts/license-debt-allowlist.txt`)

```txt
# Files that match AGPL patterns but are independently written.
# Add one file path per line. Scanner will skip these.
#
# Example:
# apps/api/src/modules/contacts/contacts.service.ts
```

#### Pre-Commit Hook (`.husky/pre-commit`)

```bash
#!/bin/sh
# Block commits containing untagged AGPL-derived code
bash scripts/license-debt-scan.sh --strict
```

> **Setup**: `npx husky init && echo 'bash scripts/license-debt-scan.sh --strict' > .husky/pre-commit`

#### Smoke Test (`apps/api/test/health.e2e-spec.ts`)

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Health Check (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/health (GET) should return healthy status', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect((res) => {
        expect(res.body.status).toBe('healthy');
        expect(res.body.services.database).toBe('up');
        expect(res.body.version).toBeDefined();
      });
  });
});
```

---

## 📦 Extraction Sources for This Sprint

| Task | Source Repo | What to Extract | License | Extraction Steps |
|:--|:--|:--|:--|:--|
| Event Bus | Chatwoot (Wisper pattern) | Pub/sub architecture, listener pattern | ✅ MIT | E1→E2→E5 (copy pattern, TypeScript types, adapt to EventEmitter2) |
| API Response Format | Chatwoot | Envelope structure, error codes | ✅ MIT | E1→E2 (copy pattern, add TypeScript types) |
| Filter Service Pattern | Chatwoot | Query builder approach | ✅ MIT | E1 reference only (implement in Sprint 03) |
| Docker Compose | Chatwoot + Postiz | Service definitions | ✅ MIT/AGPL | E1 (take PostgreSQL + Redis configs, write our own) |
| Module Structure | NestJS + NocoBase patterns | Package organization | ✅ Apache | Pattern reference only |

---

## ✅ Sprint 01 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | `pnpm dev` starts both frontend and backend | Terminal shows both services running |
| AC2 | `http://localhost:3000` renders the shell layout | Browser shows sidebar + topbar |
| AC3 | `http://localhost:3001/health` returns healthy | `curl` returns `{"status": "healthy"}` |
| AC4 | `docker compose up` starts PostgreSQL, Redis, MinIO, Mailhog | All 4 containers healthy |
| AC5 | `pnpm db:migrate` applies initial migration | `organizations`, `users`, `organization_users` tables created |
| AC6 | `pnpm db:seed` creates demo data | Demo org + 2 users in database |
| AC7 | `pnpm test` passes all smoke tests | Health check e2e test passes |
| AC8 | `pnpm lint` passes with zero errors | Clean lint output |
| AC9 | GitHub Actions PR check runs successfully | Green CI badge |
| AC10 | Design system preview page shows all tokens | `/design-system` route renders color swatches, typography scale |

---

## 🔄 Retrospective Template

> **Fill this out at sprint end. This data helps future sprints.**

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~200 (patterns) | |
| Lines Written New | ~2000 | |
| Extraction Ratio | 10% (mostly new infra) | |
| AGPL Lines Added | 0 | |
| DB Migrations | 1 | |
| API Endpoints | 1 (/health) | |
| UI Pages | 2 (shell + design system) | |
| Tests Written | 3-5 | |
| Blockers Encountered | | |
| Key Learnings | | |

---

> **Next Sprint**: [Sprint_02_Auth_MultiTenancy.md](../Phase_0_Foundation/Sprint_02_Auth_MultiTenancy.md) — Auth system, JWT + refresh tokens, RBAC middleware, multi-tenant context, user onboarding flow, invitation system
