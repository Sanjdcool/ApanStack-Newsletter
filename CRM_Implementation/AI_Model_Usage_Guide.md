# AI Model Usage Guide — Sprint Execution Strategy

> **Version**: 3.0 | **Date**: 2026-02-24 | **Applies To**: All Sprint Execution (S01–S40)  
> **Purpose**: Map which AI coding assistant model (Opus vs Sonnet) to use for each task type, maximizing cost efficiency without quality compromise  
> **v3.0 Addition**: Universal Model Handoff Protocol — Opus does a targeted contract check of Sonnet's output before starting its own tasks

---

## ⚡ Sprint Startup Protocol — READ THIS FIRST

> **Before starting ANY sprint**, follow these 5 steps. This is your pre-flight checklist.

### Step 1: Open the Sprint File
```
Open: Implementation/Phase_X_[Name]/Sprint_XX_[Name].md
```

### Step 2: Check for Model Assignment Table
- **Sprints S36–S40**: Already have a per-task `AI Model Assignment` table inside the sprint file. Use it directly.
- **Sprints S01–S35**: Use the **Quick Reference Table** below (Section: "Complete Sprint Model Map") + the **Decision Framework** to classify each task as 🔴 or 🟢 as you go.

### Step 3: Plan Your Day in Model Blocks
```
┌─────────────────────────────────────────────────────────┐
│  DAILY EXECUTION PATTERN                                │
│                                                         │
│  🟢 SONNET BLOCK (morning — batch similar tasks)        │
│    → Type definitions, interfaces, DTOs                 │
│    → UI component shells (all at once)                  │
│    → Config panels, forms, modals                       │
│    → Route registration, nav items                      │
│                                                         │
│  � HANDOFF: SONNET → OPUS  ← NEW (see Step 3a below)  │
│    → Opus reads 5 contract files (~5 min, not 30)       │
│    → Confirms paths, ports, var names, task names       │
│    → Does NOT review code quality — only interfaces     │
│                                                         │
│  🔴 OPUS BLOCK (deep focus — one complex task at a time)│
│    → Database schema design                             │
│    → Service architecture / orchestration               │
│    → Complex algorithm / business logic                 │
│    → AI prompt engineering                              │
│                                                         │
│  🟢 SONNET BLOCK (evening — batch remaining)            │
│    → API client methods, hooks                          │
│    → Loading skeletons, empty states                    │
│    → Mock data, seeds, docs                             │
│    → Unit tests (individual services)                   │
└─────────────────────────────────────────────────────────┘
```

### Step 3a: Model Handoff — Opus Contract Check (REQUIRED before every Opus block)

> **Rule**: Every time you switch from Sonnet to Opus within a sprint, Opus must read the current sprint's **contract files** before writing a single line of code. This is a 5-minute check, not a code review.

**What Opus checks:**

| Contract File | What Opus Confirms |
|:---|:---|
| `tsconfig.base.json` | Exact `paths` aliases (`@apnastack/shared`, `@apnastack/database`, etc.) |
| `.env.example` | Exact variable names — Opus uses these verbatim in Zod schema |
| `package.json` (root) | Workspace package names, script names (`db:migrate`, `test`) |
| `turbo.json` | Pipeline task names — NestJS `package.json` must declare the same |
| `docker/docker-compose.dev.yml` | Service ports — `DATABASE_URL`, `REDIS_URL` must match exactly |

**Additional files added per phase** (see Universal Model Handoff Protocol section below)

**What Opus does NOT do during this check:**
- ❌ Review ESLint config quality
- ❌ Review Prettier or editorconfig settings  
- ❌ Re-examine README or docs
- ❌ Suggest changes to Sonnet's completed work
- ❌ Rewrite tailwind tokens or CSS

**Why this is non-negotiable:**  
Opus's tasks (Prisma schema, NestJS modules, Zod env, Docker health checks) directly reference variable names, port numbers, and package path aliases that Sonnet created. A mismatch discovered at runtime costs 2–4× more to fix than a 5-minute read prevents.

