# 🏗️ ApnaStack — Master Implementation Plan

> **Version**: 6.0 | **Last Updated**: 2026-02-24 | **Status**: Active — All 42 Sprints Specced ✅  
> **Purpose**: THE portable reference file. If you switch to a new AI account, give it THIS file + the folder it lives in. It contains everything needed to continue building ApnaStack from any checkpoint.

---

## 📋 How to Use This Document

### For Continuing on a New Account
1. Share this file (`00_MASTER_IMPLEMENTATION_PLAN.md`) with the new AI account
2. Point it to the `Implementation/` folder for current sprint progress
3. Point it to `Analysis/` folder for repo analyses
4. Point it to `prompts/` folder for detailed prompt-chain methodology
5. Share `AI_Model_Usage_Guide.md` — maps which AI model (Opus vs Sonnet) to use per task
6. Tell it: *"Continue from Sprint [X], Task [Y] — see the master plan for context"*

### For Tracking Progress
- Each sprint file has `[ ]`, `[/]`, `[x]` checkboxes
- Status is tracked in the **Sprint Progress Tracker** below
- Every file in `Implementation/` is self-contained with enough context to resume

---

## 🗂️ Implementation Folder Structure

```
📁 Implementation/
│
├── 00_MASTER_IMPLEMENTATION_PLAN.md          ← THIS FILE (portable reference)
│
├── AI_Model_Usage_Guide.md                    ← 🆕 Opus vs Sonnet task mapping (51% cost savings)
│
├── 📁 Phase_0_Foundation/
│   ├── Sprint_01_Project_Setup.md            ← Monorepo, design system, shared utilities
│   └── Sprint_02_Auth_MultiTenancy.md        ← Auth, RBAC, tenant isolation, onboarding
│
├── 📁 Phase_1_CRM_MVP/
│   ├── Sprint_03_Contacts_Companies.md       ← Contact/Company CRUD, search, import, tags
│   ├── Sprint_04_Pipeline_Deals.md           ← Deal pipeline, Kanban, stage management
│   ├── Sprint_05_Activities_Timeline.md      ← Activity timeline, tasks, call logging
│   ├── Sprint_06_Email_Integration.md        ← IMAP/SMTP email sync, templates, tracking
│   ├── Sprint_07_Workflow_Automation.md      ← Event-driven workflows, conditions, actions
│   └── Sprint_08_Reporting_Dashboard.md      ← KPI dashboard, reports, charts, export
│
├── 📁 Phase_2_Social_Marketing/
│   ├── Sprint_09_WhatsApp_Integration.md     ← WhatsApp Cloud API, templates, chatbot flows
│   ├── Sprint_09B_Flow_Builder.md            ← 🆕 Visual chatbot flow builder (React Flow, AI gen, templates)
│   ├── Sprint_10_Instagram_Facebook.md       ← IG DM/comments, FB Messenger, unified inbox
│   ├── Sprint_11_Campaign_Broadcast.md       ← Multi-channel campaigns, A/B testing, drips
│   └── Sprint_12_Social_Analytics.md         ← Social metrics, ROI tracking, unified dashboard
│
├── Beta_Sprint_01_MVP_Feedback.md            ← Deploy MVP to 5-10 users, collect feedback
│
├── 📁 Phase_3_CRM_Social_Bridge/
│   ├── Sprint_13_CRM_Social_Bridge.md        ← 360° profiles, identity resolver, lead scoring
│   └── Sprint_14_Advanced_Automation.md      ← AI smart replies, predictions, RAG chatbot
│
├── Beta_Sprint_02_Growth_Validation.md       ← Scale to 50 users, validate PMF
│
├── 📁 Phase_4_Scale_Polish/
│   ├── Sprint_15_API_Marketplace.md          ← Public API, webhooks, OAuth2, integrations
│   ├── Sprint_16_Mobile_PWA.md               ← PWA, push notifications, mobile-first UI
│   └── Sprint_17_Scale_Security.md           ← Performance, security, GDPR, Docker, CI/CD
│
├── 📁 Phase_5_Compliance/
│   └── License_Rewrite_Sprints.md            ← Post-MVP AGPL code rewrites (P1→P3)
│
├── 📁 Phase_6_AI_Agents/                       🆕 AI Agent Roadmap
│   ├── Sprint_18_AI_Foundation_RAG.md         ← Agent framework, KB, RAG, guardrails
│   ├── Sprint_19_Support_Reply_Agents.md      ← Support Agent, Reply Assistant, Data Agent
│   ├── Sprint_20_Sales_FollowUp_Agents.md     ← Sales Agent, Follow-Up, multi-agent routing
│   └── Sprint_21_Agent_Analytics_Polish.md    ← Insights Agent, analytics, A/B testing, hardening
│
├── 📁 Phase_7_SEO_AEO_GEO/                      🆕 Search & Discovery
│   ├── Sprint_22_SEO_Foundation.md             ← Site audit, keyword tracking, on-page optimizer
│   ├── Sprint_23_AEO_Local_SEO.md              ← JSON-LD schemas, FAQ mining, GBP sync
│   └── Sprint_24_GEO_Engine_Dashboard.md       ← AI citations, GEO optimizer, unified dashboard
│
├── 📁 Phase_8_AI_Orchestration/                   🆕 Multi-Agent Pipelines
│   ├── Sprint_25_Orchestration_Engine.md        ← Pipeline engine, state machine, step executors
│   ├── Sprint_26_Lead_Support_Pipelines.md      ← Lead Qualification & Support Resolution pipelines
│   ├── Sprint_27_Advanced_Pipelines.md          ← Campaign Optimization, Win-Back, fan-out/fan-in
│   └── Sprint_28_Pipeline_Builder_Dashboard.md  ← Custom pipeline builder UI, orchestration dashboard
│
├── 📁 Phase_9_Automations/                       🆕 Automations Platform
│   ├── Sprint_29_Automations_Foundation.md    ← Sidebar, dashboard, routing, shared components
│   ├── Sprint_30_Workflows_Management.md      ← Workflows CRUD, search, filter, bulk actions
│   ├── Sprint_31_Templates_Gallery.md         ← 15+ templates, preview, deploy wizard
│   ├── Sprint_32_Enhanced_Builder.md          ← 8+ node types, DnD canvas, config panel, test run
│   ├── Sprint_33_Analytics_Monitoring.md      ← Execution logs, charts, error analysis, export
│   ├── Sprint_34_Settings_Polish.md           ← Settings, RBAC, audit log, onboarding, polish
│   └── Sprint_35_AI_Advanced.md              ← AI suggestions, NL builder, marketplace, versioning
│
├── 📁 Phase_10_Campaign_Orchestration/           🆕 n8n-Style Campaign Journeys
│   ├── Sprint_36_Campaign_Orchestration_Foundation.md  ← Prisma models, orchestrator service, canvas, journey CRUD
│   ├── Sprint_37_Campaign_Specific_Nodes.md            ← 9 campaign node types (Channel Send, Split, Goal, Fallback, etc.)
│   ├── Sprint_38_CrossChannel_Engine_Analytics.md      ← Cross-channel routing, delivery tracking, journey analytics
│   ├── Sprint_39_AI_Optimization_Templates.md          ← Smart timing, personalization, NL builder, 23 India templates
│   └── Sprint_40_Polish_Testing_Launch.md              ← E2E tests, performance, feature flags, docs, launch
│
└── 📁 Shared/
    ├── Extraction_Protocol.md                ← E1→E10 extraction steps with code examples
    ├── Code_Style_Guide.md                   ← Naming conventions, patterns, linting rules
    ├── Environment_Setup.md                  ← Docker Compose, .env template, dev tooling
    └── Database_Schema_Evolution.md          ← Migration log: schema changes per sprint
```

