# Sprint 16: RAG — "Write Like Me" AI Assistant

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 5 — AI Platform | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Build a RAG-powered "Write Like Me" assistant that generates content matching each creator's unique voice using their past posts as context.
> **Prerequisites**: Sprint 15 (PostEmbedding model + embeddings populated)
> **Model Split**: ~70% Opus / ~30% Sonnet (quality writing requires Opus)

---

## Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| PostEmbedding | `prisma/schema.prisma` | BUILT Sprint 15 |
| lib/services/embeddings.ts | `lib/services/embeddings.ts` | BUILT Sprint 15 |
| lib/ai.ts | `lib/ai.ts` | Vercel AI SDK wired (Sprint 12) |
| AI writing tools | `app/api/ai/` | Subject optimizer built Sprint 12 |
| RAG pattern | any file | NOT BUILT |
| Voice profile | any file | NOT BUILT |

### Sprint 16 Task Classification
```
SKIP:
  - Post embeddings infrastructure (Sprint 15)
  - AI SDK streaming (Sprint 12)

BUILD (all new):
  - Creator voice profile extraction
  - RAG retrieval pipeline
  - "Write Like Me" generation endpoint
  - Voice profile UI
```

---

## Sprint Checklist

### Day 1 — Creator Voice Profile

- [ ] **T1.1** 🔴 Add `VoiceProfile` model to `prisma/schema.prisma`:
  ```
  model VoiceProfile {
    id              String   @id @default(cuid())
    userId          String   @unique
    user            User     @relation(fields: [userId], references: [id])
    toneKeywords    String[] // e.g. ["conversational", "analytical", "direct"]
    avgSentenceLen  Float    @default(0)
    vocabularyLevel String   @default("intermediate") // simple|intermediate|advanced
    writingPatterns Json     // { usesEmoji: bool, usesHeaders: bool, avgPostLength: int }
    lastUpdated     DateTime @default(now())
  }
  ```
- [ ] **T1.2** 🟢 Run `npx prisma migrate dev --name sprint16-voice-profile`
- [ ] **T1.3** 🔴 Create `lib/services/voice-analyzer.ts`:
  - `analyzeVoice(userId: string): Promise<VoiceProfile>` — reads last 10 published posts
  - Calls Claude: "Analyze this writing and return tone keywords, sentence patterns, vocabulary level in JSON"
  - Saves result to VoiceProfile model
- [ ] **T1.4** 🟢 Trigger voice analysis when creator publishes their 5th post
- [ ] **T1.5** 🟢 Create `POST /api/voice/analyze` — manual trigger endpoint

### Day 2 — RAG Retrieval Pipeline

- [ ] **T2.1** 🔴 Create `lib/services/rag-retrieval.ts`:
  - `retrieveRelevantPosts(userId: string, query: string, topK: number = 5): Promise<Post[]>`
  - Embed the query  cosine search on PostEmbedding WHERE userId matches
  - Return top K posts with their content
- [ ] **T2.2** 🟢 Create RAG context builder:
  - Truncates retrieved posts to fit context window (max 4000 tokens total)
  - Formats as: `[Post 1]: {title}\n{excerpt}\n\n[Post 2]: ...`
- [ ] **T2.3** 🟢 Add `retrievedPostIds` tracking to generation call (for attribution)

### Day 3 — "Write Like Me" Generation Endpoint

- [ ] **T3.1** 🔴 Create `POST /api/ai/write-like-me` (streaming):
  - Accepts: `{ prompt: string, type: 'intro' | 'section' | 'full-draft', postId?: string }`
  - Fetches creator's VoiceProfile
  - Retrieves relevant past posts via RAG
  - System prompt: "You are writing in the style of {creator}. Their tone: {toneKeywords}. Here are examples of their writing: {ragContext}"
  - Streams Claude Opus response
- [ ] **T3.2** 🔴 Add AI quota check (Sprint 12 lib/ai-quota.ts) — Opus costs 5x Sonnet tokens
- [ ] **T3.3** 🟢 Add to audit log: `{userId, type: 'write-like-me', tokensUsed}` for cost tracking

### Day 4 — Write Like Me UI Integration

- [ ] **T4.1** 🟢 Add "Write Like Me" button to post editor toolbar
- [ ] **T4.2** 🟢 Create `components/write-like-me-panel.tsx`:
  - Slide-over panel from right side of editor
  - Prompt input: "What do you want to write about?"
  - Type selector: intro / section / full draft
  - Streaming output with "Insert into editor" button
- [ ] **T4.3** 🟢 Show "AI used your writing style" indicator when generation completes
- [ ] **T4.4** 🟢 Show which past posts were used as references (attribution)

### Day 5 — Voice Profile Dashboard + Polish

- [ ] **T5.1** 🟢 Create `components/voice-profile-card.tsx`:
  - Shows tone keywords as chips
  - Shows avg post length, writing style stats
  - "Refresh Analysis" button
  - Shows on creator settings page
- [ ] **T5.2** 🟢 Handle edge case: <5 posts  show "Publish more to unlock Write Like Me"
- [ ] **T5.3** 🟢 Run `npm run build` — zero TypeScript errors
- [ ] **T5.4** 🔴 Cost guard: if AI spend >$5/day for one user, auto-downgrade to Sonnet

---

## Files to Create / Modify

### Create
- `lib/services/voice-analyzer.ts`
- `lib/services/rag-retrieval.ts`
- `app/api/voice/analyze/route.ts`
- `app/api/ai/write-like-me/route.ts` (streaming)
- `components/write-like-me-panel.tsx`
- `components/voice-profile-card.tsx`

### Modify
- `prisma/schema.prisma` — VoiceProfile model
- Post editor — Add "Write Like Me" toolbar button
- Creator settings page — Add voice profile card

---


## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| VoiceProfile schema design (T1.1) | 🔴 Opus | Architecture — data model for writing style analysis |
| Voice analyzer prompt + parsing (T1.3) | 🔴 Opus | Complex AI prompt design + structured output |
| RAG retrieval pipeline (T2.1) | 🔴 Opus | Cosine search + context window management |
| Write-like-me streaming endpoint (T3.1) | 🔴 Opus | Complex prompt engineering + RAG composition |
| AI quota integration (T3.2) | 🔴 Opus | Cost-critical — Opus 5x Sonnet pricing |
| Cost guard auto-downgrade (T5.4) | 🔴 Opus | Financial safeguard — must work correctly |
| Schema migration + triggers (T1.2, T1.4–T1.5) | 🟢 Sonnet | Mechanical migration + API route |
| RAG context formatting + tracking (T2.2–T2.3) | 🟢 Sonnet | String formatting + DB write |
| Write Like Me UI (T4.1–T4.4) | 🟢 Sonnet | Slide panel + streaming display |
| Voice profile card + polish (T5.1–T5.3) | 🟢 Sonnet | UI component + edge case handling |

---

## Definition of Done

- [ ] Voice profile created after creator publishes 5th post
- [ ] Write Like Me generates text in creator's style (verified by creator feedback)
- [ ] RAG retrieves relevant past posts as context
- [ ] Streaming works in editor panel, insert-to-editor works
- [ ] AI quota tracking prevents runaway costs
- [ ] `npm run build` — zero TypeScript errors
