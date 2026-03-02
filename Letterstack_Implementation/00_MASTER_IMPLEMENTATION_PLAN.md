# 🏗️ Letterstack — Master Implementation Plan

> **Version**: 3.0 | **Last Updated**: 2026-02-25 | **Status**: Active — All 24 Sprints + 2 New Phases Specced ✅ + Codebase Audit Complete
> **Purpose**: THE portable reference file. If you switch to a new AI session, give it THIS file + the folder it lives in. It contains everything needed to continue building Letterstack from any checkpoint.
> **IMPORTANT**: This is an EXISTING codebase. Read `Shared/Codebase_Audit.md` before any sprint. Use Audit → Wire → Upgrade → Build methodology.

---

## � CRITICAL: Execution Methodology (Read Before Any Sprint)

### This is an Existing Codebase — NOT a Greenfield Build

Letterstack already has substantial code. Every sprint starts with a **Pre-Sprint Audit** to understand what already exists. The audit prevents rebuilding working code, conflicting with existing schema fields, and ignoring partial implementations.

### The Audit → Wire → Upgrade → Build Decision Tree

| Status Found in Codebase | Required Action |
|--------------------------|----------------|
| **Fully built and working** | SKIP — confirm via audit, do not touch |
| **Built but not wired** | WIRE — connect existing code to the right endpoint/trigger |
| **Built but broken/limited** | UPGRADE — modify the existing implementation |
| **Not built at all** | BUILD — create from scratch using standard patterns |

### Pre-Sprint Audit Protocol
1. Read `Shared/Codebase_Audit.md` — living audit of what exists
2. For each sprint task: search the codebase before writing any code
3. Fill in the Pre-Sprint Audit table at the top of the sprint file
4. Only then proceed to the day-by-day checklist

### Key Existing Infrastructure (Do Not Rebuild)

| Infrastructure | Location | Sprint That Wires/Upgrades It |
|---------------|---------|------------------------------|
| BullMQ queue | `lib/queue.ts` | Sprint 01 (wire to campaign send) |
| Email campaign worker | `lib/workers/email-campaign-worker.ts` | Sprint 01 |
| Rate limiter (in-memory, needs Redis) | `lib/rate-limit.ts` | Sprint 02 (upgrade to Redis) |
| SubscriberEngagement model | `prisma/schema.prisma` | Sprint 05 (add tracking endpoints) |
| Campaign CRUD + schedule/test routes | `app/api/campaigns/` | Sprint 07 (add UI) |
| Product/Order/Discount models | `prisma/schema.prisma` | Sprint 11 (download flow) |
| SubscriptionTier on User | `prisma/schema.prisma` | Sprint 09 (add enforcement) |
| notification-bell.tsx (stub) | `components/notification-bell.tsx` | Sprint 08 (build backend) |
| lib/ai.ts (raw fetch, not SDK) | `lib/ai.ts` | Sprint 12 (Vercel AI SDK migration) |

---

## �📋 How to Use This Document

### For Continuing on a New AI Session
1. Share `Shared/Sprint_Startup_Protocol.md` with the new session — **this is the start script**
2. Share this file (`00_MASTER_IMPLEMENTATION_PLAN.md`) for full project context
3. Share `Shared/Codebase_Audit.md` — what's built vs what's missing
4. Share `AI_Model_Usage_Guide.md` — which model to use per task
5. Tell it: *"Continue from Sprint [X], Task [Y] — follow the Sprint Startup Protocol"*
6. Share the relevant sprint file for that phase

### For Tracking Progress
- Each sprint file has `[ ]`, `[/]`, `[x]` checkboxes
- `[ ]` = not started | `[/]` = in progress | `[x]` = complete
- Update status header in each sprint file as you go

### Complete Sprint Execution Order (All 24 Sprints)

