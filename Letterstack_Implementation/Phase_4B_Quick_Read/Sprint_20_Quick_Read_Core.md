# Sprint 20: Newsletter Quick Read — Core AI Engine

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 4B — Quick Read (Part 1) | **Execute After**: Sprint 14 (Send-Time + A/B Testing), before Phase 5
> **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Auto-generate 80-word AI summaries + topic tags for every published post. Expose a Quick Read card view on the Explore page. This is a **genuine market differentiator** — no newsletter platform (Beehiiv, Substack, Ghost, ConvertKit) offers native quick-read mode.
> **Model Split**: ~15% Opus (first-run QA) / ~85% Sonnet (summary generation)

---

## Industry Benchmark — Why This Wins

| Product | Quick Read? | Notes |
|---------|-------------|-------|
| **Beehiiv** | ❌ None | AI writing only, no reader-facing summaries |
| **Substack** | ❌ None | Long-form first, no summary layer |
| **Ghost** | ❌ None | Pure long-form CMS |
| **ConvertKit** | ❌ None | Email-focus only |
| **Medium** | Partial | Read time only, no AI summary |
| **Apple News** | ✅ "Key Points" | Manual curation, not AI |
| **Inshorts** | ✅ 60-word limit | App-native, not a platform |
| **Morning Brew** | ✅ "What happened?" | Manual editorial, newsletter format |
| **TLDR.tech** | ✅ Summary-first | The product IS summaries — not original content |

**Our position**: First newsletter platform with AI quick-read embedded natively. Readers choose depth. Creators reach skimmers. This is the "Medium Partner Program moment" for newsletter discovery.

---

## Pre-Sprint Audit (READ FIRST)

| Area | File | Finding |
|------|------|---------|
| Post model | `prisma/schema.prisma` | `Post` exists with `content`, `publishedAt`, `readTime` |
| BullMQ queues | `lib/queue.ts` | ✅ Wired in Sprint 01 — email queue active |
| AI client | `lib/ai.ts` | ✅ Wired in Sprint 12 — Claude client available |
| Tags/categories | `prisma/schema.prisma` | `Tag` model may exist — verify |
| PostSummary | any file | ❌ NOT BUILT |
| Explore page | `app/explore/` | Exists — needs Quick Read card variant |

> **⚡ Pre-Build Status** (updated 2026-02-24):
> - [x] `PostSummary` model + `TopicTag` enum added to `prisma/schema.prisma`
> - [x] `preferQuickRead` + `topicPreferences` fields added to `User` model
> - [x] `summary` relation added to `Post` model
> - [ ] Migration NOT yet run — `npx prisma migrate dev` still pending

### Task Classification
```
✅ SKIP:  Post model, BullMQ setup, AI client (already wired)
🔧 WIRE:  Add BullMQ job for summary generation on Post publish
🆕 BUILD: PostSummary model, summary generation job, Quick Read card component, auto-tagging
```

---

## Sprint Checklist

### Day 1 — PostSummary Schema + BullMQ Job

- [ ] **T1.1** 🔴 Add `PostSummary` model to `prisma/schema.prisma`:
  ```prisma
  model PostSummary {
    id             String   @id @default(cuid())
    postId         String   @unique
    post           Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
    summary        String   // Max 100 words — AI-generated
    keyPoints      String[] // 3-5 bullet points
    readTimeSeconds Int      // Estimated listening time
    autoTags       String[] // AI topic classification (from TopicTag enum)
    generatedAt    DateTime @default(now())
    regeneratedAt  DateTime?
    isOverridden   Boolean  @default(false) // True if creator manually edited
    overrideSummary String? // Creator's manual edit
    overrideAt      DateTime?
  }
  ```
- [ ] **T1.2** 🔴 Add `summary PostSummary?` relation to `Post` model
- [ ] **T1.3** 🔴 Add `TopicTag` enum:
  ```prisma
  enum TopicTag {
    TECHNOLOGY    STARTUP       FINANCE       MARKETING
    DESIGN        CAREER        PRODUCTIVITY  HEALTH
    SCIENCE       POLITICS      CULTURE       BUSINESS
    AI_ML         WEB3          LEADERSHIP    OTHER
  }
  ```
- [ ] **T1.4** 🔴 Run `npx prisma migrate dev --name sprint20-quick-read`
- [ ] **T1.5** 🟢 Add `summarize-post` job type to BullMQ in `lib/queue.ts`
- [ ] **T1.6** 🟢 Create BullMQ worker `lib/workers/summary-worker.ts`:
  - Triggers when a post is published (listen to `POST_PUBLISHED` event or hook in publish API)
  - Calls Claude Sonnet with structured prompt (see below)
  - Saves result to `PostSummary`
  - On failure: retry 3× with exponential backoff, then mark `PostSummary` with error state

**AI Prompt Template:**
```
You are summarizing a newsletter post for a quick-read card.

Post content:
{content}

Return JSON only:
{
  "summary": "One paragraph, max 80 words, active voice, no jargon",
  "keyPoints": ["Point 1", "Point 2", "Point 3"],   // exactly 3 points
  "readTimeSeconds": 45,   // estimated 150-word-per-minute reading
  "topicTags": ["TECHNOLOGY", "STARTUP"]   // 1-3 tags from provided enum
}
```

### Day 2 — Explore Page Quick Read Cards

- [ ] **T2.1** 🟢 Create `components/quick-read-card.tsx`:
  - Title (truncated at 60 chars)
  - 80-word summary text
  - 3 key point bullets (collapsed by default, expand on hover/tap)
  - Topic tags (colored chips per tag category)
  - Read time badge ("3 min read" or "45s skim")
  - Author avatar + name
  - "Read Full" button + "Save" bookmark icon
