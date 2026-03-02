# Sprint Startup Protocol — Letterstack

> **Purpose**: Run this EVERY TIME you start a sprint, start a new AI session, or resume work after a break.
> **Time required**: ~10 minutes to complete before writing any code.
> **Non-negotiable**: No code is written until Steps 1–4 are complete.

---

## Step 1 — Load Core Context Files

Share these files with your AI session before anything else:

| File | Why |
|------|-----|
| `00_MASTER_IMPLEMENTATION_PLAN.md` | Full project map + methodology |
| `Shared/Codebase_Audit.md` | Living truth of what's built, broken, missing |
| `Shared/Sprint_Startup_Protocol.md` | This file |
| `AI_Model_Usage_Guide.md` | Which model to use per task |
| The sprint file you're working on | Day-by-day checklist |

**AI session prompt template:**
```
I'm building Letterstack — an AI-native newsletter platform.
This is an EXISTING codebase, not a greenfield build.
Read these files first: [attach above files]
I'm starting Sprint [XX]. Follow the Audit → Wire → Upgrade → Build methodology.
Ask me if anything is unclear before writing code.
```

---

## Step 2 — Pre-Sprint Audit (Fill In Before Any Code)

Run through the audit table at the top of the sprint file. For each feature in the sprint:

```
1. Search the codebase: does this already exist?
   - grep/file search for related keywords
   - Check prisma/schema.prisma for model existence
   - Check app/api/ for existing routes
   - Check components/ for existing UI

2. Classify each feature:
   ✅ SKIP   — exists and works correctly
   🔌 WIRE   — exists but not connected (e.g. BullMQ worker never called)
   🔧 UPGRADE — exists but broken or limited (e.g. in-memory rate-limiter)
   🆕 BUILD  — does not exist at all
```

**Key files to always check before a sprint:**
- `prisma/schema.prisma` — ground truth for all data models
- `lib/queue.ts` — existing BullMQ/ioredis setup
- `lib/workers/` — existing background jobs
- `lib/rate-limit.ts` — existing rate limiting (in-memory until Sprint 02)
- `lib/email.ts` — email sending (raw HTML until Sprint 01)
- `lib/ai.ts` — AI calls (raw fetch until Sprint 12)
- `app/api/` — existing API routes

---

## Step 3 — Model Selection

### Quick Decision Rule

```
Is this task...

SECURITY CRITICAL? (auth, payments, webhooks, data access)
  → 🔴 OPUS

DESIGNING FROM SCRATCH? (new schema, system architecture, algorithm)
  → 🔴 OPUS

WRITING AN AI PROMPT? (system prompt, scoring rubric, few-shot examples)
  → 🔴 OPUS

MULTI-SERVICE INTEGRATION? (queue + DB + email + webhook in one flow)
  → 🔴 OPUS

COMPLEX ALGORITHM? (churn scoring, engagement tiers, A/B split logic)
  → 🔴 OPUS

BUILDING UI FROM SPEC? (dashboard card, modal, stat widget)
  → 🟢 SONNET

CRUD API FROM KNOWN SCHEMA? (GET /subscribers, POST /campaigns)
  → 🟢 SONNET

BOILERPLATE? (TypeScript types, Zod schemas, config files, docs)
  → 🟢 SONNET

STYLING ONLY? (Tailwind layout, responsive, colors)
  → 🟢 SONNET
```

### Step 3a: Model Handoff — Opus Contract Check

> **REQUIRED** every time you switch from Sonnet → Opus within a sprint.
> Full protocol documented in `AI_Model_Usage_Guide.md` → "Universal Model Handoff Protocol" section.

**Quick summary**: Before Opus writes a single line of code, it reads 5 core contract files + any phase-specific additions:

| File | Confirms |
|:---|:---|
| `tsconfig.json` | Path alias `@/*` → `./*` |
| `.env.example` / `Shared/Environment_Setup.md` | Exact env variable names |
| `package.json` | Script names (`db:migrate`, `db:push`, etc.) |
| `docker-compose.yml` | Service ports (5432, 6379) |
| `next.config.ts` | Output mode, image patterns |
| `prisma/schema.prisma` | Existing models, enums, relations |
| `middleware.ts` | Route protection pattern |
| `lib/auth.ts` | Session shape, auth pattern |

**Time budget**: ~5 minutes. If it takes longer, Opus is doing a code review — that's wrong.

**Phase-specific additions grow as sprints progress** — see `AI_Model_Usage_Guide.md` for the full table (S01+ adds queue/worker files, S09+ adds tier gating, S12+ adds AI SDK, S19+ adds cards API pattern, etc.).

### Per-Sprint Model Split Reference

