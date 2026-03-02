# B02 Monetization QA

Date: 2026-02-27

## T1.1 - Paid Newsletter Stripe E2E

Status: COMPLETE

Validated flow:
- Reader creates checkout via `POST /api/reader/checkout`
- Stripe emits `checkout.session.completed`
- Webhook upgrades `Subscriber` to `subscriptionType=PAID` and stores `stripeSubscriptionId`
- Paid post access endpoint (`GET /api/posts/[id]/access`) returns `canAccess: true`

Implementation updates:
- `app/api/webhooks/stripe/route.ts`
  - Added reader-paid subscription branch for `checkout.session.completed` using checkout metadata (`subscriberId`, `publicationId`, `upgradeToType=PAID`).
  - Persists `subscriptionType=PAID`, `status=ACTIVE`, `stripeSubscriptionId`, and clears `unsubscribedAt`.
- `tests/integration/b02-paid-newsletter-e2e.test.ts`
  - New end-to-end integration test for checkout -> webhook -> access.

Validation commands:
- `npx vitest run tests/integration/b02-paid-newsletter-e2e.test.ts` - PASS
- `npx vitest run tests/integration/stripe-webhook.test.ts` - PASS
- `npx tsc --noEmit` - PASS

Notes:
- Test database schema was synced to current Prisma schema (`letterstack_test`) before running integration tests.

## T1.2 - Digital Product Purchase E2E

Status: COMPLETE

Validated flow:
- Creator uploads digital file via `POST /api/monetize/products/upload-file`
- Buyer starts checkout via `POST /api/reader/checkout` (payment mode)
- `PENDING` order is created with checkout metadata (`orderId`)
- Stripe emits `checkout.session.completed` (payment)
- Webhook marks order `PAID`
- Buyer receives download redirect via `GET /api/orders/[id]/download`

Implementation updates:
- `app/api/reader/checkout/route.ts`
  - For payment-mode checkouts, now creates `PENDING` order before Stripe redirect.
  - Passes `orderId` in checkout metadata and success URL query.
- `app/api/webhooks/stripe/route.ts`
  - Payment webhook now reconciles by `metadata.orderId` first (deterministic), then falls back to email for backward compatibility.
- `tests/integration/b02-digital-product-e2e.test.ts`
  - New end-to-end integration test for upload -> checkout -> webhook -> download redirect.

Validation commands:
- `npx vitest run tests/integration/b02-digital-product-e2e.test.ts` - PASS
- `npx vitest run tests/integration/b02-paid-newsletter-e2e.test.ts tests/integration/stripe-webhook.test.ts` - PASS
- `npx tsc --noEmit` - PASS

## T1.3 - Subscription Cancel/Re-subscribe Access Lifecycle E2E

Status: COMPLETE

Validated flow:
- Reader has paid access after subscription checkout + webhook.
- Stripe `customer.subscription.deleted` revokes paid access.
- Reader re-subscribes through checkout + webhook.
- Paid post access is restored.

Implementation updates:
- `app/api/webhooks/stripe/route.ts`
  - Updated `customer.subscription.deleted` handling to downgrade reader subscriber to `subscriptionType=FREE`, keep `status=ACTIVE`, and clear `stripeSubscriptionId`.
- `tests/integration/b02-subscription-lifecycle-e2e.test.ts`
  - Added full lifecycle test: paid -> cancel -> access denied -> re-subscribe -> access restored.
- `tests/integration/stripe-webhook.test.ts`
  - Updated cancellation assertion to reflect FREE+ACTIVE downgrade behavior.

Validation commands:
- `npx vitest run tests/integration/b02-subscription-lifecycle-e2e.test.ts tests/integration/stripe-webhook.test.ts tests/integration/b02-paid-newsletter-e2e.test.ts` - PASS
- `npx tsc --noEmit` - PASS

## T1.4 - Razorpay Payment Captured -> Order Created

Status: COMPLETE

Validated flow:
- Razorpay sends `payment.captured` webhook for a digital product purchase.
- If no existing `PENDING` order is found, webhook creates a new `PAID` order from webhook notes.
- Created order stores `paymentId`, `paidAt`, and `downloadExpiresAt`.

Implementation updates:
- `app/api/webhooks/razorpay/route.ts`
  - Enhanced `payment.captured` handling:
    - keeps existing reconciliation path (`PENDING` -> `PAID`) by customer email.
    - adds fallback creation of a `PAID` order using `payment.notes` (`publicationId`, `productId`, customer metadata) when no pending order exists.
