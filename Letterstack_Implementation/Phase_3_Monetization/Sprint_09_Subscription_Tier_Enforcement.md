# Sprint 09: Monetization — Subscription Tier Enforcement

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 3 — Monetization | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Enforce subscription tier gates (FREE/PRO/BUSINESS) — creator features and reader paywall.
> **Prerequisites**: Phase 2 complete, Sprint 03 (lib/authz.ts)
> **Model Split**: ~60% Opus / ~40% Sonnet

---

##  Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| SubscriptionTier enum | `prisma/schema.prisma` |  FREE/PRO/BUSINESS enum exists on User model |
| isPaidContent | `prisma/schema.prisma` |  Boolean field on Post model — EXISTS |
| Products model | `prisma/schema.prisma` |  Full Product/Order/Discount schema — **EXISTS** |
| Monetize API routes | `app/api/monetize/` |  products/, orders/, discounts/ — **ALL EXIST** |
| Tier enforcement | `middleware.ts` or any route |  **NO TIER CHECKS** — PRO features accessible to FREE users |
| Paywall UI | `components/` |  No paywall gate component |
| Upgrade flow | `components/` |  No "Upgrade to PRO" modal/flow |
| Stripe subscription | `lib/stripe.ts` |  Stripe SDK initialized — no subscription webhook handler |

### Sprint 09 Task Classification
```
 SKIP:
  - SubscriptionTier enum (exists)
  - isPaidContent field on Post (exists)
  - Product/Order/Discount schema (exists)
  - /api/monetize/* routes (exist)

 BUILD (enforcement layer — nothing exists):
  - lib/features.ts: feature flag config per tier
  - checkTier() helper in lib/authz.ts
  - Tier enforcement on API routes (campaigns, AI features, subscriber export, drip)
  - PaywallGate component (reader side — blocks non-paid posts)
  - UpgradeCTA component (creator side — prompts upgrade)
  - Stripe Checkout session for subscription upgrade
  - /api/billing/create-checkout endpoint
```

---

##  Sprint Checklist

### Day 1 — Feature Flag Config + checkTier Helper

- [ ] **T1.1**  Create `lib/features.ts` — define what each tier can access:
  ```typescript
  export const TIER_FEATURES = {
    FREE: {
      maxSubscribers: 500,
      maxCampaignsPerMonth: 2,
      canUseDripSequences: false,
      canUseAI: false,
      canSellPaidContent: false,
      canUseCustomDomain: false,
      canUseReferrals: false,
    },
    PRO: {
      maxSubscribers: 10000,
      maxCampaignsPerMonth: 30,
      canUseDripSequences: true,
      canUseAI: true,
      canSellPaidContent: true,
      canUseCustomDomain: true,
      canUseReferrals: true,
    },
    BUSINESS: {
      maxSubscribers: Infinity,
      maxCampaignsPerMonth: Infinity,
      canUseDripSequences: true,
      canUseAI: true,
      canSellPaidContent: true,
      canUseCustomDomain: true,
      canUseReferrals: true,
    },
  } as const;
  ```
- [ ] **T1.2**  Add `checkFeature(userId, feature: keyof typeof TIER_FEATURES.FREE)` to `lib/authz.ts`:
  - Fetch user.subscriptionTier from DB (cache with session)
  - Return `{ allowed: boolean, tier, upgradeRequired?: string }`
- [ ] **T1.3**  Test checkFeature: FREE user  canUseDripSequences = false

### Day 2 — Enforce Tier Gates on API Routes

- [ ] **T2.1**  Add tier check to `POST /api/drip/sequences` — require PRO tier
- [ ] **T2.2**  Add tier check to `POST /api/campaigns` — check `maxCampaignsPerMonth` limit
- [ ] **T2.3**  Add tier check to `POST /api/subscribers/import` (CSV) — check `maxSubscribers`
- [ ] **T2.4**  Add tier check to AI feature routes (Sprint 12+ but add gates now)
- [ ] **T2.5**  Return structured 403: `{ error: "upgrade_required", feature: "drip_sequences", currentTier: "FREE", requiredTier: "PRO" }`
- [ ] **T2.6**  Add subscriber count guard: if publication.subscribers.count > tier limit, pause sends

### Day 3 — Creator UpgradeCTA Component