```
Phase 0:   S00 → (Architecture Fixes)
Phase 1:   S01 → S02 → S03 → S04
Phase 2:   S05 → S06 → S07 → S08
Phase 2B:  S19 ← (Contextual Cards) ← INSERT HERE before Beta Sprint 01
Beta 01:   B01 → (Soft Launch)
Phase 3:   S09 → S10 → S11 → TS ← (Testing Strategy — 6 days)
Beta 02:   B02 → (Monetization Launch)
Phase 4:   S12 → S13 → S14
Phase 4B:  S20 → S21 ← (Quick Read Core + UX) ← INSERT HERE before Phase 5
Phase 5:   S15 → S16 → S17 → S18
Phase 6:   S22 → S23 ← (LinkedIn + Content Curator Agent) ← After Phase 5
```

> **Note on Phase 2B (S19)**: Can be done in parallel with any Phase 2 sprint. It's a standalone feature (new model + UI) with no dependencies on S05-S08. The earlier it ships, the sooner creators have cards live during soft launch.

> **Note on Phase 4B (S20, S21)**: PostSummary requires BullMQ (Sprint 01 ✅) and Claude AI (Sprint 12). Do NOT start S20 before S12 is complete.

> **Note on Phase 6 (S22, S23)**: LinkedIn OAuth requires `lib/crypto.ts` (Sprint 22, Day 1). Sprint 23 (BYOK) reuses `lib/crypto.ts` from Sprint 22. Do Sprint 22 before Sprint 23.

> **Note on Testing Strategy (TS)**: Inserted after Sprint 11. Covers the ENTIRE project — all 96 API routes, 39 models, 22+ lib files across all phases. 8-day sprint: unit (Vitest) + integration (Vitest + test DB) + E2E (Playwright). Supersedes Sprint 04 Day 1. Must complete before Beta Sprint 02. See `Shared/TESTING_STRATEGY.md`.

---

## 🗂️ Implementation Folder Structure

