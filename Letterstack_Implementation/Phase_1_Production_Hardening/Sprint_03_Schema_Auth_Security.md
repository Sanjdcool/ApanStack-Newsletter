# Sprint 03: Authorization, Security & GDPR Foundation

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 1 — Production Hardening | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Fix IDOR vulnerabilities, add GDPR consent fields, add security headers, create shared auth helpers.
> **Prerequisites**: Sprint 01 complete (schema migration framework established)
> **Model Split**: ~65% Opus / ~35% Sonnet

---

##  Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| Auth helpers | `lib/auth.ts` |  NextAuth v5 setup exists |
| Session cache | `lib/session-cache.ts` |  Memoized getSession() — Phase 0 |
| Authorization guards | `lib/authz.ts` |  **DOES NOT EXIST** — IDOR risk across all routes |
| Subscriber schema | `prisma/schema.prisma` |  Most fields exist — GDPR fields missing |
| Security headers | `next.config.ts` |  **NO security headers** (CSP, HSTS, X-Frame-Options) |
| Zod validators | `lib/validators.ts` |  **DOES NOT EXIST** — validation scattered |
| Safe selects | `lib/selects.ts` |  **DOES NOT EXIST** — passwords/tokens leak risk |
| API routes | `app/api/**` |  Many routes query by ID without ownership check |

### Sprint 03 Task Classification
```
 SKIP:
  - lib/auth.ts, lib/session-cache.ts (exist and work)
  - User model, Subscriber model base structure (exist)
  - PaymentSettings (razorpayKeySecret already removed )

 UPGRADE:
  - API routes: add ownership checks using new lib/authz.ts helpers
  - prisma/schema.prisma: add GDPR fields to Subscriber

 BUILD:
  - lib/authz.ts: ownership verification helpers (canAccessSubscriber, canAccessCampaign, etc.)
  - lib/selects.ts: safe Prisma select configs (no secret fields leaked)
  - lib/validators.ts: shared Zod schemas
  - Security headers in next.config.ts
  - GDPR consent endpoint + data export endpoint
  - Middleware for rate limit + auth check
```

---

##  Sprint Checklist

### Day 1 — lib/authz.ts (Authorization Helpers)

- [ ] **T1.1**  Audit 5 most-used API routes for IDOR risk: campaigns/[id], posts/[id], subscribers/[id], publications/[id], monetize/products
- [ ] **T1.2**  Create `lib/authz.ts` with:
  - `canAccessCampaign(userId, campaignId)`  check campaign.publication.userId === userId
  - `canAccessPublication(userId, publicationId)`  check publication.userId === userId
  - `canAccessPost(userId, postId)`  check post.publication.userId === userId
  - `canAccessSubscriber(userId, subscriberId)`  check subscriber.publication.userId === userId
  - All helpers throw `NextResponse.json({ error: "Forbidden" }, { status: 403 })` on failure
- [ ] **T1.3**  Add authz checks to routes most at risk:
  - `app/api/campaigns/[id]/route.ts` — add `canAccessCampaign()`
  - `app/api/posts/[id]/route.ts` — add `canAccessPost()`
  - `app/api/subscribers/[id]/route.ts` — add `canAccessSubscriber()`
  - `app/api/monetize/products/[id]/route.ts` — add `canAccessPublication()`
- [ ] **T1.4**  Test: verify GET /api/campaigns/[othersId] returns 403 for non-owner

### Day 2 — lib/selects.ts + lib/validators.ts

- [ ] **T2.1**  Create `lib/selects.ts` with safe Prisma select configs:
  - `publicUserSelect` — id, name, displayName, bio, avatarUrl (NO email, password, stripeId)
  - `publicPostSelect` — id, title, slug, excerpt, publishedAt, viewCount, likeCount
  - `publicSubscriberSelect` — id, subscribedAt, status (NO verificationToken, unsubscribeToken)
  - `publicPublicationSelect` — id, name, description, domain, logoUrl
- [ ] **T2.2**  Update API routes that return user/subscriber data to use selects (prevent token leakage)
- [ ] **T2.3**  Create `lib/validators.ts` with shared Zod schemas:
  - `emailSchema` — z.string().email().max(255).toLowerCase()
  - `slugSchema` — z.string().regex(/^[a-z0-9-]+$/).min(1).max(100)
  - `paginationSchema` — page, limit (with sensible defaults + max limits)
  - `uuidSchema` — z.string().cuid()
- [ ] **T2.4**  Replace manual email validation in `/api/subscribe` with `emailSchema.parse()`

### Day 3 — GDPR Consent + Data Export

- [ ] **T3.1**  Add GDPR fields to Subscriber model in schema:
  - `gdprConsent Boolean @default(false)`
  - `gdprConsentAt DateTime?`
  - `gdprConsentIp String?`
  - `deletedAt DateTime?` (soft delete)
