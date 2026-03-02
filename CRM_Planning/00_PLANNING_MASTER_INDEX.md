# 📋 ApnaStack — Planning Documentation Index

> **Version**: 2.3 | **Created**: 2026-02-14 | **Status**: ✅ ALL 20 DOCUMENTS COMPLETE  
> **Total Output**: ~18,000+ lines across 20 documents | 115+ Mermaid diagrams | 134 API endpoints | 69 NFRs  
> **Purpose**: Complete pre-implementation planning documentation following industry-standard practices used by top tech companies (Google, Amazon, Microsoft, Meta) and consulting firms (McKinsey, BCG, Accenture, ThoughtWorks). Designed as both a **project blueprint** and **interview preparation reference** demonstrating end-to-end product development expertise.

---

## 🎯 Why This Planning Phase Exists

Most startups jump straight to coding. Enterprise teams and serious projects invest in upfront planning because:

1. **Reduces rework** — catching design mistakes before writing code is 10x cheaper
2. **Enables parallel work** — multiple devs can build simultaneously with clear contracts
3. **Interview-ready** — demonstrates system design, trade-off analysis, and architectural thinking
4. **Stakeholder alignment** — everyone (founders, devs, designers) sees the same vision

### Industry Framework Alignment

| Framework / Company | Their Approach | Our Mapping |
|:--|:--|:--|
| **Amazon** (Working Backwards) | Press Release → FAQ → PRD → Tech Spec | Doc 01 (PR section) → 02 → 03 |
| **Google** (Design Docs) | One-pager → Design Doc → Launch Review | Doc 03 + 12 → Implementation Sprints |
| **Microsoft** (SDL) | Spec → Design → Threat Model → Test → Ship | Doc 02 → 03 → 08 (STRIDE) → 10 |
| **ThoughtWorks** (C4 + ADR) | C4 Diagrams + Architecture Decision Records | Doc 03 |
| **AWS** (Well-Architected) | Operational Excellence, Security, Reliability, Performance, Cost | Docs 07, 08, 15, 11 |
| **McKinsey / Accenture** | Business Case → Solution Architecture → Roadmap → Governance | Docs 01 → 03 → Implementation → 17 |
| **PMI / PMBOK** | RAID Log + WBS + Risk Register | Doc 17 |
| **DDD (Evans)** | Bounded Contexts + Ubiquitous Language + Domain Events | Doc 16 |

### How Docs Flow Into Each Other

```
Planning/  (WHY + WHAT + HOW — this folder)
    ↓ feeds into
Implementation/  (WHEN + STEP-BY-STEP — 17 sprints, already complete)
    ↓ feeds into
Source Code  (actual code — built sprint by sprint)
```

```mermaid
graph TD
    BRD[01 BRD] --> PRD[02 PRD]
    PRD --> NFR[15 NFR & SLAs]
    PRD --> DM[16 Domain Model]
    BRD --> RAID[17 RAID Log]
    
    PRD --> SA[03 System Architecture]
    DM --> SA
    SA --> TFD[13 Technical Flow Diagrams]
    SA --> DFD[14 Data Flow Diagrams]
    
    SA --> DB[04 Database Design]
    SA --> API[05 API Design]
    SA --> FE[06 Frontend Architecture]
    
    SA --> INFRA[07 Infrastructure]
    SA --> SEC[08 Security + STRIDE]
    SA --> INT[09 Integration]
    
    API --> TEST[10 Testing Strategy]
    INFRA --> COST[11 Cost Estimation]
    SA --> TRADE[12 Trade-offs]
    
    style BRD fill:#ff6b6b,color:#fff
    style PRD fill:#ff6b6b,color:#fff
    style SA fill:#ffa94d,color:#fff
    style TRADE fill:#51cf66,color:#fff
```

---

## 🗂️ Planning Folder Structure