---

## 🎯 Project Overview

### What We're Building
**ApnaStack** — A unified CRM + Social Marketing + WhatsApp platform for Indian SMBs, rivaling Salesforce + HubSpot + Hootsuite at 1/10th the cost.

### Core Differentiator
Deep bidirectional CRM ↔ Social integration: social engagement auto-enriches CRM records; CRM events trigger social actions. No competitor does this at $15-50/user.

### Tech Stack (Decided)

| Layer | Technology | Why |
|:--|:--|:--|
| Frontend | **React 19 + Vite 6 (SPA)** | Client-side React SPA, fastest DX, 194-component prototype, proven by Twenty |
| Backend | **NestJS** | TypeScript, modular, enterprise patterns |
| Database | **PostgreSQL 16 + pgvector** | RLS multi-tenancy, JSONB, GIN indexes, vector embeddings |
| ORM | **Prisma** | Type-safe, great DX, migration management |
| Cache | **Redis 7** | Sessions, rate limiting, pub/sub, caching |
| Queue | **BullMQ** | Job scheduling (broadcasts, automations, webhooks) |
| Storage | **MinIO** (S3-compatible) | Self-hosted media storage |
| Auth | **NextAuth.js** + custom RBAC | JWT + refresh tokens |
| AI | **OpenAI API** (GPT-4o-mini) | Smart replies, predictions, chatbot (abstracted interface) |
| Testing | **Vitest** (unit) + **Playwright** (E2E) + **k6** (load) | Fast, TypeScript-native |
| Monorepo | **Turborepo** | Efficient builds, shared packages |

### Target Users
- **Primary**: Indian SMBs (5-50 employees)
- **Industries**: Retail, Education, Healthcare, Real Estate, Recruitment, D2C Fashion
- **Pricing**: Free → ₹999/u → ₹1,999/u → ₹3,499/u per month

---

## ⚡ Sprint Progress Tracker

> **Update this table after completing each sprint. This is the resume-from point for new accounts.**

