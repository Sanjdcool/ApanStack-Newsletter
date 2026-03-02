# Apnastack — Architecture Audit Report
**Date:** February 24, 2026  
**Scope:** Full codebase review — tech stack, data model, API design, component architecture, AI layer, and readiness for AI transformation roadmap.

---

## Executive Summary

The project is built on a **solid, modern foundation** with the right core choices (Next.js 15, Prisma, PostgreSQL, NextAuth v5). However it shows signs of **feature-first development** — where capabilities were added quickly without stepping back to evaluate whether the architecture could sustainably scale to support them. There are several structural patterns that will cause friction as the platform grows, especially toward the AI-native vision.

**Overall Verdict: 7/10 — Right tools, wrong patterns in places. Fixable without a rewrite.**

---

## 1. Tech Stack Evaluation

### Framework — Next.js 15 App Router ✅ Excellent Choice
| Aspect | Assessment |
|---|---|
| App Router | Correct — enables Server Components, streaming, parallel routes |
| `output: 'standalone'` | Good — Docker-ready from day one |
| React 19 | Cutting edge, correct bet for the future |
| TypeScript strict mode | Correct — type safety enabled |

**Problem found:** `next.config.ts` has `hostname: "**"` as a wildcard in `remotePatterns`. This allows images from ANY domain — a security misconfiguration that should be removed once actual image domains are known.

---

### Database — PostgreSQL + Prisma ✅ Correct Choice
| Aspect | Assessment |
|---|---|
| PostgreSQL | Right choice — structured data, relations, future pgvector support |
| Prisma ORM | Good — type-safe queries, schema-as-source-of-truth |
| `directUrl` for Supabase | Correct pattern for connection pooling |
| Singleton Prisma client | Correctly implemented in `lib/prisma.ts` |

**Problem found:** The schema uses `db:push` in scripts (not `db:migrate`). This is fine for prototyping but dangerous for production — `db:push` can cause data loss on certain schema changes and produces no migration history. Should switch to `prisma migrate dev` before launch.

---

### Authentication — NextAuth v5 (Auth.js) ✅ Correct Choice
| Aspect | Assessment |
|---|---|
| JWT strategy | Correct for Next.js edge compatibility |
| PrismaAdapter | Correct |
| Google + GitHub + Credentials | Good coverage |
| `getSession` with React `cache()` | Excellent — prevents redundant JWT verification per request |
| `trustHost: true` | Needed but should be reviewed in production |

**Problem found:** In `app/api/subscribers/route.ts` GET handler, it directly calls `auth()` instead of the memoized `getSession()` from `lib/session-cache.ts`. This is **inconsistent** — some routes use `auth()` directly, others use `getSession()`. Every API route should use `getSession()` for consistency and performance.

---

### Payments — Stripe + Razorpay ✅ Strategically Correct
Dual-gateway approach is exactly right for India + global. The `PaymentSettings` model per publication is well-designed.

**Problem found:** `razorpayKeySecret` is stored in the `PaymentSettings` database table in plaintext. Payment gateway secrets should never be stored in the application database — they belong in environment variables or a secrets manager (Azure Key Vault / AWS Secrets Manager). This is a **security risk**.

---

### Email — Resend ✅ Good Choice
Modern, developer-friendly, good deliverability. Correct for an MVP.

**Problem found:** Email templates in `lib/email.ts` are raw HTML strings with inline styles — fragile, hard to maintain, and not responsive. At scale these need to be proper React Email templates (the `react-email` package works natively with Resend).

---

### Queue System — BullMQ + ioredis ⚠️ Included but Unused
`bullmq` and `ioredis` are in `package.json` but there's no `lib/queue.ts` or worker implementation found. The rate limiter in `lib/rate-limit.ts` explicitly says "use Redis in production" but is still using in-memory `Map`.

**Risk:** Email campaign sending (`totalSent`, `status: SENDING`) needs a background queue. Without it, sending to 10,000 subscribers in a single API request will hit timeouts. The infrastructure dependency is declared but not wired up.

---

