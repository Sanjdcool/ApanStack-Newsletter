# Sprint 21: Newsletter Quick Read — UX Layer + Discovery

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 4B — Quick Read (Part 2) | **Execute After**: Sprint 20
> **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Build the reader experience layer on top of Sprint 20's AI engine: inbox toggle, cross-newsletter topic insights, topic trend dashboard, and contextual digest. Turn quick-read summaries into a full discovery and engagement system.
> **Model Split**: ~10% Opus / ~90% Sonnet

---

## Industry Benchmark

| Product | Feature | Letterstack Gap |
|---------|---------|----------------|
| **Reddit** | TL;DR culture — every post has "TLDR" comment | Sprint 20 equivalent: auto-generated |
| **Morning Brew** | "What to know in 5 minutes" digest | Sprint 21: replicated as quick-read digest |
| **Artifact** (defunct) | Cross-publication topic clustering | Sprint 21: cross-newsletter insights engine |
| **Feedly** | AI summaries across sources | Feedly is RSS aggregator — Letterstack owns the content |
| **Blinkist** | The concept of book summaries | Same concept but for newsletters |
| **Product Hunt** | Trending topics by day | Sprint 21: "Trending topics this week" dashboard |
| **Apple News+** | Personalized topic feed | Sprint 21: tagged feed by topic preference |

**Key insight from Artifact (shut down 2024)**: They built this right — cross-source topic clustering with AI. They failed on monetization, not the product. We have monetization built-in.

---

## Pre-Sprint Audit (READ FIRST)

| Area | File | Finding |
|------|------|---------|
| PostSummary model | `prisma/schema.prisma` | ✅ Built in Sprint 20 |
| autoTags system | `lib/services/auto-tagger.ts` | ✅ Built in Sprint 20 |
| Digest email | Sprint 17 files | Digest email system exists — upgrade it |
| User preferences | `prisma/schema.prisma` | `preferQuickRead` added in Sprint 20 |
| Inbox/library | `app/library/` | Post list UI — add toggle here |

### Task Classification
```
✅ SKIP:  PostSummary model, autoTagger, user preference field
🔧 UPGRADE: Digest email → add Quick Read format option
🆕 BUILD: Inbox toggle, cross-newsletter insights, trends dashboard, topic feed
```

---

## Sprint Checklist

### Day 1 — Inbox Quick Read Toggle

- [ ] **T1.1** 🟢 Add Quick Read toggle to Library/Inbox page header:
  - Toggle: `[Full View] / [Quick Read]` — same UX as Explore page
  - In Full View: existing newsletter list cards
  - In Quick Read: `QuickReadCard` components from Sprint 20
  - Persist preference in `User.preferQuickRead` via `PATCH /api/profile/preferences`
- [ ] **T1.2** 🟢 If reader opens a newsletter from Quick Read mode:
  - Show summary + key points in a half-screen slide-up panel first
  - "Read full" opens the full post view
  - This is the "Inshorts swipe" pattern adapted for web
- [ ] **T1.3** 🟢 Show "Summary not yet available" graceful fallback if `PostSummary` not ready
- [ ] **T1.4** 🟢 Add "Quick Read" label badge to Subscription Settings → "Delivery Mode: Quick Read" option
- [ ] **T1.5** 🟢 On mobile: Quick Read cards are horizontally swipeable (swipe left = save, swipe right = dismiss)

### Day 2 — Cross-Newsletter Insights Engine

- [ ] **T2.1** 🟢 Create `lib/services/topic-insights.ts`:
  ```typescript
  // Returns: "X newsletters covered {tag} this week"
  async function getTopicInsights(tag: TopicTag, range: 'week' | 'month'): Promise<{
    tag: TopicTag
    postCount: number
    creatorCount: number
    topPosts: { postId: string, title: string, creator: string }[]
  }>
  ```
  - Query: `PostSummary.autoTags contains tag AND Post.publishedAt >= rangeStart`
  - Deduplication: count unique `userId` values (creator count)
- [ ] **T2.2** 🟢 Create `GET /api/insights/topics?tag=TECHNOLOGY&range=week`
- [ ] **T2.3** 🟢 Create `components/topic-insight-banner.tsx`:
  - Appears at top of Explore page (only in Quick Read mode)
  - "This week: 14 newsletters covered AI — [View All]"
  - Rotates through top-3 trending topics (auto-cycles every 5s)
  - Clicking "View All" opens topic-filtered feed
- [ ] **T2.4** 🟢 On individual post Quick Read card: show "6 other newsletters also covered TECHNOLOGY this week" link
  - Clicking: opens modal with those 6 post summaries side by side
  - This is the "Artifact-style" competing narrative comparison — genuinely novel for newsletter platforms

### Day 3 — Daily Digest Quick Read Format Upgrade

- [ ] **T3.1** 🔧 Upgrade Sprint 17 digest email system:
  - Add `digestFormat: 'QUICK_READ' | 'FULL'` to UserSubscription or User preferences
  - If `QUICK_READ`: digest email uses summary + 3 key points per newsletter instead of title + excerpt