| Sprint | Phase | Name | Status | Days | Key Deliverables |
|:--:|:--:|:--|:--:|:--:|:--|
| S01 | 0 | Project Setup & Scaffolding | `SPECCED` | 1–14 | Turborepo monorepo, Prisma, design system |
| S02 | 0 | Auth, Multi-Tenancy, RBAC | `SPECCED` | 15–28 | JWT auth, org management, role-based access |
| S03 | 1 | Contacts & Companies | `SPECCED` | 29–42 | Contact/Company CRUD, search, CSV import, tags |
| S04 | 1 | Pipeline & Deals | `SPECCED` | 43–56 | Deal pipeline, Kanban, stage management |
| S05 | 1 | Activities & Timeline | `SPECCED` | 57–70 | Activity timeline, tasks, call logging |
| S06 | 1 | Email Integration | `SPECCED` | 71–84 | IMAP/SMTP sync, email templates, open tracking |
| S07 | 1 | Workflow Automation | `SPECCED` | 85–98 | Event-driven workflows, 16 triggers, 10 actions |
| S08 | 1 | Reporting & Dashboard | `SPECCED` | 99–112 | KPI widgets, 8 chart types, scheduled reports |
| S09 | 2 | WhatsApp Integration | `SPECCED` | 113–126 | Cloud API, message templates, chatbot flows |
| S09B | 2 | Visual Flow Builder | `SPECCED` | 127–131 | React Flow canvas, 12 node types, AI gen, template gallery |
| S09C | 2 | WhatsApp Catalog Mgmt | `SPECCED` | 132–134 | Meta Commerce/Shopify catalog sync, product messages |
| S10 | 2 | Instagram & Facebook | `SPECCED` | 135–148 | IG DM/comments, FB Messenger, unified inbox |
| S11 | 2 | Campaigns & Broadcasts | `SPECCED` | 141–154 | Multi-channel campaigns, A/B testing, drip sequences |
| S12 | 2 | Social Analytics | `SPECCED` | 155–168 | Engagement metrics, ROI tracking, unified dashboard |
| β1 | — | MVP Feedback & Iteration | `SPECCED` | — | Deploy to 10 users, collect feedback, fix bugs |
| S13 | 3 | CRM-Social Bridge | `SPECCED` | 169–182 | 360° profiles, identity resolver, lead scoring, web forms |
| S14 | 3 | Advanced Automation & AI | `SPECCED` | 183–196 | AI smart replies, deal prediction, RAG chatbot, templates |
| β2 | — | Growth Validation | `SPECCED` | — | Scale to 50 users, validate PMF, pricing |
| S15 | 4 | API & Marketplace | `SPECCED` | 197–210 | Public API, webhooks, OAuth2, 6 integrations |
| S16 | 4 | Mobile PWA | `SPECCED` | 211–224 | PWA, push notifications, mobile-first responsive UI |
| S17 | 4 | Scale & Security | `SPECCED` | 225–238 | Performance, security, GDPR, Docker, CI/CD |
| | | | | | |
| **Phase 6: AI Agents (Future)** | | | | | |
| S18 | 6 | AI Foundation & RAG | `SPECCED` | 253–266 | Agent framework, KB, RAG pipeline, guardrails |
| S19 | 6 | Support & Reply Agents | `SPECCED` | 267–280 | Support Agent, Reply Assistant, Data Agent |
| S20 | 6 | Sales & Follow-Up Agents | `SPECCED` | 281–294 | Sales Agent, Follow-Up, multi-agent routing |
| S21 | 6 | Agent Analytics & Polish | `SPECCED` | 295–308 | Insights Agent, analytics dashboard, hardening |
| | | | | | |
| **Phase 7: SEO/AEO/GEO** | | | | | |
| S22 | 7 | SEO Foundation | `SPECCED` | 309–322 | Site audit engine, keyword tracking, on-page optimizer |
| S23 | 7 | AEO & Local SEO | `SPECCED` | 323–336 | JSON-LD schemas, FAQ mining, GBP sync, review mgmt |
| S24 | 7 | GEO Engine & Dashboard | `SPECCED` | 337–350 | AI citation monitor, GEO optimizer, unified dashboard |
| | | | | | |
| **Phase 8: AI Orchestration** | | | | | |
| S25 | 8 | Orchestration Engine & Schema | `SPECCED` | 351–364 | Pipeline engine, state machine, step executors, 3 DB tables |
| S26 | 8 | Lead & Support Pipelines | `SPECCED` | 365–378 | Lead Qualification Pipeline, Support Resolution Pipeline, tracing UI |
| S27 | 8 | Advanced Pipelines & Patterns | `SPECCED` | 379–392 | Campaign Optimization, Win-Back, fan-out/fan-in, saga compensation |
| S28 | 8 | Pipeline Builder & Dashboard | `SPECCED` | 393–406 | Custom pipeline builder UI, template marketplace, orchestration dashboard |
| | | | | | |
| **Phase 9: Automations Platform** | | | | | |
| S29 | 9 | Automations Foundation | `SPECCED` | 407–409 | Sidebar restructure, dashboard, routing, API service, shared types |
| S30 | 9 | Workflows Management | `SPECCED` | 410–413 | Workflow CRUD, grid/list views, search, filter, bulk actions |
| S31 | 9 | Templates Gallery | `SPECCED` | 414–418 | 15+ templates, category tabs, preview overlay, 3-step deploy wizard |
| S32 | 9 | Enhanced Builder | `SPECCED` | 419–424 | 8+ node types, DnD canvas, config panel, test run, undo/redo |
| S33 | 9 | Analytics & Monitoring | `SPECCED` | 425–428 | Execution logs, trend charts, error analysis, real-time refresh, export |
| S34 | 9 | Settings & Polish | `SPECCED` | 429–432 | Global settings, RBAC permissions, audit log, onboarding tour, a11y |
| S35 | 9 | AI & Advanced Features | `SPECCED` | 433–437 | AI suggestions, NL builder, auto-fix, marketplace, versioning, health score |
| | | | | | |
| **Phase 10: Campaign Orchestration** | | | | | |
| S36 | 10 | Campaign Orchestration Foundation | `SPECCED` | 438–443 | Prisma models (CampaignJourney, JourneyEnrollment), orchestrator service, React Flow canvas, journey CRUD, sidebar |
| S37 | 10 | Campaign-Specific Nodes | `SPECCED` | 444–449 | 9 node types: Channel Send, Wait-for-Event, Audience Split, A/B Content, Goal Check, Time Window, Channel Fallback, Personalization, Re-engage |
| S38 | 10 | Cross-Channel Engine & Analytics | `SPECCED` | 450–455 | ChannelRouterService, delivery tracking, journey funnel analytics, enrollment table, channel breakdown, A/B results |
| S39 | 10 | AI Optimization & Templates | `SPECCED` | 456–461 | Smart send timing, auto-optimizer, content personalization, NL campaign builder, 23 India-first templates, tier gating |
| S40 | 10 | Polish, Testing & Launch | `SPECCED` | 462–467 | E2E tests, performance (50K+ enrollments), feature flag rollout, onboarding tour, API docs, launch checklist |

**Status Values**: `NOT_STARTED` → `SPECCED` → `IN_PROGRESS` → `BLOCKED` → `COMPLETED` → `SKIPPED`

---

## 📊 Cumulative Metrics Tracker