```
📁 Letterstack_Implementation/
│
├── 00_MASTER_IMPLEMENTATION_PLAN.md              ← THIS FILE (portable reference)
├── AI_Model_Usage_Guide.md                        ← Opus 4.6 vs Sonnet 4.6 task mapping
├── VERSIONS.md                                    ← Pinned dependency versions
│
├── 📁 Phase_0_Architecture_Fixes/                 ← COMPLETE ✅
│   └── Sprint_00_Architecture_Fixes.md            ← 9 critical fixes — already executed
│
├── 📁 Phase_1_Production_Hardening/               ← Make launch-ready
│   ├── Sprint_01_Email_Deliverability.md          ← Wire BullMQ, PENDING status, Resend webhook, React Email
│   ├── Sprint_02_Infrastructure_Reliability.md    ← Upgrade rate-limit to Redis, Sentry, worker retry
│   ├── Sprint_03_Schema_Auth_Security.md          ← lib/authz.ts, GDPR, security headers
│   └── Sprint_04_CI_CD_Pipeline.md                ← GitHub Actions, Vitest, husky, staging
│
├── 📁 Phase_2_Feature_Completeness/               ← Match Beehiiv baseline
│   ├── Sprint_05_Creator_Analytics.md             ← Tracking pixel, SubscriberSnapshot, recharts
│   ├── Sprint_06_Audience_Growth_Tools.md         ← Referrals, landing pages, drip sequences
│   ├── Sprint_07_Creator_UX_Polish.md             ← Spam score, schedule picker (wire existing), autosave
│   └── Sprint_08_Reader_Experience.md             ← Build Notification backend (bell stub exists), bookmarks
│
├── Beta_Sprint_01_Soft_Launch.md                  ← 10 real creators — collect feedback
│
├── 📁 Phase_3_Monetization/                       ← Turn on revenue
│   ├── Sprint_09_Subscription_Tier_Enforcement.md ← lib/features.ts, PaywallGate, UpgradeCTA
│   ├── Sprint_10_Payments_Stripe_Webhook.md       ← Full Stripe lifecycle, WebhookEvent idempotency
│   └── Sprint_11_Downloads_Sponsorships.md        ← lib/storage.ts, signed URLs, sponsorship schema
│
├── 📁 Shared/
│   └── TESTING_STRATEGY.md                        ← ★ Project-wide testing strategy (Vitest + Playwright)
│                                                     Covers ALL phases: auth, posts, campaigns, payments, downloads, sponsorships, analytics, AI
│
├── Beta_Sprint_02_Monetization_Launch.md          ← Monetization QA gate + load test
│
├── 📁 Phase_4_AI_Engine/                          ← First moat vs Beehiiv/Substack
│   ├── Sprint_12_AI_Writing_Tools.md              ← Vercel AI SDK migration, subject optimizer, content scoring
│   ├── Sprint_13_Subscriber_Intelligence.md       ← Engagement scoring, churn prediction, win-back campaigns
│   └── Sprint_14_Send_Time_AB_Testing.md          ← Optimal send-time per subscriber, A/B subject testing
│
├── 📁 Phase_5_AI_Platform/                        ← Full AI-Native Creator OS
│   ├── Sprint_15_Semantic_Search.md               ← pgvector, PostEmbedding, cosine search
│   ├── Sprint_16_RAG_Write_Like_Me.md             ← VoiceProfile, RAG retrieval, Write Like Me
│   ├── Sprint_17_Agentic_Workflows.md             ← PostSeries planner, weekly digest generation
│   └── Sprint_18_Platform_Intelligence.md         ← Trend detection, benchmarking, growth recs
│
├── 📁 Phase_2B_Creator_Presence/                  ← ★ NEW — Execute after Sprint 08, before Beta Sprint 01
│   └── Sprint_19_Contextual_Cards.md              ← Dynamic creator cards: MENTORSHIP/PROJECT/OPEN_TO_WORK/PRODUCT
│                                                     Industry ref: Topmate, LinkedIn Featured, Substack bio
│
├── 📁 Phase_4B_Quick_Read/                        ← ★ NEW — Execute after Sprint 14, before Phase 5
│   ├── Sprint_20_Quick_Read_Core.md               ← AI summaries on publish, PostSummary model, Explore cards, auto-tagging
│   │                                                Industry ref: Inshorts, Morning Brew, TLDR.tech, Apple News Key Points
│   └── Sprint_21_Quick_Read_UX.md                 ← Inbox toggle, cross-newsletter insights, topic trends, personalization
│                                                     Industry ref: Artifact (cross-publication clustering), Reddit TL;DR
│
├── 📁 Phase_6_Distribution_AI/                    ← ★ NEW — Execute after Phase 5 / Beta Sprint 02
│   ├── Sprint_22_Social_LinkedIn.md               ← LinkedIn OAuth PKCE, AI reformatter, BullMQ publish queue
│   │                                                Industry ref: Buffer scheduling, Beehiiv cross-post, AES-256 token storage
│   │                                                NOTE: X/Twitter EXCLUDED — $100/mo API cost, add as PRO gate later
│   └── Sprint_23_Content_Curator_Agent.md         ← BYOK (encrypted key storage), multi-provider client, 5-step self-correction
│                                                     Industry ref: Jasper brand voice, Copy.ai workflows, Writesonic self-edit
│
└── 📁 Shared/
    ├── Sprint_Startup_Protocol.md                ← START HERE every session — full startup + model selection
    ├── Codebase_Audit.md                          ← CRITICAL: What's built vs not built (living doc)
    ├── Code_Style_Guide.md                        ← Naming conventions, patterns, rules
    ├── Database_Schema_Evolution.md               ← Migration log per sprint
    ├── Environment_Setup.md                       ← .env template, local dev, Docker
    └── Risk_Mitigations.md                        ← Known risks per phase + mitigation
```

---

## 🎯 Project Overview

### What We're Building
**Letterstack** — An AI-Native Newsletter Creator OS for Indian and global creators, rivaling Substack + Beehiiv at a fraction of the cost, with an AI layer no competitor has.

### Core Differentiator Stack
| Layer | Differentiator |
|---|---|
| **India-first** | Razorpay + UPI payments, INR pricing, Indian creator UX |
| **Ecosystem** | Jobs board + Mentorship + Chat built-in — no competitor has this |
| **AI** | Audience churn prediction, semantic search, "Ask my newsletter" RAG chat |
| **Agents** | Research → Draft → Publish → Repurpose — full content automation loop |
| **Quick Read** | First newsletter platform with native AI quick-read mode — Beehiiv/Substack/Ghost have nothing |
| **Social Distribution** | AI-powered LinkedIn reformatter — turns newsletter into optimized LinkedIn post in 1 click |
| **BYOK Agent** | Self-correcting 5-step pipeline + Bring Your Own Key — no competitor has this |

