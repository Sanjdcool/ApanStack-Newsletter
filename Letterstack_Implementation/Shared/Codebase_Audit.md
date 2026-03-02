# 🔍 Codebase Audit — Letterstack

> **Critical Context**: Unlike a greenfield project, Letterstack is an **existing live codebase**.
> Before writing ANY code in a sprint, read this file to avoid rebuilding what already exists.
> Last updated: 2026-02-24 (post Phase 0 fixes)

---

## ⚡ Key Difference vs Greenfield Build

| Approach | Greenfield | Letterstack (This Project) |
|----------|-----------|---------------------------|
| Starting point | Empty repo | Working app with schema + APIs |
| First step | Design | Audit |
| Primary action | Build | Wire → Upgrade → Build |
| Risk | Missing features | Duplicating existing code |
| Test strategy | Unit tests | Integration tests (full flows) |

**Execution order for every sprint:**
```
1. AUDIT  → Read relevant files, classify tasks as DONE/PARTIAL/STUB/MISSING
2. WIRE   → Connect pieces that exist but aren't integrated
3. UPGRADE → Replace inferior impls (in-memory → Redis, raw HTML → React Email, sync → async)
4. BUILD  → Only build what's truly missing
5. VERIFY → npm run build + integration test the full flow
```

---

## ✅ FULLY BUILT (skip, don't rebuild)

### Database Models — All exist in `prisma/schema.prisma`
| Model | Fields Worth Noting |
|-------|-------------------|
| `User` | SubscriptionTier enum (FREE/PRO/BUSINESS), stripeCustomerId, isJobSeeker, isMentor |
| `Publication` | isPaid, monthlyPrice, stripeConnected, chatEnabled, chatAccess |
| `Post` | PostStatus (DRAFT/SCHEDULED/PUBLISHED/ARCHIVED), isPaidContent, scheduledAt, viewCount, likeCount |
| `Subscriber` | SubscriberStatus (ACTIVE/UNSUBSCRIBED/BOUNCED/COMPLAINED), verificationToken, verificationExpiry, stripeSubscriptionId |
| `EmailCampaign` | CampaignStatus (DRAFT/QUEUED/SENDING/SENT/FAILED), totalSent/Opened/Clicked/Bounced stats, scheduledAt |
| `SubscriberEngagement` | opened, clicked, linksClicked[], openedAt, clickedAt — per campaign per subscriber |
| `Product` | ProductType (SUBSCRIPTION/ONE_TIME/DIGITAL_DOWNLOAD), stripePriceId |
| `Order` | OrderStatus, paymentProvider (stripe/razorpay), discountId |
| `Discount` | DiscountType (PERCENTAGE/FIXED), maxUses, firstTimeOnly |
| `PaymentSettings` | Stripe + Razorpay config (secret removed ✅) |
| `PostLike` | userId OR email (anonymous) |
| `PostComment` | nested replies via parentId |
| `PostRestack` | with optional comment |
| `PostView` | userId OR email, updatedAt (last view time) |
| `UserFollow` | followerEmail OR userId + publicationId OR followedEmail |
| `UserBlock`, `UserMute` | Social graph blocking |
| `ContentReport` | ReportReason enum, ReportStatus |

### API Routes — Working Implementations
| Route | Status | Notes |
|-------|--------|-------|
| `GET /api/health` | ✅ | DB check only — no Redis check |
| `POST /api/subscribe` | ✅ | Rate limited, token gen, verification email send |
| `GET/POST /api/campaigns` | ✅ | CRUD |
| `POST /api/campaigns/send` | ⚠️ SYNC | **Loops subscribers synchronously** — times out for >100 subscribers |
| `POST /api/campaigns/schedule` | ✅ | Saves scheduledAt |
| `POST /api/campaigns/test` | ✅ | Test send to creator |
| `GET/PATCH/DELETE /api/campaigns/[id]` | ✅ | CRUD |
| `GET /api/posts` (paginated) | ✅ | Phase 0 fixed |
| `GET/POST/PATCH/DELETE /api/posts/[id]` | ✅ | CRUD |
| `POST /api/posts/view` | ✅ | View tracking |
| `GET/POST /api/publications` | ✅ | Publication CRUD |
| `GET /api/subscribers` | ✅ | List subscribers |
| `POST /api/subscribers/add` | ✅ | Manual add |
| `POST /api/subscribers/import` | ✅ | CSV import |
| `GET/POST /api/monetize/products` | ✅ | Product CRUD |
| `GET/POST /api/monetize/orders` | ✅ | Order management |
| `GET/POST /api/monetize/discounts` | ✅ | Discount CRUD |
| `GET /api/notifications` | 🚫 STUB | Returns empty array — **TODO comments inside** |
| `POST /api/notifications` | 🚫 STUB | Fake success — **no DB model** |