```
📁 Planning/
│
├── 00_PLANNING_MASTER_INDEX.md              ← THIS FILE
│
├── ── BUSINESS LAYER ──────────────────────
├── 01_BRD_Business_Requirements.md          ← Business case, market, goals, press release
├── 02_PRD_Product_Requirements.md           ← Features, user stories, acceptance criteria
│
├── ── ARCHITECTURE LAYER ──────────────────
├── 03_System_Architecture.md                ← C4 diagrams, patterns, ADRs, current vs ideal
├── 04_Database_Design.md                    ← ER diagrams, schema, normalization, indexes
├── 05_API_Design.md                         ← REST API catalog, contracts, versioning
├── 06_Frontend_Architecture.md              ← Component tree, state management, routing
│
├── ── INFRASTRUCTURE LAYER ────────────────
├── 07_Infrastructure_Design.md              ← Cloud, Docker, CI/CD, scaling, monitoring
├── 08_Security_Architecture.md              ← Auth flows, RBAC, STRIDE threat model, compliance
│
├── ── INTEGRATION LAYER ───────────────────
├── 09_Integration_Architecture.md           ← WhatsApp, Meta, AI, payment, webhooks
├── 10_Testing_Strategy.md                   ← Test pyramid, automation, coverage targets
│
├── ── ANALYSIS LAYER ──────────────────────
├── 11_Cost_Estimation.md                    ← Cloud costs, team sizing, burn rate, timeline
├── 12_Architecture_Trade_offs.md            ← Current vs ideal, what we'd do with resources
│
├── ── VISUAL & FLOW LAYER (NEW) ───────────   🆕 Industry Enhancement
├── 13_Technical_Flow_Diagrams.md            ← Sequence diagrams, activity diagrams, state machines
├── 14_Data_Flow_Diagrams.md                 ← DFD Level 0/1/2, data lineage, pipeline diagrams
│
├── ── ENGINEERING EXCELLENCE LAYER (NEW) ──   🆕 Industry Enhancement
├── 15_NFR_SLA_Targets.md                    ← Non-functional requirements, SLAs, performance budgets
├── 16_Domain_Model_Glossary.md              ← DDD bounded contexts, ubiquitous language, domain events
├── 17_RAID_Log.md                           ← Risks, Assumptions, Issues, Dependencies tracker
│
├── ── FUTURE VISION LAYER (NEW) ──────────   🆕 AI Agent Roadmap
├── 18_AI_Agent_Architecture.md              ← AI agents, LLM orchestration, tools, memory, guardrails
│
├── ── INTERVIEW PREP LAYER ────────────   🆕 Interview Ready
├── 19_Interview_Prep_Guide.md               ← Elevator pitches, Q&As, key numbers, talking points
│
├── ── GROWTH & DISCOVERY LAYER ────────   🆕 Search Optimization
├── 20_SEO_AEO_GEO_Strategy.md               ← SEO, Answer Engine, Generative Engine optimization
│
├── ── UI/UX LAYER ────────────────────   🆕 Design System
├── 23_UI_UX_Figma_Prompts.md                ← Figma AI prompts, screen inventory, design tokens
│
├── ── AUTOMATIONS & AI FLOWS LAYER ───   🆕 Automations Module
├── 24_Automations_Architecture.md           ← Automations platform: triggers, workflows, templates, AI, RBAC
├── 25_NL_Flow_Builder_Architecture.md       ← Natural Language → visual flow AI parser, confidence scoring
│
├── ── CAMPAIGN ORCHESTRATION LAYER ──   🆕 Campaign Automation
└── 26_Campaign_Orchestration_Feasibility.md ← Feasibility study: n8n-style visual campaign automation, market research, templates, pricing
│
├── ── EXECUTION STRATEGY LAYER ────────   🆕 SAFe & Parallel Sprints
└── 27_Parallel_Execution_Strategy.md       ← SAFe PI planning, sprint dependency graph, RTM, ROAM board, swimlane diagrams
│
├── ── FRONTEND AUDIT LAYER ─────────   🆕 Build vs Plan Delta
└── 28_Frontend_Feature_Delta_Report.md     ← Frontend build audit: 194 components vs doc 06, new features, missing infra, sprint savings
│
├── ── API CONTRACT LAYER ──────────   🆕 Frontend ↔ Backend Mapping
└── 29_API_Contract_Mapping.md              ← Maps 174 components to 120+ API endpoints, identifies 24 new endpoints needed
│
├── ── COMPONENT CATALOG LAYER ────   🆕 Full Inventory
└── 30_Component_Inventory.md               ← Catalog of all 174 .tsx files: exports, interfaces, sizes, feature groupings
│
├── ── REFACTORING LAYER ────────────   🆕 Tech Debt Management
└── 31_Refactoring_Plan.md                  ← Roadmap for splitting 30 oversized components (>300 lines) by sprint
│
├── ── SESSION LOG LAYER ────────────   🆕 Context Persistence
└── 32_Task_Pipeline_Log.md                 ← Session summary & future roadmap (Vite migration, API mapping, Refactoring)
```

**Total: 31 files (1 index + 30 documents) — ✅ ALL COMPLETE**

---

## 📄 Document Descriptions

---

### 🔴 Business Layer

#### 01 — BRD (Business Requirements Document)
> *"What problem are we solving and for whom?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| Executive Summary | One-page elevator pitch | McKinsey |
| **🆕 Press Release (Working Backwards)** | **Fake product launch announcement — forces clarity on value proposition** | **Amazon** |
| **🆕 FAQ Document** | **Questions stakeholders/customers would ask + answers** | **Amazon** |
| Market Analysis | TAM/SAM/SOM for Indian SMB SaaS ($4.2B TAM) | BCG / McKinsey |
| Competitor Matrix | Feature-by-feature vs Salesforce, Zoho, HubSpot, AiSensy, Gallabox | Competitive Intel |
| Business Model Canvas | 9-block canvas (value prop, channels, revenue streams, etc.) | Strategyzer |
| Success Metrics | KPIs: MRR, CAC, LTV, NPS, churn, DAU/MAU | Product-Led Growth |
| Stakeholder Map | Power/Interest grid for all stakeholders | PMI / PMBOK |
| Constraints & Assumptions | Budget, single developer, timeline, license compliance | Standard |

**Interview Value**: Product thinking, market analysis, business acumen, stakeholder management

---

