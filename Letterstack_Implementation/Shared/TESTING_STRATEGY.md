# Testing Strategy — Letterstack Platform (Project-Wide)

> **Version**: 2.0 | **Created**: 2026-02-26 | **Status**: PLANNED
> **Scope**: All features across Phases 0–3 + future phase coverage plan
> **Position in Execution Order**: After Sprint 11, before Beta Sprint 02
> **Model Split**: ~40% Opus / ~60% Sonnet

---

## Current State Assessment

### What We Have
| Check | Status |
|-------|--------|
| TypeScript strict mode (`tsc --noEmit`) | ✅ Passing — catches type errors |
| ESLint | ✅ Configured — catches lint issues |
| Unit test runner (Vitest/Jest) | ❌ Not installed |
| Integration tests (API routes) | ❌ None |
| E2E tests (Playwright/Cypress) | ❌ None |
| Component tests | ❌ None |
| Test database | ❌ Not configured |
| CI test pipeline | ❌ Not configured |
| Test coverage reporting | ❌ Not configured |

### Codebase Scale (as of Sprint 11)
| Metric | Count |
|--------|-------|
| API route files | 96 |
| Prisma models | 39 |
| Prisma enums | 33 |
| lib/ utility files | 22+ |
| Interactive components | 33+ |
| Custom hooks | 1 (`use-autosave`) |
| BullMQ workers | 2 (email-campaign, sync-subscriptions) |

---

## Risk-Prioritized Gap Analysis

### 🔴 P0 — Critical (Money, Security, Auth)

| Feature Area | Files | Risk |
|-------------|-------|------|
| Stripe webhook handler | `app/api/webhooks/stripe/route.ts` | Handles payments — regression = lost revenue or double charges |
| Razorpay webhook handler | `app/api/webhooks/razorpay/route.ts` | India payments — same risk as Stripe |
| Digital download delivery | `app/api/orders/[id]/download/route.ts` | 7-layer security chain — any break = unauthorized access |
| `lib/authz.ts` — IDOR prevention | `requirePublication`, `canAccessCampaign`, etc. | Every API route depends on these — wrong check = data leak |
| `lib/features.ts` — tier config | `TIER_FEATURES`, `minimumTierFor()` | Gate logic — wrong config = free access to paid features |
| `checkFeature()` + `checkLimit()` | Inside `lib/authz.ts` | Enforcement layer — feeds PaywallGate + all premium routes |
| Billing checkout + portal | `app/api/billing/create-checkout/route.ts`, `portal/route.ts` | Direct money flow — Stripe session creation |
| `lib/storage.ts` — signed URLs | `uploadFile()`, `generateSignedDownloadUrl()` | Wrong config = public access to paid downloads |
| Webhook idempotency | `WebhookEvent` model + dedup logic | Double-processing = duplicate orders, wrong tier assignments |
| `lib/stripe.ts` — SDK wrappers | `createCheckoutSession()`, `cancelSubscription()`, etc. | Incorrect params = failed or wrong charges |
| `lib/razorpay.ts` — SDK wrappers | `verifyWebhookSignature()`, `createOrder()`, etc. | Signature bypass = spoofed payments |

### 🟡 P1 — High (Core Product, Deliverability, Data Integrity)

| Feature Area | Files | Risk |
|-------------|-------|------|
| Campaign email sending | `app/api/campaigns/send/route.ts` + BullMQ worker | Core product — regression = emails don't send |
| `lib/rate-limit.ts` | `rateLimit()`, presets | Currently in-memory Map — needs Redis upgrade + tests |
| `lib/validators.ts` — Zod schemas | 6 schemas (email, slug, pagination, etc.) | Input boundary — all routes depend on these |
| Middleware route protection | `middleware.ts` | Auth boundary for all protected pages |
| Track open/click endpoints | `app/api/track/open/...`, `click/...` | SSRF risk on click redirect; analytics accuracy |
| Resend webhook (bounces) | `app/api/webhooks/resend/route.ts` | Deliverability — unhandled bounces = blocked sending |
| Subscription sync cron | `lib/jobs/sync-subscriptions.ts` | Consistency fallback — Stripe ↔ DB tier drift |
| Sponsorship state machine | 4 routes under `app/api/sponsorships/` | AVAILABLE→PENDING→CONFIRMED→DELIVERED must be enforced |
| Post access (paywall) | `app/api/posts/[id]/access/route.ts` | Wrong check = paid content leaked to free readers |
| Admin sync trigger | `app/api/admin/sync-subscriptions/route.ts` | Must require admin auth — exposed = manual tier manipulation |