### Step 4: For Each Task, Confirm the Model
```
Read task spec → Check model tag (from sprint file or Quick Reference below)
│
├─ If 🔴 OPUS: Switch to Opus in VS Code → provide full task context
├─ If 🟢 SNNT: Switch to Sonnet in VS Code → provide task spec
└─ If 🟡 FLEX: Start with Sonnet → escalate to Opus if output quality insufficient
```

### Step 5: Track & Adjust
- After each task, mark `✅` in sprint file
- If Sonnet struggled → note task ID for reclassification
- If Opus task was trivial → note for future cost savings
- End of sprint: update your sprint's Opus/Sonnet ratio in this guide

---

## Model Profiles

| Attribute | Claude Opus 4.6 🔴 | Claude Sonnet 4.6 🟢 |
|-----------|-------------------|-----------------------|
| **Strength** | Deep reasoning, architecture, complex logic | Fast, efficient, great for well-defined tasks |
| **Cost** | ~5× Sonnet | Baseline |
| **Speed** | Slower | ~3× faster |
| **Best For** | Design decisions, multi-service integration, algorithms | UI components, CRUD, tests, docs, boilerplate |
| **Use When** | "I need to think through tradeoffs" | "I know exactly what to build" |

---

## Decision Framework

```
Is this task...
│
├─ Architecture / system design?          → 🔴 OPUS
├─ Multi-service integration?             → 🔴 OPUS  
├─ Complex state machine / orchestration? → 🔴 OPUS
├─ Database schema design (new models)?   → 🔴 OPUS
├─ AI prompt engineering (for product)?   → 🔴 OPUS
├─ Statistical / algorithmic logic?       → 🔴 OPUS
├─ Performance optimization / profiling?  → 🔴 OPUS
├─ Complex debugging?                     → 🔴 OPUS
├─ Security-critical code?                → 🔴 OPUS
├─ Complex E2E test scenarios?            → 🔴 OPUS
│
├─ CRUD operations / boilerplate?         → 🟢 SONNET
├─ React UI components?                   → 🟢 SONNET
├─ Simple API endpoints?                  → 🟢 SONNET
├─ TypeScript type definitions?           → 🟢 SONNET
├─ Unit tests (individual)?              → 🟢 SONNET
├─ Documentation / KB articles?           → 🟢 SONNET
├─ CSS / Tailwind / styling?              → 🟢 SONNET
├─ Loading skeletons / empty states?      → 🟢 SONNET
├─ Simple hooks (useQuery wrappers)?      → 🟢 SONNET
├─ Config files / route registration?     → 🟢 SONNET
├─ Mock data / seed data?                 → 🟢 SONNET
├─ Feature flags / simple gating?         → 🟢 SONNET
└─ Onboarding tours / tooltips?           → 🟢 SONNET
```

---

## Task Category Classification

### 🔴 OPUS Tasks — "Think Hard"

| Category | Examples | Why Opus |
|----------|---------|----------|
| **Schema Design** | Prisma models with relationships, indexes, JSON fields, enums | Wrong schema = costly migrations later |
| **Service Architecture** | CampaignOrchestrator, ChannelRouterService, SmartTimingService | Multi-dependency injection, event flow, error handling |
| **Orchestration Logic** | processNode() switch, enrollment state machine, BullMQ workers | Concurrent execution, race conditions, retry/DLQ |
| **Webhook Processing** | Delivery webhook handlers, event correlation | Async event matching, idempotency, error recovery |
| **AI Prompt Engineering** | NLCampaignParser, ContentPersonalizationEngine, SmartTimingService | Product-facing AI prompts need careful design |
| **Statistical Logic** | A/B test chi-squared, health scoring, winner calculation | Math correctness, statistical significance |
| **Performance Work** | Query optimization, canvas profiling, memory leak detection | Root cause analysis, profiling interpretation |
| **Complex E2E Tests** | Multi-branch journey tests, race condition tests | Test scenario design, mock orchestration |
| **Data Aggregation** | Per-node stats from JSON, funnel calculations, trend queries | Complex SQL/Prisma aggregations, JSON querying |
| **React Flow Canvas** | BuilderCanvas state management, auto-save, node overlay | Complex state, real-time sync, performance |

### 🟢 SONNET Tasks — "Build Fast"

