# Sprint 00: Architecture Fixes ✅ COMPLETE

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 0 — Foundation | **Duration**: 1 session | **Status**: ✅ COMPLETE
> **Goal**: Fix all critical architecture issues before any feature work begins.
> **Model Split**: ~60% Opus / ~40% Sonnet

---

## What Was Fixed

All 9 issues from the Architecture Audit were resolved in a single session.

| # | Issue | Fix Applied | Model |
|---|-------|------------|-------|
| 1 | `hostname: "**"` wildcard in `next.config.ts` | Removed wildcard — explicit hostname only | 🔴 Opus |
| 2 | `razorpayKeySecret` stored in DB | Removed field from Prisma schema | 🔴 Opus |
| 3 | `app/page.tsx` was a Client Component | Rewrote as async Server Component | 🔴 Opus |
| 4 | No `HomePageClient` component | Created `components/home-page-client.tsx` | 🟢 Sonnet |
| 5 | No `db:migrate` scripts in package.json | Added `db:migrate` + `db:migrate:prod` | 🟢 Sonnet |
| 6 | 19 API routes using `auth()` directly | Replaced all with `getSession()` from session-cache | 🔴 Opus |
| 7 | No BullMQ queue file | Created `lib/queue.ts` with guards on REDIS_URL | 🔴 Opus |
| 8 | No email campaign worker | Created `lib/workers/email-campaign-worker.ts` | 🔴 Opus |
| 9 | Posts API no pagination/select | Added pagination + select to GET handler | 🟢 Sonnet |

---

## Files Created/Modified in This Sprint

### New Files
- `components/home-page-client.tsx` — Client Component for homepage interactions
- `lib/queue.ts` — BullMQ queue setup (guards on REDIS_URL)
- `lib/workers/email-campaign-worker.ts` — Standalone worker for campaign sends

### Modified Files
- `next.config.ts` — Removed wildcard hostname
- `prisma/schema.prisma` — Removed `razorpayKeySecret` from `PaymentSettings`
- `app/page.tsx` — Rewritten as Server Component
- `package.json` — Added `db:migrate` and `db:migrate:prod` scripts
- `app/api/posts/route.ts` — Added pagination + select
- 19 API route files — `auth()` → `getSession()`

---

## Definition of Done ✅
- [x] No `hostname: "**"` wildcard in next.config.ts
- [x] No plaintext payment secrets stored in the database
- [x] `app/page.tsx` is an async Server Component (no "use client")
- [x] `HomePageClient` handles all interactive UI
- [x] `lib/queue.ts` exists and initializes BullMQ only when REDIS_URL is present
- [x] `lib/workers/email-campaign-worker.ts` exists and handles batch sends
- [x] All 19 API routes use `getSession()` not `auth()`
- [x] Posts API returns paginated results with select fields
- [x] No TypeScript errors in any modified file

---


## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| Wildcard hostname removal (#1) | 🔴 Opus | Security — open image proxy risk |
| Razorpay secret removal (#2) | 🔴 Opus | Security — plaintext secrets in DB |
| Server Component rewrite (#3) | 🔴 Opus | Architecture — rendering model decision |
| `auth()` → `getSession()` migration (#6) | 🔴 Opus | Security — auth pattern consistency across 19 routes |
| BullMQ queue setup (#7) | 🔴 Opus | Architecture — infrastructure foundation |
| Email campaign worker (#8) | 🔴 Opus | Architecture — worker pattern establishment |
| HomePageClient component (#4) | 🟢 Sonnet | UI extraction — straightforward split |
| db:migrate scripts (#5) | 🟢 Sonnet | Config — known package.json patterns |
| Posts API pagination (#9) | 🟢 Sonnet | Additive change — well-defined pattern |

---

## Gate: Phase 0 → Phase 1 ✅ MET

All gate criteria satisfied. Phase 1 (Production Hardening) can begin.
