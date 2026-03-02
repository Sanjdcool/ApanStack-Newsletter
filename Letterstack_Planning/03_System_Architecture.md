# 03 — System Architecture Document

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: Engineering, DevOps, Architecture Review  
> **Status**: Complete  
> **Frameworks**: C4 Model (Simon Brown) + Architecture Decision Records (ADR)

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [C4 Model — System Context](#2-c4-model--system-context)
3. [C4 Model — Container Diagram](#3-c4-model--container-diagram)
4. [C4 Model — Component Diagram](#4-c4-model--component-diagram)
5. [Technology Stack](#5-technology-stack)
6. [Module Architecture](#6-module-architecture)
7. [Data Flow Architecture](#7-data-flow-architecture)
8. [Authentication Architecture](#8-authentication-architecture)
9. [API Architecture](#9-api-architecture)
10. [Caching & Queue Architecture](#10-caching--queue-architecture)
11. [File Storage Architecture](#11-file-storage-architecture)
12. [AI Architecture](#12-ai-architecture)
13. [Architecture Decision Records (ADRs)](#13-architecture-decision-records-adrs)
14. [Scalability Architecture](#14-scalability-architecture)
15. [Cross-References](#15-cross-references)

---

## 1. Architecture Overview

Letterstack is a **monolithic Next.js 15 application** using the App Router pattern with server-side rendering, API routes, and edge middleware. The architecture follows a layered approach:

```
┌─────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                    │
│           Next.js App Router (React 19 + SSR)           │
│    61 pages · 44 components · Tailwind CSS + Shadcn/ui  │
├─────────────────────────────────────────────────────────┤
│                     API LAYER                            │
│             Next.js API Routes (Route Handlers)          │
│              74 endpoints · Zod validation               │
├─────────────────────────────────────────────────────────┤
│                    BUSINESS LOGIC                         │
│               12 lib modules · Prisma ORM                │
│            14 feature modules · Type-safe                │
├─────────────────────────────────────────────────────────┤
│                    DATA LAYER                            │
│           PostgreSQL 16 · Redis 7 · Supabase             │
│        47 models · 33 enums · BullMQ queues              │
├─────────────────────────────────────────────────────────┤
│                  EXTERNAL SERVICES                       │
│     Resend · Stripe · Razorpay · OpenAI · Gemini         │
│     Supabase Storage · Google/GitHub OAuth                │
└─────────────────────────────────────────────────────────┘
```

### Key Architecture Characteristics

| Characteristic | Choice | Rationale |
|:--|:--|:--|
| **Style** | Modular monolith | Solo developer, faster iteration, shared DB |
| **Rendering** | Hybrid SSR + CSR | SEO for public pages, CSR for dashboard |
| **API** | RESTful Route Handlers | Next.js native, no separate backend needed |
| **ORM** | Prisma 6.1 | Type-safe, migrations, introspection |
| **State** | Server-first | React Server Components + Zustand for client |
| **Auth** | NextAuth v5 | Built-in OAuth, JWT, middleware integration |
| **Queue** | BullMQ + Redis | Async email, future scheduled tasks |
| **Deployment** | Docker standalone | Portable, CI/CD ready |

---

## 2. C4 Model — System Context

```mermaid
graph TB
    subgraph "Users"
        C[Creator]
        R[Reader]
        M[Mentor/Mentee]
    end
    
    LS[Letterstack Platform<br/>Next.js 15 Monolith<br/>Newsletter + Creator Economy]
    
    subgraph "External Systems"
        G[Google OAuth]
        GH[GitHub OAuth]
        ST[Stripe<br/>Payment Processing]
        RP[Razorpay<br/>India Payments]
        RS[Resend<br/>Email Delivery]
        OAI[OpenAI API<br/>GPT Models]
        GM[Google Gemini<br/>AI Models]
        SB[Supabase<br/>File Storage]
    end
    
    C --> LS
    R --> LS
    M --> LS
    RC --> LS
    
    LS --> G
    LS --> GH
    LS --> ST
    LS --> RP
    LS --> RS
    LS --> OAI
    LS --> GM
    LS --> SB
    
    style LS fill:#3b82f6,color:#fff,stroke:#1d4ed8,stroke-width:2px
```

---

## 3. C4 Model — Container Diagram

```mermaid
graph TB
    subgraph "Letterstack Platform"
        WEB[Web Application<br/>Next.js 15 + React 19<br/>SSR + CSR Hybrid]
        API[API Routes<br/>74 Route Handlers<br/>REST + JSON]
        MW[Edge Middleware<br/>Auth Guard<br/>Route Protection]
        
        WEB --> API
        MW --> WEB
    end
    
    subgraph "Data Stores"
        PG[(PostgreSQL 16<br/>47 Models<br/>Primary Database)]
        RD[(Redis 7<br/>BullMQ Queues<br/>Future: Session Cache)]
    end
    
    subgraph "Background Workers"
        EW[Email Worker<br/>BullMQ Consumer<br/>Campaign Sending]
    end
    
    API --> PG
    API --> RD
    EW --> RD
    EW --> PG
    
    subgraph "External"
        RS[Resend]
        ST[Stripe]
        SB[Supabase]
        AI[OpenAI / Gemini]
    end
    
    EW --> RS
    API --> ST
    API --> AI
    WEB --> SB
    
    style WEB fill:#3b82f6,color:#fff
    style API fill:#8b5cf6,color:#fff
    style PG fill:#22c55e,color:#fff
    style RD fill:#ef4444,color:#fff
    style EW fill:#f59e0b,color:#fff
```

---

## 4. C4 Model — Component Diagram

```mermaid
graph TB
    subgraph "Next.js App Router"
        subgraph "Pages (app/)"
            AUTH[auth/<br/>signin, signup, verify]
            ONB[onboarding/<br/>multi-step wizard]
            DASH[dashboard/<br/>editor, subscribers,<br/>campaigns, analytics]
            HOME[home/<br/>reader feed]
            EXPLORE[explore/<br/>discovery]
            POSTS[posts/<br/>detail view]
            CHAT[chat/<br/>threads, DMs]
            MENTOR[mentorship/<br/>profiles, sessions]
            CHAL[challenges/<br/>marketplace]
        end
        
        subgraph "API Routes (app/api/)"
            A_POST[posts/]
            A_SUB[subscribers/]
            A_CAM[campaigns/]
            A_MON[monetize/]
            A_CHAT[chat/]
            A_MEN[mentorship/]
            A_CHA[challenges/]
            A_AI[ai/]
            A_USR[users/]
        end
    end
    
    subgraph "Shared Libraries (lib/)"
        PRISMA[prisma.ts<br/>DB Client]
        AUTH_LIB[auth.ts<br/>NextAuth Config]
        SESS[session-cache.ts<br/>Session Helper]
        AI_LIB[ai.ts<br/>AI Provider Router]
        REDIS[redis.ts<br/>Redis Client]
        RESEND[resend.ts<br/>Email Client]
        UTILS[utils.ts<br/>Helpers]
    end
    
    subgraph "Components (44 total)"
        UI_C[UI Components<br/>Shadcn/ui + Radix]
        LAYOUT[Layout Components<br/>Sidebar, Header]
        FEAT[Feature Components<br/>Editor, Chat, Cards]
    end
    
    A_POST --> PRISMA
    A_SUB --> PRISMA
    A_AI --> AI_LIB
    A_CAM --> RESEND
    A_CAM --> REDIS
    HOME --> PRISMA
```

---

## 5. Technology Stack

### 5.1 Runtime & Framework

| Layer | Technology | Version | Purpose |
|:--|:--|:--|:--|
| **Runtime** | Node.js | 20 LTS (Alpine) | JavaScript runtime |
| **Framework** | Next.js | 15.1.0 | Full-stack React framework |
| **UI Library** | React | 19.0.0 | Component-based UI |
| **Language** | TypeScript | 5.7.2 | Type safety |
| **Build** | SWC (via Next.js) | — | Fast compilation |

### 5.2 Data & Storage

| Component | Technology | Version | Purpose |
|:--|:--|:--|:--|
| **Primary DB** | PostgreSQL | 16 Alpine | Relational data (47 models) |
| **ORM** | Prisma | 6.1.0 | Type-safe database access |
| **Cache/Queue** | Redis | 7 Alpine | BullMQ job queues |
| **Queue Library** | BullMQ | 5.28.2 | Async job processing |
| **File Storage** | Supabase | 2.89.0 | Image + file uploads |

### 5.3 Authentication & Security

| Component | Technology | Version | Purpose |
|:--|:--|:--|:--|
| **Auth** | NextAuth | 5.0.0-beta.25 | OAuth + credentials auth |
| **Auth Adapter** | @auth/prisma-adapter | 2.7.4 | Prisma session/account storage |
| **Password** | bcryptjs | 2.4.3 | Password hashing |
| **Sanitization** | isomorphic-dompurify | 2.35.0 | XSS prevention in content |
| **Validation** | Zod | 3.24.1 | Input validation |

### 5.4 UI & Styling

| Component | Technology | Version | Purpose |
|:--|:--|:--|:--|
| **CSS** | Tailwind CSS | 3.4.17 | Utility-first styling |
| **Components** | Shadcn/ui + Radix | Various | Accessible UI primitives |
| **Animations** | tailwindcss-animate | 1.0.7 | CSS animations |
| **Icons** | Lucide React | 0.468.0 | Icon set |
| **Charts** | Recharts | 2.15.0 | Analytics visualizations |
| **Rich Editor** | Tiptap (ProseMirror) | 2.10.5 | Newsletter content editor |

### 5.5 External Services

| Service | Technology | Purpose |
|:--|:--|:--|
| **Email** | Resend | 4.0.1 | Transactional + campaign emails |
| **Payments (Global)** | Stripe | 17.5.0 | Subscriptions, products, payouts |
| **Payments (India)** | Razorpay | 2.9.6 | INR payments, UPI |
| **AI (Primary)** | OpenAI API | — | GPT models for writing assistant |
| **AI (Secondary)** | Google Gemini | — | Alternative AI provider |
| **Storage** | Supabase Storage | — | Image uploads, file storage |
| **OAuth** | Google, GitHub | — | Social login providers |

### 5.6 Development & Build

| Tool | Version | Purpose |
|:--|:--|:--|
| **Linting** | ESLint | 9.18.0 | Code quality |
| **PostCSS** | 8.4.49 | CSS processing |
| **TS Executor** | tsx | 4.21.0 | TS script execution |
| **Image Optimization** | Sharp | 0.33.5 | Server-side image processing |
| **Docker** | Multi-stage | — | Containerized deployment |

---

## 6. Module Architecture

### 6.1 Module Dependency Graph

```mermaid
graph TB
    AUTH[Auth & Session<br/>lib/auth.ts<br/>lib/session-cache.ts]
    
    PUB[Publishing<br/>posts, publications,<br/>editor]
    
    SUB[Subscribers<br/>import, tags,<br/>verification]
    
    CAMP[Campaigns<br/>email worker,<br/>BullMQ queue]
    
    MON[Monetization<br/>products, orders,<br/>discounts]
    
    PAY[Payment Gateways<br/>Stripe Connect,<br/>Razorpay]
    
    READ[Reader<br/>home, explore,<br/>library]
    
    ENG[Engagement<br/>likes, comments,<br/>restacks]
    
    SOCIAL[Social Graph<br/>follow, block,<br/>mute]
    
    CHAT[Chat<br/>threads, replies,<br/>DMs]
    
    MENT[Mentorship<br/>sessions, programs,<br/>plans, payouts]
    
    CHAL[Challenges<br/>requests, submissions,<br/>reviews]
    
    AI[AI Writing<br/>multi-provider,<br/>BYOK, styles]
    
    ANAL[Analytics<br/>post stats,<br/>subscriber metrics]
    
    AUTH --> PUB
    AUTH --> READ
    AUTH --> CHAT
    AUTH --> MENT
    AUTH --> CHAL
    
    PUB --> SUB
    PUB --> CAMP
    PUB --> ENG
    PUB --> AI
    
    SUB --> CAMP
    
    MON --> PAY
    MENT --> PAY
    
    READ --> ENG
    READ --> SOCIAL
    
    PUB --> ANAL
    SUB --> ANAL
    CAMP --> ANAL
    MON --> ANAL
    
    style AUTH fill:#6366f1,color:#fff
    style PAY fill:#22c55e,color:#fff
    style AI fill:#f59e0b,color:#fff
```

### 6.2 Directory Structure

```
d:\Interview Prep\GitHub\Letterstack\
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout (providers, fonts)
│   ├── page.tsx                 # Landing page
│   ├── globals.css              # Global styles
│   ├── error.tsx                # Error boundary
│   ├── robots.ts                # SEO robots
│   ├── sitemap.ts               # Dynamic sitemap
│   ├── api/                     # 65 API route handlers
│   │   ├── auth/                # NextAuth route
│   │   ├── posts/               # CRUD, publish, schedule
│   │   ├── publications/        # Publication management
│   │   ├── subscribers/         # Import, manage, segment
│   │   ├── campaigns/           # Email campaigns
│   │   ├── monetize/            # Products, orders, discounts
│   │   ├── chat/                # Threads, replies, reactions
│   │   ├── mentorship/          # Sessions, programs, plans
│   │   ├── challenges/          # CRUD, submissions
│   │   ├── ai/                  # Writing assistant
│   │   ├── users/               # Profile, settings
│   │   ├── onboarding/          # Setup flow
│   │   └── health/              # Health check
│   ├── auth/                    # Auth pages (signin, signup)
│   ├── onboarding/              # Multi-step onboarding
│   ├── dashboard/               # Creator dashboard
│   ├── home/                    # Reader home feed
│   ├── explore/                 # Content discovery
│   ├── posts/                   # Post detail pages
│   ├── chat/                    # Chat interface
│   ├── mentorship/              # Mentorship marketplace
│   ├── challenges/              # Challenge marketplace
│   ├── library/                 # Saved posts
│   ├── profile/                 # User profile
│   ├── stats/                   # Analytics
│   └── u/                       # Public user pages
├── components/                   # 44 React components
│   ├── ui/                      # 8 Shadcn/ui primitives
│   └── *.tsx                    # 36 feature components
├── lib/                         # Shared utilities
│   ├── prisma.ts                # Prisma client singleton
│   ├── auth.ts                  # NextAuth configuration
│   ├── session-cache.ts         # Session helper
│   ├── ai.ts                    # AI provider router
│   ├── redis.ts                 # Redis/ioredis client
│   ├── resend.ts                # Resend email client
│   ├── stripe.ts                # Stripe client
│   ├── supabase.ts              # Supabase storage client
│   ├── razorpay.ts              # Razorpay client
│   ├── utils.ts                 # Utility functions
│   ├── validations.ts           # Zod schemas
│   └── email-worker.ts          # BullMQ email consumer
├── prisma/
│   └── schema.prisma            # 47 models, 33 enums
├── types/                       # TypeScript type definitions
├── middleware.ts                 # Auth middleware
├── next.config.ts               # Next.js configuration
├── docker-compose.yml           # PostgreSQL + Redis
├── Dockerfile                   # Multi-stage build
├── tailwind.config.ts           # Tailwind configuration
└── tsconfig.json                # TypeScript configuration
```

---

## 7. Data Flow Architecture

### 7.1 Request Lifecycle

```mermaid
sequenceDiagram
    participant Client as Browser
    participant MW as Middleware
    participant Page as Page/API Route
    participant Prisma as Prisma ORM
    participant DB as PostgreSQL
    participant Cache as Redis

    Client->>MW: HTTP Request
    MW->>MW: Check auth (JWT)
    MW->>Page: Forward (or redirect)
    Page->>Prisma: Query data
    Prisma->>DB: SQL query
    DB-->>Prisma: Result set
    Prisma-->>Page: Typed objects
    Page-->>Client: Response (HTML/JSON)
```

### 7.2 Email Campaign Flow

```mermaid
sequenceDiagram
    participant Creator
    participant API as Campaign API
    participant DB as PostgreSQL
    participant Queue as BullMQ (Redis)
    participant Worker as Email Worker
    participant Resend
    participant Subscriber

    Creator->>API: POST /api/campaigns/send
    API->>DB: Get subscribers (active)
    API->>DB: Update campaign → QUEUED
    API->>Queue: Add batch email jobs
    
    loop For each subscriber
        Queue->>Worker: Dequeue job
        Worker->>Resend: Send email
        Resend-->>Subscriber: Deliver email
        Resend-->>Worker: Delivery status
        Worker->>DB: Update engagement
    end
    
    Worker->>DB: Update campaign → SENT
```

### 7.3 Payment Flow (Stripe)

```mermaid
sequenceDiagram
    participant Reader
    participant Checkout as Checkout Page
    participant API as Payment API
    participant Stripe
    participant DB as PostgreSQL

    Reader->>Checkout: Click "Buy"
    Checkout->>API: Create checkout session
    API->>Stripe: Create Stripe Session
    Stripe-->>API: Session URL
    API-->>Checkout: Redirect URL
    Checkout->>Stripe: Redirect to Stripe
    Reader->>Stripe: Complete payment
    Stripe->>API: Webhook (payment_intent.succeeded)
    API->>DB: Create/Update Order → PAID
    API->>DB: Update subscriber type → PAID
```

---

## 8. Authentication Architecture

### 8.1 Auth Flow

```mermaid
graph TD
    U[User] --> SP{Sign-in Page}
    
    SP -->|Google| GO[Google OAuth]
    SP -->|GitHub| GH[GitHub OAuth]
    SP -->|Email/Password| CR[Credentials Provider]
    
    GO --> NA[NextAuth v5]
    GH --> NA
    CR -->|bcrypt verify| NA
    
    NA -->|Create| JWT[JWT Token]
    NA -->|Store| ACC[(Account + Session)]
    
    JWT --> MW[Middleware]
    MW -->|Valid| PAGE[Protected Pages]
    MW -->|Invalid| SP
    
    PAGE -->|Check| SESS[session-cache.ts<br/>getSession()]
    SESS -->|Cached| RES[Return Session]
    SESS -->|Not Cached| NA
    
    style NA fill:#6366f1,color:#fff
    style JWT fill:#f59e0b,color:#fff
```

### 8.2 Auth Configuration

| Setting | Value |
|:--|:--|
| **Providers** | Google, GitHub, Credentials |
| **Strategy** | JWT (not database sessions) |
| **Adapter** | PrismaAdapter (accounts + users table) |
| **Session Helper** | `lib/session-cache.ts` → `getSession()` |
| **Middleware** | Protects `/dashboard/*`, `/auth/*`, `/onboarding/*` |
| **Password Hashing** | bcryptjs with auto-salt |

### 8.3 Protected Routes

| Route Pattern | Protection Level |
|:--|:--|
| `/dashboard/**` | Must be authenticated + onboarding complete |
| `/onboarding/**` | Must be authenticated |
| `/auth/**` | Redirect if already authenticated with onboarding |
| `/home`, `/explore` | Public (enhanced if authenticated) |
| `/api/**` | Per-route auth via `getSession()` |

---

## 9. API Architecture

### 9.1 API Route Organization

All API routes use Next.js Route Handlers (`route.ts`) in the `app/api/` directory:

| Module | Base Path | Routes | Methods |
|:--|:--|:--|:--|
| Auth | `/api/auth/[...nextauth]` | NextAuth routes | GET, POST |
| Posts | `/api/posts/` | CRUD, publish, schedule | GET, POST, PUT, DELETE |
| Publications | `/api/publications/` | CRUD, settings | GET, POST, PUT |
| Subscribers | `/api/subscribers/` | List, import, export | GET, POST |
| Campaigns | `/api/campaigns/` | CRUD, send, test | GET, POST, PUT |
| Monetize | `/api/monetize/` | Products, orders, discounts | GET, POST, PUT |
| Chat | `/api/chat/` | Threads, replies, reactions | GET, POST, PUT, DELETE |
| Mentorship | `/api/mentorship/` | Sessions, programs, plans, reviews | GET, POST, PUT |
| Challenges | `/api/challenges/` | CRUD, submissions | GET, POST, PUT |
| AI | `/api/ai/` | Writing actions | POST |
| Users | `/api/users/` | Profile, settings | GET, PUT |
| Onboarding | `/api/onboarding/` | Setup flow | POST |
| Health | `/api/health/` | Health check | GET |

### 9.2 API Patterns

```typescript
// Standard API Route pattern
export async function POST(req: NextRequest) {
  // 1. Auth check
  const session = await getSession();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 2. Input validation (Zod)
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  // 3. Business logic (Prisma)
  const result = await prisma.model.create({ data: parsed.data });

  // 4. Response
  return NextResponse.json(result, { status: 201 });
}
```

---

## 10. Caching & Queue Architecture

### 10.1 Redis Usage

```mermaid
graph LR
    subgraph "Redis 7"
        BQ[BullMQ Queues<br/>email-queue]
        FC[Future: Rate Limiting<br/>Sliding window]
        SC[Future: Session Cache<br/>JWT verification]
    end
    
    EW[Email Worker] -->|consume| BQ
    API[API Routes] -->|enqueue| BQ
    MW[Middleware] -.->|future| FC
    AUTH[Auth] -.->|future| SC
    
    style BQ fill:#ef4444,color:#fff
```

### 10.2 BullMQ Configuration

| Queue | Purpose | Concurrency | Retry |
|:--|:--|:--|:--|
| `email-queue` | Campaign email delivery | 5 | 3 retries, exponential backoff |
| (future) `summary-queue` | AI summary generation | 2 | 2 retries |
| (future) `social-queue` | Social cross-posting | 3 | 2 retries |

---

## 11. File Storage Architecture

### 11.1 Supabase Storage

| Bucket | Content | Access |
|:--|:--|:--|
| `post-images` | Images embedded in newsletter content | Public (CDN) |
| `avatars` | User profile pictures | Public |
| `logos` | Publication logos and cover images | Public |

### 11.2 Image Pipeline

```
User uploads image → Supabase Storage → CDN URL returned
   ↓
Next.js Image component → Sharp optimization → serve optimized
```

**Remote patterns** (next.config.ts):
- `images.unsplash.com` — Stock photos
- `*.supabase.co` — User uploads
- `res.cloudinary.com` — Legacy images

---

## 12. AI Architecture

### 12.1 AI Provider Router

```mermaid
graph TD
    REQ[AI Request<br/>action + text] --> ROUTER{Provider Router<br/>lib/ai.ts}
    
    ROUTER -->|Default| OAI[OpenAI API<br/>GPT-4/3.5]
    ROUTER -->|BYOK OpenAI| OAI_USER[User's OpenAI Key]
    ROUTER -->|BYOK Gemini| GEM[Google Gemini API]
    ROUTER -->|BYOK Azure| AZ[Azure OpenAI]
    
    OAI --> RES[AI Response]
    OAI_USER --> RES
    GEM --> RES
    AZ --> RES
    
    RES --> EDITOR[Tiptap Editor<br/>Replace selected text]
    
    style ROUTER fill:#f59e0b,color:#fff
```

### 12.2 AI Features

| Feature | Provider | Model | Usage |
|:--|:--|:--|:--|
| Writing Assistant (8 actions) | OpenAI / Gemini | GPT-4 / Gemini Pro | Selected text → improved text |
| Quick Read Summaries | OpenAI | GPT-3.5 | Full post → 100-word summary + key points |
| Auto-tagging | OpenAI | GPT-3.5 | Post content → topic tags |
| (Future) Content Curator | OpenAI | GPT-4 | Reader preferences → recommendations |

---

## 13. Architecture Decision Records (ADRs)

### ADR-001: Modular Monolith over Microservices

| Field | Value |
|:--|:--|
| **Decision** | Build as a modular monolith in Next.js, not microservices |
| **Context** | Solo developer, 14 feature modules, need fast iteration |
| **Alternatives** | (a) Microservices with API gateway, (b) Modular monolith, (c) Next.js full-stack |
| **Chosen** | (c) Next.js full-stack monolith with clear module boundaries in `app/api/` |
| **Rationale** | Single deployment, shared Prisma client, no inter-service communication overhead, faster development. Module boundaries enforced by directory structure. |
| **Trade-offs** | Cannot scale modules independently; longer build times as codebase grows |
| **Review Date** | When >50K MAU — evaluate splitting high-traffic modules (email worker, AI) |

### ADR-002: PostgreSQL over MongoDB

| Field | Value |
|:--|:--|
| **Decision** | Use PostgreSQL as the primary database |
| **Context** | 47 models with complex relations (user → publication → post → comments, mentorship sessions → reviews) |
| **Alternatives** | (a) MongoDB, (b) PostgreSQL, (c) MySQL, (d) Supabase Postgres |
| **Chosen** | (b) PostgreSQL 16 via Docker Compose |
| **Rationale** | Strong relational integrity for payment/subscription data, Prisma excellent PG support, ACID for financial transactions, advanced indexing |
| **Trade-offs** | Less flexible for schema-less data (solved with Json? fields), vertical scaling limits |

### ADR-003: NextAuth v5 (Beta) for Authentication

| Field | Value |
|:--|:--|
| **Decision** | Use NextAuth v5 beta with JWT strategy |
| **Context** | Need OAuth (Google, GitHub) + credentials auth with App Router support |
| **Alternatives** | (a) NextAuth v4, (b) NextAuth v5, (c) Clerk, (d) Auth.js, (e) Custom auth |
| **Chosen** | (b) NextAuth v5 beta — App Router native |
| **Rationale** | Native App Router middleware integration, PrismaAdapter, JWT strategy avoids DB session lookups |
| **Trade-offs** | Beta API may change; mitigated by abstracting behind `session-cache.ts` |

### ADR-004: BullMQ over Cron Jobs for Email

| Field | Value |
|:--|:--|
| **Decision** | Use BullMQ (Redis-backed) for async email processing |
| **Context** | Email campaigns may send to 1000s of subscribers; need retry + monitoring |
| **Alternatives** | (a) Synchronous send, (b) Next.js cron (Vercel), (c) BullMQ, (d) AWS SQS |
| **Chosen** | (c) BullMQ with Redis 7 |
| **Rationale** | Configurable concurrency, built-in retry with backoff, job progress tracking, can add Dashboard UI later |
| **Trade-offs** | Requires Redis infra; adds operational complexity |

### ADR-005: Tiptap over Draft.js for Rich Text

| Field | Value |
|:--|:--|
| **Decision** | Use Tiptap (ProseMirror) for the newsletter editor |
| **Context** | Need WYSIWYG editor with images, links, formatting, placeholder support |
| **Alternatives** | (a) Draft.js, (b) Slate.js, (c) Tiptap, (d) CKEditor, (e) TinyMCE |
| **Chosen** | (c) Tiptap with @tiptap/react |
| **Rationale** | Modern ProseMirror-based, excellent React integration, extensible (image, link, placeholder extensions), dual output (JSON + HTML), active maintenance |
| **Trade-offs** | Larger bundle than textarea; learning curve for custom extensions |

### ADR-006: Dual Payment Gateway (Stripe + Razorpay)

| Field | Value |
|:--|:--|
| **Decision** | Support both Stripe and Razorpay payment processors |
| **Context** | India-first platform needs UPI/INR support; international creators need Stripe |
| **Alternatives** | (a) Stripe only, (b) Razorpay only, (c) Both via PaymentSettings model |
| **Chosen** | (c) Both — creator chooses default in PaymentSettings |
| **Rationale** | Stripe: global standard, Connect for marketplace payouts. Razorpay: INR, UPI, lower fees in India. PaymentSettings per publication allows per-creator gateway choice. |
| **Trade-offs** | Dual integration maintenance, webhook handling for both |

### ADR-007: Supabase over S3 for File Storage

| Field | Value |
|:--|:--|
| **Decision** | Use Supabase Storage for file/image uploads |
| **Context** | Need image storage for posts, avatars, logos; don't want to manage S3 + IAM |
| **Alternatives** | (a) AWS S3, (b) Supabase Storage, (c) Cloudinary, (d) Vercel Blob |
| **Chosen** | (b) Supabase Storage |
| **Rationale** | Simple REST API, built-in CDN, generous free tier, JS SDK already in dependencies |
| **Trade-offs** | Supabase dependency; migration needed if switching providers |

---

## 14. Scalability Architecture

### 14.1 Current Scale (Launch)

| Metric | Capacity | Bottleneck |
|:--|:--|:--|
| Concurrent users | ~1,000 | Next.js server memory |
| Database connections | 20 (Prisma pool) | PostgreSQL max_connections |
| Email throughput | 100/min | Resend rate limit |
| File storage | 1 GB free | Supabase free tier |
| AI requests | ~60/min | OpenAI rate limit |

### 14.2 Scale-Up Path

```mermaid
graph TB
    subgraph "Phase 1: Launch (1-10K users)"
        S1[Single Next.js instance<br/>PostgreSQL + Redis<br/>Supabase free tier]
    end
    
    subgraph "Phase 2: Growth (10-50K users)"
        S2[2+ Next.js instances + load balancer<br/>PostgreSQL connection pooling (PgBouncer)<br/>Redis Cluster<br/>CDN for static assets]
    end
    
    subgraph "Phase 3: Scale (50K+ users)"
        S3[Kubernetes / Container Apps<br/>Read replicas for PostgreSQL<br/>Dedicated Redis (Upstash/ElastiCache)<br/>Worker microservice extraction<br/>CDN + Edge caching]
    end
    
    S1 --> S2
    S2 --> S3
```

### 14.3 Optimization Targets

| Area | Current | Target | Strategy |
|:--|:--|:--|:--|
| DB queries | No caching | Redis cache for hot data | Add cache layer for explore/home |
| API rate limiting | In-memory (resets on restart) | Redis-backed sliding window | Sprint 02 implementation |
| Image serving | Supabase direct | CDN + Sharp optimization | Next.js Image component |
| Email worker | Single worker | Multi-worker with concurrency | BullMQ concurrency config |
| Bundle size | ~500KB | <350KB | Tree shaking, dynamic imports |

---

## 15. Cross-References

| Document | Relation |
|:--|:--|
| [02_PRD](./02_PRD_Product_Requirements.md) | Feature requirements that drive architecture |
| [04_Database_Design](./04_Database_Design.md) | Detailed schema, ER diagrams, indexing |
| [05_API_Design](./05_API_Design.md) | API contracts for all 74 routes |
| [07_Infrastructure_Design](./07_Infrastructure_Design.md) | Deployment, Docker, CI/CD |
| [08_Security_Architecture](./08_Security_Architecture.md) | Security patterns, OWASP compliance |
| [09_Integration_Architecture](./09_Integration_Architecture.md) | External service integration details |
| [12_Architecture_Trade_offs](./12_Architecture_Trade_offs.md) | Extended ADR analysis |

---

*End of Document 03 — System Architecture | Next: [04_Database_Design.md](./04_Database_Design.md)*
