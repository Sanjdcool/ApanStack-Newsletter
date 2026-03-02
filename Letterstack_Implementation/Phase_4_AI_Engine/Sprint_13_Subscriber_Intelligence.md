# Sprint 13: Subscriber Intelligence + Churn Prediction

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 4 — AI Engine | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Build subscriber segmentation, engagement scoring, and churn prediction using existing SubscriberEngagement data.
> **Prerequisites**: Sprint 05 (tracking data populated), Sprint 12 (AI infrastructure)
> **Model Split**: ~55% Opus / ~45% Sonnet

---

##  Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| SubscriberEngagement | `prisma/schema.prisma` |  opened, clicked, linksClicked[], openedAt, clickedAt — populated by Sprint 05 |
| SubscriberSnapshot | `prisma/schema.prisma` |  Built Sprint 05 — daily counts |
| Subscriber model | `prisma/schema.prisma` |  status, verificationToken, subscribedAt |
| Engagement scoring | any file |  No scoring algorithm |
| Segmentation | any API |  No segment queries |
| Churn prediction | any file |  No churn model |

### Sprint 13 Task Classification
```
 SKIP:
  - SubscriberEngagement model (fully populated by Sprint 05 tracking)
  - SubscriberSnapshot (built Sprint 05)

 BUILD (all new):
  - Engagement score calculation (using existing data)
  - Subscriber segments API
  - Churn risk scoring
  - Win-back campaign automation
  - Segment-based campaign send
```

---

##  Sprint Checklist

### Day 1 — Engagement Score Model

- [ ] **T1.1** 🟢 Add `engagementScore Float @default(0)` to `Subscriber` model
- [ ] **T1.2** 🟢 Add `churnRisk Float @default(0)` (0.0–1.0) to `Subscriber` model
- [ ] **T1.3** 🟢 Add `lastEngagedAt DateTime?` to `Subscriber` model
- [ ] **T1.4** 🟢 Run `npx prisma migrate dev --name sprint13-engagement-score`
- [ ] **T1.5** 🔴 Create `lib/services/engagement-scoring.ts`:
  - Algorithm: `openRate * 40 + clickRate * 30 + recency * 20 + frequency * 10`
  - Where recency = days since last open (decays over time)
  - Classify: 70+=HOT, 40-70=WARM, 20-40=COLD, <20=AT_RISK
- [ ] **T1.6** 🔴 Create `lib/jobs/score-subscribers.ts` — daily BullMQ job to recalculate scores

### Day 2 — Churn Prediction

- [ ] **T2.1** 🔴 Create `lib/services/churn-prediction.ts`:
  - Inputs: days since last open, consecutive campaigns missed, engagement trend (improving/declining)
  - Risk score 0.0–1.0: >0.7 = HIGH RISK
  - Rule-based (not ML): "not opened in 30 days + opened <20% historically = HIGH"
- [ ] **T2.2** 🟢 Wire churn prediction into daily scoring job
- [ ] **T2.3** 🟢 Create notification to creator when >10% of subscribers flagged HIGH RISK
- [ ] **T2.4** 🟢 Add churn risk column to subscriber list in dashboard

### Day 3 — Subscriber Segments + API

- [ ] **T3.1** 🟢 Create `GET /api/subscribers/segments`:
  - Returns: HOT / WARM / COLD / AT_RISK counts + percentage
  - Returns: top 10 most engaged, bottom 10 at-risk
- [ ] **T3.2** 🟢 Create `GET /api/subscribers?segment=HOT|WARM|COLD|AT_RISK`:
  - Filter subscriber list by engagement segment
- [ ] **T3.3** 🟢 Create `components/subscriber-segments.tsx`:
  - Visual breakdown of audience segments (pie chart + counts)
  - Click segment to filter subscriber list

### Day 4 — Win-Back Campaign Automation

- [ ] **T4.1** 🔴 Create `POST /api/campaigns/win-back`:
  - Auto-generate a campaign targeting AT_RISK subscribers
  - Use AI to generate win-back subject line ("We miss you...")
  - Schedule for next morning
  - Only include subscribers at-risk for > 30 days
- [ ] **T4.2** 🟢 Create `components/win-back-suggestion.tsx`:
  - Shows on creator dashboard when >50 subscribers are AT_RISK
  - "Launch win-back campaign" button
  - Shows preview of AI-generated subject + first line
- [ ] **T4.3** 🟢 After win-back send: track which AT_RISK subscribers re-engaged

### Day 5 — Segment-Based Sends + Analytics

- [ ] **T5.1** 🟢 Update campaign editor to allow segment targeting:
  - "Send to: All Active | HOT + WARM | COLD | AT_RISK only"
  - Show estimated send count before sending
- [ ] **T5.2** 🟢 Update BullMQ campaign worker to filter by `engagementScore` segment
- [ ] **T5.3** 🟢 Create audience insights section in analytics dashboard
- [ ] **T5.4** 🟢 Run `npm run build` — zero TypeScript errors

---

##  Files to Create / Modify

### Create (new files)
- `lib/services/engagement-scoring.ts`
- `lib/services/churn-prediction.ts`
- `lib/jobs/score-subscribers.ts` — daily BullMQ job
- `app/api/subscribers/segments/route.ts`
- `app/api/campaigns/win-back/route.ts`
- `components/subscriber-segments.tsx`
- `components/win-back-suggestion.tsx`

### Modify
- `prisma/schema.prisma` — Add engagementScore, churnRisk, lastEngagedAt to Subscriber
- `app/api/subscribers/route.ts` — Add segment filter
- Campaign editor — Add segment targeting selector
- `lib/workers/email-campaign-worker.ts` — Filter by engagement segment

---

## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| Engagement scoring algorithm (T1.5) | 🔴 Opus | Complex multi-factor scoring with decay calculation |
| Daily scoring BullMQ job (T1.6) | 🔴 Opus | Job architecture — batching, error handling, idempotency |
| Churn prediction service (T2.1) | 🔴 Opus | Statistical risk model with multiple signal inputs |
| Win-back campaign automation (T4.1) | 🔴 Opus | Complex AI + targeting + scheduling composition |
| Schema additions (T1.1–T1.4) | 🟢 Sonnet | Simple field additions to existing model |
| Segments API + UI (T3.1–T3.3) | 🟢 Sonnet | Standard CRUD + chart component |
| Win-back UI + tracking (T4.2–T4.3) | 🟢 Sonnet | UI component with known patterns |
| Campaign worker update + analytics (T5.1–T5.4) | 🟢 Sonnet | Additive changes to existing code |

---

##  Definition of Done

- [ ] Daily scoring job runs, all subscribers have engagementScore
- [ ] Subscriber list shows HOT/WARM/COLD/AT_RISK badge
- [ ] Segments API returns correct counts
- [ ] Win-back campaign created targeting only AT_RISK subscribers
- [ ] Segment-based campaign send respects selected segment filter
- [ ] `npm run build` — zero TypeScript errors