- `tests/integration/b02-razorpay-payment-e2e.test.ts`
  - New B02 integration test verifying `payment.captured` creates a paid order end-to-end.

Validation commands:
- `npx vitest run tests/integration/razorpay-webhook.test.ts tests/integration/b02-razorpay-payment-e2e.test.ts` - PASS
- `npx tsc --noEmit` - PASS

## T1.5 - Discount Code Flow

Status: COMPLETE

Validated flow:
- Reader starts checkout with valid discount code.
- Checkout amount is reduced before Stripe redirect.
- Pending order is created with `discountId` + `discountAmount`.
- Stripe webhook marks order `PAID` and increments `Discount.usedCount`.

Implementation updates:
- `app/api/reader/checkout/route.ts`
  - Added `discountCode` support to reader checkout payload.
  - Added discount eligibility checks (status/expiry/maxUses/product scope/first-time-only).
  - Added discounted amount calculation and persistence on pending order.
  - Uses Stripe `line_items.price_data.unit_amount` for discounted one-time checkout.
- `app/api/webhooks/stripe/route.ts`
  - Payment completion now increments `discount.usedCount` when a discounted pending order is marked paid.
- `tests/integration/b02-discount-code-e2e.test.ts`
  - Added end-to-end discount flow test.

Validation commands:
- `npx vitest run tests/integration/b02-discount-code-e2e.test.ts` - PASS
- `npx vitest run tests/integration/b02-digital-product-e2e.test.ts tests/integration/stripe-webhook.test.ts` - PASS
- `npx tsc --noEmit` - PASS

## T1.6 - Stripe Webhook Event Sweep

Status: COMPLETE

Validated flow:
- Verified all required Stripe webhook event types are handled without unhandled errors:
  - `checkout.session.completed` (subscription + payment)
  - `invoice.paid`
  - `invoice.payment_failed`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
- Confirmed webhook logs for these events have `webhookEvent.error = null`.

Implementation updates:
- `tests/integration/b02-stripe-webhook-sweep.test.ts`
  - Added sweep-style integration test for core Stripe event coverage and error-log assertions.

Validation commands:
- `npx vitest run tests/integration/b02-stripe-webhook-sweep.test.ts` - PASS
- `npx vitest run tests/integration/stripe-webhook.test.ts` - PASS

## T2.1 - Subscription Sync Cron Verification

Status: COMPLETE

Validated flow:
- Subscription sync job scans users with `stripeCustomerId`.
- Reconciles tier drift based on active Stripe subscriptions.
- Upgrades and downgrades are persisted correctly.
- Stripe API failures are captured as sync errors without stopping the job.

Implementation updates:
- `lib/jobs/sync-subscriptions.ts`
  - Fixed price-ID mapping to use `STRIPE_*_YEARLY_PRICE_ID` env names (with `*_ANNUAL_*` backward-compatible fallback).
- `tests/integration/b02-subscription-sync-cron.test.ts`
  - Added reconciliation test that validates:
    - FREE -> PRO upgrade
    - PRO -> FREE downgrade
    - BUSINESS no-op
    - error accounting on Stripe API failure

Validation commands:
- `npx vitest run tests/integration/b02-subscription-sync-cron.test.ts` - PASS
- `npx tsc --noEmit` - PASS

## T2.2 - Revenue Dashboard MRR Verification

Status: COMPLETE

Validated flow:
- Revenue API enforces auth and ownership checks.
- Dashboard metrics are correct with mixed test Stripe-style data:
  - `totalRevenue`
  - `mrr`
  - `activeSubscribers`
  - `revenueByType`
  - `monthlyRevenue` (12-month window)

Implementation updates:
- `tests/integration/b02-revenue-dashboard-mrr.test.ts`
  - Added integration coverage for:
    - 401 unauthenticated
    - 400 missing `publicationId`
    - 403 non-owner access
    - aggregate correctness with paid/pending and in/out-of-window orders

Validation commands:
- `npx vitest run tests/integration/b02-revenue-dashboard-mrr.test.ts` - PASS
- `npx tsc --noEmit` - PASS

## T2.3 - Campaign Analytics Open/Click Rate Verification

Status: COMPLETE

Validated flow:
- Campaign stats endpoint returns correct open/click/bounce rates.
- Analytics excludes non-`SENT` campaigns and campaigns from other publications.
- Tracking endpoints update campaign counters correctly with first-open/first-click semantics.
- Updated counters are reflected correctly in `/api/analytics/campaign-stats`.

