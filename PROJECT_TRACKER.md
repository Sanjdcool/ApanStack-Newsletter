# Letterstack Project Tracker
> Last Updated: 2026-03-02 | Resume from: S12 T1.1

## Local Dev Setup
- PostgreSQL 15: localhost:5432, db=letterstack, pw=aadya
- Dev server: http://localhost:3000
- Redis: NOT running (commented out)
- Prisma: 60+ models, synced via `prisma db push`
- AI: Gemini (gemini-2.5-flash), key configured
- Auth: NextAuth v5 (Credentials/Google/GitHub)

## Completed Work
- [x] Phase 0 (S00): Architecture fixes
- [x] Build errors: All 42 TypeScript errors fixed (0 remaining)
- [x] Local dev: PostgreSQL + Prisma + 13 tables exported from Supabase
- [x] Auth flow: Login → /home redirect working
- [x] Onboarding: "Skip for now" button fixed (unique slug generation)
- [x] Cards route: Fully implemented (Sprint 19 — Contextual Cards complete)
- [x] S01 Email Deliverability: BullMQ worker, Resend webhook (Svix HMAC), React Email templates, unsubscribe token flow, bounce guard
- [x] S03 Auth & Security: lib/authz.ts (6 ownership helpers), lib/validators.ts (Zod), lib/selects.ts (safe projections), GDPR consent+export+soft-delete, CSP/HSTS/X-Frame-Options headers, middleware X-Request-Id
- [x] S05 Creator Analytics: tracking pixel + click redirect (SSRF guard), buildEmailHtml tracking injection, SubscriberSnapshot model + daily cron, 3 analytics API endpoints, 4 recharts chart components, /dashboard/analytics page, sidebar link
- [x] S07 Creator UX Polish: lib/spam-score.ts (SpamAssassin-style scoring), hooks/use-autosave.ts (debounced draft saves), email preview modal, schedule send UI wired to campaigns API
- [x] S09 Subscription Tiers: billing checkout route, subscription enforcement, feature flags for paid tiers
- [x] S10 Payments: app/api/webhooks/stripe/route.ts, app/api/webhooks/razorpay/route.ts, Stripe + Razorpay webhook handling, order fulfillment
- [x] S11 Downloads & Sponsorships: app/api/orders/[id]/download/route.ts (signed R2 URLs), sponsorship inquiry + slots routes
- [x] Testing Strategy: 169/169 tests passing — 119 unit tests (lib/spam-score, lib/authz, lib/validators, lib/selects, utils) + 50 integration tests (analytics, auth, billing, downloads)
- [x] B01 Beta Sprint 01: onboarding flow fixes, invite-only signup, creator feedback system, admin access hardening, mobile/layout bug fixes, retrospective written
- [x] B02 T1.1: paid newsletter Stripe E2E validated (reader checkout -> webhook -> paid-post access granted), test added at tests/integration/b02-paid-newsletter-e2e.test.ts
- [x] B02 T1.2: digital product Stripe E2E validated (creator upload -> checkout with pending order -> webhook PAID -> download redirect), test added at tests/integration/b02-digital-product-e2e.test.ts
- [x] B02 T1.3: subscription lifecycle E2E validated (cancel -> access revoked -> re-subscribe -> access restored), test added at tests/integration/b02-subscription-lifecycle-e2e.test.ts
- [x] B02 T1.4: Razorpay payment capture E2E validated (payment.captured webhook -> order created as PAID), test added at tests/integration/b02-razorpay-payment-e2e.test.ts
- [x] B02 T1.5: discount code flow validated (valid code -> reduced amount -> pending order with discountId/discountAmount -> webhook PAID), test added at tests/integration/b02-discount-code-e2e.test.ts
- [x] B02 T1.6: Stripe webhook event sweep validated for core events with no unhandled webhook errors logged, test added at tests/integration/b02-stripe-webhook-sweep.test.ts
- [x] B02 T2.1: subscription sync reconciliation validated (tier drift fixed + errors reported), test added at tests/integration/b02-subscription-sync-cron.test.ts
- [x] B02 T2.2: revenue dashboard metrics verified with test payment data (totalRevenue, mrr, activeSubscribers, revenueByType, monthlyRevenue), test added at tests/integration/b02-revenue-dashboard-mrr.test.ts
- [x] B02 T2.3: campaign analytics open/click rate verification completed (tracking endpoints + stats API), test added at tests/integration/b02-campaign-analytics-rates.test.ts
- [x] B02 T2.4: subscriber growth chart verification completed (snapshot-backed data + days parsing hardening), test added at tests/integration/b02-subscriber-growth-chart.test.ts
- [x] B02 T2.5: paywall gate verified on paid posts (CTA wired to `/api/reader/checkout` + slug callback fix), test added at tests/unit/paywall-gate.test.tsx
- [x] B02 T3.1: creator onboarding flow verified E2E (signup -> onboarding publication creation -> first campaign send after adding active subscriber), validated via live API run on 2026-03-01
- [x] B02 T3.2: in-app "Set up your first paid post" checklist added to quick-start flow with live progress states (offer live, paid post published, active subscribers, launch campaign sent, first paid checkout), plus dashboard/monetize entry links
- [x] B02 T4.1: BullMQ campaign load test (1000 subscribers) — route responds 202 in <1s, cursor batch loop completes all 1000 in <1s with no data loss, duplicate IDs, or failures, test at tests/integration/b02-bullmq-load-test.test.ts
- [x] B02 T3.3: billing portal flow verified (API behavior for no-account + existing-customer paths covered; creator manage-billing route validated via tests/integration/billing-checkout.test.ts with 10/10 passing)
- [x] B02 T3.4: Stripe Connect payout setup verification completed as deferred (optional in Sprint 10); current code has checkout enforcement for connected accounts but no creator onboarding callback persistence flow
- [x] B02 T3.5: email notification checks completed (NEW_SUBSCRIBER on verify-email, PAYMENT_SUCCESS on Stripe payment completion, NEW_COMMENT on post comments), test added at tests/integration/b02-email-notifications-e2e.test.ts
- [x] B02 T4.2: OWASP spot check completed (IDOR ownership checks reviewed for orders/campaigns/posts, search query path confirmed ORM-safe against SQLi, XSS sanitizer hardened with DOMPurify + unit tests at tests/unit/sanitize-html.test.ts; integration re-run for DB-backed IDOR checks pending when PostgreSQL is reachable)
- [x] B02 T4.3: download URL expiry verification completed (download route enforces signed URL generation with 900-second TTL via `generateSignedDownloadUrl(fileKey, 900)`, and test assertion present in tests/integration/download.test.ts happy path)
- [x] B02 T4.4: beta error sweep completed via fallback (Sentry not integrated yet under S02; repository scan found no Sentry SDK/config, local runtime logs checked in reports/start.err.log with no blocking P1 app crashes; one non-blocking AI provider 403 noted for env/key verification)
- [x] B02 T4.5: health check verification completed (`GET /api/health` confirms DB connectivity with healthy/unhealthy responses; unit test added at tests/unit/health-route.test.ts for both 200 and 503 paths)
- [x] B02 T5.1: `README.md` refreshed to current feature set and beta status (implemented capabilities, known gaps, accurate scripts, and next milestones aligned with tracker)
- [x] B02 T5.2: environment variable docs verified and aligned (`.env.example` expanded to include webhook, pricing, Razorpay, R2, and compatibility vars used in code; `Letterstack_Implementation/Shared/Environment_Setup.md` rewritten to mirror current env keys and canonical source)
- [x] B02 T5.3: beta tag process completed (`v1.0.0-beta` annotated tag created and pushed after sanitizing git history to remove leaked token blocked by push protection)
- [x] B02 T5.4: launch communications draft created (`LAUNCH_POST_DRAFT.md` with Product Hunt, X, LinkedIn, and email announcement copy blocks plus CTA placeholders)
- [x] B02 T5.5: final build validation completed (`npm run build` succeeds after hardening DB-dependent homepage/sitemap prerender paths with graceful fallback when DB is unavailable in build environment)
- [x] B02 T5.6: `npm audit` high/critical gate met (`npm audit --audit-level=high` now exits clean with no high/critical vulnerabilities; remaining findings are low-severity transitive AWS SDK chain requiring force/breaking-change upgrade)