| Category | Examples | Why Sonnet |
|----------|---------|------------|
| **UI Components** | Node components, config panels, cards, modals, tooltips | Well-defined props → render pattern |
| **Form Components** | Config panels with dropdowns, toggles, inputs | Standard form patterns |
| **CRUD Services** | JourneyCrudService, basic create/read/update/delete | Repetitive, well-understood pattern |
| **REST Endpoints** | Controller methods, route registration | Standard NestJS/Express patterns |
| **API Clients** | Fetch wrappers, TypeScript API service files | Straightforward async/await |
| **Type Definitions** | Interfaces, enums, DTOs | Direct translation from specs |
| **Simple Hooks** | useQuery/useMutation wrappers, basic state hooks | React Query boilerplate |
| **Skeletons/Empty States** | Loading shimmer, "No data" illustrations | Pure UI, no logic |
| **Charts (simple)** | Stat cards, bar charts, line charts with Recharts | Props → chart config |
| **Styling/Responsive** | Tailwind classes, media queries, color coding | CSS knowledge |
| **Docs/KB Articles** | User guides, API docs, knowledge base | Writing, not coding |
| **Mock Data** | Seed data, template JSON definitions* | Data creation |
| **Config Updates** | Route registration, sidebar nav items, feature flags | Small targeted changes |
| **Validation Rules** | Node validation (required fields, format checks) | Simple conditional logic |
| **Accessibility** | ARIA labels, keyboard nav, color contrast | Well-defined WCAG patterns |

> *Exception: Template data files with complex node/edge JSON → use Opus for first 2–3 templates, then Sonnet can follow the pattern

---

## Phase 10 Sprint Model Assignment Summary

### Sprint 36 — Campaign Orchestration Foundation

| Model | Tasks | % of Sprint |
|-------|-------|-------------|
| 🔴 Opus | T1.1, T1.2, T2.1, T2.2, T2.3, T3.2, T5.3 | 25% (7/28) |
| 🟢 Sonnet | T1.3–T1.5, T2.4–T2.5, T3.1, T3.3–T3.6, T4.1–T4.6, T5.1–T5.2, T5.4–T5.6 | 75% (21/28) |

### Sprint 37 — Campaign-Specific Nodes

| Model | Tasks | % of Sprint |
|-------|-------|-------------|
| 🔴 Opus | T1.2, T1.4, T2.2, T2.4, T3.4, T3.6, T4.2 | 29% (7/24) |
| 🟢 Sonnet | T1.1, T1.3, T2.1, T2.3, T3.1–T3.3, T3.5, T4.1, T4.3–T4.4, T5.1–T5.6 | 71% (17/24) |

### Sprint 38 — Cross-Channel Engine & Analytics

| Model | Tasks | % of Sprint |
|-------|-------|-------------|
| 🔴 Opus | T1.1–T1.3, T1.5, T2.2–T2.3, T3.2, T4.2, T5.2 | 35% (9/26) |
| 🟢 Sonnet | T1.4, T2.1, T2.4, T3.1, T3.3–T3.6, T4.1, T4.3–T4.4, T5.1, T5.3–T5.6 | 65% (17/26) |

### Sprint 39 — AI Optimization & Templates

| Model | Tasks | % of Sprint |
|-------|-------|-------------|
| 🔴 Opus | T1.1–T1.4, T2.1, T2.3, T3.2, T4.5, T5.5 | 36% (9/25) |
| 🟢 Sonnet | T1.5, T2.2, T2.4, T3.1, T3.3–T3.4, T4.1–T4.4, T4.6, T5.1–T5.4, T5.6 | 64% (16/25) |

### Sprint 40 — Polish, Testing & Launch

| Model | Tasks | % of Sprint |
|-------|-------|-------------|
| 🔴 Opus | T1.1–T1.7, T2.1–T2.5, T4.2, T4.4, T5.2 | 56% (13/23) |
| 🟢 Sonnet | T1.8, T3.1–T3.6, T4.1, T4.3, T5.1, T5.3–T5.6 | 44% (10/23) |

### Aggregate Cost Model