| Metric | Phase 0 | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Phase 6 | Phase 7 | Phase 8 | Phase 9 | Phase 10 | Total |
|:--|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|:--:|
| Sprints | 2 | 6 | 6 | 2 | 3 | 4 | 3 | 4 | 7 | 5 | **42** |
| Duration (days) | 28 | 84 | 56 | 28 | 42 | 56 | 42 | 56 | 31 | 30 | **453** |
| Estimated Lines Extracted | ~500 | ~2,000 | ~1,500 | ~400 | ~600 | ~0 | ~0 | ~0 | ~0 | ~300 | **~5,300** |
| Estimated Lines Written | ~3,000 | ~15,000 | ~12,000 | ~8,000 | ~11,500 | ~12,500 | ~10,000 | ~11,000 | ~13,700 | ~16,200 | **~112,900** |
| API Endpoints | ~15 | ~80 | ~60 | ~30 | ~70 | ~45 | ~36 | ~25 | ~25 | ~15 | **~401** |
| UI Pages | 5 | 25 | 20 | 12 | 20 | ~13 | ~10 | ~8 | ~8 | ~6 | **~127** |
| DB Models | 5 | 15 | 10 | 8 | 10 | 6 | 6 | 3 | 4 | 3 | **~70** |

---

## 🏗️ Phase Summaries

### Phase 0: Foundation (Sprints 1–2, Days 1–28)

**Goal**: Project scaffolding, auth, multi-tenancy, and design system

**Key Decisions**:
- Turborepo monorepo with `packages/` for `core`, `prisma`, `ui`
- PostgreSQL RLS for tenant isolation (shared schema + `org_id`)
- NextAuth.js for OAuth + custom JWT RBAC middleware
- Shadcn/ui as base component library + custom theme

**Sprint Deliverable**: Authenticated multi-tenant app with org switching, role-based nav, and design system

---

### Phase 1: CRM MVP (Sprints 3–8, Days 29–112)

**Goal**: Fully functional CRM with contacts, pipeline, activities, email, workflows, and dashboards

**Key Decisions**:
- Contact schema extracted from Chatwoot (MIT), extended with custom fields (JSONB)
- Deal pipeline with drag-drop Kanban + probability tracking
- Unified activity model from day 1 (CRM + social-ready)
- Event-driven workflow engine (16 triggers, 10 actions, nested conditions)
- Dashboard with 8 chart types + scheduled report emails

**Sprint Deliverable**: Sales rep can add contacts, create deals, move through pipeline, log activities, automate workflows, and view dashboard reports

---

### Phase 2: Social Marketing (Sprints 9–12, Days 113–168)

**Goal**: WhatsApp, Instagram, Facebook integration with campaigns and analytics

**Key Decisions**:
- WhatsApp Cloud API (official, no approval needed) with template management
- Chatbot flow builder with 6 step types (message, question, condition, API, delay, handoff)
- Visual flow builder UI (Sprint 09B): React Flow canvas, 9 node types, AI generation, 21 templates, inline editing
- Unified multi-channel inbox (all channels in one view)
- Multi-channel campaign engine with audience segmentation + A/B testing
- Social analytics with first-touch / last-touch / influenced attribution

**Sprint Deliverable**: Marketer can send WhatsApp templates, manage IG/FB conversations in unified inbox, run targeted campaigns, and track ROI

---

### Beta Sprint 1 (Post-Phase 2): STOP. LISTEN. ITERATE.

**Critical**: Deploy MVP to 5–10 beta users. Structured feedback collection. Fix P0 bugs. Reprioritize Phase 3–4 based on real usage.

**Decision Gate**: Do users actually use BOTH CRM and Social? If not, adjust integration priorities.

---

### Phase 3: CRM-Social Bridge (Sprints 13–14, Days 169–196)

**Goal**: Deep bidirectional integration + AI-powered intelligence

**Key Decisions**:
- ContactIdentity model links same person across WA phone + IG username + FB ID + email
- Event-driven lead scoring with configurable rules and daily score decay
- AI provider abstraction (OpenAI today, swappable) with per-org cost tracking
- RAG-powered chatbot using pgvector embeddings + knowledge base
- 12 pre-built automation templates covering the most common CRM+social use cases

**Sprint Deliverable**: 360° contact profiles with unified timeline, AI smart replies in inbox, deal win predictions, chatbot answers from knowledge base

---

### Beta Sprint 2 (Post-Phase 3): Growth Validation

Expand to 20–50 users across 5–10 organizations. Measure PMF (NPS, retention, Sean Ellis test). Validate pricing tiers. Document customer success stories.

---

### Phase 4: Scale & Polish (Sprints 15–17, Days 197–238)

**Goal**: Public API, mobile PWA, security, and production readiness

**Key Decisions**:
- Public REST API with hash-based API keys, scoped permissions, rate limiting
- 30+ webhook events with HMAC-SHA256 signing and exponential backoff retries
- 6 native integrations (Shopify, Razorpay, Google Sheets, Slack, Calendly, Zapier)
- PWA with Workbox service worker, push notifications, offline mutation queue
- PII encryption at rest (AES-256-GCM), PostgreSQL RLS, GDPR compliance
- Docker Compose production stack + GitHub Actions CI/CD

**Sprint Deliverable**: Responsive PWA, public API with developer portal, secure multi-tenant production deployment

---

### Phase 5: Post-MVP License Compliance (Post-Launch)

**Goal**: Rewrite all AGPL-derived code, prioritized by enforcement risk

| Priority | Modules | Source | Timeline |
|:--|:--|:--|:--|
| P1 | Pipeline/Deals, Reporting | Frappe CRM (AGPL — Indian, active) | 3 months post-launch |
| P2 | Social OAuth, Scheduling, WA Chatbot, Kanban, Search | Postiz, Whatomate, Twenty, EspoCRM (AGPL) | 6 months post-launch |
| P3 | Chatbot Flow Builder | Typebot (FSL → Apache auto-convert) | 12 months post-launch |

---

### Phase 6: AI Agents (Sprints 18–21, Days 253–308)

**Goal**: Transform ApnaStack from AI-assisted to AI-agent-powered — autonomous agents that handle sales, support, follow-ups, and insights