Implementation updates:
- `tests/integration/b02-campaign-analytics-rates.test.ts`
  - Added integration coverage for:
    - 401 unauthenticated on campaign stats
    - 404 when user has no publication
    - rate calculations + ordering/filtering correctness
    - end-to-end open/click tracking updates reflected in stats API

Validation commands:
- `npx vitest run tests/integration/b02-campaign-analytics-rates.test.ts` - PASS
- `npx tsc --noEmit` - PASS

## T2.4 - Subscriber Growth Chart Verification (Snapshot-Backed Real Data)

Status: COMPLETE

Validated flow:
- Subscriber growth API enforces authentication and publication ownership context.
- Growth chart data is sourced from `SubscriberSnapshot` records (not computed on the fly).
- Results are filtered by `days`, ordered chronologically, and scoped to the authenticated user's publication.
- `days` query now safely defaults for invalid input and is capped at 365 days.

Implementation updates:
- `tests/integration/b02-subscriber-growth-chart.test.ts`
  - Added integration coverage for:
    - 401 unauthenticated access
    - 404 for users without a publication
    - publication scoping + chronological ordering
    - days-window filtering + 365-day cap + invalid-days fallback
- `app/api/analytics/subscriber-growth/route.ts`
  - Hardened `days` parsing:
    - positive finite values are used (floored) and capped at 365
    - invalid/negative values default to 30

Validation commands:
- `npx vitest run tests/integration/b02-subscriber-growth-chart.test.ts` - PASS
- `npx tsc --noEmit` - PASS

## T2.5 - Paywall Gate Verification on Paid Posts

Status: COMPLETE

Validated flow:
- Paid post paywall CTA is now wired to the real reader checkout API.
- Logged-in readers on a paid post can start Stripe checkout directly from paywall gate.
- Logged-out readers are redirected to sign-in with callback using post slug.

Implementation updates:
- `components/paywall-gate.tsx`
  - Replaced non-existent `/api/subscribers/paid-checkout` form action with client-side `POST /api/reader/checkout`.
  - Added checkout state/error handling for CTA path.
  - Fixed sign-in callback URL to use `postSlug` (public route) instead of internal `postId`.
- `app/posts/[slug]/page.tsx`
  - Added lookup for live subscription product (`SUBSCRIPTION`, `LIVE`, Stripe price configured) per publication.
  - Passed `postSlug` and `paidProductId` into `PaywallGate`.
- `tests/unit/paywall-gate.test.tsx`
  - Added regression coverage for:
    - paywall CTA wiring to `/api/reader/checkout` with correct payload
    - sign-in callback URL correctness (`/posts/{slug}`)

Validation commands:
- `npx vitest run tests/unit/paywall-gate.test.tsx` - PASS
- `npx vitest run tests/integration/b02-paid-newsletter-e2e.test.ts` - PASS
- `npx tsc --noEmit` - PASS

## T3.1 - Creator Onboarding Flow Verification

Status: COMPLETE

Validated flow:
- Creator signup succeeds with invite code.
- Signin establishes a valid session cookie.
- Onboarding completion sets `onboardingCompleted=true` and creates publication.
- First campaign send is blocked until at least one active subscriber exists.
- After adding one active subscriber, first campaign send returns `202` and campaign status is `QUEUED`.

Implementation updates:
- Verification-only task (no code changes required).
- Executed live API sequence against local dev server on 2026-03-01.

Validation commands:
- Scripted live flow via API:
  - `POST /api/auth/signup`
  - `POST /api/auth/signin`
  - `POST /api/onboarding`
  - `POST /api/campaigns/send` (expected 400 with 0 subscribers)
  - `POST /api/subscribers/add`
  - `POST /api/campaigns/send` (expected 202)

## T3.2 - In-App Guide: "Set up your first paid post" Checklist

Status: COMPLETE

Validated flow:
- Added a dedicated paid-post checklist section to `/dashboard/quick-start` with 5 actionable steps.
- Checklist progress is computed from live publication state:
  - live subscription offer exists
  - at least one published paid post exists
  - at least one active subscriber exists
  - at least one launch campaign is queued/sending/sent
  - at least one active paid subscriber exists
- Added direct entry links from:
  - dashboard home checklist card
  - monetize overview page

Implementation updates:
- `app/dashboard/quick-start/page.tsx`
  - added paid-post checklist UI and progress logic
  - added publication-backed completion queries
- `components/dashboard-home.tsx`
  - added "Paid post checklist" CTA linking to `/dashboard/quick-start#paid-post-checklist`
