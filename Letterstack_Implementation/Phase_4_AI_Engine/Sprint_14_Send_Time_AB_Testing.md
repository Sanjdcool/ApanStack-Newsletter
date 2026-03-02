# Sprint 14: Send-Time Optimization + A/B Testing

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 4 — AI Engine | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Maximize email open rates via optimal send-time analysis per subscriber and A/B subject line testing.
> **Prerequisites**: Sprint 13 (engagement scores populated, openedAt timestamps available)
> **Model Split**: ~30% Opus / ~70% Sonnet

---

## Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| SubscriberEngagement.openedAt | `prisma/schema.prisma` | BUILT Sprint 05 — timestamp of each open |
| EmailCampaign model | `prisma/schema.prisma` | sentAt field exists |
| Campaign send route | `app/api/campaigns/` | BullMQ wired Sprint 01 |
| A/B testing | any file | NOT BUILT |
| Send-time optimization | any file | NOT BUILT |

### Sprint 14 Task Classification
```
SKIP:
  - SubscriberEngagement.openedAt (exists from Sprint 05)
  - Campaign send infrastructure (exists from Sprint 01)

BUILD (all new):
  - Per-subscriber optimal send-time calculation
  - A/B test variant model + split logic
  - Winner selection automation
  - Topic recommendation engine
```

---

## Sprint Checklist

### Day 1 — Optimal Send-Time Analysis

- [ ] **T1.1** 🔴 Create `lib/services/send-time-optimizer.ts`:
  - Query `SubscriberEngagement.openedAt` timestamps for each subscriber
  - Group by hour-of-day (0-23) and day-of-week (0-6)
  - Return: `bestHour`, `bestDayOfWeek`, `confidence` (0-1 based on data points)
  - Fallback: global mode if subscriber has <5 opens
- [ ] **T1.2** 🟢 Add `preferredSendHour Int?` and `preferredSendDay Int?` to `Subscriber` model
- [ ] **T1.3** 🟢 Add `optimizedSend Boolean @default(false)` to `EmailCampaign`
- [ ] **T1.4** 🟢 Run `npx prisma migrate dev --name sprint14-send-time`
- [ ] **T1.5** 🟢 Create daily BullMQ job `lib/jobs/compute-send-times.ts` — runs after scoring job

### Day 2 — Smart Send Feature

- [ ] **T2.1** 🟢 Create `POST /api/campaigns/[id]/smart-send`:
  - Accepts: `{ enableSmartSend: boolean, sendWindow: '24h' | '48h' }`
  - Groups subscribers by their preferred hour
  - Creates a BullMQ delayed job per time-group
  - Returns: preview of send distribution by hour
- [ ] **T2.2** 🟢 Add "Smart Send" toggle to campaign editor
- [ ] **T2.3** 🟢 Show send distribution preview chart in campaign editor
- [ ] **T2.4** 🟢 Mark campaign as `optimizedSend = true` when using smart send

### Day 3 — A/B Subject Line Testing Schema + API

- [ ] **T3.1** 🟢 Add `AbTestVariant` model to `prisma/schema.prisma`:
  ```
  model AbTestVariant {
    id          String   @id @default(cuid())
    campaignId  String
    campaign    EmailCampaign @relation(fields: [campaignId], references: [id])
    label       String   // "A" or "B"
    subject     String
    sentCount   Int      @default(0)
    openCount   Int      @default(0)
    clickCount  Int      @default(0)
    isWinner    Boolean  @default(false)
    createdAt   DateTime @default(now())
  }
  ```
- [ ] **T3.2** 🟢 Run `npx prisma migrate dev --name sprint14-ab-test`
- [ ] **T3.3** 🔴 Create `POST /api/campaigns/[id]/ab-test`:
  - Accepts: `{ subjectA: string, subjectB: string, testSize: number (% of list) }`
  - Splits subscribers 50/50 of testSize into two cohorts
  - Sends each cohort a different subject immediately
  - Schedules winner-selection job for 4 hours later
- [ ] **T3.4** 🟢 Create `GET /api/campaigns/[id]/ab-test/results`:
  - Returns both variant stats + projected winner

### Day 4 — A/B Winner Selection + Remaining List Send

- [ ] **T4.1** 🔴 Create `lib/jobs/ab-test-winner.ts` BullMQ job:
  - Runs 4 hours after A/B test starts
  - Calculates winner by open rate (with minimum sample: >20 opens)
  - If no winner (tie or insufficient data): pick variant A
  - Marks `isWinner = true` on winning variant
  - Sends remaining subscribers (those not in test cohort) the winning subject
- [ ] **T4.2** 🟢 Create webhook/callback: When Resend delivers opens  update AbTestVariant counts in real-time
- [ ] **T4.3** 🟢 Create `components/ab-test-results.tsx`:
  - Shows variant A vs B stats live (polling every 30s)
  - Victory banner when winner is selected

### Day 5 — Topic Recommendations + Build Clean

- [ ] **T5.1** 🟢 Create `POST /api/posts/topic-suggestions`:
  - Input: creator's recent post titles + descriptions (last 10)
  - Calls Claude: "What topics would resonate most with this audience?"
  - Returns 5 topic suggestions with brief angle descriptions
- [ ] **T5.2** 🟢 Add topic suggestions panel to new post editor
- [ ] **T5.3** 🟢 Run `npm run build` — zero TypeScript errors
- [ ] **T5.4** 🟢 Add Phase 4 completion badge to Master Plan

---

## Files to Create / Modify

### Create (new files)
- `lib/services/send-time-optimizer.ts`
- `lib/jobs/compute-send-times.ts`
- `lib/jobs/ab-test-winner.ts`
- `app/api/campaigns/[id]/smart-send/route.ts`
- `app/api/campaigns/[id]/ab-test/route.ts`
- `app/api/campaigns/[id]/ab-test/results/route.ts`
- `app/api/posts/topic-suggestions/route.ts`
- `components/ab-test-results.tsx`

### Modify
- `prisma/schema.prisma` — Add AbTestVariant model, Subscriber send-time fields, campaign.optimizedSend
- Campaign editor — Smart send toggle + A/B test setup UI
- Resend webhook handler — Update AbTestVariant open/click counts

---


## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| Send-time optimization algorithm (T1.1) | 🔴 Opus | Complex time-series analysis with confidence scoring |
| A/B test split + send logic (T3.3) | 🔴 Opus | Statistical cohort splitting — must be unbiased |
| A/B winner selection job (T4.1) | 🔴 Opus | Statistical decision with minimum sample thresholds |
| Schema additions + migrations (T1.2–T1.5) | 🟢 Sonnet | Field additions + standard BullMQ job |
| Smart send UI + API (T2.1–T2.4) | 🟢 Sonnet | CRUD endpoints + UI toggle |
| A/B test results UI (T4.2–T4.3) | 🟢 Sonnet | Webhook update + polling component |
| Topic suggestions + build (T5.1–T5.4) | 🟢 Sonnet | AI call with known prompt pattern |

---

## Definition of Done

- [ ] Smart send distributes campaign sends across subscriber preferred hours
- [ ] A/B test creates two cohorts, sends different subjects, picks winner after 4h
- [ ] Winner send goes to all non-test subscribers automatically
- [ ] Topic suggestions return 5 ideas from Claude
- [ ] `npm run build` — zero TypeScript errors
- [ ] Phase 4 complete: AI scoring + writing tools + send intelligence