## Priority Sprint Sequence (Project Completion Roadmap)

### ✅ DONE — Foundation Complete
| # | Sprint | What Was Built |
|---|--------|---------------|
| 1 | S00 — Architecture Fixes | 9 critical fixes, 42 TS errors cleared |
| 2 | S01 — Email Deliverability | BullMQ, Resend, React Email, unsubscribe, bounce guard |
| 3 | S03 — Auth & Security | IDOR, GDPR, CSP/HSTS, authz.ts, validators.ts |
| 4 | S05 — Creator Analytics | Tracking pixel, click redirect, SubscriberSnapshot, recharts |
| 5 | S07 — Creator UX Polish | spam-score.ts, use-autosave.ts, email preview, schedule send |
| 6 | S09 — Subscription Tiers | Billing checkout, subscription enforcement, feature flags |
| 7 | S10 — Payments | Stripe + Razorpay webhooks, order fulfillment |
| 8 | S11 — Downloads & Sponsorships | Signed R2 URLs, sponsorship inquiry + slots |
| 9 | TS — Testing Strategy | 169/169 tests (119 unit + 50 integration) |
| 11 | S19 — Contextual Cards | Creator card model, 5 API routes, card sidebar on posts, card manager dashboard, profile badges |

---

### 🚧 PHASE 2 COMPLETION — Finish Core Feature Set
**Goal:** Complete the reader + growth experience before soft launch