### Competitive Benchmarks
| Feature | Substack | Beehiiv | Ghost | **Letterstack Target** |
|---|---|---|---|---|
| AI writing | Basic | Basic | None | Advanced + Streaming |
| Audience analytics | None | ✅ Strong | Limited | Match + add churn AI |
| Referral program | None | ✅ | None | ✅ Phase 2 |
| Subscription tiers | ✅ | ✅ | ✅ | ✅ Phase 3 |
| Semantic search | ❌ | ❌ | ❌ | ✅ Phase 5 (moat) |
| RAG subscriber chat | ❌ | ❌ | ❌ | ✅ Phase 5 (moat) |
| Multi-step AI agents | ❌ | ❌ | ❌ | ✅ Phase 5 (moat) |
| India payments | ❌ | ❌ | ❌ | ✅ Already built |
| Jobs + Mentorship | ❌ | ❌ | ❌ | ✅ Already built |
| **Quick Read mode** | ❌ | ❌ | ❌ | ✅ Phase 4B (differentiator) |
| **Contextual Cards** | Partial | ❌ | ❌ | ✅ Phase 2B (Topmate-style) |
| **Social cross-posting** | ❌ | Partial | ❌ | ✅ Phase 6 (AI reformatter) |
| **Self-correcting agent** | ❌ | ❌ | ❌ | ✅ Phase 6 (5-step pipeline) |
| **BYOK AI keys** | ❌ | ❌ | ❌ | ✅ Phase 6 (Sprint 23) |

---

## 🛠️ Current Tech Stack

```
Frontend:    Next.js 15 App Router + React 19 + TypeScript (strict)
Styling:     Tailwind CSS + Radix UI + shadcn/ui
Database:    PostgreSQL + Prisma 6.1
Auth:        NextAuth v5 (JWT, Google/GitHub/Credentials)
Email:       Resend API
Payments:    Stripe + Razorpay
Queue:       BullMQ + ioredis (wired ✅ Phase 1 workers to deploy)
AI:          Raw fetch → lib/ai.ts (OpenAI/Gemini/Azure) — Phase 5 upgrade to Vercel AI SDK
Editor:      Tiptap rich text
State:       Zustand (installed, not structured)
Hosting:     Docker-ready (output: standalone)
```

---

## 📊 Sprint Progress Tracker

### Phase 0 — Architecture Fixes
| Sprint | Title | Status | Duration |
|--------|-------|--------|----------|
| S00 | Architecture Fixes | ✅ COMPLETE | 1 session |

### Phase 1 — Production Hardening
| Sprint | Title | Status | Duration |
|--------|-------|--------|----------|
| S01 | Email Deliverability & Compliance | ✅ COMPLETE | 1 week |
| S02 | Infrastructure Reliability | ⬜ NOT STARTED | 1 week |
| S03 | Schema, Auth & Security | ✅ COMPLETE | 1 week |
| S04 | CI/CD Pipeline | ⬜ NOT STARTED | 1 week |

### Phase 2 — Feature Completeness
| Sprint | Title | Status | Duration |
|--------|-------|--------|----------|
| S05 | Creator Analytics | ✅ COMPLETE | 2 weeks |
| S06 | Audience Growth Tools | ⬜ NOT STARTED | 2 weeks |
| S07 | Creator UX Polish | ⬜ NOT STARTED | 1 week |
| S08 | Reader Experience | ⬜ NOT STARTED | 1 week |

### Beta Sprint 01 — Soft Launch
| Sprint | Title | Status |
|--------|-------|--------|
| B01 | Soft Launch (10 creators) | ⬜ NOT STARTED |

### Phase 3 — Monetization
| Sprint | Title | Status | Duration |
|--------|-------|--------|----------|
| S09 | Subscription Tiers & Gating | ⬜ NOT STARTED | 2 weeks |
| S10 | Creator Paywall (Paid Posts) | ⬜ NOT STARTED | 1 week |
| S11 | Digital Products & Sponsorships | ⬜ NOT STARTED | 1 week |