### 🟢 P2 — Medium (Features, Analytics, User Flows)

| Feature Area | Files | Risk |
|-------------|-------|------|
| `lib/spam-score.ts` | `calculateSpamScore()` — pure function | Easy win — fully testable, high value |
| `lib/utils.ts` | `generateSlug()`, `formatCurrency()`, `cn()` | Pure helpers — quick to test |
| `lib/image-utils.ts` | `extractFirstImage()`, `generateGradientPlaceholder()` | Pure helpers |
| `lib/selects.ts` | 6 select configs | Verify no sensitive fields (password, tokens) leak |
| Revenue dashboard | `app/api/monetize/revenue/route.ts` | Wrong MRR/metrics = bad business decisions |
| Analytics APIs (3) | `subscriber-growth`, `campaign-stats`, `engagement-overview` | Aggregation accuracy |
| Products CRUD | `app/api/monetize/products/route.ts` | Standard CRUD — moderate risk |
| Orders CRUD | `app/api/monetize/orders/route.ts` | Read-only listing — moderate risk |
| Discounts | `app/api/monetize/discounts/route.ts` | Discount abuse if validation weak |
| Contextual cards | `app/api/cards/route.ts` | URL sanitization, tier validation |

### 🟤 P3 — Lower Priority (Community, Jobs, Mentorship)

| Feature Area | Files | Risk |
|-------------|-------|------|
| Chat threads + replies | 6 routes under `app/api/chat/` | Social features — lower financial risk |
| Jobs board | 5 routes under `app/api/jobs/` | CRUD — standard patterns |
| Mentorship | 12 routes under `app/api/mentorship/` | Complex but lower urgency |
| Challenges | 8 routes under `app/api/challenges/` | Gamification — lowest risk |
| Post comments/likes/restacks | Under `app/api/posts/[id]/` | Social interactions |
| User follow/block/mute | Under `app/api/users/` | Social features |
| Notifications | `app/api/notifications/route.ts` | Quality-of-life feature |
| Search | `app/api/search/route.ts` | Read-only, low risk |

---

## Testing Architecture

### Three-Layer Strategy

```
┌──────────────────────────────────────────────────────────────────────┐
│                         TESTING PYRAMID                               │
│                                                                       │
│                          ╱ ╲                                          │
│                         ╱ E2E ╲         ← 8-12 critical user flows   │
│                        ╱(Playwright)╲     Auth → Publish → Pay → DL  │
│                       ╱──────────────╲                                │
│                      ╱  Integration    ╲  ← 40-50 API route tests    │
│                     ╱ (Vitest + Prisma) ╲   Webhooks, CRUD, auth     │
│                    ╱────────────────────╲                             │
│                   ╱       Unit            ╲ ← 30-40 pure logic       │
│                  ╱   (Vitest + mocks)      ╲  Validators, helpers    │
│                 ╱───────────────────────────╲                         │
│                                                                       │
│  Run order:  Unit → Integration → E2E (fail fast)                    │
│  Total target: ~100 tests, growing per sprint                        │
└──────────────────────────────────────────────────────────────────────┘
```

### Tool Selection

| Tool | Purpose | Why This One |
|------|---------|-------------|
| **Vitest** | Unit + Integration tests | Native ESM, fast HMR, compatible with Next.js 15, same config as Vite |
| **@testing-library/react** | Component tests | Standard React testing, accessibility-aware queries |
| **Playwright** | E2E browser tests | Microsoft-backed, multi-browser, best Next.js support, built-in auto-wait |
| **Prisma test utils** | DB isolation | `$transaction` rollback pattern — each test gets clean state |
| **msw** (Mock Service Worker) | External API mocks | Intercept Stripe/Razorpay/Resend calls without hitting real APIs |

### Test Database Strategy