| Sprint | Total Tasks | Opus Tasks | Sonnet Tasks | Sonnet % |
|--------|-------------|------------|--------------|----------|
| S36 | 28 | 7 | 21 | **75%** |
| S37 | 24 | 7 | 17 | **71%** |
| S38 | 26 | 9 | 17 | **65%** |
| S39 | 25 | 9 | 16 | **64%** |
| S40 | 23 | 13 | 10 | **44%** |
| **Total** | **126** | **45** | **81** | **64%** |

**Cost Impact**: If Opus is ~5× Sonnet cost per task, naive "Opus for everything" → 126 × 5 = 630 cost units. With this mapping: (45 × 5) + (81 × 1) = 306 cost units. **~51% cost savings** with zero quality compromise.

---

## Execution Workflow

### Per-Task Process

```
1. Look up task in sprint file → check model tag (🔴 or 🟢)
2. Switch to correct model in VS Code chat
3. If switching FROM Sonnet TO Opus → run contract check (Step 3a above)
4. Provide full task context:
   - Paste task spec from sprint file
   - Reference dependent code (imports, schemas, related files)
   - Specify extraction source if listed
5. Execute task
6. Review output quality
   - If Sonnet task has unexpected complexity → escalate to Opus
   - If Opus task was simpler than expected → note for future sprints
7. Mark task complete ✅
```

### Batching Strategy

For maximum efficiency, batch Sonnet tasks together:

```
Morning Block (Sonnet Batch):
  → Type definitions + interfaces
  → UI component shells (all node components)
  → Config panel forms
  → Route registration + sidebar nav

Afternoon Block (Opus Focus):
  → Service architecture (CampaignOrchestrator)
  → Complex handlers (processNode logic)
  → Database schema + migration

Evening Block (Sonnet Batch):
  → API client methods
  → Loading skeletons + empty states
  → Mock data + seeds
  → Documentation updates
```

### Escalation Rules

| Situation | Action |
|-----------|--------|
| Sonnet produces incorrect logic | Re-attempt with Opus for that task |
| Sonnet asks for architectural clarification | Switch to Opus |
| Opus task is pure boilerplate | Note for future → reclassify as Sonnet |
| Unsure which model | Default to **Opus** (quality > cost) |
| Bug fix during sprint | Simple bug → Sonnet, Cross-service bug → Opus |

---

---

## Universal Model Handoff Protocol

> **Applies to**: Every sprint, every time Sonnet block ends and Opus block begins.  
> **Time budget**: 5 minutes maximum. If it takes longer, Opus is doing a code review — that's wrong.

### Core Contract Files (check every sprint, every phase)

| File | Opus Reads For | Time |
|:-----|:--------------|:----|
| `tsconfig.base.json` | Path aliases — used in every `import from '@apnastack/*'` | 1 min |
| `.env.example` | Variable names — Zod schema keys must match exactly | 1 min |
| `package.json` (root) | Workspace names, script names | 30 sec |
| `turbo.json` | Pipeline task names — NestJS/app `package.json` must declare same keys | 30 sec |
| `docker/docker-compose.dev.yml` | Service ports — hardcoded in `DATABASE_URL`, `REDIS_URL` defaults | 30 sec |

**Total: ~4 minutes**

---

### Phase-Specific Additions

As the project grows, Opus adds these files to its check:

| Phase / Sprint(s) | Additional Contract Files | Why |
|:---|:---|:---|
| **S02+** (Auth exists) | `apps/api/src/modules/core/config/env.validation.ts` | Env schema is live — new vars must extend it, not duplicate |
| **S03+** (Prisma exists) | `packages/database/prisma/schema.prisma` | Confirms model names, field names, FK relations before adding new models |
| **S07+** (Event bus exists) | `packages/shared/src/events/event-bus.types.ts` | New events must be added to `EventRegistry` — no orphan emissions |
| **S09+** (WhatsApp live) | `apps/api/src/modules/whatsapp/whatsapp.module.ts` | Confirm service injection pattern before adding WA-dependent code |
| **S18+** (AI agents live) | `packages/shared/src/agents/agent-registry.ts` | New agent types must be registered — no unregistered agents |
| **S25+** (Orchestration live) | `apps/api/src/modules/orchestration/pipeline.types.ts` | Step types and executor interface — must match before adding new step handlers |
| **S36+** (Campaigns live) | `apps/api/src/modules/campaigns/campaign-orchestrator.types.ts` | Node types, trigger types — must match canvas builder expectations |

