# Sprint 18: Platform Intelligence — Cross-Publication Insights + Trend Detection

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 5 — AI Platform | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Build platform-level intelligence: trend detection across all publications, cross-creator benchmarking, and AI-powered growth recommendations.
> **Prerequisites**: Sprint 05 (analytics), Sprint 13 (engagement scoring), Sprint 15 (embeddings)
> **Model Split**: ~50% Opus / ~50% Sonnet

---

## Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| SubscriberSnapshot | `prisma/schema.prisma` | BUILT Sprint 05 |
| SubscriberEngagement | `prisma/schema.prisma` | BUILT Sprint 05 |
| PostEmbedding | `prisma/schema.prisma` | BUILT Sprint 15 |
| Platform-wide queries | any API | NOT BUILT |
| Trend detection | any file | NOT BUILT |
| Benchmarking | any file | NOT BUILT |

### Sprint 18 Task Classification
```
SKIP:
  - All underlying data models (built in prior sprints)

BUILD (all new):
  - Trend detection algorithm
  - Anonymized benchmarking
  - Growth recommendations engine
  - Platform health dashboard (internal)
```

---

## Sprint Checklist

### Day 1 — Trend Detection

- [ ] **T1.1** 🔴 Create `lib/services/trend-detector.ts`:
  - Queries PostEmbedding clusters across all publications
  - Groups similar topics by cosine similarity (threshold: 0.85)
  - Returns: trending clusters with post count + growth velocity
  - Uses raw SQL with pgvector for clustering
- [ ] **T1.2** 🟢 Add `TrendingTopic` model:
  ```
  model TrendingTopic {
    id           String   @id @default(cuid())
    topicLabel   String   // AI-generated label for the cluster
    postCount    Int
    engagementAvg Float
    velocity     Float    // posts-per-day on this topic last 7 days
    weekOf       DateTime
    createdAt    DateTime @default(now())
  }
  ```
- [ ] **T1.3** 🟢 Run `npx prisma migrate dev --name sprint18-trending`
- [ ] **T1.4** 🟢 Create weekly BullMQ job `lib/jobs/compute-trends.ts`

### Day 2 — Benchmarking (Anonymized)

- [ ] **T2.1** 🔴 Create `lib/services/benchmarking.ts`:
  - For a given creator: compute their open rate, subscriber growth rate, avg post engagement
  - Compare to anonymized percentile buckets (p25, p50, p75, p90) across platform
  - Return: `{ openRate: { yours: 0.32, p50: 0.28, p75: 0.38, percentile: 58 } }`
  - All aggregate queries only — never expose other creators' individual data
- [ ] **T2.2** 🟢 Create `GET /api/analytics/benchmarks`:
  - Returns creator's metrics vs platform percentiles
  - Cached per creator (TTL: 24h in Redis)
- [ ] **T2.3** 🟢 Create `components/benchmark-card.tsx`:
  - Shows "You're in the top X% for open rates"
  - Breakdown by: open rate, growth rate, post frequency, engagement

### Day 3 — Growth Recommendations Engine

- [ ] **T3.1** 🔴 Create `POST /api/ai/growth-recommendations`:
  - Inputs: creator's benchmarks + engagement trends + recent post performance
  - Calls Claude Opus with structured prompt:
    "Creator stats: {stats}. Platform benchmarks: {benchmarks}. Trending topics: {trends}.
    Give 3 specific, actionable growth recommendations with impact estimate."
  - Returns Zod-validated `{ recommendations: Array<{ action, why, expectedImpact, effort }> }`
- [ ] **T3.2** 🟢 Cache recommendations (regenerate weekly or on demand)
- [ ] **T3.3** 🟢 Create `components/growth-recommendations.tsx`:
  - Shows 3 recommendation cards with action + expected impact
  - "Applied this tip" checkbox to track follow-through
  - "Refresh recommendations" button

### Day 4 — Platform Health Dashboard (Internal)

- [ ] **T4.1** 🟢 Create `app/admin/platform/page.tsx` (admin-only, auth gated):
  - Total publications, subscribers, posts stats
  - Weekly growth chart
  - Top trending topics
  - AI cost breakdown by feature (write-like-me, subject optimizer, etc.)
- [ ] **T4.2** 🔴 Create `GET /api/admin/platform-stats` (admin role check):
  - Returns aggregated platform metrics
  - DO NOT expose individual creator data — only totals
- [ ] **T4.3** 🔴 Gate with `role === 'ADMIN'` check in lib/authz.ts

### Day 5 — Full Platform Launch Prep

- [ ] **T5.1** 🟢 Create `Beta_Sprint_03_AI_Platform_Launch.md` in Letterstack_Implementation/
- [ ] **T5.2** 🔴 Audit all AI endpoints for rate limiting + quota enforcement
- [ ] **T5.3** 🟢 Create `GET /api/ai/usage` — shows creator their AI token usage this month vs quota
- [ ] **T5.4** 🟢 Run `npm run build` — zero TypeScript errors
- [ ] **T5.5** 🟢 Update `VERSIONS.md` — Phase 5 v2.0.0 release

---

## Files to Create / Modify

### Create
- `lib/services/trend-detector.ts`
- `lib/services/benchmarking.ts`
- `lib/jobs/compute-trends.ts`
- `app/api/analytics/benchmarks/route.ts`
- `app/api/ai/growth-recommendations/route.ts`
- `app/api/admin/platform-stats/route.ts`
- `app/api/ai/usage/route.ts`
- `app/admin/platform/page.tsx`
- `components/benchmark-card.tsx`
- `components/growth-recommendations.tsx`
- `Beta_Sprint_03_AI_Platform_Launch.md`

### Modify
- `prisma/schema.prisma` — TrendingTopic model
- Creator analytics dashboard — Add benchmark card + growth recommendations
- `lib/authz.ts` — Add ADMIN role check helper

---


## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| Trend detection algorithm (T1.1) | 🔴 Opus | pgvector clustering + similarity thresholds |
| Benchmarking service (T2.1) | 🔴 Opus | Percentile computation + privacy guarantees |
| Growth recommendations prompt (T3.1) | 🔴 Opus | Complex AI prompt with multi-source inputs |
| Admin stats API (T4.2) | 🔴 Opus | Must not expose individual creator data |
| Admin role gate (T4.3) | 🔴 Opus | Security — authorization check |
| AI endpoint audit (T5.2) | 🔴 Opus | Security audit — rate limit + quota review |
| TrendingTopic schema + job (T1.2–T1.4) | 🟢 Sonnet | Standard model + BullMQ job |
| Benchmark UI + caching (T2.2–T2.3) | 🟢 Sonnet | API route + Redis cache + UI card |
| Recommendations UI + caching (T3.2–T3.3) | 🟢 Sonnet | UI component + cache layer |
| Admin dashboard page (T4.1) | 🟢 Sonnet | Admin page — aggregated stats display |
| AI usage endpoint + build (T5.1, T5.3–T5.5) | 🟢 Sonnet | API route + build verification |

---

## Definition of Done

- [ ] Trending topics computed weekly across all publications
- [ ] Benchmark card shows creator's percentile vs platform anonymously
- [ ] Growth recommendations are specific and actionable (3 per creator)
- [ ] Admin dashboard accessible only to ADMIN role users
- [ ] All AI endpoints have quota + rate limiting
- [ ] `npm run build` — zero TypeScript errors
- [ ] Phase 5 complete: full AI platform delivered
