# Sprint 06: Audience Growth Tools

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 2 — Feature Completeness | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Build referral system, drip email sequences, and custom subscribe landing pages.
> **Prerequisites**: Sprint 01 (BullMQ wired), Sprint 03 (authz.ts), Sprint 05 (subscriber growth tracked)
> **Model Split**: ~50% Opus / ~50% Sonnet

---

##  Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| Referral models | `prisma/schema.prisma` |  **DOES NOT EXIST** — no ReferralCode, Referral models |
| Drip sequence models | `prisma/schema.prisma` |  **DOES NOT EXIST** — no DripSequence, DripStep models |
| UserFollow model | `prisma/schema.prisma` |  Exists — readers following publications |
| Subscribe API | `app/api/subscribe/route.ts` |  Exists — can be extended to capture referral code |
| BullMQ worker | `lib/workers/email-campaign-worker.ts` |  Exists — can be extended for drip sends |
| Landing pages | `app/` |  No custom per-publication landing page builder |
| Subscriber list | `app/dashboard/subscribers/` |  Exists — check current state |

### Sprint 06 Task Classification
```
 SKIP:
  - Subscribe API base (exists — extend, don't rewrite)
  - UserFollow model (exists)
  - BullMQ infrastructure (exists — extend for drip)

 BUILD (nothing exists):
  - ReferralCode + Referral models
  - Referral tracking in subscribe flow
  - Referral dashboard for creators
  - DripSequence + DripStep models
  - Drip enrollment trigger
  - Drip BullMQ worker
  - Custom subscribe landing page (per-publication)
```

---

##  Sprint Checklist

### Day 1 — Referral System Schema + API

- [ ] **T1.1**  Add to `prisma/schema.prisma`:
  ```
  model ReferralCode {
    id            String   @id @default(cuid())
    code          String   @unique
    publicationId String
    userId        String
    totalClicks   Int      @default(0)
    totalSignups  Int      @default(0)
    createdAt     DateTime @default(now())
    publication   Publication @relation(...)
    user          User @relation(...)
    referrals     Referral[]
  }
  model Referral {
    id              String   @id @default(cuid())
    referralCodeId  String
    referredEmail   String
    subscriberId    String?  @unique
    convertedAt     DateTime?
    createdAt       DateTime @default(now())
    referralCode    ReferralCode @relation(...)
    subscriber      Subscriber? @relation(...)
  }
  ```
- [ ] **T1.2**  Add `referralCodeId String?` to Subscriber model (which referral brought them)
- [ ] **T1.3**  Run `npx prisma migrate dev --name sprint06-referral-system`
- [ ] **T1.4**  Create `POST /api/referrals/codes` — generate referral code for creator
- [ ] **T1.5**  Create `GET /api/referrals/codes` — list creator's referral codes + stats
- [ ] **T1.6**  Update `POST /api/subscribe`: if `?ref=CODE` in body, associate subscriber with referral
- [ ] **T1.7**  Create `GET /api/referrals/[code]/stats` — total clicks, signups, conversion rate

### Day 2 — Referral Landing + Dashboard UI

- [ ] **T2.1**  Create `app/r/[code]/page.tsx` — referral landing page (subscribe form with ref code)
- [ ] **T2.2**  Update subscribe form component to pass `ref` code in subscription payload
- [ ] **T2.3**  Create `components/referral-dashboard.tsx`:
  - Show all referral codes with stats (clicks, signups, conversion rate)
  - "Copy link" button for each code
  - Top referrers leaderboard (if reader referral codes)
- [ ] **T2.4**  Add Referrals page to dashboard: `app/dashboard/referrals/page.tsx`
- [ ] **T2.5**  Add `canAccessPublication()` check to all referral API routes (from lib/authz.ts)

### Day 3 — Drip Email Sequence Schema

- [ ] **T3.1**  Add to `prisma/schema.prisma`:
  ```
  model DripSequence {
    id            String   @id @default(cuid())
    publicationId String
    name          String
    isActive      Boolean  @default(false)
    triggerOn     String   @default("subscribe") // subscribe|tag|manual
    createdAt     DateTime @default(now())
    publication   Publication @relation(...)
    steps         DripStep[]
    enrollments   DripEnrollment[]
  }
  model DripStep {
    id             String   @id @default(cuid())
    sequenceId     String
    stepNumber     Int
    delayDays      Int      @default(0)
    subject        String
    htmlContent    String   @db.Text
    sequence       DripSequence @relation(...)
  }
  model DripEnrollment {
    id             String   @id @default(cuid())
    subscriberId   String
    sequenceId     String
    currentStep    Int      @default(0)
    enrolledAt     DateTime @default(now())
    completedAt    DateTime?
    subscriber     Subscriber @relation(...)
    sequence       DripSequence @relation(...)
    @@unique([subscriberId, sequenceId])
  }
  ```