### Beta Sprint 02 — Growth Validation
| Sprint | Title | Status |
|--------|-------|--------|
| B02 | Growth Validation (50 creators) | ⬜ NOT STARTED |

### Phase 4 — AI Intelligence
| Sprint | Title | Status | Duration |
|--------|-------|--------|----------|
| S12 | Content Intelligence | ⬜ NOT STARTED | 2 weeks |
| S13 | Audience Intelligence | ⬜ NOT STARTED | 2 weeks |
| S14 | AI Usage & Monetization | ⬜ NOT STARTED | 1 week |

### Phase 5 — AI Platform Moat
| Sprint | Title | Status | Duration |
|--------|-------|--------|----------|
| S15 | Vercel AI SDK Migration | ⬜ NOT STARTED | 1 week |
| S16 | RAG & Semantic Layer | ⬜ NOT STARTED | 2 weeks |
| S17 | Agentic Workflows | ⬜ NOT STARTED | 3 weeks |
| S18 | Distribution Intelligence | ⬜ NOT STARTED | 2 weeks |

### Phase 2B — Creator Presence ★ NEW (Insert after Sprint 08)
| Sprint | Title | Status | Duration |
|--------|-------|--------|----------|
| S19 | Contextual Cards | ⬜ NOT STARTED | 1 week |

### Phase 4B — Quick Read ★ NEW (Insert after Sprint 14)
| Sprint | Title | Status | Duration |
|--------|-------|--------|----------|
| S20 | Quick Read Core — AI Engine | ⬜ NOT STARTED | 1 week |
| S21 | Quick Read UX — Discovery Layer | ⬜ NOT STARTED | 1 week |

### Phase 6 — Distribution AI ★ NEW (After Phase 5 / Beta Sprint 02)
| Sprint | Title | Status | Duration |
|--------|-------|--------|----------|
| S22 | Social Cross-Posting — LinkedIn | ⬜ NOT STARTED | 1 week |
| S23 | Content Curator Agent + BYOK | ⬜ NOT STARTED | 1 week |

---

## 🚫 Excluded Features

| Feature | Reason Excluded | Reference Docs |
|---------|----------------|----------------|
| **Job Matcher Agent** | Planned for a different product ("Apnastack") — wrong product vertical. Resume parsing + job RSS scraping is out of scope for Letterstack. | `JOB_MATCHER_AGENT_ROADMAP.md` |
| **Job Aggregation Engine** | Depends on Job Matcher — same exclusion reason. LinkedIn/Naukri RSS scraping is legally gray. | `JOB_AGGREGATION_ROADMAP.md` |
| **X / Twitter Cross-Posting** | X API Basic Tier costs $100/month minimum (2024 pricing). Excluded for now. Add as PRO-gated feature in a future sprint when Twitter revenue justifies it. | Sprint 22 notes |
| **Azure Deployment (current)** | AZURE_DEPLOYMENT_GUIDE.md references "Apnastack" — different project. Letterstack stays on Vercel + Neon until first 50 paying users, then migrate. | `AZURE_DEPLOYMENT_GUIDE.md` |

---

## 🚦 Phase Gate Criteria

Each phase must meet its gate criteria before the next starts.

### Gate 0 → 1 (Architecture → Hardening)
- [x] No plaintext secrets in database
- [x] Homepage is Server Component (SEO indexable)
- [x] All API routes use memoized `getSession()`
- [x] BullMQ wired with queue + worker files
- [x] Prisma migrate scripts added

### Gate 1 → 2 (Hardening → Features)
- [ ] Email bounce webhook handler live and logging
- [ ] Double opt-in flow working end-to-end
- [ ] Sentry tracking errors in production
- [ ] Redis rate limiter replacing in-memory Map
- [ ] First `prisma migrate dev` migration committed
- [ ] GitHub Actions CI passing on every PR

### Gate 2 → Beta 01 (Features → Soft Launch)
- [ ] Open rate + CTR tracking live per campaign
- [ ] Subscriber growth chart visible in dashboard
- [ ] Referral program generating invite links
- [ ] Email preview (mobile + desktop) before send
- [ ] Custom domain per publication working