### Library Files — Working
| File | Status | Notes |
|------|--------|-------|
| `lib/auth.ts` | ✅ | NextAuth v5 |
| `lib/session-cache.ts` | ✅ | Memoized getSession() — Phase 0 |
| `lib/prisma.ts` | ✅ | Singleton Prisma client |
| `lib/email.ts` | ⚠️ RAW HTML | Uses raw HTML strings — no React Email |
| `lib/rate-limit.ts` | ⚠️ IN-MEMORY | Dies on restart — no Redis |
| `lib/verification.ts` | ✅ | Token generation + raw HTML email template |
| `lib/queue.ts` | ✅ | BullMQ queue — Phase 0 |
| `lib/workers/email-campaign-worker.ts` | ✅ | Worker exists — **NOT WIRED to campaign send** |
| `lib/stripe.ts` | ✅ | Stripe SDK init |
| `lib/razorpay.ts` | ✅ | Razorpay SDK init |
| `lib/ai.ts` | ✅ | Raw fetch to OpenAI/Gemini/Azure |

### Components — Exist (check wiring before rebuilding)
| Component | Status | Notes |
|-----------|--------|-------|
| `notification-bell.tsx` | ⚠️ STUB | Component exists, connects to stub API |
| `library-client.tsx` | ✅ | Exists — check what it shows |
| `reader-home-client.tsx` | ✅ | Exists — check current state |
| `subscribe-form.tsx` | ✅ | |
| `subscribe-button.tsx` | ✅ | |
| `subscribe-modal.tsx` | ✅ | |
| `stats-client.tsx` | ✅ | Basic stats — no charts |
| `home-page-client.tsx` | ✅ | Phase 0 created |
| `dashboard-home.tsx` | ✅ | Shows subscriberCount, postsCount |
| `settings-client.tsx` | ✅ | |
| `ai-writing-assistant.tsx` | ✅ | Exists — check integration |

### App Pages — Exist
| Page | Status |
|------|--------|
| `app/dashboard/page.tsx` | ✅ Server component, stats query |
| `app/dashboard/campaigns/` | ✅ |
| `app/dashboard/posts/` | ✅ |
| `app/dashboard/subscribers/` | ✅ |
| `app/dashboard/monetize/` | ✅ |
| `app/dashboard/settings/` | ✅ |
| `app/dashboard/branding/` | ✅ |
| `app/dashboard/export/` | ✅ |
| `app/verify-email/page.tsx` | ✅ |
| `app/explore/` | ✅ |

---

## 🔧 PARTIAL / NEEDS UPGRADE (wire or fix, don't rebuild from scratch)

| Feature | Location | Current State | What's Needed |
|---------|---------|--------------|---------------|
| Campaign send | `/api/campaigns/send/route.ts` | **Sync loop** — iterates subscribers one by one, times out for large lists | Wire to BullMQ worker (`lib/workers/email-campaign-worker.ts` exists) |
| Unsubscribe | Inline in campaign send | Uses `?email=...&pub=...` — **no token** — can unsubscribe others | Add token-based unsubscribe using `Subscriber.verificationToken` |
| Health check | `/api/health/route.ts` | DB check only | Add Redis ping + worker status |
| Rate limiting | `lib/rate-limit.ts` | In-memory Map — dies on server restart | Replace with ioredis sliding window |
| Email templates | `lib/email.ts` + `lib/verification.ts` | Raw HTML strings — no reusable components | Migrate to React Email |
| Notification bell | `components/notification-bell.tsx` | Connects to stub API | Build `Notification` DB model + real endpoints |
| Double opt-in | `/api/subscribe` | Token generated and email sent, but reactivation skips re-verification | Add verification gate to reactivation |
| SubscriberEngagement | Schema exists + `send/route.ts` creates record on delivery | Only tracks delivery — no open/click pixel | Add tracking pixel + click redirect endpoints |

---

## ❌ NOT BUILT (needs full implementation)