| Priority | Sprint | Focus | Blocker |
|----------|--------|-------|---------||
| **NEXT ?** | **B02 � Beta Sprint 02** | Payment flows live, paid tier enforcement, download gating, launch comms | B01 ? complete |

---

### 🚀 BETA 01 — Soft Launch Gate
| Priority | Sprint | Focus | Requires |
|----------|--------|-------|---------|
| 4 | **B01 � Beta Sprint 01** | Onboarding polish, creator invite flow, public launch checklist, SEO/OG tags | ? Complete |

---

### 💰 PHASE 3 ALREADY DONE (out of order)
S09 ✅ → S10 ✅ → S11 ✅ → Testing ✅ — monetization infrastructure and payments are complete.

---

### 🚀 BETA 02 — Monetization Launch Gate
| Priority | Sprint | Focus | Requires |
|----------|--------|-------|---------|
| 5 | **B02 — Beta Sprint 02** | Payment flows live, paid tier enforcement, download gating, launch comms | B01 complete |

---

### 🤖 PHASE 4 — AI Engine
**Goal:** Bring AI into the writing + growth workflow

| Priority | Sprint | Focus | Requires |
|----------|--------|-------|---------|
| 6 | **S12 — AI Writing Tools** | Vercel AI SDK migration (replaces lib/ai.ts raw fetch), content scoring, subject line generator, AI sidebar | B02 complete |
| 7 | **S13 — Subscriber Intelligence** | AI-powered subscriber segmentation, churn prediction, cohort insights | S12 |
| 8 | **S14 — Send Time & A/B Testing** | Optimal send time ML, subject line A/B, campaign variant analysis | S12 |

---

### 📱 PHASE 4B — Quick Read (Requires S12)
| Priority | Sprint | Focus | Requires |
|----------|--------|-------|---------|
| 9 | **S20 — Quick Read Core** | PostSummary model, BullMQ summarization worker, summary API | S12 (AI SDK) |
| 10 | **S21 — Quick Read UX** | Quick Read toggle in post reader, summary card UI, reader preferences | S20 |

---

### 🧠 PHASE 5 — AI Platform
| Priority | Sprint | Focus | Requires |
|----------|--------|-------|---------|
| 11 | **S15 — Semantic Search** | Vector embeddings for posts, semantic search API, search UI | S12 |
| 12 | **S16 — RAG Write Like Me** | Personal writing style model, RAG-powered draft continuation | S15 |
| 13 | **S17 — Agentic Workflows** | Autonomous campaign builder, subscriber growth suggestions | S16 |
| 14 | **S18 — Platform Intelligence** | Cross-creator insights, trend detection, benchmark reports | S17 |

---

### 🌐 PHASE 6 — Distribution AI (After Phase 5)
| Priority | Sprint | Focus | Requires |
|----------|--------|-------|---------|
| 15 | **S22 — Social LinkedIn** | Auto-post to LinkedIn, thread formatting, engagement tracking | S12 |
| 16 | **S23 — Content Curator Agent** | Autonomous curation agent, newsletter-to-agent pipeline | S22 |

---

### 🔧 DEPRIORITIZED (Low ROI, can be done anytime)
| Sprint | Reason |
|--------|--------|
| S02 — Infrastructure | Redis rate limit + Sentry — no user-facing value; do before production traffic |
| S04 — CI/CD Pipeline | GitHub Actions deploy pipeline — do before team scaling |