- `app/dashboard/monetize/page.tsx`
  - added checklist CTA card linking to `/dashboard/quick-start#paid-post-checklist`

Validation commands:
- `npx tsc --noEmit` - PASS

## T3.3 - Billing Portal Verification

Status: COMPLETE

Validated flow:
- Billing page passes `hasStripeAccount` to billing client based on `user.stripeCustomerId`.
- Manage-billing action calls `GET /api/billing/portal`.
- Portal API returns:
  - `401` for unauthenticated users
  - `404` when no Stripe billing account exists
  - `200` + portal URL when user has `stripeCustomerId`

Implementation updates:
- Verification-only task (no code changes required).
- Reused existing integration suite that mocks Stripe portal session creation.

Validation commands:
- `npx vitest run tests/integration/billing-checkout.test.ts` - PASS (10/10)

## T3.4 - Stripe Connect Payout Setup Verification

Status: COMPLETE (verified as deferred)

Validated flow:
- Confirmed reader checkout requires connected account settings (`stripeEnabled`, `stripeConnected`, `stripeAccountId`) before allowing paid checkout.
- Confirmed Stripe Connect onboarding is not wired end-to-end in this codebase (no OAuth callback/account-link persistence route for creator publication payment settings).
- Confirmed monetize products UI currently uses a placeholder external link to Stripe OAuth authorize URL.
- Confirmed Sprint 10 spec marks Stripe Connect for creator revenue as optional/deferred.

Implementation updates:
- Verification-only task (no code changes required).

Validation commands:
- `rg -n "stripeConnected|stripeAccountId|oauth/authorize|callback|account_link|STRIPE_CONNECT" app lib prisma -S`
- `rg -n "Stripe Connect for creator revenue" Letterstack_Implementation/Phase_3_Monetization/Sprint_10_Payments_Stripe_Webhook.md -S`

## T3.5 - Email Notification Checks (New Subscriber, New Payment, New Comment)

Status: COMPLETE

Validated flow:
- New subscriber verification now creates `NEW_SUBSCRIBER` notification for the publication owner.
- Stripe one-time payment completion now creates `PAYMENT_SUCCESS` notification for the publication owner.
- New post comment from another user creates `NEW_COMMENT` notification for the post author.

Implementation updates:
- `app/api/verify-email/route.ts`
  - triggers `notifyNewSubscriber(...)` after successful verification activation.
- `app/api/webhooks/stripe/route.ts`
  - triggers `notifyPaymentSuccess(...)` for paid reader subscription checkout completion.
  - triggers `notifyPaymentSuccess(...)` for one-time order payment completion.
- `lib/notifications.ts`
  - added `notifyPaymentSuccess(...)` helper with safe amount formatting fallback.
- `tests/integration/b02-email-notifications-e2e.test.ts`
  - added integration coverage for `NEW_SUBSCRIBER`, `PAYMENT_SUCCESS`, and `NEW_COMMENT`.

Validation commands:
- `npx vitest run tests/integration/b02-email-notifications-e2e.test.ts` - PASS (3/3)
- `npx vitest run tests/integration/stripe-webhook.test.ts` - PASS (13/13)
- `npx tsc --noEmit` - PASS

Next:
- B02 T4.1 - Test BullMQ campaign to 1000 test subscribers and confirm no timeout

## T4.1 - BullMQ Campaign Load Test (1000 Subscribers)

Status: COMPLETE

Validated flow:
- `/api/campaigns/send` route enqueues BullMQ job in 313ms with 1000 active subscribers in DB (well under 10s threshold).
- Worker cursor-based batch loop (BATCH_SIZE=10) iterates all 1000 subscribers in 571ms with:
  - Zero rejected Promise.allSettled results
  - Zero duplicate subscriber IDs processed
  - Exactly 100 cursor batches (1000/10)
  - Exactly 1000 mocked Resend send calls
- No timeout, no data loss.

Implementation updates:
- `tests/integration/b02-bullmq-load-test.test.ts`
  - Test 1: seeded 1000 subscribers, called send route, asserted 202 + enqueue in <10s
  - Test 2: simulated worker cursor loop against testPrisma, asserted all 1000 processed, no duplicates, loop <30s

Validation commands:
- `npx vitest run tests/integration/b02-bullmq-load-test.test.ts` - PASS (2/2)
- `npx tsc --noEmit` - PASS

Next:
- B02 T4.2 - OWASP top-10 spot check (IDOR, injection, XSS).