### Phase 1 Missing
- Resend webhook handler (bounce/complaint/delivery events)
- Redis-backed rate limiting
- Sentry error monitoring + `lib/monitoring.ts`
- `lib/authz.ts` — IDOR protection helpers
- `lib/selects.ts` — safe Prisma select configs
- `lib/validators.ts` — shared Zod schemas
- GDPR fields on Subscriber (gdprConsent, gdprIpAddress, deletedAt)
- Security headers in `next.config.ts`
- GitHub Actions CI workflow
- Token-based unsubscribe endpoint

### Phase 2 Missing
- Email tracking pixel endpoint (`/api/track/open/...`)
- Click tracking redirect endpoint (`/api/track/click/...`)
- Creator analytics dashboard (charts — subscriber growth, open rate, CTR)
- Subscriber growth time-series (`SubscriberSnapshot` model)
- Referral system (`ReferralCode`, `Referral` models + all endpoints)
- Drip email sequences (`DripSequence`, `DripStep` models + worker)
- Custom subscribe landing pages (per-publication)
- Spam score checker (`lib/spam-score.ts`)
- Email preview modal (iframe with mobile/desktop viewports)
- Editor autosave (debounced PATCH with indicator)
- `Bookmark` model + endpoints
- `ReadingStreak` model + streak service
- `Notification` DB model + real implementation
- Analytics charts (subscriber-growth-chart.tsx, campaign-stats-chart.tsx)

### Phase 3 Missing (schema exists, enforcement missing)
- Subscription tier enforcement middleware (feature flags per tier)
- Paid post gating middleware (isPaidContent gate)
- Stripe subscription webhook handler (full lifecycle)
- Creator paywall UI gate component
- Subscription upgrade flow (modal → Stripe checkout)
- Digital product file downloads (secure S3/storage URLs)

### Phase 4 Missing
- `lib/spam-score.ts` (Sprint 07 — also useful for Phase 4)
- AI subject line optimizer (prompt + UI)
- Content scoring system
- Churn prediction algorithm
- Engagement scoring (`SubscriberEngagement` fields exist — use them)
- AI quota system + tier enforcement

### Phase 5 Missing
- Vercel AI SDK migration
- pgvector + `PostEmbedding` model
- RAG retrieval
- Agentic workflows
- A/B testing engine
- Send-time optimization

---

## 🗺️ Dependency Map (what unblocks what)

```
Redis (Sprint 02) ─────────────────────► Rate limit upgrade
                                          BullMQ wiring (Sprint 01 task)
                                          Session cache upgrade (optional)

BullMQ wiring (Sprint 01) ────────────► Campaign send scalability
                                          Drip sequences (Sprint 06)
                                          Scheduled sends already exist

Resend Webhook (Sprint 01) ───────────► Bounce/complaint handling
                                         Analytics accuracy

authz.ts (Sprint 03) ─────────────────► All Phase 2 API routes protected

SubscriberEngagement upgrade ─────────► Analytics (Sprint 05)
(Sprint 05)                              Churn prediction (Sprint 13)

Notification DB model (Sprint 08) ────► Referral notifications
                                         Streak notifications
```

---

## 📏 Sprint Classification Summary

| Sprint | Pre-Existing Code | Primary Work |
|--------|------------------|-------------|
| S01 | Schema ✅, subscribe API ✅, verification ✅ | Wire BullMQ, fix unsubscribe token, Resend webhook, React Email |
| S02 | Health ✅, rate-limit (in-memory) | Upgrade to Redis, add Sentry, harden worker |
| S03 | Most schema ✅, PaymentSettings ✅ | Build authz.ts, GDPR fields, security headers |
| S04 | Nothing | Full build: CI/CD, tests |
| S05 | SubscriberEngagement ✅, campaign stats ✅ | Tracking pixels, analytics chart UI |
| S06 | UserFollow ✅ | Full build: referrals, drip sequences, landing pages |
| S07 | subscribedAt/scheduledAt ✅, schedule API ✅ | Spam score, email preview, autosave |
| S08 | notification-bell.tsx ✅ (stub), reader-home ✅, UserFollow ✅ | Notification DB model, bookmarks, streaks |
| S09 | SubscriptionTier ✅, Product/Order ✅ | Enforcement middleware, upgrade flow UI |
| S10 | isPaidContent ✅, stripeConnected ✅ | Stripe webhook, paywall gate component |
| S11 | Digital products schema ✅, orders API ✅ | File download security, sponsorship UI |
| S12–S18 | lib/ai.ts ✅ (raw fetch) | Mostly new — AI features don't exist yet |
