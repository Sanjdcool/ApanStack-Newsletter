# 12 — Architecture Trade-offs & Decision Analysis

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Status**: Draft  
> **Why This Exists**: This document exists for ONE reason — to show interviewers (and future team members) that you understand WHY each decision was made, WHAT was sacrificed, and HOW the architecture would evolve with resources. This is the single most valuable doc in a system design conversation.

---

## Table of Contents

1. [Decision Framework](#1-decision-framework)
2. [Trade-off Matrix (All Major Decisions)](#2-trade-off-matrix)
3. [CAP Theorem Analysis](#3-cap-theorem-analysis)
4. [Build vs Buy Decisions](#4-build-vs-buy-decisions)
5. [Constraint-Driven Architecture](#5-constraint-driven-architecture)
6. [What We'd Build Differently (Honest Retrospective)](#6-what-wed-build-differently)
7. [Architecture Evolution Blueprint](#7-architecture-evolution-blueprint)
8. [Interview Talking Points](#8-interview-talking-points)

---

## 1. Decision Framework

### 1.1 How We Make Architecture Decisions

Every significant architecture decision follows **DACI** (Driver, Approver, Contributor, Informed) + **weighted scoring**:

```mermaid
flowchart TD
    Problem[Identify Problem / Need] --> Options[List 3-5 Options]
    Options --> Criteria[Define Weighted Criteria]
    Criteria --> Score[Score Each Option 1-5]
    Score --> Analyze[Analyze Trade-offs]
    Analyze --> Decide[Document Decision as ADR]
    Decide --> Review[Revisit Every 6 Months]
    
    style Problem fill:#ef4444,color:#fff
    style Decide fill:#22c55e,color:#fff
    style Review fill:#3b82f6,color:#fff
```

### 1.2 Evaluation Criteria (Weighted)

| Criteria | Weight | Description |
|:--|:--:|:--|
| **Solo-Dev Feasibility** | 25% | Can one developer build + maintain this? |
| **Time-to-MVP** | 20% | How fast can we ship a working product? |
| **Scalability Ceiling** | 15% | How far can this take us before rewrite? |
| **Operational Simplicity** | 15% | How easy is it to deploy, monitor, debug? |
| **Community & Ecosystem** | 10% | Docs, packages, hiring talent, Stack Overflow answers |
| **Cost** | 10% | Infrastructure + licensing + external API costs |
| **Migration Path** | 5% | How easy to change this decision later? |

---

## 2. Trade-off Matrix

### 2.1 Architecture Style

| Criteria (Weight) | Modular Monolith ✅ | Microservices | Serverless (Lambda) |
|:--|:--:|:--:|:--:|
| Solo-Dev Feasibility (25%) | 5 | 1 | 3 |
| Time-to-MVP (20%) | 5 | 2 | 3 |
| Scalability Ceiling (15%) | 3 | 5 | 4 |
| Operational Simplicity (15%) | 5 | 1 | 3 |
| Community/Ecosystem (10%) | 4 | 5 | 3 |
| Cost (10%) | 5 | 2 | 4 |
| Migration Path (5%) | 4 | 5 | 2 |
| **Weighted Score** | **4.45** | **2.55** | **3.20** |

**Decision**: Modular Monolith  
**What We Sacrifice**: Independent scaling, polyglot services, team autonomy  
**What We Gain**: Simplicity, speed, ACID consistency, single deployment  
**Revisit If**: Team grows > 5 devs OR traffic > 10K concurrent users

### 2.2 Database

| Criteria (Weight) | PostgreSQL ✅ | MongoDB | DynamoDB | CockroachDB |
|:--|:--:|:--:|:--:|:--:|
| Solo-Dev Feasibility (25%) | 5 | 4 | 3 | 3 |
| Time-to-MVP (20%) | 4 | 5 | 3 | 3 |
| Scalability Ceiling (15%) | 4 | 4 | 5 | 5 |
| Operational Simplicity (15%) | 4 | 4 | 3 | 3 |
| Community/Ecosystem (10%) | 5 | 5 | 3 | 3 |
| Cost (10%) | 5 | 4 | 2 | 3 |
| Migration Path (5%) | 4 | 3 | 2 | 4 |
| **Weighted Score** | **4.45** | **4.20** | **3.10** | **3.35** |

**Decision**: PostgreSQL 16  
**Killer Feature**: JSONB (flexible like Mongo) + RLS (multi-tenant) + pgvector (AI) — three databases in one.  
**What We Sacrifice**: Natural horizontal scaling, document-native queries  
**What We Gain**: Relational integrity, ACID, SQL ecosystem, single engine  
**Revisit If**: Single table exceeds 100M rows OR write throughput > 50K/sec

### 2.3 Backend Framework

| Criteria (Weight) | NestJS ✅ | Express.js | Fastify | tRPC + Next API |
|:--|:--:|:--:|:--:|:--:|
| Solo-Dev Feasibility (25%) | 4 | 5 | 4 | 4 |
| Time-to-MVP (20%) | 4 | 3 | 4 | 5 |
| Scalability Ceiling (15%) | 5 | 3 | 5 | 3 |
| Operational Simplicity (15%) | 4 | 3 | 4 | 3 |
| Community/Ecosystem (10%) | 4 | 5 | 3 | 3 |
| Cost (10%) | 5 | 5 | 5 | 5 |
| Migration Path (5%) | 4 | 5 | 4 | 2 |
| **Weighted Score** | **4.25** | **3.80** | **4.10** | **3.65** |

**Decision**: NestJS  
**Why Not Express**: No module system = spaghetti architecture at scale  
**Why Not tRPC**: Couples frontend/backend too tightly for a multi-client future (mobile, API)  
**What We Sacrifice**: Raw performance (~15% overhead vs Fastify)  
**What We Gain**: Enforced architecture (modules, DI, guards), WebSocket gateway, microservice-ready

### 2.4 Frontend Framework

| Criteria (Weight) | Next.js | Remix | Vite + React ✅ | SvelteKit |
|:--|:--:|:--:|:--:|:--:|
| Solo-Dev Feasibility (25%) | 4 | 4 | 5 | 3 |
| Time-to-MVP (20%) | 4 | 4 | 5 | 3 |
| Scalability Ceiling (15%) | 5 | 4 | 3 | 4 |
| Operational Simplicity (15%) | 3 | 4 | 5 | 4 |
| Community/Ecosystem (10%) | 5 | 3 | 4 | 2 |
| Cost (10%) | 4 | 5 | 5 | 5 |
| Migration Path (5%) | 4 | 4 | 5 | 2 |
| **Weighted Score** | **4.15** | **3.90** | **4.40** | **3.15** |

**Note**: ApnaStack is a logged-in SaaS CRM — SSR provides no benefit for authenticated dashboards. Vite + React wins for pure SPA with best DX.  
**Decision**: React 19 + Vite 6 SPA (revised 2026-02-16)  
**What We Sacrifice**: Deployment simplicity (SSR needs Node.js runtime vs static hosting)  
**What We Gain**: SSR for SEO, server components, image optimization, built-in API routes for BFF

### 2.5 Message Queue

| Criteria (Weight) | BullMQ ✅ | RabbitMQ | Kafka | pg-boss |
|:--|:--:|:--:|:--:|:--:|
| Solo-Dev Feasibility (25%) | 5 | 3 | 1 | 5 |
| Time-to-MVP (20%) | 5 | 3 | 2 | 4 |
| Scalability Ceiling (15%) | 3 | 4 | 5 | 2 |
| Operational Simplicity (15%) | 5 | 3 | 1 | 5 |
| Community/Ecosystem (10%) | 4 | 5 | 5 | 2 |
| Cost (10%) | 5 | 3 | 2 | 5 |
| Migration Path (5%) | 3 | 4 | 5 | 3 |
| **Weighted Score** | **4.50** | **3.40** | **2.45** | **3.85** |

**Decision**: BullMQ (Redis-backed)  
**Why Not Kafka**: Kafka is the ideal architecture choice, but requires ZooKeeper/KRaft, at least 3 brokers, and operational expertise. Overkill for < 1M events/day.  
**Why Not pg-boss**: PostgreSQL-backed queues add load to our primary DB. Separating queue storage (Redis) from application storage (PostgreSQL) is cleaner.  
**What We Sacrifice**: Event replay, event sourcing, stream processing  
**What We Gain**: Zero new infrastructure (Redis already needed), simple API, built-in dashboard

### 2.6 ORM / Data Access

| Criteria (Weight) | Prisma ✅ | Drizzle | TypeORM | Raw SQL + Kysely |
|:--|:--:|:--:|:--:|:--:|
| Solo-Dev Feasibility (25%) | 5 | 4 | 3 | 3 |
| Time-to-MVP (20%) | 5 | 4 | 4 | 2 |
| Scalability Ceiling (15%) | 3 | 4 | 3 | 5 |
| Operational Simplicity (15%) | 5 | 4 | 3 | 2 |
| Community/Ecosystem (10%) | 5 | 3 | 4 | 3 |
| Cost (10%) | 5 | 5 | 5 | 5 |
| Migration Path (5%) | 3 | 4 | 3 | 5 |
| **Weighted Score** | **4.55** | **3.95** | **3.40** | **3.10** |

**Decision**: Prisma  
**The Honest Trade-off**: Prisma generates the best TypeScript types but generates queries that aren't always optimal. We accept ~10-15% query overhead for massive DX improvement. For hot paths (dashboard aggregations, search), we use `$queryRaw`.

---

## 3. CAP Theorem Analysis

### 3.1 CAP Classification

```mermaid
graph TB
    subgraph CAP["CAP Theorem"]
        C["Consistency<br/>(Every read returns latest write)"]
        A["Availability<br/>(Every request gets a response)"]
        P["Partition Tolerance<br/>(Works despite network failures)"]
    end
    
    subgraph Our["ApnaStack Choice"]
        CA["CP System ✅<br/>PostgreSQL + Redis<br/>Consistency + Partition Tolerance<br/>over pure Availability"]
    end
    
    C --> CA
    P --> CA
    
    style C fill:#22c55e,color:#fff
    style A fill:#ef4444,color:#fff
    style P fill:#22c55e,color:#fff
    style CA fill:#3b82f6,color:#fff
```

### 3.2 Consistency Spectrum

| Component | Consistency Level | Why |
|:--|:--|:--|
| **CRM data** (contacts, deals) | **Strong** (ACID) | Financial data (deal values) must be correct. A deal can't show different values to different users. |
| **Conversation messages** | **Strong** (per org) | Messages must appear in order. Agents can't see different conversation states. |
| **Campaign send status** | **Eventual** (seconds) | "Sent 487 of 500" can lag by a few seconds. Nobody expects real-time accuracy. |
| **Dashboard metrics** | **Eventual** (minutes) | Aggregated data can be cached and refreshed every few minutes. |
| **Lead scores** | **Eventual** (async) | Score recalculation happens via event + queue. Delay of 5-30 seconds is acceptable. |
| **Search results** | **Eventual** (seconds) | If using external search index, indexing has a small delay. |
| **WebSocket state** | **Best-effort** | Typing indicators, online presence — it's okay if occasionally inconsistent. |

### 3.3 PACELC Analysis

> PACELC extends CAP: During Partition → choose between A/C. Else (no partition) → choose between Latency/Consistency.

| Component | During Partition (PAC) | Else (ELC) | Justification |
|:--|:--|:--|:--|
| PostgreSQL | PC (Consistency) | EC (Consistency) | Business data must always be correct |
| Redis Cache | PA (Availability) | EL (Latency) | Stale cache is better than no response |
| BullMQ Jobs | PA (keep accepting) | EL (fast enqueue) | Don't reject jobs; process when possible |
| WebSocket | PA (best-effort delivery) | EL (low latency) | Missing a typing indicator is fine |

---

## 4. Build vs Buy Decisions

### 4.1 Decision Table

| Capability | Build ✅ | Buy | Decision | Reasoning |
|:--|:--|:--|:--|:--|
| CRM Engine | ✅ | Zoho/HubSpot | **Build** | Core differentiator — must own the data model and UX |
| Auth System | ✅ | Auth0/Clerk | **Build** | Multi-tenant RBAC is domain-specific; Auth0 adds ₹10K+/mo at scale |
| WhatsApp API | — | WhatsApp Cloud API ✅ | **Buy** | Official API; building our own would violate ToS |
| Email Sending | — | SMTP Relay ✅ | **Buy** | Email deliverability is a decade-long specialty |
| Payment Processing | — | Razorpay ✅ | **Buy** | PCI compliance alone costs more than the subscription |
| AI Models | — | OpenAI ✅ | **Buy** | Training our own LLM is absurd for a startup |
| Object Storage | ✅ (MinIO) | AWS S3 | **Build (self-hosted)** | MinIO is free, S3-compatible, swap later if needed |
| Search | ✅ (PostgreSQL FTS) | Algolia/Meilisearch | **Build (for now)** | PG full-text is "good enough" until 500K contacts |
| Monitoring | ✅ (Pino + Sentry) | Datadog | **Build** | Datadog costs ₹80K+/mo; Pino + Sentry is sufficient |
| CI/CD | — | GitHub Actions ✅ | **Buy** | Free tier covers solo dev; well-integrated with GitHub |
| Design System | ✅ (shadcn/ui + custom) | Ant Design | **Build (on top of primitives)** | shadcn gives unstyled primitives; we own the look and feel |
| Workflow Builder | ✅ | Temporal.io | **Build** | Core product feature — must be deeply integrated with our events |

### 4.2 Build vs Buy Decision Framework

```mermaid
flowchart TD
    Start[New Capability Needed] --> Core{Is it a core<br/>differentiator?}
    Core -->|Yes| Build[🔨 Build It]
    Core -->|No| Expertise{Do we have the<br/>domain expertise?}
    Expertise -->|No| Buy[💰 Buy It]
    Expertise -->|Yes| Cost{Is building cheaper<br/>than buying over 2 years?}
    Cost -->|Yes| Build
    Cost -->|No| Compliance{Are there compliance<br/>or security concerns?}
    Compliance -->|Yes| Buy
    Compliance -->|No| Build
    
    style Build fill:#22c55e,color:#fff
    style Buy fill:#3b82f6,color:#fff
```

---

## 5. Constraint-Driven Architecture

### 5.1 Our Constraints and Their Architectural Impact

| # | Constraint | Impact on Architecture | What It Forces |
|:--|:--|:--|:--|
| C1 | **Solo developer** | Monolith, not microservices | Can't split context between developers |
| C2 | **₹5K/month infra budget** | Self-hosted, no managed services | Docker Compose on VPS instead of AWS EKS |
| C3 | **Extraction-based development** | Must fit within existing Chatwoot/NocoDB patterns | Can't always pick the "ideal" abstraction |
| C4 | **WhatsApp API pricing** | Optimize message volume | Batching, template reuse, conversation window optimization |
| C5 | **AGPL license (Chatwoot)** | Must rewrite for SaaS distribution | Parallel clean-room implementation required |
| C6 | **No dedicated QA** | Developer-written tests only | Auto-testing pipeline (unit + integration + E2E) |
| C7 | **No designer** | Component library (shadcn/ui) instead of custom designs | Accept "good enough" aesthetics for MVP |
| C8 | **Time pressure (238 days)** | Ship features over perfection | Technical debt is intentional and tracked |

### 5.2 Constraint → Trade-off Map

```mermaid
graph LR
    subgraph Constraints["⛓️ Constraints"]
        SoloDev["Solo Dev"]
        Budget["Low Budget"]
        Extraction["Extraction Based"]
        Time["238 Days"]
    end
    
    subgraph Tradeoffs["⚖️ Trade-offs Made"]
        Monolith["Modular Monolith<br/>(instead of microservices)"]
        SelfHost["Self-Hosted<br/>(instead of managed cloud)"]
        PGFTS["PG Full-Text<br/>(instead of Elasticsearch)"]
        MinimalTest["Test Pyramid Focused<br/>(instead of full QA)"]
        ShadcnUI["shadcn/ui Defaults<br/>(instead of custom design)"]
        EventualAI["Basic AI<br/>(instead of custom models)"]
    end
    
    subgraph Debt["📋 Tech Debt Accepted"]
        D1["No distributed tracing"]
        D2["No canary deployments"]
        D3["Single DB (vertical scaling)"]
        D4["No dedicated search engine"]
        D5["Manual infra management"]
    end
    
    SoloDev --> Monolith
    SoloDev --> MinimalTest
    Budget --> SelfHost
    Budget --> PGFTS
    Budget --> EventualAI
    Extraction --> ShadcnUI
    Time --> MinimalTest
    Time --> ShadcnUI
    
    Monolith -.-> D1
    Monolith -.-> D2
    SelfHost -.-> D3
    SelfHost -.-> D5
    PGFTS -.-> D4
    
    style Constraints fill:#ef4444,color:#fff
    style Tradeoffs fill:#f59e0b,color:#fff
    style Debt fill:#6366f1,color:#fff
```

### 5.3 Technical Debt Registry

| Debt Item | Severity | Where | Cost to Fix | When to Fix |
|:--|:--|:--|:--|:--|
| No horizontal scaling | Medium | DB + API | 2 weeks (read replicas + API clustering) | When >1K concurrent users |
| No distributed tracing | Low | API Server | 1 week (OpenTelemetry) | When team grows >3 devs |
| No canary deployments | Low | CI/CD | 3 days (blue-green via Docker) | When having paying customers |
| PostgreSQL full-text search | Medium | Search | 1 week (Meilisearch) | When contacts >500K per org |
| Single Redis instance | Medium | Cache/Queue | 2 days (Redis Sentinel) | When Redis becomes SPOF in prod |
| No automated security scanning | Medium | CI/CD | 1 day (Snyk/Trivy) | Before first paying customer |
| Manual infrastructure management | Medium | DevOps | 2 weeks (Terraform) | When infra changes become frequent |
| No CDN | Low | Frontend | 2 days (CloudFront/Bunny) | When serving >1K concurrent frontend users |
| No rate limiting per API key | Medium | API | 3 days | Before public API launch |
| No database connection pooling | Low | DB | 1 day (PgBouncer) | When >200 DB connections |

---

## 6. What We'd Build Differently

### 6.1 With 10 Engineers + ₹2L/Month Budget

| Area | Current Approach | What We'd Do Instead | Why It's Better |
|:--|:--|:--|:--|
| **Architecture** | Modular Monolith | Event-Driven Microservices on Kubernetes | Independent deployments, team autonomy, horizontal scaling |
| **Database** | Single PostgreSQL | Database-per-service + Event Sourcing | No schema coupling, audit trail, temporal queries |
| **Search** | PostgreSQL full-text + GIN | Dedicated Meilisearch / Elasticsearch | Typo tolerance, faceted search, <50ms responses at scale |
| **Message Queue** | BullMQ (Redis) | Apache Kafka | Event replay, exactly-once processing, stream processing |
| **AI** | Direct OpenAI calls | AI Orchestration Layer (custom) | Multi-model routing (GPT-4o for complex, Claude for long-context, local model for PII), cost optimization, fallback chains |
| **Auth** | Custom JWT + NextAuth | Keycloak + SSO + MFA + Passwordless | Enterprise-grade auth, SAML/OIDC, compliance out of the box |
| **Mobile** | PWA | React Native + Offline-First SQLite | True native experience, push notifications, background sync |
| **Testing** | Vitest + Playwright | Full pyramid + Contract testing (Pact) + Chaos Engineering | Catch integration issues, verify inter-service contracts, test resilience |
| **Monitoring** | Pino + Sentry | OpenTelemetry + Jaeger + Prometheus + Grafana | Distributed traces, correlated logs, real-time dashboards, alerting |
| **CI/CD** | GitHub Actions → SSH deploy | ArgoCD + GitOps + Helm + Multi-stage (dev/stage/prod) | Canary deploys, rollback, infrastructure-as-code |
| **Frontend** | React 19 SPA (Vite) | Micro-frontends (Module Federation) | Team ownership per module, independent deploys |
| **Analytics** | In-app Recharts | ClickHouse + Metabase | Real-time OLAP, complex aggregations, custom dashboards |

### 6.2 Decision Reversibility Assessment

```mermaid
quadrant-chart
    title Architecture Decision Reversibility
    x-axis Easy to Change --> Hard to Change
    y-axis Low Impact --> High Impact
    quadrant-1 "Invest Time to Get Right"
    quadrant-2 "Get Right First Time"
    quadrant-3 "Just Decide & Move On"
    quadrant-4 "Get Right, Plan Migration"
    "Database (PostgreSQL)": [0.85, 0.90]
    "Architecture (Monolith)": [0.60, 0.85]
    "Queue (BullMQ)": [0.40, 0.50]
    "ORM (Prisma)": [0.55, 0.45]
    "Frontend (React + Vite)": [0.50, 0.60]
    "Auth (Custom JWT)": [0.65, 0.70]
    "AI Provider (OpenAI)": [0.25, 0.35]
    "File Storage (MinIO)": [0.20, 0.25]
    "Design (shadcn)": [0.30, 0.30]
    "Hosting (VPS)": [0.20, 0.40]
```

**Reading the chart:**
- **Top-right (Get Right First Time)**: Database choice is hard to change and high impact → we validated extensively
- **Top-left (Invest Time)**: Architecture style is impactful but somewhat changeable via Strangler Fig
- **Bottom-left (Just Decide)**: AI provider, file storage, design system — easy to swap, low blast radius
- **Bottom-right (Plan Migration)**: ORM choice is surprisingly hard to change once deeply embedded

---

## 7. Architecture Evolution Blueprint

### 7.1 Evolution Stages

```mermaid
timeline
    title ApnaStack Architecture Evolution
    
    section Stage 1 : Solo Dev (Current)
        Modular Monolith
        : Single PostgreSQL + Redis
        : Docker Compose on VPS
        : BullMQ for async
        : 0-1K users
    
    section Stage 2 : Small Team (3-5 devs)
        Extract Communication Service
        : Read replicas for DB
        : Redis Sentinel (HA)
        : Meilisearch for search
        : 1K-10K users
    
    section Stage 3 : Growth Team (5-10 devs)
        Event-Driven Architecture
        : Kafka replaces BullMQ
        : Database per service
        : Kubernetes deployment
        : 10K-100K users
    
    section Stage 4 : Scale Team (10+ devs)
        Full Microservices
        : Multi-region deployment
        : CQRS + Event Sourcing
        : AI Orchestration Layer
        : 100K+ users
```

### 7.2 Detailed Migration Triggers

| Trigger | Current State | Target State | Complexity | Timeline |
|:--|:--|:--|:--:|:--|
| Concurrent users > 1K | Single API server | Clustered API (PM2/Docker Swarm) + PgBouncer | 🟡 Medium | 1 week |
| Contacts per org > 500K | PostgreSQL full-text | Meilisearch (search index) | 🟡 Medium | 1 week |
| Team > 3 developers | Monolith | Extract Communication into separate service | 🔴 High | 3 weeks |
| Messages/day > 100K | BullMQ (Redis) | Apache Kafka for event streaming | 🔴 High | 4 weeks |
| Revenue > ₹10L MRR | VPS (Docker Compose) | Kubernetes (EKS/GKE) | 🔴 High | 4 weeks |
| Enterprise customers | Custom JWT | Keycloak + SAML SSO + MFA | 🟡 Medium | 2 weeks |
| Mobile users > 30% | PWA | React Native app | 🔴 High | 8 weeks |
| AI cost > ₹50K/month | Direct OpenAI | Multi-model routing + local LLM for PII | 🟡 Medium | 2 weeks |

### 7.3 Strangler Fig Pattern (Communication Service Extraction)

```mermaid
graph TB
    subgraph Phase1["Phase 1: Current (Monolith)"]
        Client1[Client] --> API1[API Server]
        API1 --> CommInProcess[Communication Module<br/>(in-process)]
        CommInProcess --> DB1[(PostgreSQL)]
    end
    
    subgraph Phase2["Phase 2: Facade (Both paths)"]
        Client2[Client] --> API2[API Server]
        API2 --> Facade{Communication<br/>Facade}
        Facade -->|"new endpoints"| CommService[Communication<br/>Service (new)]
        Facade -->|"old endpoints"| CommOld[Communication<br/>Module (old)]
        CommService --> DB2[(Comms DB)]
        CommOld --> DB2Old[(Shared DB)]
    end
    
    subgraph Phase3["Phase 3: Extracted (New Service)"]
        Client3[Client] --> Gateway[API Gateway]
        Gateway -->|"/api/v1/*"| API3[API Server<br/>(CRM + Marketing)]
        Gateway -->|"/api/v1/conversations/*"| CommSvc[Communication<br/>Service]
        API3 --> DB3[(CRM DB)]
        CommSvc --> DB3C[(Comms DB)]
        API3 <-->|"Kafka Events"| CommSvc
    end
    
    Phase1 -->|"Week 1-2"| Phase2
    Phase2 -->|"Week 3-4"| Phase3
    
    style Phase1 fill:#ef4444,color:#fff
    style Phase2 fill:#f59e0b,color:#fff
    style Phase3 fill:#22c55e,color:#fff
```

### 7.4 Search Infrastructure Upgrade Plan (Post-Beta)

> **Current**: PostgreSQL full-text search (`tsvector` + GIN indexes)  
> **Target**: Dedicated search engine (Meilisearch or Elasticsearch)  
> **Trigger**: Contacts per org > 500K OR search latency P95 > 300ms OR need for typo-tolerance / faceted search  
> **Effort**: ~1 week (Sprint 17 or post-beta backlog)

#### Why Upgrade?

| Capability | PostgreSQL FTS | Meilisearch / Elasticsearch |
|:--|:--:|:--:|
| Basic keyword search | ✅ | ✅ |
| Typo tolerance | ❌ | ✅ |
| Faceted filtering | ❌ | ✅ |
| Relevance tuning | Limited | ✅ (custom ranking rules) |
| Search-as-you-type (< 50ms) | 🟡 (depends on dataset) | ✅ (designed for it) |
| Cross-entity search | Complex (JOINs) | ✅ (denormalized index) |
| Highlighted results | Manual | ✅ (built-in) |
| Scale (records per org) | Good to ~500K | Millions+ |
| Operational overhead | Zero (same DB) | Separate service to manage |

#### Recommended Choice: Meilisearch

| Factor | Meilisearch ✅ | Elasticsearch |
|:--|:--|:--|
| **Memory footprint** | ~128MB for 1M docs | ~1GB+ for 1M docs |
| **Setup complexity** | Single binary, zero config | JVM, cluster setup, tuning |
| **API simplicity** | RESTful, JavaScript SDK | Query DSL learning curve |
| **Typo tolerance** | Built-in, zero config | Requires fuzzy query setup |
| **License** | MIT | SSPL (controversial) |
| **Cost** | Free self-hosted, or Meilisearch Cloud | Free self-hosted, or Elastic Cloud ($$$) |
| **Best for** | SMB CRM search (< 10M docs) | Enterprise log analytics, complex aggregations |

#### Phased Migration Plan

```mermaid
graph LR
    subgraph Phase1["Phase 1: Current (MVP)"]
        PG["PostgreSQL FTS<br/>tsvector + GIN<br/>~500K contacts OK"]
    end
    
    subgraph Phase2["Phase 2: Dual-Write (Migration)"]
        PG2["PostgreSQL<br/>(source of truth)"]
        Sync["Sync Worker<br/>(BullMQ job)"]
        MS["Meilisearch<br/>(search index)"]
        PG2 -->|"DB events"| Sync -->|"index"| MS
    end
    
    subgraph Phase3["Phase 3: Search via Meilisearch"]
        API["API Server"]
        MS2["Meilisearch<br/>(all search queries)"]
        PG3["PostgreSQL<br/>(CRUD only)"]
        API -->|"search"| MS2
        API -->|"CRUD"| PG3
        PG3 -->|"sync on write"| MS2
    end
    
    Phase1 -->|"Trigger: >500K contacts<br/>or P95 > 300ms"| Phase2
    Phase2 -->|"Verify parity"| Phase3
    
    style Phase1 fill:#f59e0b,color:#fff
    style Phase2 fill:#3b82f6,color:#fff
    style Phase3 fill:#22c55e,color:#fff
```

#### Implementation Steps (Sprint 17 or Post-Beta)

| Step | Task | Duration | Details |
|:--|:--|:--:|:--|
| 1 | Add Meilisearch to Docker Compose | 2 hrs | `getmeili/meilisearch:v1.x` container, port 7700 |
| 2 | Create `SearchIndexService` | 4 hrs | NestJS service wrapping Meilisearch JS SDK |
| 3 | Define search indexes | 2 hrs | `contacts`, `deals`, `conversations`, `messages` with filterable/sortable attributes |
| 4 | Build sync worker | 4 hrs | BullMQ job: on entity.created/updated → upsert into Meilisearch |
| 5 | Initial data migration | 2 hrs | One-time script: bulk-index existing PostgreSQL data |
| 6 | Swap search endpoints | 4 hrs | Replace `WHERE ... ILIKE` queries with Meilisearch search |
| 7 | Add cross-entity search | 4 hrs | `GET /search?q=` → federated search across contacts, deals, conversations |
| 8 | Frontend search component | 4 hrs | Debounced search-as-you-type with highlighted results |
| 9 | Remove PG FTS fallback | 2 hrs | After 1 week of dual-running, remove PostgreSQL FTS queries |
| | **Total** | **~28 hrs** | ~3.5 dev days |

#### Entities to Index

| Index | Source Table | Searchable Fields | Filterable | Sortable |
|:--|:--|:--|:--|:--|
| `contacts` | contacts | firstName, lastName, email, phone, company.name, tags | orgId, tags, leadScore, source | createdAt, leadScore |
| `deals` | deals | title, contact.name, company.name | orgId, stageId, pipelineId, status | value, createdAt |
| `conversations` | conversations | contact.name, lastMessagePreview | orgId, channel, status, assignedToId | updatedAt |
| `messages` | messages | textBody | orgId, conversationId, direction | createdAt |

#### Docker Compose Addition

```yaml
# Add to docker-compose.yml (dev) and docker-compose.prod.yml
meilisearch:
  image: getmeili/meilisearch:v1.11
  environment:
    MEILI_MASTER_KEY: ${MEILI_MASTER_KEY:-devMasterKey123}
    MEILI_ENV: ${NODE_ENV:-development}
  ports:
    - "7700:7700"
  volumes:
    - meilidata:/meili_data
  deploy:
    resources:
      limits: { cpus: '0.5', memory: 512M }
```

#### Cost Impact

| Hosting | Memory | Cost/Month |
|:--|:--|:--|
| Self-hosted (Docker) | 256MB–512MB | ₹0 (included in VPS) |
| Meilisearch Cloud (Starter) | 512MB | ~$30/mo (~₹2,500) |
| Elasticsearch Cloud | 2GB minimum | ~$95/mo (~₹8,000) |

> [!NOTE]
> **Self-hosted Meilisearch adds zero cost** — it runs alongside PostgreSQL and Redis in the existing Docker Compose stack. Only upgrade to Meilisearch Cloud if operational burden of self-hosting becomes an issue.

---

## 8. Interview Talking Points

### 8.1 System Design Questions → Where to Point

| Interview Question | Point To | Key Talking Point |
|:--|:--|:--|
| "Design a CRM system" | §2.1 Architecture Style, §5 Constraints | "I chose modular monolith because X, Y, Z. Here's my weighted scoring." |
| "How do you handle multi-tenancy?" | §3 CAP, Architecture Doc §4 RLS | "RLS at the DB level, middleware sets org context, every query is filtered." |
| "How would you scale this to 1M users?" | §7 Evolution Blueprint | "Stage 1-4 evolution: extract services, add Kafka, database-per-service." |
| "Why PostgreSQL over MongoDB?" | §2.2 Database Matrix | "JSONB gives me document flexibility + relational joins + RLS + pgvector." |
| "What would you do differently?" | §6 Full Table | "Honest retrospective: 12 changes with 10 engineers. Here's why current approach was right for constraints." |
| "Explain a trade-off you made" | §5.2 Constraint Map | "Solo dev → monolith. Here's the Mermaid diagram showing how each constraint drove a trade-off." |
| "How do you handle failures?" | §2.5 Queue, Architecture Doc §7.3 | "BullMQ with exponential backoff retry (3x), dead letter queue, admin alerts." |
| "Build vs buy?" | §4 Decision Table | "12 decisions. I build core differentiators, buy commodities. Here's my framework." |
| "CAP theorem in your system?" | §3 Full Section | "CP for transactional data, PA for caches. Here's the PACELC analysis." |
| "How do you handle technical debt?" | §5.3 Debt Registry | "I track it explicitly — 10 items with severity, fix cost, and trigger conditions." |

### 8.2 Behavioral Questions → Architecture Stories

| Question | Story From This Doc |
|:--|:--|
| "Tell me about a difficult technical decision" | ADR-001: Monolith vs Microservices — used weighted scoring, chose against the "trendy" option |
| "When did you simplify something complex?" | BullMQ over Kafka — recognized overkill, chose simpler tool that met actual needs |
| "How do you handle uncertainty?" | Reversibility quadrant — categorized decisions by reversibility, invested analysis proportionally |
| "When did you make a mistake?" | PostgreSQL full-text search — adequate for MVP but will need Meilisearch at 500K contacts. Knew it going in. |
| "How do you prioritize work?" | Constraint-driven development — C1-C8 constraints drove every architecture choice. Budget forced self-hosting. |

### 8.3 Quick Sound Bites (30-Second Answers)

> **"Why modular monolith?"**  
> "I structure code as if it's microservices — strict module boundaries, domain events, no cross-imports — but deploy as a single unit. This gives me the decomposition benefits without the operational cost of distributed systems. When the team grows, I extract services using the Strangler Fig pattern."

> **"Why PostgreSQL?"**  
> "It's three databases in one: relational for CRM data, JSONB for flexible custom fields like MongoDB, and pgvector for AI embeddings. Plus Row-Level Security gives me multi-tenancy at the database level, not just the application level."

> **"What's your biggest technical debt?"**  
> "No horizontal scaling. Currently single-instance PostgreSQL and API. I've pre-planned the migration: read replicas at 1K users, PgBouncer for connection pooling, and eventual service extraction at 10K users. The debt is intentional and tracked."

> **"How do your modules communicate?"**  
> "Events for writes, queries for reads. When CRM needs to react to a new WhatsApp message, Communication publishes a `message.received` event. CRM subscribes and updates the contact timeline. No module ever directly writes to another module's data."

---

## 📎 Appendix

### A. Full Comparison: Current vs Ideal vs Competitor

| Dimension | ApnaStack (Current) | ApnaStack (Ideal) | Zoho CRM | HubSpot |
|:--|:--|:--|:--|:--|
| Architecture | Modular Monolith | Event-Driven Microservices | Monolith (massive) | Microservices |
| Database | PostgreSQL | DB-per-service | Oracle/MySQL | MySQL + HBase |
| Search | PG Full-Text | Elasticsearch | Solr | Elasticsearch |
| Queue | BullMQ | Kafka | ActiveMQ | Kafka |
| AI | OpenAI API | Custom models + routing | Zia (proprietary) | ChatSpot (GPT) |
| Mobile | PWA | React Native | Native (Java/Swift) | Native |
| Auth | Custom JWT | Keycloak | Custom | Custom |
| Team Size | 1 | 10 | 1,000+ | 7,000+ |
| Monthly Cost | ₹5K | ₹2L | ₹50L+ | ₹5Cr+ |

### B. Cross-Reference

| This Document | Referenced By |
|:--|:--|
| Trade-off Matrix → | System Architecture (ADRs), Interview prep |
| CAP Analysis → | Database Design (consistency model) |
| Build vs Buy → | Cost Estimation (doc 11) |
| Tech Debt Registry → | Sprint planning, Implementation sprints |
| Evolution Blueprint → | Infrastructure Design (doc 07) |

---

> **Document Status**: Draft v1.0  
> **Interview Prep**: This is your **#1 document** for system design interviews. Memorize the weighted scores, the Strangler Fig migration, and the constraint-driven trade-off map.  
> **Feeds Into**: All technical documents, Cost Estimation, Infrastructure Design