- [ ] **T3.2** 🟢 Create quick-read digest email template:
  - Subject: "Your morning digest — 4 newsletters, 3 min"
  - Each newsletter section: Title + 2-sentence summary + 3 bullet key points + "Read more" link
  - Morning Brew format: scannable headers, readable in email client
  - Footer: "Switch to full newsletter view → [link]"
- [ ] **T3.3** 🟢 Update digest generation service to detect user's `digestFormat` preference
- [ ] **T3.4** 🟢 Add digest format toggle to subscriber settings:
  - "Digest Format: [Full] / [Quick Read (recommended)]"
  - Show estimated reading time comparison: "Full digests: ~12 min / Quick Read digests: ~3 min"

### Day 4 — Topic Trends Dashboard

- [ ] **T4.1** 🟢 Create `app/explore/trends/page.tsx` — "Trending Topics" page:
  - Week-over-week trending tags (compare this week post count vs last week)
  - Show top-10 tags with sparkline trend arrow (↑ +40% / ↓ -10% / → flat)
  - Each tag links to filtered explore feed
- [ ] **T4.2** 🟢 Create `GET /api/insights/trends?range=week` — aggregation query:
  ```sql
  SELECT unnest(autoTags) as tag, COUNT(*) as count
  FROM PostSummary ps JOIN Post p ON ps.postId = p.id
  WHERE p.publishedAt >= NOW() - INTERVAL '7 days'
  GROUP BY tag ORDER BY count DESC
  ```
- [ ] **T4.3** 🟢 Add "What's trending" widget to Dashboard home for creators:
  - "TECHNOLOGY is up 40% this week — your last post was tagged TECHNOLOGY"
  - Insight nudge: "Readers are engaging with AI_ML content — consider writing about it"
- [ ] **T4.4** 🟢 Cache trend results in Redis (TTL: 1 hour) — `trends:week:{date}`
  - Prevents running heavy GROUP BY on every page load

### Day 5 — Reader Preference Personalization + Polish

- [ ] **T5.1** 🟢 Create onboarding topic picker (for NEW users during Sprint 07 onboarding):
  - "What topics interest you?" — 3×5 topic tag grid, pick any
  - Saves selected tags to `User.topicPreferences String[]`
- [ ] **T5.2** 🟢 Personalize Explore feed based on `topicPreferences`:
  - If user has preferences: show preferred topic posts first, then others
  - Show "Personalized for you" header when preferences active
  - "Edit topics" link to settings
- [ ] **T5.3** 🟢 Create `User.topicPreferences String[]` migration
- [ ] **T5.4** 🟢 Add "Discover" tab to Explore:
  - Tab 1: "For You" (personalized by topicPreferences)
  - Tab 2: "Trending" (top posts this week by engagement)
  - Tab 3: "New" (recently published sorted by publishedAt)
- [ ] **T5.5** 🔴 Performance: Explore page query must not do full table scan — add index on `PostSummary.autoTags` (GIN index for array contains queries)
- [ ] **T5.6** 🟢 Run `npm run build` — zero TypeScript errors

---

## Files to Create / Modify

### Create
- `lib/services/topic-insights.ts`
- `app/api/insights/topics/route.ts`
- `app/api/insights/trends/route.ts`
- `app/explore/trends/page.tsx`
- `components/topic-insight-banner.tsx`

### Modify
- `app/library/page.tsx` — Add Quick Read toggle + swipe UX
- `app/explore/page.tsx` — Add For You / Trending / New tabs + insight banner
- `lib/services/digest-service.ts` (Sprint 17) — Quick Read format support
- Email digest template — New QUICK_READ version
- `prisma/schema.prisma` — `topicPreferences String[]` on User + GIN index
- Creator dashboard home — Trending widget

---


## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| GIN index on autoTags (T5.5) | 🔴 Opus | Architecture — database performance, index strategy for array queries |
| Library Quick Read integration (T1.1–T1.5) | 🟢 Sonnet | UI toggle + card display + mobile swipe |
| Topic insights service + UI (T2.1–T2.4) | 🟢 Sonnet | Aggregation query + banner component |
| Quick Read digest email (T3.1–T3.4) | 🟢 Sonnet | Email template + digest format toggle |
| Trending topics page + widget (T4.1–T4.4) | 🟢 Sonnet | Page + API + Redis cache |
| Topic preferences + Discover tab (T5.1–T5.4, T5.6) | 🟢 Sonnet | Onboarding picker + feed personalization |

---

## Definition of Done

- [ ] Inbox/Library has Full View ↔ Quick Read toggle, persisted per user
- [ ] "This week X newsletters covered Y" insight banner appears on Explore
- [ ] Side-by-side competing narratives modal works for topic clusters
- [ ] Digest email supports QUICK_READ format (3 min version)
- [ ] Trending Topics page loads in < 500ms (Redis cache + index)
- [ ] Personalized "For You" feed works for users with topic preferences
- [ ] New user onboarding topic picker saves preferences
- [ ] `npm run build` — zero TypeScript errors
