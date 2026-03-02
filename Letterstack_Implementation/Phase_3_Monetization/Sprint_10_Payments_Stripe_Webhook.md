# Sprint 10: Payments — Stripe Webhook + Paywall Enforcement

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 3 — Monetization | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Handle the full Stripe subscription lifecycle (checkout.session.completed  invoice.paid  subscription.deleted), enforce creator paid content gating.
> **Prerequisites**: Sprint 09 (tier enforcement + checkout session), Sprint 08 (notifications)
> **Model Split**: ~65% Opus / ~35% Sonnet

---

##  Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| Stripe setup | `lib/stripe.ts` |  Stripe SDK initialized |
| User model | `prisma/schema.prisma` |  stripeCustomerId, subscriptionTier fields exist |
| Subscriber model | `prisma/schema.prisma` |  stripeSubscriptionId field exists |
| Publication model | `prisma/schema.prisma` |  stripeConnected field exists |
| Stripe webhook | `app/api/webhooks/stripe/` |  **DOES NOT EXIST** |
| Razorpay webhook | `app/api/webhooks/razorpay/` |  **DOES NOT EXIST** |
| PaywallGate | `components/paywall-gate.tsx` |  Built in Sprint 09 |

### Sprint 10 Task Classification
```
 SKIP:
  - Stripe SDK (lib/stripe.ts) — initialized
  - User.stripeCustomerId, User.subscriptionTier — exist
  - Subscriber.stripeSubscriptionId — exists
  - PaywallGate component — built in Sprint 09

 BUILD (nothing exists):
  - /api/webhooks/stripe — full lifecycle handler
  - /api/webhooks/razorpay — payment confirmation
  - Stripe Connect for creator revenue (optional — mark for later)
  - Subscription status sync cron job (fallback if webhook missed)
```

---

##  Sprint Checklist

### Day 1 — Stripe Webhook Handler (Core Events)

- [ ] **T1.1**  Create `app/api/webhooks/stripe/route.ts`:
  - Verify Stripe webhook signature: `stripe.webhooks.constructEvent(payload, sig, secret)`
  - Route events to handlers
- [ ] **T1.2**  Handle `checkout.session.completed`:
  - If `mode = subscription`: update `User.subscriptionTier = PRO`, store `stripeCustomerId`, `stripeSubscriptionId`
  - If `mode = payment` (one-time): create Order record, trigger digital file access
- [ ] **T1.3**  Handle `invoice.paid`:
  - Update `Subscriber.stripeSubscriptionId` is active
  - Extend access period
  - Fire PAYMENT notification to creator (via lib/services/notifications.ts)
- [ ] **T1.4**  Handle `invoice.payment_failed`:
  - Set User or Subscriber subscription status to `PAST_DUE`
  - Send "payment failed" email to subscriber
- [ ] **T1.5**  Handle `customer.subscription.deleted`:
  - Downgrade `User.subscriptionTier = FREE`
  - Mark subscriber as unsubscribed from paid tier
  - Send "subscription ended" email

### Day 2 — Stripe Webhook (Reader Subscriptions)

- [ ] **T2.1**  Handle `customer.subscription.updated`:
  - Sync plan changes (PRO  BUSINESS upgrade, or downgrade)
  - Update `User.subscriptionTier` accordingly
- [ ] **T2.2**  Handle `customer.subscription.trial_will_end`:
  - Send "trial ending in 3 days" email notification
- [ ] **T2.3**  Add `STRIPE_WEBHOOK_SECRET` to `Shared/Environment_Setup.md`
- [ ] **T2.4**  Add webhook event logging: store raw event in a `WebhookEvent` model for debugging
  - Model: `id, stripeEventId @unique, type, processedAt, error?`
- [ ] **T2.5**  Run `npx prisma migrate dev --name sprint10-webhook-events`

### Day 3 — Razorpay Webhook Handler

- [ ] **T3.1**  Create `app/api/webhooks/razorpay/route.ts`:
  - Verify Razorpay webhook signature: `crypto.createHmac("sha256", secret).update(body).digest("hex")`
  - Handle `payment.captured`  create Order, unlock content access
  - Handle `payment.failed`  log failure, notify user
  - Handle `subscription.activated`  update subscriber tier access
- [ ] **T3.2**  Add `RAZORPAY_WEBHOOK_SECRET` to `Shared/Environment_Setup.md`

