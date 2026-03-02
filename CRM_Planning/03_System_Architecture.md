# 03 — System Architecture

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Status**: Draft  
> **Prerequisite**: [01_BRD](./01_BRD_Business_Requirements.md), [02_PRD](./02_PRD_Product_Requirements.md), [16_Domain_Model](./16_Domain_Model_Glossary.md)

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [C4 Diagrams](#2-c4-diagrams)
3. [Architecture Decision Records (ADRs)](#3-architecture-decision-records)
4. [Request Lifecycle](#4-request-lifecycle)
5. [Module Architecture](#5-module-architecture)
6. [Real-Time Architecture](#6-real-time-architecture)
7. [Async & Queue Architecture](#7-async--queue-architecture)
8. [Caching Architecture](#8-caching-architecture)
9. [Current vs Ideal Architecture](#9-current-vs-ideal-architecture)

---

## 1. Architecture Overview

### 1.1 Architecture Style: Modular Monolith

ApnaStack uses a **Modular Monolith** architecture — a single deployable unit with strict internal module boundaries.

```
┌─────────────────────────────────────────────────────────────────────┐
│                         MODULAR MONOLITH                            │
│                                                                     │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌───────────┐          │
│  │ Identity  │ │    CRM    │ │  Comms    │ │ Marketing │          │
│  │  Module   │ │  Module   │ │  Module   │ │  Module   │          │
│  └─────┬─────┘ └─────┬─────┘ └─────┬─────┘ └─────┬─────┘          │
│        │              │              │              │               │
│  ┌─────┴──────────────┴──────────────┴──────────────┴─────┐        │
│  │              SHARED KERNEL (Event Bus, Auth)           │        │
│  └────────────────────────────────────────────────────────┘        │
│        │              │              │              │               │
│  ┌─────┴─────┐ ┌─────┴─────┐ ┌─────┴─────┐ ┌─────┴─────┐        │
│  │ Automation│ │Intelligence│ │  Social   │ │ Platform  │        │
│  │  Module   │ │  Module   │ │  Module   │ │  Module   │        │
│  └───────────┘ └───────────┘ └───────────┘ └───────────┘          │
│                                                                     │
│  ┌────────────────────────────────────────────────────────┐        │
│  │         INFRASTRUCTURE LAYER                           │        │
│  │  PostgreSQL │ Redis │ BullMQ │ S3/MinIO │ WebSocket   │        │
│  └────────────────────────────────────────────────────────┘        │
└─────────────────────────────────────────────────────────────────────┘
```

### 1.2 Why Modular Monolith (Not Microservices)?

| Factor | Modular Monolith ✅ | Microservices ❌ (for now) |
|:--|:--|:--|
| **Team size** | 1 developer — perfect | Needs 5+ devs minimum |
| **Deployment** | 1 container, simple | K8s, service mesh, 8+ containers |
| **Data consistency** | Single DB, ACID transactions | Distributed transactions, eventual consistency |
| **Debugging** | Stack traces, one log stream | Distributed tracing required |
| **Development speed** | Fast iteration, shared types | API contracts between services, slower |
| **Latency** | In-process function calls | Network hops between services |
| **Evolution path** | Easy to extract into microservices later | Already there (but premature) |

> **Key Insight**: We structure the code AS IF it were microservices (module boundaries, domain events, interface contracts) but deploy as a single unit. This gives us the **decomposition benefits without the operational cost**.

### 1.3 Tech Stack Summary

```mermaid
graph TB
    subgraph Client["🖥️ Client Layer"]
        Browser[React 19 + Vite<br/>SPA + React Router]
        PWA[Service Worker<br/>Workbox]
    end
    
    subgraph API["🔌 API Layer"]
        NestJS[NestJS<br/>REST + WebSocket]
        Guards[Auth Guards<br/>RBAC Middleware]
        Validation[Zod<br/>Request Validation]
    end
    
    subgraph Services["⚙️ Service Layer"]
        CRMSvc[CRM Services]
        CommSvc[Communication Services]
        MktSvc[Marketing Services]
        AutoSvc[Automation Services]
        AISvc[AI Services]
    end
    
    subgraph Data["💾 Data Layer"]
        PG[(PostgreSQL 16<br/>+ pgvector + RLS)]
        Redis[(Redis 7<br/>Cache + Pub/Sub)]
        BullMQ[BullMQ<br/>Job Queues]
        S3[(MinIO / S3<br/>File Storage)]
    end
    
    subgraph External["🌐 External APIs"]
        WA[WhatsApp<br/>Cloud API]
        Meta[Meta<br/>Graph API]
        OpenAI[OpenAI<br/>GPT-4o-mini]
        Razorpay[Razorpay<br/>Payments]
    end
    
    Browser --> NestJS
    PWA --> NestJS
    NestJS --> Guards --> Validation --> Services
    CRMSvc --> PG
    CommSvc --> PG
    CommSvc --> Redis
    MktSvc --> BullMQ
    AutoSvc --> BullMQ
    AISvc --> OpenAI
    CommSvc --> WA
    CommSvc --> Meta
    
    style Client fill:#3b82f6,color:#fff
    style API fill:#8b5cf6,color:#fff
    style Services fill:#10b981,color:#fff
    style Data fill:#f59e0b,color:#fff
    style External fill:#ef4444,color:#fff
```

---

## 2. C4 Diagrams

> **C4 Model** (Simon Brown): Context → Container → Component → Code. Four progressively detailed views of the system.

### 2.1 Level 1 — System Context Diagram

*"What are the external systems and users?"*

```mermaid
graph TB
    subgraph Users["👥 Users"]
        SalesRep[Sales Rep]
        Marketer[Marketing Manager]
        Agent[Support Agent]
        Admin[IT Admin]
        Owner[Business Owner]
    end
    
    subgraph ApnaStack["🏗️ ApnaStack Platform"]
        System[ApnaStack<br/>Unified CRM + Social<br/>Marketing Platform]
    end
    
    subgraph External["🌐 External Systems"]
        WAAPI[WhatsApp<br/>Cloud API]
        MetaAPI[Meta Graph API<br/>IG + FB]
        EmailSvc[Email Provider<br/>SMTP/IMAP]
        OpenAIAPI[OpenAI API<br/>GPT-4o-mini]
        RazorpayAPI[Razorpay<br/>Payments]
        GoogleOAuth[Google OAuth<br/>SSO]
    end
    
    subgraph Contacts["👤 End Customers"]
        WAUser[WhatsApp Users]
        IGUser[Instagram Users]
        FBUser[Facebook Users]
        EmailUser[Email Recipients]
    end
    
    SalesRep -->|Manages deals,<br/>contacts, activities| System
    Marketer -->|Creates campaigns,<br/>segments, analytics| System
    Agent -->|Handles conversations<br/>across channels| System
    Admin -->|Manages users,<br/>settings, billing| System
    Owner -->|Views dashboard,<br/>sets up automations| System
    
    System -->|Sends/receives messages| WAAPI
    System -->|Sends/receives DMs,<br/>manages comments| MetaAPI
    System -->|Sends/syncs emails| EmailSvc
    System -->|AI completions,<br/>embeddings| OpenAIAPI
    System -->|Subscription billing,<br/>invoices| RazorpayAPI
    System -->|SSO authentication| GoogleOAuth
    
    WAUser -->|Sends messages| WAAPI
    IGUser -->|Sends DMs/comments| MetaAPI
    FBUser -->|Sends messages| MetaAPI
    EmailUser -->|Sends emails| EmailSvc
    
    WAAPI -->|Webhooks| System
    MetaAPI -->|Webhooks| System
    EmailSvc -->|IMAP poll| System
    RazorpayAPI -->|Payment webhooks| System
    
    style System fill:#6366f1,color:#fff,stroke:#4f46e5,stroke-width:3px
    style WAAPI fill:#25d366,color:#fff
    style MetaAPI fill:#1877f2,color:#fff
    style OpenAIAPI fill:#412991,color:#fff
    style RazorpayAPI fill:#2b84ea,color:#fff
```

### 2.2 Level 2 — Container Diagram

*"What are the major deployable units?"*

```mermaid
graph TB
    subgraph Client["Client Tier"]
        WebApp["🖥️ Web Application<br/>(React 19 + Vite 6 SPA)<br/>React, TypeScript<br/>Port: 5173"]
    end
    
    subgraph Server["Server Tier"]
        APIServer["⚙️ API Server<br/>(NestJS)<br/>REST + WebSocket<br/>Port: 3001"]
        
        Workers["👷 Background Workers<br/>(BullMQ Processors)<br/>Campaigns, Webhooks,<br/>Automations, AI"]
    end
    
    subgraph DataTier["Data Tier"]
        DB[("🗄️ PostgreSQL 16<br/>+ pgvector<br/>Primary DB<br/>Port: 5432")]
        
        Cache[("⚡ Redis 7<br/>Cache, Sessions,<br/>Pub/Sub, Rate Limits<br/>Port: 6379")]
        
        ObjectStore[("📦 MinIO<br/>S3-Compatible<br/>File Storage<br/>Port: 9000")]
    end
    
    WebApp -->|"HTTPS (REST API)"| APIServer
    WebApp -->|"WSS (WebSocket)"| APIServer
    
    APIServer -->|"Prisma ORM"| DB
    APIServer -->|"ioredis"| Cache
    APIServer -->|"BullMQ enqueue"| Cache
    APIServer -->|"S3 SDK"| ObjectStore
    
    Workers -->|"Prisma ORM"| DB
    Workers -->|"BullMQ dequeue"| Cache
    Workers -->|"S3 SDK"| ObjectStore
    
    style WebApp fill:#3b82f6,color:#fff
    style APIServer fill:#8b5cf6,color:#fff
    style Workers fill:#f97316,color:#fff
    style DB fill:#22c55e,color:#fff
    style Cache fill:#ef4444,color:#fff
    style ObjectStore fill:#eab308,color:#fff
```

**Container Descriptions:**

| Container | Technology | Responsibility |
|:--|:--|:--|
| **Web Application** | React 19 + Vite 6 (SPA) | Client-side React UI, API client, PWA shell (static deploy to CDN) |
| **API Server** | NestJS | REST endpoints, WebSocket hub, auth, validation, business logic |
| **Background Workers** | BullMQ processors | Campaign sending, webhook dispatch, workflow execution, AI calls, email sync |
| **PostgreSQL** | PostgreSQL 16 + pgvector | All persistent data, RLS for tenant isolation, vector embeddings |
| **Redis** | Redis 7 | Session cache, API rate limiting, pub/sub for real-time, BullMQ job storage |
| **MinIO** | S3-compatible object store | Uploaded files, media, documents, exports |

### 2.3 Level 3 — Component Diagram (API Server)

*"What modules live inside the API Server?"*

```mermaid
graph TB
    subgraph APIServer["API Server (NestJS)"]
        subgraph Middleware["Middleware Pipeline"]
            CORS[CORS]
            Helmet[Helmet<br/>Security Headers]
            RateLimit[Rate Limiter]
            Auth[Auth Guard<br/>JWT / API Key]
            TenantCtx[Tenant Context<br/>Set org_id for RLS]
        end
        
        subgraph Modules["Business Modules"]
            IdentityMod["🔐 Identity Module<br/>AuthController<br/>OrgController<br/>MemberController"]
            
            CRMMod["👥 CRM Module<br/>ContactController<br/>CompanyController<br/>DealController<br/>ActivityController"]
            
            CommMod["💬 Communication Module<br/>ConversationController<br/>MessageController<br/>InboxGateway (WS)"]
            
            SocialMod["📱 Social Module<br/>WhatsAppController<br/>InstagramController<br/>FacebookController"]
            
            MktMod["📢 Marketing Module<br/>CampaignController<br/>SegmentController<br/>AnalyticsController"]
            
            AutoMod["⚡ Automation Module<br/>WorkflowController<br/>ChatbotController<br/>ScoringService"]
            
            AIMod["🧠 Intelligence Module<br/>SmartReplyService<br/>PredictionService<br/>RAGService"]
            
            PlatMod["🏗️ Platform Module<br/>APIKeyController<br/>WebhookController<br/>IntegrationController"]
        end
        
        subgraph Shared["Shared Infrastructure"]
            EventBus[Event Bus<br/>NestJS EventEmitter<br/>+ BullMQ]
            PrismaService[Prisma Service<br/>DB Access + RLS]
            RedisService[Redis Service<br/>Caching + Pub/Sub]
            S3Service[S3 Service<br/>File Upload/Download]
            NotifService[Notification Service<br/>Push + In-App]
        end
    end
    
    CORS --> Helmet --> RateLimit --> Auth --> TenantCtx --> Modules
    
    IdentityMod --> PrismaService
    CRMMod --> PrismaService
    CRMMod --> EventBus
    CommMod --> PrismaService
    CommMod --> RedisService
    CommMod --> EventBus
    SocialMod --> CommMod
    MktMod --> PrismaService
    MktMod --> EventBus
    AutoMod --> EventBus
    AIMod --> RedisService
    PlatMod --> PrismaService
    
    style Middleware fill:#6366f1,color:#fff
    style Modules fill:#059669,color:#fff
    style Shared fill:#d97706,color:#fff
```

### 2.4 Level 4 — Code Diagram (CRM Module Example)

*"What does the code structure look like inside a module?"*

```
📁 apps/api/src/modules/crm/
│
├── crm.module.ts                  ← NestJS Module (registers controllers, services, providers)
│
├── 📁 contacts/
│   ├── contacts.controller.ts     ← REST endpoints (GET/POST/PUT/DELETE /contacts)
│   ├── contacts.service.ts        ← Business logic (CRUD, dedup, scoring)
│   ├── contacts.repository.ts     ← Prisma queries (findMany, create, update)
│   ├── dto/
│   │   ├── create-contact.dto.ts  ← Zod schema: { firstName, email?, phone?, tags? }
│   │   ├── update-contact.dto.ts  ← Zod schema: partial of create
│   │   └── query-contacts.dto.ts  ← Zod schema: { search?, tags?, page?, limit? }
│   └── contacts.spec.ts           ← Unit tests (Vitest)
│
├── 📁 companies/
│   ├── companies.controller.ts
│   ├── companies.service.ts
│   ├── companies.repository.ts
│   └── dto/
│
├── 📁 deals/
│   ├── deals.controller.ts
│   ├── deals.service.ts
│   ├── deals.repository.ts
│   ├── pipeline.service.ts        ← Pipeline + Stage management
│   └── dto/
│
├── 📁 activities/
│   ├── activities.controller.ts
│   ├── activities.service.ts
│   └── dto/
│
└── 📁 events/
    ├── crm-events.ts              ← Event type definitions
    └── crm-event-handlers.ts      ← React to events from other modules
```

**Code Structure Rules:**

| Layer | Responsibility | Can Depend On | Cannot Depend On |
|:--|:--|:--|:--|
| **Controller** | HTTP handling, request validation, response serialization | Service | Repository, other modules |
| **Service** | Business logic, orchestration, event emission | Repository, EventBus | Controller, other module's internals |
| **Repository** | Database queries (Prisma), data access patterns | Prisma | Controller, Service logic |
| **DTO** | Request/response shape validation (Zod) | Nothing | Nothing |
| **Events** | Event type definitions and handlers | Service (via EventBus) | Controller |

---

## 3. Architecture Decision Records (ADRs)

> **ADR Format** (Michael Nygard): Context → Decision → Consequences

### ADR-001: Modular Monolith over Microservices

| Field | Content |
|:--|:--|
| **Status** | Accepted |
| **Context** | Solo developer building a multi-module SaaS platform (CRM + Social + WhatsApp). Need to ship MVP in 238 days while maintaining clean module boundaries for future extraction. |
| **Decision** | Use a Modular Monolith architecture with NestJS modules, in-process event bus, and single PostgreSQL database. Structure code with strict module boundaries (no cross-module imports except via events or defined interfaces). |
| **Consequences** | ✅ Single deployment, simple ops. ✅ Shared types, no API contracts. ✅ ACID transactions within modules. ⚠️ Single failure domain. ⚠️ Cannot scale modules independently. ⚠️ Must discipline module boundaries manually. |
| **Evolution** | Extract to microservices when team grows to 5+ devs. Start with Communication module (highest load). Use Strangler Fig pattern. |

### ADR-002: PostgreSQL over MongoDB

| Field | Content |
|:--|:--|
| **Status** | Accepted |
| **Context** | Need relational data (contacts → companies → deals), flexible schema (custom fields), vector search (AI embeddings), and row-level security (multi-tenancy). |
| **Decision** | Use PostgreSQL 16 with JSONB for custom fields, pgvector for embeddings, and RLS for tenant isolation. |
| **Consequences** | ✅ Strong consistency (ACID). ✅ JSONB gives schema flexibility. ✅ pgvector avoids separate vector DB. ✅ RLS provides DB-level tenant isolation. ⚠️ Vertical scaling limits (sharding is complex). ⚠️ JSONB queries slower than dedicated document stores. |
| **Alternatives Considered** | MongoDB (flexible schema but weak joins, no RLS), DynamoDB (great scale but expensive, no SQL), CockroachDB (distributed but overkill for MVP). |

### ADR-003: NestJS over Express/Fastify

| Field | Content |
|:--|:--|
| **Status** | Accepted |
| **Context** | Need a TypeScript backend framework with module system, dependency injection, guards/interceptors, and WebSocket support. Most extracted code (Chatwoot, NocoDB) uses similar patterns. |
| **Decision** | Use NestJS with its built-in module system, DI container, guards for auth, interceptors for logging, and WebSocket gateway. |
| **Consequences** | ✅ Enforced module structure. ✅ Built-in DI (testability). ✅ Guards/pipes/interceptors (clean middleware). ✅ WebSocket gateway. ⚠️ Heavier than Express (~15% overhead). ⚠️ Learning curve for decorators. |
| **Alternatives Considered** | Express (too minimal, no structure), Fastify (fast but no DI/modules), tRPC (type-safe but couples frontend), Hono (too new, small ecosystem). |

### ADR-004: React 19 + Vite SPA over Next.js SSR

| Field | Content |
|:--|:--|
| **Status** | Accepted (Revised 2026-02-16) |
| **Context** | ApnaStack is a logged-in SaaS CRM — all pages behind authentication. SSR provides no SEO benefit for authenticated dashboards. 90%+ of components are highly interactive (Kanban drag-drop, workflow builder, real-time chat) requiring client-side rendering. Frontend prototype already built with React 19 + Vite (194 components, 13,700+ LOC). |
| **Decision** | Use React 19 + Vite 6 as a client-side SPA with React Router v7. Separate marketing/landing pages can use a lightweight static site if needed. |
| **Consequences** | ✅ No hydration issues with DnD/ReactFlow. ✅ Faster dev server (Vite HMR <50ms). ✅ Static deployment (CDN, no Node.js server). ✅ Clean separation from NestJS backend. ✅ Uses existing 194-component prototype. ⚠️ No SSR (not needed for authenticated CRM). ⚠️ Client-side routing only. |
| **Alternatives Considered** | Next.js 14 App Router (rejected: SSR unnecessary for CRM, hydration issues with interactive components, conflicts with NestJS backend), Remix (rejected: smaller ecosystem). |

### ADR-005: BullMQ for Job Queues

| Field | Content |
|:--|:--|
| **Status** | Accepted |
| **Context** | Need async job processing for campaigns (rate-limited batch sending), webhook dispatch (with retries), workflow execution, email sync, and AI calls. Queue must support priorities, retries, delays, and concurrency control. |
| **Decision** | Use BullMQ (Redis-backed) for all async processing. Separate queues per domain: `campaigns`, `webhooks`, `workflows`, `emails`, `ai`. |
| **Consequences** | ✅ Redis reused (already needed for cache). ✅ Priorities + delays + retries built-in. ✅ Dashboard available (Bull Board). ⚠️ Redis persistence needed (AOF). ⚠️ Single Redis = single point of failure. |
| **Alternatives Considered** | RabbitMQ (more robust but separate infrastructure), Kafka (overkill for our scale), pg-boss (PostgreSQL-based but fewer features), AWS SQS (vendor lock-in). |

### ADR-006: Prisma over TypeORM/Drizzle

| Field | Content |
|:--|:--|
| **Status** | Accepted |
| **Context** | Need type-safe database queries, migration management, and schema-as-code. Must work with PostgreSQL RLS and JSONB. |
| **Decision** | Use Prisma with declarative schema, generated client, and migration management. Use `$queryRaw` for RLS setup and complex JSONB queries. |
| **Consequences** | ✅ Best-in-class TypeScript types. ✅ Schema-as-code with auto-migration. ✅ Great DX (auto-complete). ⚠️ N+1 if not careful (no lazy loading). ⚠️ Raw SQL needed for RLS and some aggregations. ⚠️ Prisma Client bundle size. |
| **Alternatives Considered** | TypeORM (mature but poor TS types), Drizzle (lightweight but less mature), Knex (too low-level), SQLAlchemy (Python). |

### ADR-007: Event-Driven Communication Between Modules

| Field | Content |
|:--|:--|
| **Status** | Accepted |
| **Context** | Modules need to react to events in other modules (e.g., CRM reacts to message.received to update contact timeline; Automation reacts to deal.stage_changed to execute workflows). Direct function calls would create tight coupling. |
| **Decision** | Use NestJS EventEmitter for synchronous in-process events, and BullMQ for asynchronous cross-module events that need reliability. |
| **Consequences** | ✅ Loose coupling between modules. ✅ Easy to add new consumers. ✅ BullMQ provides retry + dead letter queue. ⚠️ Eventual consistency (not immediate). ⚠️ Event ordering not guaranteed for async events. ⚠️ Debugging event chains is harder than direct calls. |

### ADR-008: WhatsApp Cloud API over Third-Party Gateways

| Field | Content |
|:--|:--|
| **Status** | Accepted |
| **Context** | Need WhatsApp Business messaging. Options: Official Cloud API (Meta-hosted), On-Premise API (self-hosted), or third-party gateways (Baileys, Evolution API). |
| **Decision** | Use WhatsApp Cloud API (official, Meta-hosted). No approval delays, free hosting, built-in rate handling. |
| **Consequences** | ✅ No infrastructure to manage. ✅ Instant setup via Facebook Business. ✅ Meta handles scaling. ⚠️ Per-conversation pricing (₹0.30-₹0.80). ⚠️ Template approval required for business-initiated messages. ⚠️ Rate limits for unverified businesses. |

---

## 4. Request Lifecycle

### 4.1 Synchronous Request (API Call)

```mermaid
sequenceDiagram
    participant Client as Browser / PWA
    participant Nginx as Nginx (Reverse Proxy)
    participant API as NestJS API Server
    participant Guard as Auth Guard
    participant RLS as Tenant Context (RLS)
    participant Service as Business Service
    participant Prisma as Prisma ORM
    participant DB as PostgreSQL
    participant Cache as Redis Cache
    participant WS as WebSocket Hub
    
    Client->>Nginx: HTTPS Request (Authorization: Bearer xxx)
    Nginx->>API: Forward (strip SSL)
    
    API->>Guard: Validate JWT
    Guard-->>API: { userId, orgId, role }
    
    API->>RLS: SET app.org_id = 'org_xxx'
    Note over RLS: RLS policies now filter<br/>all queries to this org
    
    API->>Service: Controller calls Service method
    
    Service->>Cache: Check cache (cache-aside)
    alt Cache Hit
        Cache-->>Service: Return cached data
    else Cache Miss
        Service->>Prisma: Build query
        Prisma->>DB: SQL with RLS
        DB-->>Prisma: Filtered results
        Prisma-->>Service: Typed entities
        Service->>Cache: Store in cache (TTL 5min)
    end
    
    Service-->>API: Response DTO
    
    opt Real-time update needed
        API->>WS: Emit to org room
        WS-->>Client: WebSocket event
    end
    
    API-->>Nginx: JSON response
    Nginx-->>Client: HTTPS Response
```

### 4.2 Inbound WhatsApp Message (Asynchronous)

```mermaid
sequenceDiagram
    participant WA as WhatsApp User
    participant Meta as WhatsApp Cloud API
    participant WebhookCtrl as Webhook Controller
    participant ACL as Anti-Corruption Layer
    participant CommSvc as Communication Service
    participant CRMSvc as CRM Service
    participant AutoSvc as Automation Service
    participant AISvc as AI Service
    participant Queue as BullMQ
    participant DB as PostgreSQL
    participant WS as WebSocket Hub
    participant Agent as Support Agent
    
    WA->>Meta: Sends message
    Meta->>WebhookCtrl: POST /webhooks/whatsapp
    Note over WebhookCtrl: Verify HMAC signature
    WebhookCtrl-->>Meta: 200 OK (immediate)
    
    WebhookCtrl->>ACL: Transform webhook payload
    ACL->>CommSvc: processInboundMessage(domainMessage)
    
    par Store Message
        CommSvc->>DB: Create/update Conversation + Message
    and Notify Agent  
        CommSvc->>WS: Emit 'message.received' to inbox
        WS->>Agent: Real-time notification
    and Enrich Contact
        CommSvc->>Queue: Emit 'message.received' event
        Queue->>CRMSvc: Update Contact.lastActivityAt
        Queue->>CRMSvc: Update Lead Score (+5 for message)
    and Check Automations
        Queue->>AutoSvc: Check if any workflow triggers match
        AutoSvc->>AutoSvc: Evaluate conditions
        opt Chatbot is active
            AutoSvc->>AISvc: Get chatbot response
            AISvc-->>AutoSvc: Bot reply or handoff
        end
    end
    
    Agent->>CommSvc: Types reply
    CommSvc->>Meta: Send outbound message
    Meta->>WA: Delivers reply
```

---

## 5. Module Architecture

### 5.1 Module Dependency Graph

```mermaid
graph TB
    Identity["🔐 Identity<br/>(Auth, RBAC, Org)"]
    CRM["👥 CRM<br/>(Contacts, Deals,<br/>Activities)"]
    Communication["💬 Communication<br/>(Conversations,<br/>Messages, Inbox)"]
    Social["📱 Social<br/>(WA, IG, FB, Email<br/>ACL adapters)"]
    Marketing["📢 Marketing<br/>(Campaigns, Segments,<br/>Analytics)"]
    Automation["⚡ Automation<br/>(Workflows, Chatbots,<br/>Scoring)"]
    Intelligence["🧠 Intelligence<br/>(AI Replies, Predictions,<br/>RAG)"]
    Platform["🏗️ Platform<br/>(API Keys, Webhooks,<br/>Integrations, Billing)"]
    
    Identity --> CRM
    Identity --> Communication
    Identity --> Marketing
    Identity --> Automation
    Identity --> Platform
    
    Social -->|"ACL"| Communication
    
    Communication -->|"events"| CRM
    Communication -->|"events"| Marketing
    Communication -->|"events"| Automation
    
    CRM -->|"queries"| Communication
    CRM -->|"events"| Marketing
    CRM -->|"events"| Automation
    
    Automation -->|"requests"| Intelligence
    Communication -->|"requests"| Intelligence
    
    Marketing -->|"queries"| CRM
    Marketing -->|"sends via"| Communication
    
    Platform -->|"exposes"| CRM
    Platform -->|"exposes"| Communication
    
    style Identity fill:#667eea,color:#fff
    style CRM fill:#48bb78,color:#fff
    style Communication fill:#ed8936,color:#fff
    style Social fill:#e53e3e,color:#fff
    style Marketing fill:#9f7aea,color:#fff
    style Automation fill:#38b2ac,color:#fff
    style Intelligence fill:#ed64a6,color:#fff
    style Platform fill:#4a5568,color:#fff
```

### 5.2 Module Communication Rules

| Rule | Description | Example |
|:--|:--|:--|
| **No circular imports** | Module A → Module B means B CANNOT import A | CRM → Communication ✅ but Communication ≠→ CRM directly |
| **Events for cross-module writes** | Never call another module's service to write data | CRM doesn't call `communicationService.updateConversation()` — it emits `deal.won` event |
| **Queries for cross-module reads** | Read data from another module via its public query interface | Marketing calls `crmQueryService.getContacts(filters)` to build segments |
| **Social → Communication ONLY via ACL** | External channel data is NEVER accessed directly | WhatsApp webhook → ACL → Communication model |
| **Intelligence is stateless** | AI module holds no business state — it receives context, returns results | `intelligenceService.getSuggestions(conversationContext)` → returns 3 suggestions |

### 5.3 Monorepo Package Structure

```
📁 apnastack/
├── 📁 apps/
│   ├── 📁 web/                    ← React 19 + Vite frontend
│   │   ├── src/app/               ← SPA views + components
│   │   ├── components/            ← React components
│   │   ├── hooks/                 ← Custom hooks (queries, state)
│   │   ├── lib/                   ← API client, utilities
│   │   └── public/                ← Static assets, PWA manifest
│   │
│   └── 📁 api/                    ← NestJS backend
│       ├── src/
│       │   ├── modules/           ← Business modules (8 modules)
│       │   │   ├── identity/
│       │   │   ├── crm/
│       │   │   ├── communication/
│       │   │   ├── social/
│       │   │   ├── marketing/
│       │   │   ├── automation/
│       │   │   ├── intelligence/
│       │   │   └── platform/
│       │   ├── common/            ← Shared (guards, pipes, filters)
│       │   ├── config/            ← Configuration module
│       │   └── main.ts            ← Bootstrap
│       └── test/                  ← E2E / integration tests
│
├── 📁 packages/
│   ├── 📁 prisma/                 ← Shared Prisma schema + client
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.ts
│   │
│   ├── 📁 shared/                 ← Shared types, utils, constants
│   │   ├── types/                 ← Domain types used by both apps
│   │   ├── utils/                 ← Date, currency, phone formatters
│   │   └── constants/             ← Enums, config defaults
│   │
│   └── 📁 ui/                     ← Shared UI components (design system)
│       ├── components/            ← Atoms, molecules (Button, Input, etc.)
│       ├── theme/                 ← Design tokens, colors, typography
│       └── hooks/                 ← UI-specific hooks
│
├── turbo.json                     ← Turborepo pipeline config
├── package.json                   ← Workspace root
├── docker-compose.yml             ← Dev infrastructure
└── .env.example                   ← Environment template
```

---

## 6. Real-Time Architecture

### 6.1 WebSocket Connection Flow

```mermaid
sequenceDiagram
    participant Client as Browser
    participant WS as WebSocket Gateway
    participant Auth as Auth Guard
    participant Redis as Redis Pub/Sub
    participant Service as Business Service
    
    Client->>WS: Connect (wss://api/ws?token=jwt_xxx)
    WS->>Auth: Validate JWT
    Auth-->>WS: { userId, orgId }
    WS->>WS: Join room: org_{orgId}
    WS->>WS: Join room: user_{userId}
    WS-->>Client: Connected ✅
    
    Note over Service: Contact is updated by another user
    Service->>Redis: PUBLISH org_{orgId} { event: 'contact.updated', data: {...} }
    Redis->>WS: Message received on channel
    WS->>Client: Emit event to all connected users in org
```

### 6.2 WebSocket Event Types

| Event | Direction | Room | Payload |
|:--|:--|:--|:--|
| `message.new` | Server → Client | `org_{orgId}` | `{ conversationId, message }` |
| `message.status` | Server → Client | `org_{orgId}` | `{ messageId, status }` |
| `conversation.assigned` | Server → Client | `user_{userId}` | `{ conversationId, assignedTo }` |
| `contact.updated` | Server → Client | `org_{orgId}` | `{ contactId, changedFields }` |
| `deal.moved` | Server → Client | `org_{orgId}` | `{ dealId, fromStage, toStage }` |
| `notification.new` | Server → Client | `user_{userId}` | `{ title, body, action }` |
| `typing.start` | Client → Server → Client | `conversation_{id}` | `{ userId, conversationId }` |
| `typing.stop` | Client → Server → Client | `conversation_{id}` | `{ userId }` |
| `presence.online` | Server → Client | `org_{orgId}` | `{ userId, status }` |

---

## 7. Async & Queue Architecture

### 7.1 Queue Topology

```mermaid
graph LR
    subgraph Producers["📤 Producers (API Server)"]
        CampaignCtrl[Campaign Controller]
        WebhookSvc[Webhook Service]
        AutoEngine[Automation Engine]
        EmailSync[Email Sync]
        AISvc[AI Service]
    end
    
    subgraph Redis["⚡ Redis (BullMQ)"]
        CampaignQ["📢 campaigns<br/>Rate: 50/sec<br/>Concurrency: 5"]
        WebhookQ["🔗 webhooks<br/>Retry: 3x exp backoff<br/>Concurrency: 10"]
        WorkflowQ["⚡ workflows<br/>Priority: yes<br/>Concurrency: 5"]
        EmailQ["📧 emails<br/>Rate: 10/sec<br/>Concurrency: 3"]
        AIQ["🧠 ai-tasks<br/>Timeout: 30s<br/>Concurrency: 3"]
        DLQ["☠️ dead-letter<br/>Failed jobs<br/>(manual review)"]
    end
    
    subgraph Workers["👷 Consumers (Workers)"]
        CampaignWorker[Campaign Worker]
        WebhookWorker[Webhook Worker]
        WorkflowWorker[Workflow Worker]
        EmailWorker[Email Worker]
        AIWorker[AI Worker]
    end
    
    CampaignCtrl --> CampaignQ --> CampaignWorker
    WebhookSvc --> WebhookQ --> WebhookWorker
    AutoEngine --> WorkflowQ --> WorkflowWorker
    EmailSync --> EmailQ --> EmailWorker
    AISvc --> AIQ --> AIWorker
    
    CampaignQ -.->|"failed 3x"| DLQ
    WebhookQ -.->|"failed 3x"| DLQ
    
    style CampaignQ fill:#9f7aea,color:#fff
    style WebhookQ fill:#3b82f6,color:#fff
    style WorkflowQ fill:#38b2ac,color:#fff
    style EmailQ fill:#f59e0b,color:#fff
    style AIQ fill:#ed64a6,color:#fff
    style DLQ fill:#ef4444,color:#fff
```

### 7.2 Queue Configuration

| Queue | Concurrency | Rate Limit | Retry Strategy | Timeout | DLQ |
|:--|:--:|:--|:--|:--:|:--:|
| `campaigns` | 5 | 50 msg/sec (WhatsApp limit) | 3x, exponential (1m, 5m, 30m) | 60s | ✅ |
| `webhooks` | 10 | None (per-endpoint throttle) | 3x, exponential (10s, 60s, 5m) | 30s | ✅ |
| `workflows` | 5 | None | 2x, fixed (30s, 60s) | 120s | ✅ |
| `emails` | 3 | 10/sec (SMTP limit) | 3x, exponential (1m, 10m, 1h) | 30s | ✅ |
| `ai-tasks` | 3 | None (OpenAI handles) | 2x, fixed (5s, 10s) | 30s | ✅ |

### 7.3 Retry & Dead Letter Strategy

```mermaid
flowchart TD
    Job[Job Created] --> Attempt1[Attempt 1]
    Attempt1 -->|Success| Done[✅ Completed]
    Attempt1 -->|Failure| Wait1[Wait 10s]
    Wait1 --> Attempt2[Attempt 2]
    Attempt2 -->|Success| Done
    Attempt2 -->|Failure| Wait2[Wait 60s]
    Wait2 --> Attempt3[Attempt 3]
    Attempt3 -->|Success| Done
    Attempt3 -->|Failure| DLQ[☠️ Dead Letter Queue]
    DLQ --> Alert[Alert Admin via Notification]
    DLQ --> Manual[Manual Retry / Investigate]
    
    style Done fill:#22c55e,color:#fff
    style DLQ fill:#ef4444,color:#fff
```

---

## 8. Caching Architecture

### 8.1 Cache Strategy: Cache-Aside (Lazy Loading)

```mermaid
flowchart TD
    Request[API Request] --> CacheCheck{Cache Hit?}
    CacheCheck -->|Hit| ReturnCached[Return Cached Data]
    CacheCheck -->|Miss| QueryDB[Query PostgreSQL]
    QueryDB --> StoreCache[Store in Redis<br/>TTL: 5min]
    StoreCache --> ReturnFresh[Return Fresh Data]
    
    WriteRequest[Write Request] --> UpdateDB[Update PostgreSQL]
    UpdateDB --> InvalidateCache[Invalidate Redis Key]
    InvalidateCache --> EmitEvent[Emit Domain Event]
    
    style ReturnCached fill:#22c55e,color:#fff
    style ReturnFresh fill:#3b82f6,color:#fff
    style InvalidateCache fill:#ef4444,color:#fff
```

### 8.2 Cache Key Design

| Data | Key Pattern | TTL | Invalidation |
|:--|:--|:--|:--|
| Contact detail | `contact:{orgId}:{contactId}` | 5 min | On contact update/delete |
| Contact list | `contacts:{orgId}:{hash(filters)}` | 2 min | On any contact change in org |
| Deal pipeline | `pipeline:{orgId}:{pipelineId}` | 5 min | On deal stage change |
| Dashboard widgets | `dashboard:{orgId}:{widgetId}` | 10 min | On underlying data change |
| Conversation list | `conversations:{orgId}:{hash(filters)}` | 1 min | On new message |
| User session | `session:{userId}` | 1 hour | On logout/token refresh |
| Rate limit counter | `ratelimit:{orgId}:{endpoint}` | 1 min | Auto-expire |
| API key lookup | `apikey:{hash}` | 30 min | On key revoke |
| Org settings | `org:{orgId}:settings` | 15 min | On settings update |

### 8.3 Cache Invalidation Patterns

| Pattern | When | How |
|:--|:--|:--|
| **Write-through + invalidate** | Standard CRUD operations | After DB write → delete cache key → next read rebuilds |
| **Event-driven invalidation** | Cross-module changes | `contact.updated` event → cache listener invalidates all contact-related keys |
| **TTL expiry** | Background data (analytics, dashboards) | Set TTL, let Redis auto-expire, rebuild on next read |
| **Pub/Sub invalidation** | Multi-instance API servers | Publish invalidation message → all instances clear local caches |

---

## 9. Current vs Ideal Architecture

### 9.1 Architecture Comparison

| Aspect | Current (Solo Dev) 🏠 | Ideal (10-Dev Team) 🏢 |
|:--|:--|:--|
| **Style** | Modular Monolith | Event-Driven Microservices |
| **Deployment** | Single Docker container + DB + Redis | Kubernetes with 8+ services |
| **Database** | Single PostgreSQL (RLS isolation) | Database-per-service |
| **Communication** | In-process events + BullMQ | Apache Kafka / NATS for event streaming |
| **API Gateway** | Nginx reverse proxy | Kong / AWS API Gateway |
| **Auth** | JWT middleware in NestJS | Dedicated Auth service (Keycloak / Auth0) |
| **Monitoring** | Pino + Sentry + basic Prometheus | Full OpenTelemetry + Jaeger distributed tracing |
| **CI/CD** | GitHub Actions → Docker push → SSH deploy | ArgoCD + GitOps + Helm + canary deploys |
| **Scaling** | Vertical (bigger server) | Horizontal (auto-scaling per service) |
| **Search** | PostgreSQL full-text + GIN indexes | Elasticsearch / Meilisearch |
| **File Storage** | MinIO (self-hosted) | AWS S3 + CloudFront CDN |
| **AI** | Direct OpenAI API calls | AI orchestration layer (LangChain / custom) |
| **Cost** | ~₹5K/month (small VPS) | ~₹2L/month (full infrastructure) |

### 9.2 Ideal Architecture Diagram (With Resources)

```mermaid
graph TB
    subgraph Edge["Edge Layer"]
        CDN[CloudFront CDN]
        APIGW[API Gateway<br/>Kong / AWS]
        WAF[WAF<br/>Rate Limiting]
    end
    
    subgraph Services["Microservices (Kubernetes)"]
        AuthSvc["🔐 Auth Service<br/>(Keycloak)"]
        CRMSvc["👥 CRM Service<br/>(NestJS)"]
        CommSvc["💬 Comms Service<br/>(NestJS)"]
        MktSvc["📢 Marketing Service<br/>(NestJS)"]
        AutoSvc["⚡ Automation Service<br/>(NestJS)"]
        AISvc["🧠 AI Service<br/>(Python / FastAPI)"]
        NotifSvc["🔔 Notification Service<br/>(NestJS)"]
        SearchSvc["🔍 Search Service<br/>(Meilisearch)"]
    end
    
    subgraph EventBus["Event Backbone"]
        Kafka[Apache Kafka<br/>Event Streaming]
        SchemaRegistry[Schema Registry<br/>Avro / Protobuf]
    end
    
    subgraph Data["Data Layer"]
        CRMDB[("CRM Database<br/>PostgreSQL")]
        CommDB[("Comms Database<br/>PostgreSQL")]
        MktDB[("Marketing Database<br/>PostgreSQL")]
        SearchIdx[("Search Index<br/>Meilisearch")]
        VectorDB[("Vector Database<br/>Pinecone / Weaviate")]
        CacheCluster[("Redis Cluster<br/>3-node")]
        S3[("AWS S3<br/>+ CloudFront")]
    end
    
    subgraph Observability["Observability"]
        Jaeger[Distributed Tracing<br/>Jaeger]
        Prometheus[Metrics<br/>Prometheus + Grafana]
        ELK[Logging<br/>ELK Stack]
        PagerDuty[Alerting<br/>PagerDuty]
    end
    
    CDN --> APIGW
    APIGW --> WAF
    WAF --> AuthSvc
    WAF --> CRMSvc
    WAF --> CommSvc
    WAF --> MktSvc
    
    CRMSvc --> CRMDB
    CommSvc --> CommDB
    MktSvc --> MktDB
    AISvc --> VectorDB
    SearchSvc --> SearchIdx
    
    CRMSvc --> Kafka
    CommSvc --> Kafka
    MktSvc --> Kafka
    AutoSvc --> Kafka
    Kafka --> SchemaRegistry
    
    CRMSvc --> CacheCluster
    CommSvc --> CacheCluster
    
    Services --> Jaeger
    Services --> Prometheus
    Services --> ELK
    Prometheus --> PagerDuty
    
    style Edge fill:#6366f1,color:#fff
    style Services fill:#059669,color:#fff
    style EventBus fill:#f97316,color:#fff
    style Data fill:#3b82f6,color:#fff
    style Observability fill:#a855f7,color:#fff
```

### 9.3 Migration Path: Monolith → Microservices

```mermaid
graph LR
    Phase1["Phase 1<br/>Modular Monolith<br/>(Current)<br/>Solo Dev"]
    Phase2["Phase 2<br/>Extract Communication<br/>(Highest Load)<br/>3 Devs"]
    Phase3["Phase 3<br/>Extract Marketing<br/>+ AI Service<br/>5 Devs"]
    Phase4["Phase 4<br/>Full Microservices<br/>Event-Driven<br/>10 Devs"]
    
    Phase1 -->|"Strangler Fig"| Phase2
    Phase2 -->|"Event Bus → Kafka"| Phase3
    Phase3 -->|"DB-per-service"| Phase4
    
    style Phase1 fill:#22c55e,color:#fff
    style Phase2 fill:#eab308,color:#fff
    style Phase3 fill:#f97316,color:#fff
    style Phase4 fill:#ef4444,color:#fff
```

**Strangler Fig Strategy:**

| Step | What Happens | Trigger |
|:--|:--|:--|
| 1 | Extract Communication module into separate NestJS service | When inbox traffic > 1,000 concurrent users |
| 2 | Replace in-process events with Kafka | When needing guaranteed delivery + replay |
| 3 | Extract Marketing (high BullMQ load) | When campaigns exceed 100K messages/day |
| 4 | Extract AI into Python service (FastAPI) | When needing GPU acceleration or different runtime |
| 5 | Introduce API Gateway (Kong) | When managing 5+ services |
| 6 | Database-per-service migration | When schema changes conflict between teams |

### 9.4 What We'd Do Differently with Resources

| Area | Current Constraint | With 10 Engineers + Budget |
|:--|:--|:--|
| **Search** | PostgreSQL full-text + GIN | Meilisearch with typo-tolerance, faceted search, instant results |
| **AI** | Direct OpenAI API, single model | Multi-model orchestration (GPT-4o for complex, Claude for analysis, local LLM for privacy) |
| **Mobile** | PWA (good enough) | Native iOS/Android with React Native + offline-first SQLite |
| **Testing** | Vitest + Playwright basics | Contract testing (Pact), property-based testing, chaos engineering (Gremlin) |
| **Auth** | Custom JWT + NextAuth | Dedicated auth service (Keycloak) with SSO, MFA, passwordless |
| **Analytics** | In-app charts (Recharts) | Dedicated analytics service with ClickHouse for real-time OLAP |
| **Email** | SMTP/IMAP polling | Dedicated email service with MX records, SPF/DKIM, warm-up |
| **Infra** | Docker Compose on VPS | EKS/GKE + Terraform + GitOps + canary deploys + multi-region |
| **Design** | Shadcn/ui defaults | Custom design system with Figma handoff, Storybook, visual regression |
| **Documentation** | Markdown in repo | Dedicated docs site (Docusaurus), API playground, video tutorials |

---

## 📎 Appendix

### A. Technology Decision Matrix

| Technology | Chosen | Runner-Up | Score (1-10) | Decision Factor |
|:--|:--|:--|:--:|:--|
| Backend Framework | NestJS | Fastify | 9 | Module system, DI, ecosystem |
| Frontend Framework | React 19 + Vite 6 | Next.js 14 | 9 | SPA ideal for logged-in CRM, no SSR needed, fastest DX |
| Database | PostgreSQL 16 | MongoDB | 9 | Relational + JSONB + RLS + pgvector |
| ORM | Prisma | Drizzle | 8 | Type safety, migrations, DX |
| Cache | Redis 7 | None needed? | 9 | Multi-purpose (cache, queue, pub/sub) |
| Queue | BullMQ | pg-boss | 8 | Features, Redis-backed, dashboard |
| Real-time | Socket.io (NestJS) | SSE | 8 | Bidirectional, room support |
| File Storage | MinIO | Local FS | 7 | S3-compatible, swappable to AWS |
| AI | OpenAI (GPT-4o-mini) | Anthropic | 8 | Cost, speed, ecosystem |
| Testing | Vitest + Playwright | Jest + Cypress | 8 | Speed, ESM support, DX |
| Monorepo | Turborepo | Nx | 7 | Simpler, sufficient for our scale |

### B. Cross-Reference

| This Document | Referenced By |
|:--|:--|
| C4 Context Diagram → | BRD (stakeholder map) |
| C4 Container Diagram → | Infrastructure Design (doc 07) |
| C4 Component Diagram → | Sprint files (module structure) |
| ADRs → | Trade-offs doc (doc 12) |
| Request Lifecycle → | TFD doc (doc 13) |
| Module Architecture → | API Design (doc 05), Frontend Architecture (doc 06) |
| Queue Architecture → | Infrastructure Design (doc 07) |
| Current vs Ideal → | Trade-offs doc (doc 12), Cost Estimation (doc 11) |

---

> **Document Status**: Draft v1.0  
> **Interview Focal Points**: C4 diagrams (system design), ADRs (decision-making), current vs ideal (maturity/trade-offs)  
> **Feeds Into**: `04_Database_Design.md`, `05_API_Design.md`, `07_Infrastructure_Design.md`, `12_Architecture_Trade_offs.md`