- [ ] **T2.2** 🟢 Add "Quick Read" toggle to Explore page header:
  - Toggle: `[Full Posts] / [Quick Read]`
  - Persisted in `localStorage` as `explore_mode`
  - In Quick Read mode: render `QuickReadCard` instead of standard post card
- [ ] **T2.3** 🟢 If a post has no `PostSummary` yet: show "Summary loading..." skeleton
- [ ] **T2.4** 🟢 Create `GET /api/posts/[id]/summary` — returns `PostSummary` if exists
- [ ] **T2.5** 🟢 Ensure Explore page query includes `_count` on `PostSummary` (JOIN) for quick render

### Day 3 — Auto-Tagging System

- [ ] **T3.1** 🟢 Create `lib/services/auto-tagger.ts`:
  - Parse `topicTags` array from `PostSummary.autoTags`
  - Map to display labels + hex colors (e.g., TECHNOLOGY → `#3B82F6`, FINANCE → `#10B981`)
  - Export `TAG_META: Record<TopicTag, { label: string, color: string }>`
- [ ] **T3.2** 🟢 Add tag filter chips to Explore page:
  - Show top-8 tags with post count badges
  - Clicking a tag filters the Explore feed
  - Multiple tags = OR filter
  - "All Topics" resets filter
- [ ] **T3.3** 🟢 Update Explore page `GET /api/explore` route:
  - Accept `tags` query param: `?tags=TECHNOLOGY,AI_ML`
  - Filter posts by ANY matching `autoTags` value
  - Add tags to response payload
- [ ] **T3.4** 🟢 Tag search in existing Library page — reuse `autoTags` for smart filtering

### Day 4 — Creator Summary Override

- [ ] **T4.1** 🟢 Create `PATCH /api/posts/[id]/summary` — creator edits their own post's summary
  - Validates word count ≤ 100 words
  - Sets `isOverridden = true`, saves `overrideSummary`
  - Reader-facing card shows `overrideSummary` when `isOverridden = true`
- [ ] **T4.2** 🟢 Create `POST /api/posts/[id]/summary/regenerate` — re-run AI generation:
  - Rate limit: max 3 regenerations per post per day
  - Resets `isOverridden = false`
- [ ] **T4.3** 🟢 Add "Quick Read Summary" section to Post editor (below publish button):
  - Show current summary (auto or overridden)
  - "Edit Summary" button → inline textarea
  - "Regenerate with AI" button (shows cost warning: 1 regeneration credit)
  - Character counter: "67/100 words used"
- [ ] **T4.4** 🟢 Show "Summary needs attention" toast if AI generation fails after all retries

### Day 5 — Reading-Time Accuracy + Polish

- [ ] **T5.1** 🟢 Improve read time calculation in `PostSummary`:
  - Standard: 250 words/minute for English text
  - Adjust for long posts: show "7 min read" not "7.3 min read" (round to nearest 0.5)
  - For Quick Read card: show "< 1 min" for posts with summary-only reading
- [ ] **T5.2** 🟢 Add "Quick Read mode" to user preferences (`User.preferQuickRead Boolean @default(false)`)
- [ ] **T5.3** 🟢 Show summary generation status in creator post list ("Summary: Ready ✓ / Generating... / Failed ✗")
- [ ] **T5.4** 🔴 Ensure summary worker handles: empty content, very short posts (< 100 words), non-English content (return `null` gracefully — don't error)
- [ ] **T5.5** 🟢 Run `npm run build` — zero TypeScript errors

---

## Files to Create / Modify

### Create
- `lib/workers/summary-worker.ts`
- `lib/services/auto-tagger.ts`
- `components/quick-read-card.tsx`
- `app/api/posts/[id]/summary/route.ts`
- `app/api/posts/[id]/summary/regenerate/route.ts`
- `app/api/explore/route.ts` (new query params for tags)

### Modify
- `prisma/schema.prisma` — PostSummary + TopicTag enum + Post relation
- `lib/queue.ts` — Add `summarize-post` job type + trigger in publish handler
- `app/explore/page.tsx` — Quick Read toggle + tag filter chips
- `app/(creator)/posts/page.tsx` — Summary status column in post list
- Post editor component — Summary override section below publish

---


## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| PostSummary schema + TopicTag enum (T1.1–T1.3) | 🔴 Opus | Architecture — AI output data model + enum design |
| Schema migration (T1.4) | 🔴 Opus | Migration includes new model + enum + relation |
| Summary worker edge cases (T5.4) | 🔴 Opus | Complex logic — empty/short/non-English graceful handling |
| BullMQ job + summary worker (T1.5–T1.6) | 🟢 Sonnet | Follows established worker pattern from Sprint 01 |
| Quick Read UI + Explore integration (T2.1–T2.5) | 🟢 Sonnet | Card UI + toggle + skeleton states |
| Auto-tagger + tag filter UI (T3.1–T3.4) | 🟢 Sonnet | Service + filter chips + API update |
| Creator summary editing (T4.1–T4.4) | 🟢 Sonnet | CRUD endpoints + editor UI |
| Read time + preferences + build (T5.1–T5.3, T5.5) | 🟢 Sonnet | Utility + field addition + build check |

---

## Definition of Done

- [ ] Every new published post auto-triggers a BullMQ `summarize-post` job
- [ ] `PostSummary` row created within 30s of publish (Sonnet speed)
- [ ] Explore page shows Quick Read cards with summary + tags + read time
- [ ] Tag filter works — clicking TECHNOLOGY shows only tech posts
- [ ] Creator can override or regenerate their summary (rate-limited)
- [ ] Worker fails gracefully — never crashes on malformed content
- [ ] Mobile Quick Read card layout is clean and tappable
- [ ] `npm run build` — zero TypeScript errors