#### 02 — PRD (Product Requirements Document)
> *"What exactly are we building?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| Product Vision & Strategy | North star metric, product principles | Spotify / Intercom |
| User Personas | 5 detailed personas with goals, pain points, tech comfort | IDEO / Design Thinking |
| User Journey Maps | End-to-end flows per persona (onboarding → daily use → success) | UX Research |
| Feature Matrix | MoSCoW across 6 modules (Must/Should/Could/Won't) | Agile / DSDM |
| Epics & User Stories | Epic → Story → Task with acceptance criteria | Agile / SAFe |
| Information Architecture | Sitemap, navigation hierarchy, role-based visibility | IA / UX |
| **🆕 Non-Functional Requirements** | **Performance, scalability, availability, security targets (cross-ref doc 15)** | **IEEE 830 / ISO 25010** |
| Release Plan | MVP → Beta 1 → Beta 2 → GA mapped to sprints | Product Management |

**Interview Value**: Product management, user-centric design, prioritization frameworks, requirements engineering

---

### 🟠 Architecture Layer

#### 03 — System Architecture (THE Core Document)
> *"How does the system fit together?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| **C4 Diagrams** (4 levels) | Context → Container → Component → Code | **Simon Brown / ThoughtWorks** |
| Architecture Style | Modular Monolith (current) vs Event-Driven Microservices (ideal) | Martin Fowler |
| **🆕 Architecture Decision Records (ADRs)** | **Numbered records: Context → Decision → Consequences** | **GitHub / Spotify / Netflix** |
| Request Lifecycle | Browser → CDN → Nginx → API Gateway → Service → DB → Cache → Response | Standard |
| Real-Time Architecture | WebSocket hub, event fan-out, presence management | Engineering |
| Async Architecture | BullMQ queues, dead letter queues, retry strategies | AWS / Azure patterns |
| Module Dependency Map | Which modules depend on which — acyclic dependency graph | Clean Architecture |
| Current vs Ideal | Side-by-side: what we build now vs what we'd build with 10 engineers | System Design |

**Interview Value**: **#1 most important for system design interviews** — C4, ADRs, distributed systems

---

#### 04 — Database Design
> *"How is data organized and optimized?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| **ER Diagram** | Full entity-relationship diagram (Mermaid — 48+ entities) | Standard |
| Logical Data Model | Tables, columns, types, constraints, defaults | Data Engineering |
| Normalization Decisions | 3NF tables vs strategic denormalization for read performance | Database Design |
| Multi-Tenancy Design | RLS strategy, org_id enforcement, isolation proof | SaaS Architecture |
| Indexing Strategy | Composite, GIN (JSONB), partial, covering indexes + EXPLAIN ANALYZE | DBA practices |
| **Query Optimization** | N+1 prevention, cursor pagination, materialized views | Performance Engineering |
| Migration Strategy | Prisma migrate, zero-downtime migrations, rollback procedures | DevOps |
| Data Modeling Patterns | Soft delete, audit trail, polymorphic relations, EAV vs JSONB | Advanced Patterns |

**Interview Value**: Database design interviews — normalization, indexing, query tuning, CAP considerations

---

#### 05 — API Design
> *"What contracts does the backend expose?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| API Design Principles | RESTful, resource-oriented, consistent naming | Stripe / Twilio |
| **Endpoint Catalog** | Full catalog of ~255 endpoints across all modules | API Documentation |
| Request/Response Contracts | Sample payloads with Zod schemas, typed DTOs | Contract-First |
| Auth Flows | JWT login, API key auth, OAuth2 — **sequence diagrams** | Standard |
| Pagination & Filtering | Cursor vs offset, sparse fieldsets, JSONAPI-style includes | Stripe / GitHub API |
| Error Handling | Standard error envelope, HTTP status mapping, machine-readable codes | Google Cloud API |
| Rate Limiting Strategy | Per-user, per-org, per-API-key, sliding window | Stripe / Cloudflare |
| API Versioning | URL-based (v1), sunset policy, backward compatibility contract | Stripe |
| WebSocket Event Catalog | Real-time events: new message, typing, assignment, notification | Socket.io patterns |

**Interview Value**: API design best practices, REST maturity model, contract-first design

---

#### 06 — Frontend Architecture
> *"How is the UI organized and performant?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| Component Hierarchy | Atomic design: atoms → molecules → organisms → templates → pages | Brad Frost |
| State Management | Server state (TanStack Query) vs client state (Zustand) — decision matrix | React patterns |
| Routing & Navigation | React Router v7, protected routes, role-based nav tree | Remix |
| Design System Architecture | Shadcn/ui base, design tokens (color, spacing, type), theme provider | Design Systems |
| Performance Budget | FCP < 1.5s, TTI < 3s, CLS < 0.1, bundle size targets per route | Google Web Vitals |
| Accessibility (a11y) | WCAG 2.1 AA, keyboard navigation, ARIA landmarks, screen reader | W3C / Microsoft |
| Responsive & PWA | Mobile-first breakpoints, service worker, offline strategy | Google / Workbox |
| Real-Time UI | WebSocket hooks, optimistic updates, conflict resolution, retry | Engineering |

**Interview Value**: Frontend system design, performance optimization, component architecture

---

#### 24 — Automations Architecture 🆕
> *"How does the automation platform extend basic workflows into a full-featured automation suite?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| Module Overview | Sidebar restructure, Automations as Flows sub-module | Product Architecture |
| Data Model | AutomationTemplate, WorkflowCategory, extended Workflow model, WorkflowVersion | Data Modeling |
| API Design | ~25 endpoints (CRUD, templates, analytics, bulk ops, test run) | API Design |
| Template Engine | 15+ built-in templates, configuration wizard, deploy flow | HubSpot / Zapier |
| Visual Builder | 8+ node types (Trigger, Condition, Action, Delay, Split, Loop, Webhook, Subflow) | Visual Programming |
| AI Features | Suggestions, NL builder, auto-fix, predictive analytics, health score | AI/ML Integration |
| Analytics & Monitoring | Execution logs, error analysis, success rate charts, export | Observability |
| RBAC & Settings | Role-based permissions, audit log, global settings, notification prefs | Enterprise Security |

**Interview Value**: Platform architecture, extensible design, AI integration, RBAC, SaaS feature depth

---

#### 25 — NL Flow Builder Architecture 🆕
> *"How do we convert natural language descriptions into visual workflow flows?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| API Contract | `POST /api/v1/flows/parse-natural-language` with flowType (chatbot/workflow) | API Design |
| NL Parsing Logic | Intent classification, entity extraction, flow structure generation | NLP / LLM |
| Confidence Scoring | Node-level + overall confidence, low-confidence warnings, review prompts | AI/ML Reliability |
| Database Schema | `nl_parse_history`, `nl_feedback` tables for learning loop | Data Engineering |
| Security | Input sanitization, prompt injection defense, rate limiting, PII filtering | AI Security |
| Multi-language | Hindi/English/Hinglish support for Indian SMB users | i18n / Localization |
| Integration | Visual builder handoff, edit-after-generate, prompt history | UX Integration |

**Interview Value**: AI/NLP system design, prompt engineering, confidence calibration, security for LLM applications

---

### 🟢 Infrastructure Layer

#### 07 — Infrastructure Design
> *"How do we deploy, scale, and monitor?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| Deployment Architecture | Growth path: single server → auto-scale → Kubernetes | Cloud Native |
| Container Strategy | Multi-stage Docker builds, image security scanning | DevOps |
| **CI/CD Pipeline Diagram** | lint → test → build → push → deploy (with visual flowchart) | GitHub / GitLab |
| Scaling Strategy | Vertical → horizontal API → read replicas → queue workers → sharding | Engineering |
| Monitoring Stack | OpenTelemetry → Prometheus → Grafana → Sentry → PagerDuty | SRE / Google |
| Disaster Recovery | Backup cadence, RTO < 4h / RPO < 1h, failover plan | AWS Well-Architected |
| CDN & Edge | Static asset serving, API response caching, edge functions | Cloudflare / Vercel |

**Interview Value**: DevOps knowledge, scaling patterns, SRE practices, capacity planning

---

#### 08 — Security Architecture
> *"How do we protect data and prevent breaches?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| Auth Architecture | JWT + refresh tokens, OAuth2, API keys — full flow diagrams | Standard |
| RBAC Model | Role hierarchy, permission matrix, resource-level access control | Enterprise patterns |
| **🆕 STRIDE Threat Model** | **Spoofing, Tampering, Repudiation, Info Disclosure, DoS, Elevation** | **Microsoft SDL** |
| Encryption | At rest (AES-256-GCM for PII), in transit (TLS 1.3), key rotation | NIST / OWASP |
| Tenant Isolation | RLS, middleware guards, storage isolation, key namespacing | SaaS Security |
| OWASP Top 10 Mapping | How we address each of the OWASP Top 10 vulnerabilities | OWASP Foundation |
| Compliance | GDPR (consent/export/delete), Indian IT Act 2000, data localization | Legal / Compliance |
| Incident Response Plan | Detect → triage → contain → recover → postmortem | NIST / SANS |

**Interview Value**: Security engineering, threat modeling, compliance awareness

---

### 🔵 Integration Layer

#### 09 — Integration Architecture
> *"How do we connect to external systems?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| WhatsApp Cloud API | Template lifecycle, webhook processing, media handling, rate limits | Meta Docs |
| Meta Graph API | Instagram DMs/comments, Facebook Messenger, token management | Meta Docs |
| OpenAI Integration | Provider abstraction, token budgeting, fallback chain, cost caps | AI Engineering |
| Payment (Razorpay) | Subscription flow, webhook handling, refunds, invoice generation | Payments |
| Email (SMTP/IMAP) | Send/receive, thread matching, attachment handling, bounce tracking | Standard |
| Webhook Architecture | Outbound: HMAC signing, retries, circuit breaker; Inbound: verification | Enterprise Integration |
| **Event-Driven Patterns** | Event catalog, saga pattern, outbox pattern, idempotency | Martin Fowler / Kafka |
| Integration Marketplace | OAuth2 app framework, native connectors | Platform Engineering |

**Interview Value**: Integration design, event-driven architecture, third-party API management

---

#### 10 — Testing Strategy
> *"How do we ensure quality?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| Test Pyramid | Unit (70%) → Integration (20%) → E2E (10%) with examples | Martin Fowler / Google |
| Unit Testing | Vitest, mocking strategies, coverage targets (≥80%) | Google Testing Blog |
| Integration Testing | DB + Redis + queue tests with testcontainers | DevOps |
| E2E Testing | Playwright, critical path tests, visual regression (Chromatic) | Testing frameworks |
| Load Testing | k6: capacity targets, stress tests, soak tests + performance baselines | SRE |
| Multi-Tenant Testing | Isolation verification, cross-org leakage detection | SaaS QA |
| **Security Testing** | OWASP ZAP, npm audit, Snyk, penetration test plan | DevSecOps |
| Chaos Engineering | What happens when DB is slow? Redis is down? Queue is full? | Netflix / Gremlin |

**Interview Value**: QA strategy, testing architecture, reliability engineering, chaos engineering

---

### 🟣 Analysis Layer

#### 11 — Cost Estimation
> *"How much does it cost to build and run?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| Team Sizing | Solo dev (238d) vs 3-dev (120d) vs 5-dev (80d) — Gantt comparison | Project Management |
| Cloud Cost Model | Monthly hosting: 100 / 1K / 10K / 100K users (AWS/GCP/Azure) | FinOps |
| Third-Party API Costs | WhatsApp (per conversation), OpenAI (per token), Razorpay (2% TDR) | Vendor pricing |
| Revenue Model | Free / ₹999 / ₹1,999 / ₹3,499 tiers with unit economics | SaaS Metrics |
| Break-Even Analysis | Revenue vs costs intersection, payback period | Finance |
| **Total Cost of Ownership (TCO)** | 3-year TCO: build + run + maintain + compliance | Enterprise Sales |

**Interview Value**: Business thinking, unit economics, cloud cost optimization, FinOps

---

#### 12 — Architecture Trade-offs (Interview Gold 🏆)
> *"Why this architecture and not something else?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| Current Architecture Deep-Dive | Modular monolith — WHY it's optimal for solo dev | Pragmatic Engineering |
| Ideal Architecture Design | Event-driven microservices — WHAT we'd build with 10 engineers | System Design |
| Extraction vs Greenfield | WHY repo-based extraction (speed) vs building from scratch (quality) | Build/Buy/Extract |
| **Database Decision Matrix** | PostgreSQL vs MongoDB vs DynamoDB vs CockroachDB — scored rubric | Architecture |
| **Framework Decision Matrix** | NestJS vs Express vs Fastify vs Go vs Python — multi-axis comparison | Architecture |
| **Frontend Decision Matrix** | React 19 + Vite vs Next.js vs Remix vs SvelteKit — SPA performance, ecosystem, DX | Architecture |
| CAP Theorem Application | Where we choose CP vs AP, partition tolerance strategies | Distributed Systems |
| Architecture Evolution Path | Strangler fig: monolith → modular → hybrid → microservices | Martin Fowler |
| **"What I'd Do Differently"** | Honest retrospective — decisions I'd change knowing what I know now | Engineering Maturity |

**Interview Value**: **THE interview gold** — demonstrates trade-off thinking, maturity, honesty about constraints

---

### 🆕 Visual & Flow Layer (Enhancement #1 & #2)

#### 13 — Technical Flow Diagrams (TFD)
> *"How do key business processes execute step-by-step?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| **User Authentication Flow** | Login → JWT issue → refresh → logout — sequence diagram | Standard |
| **Contact Creation Flow** | Form submit → validation → dedup check → save → index → event → score | Business Logic |
| **Deal Pipeline Flow** | Create → stage transitions → probability update → won/lost → automation trigger | CRM |
| **WhatsApp Message Flow** | Inbound webhook → verify → route → chatbot/agent → reply → delivery status | Integration |
| **Campaign Execution Flow** | Create → segment → schedule → throttle → send → track → report | Marketing |
| **Workflow Automation Flow** | Trigger event → condition tree eval → action queue → execute → log → retry | Automation Engine |
| **AI Smart Reply Flow** | User message → context gather → prompt build → LLM call → rank → display | AI Engineering |
| **OAuth2 Authorization Flow** | App request → user consent → auth code → token exchange → API access | RFC 6749 |
| **Payment/Subscription Flow** | Plan select → Razorpay checkout → webhook → activate → invoice | Payments |
| **GDPR Data Deletion Flow** | Request → verify identity → cascade delete → audit log → confirm | Compliance |
| **State Machine Diagrams** | Conversation states, Deal stages, Campaign lifecycle, Message delivery | UML / Statecharts |
| **Activity Diagrams** | Swimlane diagrams for cross-module operations | UML |

**Interview Value**: Shows detailed understanding of business logic, sequence diagrams, state machines — **critical for system design interviews** where interviewers ask "walk me through the flow"

---

#### 14 — Data Flow Diagrams (DFD)
> *"How does data move through the system?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| **DFD Level 0 (Context)** | ApnaStack as single process with all external entities (User, WhatsApp, Meta, OpenAI, Razorpay, Email, S3) | Structured Analysis |
| **DFD Level 1 (Major Processes)** | 8 subsystems: Auth, CRM, Social, WhatsApp, AI, Campaigns, API Gateway, Notifications | Structured Analysis |
| **DFD Level 2 (Detailed)** | Per-subsystem: CRM (contact mgmt, deal mgmt, activity mgmt, reporting) | Structured Analysis |
| **Data Stores** | PostgreSQL, Redis, S3/MinIO, BullMQ, pgvector — what data lives where | Data Architecture |
| **Data Lineage** | How a WhatsApp message transforms: raw webhook → parsed message → stored → indexed → cached → displayed | Data Engineering |
| **Data Pipeline Diagrams** | Event ingestion → processing → storage → analytics → export | ETL / Pipeline |
| **Read vs Write Paths** | Write path (API → validation → DB → cache invalidate → event) vs Read path (cache check → DB → serialize → respond) | CQRS-lite |
| **Cross-Module Data Flow** | How contact data flows from CRM → Social → AI → Campaigns → Analytics | Integration |
| **Tenant Data Isolation Flow** | Request → extract org_id → RLS set → query → response — showing isolation boundary | Multi-Tenant |

**Interview Value**: Shows data architecture thinking — how data flows, transforms, and is stored. **Interviewers love asking "how does data flow from X to Y?"**

---

### 🆕 Engineering Excellence Layer (Enhancement #3, #4, #5)

#### 15 — Non-Functional Requirements & SLA Targets
> *"What quality attributes must the system meet?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| **Performance** | P50 < 200ms, P95 < 500ms, P99 < 2s; dashboard load < 2s; search < 300ms | SRE / Google |
| **Scalability** | 100 concurrent users (MVP), 10K (Year 1), 100K (Year 2) — scaling plan per tier | Capacity Planning |
| **Availability** | 99.9% uptime (8.7h downtime/year); maintenance window: Sun 2-4am IST | SLA Engineering |
| **Reliability** | Zero data loss (RPO=0 for transactions), message delivery guarantee (at-least-once) | Distributed Systems |
| **Security** | OWASP Top 10 addressed, PII encrypted, audit logged, GDPR compliant | Security Engineering |
| **Usability** | First-task completion < 5 min, mobile-responsive, < 3 clicks to any feature | UX Metrics |
| **Compatibility** | Chrome/Firefox/Safari/Edge (latest 2), iOS 15+, Android 10+ | QA |
| **Maintainability** | 80%+ test coverage, < 30 min deploy, rollback < 5 min | DevOps |
| **Data Retention** | Messages: 2 years, Analytics: 3 years, Audit logs: 7 years, configurable per org | Compliance |
| **Localization** | English (MVP), Hindi + 5 regional languages (Year 2) | Product |
| **SLA Tiers** | Free (best effort) → Starter (99.5%) → Pro (99.9%) → Enterprise (99.95% + SLA credit) | SaaS Pricing |

**Interview Value**: Shows understanding of **ISO 25010 quality attributes**, SLA engineering, capacity planning — interviewers ask "what are your non-functional requirements?"

---

#### 16 — Domain Model & Glossary (DDD)
> *"What is the shared language of the system?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| **Ubiquitous Language** | Every domain term defined (Contact, Lead, Deal, Conversation, Campaign, etc.) | Eric Evans (DDD) |
| **Bounded Contexts** | CRM Context, Social Context, Communication Context, AI Context, Billing Context | DDD |
| **Context Map** | How bounded contexts relate: shared kernel, customer-supplier, conformist | DDD |
| **Aggregate Roots** | Organization → (Contacts, Deals, Campaigns, Workflows) — ownership hierarchy | DDD |
| **Domain Events Catalog** | contact.created, deal.stage_changed, message.received, campaign.sent — full event list | Event Storming |
| **Entity Lifecycle Diagrams** | Contact: anonymous → lead → qualified → customer → churned | Domain Modeling |
| **Value Objects** | Money, PhoneNumber, EmailAddress, DateRange — immutable types | DDD |
| **Anti-Corruption Layer** | How external models (WhatsApp, Meta, Razorpay) map to our domain | DDD |

**Interview Value**: Shows **Domain-Driven Design** knowledge — bounded contexts, aggregates, event storming. Senior engineers and architects are expected to think in domain terms.

---

#### 17 — RAID Log
> *"What could go wrong and what are we depending on?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| **Risks** | Technical, market, regulatory, competitive — likelihood × impact matrix | PMI / PMBOK |
| **Assumptions** | What we assume is true (WhatsApp API pricing stable, users prefer unified inbox, etc.) | Project Management |
| **Issues** | Current unresolved problems (license compliance, single dev bottleneck, etc.) | Agile |
| **Dependencies** | External (WhatsApp API, OpenAI, Razorpay), Internal (Sprint ordering) | PMI |
| **Mitigation Plans** | For each high-risk item: trigger → plan B → owner → deadline | Risk Management |
| **Decision Authority Matrix** | RACI chart: who decides architecture? pricing? features? compliance? | Consulting |

**Interview Value**: Shows **project management maturity** — risk awareness, assumption validation, stakeholder management

---

### 🆕 Future Vision Layer

#### 18 — AI Agent Architecture (Future Roadmap)
> *"How will autonomous AI agents transform the product?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| **Agent Strategy** | 4-phase evolution: AI-Assisted → AI-Augmented → AI Agents → Multi-Agent | OpenAI / Anthropic |
| **Agent Catalog** | 8 agent types: Sales, Support, Onboarding, Reply Assistant, Data, Insights, Follow-Up, Routing | CRM AI / Salesforce Einstein |
| **Architecture** | 5-layer design: Trigger → Orchestrator → Tools → LLM → Safety. ReAct loop execution model. | LangChain / CrewAI patterns |
| **LLM Orchestration** | Custom NestJS framework, Vercel AI SDK streaming, model routing (GPT-4o vs mini) | AI Engineering |
| **Function Calling** | 17-tool catalog with approval controls, Zod-validated inputs, side-effect awareness | OpenAI Function Calling |
| **Memory System** | Short-term (conversation), long-term (contact profile + summaries), organizational (KB + RAG) | Cognitive Architecture |
| **RAG Pipeline** | Enhanced: chunking → embedding → pgvector → re-rank → context injection. New KB schema. | RAG best practices |
| **Multi-Agent** | Intent routing, agent handoff with context, coordination patterns | Multi-Agent Systems |
| **Human-in-the-Loop** | 7 escalation triggers, handoff protocol, agent ↔ human transition flow | AI Safety |
| **Guardrails** | 8 guardrails: PII, prompt injection, hallucination, brand voice, confidence, budget, rate, scope | Anthropic / NIST AI |
| **Autonomy Dial** | 4 levels: Suggestion → Semi-Auto → Auto+Review → Full Auto (org-configurable) | Trust & Safety |
| **Cost Model** | ₹0.18/conversation, per-plan AI quotas, budget caps per org | FinOps / AI |

**Interview Value**: Shows **cutting-edge AI product thinking** — agent architecture, ReAct patterns, function calling, RAG, guardrails, human-AI collaboration. **Top-tier interview differentiator.**

---

### 🆕 Interview Prep Layer

#### 19 — Interview Prep Guide
> *"Your quick-reference cheat sheet for every interview type"*

| Section | Contents | Interview Type |
|:--|:--|:--|
| **Elevator Pitches** | 30-second and 60-second versions with key differentiators | All interviews |
| **Key Numbers** | Architecture, performance, business, AI agent metrics to memorize | System Design, Product |
| **System Design Q&A** | 4 model answers: CRM design, multi-tenancy, monolith vs micro, campaign at scale | System Design |
| **Backend Q&A** | 3 model answers: API design, auth flow, ACL pattern | Backend |
| **Frontend Q&A** | 3 model answers: state management, optimistic updates, performance | Frontend |
| **Database Q&A** | 2 model answers: indexing strategy, N+1 problem | Backend, Database |
| **AI/ML Q&A** | 3 model answers: agent architecture, hallucination prevention, cost management | AI, ML |
| **DevOps Q&A** | 2 model answers: deployment pipeline, failure handling | DevOps, SRE |
| **Security Q&A** | 2 model answers: data protection, STRIDE threat model | Security |
| **Product Q&A** | 2 model answers: market opportunity, feature prioritization | Product, PM |
| **Behavioral Q&A** | 3 model answers (STAR format): technical decisions, scope, retrospective | All interviews |
| **Quick-Fire Table** | 13 one-liner answers to common tech questions | All interviews |

**Interview Value**: **The meta-document** — synthesizes all 18 docs into actionable interview talking points with ready-to-use answers.

---

### 🆕 Growth & Discovery Layer

#### 20 — SEO / AEO / GEO Strategy
> *"How do we make SMBs discoverable across Google, AI assistants, and generative search?"*

| Section | Contents | Industry Origin |
|:--|:--|:--|
| **Three Pillars** | SEO (Google ranking) + AEO (AI assistant citations) + GEO (generative search visibility) | Digital Marketing / AI Search |
| **SEO Module** | Site audit engine (scoring formula), keyword intelligence (SERP tracking), on-page optimizer, local SEO with GBP sync | Semrush / Ahrefs |
| **AEO Strategy** | Auto JSON-LD schemas from business data (6 types), FAQ mining from WhatsApp chatbot conversations | Schema.org / Google |
| **GEO Strategy** | AI citation monitor (ChatGPT, Perplexity, AI Overviews), content authority optimization, claim+evidence pattern | Emerging (2025+) |
| **Cross-Module Integration** | 7 integrations: chatbot→FAQ, CRM→SEO health, campaigns→meta tags, KB→GEO, reviews→CRM | ApnaStack unique |
| **AI Content Assistant** | Auto-generate meta tags, alt texts, FAQ sections, comparison tables | AI-powered SEO |
| **Database** | 6 new tables: audits, keywords, rank history, schemas, citations, optimizations | Schema Design |
| **Competitive Edge** | First CRM with GEO. Chatbot-to-FAQ pipeline. ₹20/org/month API cost. | Market Analysis |

**Interview Value**: Shows **cutting-edge search strategy** — GEO is a 2025+ concept, chatbot-to-FAQ pipeline is unique, demonstrates product + marketing + technical thinking.

---

## 📐 How These Docs Map to Interview Topics

| Interview Type | Primary Docs | Supporting Docs |
|:--|:--|:--|
| **System Design** | 03 (Architecture), 12 (Trade-offs), 13 (TFD), 14 (DFD) | 04 (DB), 05 (API), 15 (NFR) |
| **Product Sense** | 01 (BRD), 02 (PRD) | 16 (Domain Model) |
| **Frontend** | 06 (Frontend), 02 (PRD), 13 (TFD — UI flows) | 15 (NFR — performance) |
| **Backend** | 05 (API), 04 (Database), 03 (Architecture) | 14 (DFD), 16 (Domain) |
| **DevOps / SRE** | 07 (Infrastructure), 15 (NFR/SLAs), 10 (Testing) | 11 (Cost) |
| **Security** | 08 (Security + STRIDE) | 15 (NFR), 17 (RAID) |
| **Data Engineering** | 04 (Database), 14 (DFD — data lineage) | 03 (Architecture) |
| **Behavioral / Leadership** | 12 (Trade-offs), 17 (RAID), 01 (BRD) | All — demonstrates ownership |

---

## 🆕 5 Industry Enhancements Summary

| # | Enhancement | What It Adds | Industry Source |
|:--|:--|:--|:--|
| 1️⃣ | **Technical Flow Diagrams (TFD)** — Doc 13 | Sequence diagrams, state machines, activity diagrams for 10+ business flows | UML / BPMN / Google Design Docs |
| 2️⃣ | **Data Flow Diagrams (DFD)** — Doc 14 | Level 0/1/2 DFDs showing how data moves, transforms, and is stored across the system | Structured Analysis / Data Engineering |
| 3️⃣ | **NFR & SLA Targets** — Doc 15 | Quantified performance, scalability, availability targets + SLA tiers per pricing plan | ISO 25010 / AWS Well-Architected / SRE |
| 4️⃣ | **Domain Model & Glossary (DDD)** — Doc 16 | Bounded contexts, ubiquitous language, aggregate roots, domain events, anti-corruption layers | Eric Evans DDD / Event Storming |
| 5️⃣ | **RAID Log** — Doc 17 | Structured tracking of Risks, Assumptions, Issues, Dependencies with mitigation plans | PMI / PMBOK / McKinsey |

**Plus embedded enhancements:**
- 📝 **Press Release + FAQ** added to Doc 01 (BRD) — Amazon's Working Backwards
- 🔒 **STRIDE Threat Model** added to Doc 08 (Security) — Microsoft SDL

---

## 📊 Document Completion Status

| # | Document | Status | Lines | Key Highlights |
|:--|:--|:--:|:--:|:--|
| 1 | [01_BRD](./01_BRD_Business_Requirements.md) | ✅ | ~800 | Press release (Amazon), Business Model Canvas, ₹4.2B TAM |
| 2 | [02_PRD](./02_PRD_Product_Requirements.md) | ✅ | ~900 | 150+ user stories, 5 personas, MoSCoW matrix, wireframes |
| 3 | [03_System_Architecture](./03_System_Architecture.md) | ✅ | ~1000 | C4 diagrams (4 levels), modular monolith, ADRs |
| 4 | [04_Database_Design](./04_Database_Design.md) | ✅ | ~1100 | 35 tables, full ERD, RLS multi-tenancy, indexing, migrations |
| 5 | [05_API_Design](./05_API_Design.md) | ✅ | ~1100 | 120 endpoints, JWT+RBAC auth, TypeScript schemas, webhooks |
| 6 | [06_Frontend_Architecture](./06_Frontend_Architecture.md) | ✅ | ~1100 | React 19 + Vite 6 SPA, shadcn/ui, TanStack Query + Zustand, 194+ files |
| 7 | [07_Infrastructure_Design](./07_Infrastructure_Design.md) | ✅ | ~1000 | Docker Compose YAML, CI/CD pipeline, Nginx, backups |
| 8 | [08_Security_Architecture](./08_Security_Architecture.md) | ✅ | ~1100 | STRIDE threat model, AES-256 encryption, OWASP Top 10 |
| 9 | [09_Integration_Architecture](./09_Integration_Architecture.md) | ✅ | ~1100 | 6 APIs, ACL pattern, circuit breakers, RAG architecture |
| 10 | [10_Testing_Strategy](./10_Testing_Strategy.md) | ✅ | ~1000 | 310 tests, Testcontainers, Playwright, 9 CI gates |
| 11 | [11_Cost_Estimation](./11_Cost_Estimation.md) | ✅ | ~700 | Unit economics (COGS ₹37), pricing tiers, breakeven M9 |
| 12 | [12_Architecture_Trade_offs](./12_Architecture_Trade_offs.md) | ✅ | ~800 | 15 decisions with alternatives, current vs ideal |
| 13 | [13_Technical_Flow_Diagrams](./13_Technical_Flow_Diagrams.md) | ✅ | ~1000 | 19 sequence diagrams for all major flows |
| 14 | [14_Data_Flow_Diagrams](./14_Data_Flow_Diagrams.md) | ✅ | ~900 | 17 DFDs, event catalog, cache map, data projections |
| 15 | [15_NFR_SLA_Targets](./15_NFR_SLA_Targets.md) | ✅ | ~800 | 69 NFRs, Web Vitals, 99.5% SLA, WCAG 2.1 AA |
| 16 | [16_Domain_Model_Glossary](./16_Domain_Model_Glossary.md) | ✅ | ~600 | Bounded contexts, glossary, domain events, value objects |
| 17 | [17_RAID_Log](./17_RAID_Log.md) | ✅ | ~700 | 12 risks, 10 assumptions, 5 issues, 8 dependencies, 10 ADRs |
| 18 | [18_AI_Agent_Architecture](./18_AI_Agent_Architecture.md) | ✅ | ~900 | 8 agent types, ReAct loop, 17 tools, guardrails, multi-agent |
| 19 | [19_Interview_Prep_Guide](./19_Interview_Prep_Guide.md) | ✅ | ~500 | 25+ Q&As, elevator pitches, key numbers, per-interview-type prep |
| 20 | [20_SEO_AEO_GEO_Strategy](./20_SEO_AEO_GEO_Strategy.md) | ✅ | ~700 | SEO audit, AEO schemas, GEO citations, chatbot-to-FAQ pipeline |
| | **TOTAL** | **20/20** | **~18,000+** | |

---

## 🔗 Cross-References

| Planning Doc | Feeds Into Implementation Sprint(s) |
|:--|:--|
| 01 BRD → | Validates sprint priorities + go-to-market |
| 02 PRD → | Sprint user stories + acceptance criteria |
| 03 Architecture → | Monorepo structure (S01), module design (all) |
| 04 Database → | Prisma schema (every sprint) |
| 05 API → | Controller design (every sprint) |
| 06 Frontend → | Page structure (every sprint) |
| 07 Infrastructure → | Docker + CI/CD (S17) |
| 08 Security → | Auth (S02), Security hardening (S17) |
| 09 Integration → | WhatsApp (S09), Meta (S10), AI (S14), API (S15) |
| 10 Testing → | Test patterns across all sprints |
| 13 TFD → | Business logic implementation (all sprints) |
| 14 DFD → | Data pipeline design (S09, S14, S15) |
| 15 NFR → | Performance targets (S17), SLA tiers (S17) |
| 16 Domain → | Prisma models + service naming (all sprints) |

---

## 🎉 Planning Phase Complete

> **All 17 planning documents are complete** (~15,000+ lines, 100+ Mermaid diagrams).  
> **Next Phase**: Implementation — Sprint 1: Auth + Base Infrastructure  
> **Date Completed**: 2026-02-14