---

### Contract Check Prompt Template

When starting an Opus block, paste this prompt to Opus first:

```
Before you write any code, read these contract files and confirm:

1. tsconfig.base.json → what are the exact paths aliases?
2. .env.example → list all DATABASE_*, REDIS_*, S3_*, JWT_* variable names
3. package.json (root) → what are the workspace package names?
4. turbo.json → what pipeline task names must packages declare?
5. docker/docker-compose.dev.yml → what are the service ports?
[+ any phase-specific files listed in the AI Model Usage Guide]

Do NOT review code quality. Just confirm these interface values.
Then start Task [T2.1] without asking further questions.
```

---

### What a Bad Handoff Looks Like (avoid these)

| Bad Pattern | Risk | Fix |
|:---|:---|:---|
| Opus hardcodes `@prisma/client` path without checking tsconfig | Import fails at build time | Always read `tsconfig.base.json` first |
| Opus uses `process.env.DB_URL` instead of `DATABASE_URL` | App won't connect in Docker | Always read `.env.example` first |
| Opus creates `"db:push"` script but turbo.json has `"db:migrate"` | `pnpm db:migrate` silently does nothing | Always read `turbo.json` first |
| Opus maps Redis to port `6380` | Cache misses in Docker network | Always read `docker-compose.dev.yml` first |
| Opus adds a new domain event but skips `EventRegistry` | TypeScript error in all subscribers | Always read `event-bus.types.ts` (S07+) |

---

## Model Tags Legend (used in sprint files)

```
🔴 OPUS  — Use Claude Opus 4.6 (deep reasoning required)
🟢 SNNT  — Use Claude Sonnet 4.6 (fast execution, well-defined task)
🟡 FLEX  — Either model works; use Sonnet first, escalate if needed
```

---

## Complete Sprint Model Map (S01–S40)

> For **S36–S40**: Detailed per-task tables are embedded in each sprint file.  
> For **S01–S35**: Use the category-level guidance below + the Decision Framework above.

### Phase 0 — Foundation (S01–S02) | Opus ~35%

| Sprint | Tasks | 🔴 Opus Tasks | 🟢 Sonnet Tasks | Opus % | Key Opus Work |
|--------|-------|--------------|-----------------|--------|---------------|
| **S01** | 45 | ~14 | ~31 | 31% | T2.2 base Prisma schema, T2.3 RLS helpers, T3.2 NestJS module structure, T3.3 Zod env config, T3.6 CORS/helmet/rate-limit, T4.2 app router structure, T4.4–T4.4b design tokens, T5.1–T5.4 shared packages, T6.1 Docker Compose |
| **S02** | 40 | ~16 | ~24 | 40% | T1.1–T1.5 auth setup, T1.8 auth Prisma models, T2.1–T2.3 tenant middleware + RLS, T3.1–T3.5 RBAC system, T6.4–T6.7 security hardening |

**Sprint 01 Guidance**: Most tasks are scaffolding (🟢 Sonnet) — `npm init`, config files, component installs. Use Opus for: Prisma schema design, NestJS module structure, shared package architecture, Docker Compose orchestration.

**Sprint 02 Guidance**: Auth and multi-tenancy are security-critical → Opus for all auth services, JWT, RLS policies, RBAC guards. Sonnet handles: UI pages (login, register, profile), CRUD endpoints, tests.

---

### Phase 1 — CRM MVP (S03–S08) | Opus ~32%

