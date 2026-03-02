# 🤖 AI Model Usage Guide — Letterstack

> **Version**: 2.0 | **Date**: 2026-02-24 | **Applies To**: All Sprint Execution (S00–S23 + Beta Sprints)
> **Purpose**: Defines which Claude model to use for every type of task in the Letterstack build.
> Using the right model saves ~60% cost and ensures complexity matches capability.
> **Also read**: `Shared/Sprint_Startup_Protocol.md` — the step-by-step session startup script that uses this guide.
> **v2.0 Addition**: Universal Model Handoff Protocol — Opus does a targeted contract check of Sonnet's output before starting its own tasks

---

## ⚡ Sprint Startup Protocol — READ THIS FIRST

> **Before starting ANY sprint**, follow these 5 steps. This is your pre-flight checklist.

### Step 1: Open the Sprint File
```
Open: Letterstack_Implementation/Phase_X_[Name]/Sprint_XX_[Name].md
```

### Step 2: Check for Model Assignment
Use the **Sprint-by-Sprint Model Assignment** table below + the **Decision Framework** to classify each task as 🔴 or 🟢 as you go.

### Step 3: Plan Your Day in Model Blocks
```
┌─────────────────────────────────────────────────────────┐
│  DAILY EXECUTION PATTERN                                │
│                                                         │
│  🟢 SONNET BLOCK (morning — batch similar tasks)        │
│    → Type definitions, interfaces, Zod schemas          │
│    → UI component shells (all at once)                  │
│    → Config panels, forms, modals                       │
│    → Route registration, nav items                      │
│                                                         │
│  🔄 HANDOFF: SONNET → OPUS  (see Step 3a below)        │
│    → Opus reads contract files (~5 min, not 30)         │
│    → Confirms paths, ports, env vars, script names      │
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
| `tsconfig.json` | Path alias — `@/*` maps to `./*` (Next.js convention) |
| `.env.example` / `Shared/Environment_Setup.md` | Exact variable names — `DATABASE_URL`, `REDIS_URL`, `RESEND_API_KEY`, `AUTH_SECRET`, etc. |
| `package.json` (root) | Script names — `db:migrate`, `db:push`, `db:generate`, `db:studio`, `postinstall` |
| `docker-compose.yml` | Service ports — PostgreSQL `5432`, Redis `6379`, credentials |
| `next.config.ts` | Output mode (`standalone`), image remote patterns, any rewrites/redirects |

**Additional files added per phase** (see Universal Model Handoff Protocol section below)

**What Opus does NOT do during this check:**
- ❌ Review ESLint/Prettier config quality
- ❌ Re-examine README or docs
- ❌ Suggest changes to Sonnet's completed work
- ❌ Rewrite tailwind tokens or CSS
- ❌ Refactor working code it didn't write

**Why this is non-negotiable:**
Opus's tasks (Prisma schema, auth middleware, BullMQ workers, AI pipelines) directly reference variable names, port numbers, path aliases, and patterns that Sonnet created or that already exist. A mismatch discovered at runtime costs 2–4× more to fix than a 5-minute read prevents.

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

### 🔴 Claude Opus 4.6 — "The Architect"
**When to use**: Complex reasoning, multi-system design, security-critical code, novel algorithms

**Cost**: ~$15 / 1M input tokens | ~$75 / 1M output tokens
**Strengths**:
- Multi-step reasoning across many files
- Novel algorithm/architecture design
- Detecting subtle security flaws
- Designing complex state machines
- Writing effective AI system prompts
- Designing embedding/RAG pipelines

### 🟢 Claude Sonnet 4.6 — "The Builder"
**When to use**: Well-defined tasks, UI components, CRUD, types, docs, styling

**Cost**: ~$3 / 1M input tokens | ~$15 / 1M output tokens (5x cheaper)
**Strengths**:
- Executing clear specifications
- React/Next.js UI components
- Prisma CRUD operations + boilerplate
- TypeScript types/interfaces
- Tailwind CSS styling
- Unit test scaffolding
- Config file generation

---

## Decision Framework

```
Is the task...

SECURITY CRITICAL? (auth, payments, data exposure)
  → Yes → 🔴 OPUS

DESIGNING FROM SCRATCH? (new schema tables, system architecture, agent design)
  → Yes → 🔴 OPUS

WRITING AI PROMPTS? (system prompts, few-shot examples, embedding design)
  → Yes → 🔴 OPUS

MULTI-SERVICE INTEGRATION? (webhook handler + queue + DB + email in one flow)
  → Yes → 🔴 OPUS

COMPLEX STATE / ALGORITHM? (churn prediction, engagement scoring, A/B logic)
  → Yes → 🔴 OPUS

IMPLEMENTING SPECIFIED DESIGN? (given schema → build CRUD routes)
  → No ambiguity → 🟢 SONNET

UI COMPONENT / FORM? (dashboard card, stat widget, modal, form with zod)
  → 🟢 SONNET

PURE BOILERPLATE? (types, config, docs, simple hooks)
  → 🟢 SONNET

STYLING ONLY? (Tailwind layout, responsive, color changes)
  → 🟢 SONNET
```

---

## Task Category Reference

### 🔴 Always Opus 4.6

| Category | Example Tasks |
|----------|--------------|
| Database schema design | Add new model, define relations, migration strategy |
| Security-critical code | Auth middleware, payment webhook verification, HMAC checks |
| Complex business logic | Churn score algorithm, engagement tier bucketing, billing proration |
| AI prompt engineering | Subject optimizer prompt, content scoring rubric, agent system prompt |
| Multi-service orchestration | Send campaign → queue → worker → bounce handling → unsubscribe |
| RAG pipeline design | Chunking strategy, embedding model selection, retrieval logic |
| Agentic workflow design | Research agent tool definitions, state machine for multi-step flows |
| Performance architecture | Query optimization, N+1 detection, caching strategy |
| E2E test scenarios | Full user journey tests (complex) |

### 🟢 Always Sonnet 4.6

| Category | Example Tasks |
|----------|--------------|
| React UI components | Stat cards, charts, modals, sidebars, tooltips |
| CRUD API routes | GET /subscribers, POST /posts, DELETE /campaigns |
| Prisma query implementation | findMany with relations (given schema already designed) |
| TypeScript types | InferPrisma types, API response shapes, prop interfaces |
| Zod validation schemas | Request body validation, form schemas |
| React Hook Form setup | Form creation, field registration, submit handlers |
| Tailwind styling | Responsive layout, dark mode, color utilities |
| Simple hooks | useSubscriberCount, useCurrentUser, usePostPublisher |
| Loading/skeleton states | Shimmer cards, loading spinners, skeleton loaders |
| Email templates (React Email) | Transactional email layout/styling |
| Config files | next.config.ts, tailwind.config.ts, environment types |
| Mock/seed data | Prisma seed scripts, test fixtures |
| Documentation | JSDoc comments, README sections, CHANGELOG entries |
| Simple webhook handlers | Read payload → update DB (no complex orchestration) |

---

## Sprint-by-Sprint Model Assignment

### Phase 0 — Architecture Fixes ✅
| Phase | Opus % | Sonnet % | Notes |
|-------|--------|----------|-------|
| S00 | 60% | 40% | Schema changes, session design = Opus heavy |

### Phase 1 — Production Hardening
| Sprint | Opus % | Sonnet % | Opus Tasks | Sonnet Tasks |
|--------|--------|----------|-----------|--------------|
| S01 Email | 55% | 45% | Bounce webhook handler, HMAC verification, double opt-in flow | Email templates, unsubscribe page UI, compliance UI |
| S02 Infra | 50% | 50% | Redis rate limiter design, Sentry integrations, worker orchestration | Alert config, dashboard error display, retry UX |
| S03 Schema | 65% | 35% | Migration planning, GDPR data model, RLS design | Prisma seed scripts, select discipline updates, type exports |
| S04 CI/CD | 30% | 70% | GitHub Actions workflow design | Bash scripts, Dockerfile updates, secret management docs |

### Phase 2 — Feature Completeness
| Sprint | Opus % | Sonnet % | Opus Tasks | Sonnet Tasks |
|--------|--------|----------|-----------|--------------|
| S05 Analytics | 40% | 60% | Email tracking pixel logic, CTR aggregation query design | Chart components, stat cards, date range picker, export UI |
| S06 Growth | 60% | 40% | Referral reward algorithm, drip sequence engine, landing page builder logic | Referral link UI, invite flow screens, sequence editor UI |
| S07 Creator UX | 30% | 70% | Spam score algorithm | Preview iframe, autosave debounce, scheduler, UI polish |
| S08 Reader | 30% | 70% | Personalized feed ranking | Bookmark, streak, notification center, unified inbox UI |

### Phase 3 — Monetization
| Sprint | Opus % | Sonnet % | Opus Tasks | Sonnet Tasks |
|--------|--------|----------|-----------|--------------|
| S09 Tiers | 70% | 30% | Tier gating middleware, feature flag system, upgrade flow business logic | Pricing page UI, unlock modals, billing history table |
| S10 Paywall | 70% | 30% | Stripe webhook handler, subscription state machine, proration logic | Paywall UI gate component, upgrade CTA, billing portal |
| S11 Products | 50% | 50% | File download security, sponsorship matching algorithm | Product listing UI, upload flow, sponsorship submit form |

### Phase 4 — AI Engine
| Sprint | Opus % | Sonnet % | Opus Tasks | Sonnet Tasks |
|--------|--------|----------|-----------|--------------|
| S12 AI Writing Tools | 75% | 25% | Vercel AI SDK migration, subject optimizer prompt, content scoring rubric, AI quota design | Subject optimizer UI, score display, AI panel components |
| S13 Subscriber Intelligence | 55% | 45% | Engagement score algorithm, churn prediction rules, win-back trigger logic | Segment badges UI, risk column, subscriber-segments.tsx |
| S14 Send-Time + A/B Testing | 60% | 40% | Send-time optimizer algorithm, A/B split + winner selection logic | Smart send UI, A/B variant editor, results chart |

### Phase 5 — AI Platform
| Sprint | Opus % | Sonnet % | Opus Tasks | Sonnet Tasks |
|--------|--------|----------|-----------|--------------|
| S15 Semantic Search | 20% | 80% | pgvector schema + index design, hybrid search query design | Embedding generation job, search UI (semantic-search.tsx), search API |
| S16 RAG Write Like Me | 70% | 30% | RAG retrieval design, VoiceProfile extraction, Write Like Me prompt engineering | Write Like Me panel UI, voice profile card, editor integration |
| S17 Agentic Workflows | 60% | 40% | Series planner AI logic + JSON schema, digest generation pipeline design | Series planner UI, digest email template, settings UI |
| S18 Platform Intelligence | 50% | 50% | Trend detection algorithm, anonymized benchmarking design, growth recommendations prompt | Benchmark card UI, admin dashboard, growth recommendations UI |

### Phase 2B — Creator Presence
| Sprint | Opus % | Sonnet % | Opus Tasks | Sonnet Tasks |
|--------|--------|----------|-----------|--------------|
| S19 Contextual Cards | 30% | 70% | ContextualCard schema design, ctaUrl security validation | CRUD API routes, card UI components, card manager, tier gating |

### Phase 4B — Quick Read
| Sprint | Opus % | Sonnet % | Opus Tasks | Sonnet Tasks |
|--------|--------|----------|-----------|--------------|
| S20 Quick Read Core | 15% | 85% | PostSummary schema + TopicTag enum, summary worker edge cases | BullMQ summary worker, Quick Read UI, auto-tagger, creator editing |
| S21 Quick Read UX | 10% | 90% | GIN index on autoTags (performance) | Library integration, topic insights, digest email, trending page |

### Phase 6 — Distribution AI
| Sprint | Opus % | Sonnet % | Opus Tasks | Sonnet Tasks |
|--------|--------|----------|-----------|--------------|
| S22 Social LinkedIn | 5% | 95% | SocialConnection + SocialPost schema, AES-256-GCM crypto, security checklist | OAuth flow, AI social formatter, publish + schedule workers, dashboard |
| S23 Content Curator Agent | 40% | 60% | UserAIProvider BYOK schema, key-scrubbing logger, StyleProfile design, rate limits | BYOK settings UI, AI provider adapters, curator pipeline, agent panel |

### Beta Sprints
| Sprint | Opus % | Sonnet % | Notes |
|--------|--------|----------|-------|
| B01 Soft Launch | 10% | 90% | Mostly QA, feedback collection, P1 bug fixes |
| B02 Monetization Launch | 30% | 70% | Payment E2E testing, OWASP audit, launch prep |

---

## Cost Estimation

### Per Sprint Estimate (rough averages)
| Phase | Avg Tokens | Avg Cost |
|-------|-----------|---------|
| Phase 1 sprints | ~150K tokens | ~$8–$15 per sprint |
| Phase 2 sprints | ~200K tokens | ~$10–$20 per sprint |
| Phase 3 sprints | ~180K tokens | ~$10–$18 per sprint |
| Phase 4 sprints | ~250K tokens | ~$18–$30 per sprint |
| Phase 5 sprints | ~350K tokens | ~$25–$50 per sprint |

### Total Project Estimate
| Model | Tokens | Estimated Cost |
|-------|--------|---------------|
| All-Opus baseline | ~4M tokens | ~$350–400 |
| **Mixed (25% Opus)** | **~4M tokens** | **~$120–160** ✅ |

---

## Model Switching Protocol

When mid-task and complexity escalates:
1. **STOP** the current Sonnet session
2. **Extract** context: current schema, error message, what you're trying to achieve (max 500 words)
3. **Start** Opus session with that compressed context
4. **Opus runs contract check first** (Step 3a above) before writing any code
5. Opus completes the complex part → returns specification
6. **Resume** Sonnet for implementation of that specification

This avoids paying Opus rates for boilerplate that follows complex design.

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
   - Include current file paths that will be modified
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
  → Type definitions + Zod schemas
  → UI component shells (all components for the sprint)
  → Form components (React Hook Form + validation)
  → Route registration + sidebar nav items

Afternoon Block (Opus Focus):
  → Database schema design (new Prisma models)
  → Complex service logic (orchestration, algorithms)
  → Security-critical handlers (webhooks, auth, payments)
  → AI prompt engineering

Evening Block (Sonnet Batch):
  → API client fetch wrappers
  → Loading skeletons + empty states
  → Mock data + seed scripts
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

## Universal Model Handoff Protocol

> **Applies to**: Every sprint, every time Sonnet block ends and Opus block begins.
> **Time budget**: 5 minutes maximum. If it takes longer, Opus is doing a code review — that's wrong.

### Core Contract Files (check every sprint, every phase)

| File | Opus Reads For | Time |
|:-----|:--------------|:----|
| `tsconfig.json` | Path alias — `@/*` → `./*` used in every import | 30 sec |
| `.env.example` / `Shared/Environment_Setup.md` | Variable names — `DATABASE_URL`, `REDIS_URL`, `AUTH_SECRET`, `RESEND_API_KEY`, AI keys | 1 min |
| `package.json` (root) | Script names — `db:migrate`, `db:push`, `db:generate`, `db:studio` | 30 sec |
| `docker-compose.yml` | Service ports — PostgreSQL `5432`, Redis `6379`, container names, volume mounts | 30 sec |
| `next.config.ts` | Output `standalone`, image remotePatterns, any custom rewrites | 30 sec |

**Total: ~3 minutes**

---

### Phase-Specific Additions

As the project grows, Opus adds these files to its contract check:

| Phase / Sprint(s) | Additional Contract Files | Why |
|:---|:---|:---|
| **S00+** (Phase 0 done) | `prisma/schema.prisma` | Ground truth for all models — confirm model names, field names, FK relations before adding new models |
| **S00+** | `middleware.ts` | Auth redirect pattern — route protection rules, which paths are public vs protected |
| **S00+** | `lib/auth.ts` | NextAuth v5 config — session shape, provider list, JWT strategy, callback patterns |
| **S00+** | `lib/prisma.ts` | Singleton Prisma client — never create another instance |
| **S01+** (Email wired) | `lib/queue.ts` | BullMQ queue names, Redis connection pattern — new queues must follow same pattern |
| **S01+** | `lib/workers/email-campaign-worker.ts` | Worker structure — job type, retry config, error handling pattern |
| **S01+** | `lib/email.ts` | Email sending pattern — `RESEND_API_KEY`, `RESEND_FROM_EMAIL` env vars, send function signature |
| **S02+** (Infra hardened) | `lib/rate-limit.ts` | Rate limiting pattern — in-memory initially, Redis after S02 upgrade |
| **S03+** (Schema secured) | `Shared/Database_Schema_Evolution.md` | Migration log — check for conflicts before adding new migrations |
| **S05+** (Analytics live) | `lib/workers/` directory | All existing workers — naming pattern, export pattern, BullMQ job type definitions |
| **S09+** (Tiers live) | Tier gating in API routes | `SubscriptionTier` enum (FREE/PRO/BUSINESS), feature flag pattern, how routes check tier limits |
| **S12+** (AI SDK migrated) | `lib/ai.ts` | AI provider pattern — raw fetch → Vercel AI SDK migration, multi-provider support, env vars per provider |
| **S15+** (Semantic Search) | pgvector setup in schema | Embedding dimensions, `@@index` with `ops`, vector similarity query pattern |
| **S19+** (Contextual Cards) | `app/api/cards/route.ts` | Tier validation pattern, URL sanitization pattern — new API routes should follow same auth + validation approach |
| **S20+** (Quick Read) | `lib/workers/summary-worker.ts` | AI summarization pipeline pattern — job shape, retry config, prompt structure |
| **S22+** (Social LinkedIn) | `lib/crypto.ts` | Token encryption pattern — how OAuth tokens are encrypted/decrypted at rest |

---

### Contract Check Prompt Template

When starting an Opus block, paste this prompt to Opus first:

```
Before you write any code, read these contract files and confirm:

1. tsconfig.json → what is the path alias? (should be @/* → ./*)
2. .env.example / Shared/Environment_Setup.md → list all DATABASE_*, REDIS_*, AUTH_*, RESEND_*, STRIPE_*, AI provider variable names
3. package.json → what are the script names for db operations?
4. docker-compose.yml → what are the service ports and container names?
5. next.config.ts → what is the output mode? Any custom config?
6. prisma/schema.prisma → what models exist? What enums?
7. middleware.ts → what routes are protected?
8. lib/auth.ts → what is the session shape?
[+ any phase-specific files listed in the AI Model Usage Guide]

Do NOT review code quality. Just confirm these interface values.
Then start Task [TX.X] without asking further questions.
```

---

### What a Bad Handoff Looks Like (avoid these)

| Bad Pattern | Risk | Fix |
|:---|:---|:---|
| Opus imports `@/server/db` instead of `@/lib/prisma` | Import fails at build time | Always read `tsconfig.json` + check `lib/prisma.ts` |
| Opus uses `process.env.DB_URL` instead of `DATABASE_URL` | App won't connect to PostgreSQL | Always read `.env.example` first |
| Opus creates `"db:seed"` script but package.json has `"db:push"` | Script not found | Always read `package.json` scripts first |
| Opus maps Redis to port `6380` but docker-compose uses `6379` | Queue jobs silently fail | Always read `docker-compose.yml` first |
| Opus uses `auth()` directly instead of `getSession()` | Bypasses memoized session cache | Always read `lib/session-cache.ts` pattern |
| Opus creates new Prisma client instance instead of importing singleton | Multiple DB connections, connection pool exhaustion | Always read `lib/prisma.ts` first |
| Opus adds Prisma model without checking existing schema | Duplicate model names, broken relations | Always read `prisma/schema.prisma` first |
| Opus hardcodes tier check instead of following tier gating pattern | Inconsistent enforcement across routes | Always read existing tier-gated route (S09+) |
| Opus uses raw `fetch()` for AI after Vercel AI SDK migration | Loses streaming, tool calling, provider abstraction | Always read `lib/ai.ts` current state (S12+) |
| Opus creates BullMQ queue with different Redis config | Queue connects to wrong Redis, jobs lost | Always read `lib/queue.ts` connection pattern |

---

## Model Tags Legend (used in sprint files)

```
🔴 OPUS  — Use Claude Opus 4.6 (deep reasoning required)
🟢 SNNT  — Use Claude Sonnet 4.6 (fast execution, well-defined task)
🟡 FLEX  — Either model works; use Sonnet first, escalate if needed
```