### Day 4 — Subscription Status Sync (Fallback Cron)

> Webhooks can fail. The sync job ensures consistency.

- [ ] **T4.1**  Create `lib/jobs/sync-subscriptions.ts`:
  - Queries all Users with `stripeCustomerId`
  - For each: calls Stripe API `stripe.subscriptions.list({ customer })`
  - If Stripe shows `status: active` but DB shows FREE  fix DB
  - If Stripe shows `status: canceled` but DB shows PRO  downgrade
- [ ] **T4.2**  Schedule sync job via BullMQ repeating job: every 6 hours
- [ ] **T4.3**  Add manual trigger endpoint: `POST /api/admin/sync-subscriptions` (admin only)

### Day 5 — Creator Revenue Dashboard

- [ ] **T5.1**  Create `GET /api/monetize/revenue`:
  - Total revenue (sum of completed Orders)
  - Monthly recurring revenue (MRR) from active subscriptions
  - Revenue by product type
- [ ] **T5.2**  Create `components/revenue-overview.tsx`:
  - Cards: Total Revenue, MRR, Active Paid Subscribers
  - Chart: revenue over last 12 months
- [ ] **T5.3**  Add revenue overview to `app/dashboard/monetize/page.tsx`
- [ ] **T5.4**  Run `npm run build` — zero TypeScript errors
- [ ] **T5.5**  Test using Stripe CLI: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`

---

##  AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| Stripe webhook signature verification |  Opus | Security-critical — must be exact |
| Subscription lifecycle state machine |  Opus | Edge cases: upgrades, downgrades, trials, pauses |
| Razorpay webhook HMAC |  Opus | Security-critical |
| WebhookEvent model + idempotency |  Opus | Must handle duplicate events correctly |
| Sync job |  Sonnet | Straightforward Stripe API calls |
| Revenue dashboard |  Sonnet | Standard aggregation queries + UI |

---

##  Key Implementation Notes

### Stripe Webhook Signature (T1.1)
```typescript
// app/api/webhooks/stripe/route.ts
const payload = await req.text();
const sig = req.headers.get("stripe-signature")!;

let event: Stripe.Event;
try {
  event = stripe.webhooks.constructEvent(payload, sig, process.env.STRIPE_WEBHOOK_SECRET!);
} catch (err) {
  return new Response(`Webhook Error: ${err.message}`, { status: 400 });
}
```

### Idempotency (T2.4) — prevent double-processing
```typescript
// Check if already processed
const existing = await prisma.webhookEvent.findUnique({
  where: { stripeEventId: event.id },
});
if (existing) {
  return Response.json({ received: true }); // already processed, skip
}
// Process...
await prisma.webhookEvent.create({
  data: { stripeEventId: event.id, type: event.type, processedAt: new Date() },
});
```

---

##  Files to Create / Modify

### Create (new files)
- `app/api/webhooks/stripe/route.ts` — Full Stripe lifecycle handler
- `app/api/webhooks/razorpay/route.ts` — Razorpay payment confirmation
- `app/api/monetize/revenue/route.ts` — Revenue analytics
- `app/api/admin/sync-subscriptions/route.ts` — Manual sync trigger
- `lib/jobs/sync-subscriptions.ts` — Auto sync cron job
- `components/revenue-overview.tsx`

### Modify (read before editing)
- `prisma/schema.prisma` — Add WebhookEvent model
- `app/dashboard/monetize/page.tsx` — Add revenue overview

### Do NOT Recreate
- `lib/stripe.ts` — Stripe SDK, only extend
- Product/Order/Discount models + monetize routes — all exist
- `components/paywall-gate.tsx` — Built Sprint 09

---

##  Definition of Done

- [ ] `stripe listen` + checkout completion  User.subscriptionTier = PRO in DB
- [ ] `customer.subscription.deleted`  User.subscriptionTier = FREE in DB
- [ ] Duplicate Stripe events processed only once (idempotency)
- [ ] Razorpay payment.captured  Order created in DB
- [ ] Subscription sync cron finds and fixes 1 mismatched record in test scenario
- [ ] Revenue dashboard shows correct total revenue
- [ ] Invalid Stripe webhook signature returns 400
- [ ] `npm run build` — zero TypeScript errors