| Sprint | Tasks | 🔴 Opus Tasks | 🟢 Sonnet Tasks | Opus % | Key Opus Work |
|--------|-------|--------------|-----------------|--------|---------------|
| **S03** | 39 | ~12 | ~27 | 31% | T1.1 Contact/Company models, T2.1–T2.4 custom attributes + JSONB, T3.1–T3.4 search engine + filters, T4.2–T4.3 import processor + dedup, T5.1–T5.3 merge + duplicate detection |
| **S04** | 46 | ~16 | ~30 | 35% | T1.1 Pipeline/Deal models, T2.1–T2.6 stage logic + deal velocity + conversion, T3.1–T3.6 analytics endpoints, T4.1 Kanban DnD architecture |
| **S05** | 38 | ~10 | ~28 | 26% | T1.1 Activity model polymorphic, T1.6 polymorphic linking, T2.2 reminder scheduler, T4.1 unified timeline aggregation, T3.2 FullCalendar integration |
| **S06** | 39 | ~14 | ~25 | 36% | T1.1 Email Prisma models, T1.3–T1.5 IMAP service + sync worker + threading, T2.1–T2.3 SMTP send + reply/forward, T3.1 auto-link engine, T4.2 template variable engine, T4.5–T4.6 tracking pixel + click tracking |
| **S07** | 35 | ~16 | ~19 | 46% | T1.1–T1.7 **entire engine core** (workflow models, event listener, trigger registry, condition evaluator, action executor), T2.1–T2.10 all action handlers, T3.1–T3.5 time-based triggers + scheduler |
| **S08** | 38 | ~10 | ~28 | 26% | T1.1 Dashboard model, T1.2 layout grid service, T3.1–T3.2 report model + query engine, T3.6 scheduled reports |

**Sprint 07 is the most Opus-heavy in Phase 1** — the workflow engine is pure architecture + complex logic. Nearly all backend tasks need Opus. UI tasks (T4.1–T4.6) and tests (T5.x) can use Sonnet.

---

### Phase 2 — Social & Marketing (S09–S12) | Opus ~37%

| Sprint | Tasks | 🔴 Opus Tasks | 🟢 Sonnet Tasks | Opus % | Key Opus Work |
|--------|-------|--------------|-----------------|--------|---------------|
| **S09** | 53 | ~20 | ~33 | 38% | Meta Cloud API integration, webhook verification, template message engine, conversation session manager, chatbot command router, unified inbox real-time (WebSocket) |
| **S09B** | 44 | ~15 | ~29 | 34% | React Flow canvas state management, flow execution engine, condition evaluator, AI flow generator (prompt engineering), flow version control |
| **S10** | 41 | ~14 | ~27 | 34% | Instagram DM Graph API, Facebook Messenger API, Meta webhook router, multi-platform conversation threading, unified inbox merge logic |
| **S11** | 35 | ~14 | ~21 | 40% | Campaign state machine, audience segmentation engine (AND/OR rules), BullMQ send queue + throttling, A/B testing service, drip campaign scheduler |
| **S12** | 35 | ~10 | ~25 | 29% | Cross-channel attribution model, ROI calculation engine, unified metric aggregation |

---

### Beta Sprints & Phase 3 — Bridge (S13–S14) | Opus ~38%

| Sprint | Tasks | 🔴 Opus Tasks | 🟢 Sonnet Tasks | Opus % | Key Opus Work |
|--------|-------|--------------|-----------------|--------|---------------|
| **Beta 1** | 11 | ~3 | ~8 | 27% | Feedback analysis, critical bug fixes |
| **S13** | 41 | ~16 | ~25 | 39% | Identity resolution engine, cross-channel lead scoring algorithm, 360° profile aggregation, behavioral trigger engine |
| **S14** | 36 | ~15 | ~21 | 42% | AI smart reply engine (prompt design), prediction models, RAG chatbot pipeline, intent classification |
| **Beta 2** | 12 | ~3 | ~9 | 25% | Scale testing, PMF validation |

---

### Phase 4 — Scale & Polish (S15–S17) | Opus ~40%

| Sprint | Tasks | 🔴 Opus Tasks | 🟢 Sonnet Tasks | Opus % | Key Opus Work |
|--------|-------|--------------|-----------------|--------|---------------|
| **S15** | 37 | ~14 | ~23 | 38% | OAuth2 provider implementation, API rate limiting + quota engine, webhook delivery system with retry, SDK architecture |
| **S16** | 39 | ~10 | ~29 | 26% | Service worker strategy, PWA manifest/install, push notification pipeline, offline-first data sync |
| **S17** | 53 | ~26 | ~27 | 49% | **Highest Opus % in project** — performance profiling, query optimization, security audit, penetration testing, Docker multi-stage builds, CI/CD pipeline, database scaling, Redis cluster config |