```
Production DB:  letterstack        (port 5432)
Test DB:        letterstack_test   (port 5432, same server)

Before suite:   prisma db push --force-reset (on test DB only)
Per test:       prisma.$transaction with rollback OR cleanup afterEach
After suite:    drop test DB (optional)
```

Environment variable: `DATABASE_URL_TEST=postgresql://user:pass@localhost:5432/letterstack_test`

---

## Sprint Breakdown (8 Days)

### Day 1 — Test Infrastructure Setup (Sonnet)

| ID | Task | Model |
|----|------|-------|
| T1.1 | Install: `vitest @vitest/ui @vitest/coverage-v8 @testing-library/react @testing-library/jest-dom jsdom msw` | 🟢 |
| T1.2 | Create `vitest.config.ts` — jsdom env, `@/` path alias, coverage thresholds, include/exclude | 🟢 |
| T1.3 | Create `tests/setup.ts` — global setup: mock `next/navigation`, `next-auth`, `next/headers` | 🟢 |
| T1.4 | Create `tests/helpers/db.ts` — test Prisma client → `letterstack_test`, cleanup utilities | 🟢 |
| T1.5 | Create `tests/helpers/auth.ts` — mock session factory: `mockSession({ userId, email, tier })` | 🟢 |
| T1.6 | Create `tests/helpers/fixtures.ts` — test data factories (user, publication, product, order, etc.) | 🟢 |
| T1.7 | Create `tests/helpers/request.ts` — helper to call Next.js route handlers with mock Request/params | 🟢 |
| T1.8 | Add scripts to `package.json`: `test`, `test:watch`, `test:coverage`, `test:ui` | 🟢 |
| T1.9 | Create `.env.test` with test database URL and dummy API keys | 🟢 |
| T1.10 | Verify: `npm run test` runs and exits clean (zero tests, zero errors) | 🟢 |

### Day 2 — Unit Tests: Pure Logic + Validators (Sonnet)

| ID | Task | Model | Target File |
|----|------|-------|-------------|
| T2.1 | Test `lib/features.ts` — `minimumTierFor()` per feature, `TIER_FEATURES` config correct | 🟢 | `tests/unit/features.test.ts` |
| T2.2 | Test `lib/authz.ts` — `checkFeature()` allow/deny per tier (FREE, PRO, BUSINESS) | 🟢 | `tests/unit/authz.test.ts` |
| T2.3 | Test `lib/authz.ts` — `checkLimit()` enforces POST_LIMIT, SUBSCRIBER_LIMIT per tier | 🟢 | `tests/unit/authz.test.ts` |
| T2.4 | Test `lib/validators.ts` — all 6 Zod schemas: valid inputs, edge cases, rejection | 🟢 | `tests/unit/validators.test.ts` |
| T2.5 | Test `lib/spam-score.ts` — `calculateSpamScore()`: known spam → high score, clean → low | 🟢 | `tests/unit/spam-score.test.ts` |
| T2.6 | Test `lib/storage.ts` — `buildProductFileKey()` sanitizes filenames (spaces, slashes, unicode) | 🟢 | `tests/unit/storage.test.ts` |
| T2.7 | Test `lib/utils.ts` — `generateSlug()`, `formatCurrency()`, `formatDate()`, `truncate()` | 🟢 | `tests/unit/utils.test.ts` |
| T2.8 | Test `lib/image-utils.ts` — `extractFirstImage()` from HTML, `generateGradientPlaceholder()` | 🟢 | `tests/unit/image-utils.test.ts` |
| T2.9 | Test `lib/selects.ts` — verify no sensitive fields (password, token, secret) in any select | 🟢 | `tests/unit/selects.test.ts` |
| T2.10 | Test `lib/tokens.ts` — `generateUnsubscribeToken()` produces valid HMAC | 🟢 | `tests/unit/tokens.test.ts` |

**Expected**: ~30 unit tests, all passing, < 2s total.

### Day 3 — Integration Tests: Payment Webhooks (Opus)