- [ ] **T3.2**  Run `npx prisma migrate dev --name sprint06-drip-sequences`
- [ ] **T3.3**  Create CRUD endpoints: `POST/GET /api/drip/sequences`, `PATCH/DELETE /api/drip/sequences/[id]`
- [ ] **T3.4**  Create `POST/GET /api/drip/sequences/[id]/steps` — manage drip steps

### Day 4 — Drip Worker + Enrollment Trigger

- [ ] **T4.1**  Create `lib/queues/drip-queue.ts` — BullMQ queue for drip email jobs
- [ ] **T4.2**  Create `lib/workers/drip-worker.ts`:
  - Read DripEnrollment, get current step, send email at right delay
  - On send: update `currentStep += 1`, schedule next step job
  - On last step: set `completedAt = now()`
- [ ] **T4.3**  Update `/api/subscribe`: after ACTIVE confirmation, auto-enroll in active drip sequences for that publication
- [ ] **T4.4**  Create `POST /api/drip/sequences/[id]/enroll` — manually enroll a subscriber

### Day 5 — Custom Subscribe Landing Pages

- [ ] **T5.1**  Create `app/[publicationSlug]/subscribe/page.tsx` — custom subscribe landing page
  - Use Publication branding (logo, name, description)
  - Show recent posts as preview
  - Show subscriber count
  - Include referral code if ?ref= present
- [ ] **T5.2**  Add `customSubscribePageEnabled Boolean @default(false)` + `customSubscribePageContent Json?` to Publication model
- [ ] **T5.3**  Run `npx prisma migrate dev --name sprint06-custom-subscribe-page`
- [ ] **T5.4**  Add subscribe page editor to creator dashboard (basic custom title + description)
- [ ] **T5.5**  Run `npm run build` — zero TypeScript errors

---

##  AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| Referral system schema + relations |  Opus | Complex FK relations, unique constraints |
| Drip enrollment + worker logic |  Opus | Stateful workflow with async scheduling |
| Referral dashboard UI |  Sonnet | Standard table + stats display |
| Custom landing page |  Sonnet | Standard Next.js page with existing components |
| CRUD endpoints for drip sequences |  Sonnet | Standard REST pattern |

---

##  Files to Create / Modify

### Create (new files)
- `app/api/referrals/codes/route.ts`
- `app/api/referrals/[code]/stats/route.ts`
- `app/api/drip/sequences/route.ts`
- `app/api/drip/sequences/[id]/route.ts`
- `app/api/drip/sequences/[id]/steps/route.ts`
- `app/api/drip/sequences/[id]/enroll/route.ts`
- `app/r/[code]/page.tsx` — Referral landing page
- `app/dashboard/referrals/page.tsx`
- `app/[publicationSlug]/subscribe/page.tsx`
- `components/referral-dashboard.tsx`
- `lib/queues/drip-queue.ts`
- `lib/workers/drip-worker.ts`

### Modify (read before editing)
- `prisma/schema.prisma` — ReferralCode, Referral, DripSequence, DripStep, DripEnrollment models
- `app/api/subscribe/route.ts` — Capture referral code, auto-enroll in drip
- `components/subscribe-form.tsx` — Pass ref code in payload

### Do NOT Recreate
- BullMQ infrastructure — reuse lib/queue.ts pattern
- Subscribe API base — extend, don't rewrite

---

##  Definition of Done

- [ ] Creator generates a referral code and gets a shareable link
- [ ] New subscriber via referral link has `referralCodeId` set in DB
- [ ] Creator sees referral stats: clicks, signups, conversion rate
- [ ] Creator creates a 3-step drip sequence; new subscriber receives step 1 immediately, step 2 after N days
- [ ] Custom subscribe page at `/:slug/subscribe` renders with publication branding
- [ ] All referral/drip API routes return 403 for non-owners
- [ ] `npm run build` — zero TypeScript errors