**Sprint 17 is the most Opus-heavy overall** — it's pure infrastructure and security. Almost every task requires deep reasoning.

---

### Phase 6 — AI Agents (S18–S21) | Opus ~44%

| Sprint | Tasks | 🔴 Opus Tasks | 🟢 Sonnet Tasks | Opus % | Key Opus Work |
|--------|-------|--------------|-----------------|--------|---------------|
| **S18** | 32 | ~16 | ~16 | 50% | Agent framework architecture, RAG pipeline (chunking, embedding, retrieval), guardrails engine, knowledge base indexing, vector search |
| **S19** | 28 | ~12 | ~16 | 43% | Support agent prompt chains, reply assistant context assembly, escalation logic, confidence scoring |
| **S20** | 24 | ~10 | ~14 | 42% | Sales agent pipeline, follow-up timing algorithm, multi-agent routing + orchestration, conflict resolution |
| **S21** | 30 | ~12 | ~18 | 40% | Insights agent aggregation queries, A/B testing for agent responses, agent analytics engine |

**Phase 6 has highest average Opus %** — AI agent work needs deep reasoning for prompts, pipelines, and multi-agent coordination.

---

### Phase 7 — SEO/AEO/GEO (S22–S24) | Opus ~35%

| Sprint | Tasks | 🔴 Opus Tasks | 🟢 Sonnet Tasks | Opus % | Key Opus Work |
|--------|-------|--------------|-----------------|--------|---------------|
| **S22** | 27 | ~10 | ~17 | 37% | Site audit crawler engine, keyword ranking algorithm, on-page optimization scoring |
| **S23** | 27 | ~9 | ~18 | 33% | JSON-LD schema generation engine, FAQ mining with NLP, GBP API integration |
| **S24** | 30 | ~10 | ~20 | 33% | AI citation monitor (web scraping + NLP), GEO optimization engine, unified search dashboard data aggregation |

---

### Phase 8 — AI Orchestration (S25–S28) | Opus ~45%

| Sprint | Tasks | 🔴 Opus Tasks | 🟢 Sonnet Tasks | Opus % | Key Opus Work |
|--------|-------|--------------|-----------------|--------|---------------|
| **S25** | 44 | ~22 | ~22 | 50% | Pipeline engine (state machine, step executors, retry/timeout), Prisma models, event emission, error recovery |
| **S26** | 40 | ~16 | ~24 | 40% | Lead qualification pipeline logic, support resolution pipeline, step handler implementations |
| **S27** | 41 | ~20 | ~21 | 49% | Campaign optimization pipeline, win-back pipeline, fan-out/fan-in execution, parallel step handling |
| **S28** | 38 | ~14 | ~24 | 37% | Custom pipeline builder (React Flow), pipeline execution dashboard, real-time status updates |

---

### Phase 9 — Automations Platform (S29–S35) | Opus ~33%

| Sprint | Tasks | 🔴 Opus Tasks | 🟢 Sonnet Tasks | Opus % | Key Opus Work |
|--------|-------|--------------|-----------------|--------|---------------|
| **S29** | 13 | ~3 | ~10 | 23% | Sidebar navigation architecture, routing structure |
| **S30** | 15 | ~3 | ~12 | 20% | Mostly CRUD + UI for workflow management |
| **S31** | 11 | ~3 | ~8 | 27% | Template data structure, deploy wizard logic |
| **S32** | 21 | ~9 | ~12 | 43% | 8+ node types (backend handlers), React Flow canvas state, node config panel architecture |
| **S33** | 12 | ~4 | ~8 | 33% | Execution log query engine, chart data aggregation |
| **S34** | 15 | ~4 | ~11 | 27% | RBAC for automations, audit log architecture |
| **S35** | 12 | ~6 | ~6 | 50% | AI suggestion engine, NL-to-workflow parser (prompt engineering), marketplace architecture, versioning system |

---