- [ ] **T3.2**  Run `npx prisma migrate dev --name sprint03-gdpr-fields`
- [ ] **T3.3**  Update `/api/subscribe` to capture `gdprConsent=true` from body + store `gdprConsentIp`
- [ ] **T3.4**  Create `GET /api/subscribers/me/export` — returns subscriber's own data as JSON (GDPR right of access)
- [ ] **T3.5**  Create `DELETE /api/subscribers/me` — soft deletes subscriber (`deletedAt = now()`)
- [ ] **T3.6**  Update all subscriber queries to filter out `deletedAt != null`

### Day 4 — Security Headers + next.config.ts

- [ ] **T4.1**  Read `next.config.ts` — understand current config
- [ ] **T4.2**  Add security headers to `next.config.ts`:
  - `Content-Security-Policy` — restrict scripts/styles/frames
  - `X-Frame-Options: DENY` — prevent clickjacking
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy` — disable camera/mic/geolocation
  - `Strict-Transport-Security` — HSTS with preload
- [ ] **T4.3**  Test: run `npm run build` after CSP changes — verify no script blocking in dev
- [ ] **T4.4**  Verify: use securityheaders.com to check headers (after deployment)

### Day 5 — middleware.ts Hardening

- [ ] **T5.1**  Read `middleware.ts` — understand current auth middleware
- [ ] **T5.2**  Add rate limiting check at middleware level for `/api/subscribe` and `/api/auth`
- [ ] **T5.3**  Add `X-Request-Id` header injection in middleware (for distributed tracing)
- [ ] **T5.4**  Ensure all protected dashboard routes redirect to sign-in if unauthenticated
- [ ] **T5.5**  Run `npm run build` — zero TypeScript errors
- [ ] **T5.6**  Test IDOR: access another user's campaign via direct ID — confirm 403

---

##  AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| lib/authz.ts ownership checks |  Opus | Security-critical — must not have edge cases |
| GDPR endpoint design |  Opus | Legal compliance — must be complete and correct |
| Safe Prisma select configs |  Opus | Preventing data leakage requires careful field analysis |
| Security headers CSP |  Opus | CSP is hard to get right — breakage risk |
| lib/validators.ts Zod schemas |  Sonnet | Well-understood patterns |
| lib/selects.ts |  Sonnet | Straightforward field selection |

---

##  Key Implementation Notes

### lib/authz.ts Pattern
```typescript
// lib/authz.ts
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function canAccessCampaign(userId: string, campaignId: string) {
  const campaign = await prisma.emailCampaign.findFirst({
    where: { id: campaignId, publication: { userId } },
    select: { id: true },
  });
  if (!campaign) {
    throw NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return campaign;
}
```

### Safe Selects Pattern
```typescript
// lib/selects.ts
export const publicUserSelect = {
  id: true,
  name: true,
  displayName: true,
  bio: true,
  avatarUrl: true,
  // NEVER: email, password, stripeCustomerId, stripeAccountId
} as const;
```

### Security Headers (next.config.ts)
```typescript
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; ...",
  },
];
```

>  **CSP Warning**: Next.js requires `unsafe-eval` and `unsafe-inline` in development. Use `process.env.NODE_ENV` to toggle strict CSP in production only.

---

##  Files to Create / Modify

### Create (new files)
- `lib/authz.ts` — Ownership verification helpers
- `lib/selects.ts` — Safe Prisma select configs
- `lib/validators.ts` — Shared Zod schemas

### Modify (read before editing)
- `prisma/schema.prisma` — GDPR fields on Subscriber
- `next.config.ts` — Security headers
- `middleware.ts` — Rate limit at edge + X-Request-Id
- `app/api/campaigns/[id]/route.ts` — Add canAccessCampaign()
- `app/api/posts/[id]/route.ts` — Add canAccessPost()
- `app/api/subscribers/[id]/route.ts` — Add canAccessSubscriber()

### Do NOT Recreate
- `lib/auth.ts` — NextAuth config, already correct
- `lib/session-cache.ts` — Already optimized (Phase 0)
- Subscriber model base — Only additive fields needed

---

##  Definition of Done

- [ ] GET /api/campaigns/[othersId] returns 403 for non-owner (IDOR fixed)
- [ ] Subscribe endpoint stores `gdprConsent=true` + `gdprConsentIp` in DB
- [ ] GET /api/subscribers/me/export returns subscriber's own data
- [ ] Security headers visible on all responses (check browser DevTools > Network)
- [ ] No `verificationToken` or `unsubscribeToken` in any GET response body
- [ ] `npm run build` — zero TypeScript errors
- [ ] Run `npm audit` — zero high/critical vulnerabilities