| ID | Task | Model | Target File |
|----|------|-------|-------------|
| T3.1 | Test Stripe webhook: `checkout.session.completed` → creates Order(PAID) | 🔴 | `tests/integration/webhooks/stripe.test.ts` |
| T3.2 | Test Stripe webhook: `customer.subscription.deleted` → downgrades user tier to FREE | 🔴 | `tests/integration/webhooks/stripe.test.ts` |
| T3.3 | Test Stripe webhook: `customer.subscription.updated` → updates tier correctly | 🔴 | `tests/integration/webhooks/stripe.test.ts` |
| T3.4 | Test Stripe webhook: duplicate event ID → 200 but no double-process (idempotency) | 🔴 | `tests/integration/webhooks/stripe.test.ts` |
| T3.5 | Test Stripe webhook: invalid signature → returns 400 | 🔴 | `tests/integration/webhooks/stripe.test.ts` |
| T3.6 | Test Razorpay webhook: `payment.captured` → creates Order, sets `downloadExpiresAt` | 🔴 | `tests/integration/webhooks/razorpay.test.ts` |
| T3.7 | Test Razorpay webhook: `subscription.activated` → upgrades user tier | 🔴 | `tests/integration/webhooks/razorpay.test.ts` |
| T3.8 | Test Razorpay webhook: invalid HMAC → returns 401 | 🔴 | `tests/integration/webhooks/razorpay.test.ts` |
| T3.9 | Test Resend webhook: bounce → marks subscriber as bounced | 🟢 | `tests/integration/webhooks/resend.test.ts` |
| T3.10 | Test billing checkout: creates Stripe session with correct params | 🔴 | `tests/integration/billing/checkout.test.ts` |

**Expected**: ~10 integration tests, < 5s (mocked external APIs, real test DB).

### Day 4 — Integration Tests: Download Security + Sponsorships (Opus)

| ID | Task | Model | Target File |
|----|------|-------|-------------|
| T4.1 | Download: valid order + within limits → 302 redirect to signed URL | 🔴 | `tests/integration/orders/download.test.ts` |
| T4.2 | Download: wrong user (not order owner) → 403 | 🔴 | `tests/integration/orders/download.test.ts` |
| T4.3 | Download: exceeded `maxDownloads` → 403 DOWNLOAD_LIMIT_REACHED | 🔴 | `tests/integration/orders/download.test.ts` |
| T4.4 | Download: expired `downloadExpiresAt` → 410 DOWNLOAD_EXPIRED | 🔴 | `tests/integration/orders/download.test.ts` |
| T4.5 | Download: ORDER not PAID → 403 | 🔴 | `tests/integration/orders/download.test.ts` |
| T4.6 | Download: product not DIGITAL_DOWNLOAD → 400 | 🔴 | `tests/integration/orders/download.test.ts` |
| T4.7 | Sponsorship: create slot → 201 (owner only) | 🟢 | `tests/integration/sponsorships/slots.test.ts` |
| T4.8 | Sponsorship: inquire on AVAILABLE slot → PENDING + Sponsorship created | 🟢 | `tests/integration/sponsorships/inquire.test.ts` |
| T4.9 | Sponsorship: inquire on PENDING slot → 409 Conflict | 🟢 | `tests/integration/sponsorships/inquire.test.ts` |
| T4.10 | Sponsorship: full lifecycle AVAILABLE→PENDING→CONFIRMED→DELIVERED | 🔴 | `tests/integration/sponsorships/lifecycle.test.ts` |
| T4.11 | Sponsorship: invalid transition (skip steps) → 409 | 🔴 | `tests/integration/sponsorships/lifecycle.test.ts` |

**Expected**: ~11 integration tests.

### Day 5 — Integration Tests: Auth, Posts, Campaigns, Analytics (Split)