### Gate 3 → 4 (Monetization → AI)
- [ ] Stripe subscription working (FREE → PRO upgrade)
- [ ] Paid posts gated by subscriber tier
- [ ] MRR > 0 (at least one paying creator)
- [ ] Webhook handling for subscription events

### Gate 4 → 5 (AI Intelligence → AI Moat)
- [ ] Subject line optimizer used by >50% of creators sending campaigns
- [ ] Churn risk flagging visible in subscriber dashboard
- [ ] AI usage quota enforced per tier
- [ ] Vercel AI SDK migration complete (streaming works)

---

## 📏 North Star Metrics

### Creator Health
| Metric | Phase 1 Target | Phase 3 Target | Phase 5 Target |
|--------|---------------|----------------|----------------|
| Active creators | 5 beta | 50 paying | 500+ |
| Posts per creator/month | 2 | 4 | 6+ |
| Campaign send success rate | >95% | >99% | >99.5% |
| Avg subscribers per creator | 50 | 200 | 1,000+ |

### Platform Health
| Metric | Definition | Target |
|--------|-----------|--------|
| Email deliverability | % landing in inbox (not spam) | >98% |
| API p95 latency | 95th percentile API response time | <300ms |
| Uptime | Monthly availability | >99.9% |
| MRR growth | Month-over-month revenue growth | >20% MoM |

---

## 🤖 AI Model Quick Reference

Full guide: `AI_Model_Usage_Guide.md`

| Task Type | Model |
|-----------|-------|
| Schema design, system architecture | 🔴 Opus 4.6 |
| Webhook processing, complex workers | 🔴 Opus 4.6 |
| AI prompt engineering | 🔴 Opus 4.6 |
| RAG + embedding pipeline design | 🔴 Opus 4.6 |
| Security-critical code | 🔴 Opus 4.6 |
| React UI components, forms | 🟢 Sonnet 4.6 |
| CRUD API routes | 🟢 Sonnet 4.6 |
| TypeScript types + interfaces | 🟢 Sonnet 4.6 |
| Tailwind styling | 🟢 Sonnet 4.6 |
| Test files (unit) | 🟢 Sonnet 4.6 |
| Dashboard charts + stat cards | 🟢 Sonnet 4.6 |
| Email templates (React Email) | 🟢 Sonnet 4.6 |

**Estimated Model Split**: ~25% Opus / 75% Sonnet
**Estimated Cost Saving vs all-Opus**: ~60%

---

## 🔄 How to Start Each Sprint

1. **Read `Shared/Codebase_Audit.md`** — mandatory before any sprint
2. Open the sprint file: `Phase_X/Sprint_XX_Title.md`
3. Fill in the **Pre-Sprint Audit table** at the top — confirm what exists vs what needs building
4. Read **Prerequisites** — confirm previous sprint gate is met
5. Check **Model Assignment** table — know which model to use for each task
6. Work through day-by-day checklist: **Audit → Wire → Upgrade → Build** order
7. Mark `[x]` on each task as you complete it
8. Update sprint `Status` header from `NOT_STARTED` → `IN_PROGRESS` → `COMPLETE`
9. Run `prisma migrate dev --name sprint-XX-description` when schema changes
10. Log schema changes in `Shared/Database_Schema_Evolution.md`

---

## 📌 Key File Locations

```
Auth:           lib/auth.ts
Session cache:  lib/session-cache.ts
Prisma client:  lib/prisma.ts
AI provider:    lib/ai.ts  (→ Phase 5: migrate to Vercel AI SDK)
Queue:          lib/queue.ts (created Phase 0)
Worker:         lib/workers/email-campaign-worker.ts (created Phase 0)
Rate limit:     lib/rate-limit.ts  (→ Phase 1: replace with Redis)
Email:          lib/email.ts  (→ Phase 1: replace with react-email)
API routes:     app/api/
Dashboard:      app/dashboard/
Public pages:   app/page.tsx (homepage), app/posts/, app/u/
Schema:         prisma/schema.prisma
```