### AI Layer — Custom Raw Fetch ⚠️ Works but Limited
| Aspect | Assessment |
|---|---|
| Multi-provider support (OpenAI/Gemini/Azure) | Good architecture |
| Provider abstraction in `lib/ai.ts` | Clean |
| Raw `fetch` calls | Works for simple text completion but blocks streaming |
| In-memory rate limiter in `app/api/ai/route.ts` | Will not work across multiple server instances |
| Single `/api/ai` endpoint for all actions | Monolithic — hard to add streaming, tool calling, agents |

---

## 2. Database Schema Evaluation

### What's Well-Designed ✅
- `Post` model has dual content storage (`contentJson` for Tiptap + `contentHtml` for rendering) — correct
- Engagement tracking (`viewCount`, `likeCount`, `commentCount`) on Post — good
- `SubscriberEngagement` model tracks opens/clicks per campaign — solid analytics foundation
- `ChatThread`/`ChatReply` with depth tracking — thoughtful
- Soft deletes (`isDeleted` boolean) on Chat models — correct
- Composite indexes on hot query paths (`[publicationId, status, publishedAt]`) — good

### What's Missing or Problematic ⚠️

#### Issue 1 — Schema Too Wide (God Objects)
The `User` model has **too many responsibilities** crammed into one table:
- Newsletter creator fields
- Stripe billing fields
- Onboarding metadata
- Job seeker flags (`isJobSeeker`, `isHiring`)
- Mentorship flags (`isMentor`, `isMentee`)
- Boolean flags that really belong in separate profile tables

The `Publication` model similarly mixes newsletter settings, payment settings, branding, chat settings, and pledge settings. Every feature added its own columns without vertical separation.

**Impact:** Every `prisma.user.findUnique()` pulls 30+ columns even when you need 3. This gets worse as features are added.

**Fix:** Use `select` consistently in all queries (already done in some places, inconsistent overall). Long-term: extract `PublicationSettings`, `PublicationBranding`, `PublicationPaymentConfig` as separate 1-to-1 models.

---

#### Issue 2 — Engagement Counters Are Denormalized Without Sync
`Post` has `viewCount`, `likeCount`, `commentCount`, `restackCount` as integer fields, but there are separate `PostLike`, `PostComment`, `PostRestack`, `PostView` relation tables.

The counter fields can get out of sync with the actual relation counts if updates fail mid-transaction. Either:
- Use counters and update them via `prisma.$transaction` everywhere
- Or remove the counters and always use `_count` in queries
- Currently both exist with no clear ownership

---

#### Issue 3 — `UserFollow` / `UserBlock` / `UserMute` Models Are Ambiguous
These models have nullable `followerEmail`, `followerUserId`, `publicationId`, `followedEmail` — with 4 separate `@@unique` constraints trying to cover all cases. This schema is fragile and hard to query correctly. A single unified approach (always require userId, never mix email-based identity) would be cleaner.

---

#### Issue 4 — No AI/Vector Infrastructure in Schema
For the AI transformation roadmap, the schema has no:
- `PostEmbedding` table (for pgvector RAG)
- `AIUsage` table (for token tracking and tier gating)
- Engagement scoring fields on `Subscriber` (for churn prediction)

These are additive — won't break anything to add — but they're not there yet.

---