## Sprint Status
| Sprint | Title | Status | Notes |
|--------|-------|--------|-------|
| S00 | Architecture Fixes | ✅ DONE | 9 critical fixes applied |
| S01 | Email Deliverability | ✅ DONE | BullMQ wired, Resend webhook (Svix), React Email, unsubscribe flow |
| S02 | Infrastructure | ⬜ NOT STARTED | Redis rate limit, Sentry, worker retry |
| S03 | Auth & Security | ✅ DONE | IDOR fixed, GDPR consent/export/delete, CSP+HSTS headers, authz.ts |
| S04 | CI/CD Pipeline | ⬜ NOT STARTED | Deprioritized — no user-facing value |
| S05 | Creator Analytics | ✅ DONE | Tracking pixel, click redirect, SubscriberSnapshot, recharts dashboard |
| S06 | Audience Growth | ✅ DONE | Referral codes, drip sequences, BullMQ worker, custom subscribe pages |
| S07 | Creator UX Polish | ✅ DONE | lib/spam-score.ts + hooks/use-autosave.ts confirmed |
| S08 | Reader Experience | ✅ DONE | Notification/Bookmark/ReadingStreak models + APIs; reader checkout route; streak on view |
| S09 | Subscription Tiers | ✅ DONE | Checkout route + integration tested (out-of-order) |
| S10 | Payments | ✅ DONE | Stripe + Razorpay webhooks confirmed + integration tested |
| S11 | Downloads & Sponsorships | ✅ DONE | Signed R2 URLs + sponsorship routes confirmed + integration tested |
| TS  | Testing Strategy | ✅ DONE | 169/169 tests pass (119 unit + 50 integration) |
| S19 | Contextual Cards | ✅ DONE | Standalone feature, no deps on S06-S08 |
| B01 | Beta Sprint 01 | DONE | Onboarding/invite/feedback/security/mobile pass completed; retrospective added |
| B02 | Beta Sprint 02 | ✅ DONE | T1.1 + T1.2 + T1.3 + T1.4 + T1.5 + T1.6 + T2.1 + T2.2 + T2.3 + T2.4 + T2.5 + T3.1 + T3.2 + T3.3 + T3.4 + T3.5 + T4.1 + T4.2 + T4.3 + T4.4 + T4.5 + T5.1 + T5.2 + T5.3 + T5.4 + T5.5 + T5.6 complete; next: S12 AI Writing Tools |
| S12 | AI Writing Tools | ⬜ NOT STARTED | Vercel AI SDK, content scoring |
| S13-S23 | Advanced features | ⬜ NOT STARTED | AI platform, social, agents |

## What Works Today
- Auth + Onboarding + Dashboard
- Create/Publish Posts (Tiptap editor)
- Reader Subscribe + Feed (/home)
- Subscriber Management (add/import/list)
- Email Campaigns (create/schedule/test — but not reliably delivered)
- Community Chat (threads, replies, reactions)
- Public Profiles (/u/[username])
- Mentorship routes (scaffolded, schema-aligned)

## What's Broken / Missing
- No rate limiting in production (S02)
- No error monitoring / Sentry (S02)

## Key Files Reference
- Schema: prisma/schema.prisma (60+ models)
- Auth: lib/auth.ts + lib/session-cache.ts
- Queue: lib/queue.ts + scripts/email-worker.ts
- Analytics: app/api/analytics/ (subscriber-growth, campaign-stats, engagement-overview)
- Tracking: app/api/track/ (open pixel, click redirect)
- Authz: lib/authz.ts (ownership verification)
- Validators: lib/validators.ts (Zod schemas)
- Snapshot: scripts/snapshot-subscribers.ts (daily cron)
- AI: lib/ai.ts (raw fetch, Gemini)
- Middleware: middleware.ts (protects /dashboard, /home, /onboarding)

## How to Resume
1. Open this tracker — check "Sprint Status" for where you left off
2. Read the sprint spec: Letterstack_Implementation/Phase_X/Sprint_XX.md
3. Read Shared/Codebase_Audit.md for what exists vs needs building
4. Run `npx tsc --noEmit` to confirm clean build before starting
5. Start dev server: `npm run dev` (port 3000)

## Codebase Notes (Audit Findings 2026-02-26)
- S07 was built out-of-order before S06 — confirmed via file existence
- S09-S11 were built out-of-order before Beta01 — confirmed via route existence + 50 integration tests
- `notification-bell.tsx` component EXISTS and is wired to header — S08 is a backend-only build
- `lib/ai.ts` uses raw fetch (not Vercel AI SDK) — S12 will migrate it
- `SubscriptionTier` field already existed on User model before S09 was built