| Sprint | Opus % | Sonnet % | Use Opus For | Use Sonnet For |
|--------|--------|----------|--------------|----------------|
| **S00** Architecture | 60% | 40% | Schema design, session architecture | Boilerplate fixes, type exports |
| **S01** Email | 55% | 45% | Bounce webhook + HMAC, BullMQ wiring, queue flow | Email templates, unsubscribe UI |
| **S02** Infrastructure | 50% | 50% | Redis rate-limiter design, Sentry integration, worker retry | Alert config, error display UI |
| **S03** Schema/Auth | 65% | 35% | Migration planning, GDPR model, IDOR authz design | Prisma seed, select discipline, type exports |
| **S04** CI/CD | 30% | 70% | GitHub Actions workflow design, staging gate definition | YAML scripts, Dockerfile, docs |
| **S05** Analytics | 40% | 60% | Tracking pixel logic, CTR aggregation queries | Chart components, stat cards, date picker |
| **S06** Growth Tools | 60% | 40% | Referral algorithm, drip sequence engine | Invite flow UI, sequence editor UI |
| **S07** Creator UX | 30% | 70% | Spam score algorithm | Preview iframe, autosave hook, scheduler UI |
| **S08** Reader UX | 30% | 70% | Personalized feed ranking | Bookmarks, streaks, notification center UI |
| **S09** Tier Enforcement | 70% | 30% | Tier gating middleware, feature flag system, upgrade flow logic | Pricing page UI, upgrade modal |
| **S10** Stripe Webhook | 70% | 30% | Stripe webhook handler, subscription state machine | Billing portal UI, revenue dashboard |
| **S11** Downloads | 50% | 50% | Signed URL security, sponsorship matching | Product listing UI, upload flow |
| **S12** AI Writing | 75% | 25% | Subject optimizer prompt, scoring rubric, AI pipeline design | Subject optimizer UI, score display |
| **S13** Subscriber Intel | 55% | 45% | Engagement score algorithm, churn prediction, win-back logic | Segment badges UI, risk column |
| **S14** Send-Time / A/B | 60% | 40% | Send-time ML design, A/B split algorithm, winner selection | Smart send UI, A/B results chart |
| **S15** Semantic Search | 20% | 80% | pgvector schema + index design | Embedding job, search UI, search API |
| **S16** RAG / Write Like Me | 70% | 30% | RAG retrieval design, VoiceProfile extraction, prompt engineering | Write Like Me UI panel, voice profile card |
| **S17** Agentic Workflows | 60% | 40% | Series planner AI logic, digest generation pipeline | Series planner UI, digest settings |
| **S18** Platform Intel | 50% | 50% | Trend detection algorithm, benchmarking design, recommendations prompt | Benchmark card UI, admin dashboard |

---

## Step 4 — Sprint Gate Check

Before starting Day 1 tasks, verify all prerequisites:

```
□ Previous sprint's "Definition of Done" items are all checked
□ npx prisma generate runs without errors
□ npm run build passes (zero TypeScript errors) from the previous sprint
□ No uncommitted schema changes in prisma/schema.prisma
□ Required environment variables are set (see Shared/Environment_Setup.md)
```

If any gate item fails → fix it BEFORE starting the new sprint.

---

## Step 5 — Task Execution Checklist (Per Task)

For every task in the sprint checklist:

```
1. AUDIT      → Does this already exist? (search codebase)
2. CLASSIFY   → SKIP / WIRE / UPGRADE / BUILD?
3. SELECT     → Which model? (use Step 3 table above)
4. CONTEXT    → What files does the model need to read first?
5. IMPLEMENT  → Write the code
6. VERIFY     → Does npm run build still pass?
7. MARK       → Check off [x] in sprint file
```

---

## Step 6 — End-of-Sprint Checklist

Before marking a sprint COMPLETE:

```
□ All sprint checklist items marked [x]
□ npm run build — zero TypeScript errors
□ npx prisma generate — no errors
□ All new Prisma migrations committed
□ Shared/Database_Schema_Evolution.md updated with new fields/models
□ No hardcoded secrets or credentials in code
□ Sentry (after Sprint 02) shows no new P0/P1 errors
□ "Definition of Done" items at bottom of sprint — all checked
```

---

## Model Switching Protocol

When mid-task and complexity exceeds what Sonnet can handle:

1. **STOP** the Sonnet session
2. **Extract** a compressed context: the schema section, error message, what you're trying to achieve (max 500 words)
3. **Start** Opus session with that compressed context
4. **Opus runs contract check first** (Step 3a above) — reads core + phase-specific contract files before writing any code
5. Opus completes the DESIGN / architecture part → returns a specification
6. **Resume** Sonnet to implement that specification

This avoids paying Opus rates for mechanical implementation work while ensuring Opus is always aligned with the project's current state.

---

## Quick Reference: What Exists vs What Doesn't

*For details see `Shared/Codebase_Audit.md`*

### Already Built — Do Not Rebuild
- Subscriber model + status enum (ACTIVE/UNSUBSCRIBED/BOUNCED/COMPLAINED)
- EmailCampaign CRUD + `/schedule` + `/test` routes
- BullMQ queue (`lib/queue.ts`) + campaign worker (not yet wired to send route)
- SubscriberEngagement model (opened, clicked, linksClicked, openedAt, clickedAt)
- Product / Order / Discount models
- SubscriptionTier enum on User (FREE/PRO/BUSINESS)
- Post.isPaidContent + Post.scheduledAt
- /api/subscribe with rate limiting + verification email
- /api/monetize/ (products, orders, discounts)
- lib/rate-limit.ts (in-memory, needs Redis upgrade in S02)
- components/notification-bell.tsx (stub, needs backend in S08)
- lib/verification.ts, lib/session-cache.ts

### Missing — Must Build
- PENDING status in SubscriberStatus enum
- unsubscribeToken on Subscriber (needed S01)
- Redis rate limiting (S02)
- lib/authz.ts — IDOR protection helpers (S03)
- Notification DB model (S08)
- Bookmark + ReadingStreak models (S08)
- ReferralCode + Drip sequence models (S06)
- Email tracking pixel + click redirect endpoints (S05)
- Analytics charts (S05)
- Stripe webhook handler (S10)
- Tier enforcement + PaywallGate (S09)
- lib/storage.ts for signed downloads (S11)
- All Phase 4 AI features (S12–S14)
- All Phase 5 platform features (S15–S18)