| ID | Task | Model | Target File |
|----|------|-------|-------------|
| T5.1 | Auth: sign up with valid data → user created + session | 🟢 | `tests/integration/auth/signup.test.ts` |
| T5.2 | Auth: sign up with duplicate email → 409 | 🟢 | `tests/integration/auth/signup.test.ts` |
| T5.3 | Auth: access protected route without session → 401 | 🟢 | `tests/integration/auth/protection.test.ts` |
| T5.4 | Posts: create post → 201 + correct fields in DB | 🟢 | `tests/integration/posts/crud.test.ts` |
| T5.5 | Posts: access paid post as free reader → blocked by paywall | 🔴 | `tests/integration/posts/access.test.ts` |
| T5.6 | Posts: access paid post as paid subscriber → allowed | 🔴 | `tests/integration/posts/access.test.ts` |
| T5.7 | Campaigns: send campaign → enqueues BullMQ job | 🟢 | `tests/integration/campaigns/send.test.ts` |
| T5.8 | Campaigns: test send → sends to single email | 🟢 | `tests/integration/campaigns/test-send.test.ts` |
| T5.9 | Analytics: subscriber-growth returns time-series data | 🟢 | `tests/integration/analytics/growth.test.ts` |
| T5.10 | Revenue: GET returns correct totalRevenue, MRR, monthly breakdown | 🟢 | `tests/integration/monetize/revenue.test.ts` |
| T5.11 | Tier gate: FREE user calling PRO-only feature → 403 upgrade required | 🟢 | `tests/integration/monetize/tier-gate.test.ts` |
| T5.12 | Admin sync: without admin secret → 401 | 🟢 | `tests/integration/admin/sync.test.ts` |

**Expected**: ~12 integration tests.

### Day 6 — Integration Tests: Subscribers, File Upload, IDOR Checks (Split)

| ID | Task | Model | Target File |
|----|------|-------|-------------|
| T6.1 | Subscribe: public subscribe → subscriber created as PENDING | 🟢 | `tests/integration/subscribers/subscribe.test.ts` |
| T6.2 | Subscribe: verify email token → subscriber becomes ACTIVE | 🟢 | `tests/integration/subscribers/subscribe.test.ts` |
| T6.3 | Unsubscribe: valid unsubscribe token → subscriber UNSUBSCRIBED | 🟢 | `tests/integration/subscribers/unsubscribe.test.ts` |
| T6.4 | Unsubscribe: invalid/tampered token → 400 | 🟢 | `tests/integration/subscribers/unsubscribe.test.ts` |
| T6.5 | File upload: valid file + owner + DIGITAL_DOWNLOAD product → uploaded to R2 | 🔴 | `tests/integration/products/upload.test.ts` |
| T6.6 | File upload: file too large (>100MB) → 400 | 🟢 | `tests/integration/products/upload.test.ts` |
| T6.7 | File upload: invalid MIME type → 400 | 🟢 | `tests/integration/products/upload.test.ts` |
| T6.8 | IDOR: user A tries to access user B's campaign → 403 | 🔴 | `tests/integration/security/idor.test.ts` |
| T6.9 | IDOR: user A tries to access user B's product → 403 | 🔴 | `tests/integration/security/idor.test.ts` |
| T6.10 | IDOR: user A tries to access user B's subscriber list → 403 | 🔴 | `tests/integration/security/idor.test.ts` |
| T6.11 | Track click: valid redirect URL → 302 | 🟢 | `tests/integration/tracking/click.test.ts` |
| T6.12 | Track click: malicious redirect URL (SSRF) → blocked | 🔴 | `tests/integration/tracking/click.test.ts` |

**Expected**: ~12 integration tests.

### Day 7 — E2E Tests: Critical User Flows (Opus)

| ID | Task | Model | Target File |
|----|------|-------|-------------|
| T7.1 | Install Playwright: `npx playwright install` | 🟢 | — |
| T7.2 | Create `playwright.config.ts` — base URL, test DB, screenshot on failure | 🟢 | `playwright.config.ts` |
| T7.3 | E2E: Sign up → create publication → publish first post → post visible | 🔴 | `tests/e2e/creator-onboarding.spec.ts` |
| T7.4 | E2E: Creator opens sponsorship slot → sponsor books → creator confirms → delivered | 🔴 | `tests/e2e/sponsorship-flow.spec.ts` |
| T7.5 | E2E: Reader visits publication → subscribes (free) → sees post in library | 🔴 | `tests/e2e/reader-subscribe.spec.ts` |
| T7.6 | E2E: Creator creates digital product → uploads file → product visible | 🔴 | `tests/e2e/digital-product.spec.ts` |
| T7.7 | E2E: Monetize dashboard loads → revenue cards → sponsorship nav → products nav | 🔴 | `tests/e2e/monetize-dashboard.spec.ts` |
| T7.8 | E2E: Creator writes campaign → sends test email → schedules campaign | 🔴 | `tests/e2e/campaign-workflow.spec.ts` |
| T7.9 | E2E: Chat — creator posts thread → reader replies → thread shows reply count | 🔴 | `tests/e2e/chat-flow.spec.ts` |
| T7.10 | E2E: Unauthenticated user visits /dashboard → redirected to /auth/signin | 🟢 | `tests/e2e/auth-redirect.spec.ts` |