**Key Decisions**:
- Custom NestJS agent framework (not LangChain — lighter, testable, full control)
- ReAct (Reasoning + Acting) loop with 17-tool function calling catalog
- Progressive autonomy model: 4 levels from Suggestion → Full Auto (org-configurable)
- pgvector RAG pipeline for knowledge base (same PostgreSQL, no separate vector DB)
- 8 guardrails: PII, prompt injection, hallucination, brand voice, confidence, budget, rate, scope
- Human-in-the-loop by default with 7 escalation triggers

**Sprint Breakdown**:

| Sprint | Focus | Key Deliverables |
|:--|:--|:--|
| **S18** | AI Foundation | Agent framework (ReAct loop), KB upload/search, RAG pipeline, guardrail engine, 5 new DB tables |
| **S19** | First Agents | Support Agent (FAQ bot), Reply Assistant (3 draft chips), Data Agent (auto-extract), conversation summarization |
| **S20** | Advanced Agents | Sales Agent (BANT qualify, pricing, booking), Follow-Up Agent (stalled deals, nudges), multi-agent routing, approval queue |
| **S21** | Intelligence | Insights Agent (daily insights, Ask AI), analytics dashboard, prompt A/B testing, circuit breaker, Onboarding Agent |

**Sprint Deliverable**: 8 AI agents (Sales, Support, Onboarding, Reply, Data, Insights, Follow-Up, Routing) with autonomous customer conversations, human-in-the-loop escalation, knowledge base RAG, agent analytics dashboard, and per-org cost controls

---

### Phase 7: SEO/AEO/GEO (Sprints 22–24, Days 309–350)

**Goal**: Make SMBs discoverable across Google, AI assistants (ChatGPT, Perplexity), and generative search (AI Overviews) — integrated directly into the social marketing suite

**Key Decisions**:
- 3-pillar strategy: SEO (Google ranking) → AEO (structured data for AI assistants) → GEO (generative search citations)
- FAQ mining from WhatsApp chatbot conversations — unique competitive advantage (no SEO tool has this data)
- AI Citation Monitor: first CRM to track ChatGPT/Perplexity recommendations
- Google Business Profile API integration for Local SEO (critical for Indian SMBs — 80% local search)

**Sprint Breakdown**:

| Sprint | Focus | Key Deliverables |
|:--|:--|:--|
| **S22** | SEO Foundation | Site audit engine (6-category scoring, 0-100), keyword tracking (SERP API daily), on-page optimizer (AI meta gen), 4 new DB tables |
| **S23** | AEO & Local | 6 JSON-LD schema types auto-generated, FAQ mining from chatbot data, GBP sync, AI review reply, NAP checker |
| **S24** | GEO & Dashboard | AI Citation Monitor (ChatGPT/Perplexity/AI Overviews), GEO content optimizer (6-factor scoring), unified 3-tier dashboard, PDF reports |

**Sprint Deliverable**: Full search optimization suite — site audit, keyword tracking, auto-generated schemas, chatbot-to-FAQ pipeline, AI citation monitoring, GEO content optimizer, unified SEO/AEO/GEO dashboard, and Google Business Profile integration

---

### Phase 8: AI Orchestration (Sprints 25–28, Days 351–406)

**Goal**: Transform individual AI agents (Phase 6) into coordinated multi-agent pipelines that solve complex, multi-step business problems autonomously

**Key Decisions**:
- BullMQ-based pipeline engine (reuses existing infrastructure, no new dependencies like Temporal)
- 7 step types: Agent, Tool, Condition, Human Approval, Delay, Transform, Fan-Out
- 5 orchestration patterns: Chain, Router, Evaluator-Optimizer, Scatter-Gather, Saga
- Pipeline wraps agents (Phase 6 agents work standalone unchanged)
- JSONata for business rule evaluation in condition steps
- Custom state machine (lighter than XState) with saga compensation for rollback
- Pipeline-level tracing with per-step cost/latency tracking

**Sprint Breakdown**:

| Sprint | Focus | Key Deliverables |
|:--|:--|:--|
| **S25** | Orchestration Engine | Pipeline resolver, state machine, step executors (agent, tool, condition, human, delay), context manager, BullMQ integration, 3 new DB tables |
| **S26** | First Pipelines | Lead Qualification Pipeline (classify → score → qualify → assign), Support Resolution Pipeline (sentiment → KB → resolve → CSAT), pipeline tracing UI |
| **S27** | Advanced Pipelines | Campaign Optimization Pipeline (analyze → diagnose → rewrite/segment/schedule), Win-Back Pipeline, fan-out/fan-in, evaluator-optimizer loop, saga compensation |
| **S28** | Pipeline Builder | Custom pipeline builder UI (drag-drop), 5 built-in pipeline templates, orchestration dashboard, pipeline marketplace, PDF reports |

**Sprint Deliverable**: 4 production pipelines (Lead, Support, Campaign, Win-Back) with multi-agent coordination, pipeline state machine, fan-out/fan-in parallelism, saga compensation, custom pipeline builder UI, orchestration dashboard, and ~₹0.28/pipeline run

---

### Phase 9: Automations Platform (Sprints 29–35, Days 407–437)

**Goal**: Transform the basic Sprint 07 workflow engine into a full-featured automation platform with visual builder, templates, analytics, AI intelligence, and enterprise settings

**Key Decisions**:
- Automations integrated as sub-section under "Flows" in sidebar (not a top-level module)
- 8+ node types for visual workflow builder: Trigger, Condition, Action, Delay, Split, Loop, Webhook, Subflow
- 15+ pre-built template gallery with one-click deploy wizard
- AI-powered features: NL workflow builder, smart suggestions, auto-fix, predictive analytics
- Community marketplace for sharing and discovering workflows
- Workflow versioning with rollback capability
- Enterprise RBAC: viewer/member/admin/owner permission matrix

**Sprint Breakdown**:

| Sprint | Focus | Key Deliverables |
|:--|:--|:--|
| **S29** | Foundation | Sidebar restructure, Automations dashboard (stats, chart, recent runs), routing, API service |
| **S30** | Workflows Mgmt | Workflow CRUD (grid/list), search, filter, bulk actions, create modal, activate/deactivate toggle |
| **S31** | Templates Gallery | 15+ templates by category, preview with node diagram, 3-step deploy wizard, usage tracking |
| **S32** | Enhanced Builder | 8+ node types, DnD canvas with toolbar palette, config panel, test run, undo/redo, auto-save |
| **S33** | Analytics | Execution logs with drill-down, trend charts, error analysis, export (CSV/JSON/PDF), real-time refresh |
| **S34** | Settings & Polish | Global settings, RBAC permissions, audit log, onboarding tour, performance optimization, WCAG AA |
| **S35** | AI & Advanced | AI suggestions, NL builder (beta), auto-fix, health score, marketplace, versioning, dependencies |

**Sprint Deliverable**: Full automation platform — dashboard, workflow management (CRUD + bulk), 15+ templates with deploy wizard, enhanced visual builder (8+ nodes, test run), analytics with execution logs, enterprise settings (RBAC, audit, notifications), AI intelligence (suggestions, NL builder, health scores), community marketplace, and workflow versioning

**Source Documentation**: `Frontend/docs/AUTOMATIONS_IMPLEMENTATION_PLAN.md` (2319 lines), `Planning/24_Automations_Architecture.md`, `Planning/25_NL_Flow_Builder_Architecture.md`

---

### Phase 10: Campaign Orchestration (Sprints 36–40, Days 438–467)

**Goal**: Build an n8n-style visual campaign journey builder with multi-channel orchestration (WA+IG+FB+Email), AI optimization, and 20+ India-first templates — filling the identified blue-ocean market gap

**Key Decisions**:
- Campaign Orchestrator wraps (not replaces) existing Workflow Engine (S07) + Campaign Engine (S11)
- 9 campaign-specific node types (Channel Send, Wait-for-Event, Audience Split, A/B Content, Goal Check, Time Window, Channel Fallback, Personalization, Re-engage)
- Cross-channel routing engine dispatches to WA/Email/IG/FB via existing channel services
- AI-powered: smart send timing (per-contact, per-channel), content personalization (Hindi/Hinglish), NL campaign builder, auto-optimizer
- 23 India-first templates across 5 categories (E-Commerce, Festivals, Lead Nurturing, Local Business, AI-Powered)
- Tiered pricing: Free (1 journey/3 templates) → Starter ₹499 (3/11) → Growth ₹1,499 (10/18) → Pro ₹2,999 (unlimited/23)
- Feature flag gradual rollout: internal → 10 beta orgs → GA
- Only ~30% truly new code — 70%+ reuses existing infrastructure

**Sprint Breakdown**:

| Sprint | Focus | Key Deliverables |
|:--|:--|:--|
| **S36** | Foundation | CampaignJourney + JourneyEnrollment Prisma models, CampaignOrchestrator service, React Flow canvas, journey CRUD (10 API endpoints), sidebar integration |
| **S37** | Campaign Nodes | 9 node types with React Flow components + config panels + backend handlers (Channel Send, Wait-for-Event, Audience Split, A/B Content, Goal Check, Time Window, Channel Fallback, Personalization, Re-engage) |
| **S38** | Cross-Channel + Analytics | ChannelRouterService (WA/Email/IG/FB), DeliveryTracker, journey funnel chart, 6 stat cards, channel breakdown, enrollment table, A/B results, comparison view |
| **S39** | AI + Templates | SmartTimingService, ContentPersonalizationEngine (Hindi/Hinglish), NLCampaignParser, JourneyAutoOptimizer, 23 India-first templates, template gallery + deploy wizard |
| **S40** | Polish + Launch | 7 E2E tests, performance optimization (50K+ enrollments, 60fps canvas), feature flag rollout, onboarding tour, API docs, 6 KB articles, monitoring + alerting, launch checklist |

**Sprint Deliverable**: Visual n8n-style campaign journey builder — drag-drop canvas with 9 campaign-specific nodes, cross-channel message routing (WA+IG+FB+Email), AI smart timing + content personalization + NL builder, 23 India-first templates, journey funnel analytics, tiered pricing, 500+ enrollments/min throughput

**Source Documentation**: `Planning/26_Campaign_Orchestration_Feasibility.md` (779 lines), `Planning/24_Automations_Architecture.md`

---

## 🔧 Extraction Protocol Summary (E1→E10)

Every piece of extracted code follows this 10-step transformation (see `Shared/Extraction_Protocol.md` for details):

| Step | Name | What It Does |
|:--|:--|:--|
| **E1** | Copy | Copy source files to our project structure |
| **E2** | Type-Safe | Add TypeScript types, Zod schemas |
| **E3** | Config | Hardcoded values → environment variables |
| **E4** | Tenant-Isolate | Add `org_id` to every service, query, endpoint |
| **E5** | ORM Migrate | Replace source DB calls with Prisma |
| **E6** | Auth Wrap | Replace source auth with our RBAC middleware |
| **E7** | Social Link | Add social profile fields to CRM entities |
| **E8** | UI Restyle | Replace source UI with our design system |
| **E9** | Test Adapt | Copy source tests, add tenant isolation test |
| **E10** | Validate | End-to-end verification in our app |

---

## 📚 Key Reference Documents

### In `Analysis/` Folder
| File | What It Contains |
|:--|:--|
| `apnastack_development_blueprint.md` | Consolidated industry analysis (Salesforce, Zoho, HubSpot, etc.) |
| `aisensy_flow_builder_reference.md` | 21 WhatsApp flow templates (13 AiSensy + 8 original) |
| `aisensy_wa_pay_reference.md` | WhatsApp Payment integration reference |
| 16 repo analysis files | Deep analysis of each repository's features |