### Phase 10 — Campaign Orchestration (S36–S40) | Opus ~36%
*(Detailed per-task tables in each sprint file)*

| Sprint | Tasks | 🔴 Opus Tasks | 🟢 Sonnet Tasks | Opus % | Key Opus Work |
|--------|-------|--------------|-----------------|--------|---------------|
| **S36** | 28 | 7 | 21 | 25% | Prisma schemas, CampaignOrchestrator, BullMQ worker, trigger listener, canvas state, builder hook |
| **S37** | 24 | 7 | 17 | 29% | Backend handlers (channel send, wait-for-event, split, A/B, time window, fallback, personalization) |
| **S38** | 26 | 9 | 17 | 35% | ChannelRouter, delivery tracker, webhook handler, rate limiter, scheduler, funnel chart, A/B results, node overlay |
| **S39** | 25 | 9 | 16 | 36% | SmartTiming, AutoOptimizer, HealthScore, PersonalizationEngine, NL parser, Hindi support, batch AI, templates data |
| **S40** | 23 | 13 | 10 | 56% | 7 E2E tests, all performance work, monitoring, developer docs, rollback procedure |

---

### Grand Total — All 42 Sprints

| Metric | Value |
|--------|-------|
| **Total Sprints** | 42 |
| **Total Tasks** | ~1,374 |
| **Estimated Opus Tasks** | ~490 (~36%) |
| **Estimated Sonnet Tasks** | ~884 (~64%) |
| **Naive Cost (all Opus)** | 1,374 × 5 = **6,870 cost units** |
| **Optimized Cost** | (490 × 5) + (884 × 1) = **3,334 cost units** |
| **💰 Total Savings** | **~51% across entire project** |

---

### Top 5 Most Opus-Heavy Sprints (plan extra time & budget)

| Rank | Sprint | Opus % | Why |
|------|--------|--------|-----|
| 1 | S40 (Testing & Launch) | 56% | E2E tests + performance profiling |
| 2 | S18 (AI Foundation & RAG) | 50% | Agent framework + RAG pipeline |
| 3 | S25 (Orchestration Engine) | 50% | Pipeline state machine |
| 4 | S35 (AI & Advanced) | 50% | NL parser + AI suggestions |
| 5 | S17 (Scale & Security) | 49% | Infrastructure + security audit |

### Top 5 Most Sonnet-Friendly Sprints (fastest + cheapest)

| Rank | Sprint | Sonnet % | Why |
|------|--------|----------|-----|
| 1 | S30 (Workflows Management) | 80% | Pure CRUD + UI |
| 2 | S29 (Automations Foundation) | 77% | Sidebar + routing + shared components |
| 3 | S36 (Campaign Foundation) | 75% | Lots of UI scaffolding |
| 4 | Beta 2 (Growth Validation) | 75% | Testing + feedback |
| 5 | S31 (Templates Gallery) | 73% | Template UI + deploy wizard |

---

## Verification

- [x] Sprint Startup Protocol added ("READ THIS FIRST" section)
- [x] Complete Sprint Model Map for ALL 42 sprints (S01–S40)
- [x] Each sprint file (S36–S40) has detailed per-task model assignment table
- [x] Sprints S01–S35 have category-level Opus/Sonnet guidance + key Opus task IDs
- [x] Grand total: ~1,374 tasks mapped, ~51% cost savings
- [x] Top 5 Opus-heavy and Sonnet-friendly sprints identified
- [x] **v3.0: Universal Model Handoff Protocol** — Opus contract check before every Opus block
- [x] **v3.0: Step 3a** added to Sprint Startup Protocol (5-minute check, not code review)
- [x] **v3.0: Phase-specific additions table** — contract files grow as codebase grows (S02–S40)
- [x] **v3.0: Contract Check Prompt Template** — copy-paste prompt for every Opus start
- [x] **v3.0: Bad Handoff Patterns table** — documents exactly what goes wrong without the check
- [ ] No Opus task was incorrectly classified as Sonnet (quality risk)
- [ ] Template/boilerplate tasks default to Sonnet
- [ ] Statistical/algorithmic tasks always use Opus
- [x] Guide linked from master implementation plan (D25 in decision log)
