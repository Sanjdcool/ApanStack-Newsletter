# Sprint 17: Agentic Workflows — Auto-Schedule + Digest Generation

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 5 — AI Platform | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Build agentic AI workflows: auto-scheduled post series planning and weekly digest generation.
> **Prerequisites**: Sprint 14 (send-time optimization), Sprint 16 (Write Like Me)
> **Model Split**: ~60% Opus / ~40% Sonnet

---

## Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| Campaign scheduling | `app/api/campaigns/` | scheduledAt exists (Sprint 01/07) |
| BullMQ delayed jobs | `lib/queue.ts` | Sprint 01 wired |
| Post.scheduledAt | `prisma/schema.prisma` | EXISTS |
| AI write like me | `app/api/ai/write-like-me/` | BUILT Sprint 16 |
| Series planning | any file | NOT BUILT |
| Digest generation | any file | NOT BUILT |

### Sprint 17 Task Classification
```
SKIP:
  - Scheduling infrastructure (Sprint 01/07)
  - AI writing pipeline (Sprint 16)

BUILD (all new):
  - PostSeries model
  - Series planner UI + AI generation
  - Weekly digest generation job
  - Digest email template
```

---

## Sprint Checklist

### Day 1 — Post Series Schema

- [ ] **T1.1** 🟢 Add `PostSeries` model to `prisma/schema.prisma`:
  ```
  model PostSeries {
    id          String   @id @default(cuid())
    userId      String
    user        User     @relation(fields: [userId], references: [id])
    title       String
    description String?
    totalParts  Int
    aiGenerated Boolean  @default(false)
    posts       Post[]
    createdAt   DateTime @default(now())
  }
  ```
- [ ] **T1.2** 🟢 Add `seriesId String?` + `seriesPart Int?` to `Post` model
- [ ] **T1.3** 🟢 Run `npx prisma migrate dev --name sprint17-post-series`

### Day 2 — AI Series Planner

- [ ] **T2.1** 🔴 Create `POST /api/posts/plan-series`:
  - Accepts: `{ topic: string, parts: number, publishFrequency: 'daily' | 'weekly' | 'biweekly' }`
  - Calls Claude Opus: "Plan a {parts}-part newsletter series on {topic}. Return: series title, description, and for each part: title, key points, hook sentence"
  - Returns structured plan (JSON validated with Zod)
- [ ] **T2.2** 🟢 For each planned part:
  - Create a DRAFT Post in DB
  - Set `scheduledAt` based on publishFrequency + send-time optimization
  - Assign `seriesPart` number
- [ ] **T2.3** 🟢 Create `components/series-planner.tsx`:
  - Topic + parts + frequency inputs
  - Shows AI-generated plan with titles + key points
  - "Create Series" button — creates all draft posts
  - Progress indicator during AI generation

### Day 3 — Weekly Digest Generation

- [ ] **T3.1** 🟢 Add `DigestConfig` settings to User model:
  - `digestEnabled Boolean @default(false)`
  - `digestDay Int @default(0)` (day of week, 0 = Sunday)
  - `digestHour Int @default(9)`
- [ ] **T3.2** 🟢 Run `npx prisma migrate dev --name sprint17-digest`
- [ ] **T3.3** 🔴 Create `lib/jobs/generate-digest.ts` — weekly BullMQ job:
  - Finds all users with `digestEnabled = true`
  - For each user: fetches their top posts from the past week (by view count)
  - Calls Claude Sonnet: "Write a brief editorial summary (3 sentences) for each post"
  - Renders digest email template
  - Sends via Resend

### Day 4 — Digest Email Template + Settings

- [ ] **T4.1** 🟢 Create `emails/weekly-digest.tsx` (React Email template):
  - Header: "Your week on Letterstack"
  - Listed posts with AI summary + read link
  - Unsubscribe from digest link (separate from publication unsubscribe)
- [ ] **T4.2** 🟢 Create `GET /api/digest/preview` — shows creator what their digest would look like
- [ ] **T4.3** 🟢 Add digest settings to creator dashboard:
  - Toggle enable/disable
  - Pick day + hour
  - Preview button
  - "Send test digest" button

### Day 5 — Polish + Error Handling

- [ ] **T5.1** 🟢 Add retry logic to series planner: if AI returns invalid JSON, retry once
- [ ] **T5.2** 🟢 Add "Regenerate part" button in series planner for individual parts
- [ ] **T5.3** 🔴 Digest unsubscribe: separate token from main newsletter unsubscribe
- [ ] **T5.4** 🟢 Run `npm run build` — zero TypeScript errors

---

## Files to Create / Modify

### Create
- `lib/jobs/generate-digest.ts`
- `app/api/posts/plan-series/route.ts`
- `app/api/digest/preview/route.ts`
- `emails/weekly-digest.tsx`
- `components/series-planner.tsx`

### Modify
- `prisma/schema.prisma` — PostSeries model, Post.seriesId/seriesPart, User digest settings
- Creator settings page — Add digest settings section
- Dashboard — Add "Plan a Series" card

---


## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| Series planner AI + validation (T2.1) | 🔴 Opus | Complex AI prompt → JSON → Zod validation pipeline |
| Digest generation batch job (T3.3) | 🔴 Opus | Multi-user batch processing with AI + email rendering |
| Digest unsubscribe token (T5.3) | 🔴 Opus | Security — separate unsubscribe token system |
| PostSeries schema + migration (T1.1–T1.3) | 🟢 Sonnet | Standard model addition + migration |
| Series planner UI + draft creation (T2.2–T2.3) | 🟢 Sonnet | UI component + DB writes |
| Digest config schema (T3.1–T3.2) | 🟢 Sonnet | Field additions to User model |
| Digest email template + settings (T4.1–T4.3) | 🟢 Sonnet | React Email template + UI settings |
| Retry logic + polish (T5.1–T5.2, T5.4) | 🟢 Sonnet | Error handling + build verification |

---

## Definition of Done

- [ ] Series planner generates multi-part plan and creates all draft posts
- [ ] Scheduled posts have correct dates based on frequency
- [ ] Weekly digest job runs, sends personalized digest per creator
- [ ] Digest email renders correctly in email clients
- [ ] Digest can be unsubscribed independently of newsletter
- [ ] `npm run build` — zero TypeScript errors