### In `prompts/` Folder
| File | What It Contains |
|:--|:--|
| `00_PROMPT_CHAIN_INDEX.md` | Master index for the 6-prompt chain |
| `prompt_1_extraction_inventory.md` | Feature extraction methodology |
| `prompt_2_tech_stack_architecture.md` | Architecture decisions + module structure |
| `prompt_3_sprint_roadmap.md` | Sprint-by-sprint plan with E→B→V workflow |
| `prompt_4_testing_deployment.md` | Testing strategy + CI/CD + deployment |
| `prompt_5_integration_blueprint.md` | CRM↔Social integration engine design |
| `prompt_6_compliance_rewrite_guide.md` | AGPL rewrite strategy |

### In `Implementation/Shared/` Folder
| File | What It Contains |
|:--|:--|
| `Extraction_Protocol.md` | Detailed E1→E10 with TypeScript code examples |
| `Code_Style_Guide.md` | Naming conventions, patterns, linting rules |
| `Environment_Setup.md` | Docker Compose, .env template, monorepo structure |
| `Database_Schema_Evolution.md` | Migration log: every schema change per sprint |

---

## 🔑 15 Source Repositories Quick Reference

| # | Repo | License | Category | Primary Value | Extract Priority |
|:--|:--|:--|:--|:--|:--|
| 1 | chatwoot-develop | ✅ MIT | Support | Inbox, contacts, agents, notifications | 🏆 Highest |
| 2 | nocobase-main | ✅ Apache | CRM | Plugin system, data modeling, workflows | ⭐ High |
| 3 | WA_evolution-api-main | ✅ Apache | WhatsApp | Multi-device WA gateway, webhooks | 🏆 Highest |
| 4 | Baileys_API | ✅ MIT | WhatsApp | Low-level WA protocol, crypto/auth | ⭐ High |
| 5 | postiz-n8n-main | ✅ MIT | Social | Workflow automation for social | ⭐ High |
| 6 | laravel-crm-2.1 | ✅ MIT | CRM | Pipeline, workflows, custom attributes | ⭐ High |
| 7 | odoo-19.0_workin | ✅ LGPL | CRM | Modular architecture, email marketing | ⭐ High |
| 8 | appsmith_Marketing | ✅ Apache | Social | Low-code marketing builder | ⭐ Medium |
| 9 | WA CRM frontend | ✅ None | WhatsApp | Chat UI, broadcast drawer, notifications | ⭐ High |
| 10 | crm-develop_workin | ⚠️ AGPL | CRM | Pipeline, deals, reporting | ⭐ High → **P1 Rewrite** |
| 11 | twenty-main | ⚠️ AGPL | CRM | Kanban, object customization | ⭐ Medium → **P2 Rewrite** |
| 12 | espocrm-master | ⚠️ AGPL | CRM | Metadata-driven entities, formula engine | ⭐ Medium → **P2 Rewrite** |
| 13 | postiz-app | ⚠️ AGPL | Social | Calendar, multi-platform posting, teams | ⭐ High → **P2 Rewrite** |
| 14 | whatomate-main | ⚠️ AGPL | WhatsApp | SLA engine, campaigns, flows, routing | ⭐ High → **P2 Rewrite** |
| 15 | typebot.io | ⚠️ FSL | Chatbot | Drag-drop flow builder | ⭐ High → **P3 Rewrite** |

---

## 📝 Milestone Acceptance Criteria

| Milestone | After Sprint | Criteria |
|:--|:--:|:--|
| **M1**: CRM Usable | S08 | Sales rep can: add contact → create deal → move pipeline → automate workflow → view dashboard |
| **M2**: Social Usable | S12 | Marketer can: connect WhatsApp/IG/FB → manage conversations → run campaigns → view analytics |
| **M3**: Integration Works | S14 | Unified 360° profile → AI smart replies → deal predictions → chatbot from knowledge base |
| **M4**: Production Ready | S17 | PWA, public API, security hardened, GDPR compliant, Docker deployed, CI/CD live |
| **M5**: AI Agent Platform | S21 | 8 AI agents operational, KB-powered FAQ bot, sales qualification, insights dashboard, < ₹0.20/conversation |
| **M6**: Search & Discovery | S24 | SEO audit + keyword tracking, AEO schemas auto-generated, GEO citations tracked, unified search dashboard |
| **M7**: AI Orchestration | S28 | 4 production pipelines, multi-agent coordination, custom pipeline builder, orchestration dashboard, < ₹0.30/pipeline run |
| **M8**: Automation Platform | S35 | Full automations module — 15+ templates, enhanced builder, analytics dashboard, AI suggestions, NL builder, marketplace, RBAC |
| **M9**: Campaign Orchestration | S40 | Visual campaign journey builder, 9 campaign node types, cross-channel routing (WA+IG+FB+Email), AI smart timing + personalization, 23 India templates, journey analytics, 500+ enrollments/min |

---

## 🚨 Risk Register

| # | Risk | Likelihood | Impact | Mitigation |
|:--|:--|:--:|:--:|:--|
| R1 | WhatsApp Business API rate limits | Medium | High | Cloud API (no approval needed) + BullMQ rate limiting |
| R2 | Auth extraction harder than expected | Medium | High | Budget extra 3 days, NextAuth fallback |
| R3 | Profile matching accuracy too low | Medium | Medium | Start with manual linking + auto-suggest |
| R4 | Context limit exhausted mid-sprint | High | Medium | This master plan enables resume |
| R5 | Single developer bottleneck | High | High | Maximize extraction (target 60%+) |
| R6 | AGPL enforcement action | Low | Critical | LICENSE-DEBT tagging + Phase 5 rewrite plan |
| R7 | AI API costs exceed budget | Medium | Medium | GPT-4o-mini default, per-org rate limits, cost tracking |
| R8 | Pipeline complexity overwhelms SMBs | Medium | Medium | Start with 4 pre-built pipelines, add custom builder only in S28 |
| R9 | Multi-agent coordination latency | Low | Medium | BullMQ async steps, parallel fan-out, pipeline-level timeout |