#### Issue 5 — Content Stored in Two Formats Without Canonical Source
`Post` stores both `contentJson` (Tiptap's JSON AST) and `contentHtml` (rendered HTML). The `contentJson` should be the **source of truth** — `contentHtml` should be derived from it at render time or at publish time as a cache. Currently unclear which is authoritative, and both are being written/read inconsistently across API routes.

---

## 3. API Route Design Evaluation

### What's Good ✅
- All routes check auth before any database access
- Ownership verification pattern used consistently (verify user owns the publication before allowing operations)
- Proper HTTP status codes used
- Zod validation in the AI route

### What's Problematic ⚠️

#### Issue 1 — No Consistent Error Handling Pattern
Every route has its own try/catch with `console.error`. There's no:
- Centralized error handler
- Structured error logging
- Error classification (operational error vs programmer error)

In production, you want errors sent to a monitoring service (Sentry etc.), not just `console.error`.

#### Issue 2 — N+1 Query Risk
In `app/api/posts/route.ts` GET handler:
```typescript
// Fetches all posts — no pagination, no field selection
const posts = await prisma.post.findMany({
  where: { publicationId },
  orderBy: { createdAt: "desc" },
});
```
This returns all posts with all fields including large `contentHtml` text blobs. A newsletter with 200 posts loading the dashboard will fetch megabytes of HTML. All list queries need `select` + `take`/`skip` pagination.

#### Issue 3 — Inconsistent Session Calls
`subscribers/route.ts` GET uses `auth()` directly.
`subscribers/route.ts` POST uses `getSession()`.
`posts/route.ts` uses `getSession()`.
`campaigns/route.ts` uses `getSession()`.

`auth()` and `getSession()` in the same request isn't deduplicated — causes duplicate JWT verification. Should standardize on `getSession()` everywhere.

#### Issue 4 — BullMQ Not Wired for Campaign Sending
The campaign sending flow likely runs inside an API request (`/api/campaigns/[id]/send`). For any list > a few hundred subscribers, this will hit Vercel's 10-second response limit. BullMQ is installed but not used for this.

---

## 4. Component Architecture Evaluation

### What's Good ✅
- Server Components used for data fetching in page-level components (e.g. `app/dashboard/page.tsx` fetches data server-side)
- Client Components properly marked with `"use client"`
- `ErrorBoundary` wrapping the app in `layout.tsx`
- Radix UI primitives for accessible components
- Tiptap for rich text editing — correct choice

### What's Problematic ⚠️

#### Issue 1 — Client-Side Data Fetching on Public Homepage
`app/page.tsx` is a **Client Component** (`"use client"`) that fetches data via `useEffect` calling `/api/public/homepage`. The root page of an SEO-driven newsletter platform should be a **Server Component** with direct Prisma queries — not a client-side data fetch. This hurts:
- SEO (content not in initial HTML)
- Performance (extra network round-trip)
- Core Web Vitals (LCP delayed)

#### Issue 2 — Zustand Installed, Not Architecturally Defined
`zustand` is a dependency but there's no `store/` directory or state management architecture. Global state is probably scattered across component `useState`. As the dashboard grows, this will become hard to manage.

#### Issue 3 — No Loading/Skeleton Strategy
The dashboard has `loading.tsx` but public-facing pages use `loading` boolean state in Client Components. No consistent approach across the app.

---

## 5. Security Findings

| Issue | Severity | Location |
|---|---|---|
| `hostname: "**"` in `next.config.ts` image domains | Medium | `next.config.ts` |
| `razorpayKeySecret` stored in DB table | High | `PaymentSettings` model |
| In-memory rate limiter doesn't work multi-instance | Medium | `lib/rate-limit.ts`, `app/api/ai/route.ts` |
| `isomorphic-dompurify` used — ensure it's applied before rendering user HTML | Medium | Review `contentHtml` rendering |
| `AUTH_SECRET` fallback to `NEXTAUTH_SECRET` — acceptable but should be standardized | Low | `lib/auth.ts` |

---

## 6. AI Transformation Readiness Assessment

| Roadmap Layer | Current State | Blocker? |
|---|---|---|
| Layer 1: Content Intelligence | Partially exists (writing assistant) | Minor — extend existing routes |
| Layer 2: Audience Intelligence | `SubscriberEngagement` data exists | Minor — add scoring fields + cron |
| Layer 3: pgvector RAG | Not started | Needs schema + pgvector setup |
| Layer 4: Agentic Workflows | Blocked by raw fetch AI layer | Need Vercel AI SDK migration first |
| Layer 5: Distribution Intelligence | Social posts exist but manual | Need automation layer |
| Layer 6: AI tier gating | `SubscriptionTier` enum exists | Minor — add `AIUsage` model |

**The biggest architectural gap for AI transformation is the raw `fetch`-based AI layer** — it has no streaming, no tool calling, no structured output support. This is the foundational upgrade that unlocks everything else.

---

## 7. Priority Fixes (Before Adding More Features)

### Critical (Do First)
1. **Switch `db:push` → `prisma migrate dev`** before any production data exists
2. **Move `razorpayKeySecret` out of database** — use env variables or Azure Key Vault
3. **Remove `hostname: "**"` wildcard** in image remote patterns
4. **Fix homepage to Server Component** — kill the `useEffect`/`/api/public/homepage` pattern on the root page
5. **Standardize `getSession()`** — replace all direct `auth()` calls in API routes

### Important (Do Soon)
6. **Add `select` clauses to all list queries** — prevent over-fetching
7. **Add pagination** to all `findMany` queries
8. **Wire BullMQ** for campaign sending — critical path before scaling subscribers
9. **Migrate AI layer to Vercel AI SDK** — essential for AI roadmap
10. **Fix counter sync** — use `prisma.$transaction` for engagement counter updates

### Nice to Have (Planned)
11. **React Email templates** — replace inline HTML email strings
12. **Redis-backed rate limiting** — replace in-memory Maps
13. **Structured error logging** (Sentry or similar)
14. **Define Zustand store architecture** for dashboard state

---

## 8. Architecture Diagram (Current vs Target)

### Current Architecture
```
Browser
  └─ Next.js App Router
       ├─ Server Components (dashboard pages) ← correct ✅
       ├─ Client Components (public pages) ← should be server ❌
       ├─ API Routes (/api/*)
       │    ├─ Auth check (inconsistent: auth() vs getSession()) ⚠️
       │    ├─ Prisma queries (no pagination/select) ⚠️
       │    └─ AI: raw fetch to OpenAI/Gemini ⚠️
       └─ lib/
            ├─ auth.ts (NextAuth v5) ✅
            ├─ prisma.ts (singleton) ✅
            ├─ ai.ts (raw fetch, no streaming) ⚠️
            ├─ rate-limit.ts (in-memory) ⚠️
            └─ email.ts (Resend, raw HTML) ⚠️
```

### Target Architecture (After Fixes + AI Roadmap)
```
Browser
  └─ Next.js App Router
       ├─ Server Components (ALL data fetching pages) ✅
       ├─ Client Components (interactivity only) ✅
       ├─ API Routes (/api/*)
       │    ├─ Auth: always getSession() ✅
       │    ├─ Prisma: select + pagination everywhere ✅
       │    ├─ AI: Vercel AI SDK (streaming + tools) ✅
       │    └─ Background jobs → BullMQ queue ✅
       └─ lib/
            ├─ auth.ts ✅
            ├─ prisma.ts ✅
            ├─ ai/ (Vercel AI SDK, agents, RAG) ✅
            ├─ rate-limit.ts → Redis-backed ✅
            ├─ email/ (React Email templates) ✅
            ├─ queue/ (BullMQ workers) ✅
            └─ embeddings/ (pgvector pipeline) ✅
```

---

## 9. Stack Verdict Table

| Layer | Choice | Verdict | Notes |
|---|---|---|---|
| Framework | Next.js 15 App Router | ✅ Excellent | Right choice |
| Language | TypeScript strict | ✅ Excellent | Right choice |
| Database | PostgreSQL + Prisma | ✅ Excellent | Right choice |
| Auth | NextAuth v5 | ✅ Good | Minor inconsistency in usage |
| UI | Radix + Tailwind + shadcn | ✅ Good | Industry standard |
| Editor | Tiptap | ✅ Excellent | Best React rich-text editor |
| Payments | Stripe + Razorpay | ✅ Excellent | Right for India + global |
| Email | Resend | ✅ Good | Right for MVP, needs templates |
| Queue | BullMQ + ioredis | ⚠️ Installed, not wired | Critical to wire before launch |
| AI | Raw fetch to LLMs | ⚠️ Works, but limiting | Must migrate to Vercel AI SDK |
| State mgmt | Zustand | ⚠️ Installed, undirected | Needs store architecture |
| Rate limiting | In-memory Map | ❌ Not production-safe | Must move to Redis |
| Email templates | Inline HTML strings | ❌ Not maintainable | Migrate to React Email |
| Data migration | `db:push` | ❌ Not production-safe | Must switch to `migrate dev` |

---

## Summary

The project was built with the right instincts — modern stack, right tools, good data modeling in core areas. The issues are not fundamental — there's no need to restart or rewrite. The path forward is:

1. **Fix the 5 critical issues** before any production traffic
2. **Wire BullMQ** as the next infrastructure step
3. **Migrate to Vercel AI SDK** as the gateway to the entire AI transformation roadmap
4. Add AI features layer by layer as documented in `AI_TRANSFORMATION_ROADMAP.md`

The foundation is solid enough to build the AI-native vision on top of — it just needs the rough edges smoothed before scale exposes them as failures.