**Expected**: 8 E2E tests covering highest-value user journeys.

### Day 8 — CI Integration + Coverage Gates + Cleanup (Sonnet)

| ID | Task | Model | Target File |
|----|------|-------|-------------|
| T8.1 | Create `.github/workflows/test.yml` — runs on PR to `main`/`develop` | 🟢 | `.github/workflows/test.yml` |
| T8.2 | CI job: PostgreSQL service container + `letterstack_test` DB | 🟢 | — |
| T8.3 | CI pipeline: `lint → tsc → vitest → playwright` (fail-fast) | 🟢 | — |
| T8.4 | Set coverage thresholds in `vitest.config.ts` | 🟢 | `vitest.config.ts` |
| T8.5 | Add coverage badge to `README.md` | 🟢 | `README.md` |
| T8.6 | Final pass: run full suite locally, fix flaky tests, verify deterministic | 🟢 | — |

---

## File Structure

```
📁 tests/
├── setup.ts                           ← Global: mock next/navigation, next-auth, next/headers
├── 📁 helpers/
│   ├── db.ts                          ← Test Prisma client → letterstack_test, cleanup
│   ├── auth.ts                        ← Mock session factory
│   ├── fixtures.ts                    ← Reusable factories (user, publication, product, order, etc.)
│   └── request.ts                     ← Call Next.js route handlers with mock Request
│
├── 📁 unit/                           ← Day 2: ~30 tests
│   ├── features.test.ts               ← TIER_FEATURES, minimumTierFor()
│   ├── authz.test.ts                  ← checkFeature(), checkLimit()
│   ├── validators.test.ts             ← 6 Zod schemas
│   ├── spam-score.test.ts             ← calculateSpamScore()
│   ├── storage.test.ts                ← buildProductFileKey()
│   ├── utils.test.ts                  ← generateSlug(), formatCurrency(), etc.
│   ├── image-utils.test.ts            ← extractFirstImage()
│   ├── selects.test.ts                ← verify no sensitive field leaks
│   └── tokens.test.ts                 ← generateUnsubscribeToken()
│
├── 📁 integration/                    ← Days 3-6: ~45 tests
│   ├── 📁 webhooks/
│   │   ├── stripe.test.ts             ← 5 tests: events + idempotency + signature
│   │   ├── razorpay.test.ts           ← 3 tests: events + HMAC
│   │   └── resend.test.ts             ← 1 test: bounce handling
│   ├── 📁 billing/
│   │   └── checkout.test.ts           ← Stripe session creation
│   ├── 📁 orders/
│   │   └── download.test.ts           ← 6 tests: full 7-layer security chain
│   ├── 📁 sponsorships/
│   │   ├── slots.test.ts              ← CRUD + ownership
│   │   ├── inquire.test.ts            ← Inquiry + conflict
│   │   └── lifecycle.test.ts          ← Full state machine
│   ├── 📁 auth/
│   │   ├── signup.test.ts             ← Registration + duplicates
│   │   └── protection.test.ts         ← Route protection
│   ├── 📁 posts/
│   │   ├── crud.test.ts               ← Create post
│   │   └── access.test.ts             ← Paywall enforcement
│   ├── 📁 campaigns/
│   │   ├── send.test.ts               ← BullMQ enqueue
│   │   └── test-send.test.ts          ← Single email
│   ├── 📁 subscribers/
│   │   ├── subscribe.test.ts          ← Public subscribe + email verify
│   │   └── unsubscribe.test.ts        ← Token validation
│   ├── 📁 products/
│   │   └── upload.test.ts             ← File upload validation + R2
│   ├── 📁 analytics/
│   │   └── growth.test.ts             ← Subscriber growth API
│   ├── 📁 monetize/
│   │   ├── revenue.test.ts            ← Aggregation accuracy
│   │   └── tier-gate.test.ts          ← FREE vs PRO enforcement
│   ├── 📁 admin/
│   │   └── sync.test.ts               ← Admin auth required
│   ├── 📁 tracking/
│   │   └── click.test.ts              ← Redirect + SSRF prevention
│   └── 📁 security/
│       └── idor.test.ts               ← Cross-user access blocked
│
└── 📁 e2e/                            ← Day 7: 8 tests
    ├── creator-onboarding.spec.ts     ← Sign up → publish
    ├── sponsorship-flow.spec.ts       ← Full sponsorship lifecycle
    ├── reader-subscribe.spec.ts       ← Reader → subscribe → library
    ├── digital-product.spec.ts        ← Upload → product visible
    ├── monetize-dashboard.spec.ts     ← Dashboard renders + nav
    ├── campaign-workflow.spec.ts      ← Write → test send → schedule
    ├── chat-flow.spec.ts              ← Thread → reply → counts
    └── auth-redirect.spec.ts          ← Unauth → redirect to signin

📄 vitest.config.ts
📄 playwright.config.ts
📄 .env.test
```