- [ ] **T3.1**  Create `components/upgrade-cta.tsx`:
  - Props: `feature` (string), `currentTier`, `requiredTier`
  - Shows locked feature with lock icon + "Upgrade to PRO" button
  - Clicking opens upgrade modal or redirects to billing
- [ ] **T3.2**  Create `components/upgrade-modal.tsx`:
  - Shows PRO vs BUSINESS pricing cards
  - "Upgrade" CTA calls `/api/billing/create-checkout`
  - Handles loading/error states
- [ ] **T3.3**  Wrap drip sequences page with UpgradeCTA for FREE users
- [ ] **T3.4**  Wrap AI features with UpgradeCTA for FREE users (prep for Phase 4)
- [ ] **T3.5**  Show current plan + usage stats in `app/dashboard/settings/billing/page.tsx`

### Day 4 — Stripe Subscription Checkout

- [ ] **T4.1**  Read `lib/stripe.ts` — understand current Stripe setup
- [ ] **T4.2**  Create `POST /api/billing/create-checkout`:
  - Validate session (must be logged in)
  - Create Stripe Checkout Session for subscription (monthly/yearly)
  - Return `{ url: checkoutUrl }`
- [ ] **T4.3**  Create `GET /api/billing/portal`:
  - Create Stripe Billing Portal session for managing subscription
  - Return `{ url: portalUrl }`
- [ ] **T4.4**  Create `app/dashboard/billing/page.tsx`:
  - Show current plan, usage stats
  - "Manage Billing" button  opens Stripe portal
  - "Upgrade" button  Stripe checkout

### Day 5 — Reader PaywallGate Component

- [ ] **T5.1**  Create `components/paywall-gate.tsx`:
  - Checks if post has `isPaidContent = true`
  - If user is not subscribed to the publication's paid tier  blur content + show subscribe CTA
  - If user IS subscribed  show full content
- [ ] **T5.2**  Wire PaywallGate into post content rendering (single post page)
- [ ] **T5.3**  Create `GET /api/posts/[id]/access` — check if current user can access paid post:
  - Check Subscriber.stripeSubscriptionId is active
  - Return `{ canAccess: boolean, reason?: string }`
- [ ] **T5.4**  Add "Preview first X words" to blurred paywall (shows teaser)
- [ ] **T5.5**  Run `npm run build` — zero TypeScript errors

---

##  AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| lib/features.ts tier config |  Opus | Business logic — must be consistent and future-proof |
| checkFeature() authz helper |  Opus | Security-critical — must not have gaps |
| API route tier enforcement |  Opus | Each route needs careful risk analysis |
| PaywallGate component |  Opus | Paywall bypass = revenue loss |
| Stripe checkout session |  Sonnet | Well-documented Stripe API |
| UpgradeCTA/modal UI |  Sonnet | Standard UI components |

---

##  Files to Create / Modify

### Create (new files)
- `lib/features.ts` — Tier feature flag constants
- `components/upgrade-cta.tsx`
- `components/upgrade-modal.tsx`
- `components/paywall-gate.tsx`
- `app/api/billing/create-checkout/route.ts`
- `app/api/billing/portal/route.ts`
- `app/api/posts/[id]/access/route.ts`
- `app/dashboard/billing/page.tsx`

### Modify (read before editing)
- `lib/authz.ts` — Add checkFeature() helper
- `app/api/drip/sequences/route.ts` — Add PRO tier gate
- `app/api/campaigns/route.ts` — Add monthly limit check
- `app/api/subscribers/import/route.ts` — Add subscriber limit check
- Post single page component — Wrap with PaywallGate

### Do NOT Recreate
- Product/Order/Discount schema — fully exists
- /api/monetize/* routes — exist (Sprint 11 adds file download security)
- lib/stripe.ts — SDK initialized, add checkout session creation here

---

##  Definition of Done

- [ ] FREE user calling `POST /api/drip/sequences` gets `{ error: "upgrade_required" }`
- [ ] FREE user UI shows locked drip sequences with UpgradeCTA visible
- [ ] "Upgrade to PRO" button opens Stripe Checkout
- [ ] Reader viewing paid post without subscription sees paywall blur + CTA
- [ ] Reader with active subscription can see full paid post content
- [ ] `npm run build` — zero TypeScript errors