---

## 🔄 Decision Log

| # | Date | Decision | Rationale |
|:--|:--|:--|:--|
| D1 | 2026-02-14 | NestJS backend | Most extractable code is in NestJS/TS ecosystem |
| D2 | 2026-02-14 | PostgreSQL with RLS | Proven multi-tenancy, JSONB for custom fields |
| D3 | 2026-02-14 | Turborepo monorepo | Efficient builds, package sharing |
| D4 | 2026-02-14 | Extraction-first methodology | 15 repos analyzed, target 60%+ code reuse |
| D5 | 2026-02-14 | Build Fast Comply Later | AGPL code for MVP speed, rewrite post-launch |
| D6 | 2026-02-14 | WhatsApp-first social strategy | WhatsApp dominates Indian SMB communication (500M+ users) |
| D7 | 2026-02-14 | OpenAI with provider abstraction | Start fast, swap to Anthropic/local LLM later |
| D8 | 2026-02-14 | pgvector for RAG | Avoid separate vector DB, leverage existing PostgreSQL |
| D9 | 2026-02-14 | Custom agent framework over LangChain | Full control, lighter, testable, avoid LangChain churn |
| D10 | 2026-02-14 | Progressive autonomy (4 levels) | Build trust gradually, SMB owners control the dial |
| D11 | 2026-02-14 | ReAct pattern for agents | Industry-standard for tool-using agents, debuggable trace |
| D12 | 2026-02-14 | Chatbot-to-FAQ pipeline | Real customer questions → search-optimized FAQ — unique competitive edge |
| D13 | 2026-02-14 | AI Citation Monitor (GEO) | First CRM to track ChatGPT/Perplexity recommendations — 2025+ differentiator |
| D14 | 2026-02-14 | BullMQ for pipeline orchestration | Reuses existing infra, avoids Temporal.io complexity, sufficient for our scale |
| D15 | 2026-02-14 | Orchestration wraps agents (not replaces) | Phase 6 agents work standalone, Phase 8 chains them — backward compatible |
| D16 | 2026-02-14 | JSONata for condition evaluation | Lightweight expression language for business rules in pipeline conditions |
| D17 | 2026-02-15 | Automations under Flows sidebar | Keeps navigation cohesive — Automations extends Flows, not a separate top-level module |
| D18 | 2026-02-15 | NL Flow Builder as beta feature | AI parsing confidence varies — ship as beta with confidence warnings and manual review prompts |
| D19 | 2026-02-15 | Community marketplace for workflows | Enables network effects — users share templates, increasing platform stickiness |
| D20 | 2026-02-24 | Campaign Orchestrator wraps existing engines | CampaignOrchestrator merges WorkflowEngine (S07) + CampaignEngine (S11) — backward compatible, 70%+ reuse |
| D21 | 2026-02-24 | 9 campaign-specific node types (not generic) | Purpose-built for multi-channel campaigns — Channel Send, Fallback, Goal, A/B, Personalization |
| D22 | 2026-02-24 | Phase 10 after Phase 9 (no parallelism) | S36 depends on S35 — automations canvas is prerequisite for campaign canvas |
| D23 | 2026-02-24 | Tiered freemium for campaign journeys | Free (1 journey) → Pro (unlimited) — cross-sell from existing CRM users |
| D24 | 2026-02-24 | gpt-4o-mini for personalization, gpt-4o for NL parsing | Cost/accuracy tradeoff — personalization is high-volume/low-complexity, NL parsing is low-volume/high-complexity |
| D25 | 2026-02-24 | AI Model Assignment per sprint task (Opus vs Sonnet) | 64% tasks → Sonnet, 36% → Opus = **51% cost savings** with zero quality compromise. See `AI_Model_Usage_Guide.md` |

---

## 📞 Quick Start for New Account

```
CONTEXT DUMP FOR NEW AI ACCOUNT:
================================

PROJECT: ApnaStack - Unified CRM + Social Marketing + WhatsApp Platform
TECH: NestJS + React 19 + Vite + PostgreSQL + Redis + BullMQ + Prisma + Turborepo
TARGET: Indian SMBs at ₹999-₹3,499/user/month

STATUS: ALL 42 SPRINTS SPECCED ✅ — Ready for implementation
       (17 core + 1 flow builder + 4 AI agent + 3 SEO/AEO/GEO + 4 AI orchestration + 7 automations + 5 campaign orchestration + 1 catalog sprints)

KEY FILES TO READ:
1. This file (00_MASTER_IMPLEMENTATION_PLAN.md) — you're reading it
2. The current sprint file in Implementation/Phase_X/ folder
3. Analysis/apnastack_development_blueprint.md — for architecture decisions
4. prompts/00_PROMPT_CHAIN_INDEX.md — for methodology context
5. Shared/ folder — for coding standards & environment setup

CURRENT SPRINT: [UPDATE THIS WHEN SWITCHING ACCOUNTS]
LAST COMPLETED TASK: [UPDATE THIS WHEN SWITCHING ACCOUNTS]
BLOCKERS: [UPDATE THIS WHEN SWITCHING ACCOUNTS]

WORKING DIRECTORY: D:/Interview Prep/GitHub/CRM WA/Future SMB CRM/
```

---

> **Last Updated**: 2026-02-24 IST  
> **Status**: All 42 sprints specced (17 core + 1 flow builder + 1 catalog + 4 AI agent + 3 SEO/AEO/GEO + 4 AI orchestration + 7 automations + 5 campaign orchestration). Ready for Sprint 01 implementation.