---

## Test Data Strategy

### Factories (`tests/helpers/fixtures.ts`)

```typescript
// Each factory returns a minimal valid record, all fields overridable
createTestUser({ tier?, name?, email? })        → User
createTestPublication({ userId })                → Publication
createTestPost({ publicationId, status? })       → Post
createTestSubscriber({ publicationId, status? }) → Subscriber
createTestCampaign({ publicationId, status? })   → EmailCampaign
createTestProduct({ publicationId, type? })      → Product
createTestOrder({ productId, customerEmail, status? }) → Order
createTestSponsorshipSlot({ publicationId, status? })  → SponsorshipSlot
createTestSponsorship({ slotId, status? })              → Sponsorship
createTestWebhookEvent({ provider, externalEventId })   → WebhookEvent
```

### Database Isolation Patterns

**Pattern A — Transaction Rollback** (fast, for pure DB tests):
```typescript
it("creates an order", async () => {
  await testPrisma.$transaction(async (tx) => {
    const user = await tx.user.create({ data: createTestUser() });
    // ... test logic ...
    throw new Error("ROLLBACK");
  }).catch((e) => { if (e.message !== "ROLLBACK") throw e; });
});
```

**Pattern B — Cleanup After** (when testing route handlers that use global prisma):
```typescript
afterEach(async () => {
  await testPrisma.order.deleteMany({ where: { customerEmail: { contains: "@test.letterstack" } } });
  await testPrisma.user.deleteMany({ where: { email: { contains: "@test.letterstack" } } });
});
```

### External API Mocking (MSW)

```typescript
// Stripe — mock constructEvent(), checkout.sessions.create, etc.
// Razorpay — mock verifyWebhookSignature(), orders.create, etc.
// Resend — mock sendEmail()
// R2 (S3) — mock PutObjectCommand, GetObjectCommand via aws-sdk-client-mock
```

---

## Coverage Targets

### Initial (Day 8)

| Area | Minimum |
|------|---------|
| `lib/features.ts` | 90% |
| `lib/authz.ts` | 85% |
| `lib/validators.ts` | 90% |
| `lib/storage.ts` | 80% |
| `lib/spam-score.ts` | 90% |
| `lib/utils.ts` | 80% |
| `app/api/webhooks/` | 70% |
| `app/api/orders/` | 80% |
| `app/api/sponsorships/` | 70% |
| `app/api/billing/` | 60% |
| `app/api/monetize/` | 60% |
| **Overall project** | **40%** |

### Growth Targets

| Milestone | Overall Target | Focus |
|-----------|---------------|-------|
| Beta Sprint 02 | 55% | Add discount + campaign tests |
| Phase 4 launch | 65% | Add AI endpoint tests |
| Phase 5 launch | 70% | Add RAG + semantic search tests |
| Post-launch stable | 75% | Mature — all critical paths covered |

---

## Future Phase Test Additions

As new phases are built, tests follow immediately in the same sprint:

| Phase | Features | Tests to Add |
|-------|----------|-------------|
| **Phase 4: AI Engine** (S12-S14) | AI writing tools, engagement scoring, A/B testing | Unit: AI prompt templates, scoring algo. Integration: AI API endpoints. E2E: AI writing assistant flow |
| **Phase 4B: Quick Read** (S20-S21) | PostSummary, AI summaries, explore cards | Unit: summary generation. Integration: summary API. E2E: Quick Read toggle |
| **Phase 5: AI Platform** (S15-S18) | pgvector search, RAG, agentic workflows | Unit: embedding generation. Integration: search API, RAG retrieval. E2E: "Ask my newsletter" |
| **Phase 6: Distribution** (S22-S23) | LinkedIn cross-post, content curator agent, BYOK | Unit: AI reformatter, crypto. Integration: LinkedIn OAuth, BYOK key management. E2E: cross-post flow |

Each phase sprint file should include a "Testing" section with test IDs that follow the naming convention: `tests/{unit|integration|e2e}/{feature-area}/{name}.test.ts`.

---

## Relationship to Existing Sprints

### Sprint 04 (CI/CD Pipeline) — Overlap

Sprint 04 Day 1 planned Vitest setup + unit tests for `lib/rate-limit.ts` and `lib/authz.ts`. This testing strategy **supersedes Sprint 04 Day 1** with:
- Full project-wide coverage (not just 2 files)
- Integration tests (not in Sprint 04)
- E2E tests (not in Sprint 04)
- Test database isolation strategy
- External API mocking with MSW

**Recommendation**: Merge Sprint 04 T1.1-T1.6 into this plan's Day 1. Keep Sprint 04 Days 2-5 (GitHub Actions, staging, linting, husky) as separate effort.

### Beta Sprint 02 (Monetization Go-Live) — Dependency

This testing strategy automates the manual QA checks planned for Beta Sprint 02 Day 1:

| Beta Sprint 02 Task | Automated By |
|---------------------|-------------|
| T1.1 Stripe checkout → webhook → access | `tests/integration/webhooks/stripe.test.ts` |
| T1.2 Upload → purchase → download | `tests/e2e/digital-product.spec.ts` |
| T1.3 Subscription cancel → revoke → re-sub | `tests/integration/webhooks/stripe.test.ts` |
| T1.4 Razorpay payment → order | `tests/integration/webhooks/razorpay.test.ts` |
| T1.5 Discount codes | `tests/integration/monetize/discounts.test.ts` (add in B02) |
| T4.1 BullMQ to 1000 subs | **Stays manual** — load test |
| T4.2 OWASP spot check | **Partially automated** by `tests/integration/security/idor.test.ts` |
| T4.3 Download URL expires | `tests/integration/orders/download.test.ts` |

---

## Execution Order

```
Sprint 11 ✅ (current — Downloads + Sponsorships complete)
         │
         ▼
Testing Strategy (8 days — THIS DOCUMENT)
  Day 1: Infrastructure
  Day 2: Unit tests (~30)
  Day 3: Payment webhook integration tests
  Day 4: Download + sponsorship integration tests
  Day 5: Auth + post + campaign integration tests
  Day 6: Subscriber + upload + IDOR integration tests
  Day 7: E2E tests (8 flows)
  Day 8: CI pipeline + coverage gates
         │
         ▼
Sprint 04 Days 2-5 (GitHub Actions, staging, linting — 4 days)
         │
         ▼
Beta Sprint 02 (Monetization Go-Live — backed by automated tests)
```

---

## Success Criteria

✅ `npm run test` — all unit + integration tests pass in < 15 seconds
✅ `npx playwright test` — all E2E tests pass in < 90 seconds
✅ `npm run test:coverage` — meets minimum thresholds per area
✅ No test touches production database — all point to `letterstack_test`
✅ Tests are deterministic — no flaky failures on re-run
✅ External APIs (Stripe, Razorpay, Resend, R2) are mocked — no real calls
✅ Payment webhook tests verify idempotency
✅ Sponsorship tests verify full state machine + invalid transitions blocked
✅ Download tests verify all 7 layers of security chain
✅ IDOR tests verify cross-user access blocked on campaigns, products, subscribers
✅ SSRF test on click tracker verifies malicious redirect URLs blocked
✅ Every future sprint includes tests in the sprint file itself
