# Sprint 12: AI Writing Tools

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 4 — AI Engine | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Build AI subject line optimizer, content scoring, and auto-continue writing tools using the existing lib/ai.ts infrastructure.
> **Prerequisites**: Phase 2+3 complete, Sprint 09 (tier gates for AI features)
> **Model Split**: ~40% Opus / ~60% Sonnet

---

##  Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| AI library | `lib/ai.ts` |  Raw fetch to OpenAI/Gemini/Azure — works but no abstraction |
| AI writing component | `components/ai-writing-assistant.tsx` |  Component exists — check what it currently does |
| AI API routes | `app/api/ai/` |  Check what routes exist |
| Redis | `lib/redis.ts` |  Sprint 02 — available for AI quota |
| Tier features | `lib/features.ts` |  Sprint 09 — canUseAI gated |

### Sprint 12 Task Classification
```
 SKIP:
  - lib/ai.ts (exists — extend, don't rewrite)
  - Tier gate for AI (Sprint 09 — canUseAI feature flag exists)
  - components/ai-writing-assistant.tsx (exists — check and extend)

 UPGRADE:
  - lib/ai.ts: wrap in proper provider abstraction (AIProvider interface)
  - Add AI usage quota tracking (Redis counter per user per day)

 BUILD:
  - Subject line optimizer (A/B suggestions + engagement predictions)
  - Content scoring (readability, engagement potential, SEO)
  - AI quota system (daily limits per tier)
  - Vercel AI SDK migration (streaming responses)
```

---

##  Sprint Checklist

### Day 1 — Vercel AI SDK Migration + Provider Abstraction

- [ ] **T1.1**  Install: `npm install ai @ai-sdk/openai @ai-sdk/google`
- [ ] **T1.2**  Read `lib/ai.ts` — understand current raw fetch implementation
- [ ] **T1.3**  Refactor `lib/ai.ts` to use Vercel AI SDK:
  - Use `streamText()` for streaming responses
  - Use `generateText()` for non-streaming
  - Keep provider configurable: OpenAI (default), Gemini (fallback), Azure
- [ ] **T1.4**  Create `lib/ai-quota.ts`:
  - Daily quota per tier: FREE=0, PRO=50, BUSINESS=200
  - Use Redis INCR with TTL=86400 (1 day)
  - `checkAIQuota(userId)`  `{ allowed: boolean, used, limit }`
  - `incrementAIQuota(userId)`  increment counter

### Day 2 — Subject Line Optimizer

- [ ] **T2.1**  Read existing AI writing component — understand current prompt structure
- [ ] **T2.2**  Create `POST /api/ai/subject-optimizer`:
  - Check `canUseAI` tier gate + quota
  - Input: newsletter content (first 500 chars), publication niche
  - Generate 5 subject line variations with different styles (curiosity, urgency, personal, list, question)
  - Rate each for: openness prediction, spam risk
  - Return: `{ suggestions: [{ subject, style, openRateScore, spamRisk }] }`
- [ ] **T2.3**  Create `components/subject-optimizer.tsx`:
  - "Generate subjects" button in campaign editor
  - Shows 5 suggestions with copy-to-subject button
  - Open rate badge (color-coded)

### Day 3 — Content Scoring

- [ ] **T3.1**  Create `POST /api/ai/content-score`:
  - Check tier gate + quota
  - Score newsletter content on: readability (Flesch), length, image-to-text ratio, CTA presence
  - Use AI to score: engagement potential, topic clarity, value delivery
  - Return: `{ overallScore: 0-100, metrics: {...}, suggestions: string[] }`
- [ ] **T3.2**  Create `components/content-score-panel.tsx`:
  - Panel in campaign editor sidebar
  - Shows overall score + breakdown
  - Actionable suggestions list
- [ ] **T3.3**  Wire to existing spam-score.ts (Sprint 07) — combine scores

### Day 4 — AI Writing Auto-Continue

- [ ] **T4.1**  Create `POST /api/ai/continue-writing` (streaming):
  - Check tier gate + quota
  - Accept: current post content (last 300 chars), writing style, publication topic
  - Stream continuation text using Vercel AI SDK `streamText()`
  - Return streaming response
- [ ] **T4.2**  Update `components/ai-writing-assistant.tsx`:
  - Add "Continue writing" button that appears when user stops typing
  - Stream AI output character by character into editor
  - "Accept" / "Reject" controls
- [ ] **T4.3**  Add AI quota remaining indicator to AI writing tool UI
- [ ] **T4.4**  Show "Upgrade to PRO for AI features" UpgradeCTA for FREE users

### Day 5 — AI Usage Analytics + Polish

- [ ] **T5.1**  Create `GET /api/ai/quota` — return current user's AI usage for today
- [ ] **T5.2**  Add AI usage meter to dashboard sidebar or settings page
- [ ] **T5.3**  Ensure all AI API routes wrap errors with lib/monitoring.ts captureException
- [ ] **T5.4**  Run `npm run build` — zero TypeScript errors
- [ ] **T5.5**  Test: FREE user calling AI endpoint returns tier gate error

---

##  AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| Vercel AI SDK migration (T1.3) |  Opus | Provider abstraction must handle streaming + fallbacks |
| AI quota system (T1.4) |  Opus | Redis quota logic must be atomic and accurate |
| Subject line optimizer prompt design |  Opus | Prompt quality determines feature value |
| Content scoring algorithm |  Opus | Multi-dimensional scoring requires careful design |
| AI writing streaming UI |  Sonnet | Standard streaming pattern with Vercel AI SDK |
| Subject optimizer UI |  Sonnet | UI component |

---

##  Files to Create / Modify

### Create (new files)
- `lib/ai-quota.ts` — Daily AI usage quota per user
- `app/api/ai/subject-optimizer/route.ts`
- `app/api/ai/content-score/route.ts`
- `app/api/ai/continue-writing/route.ts`
- `app/api/ai/quota/route.ts`
- `components/subject-optimizer.tsx`
- `components/content-score-panel.tsx`

### Modify (read before editing)
- `lib/ai.ts` — Migrate to Vercel AI SDK, add streaming support
- `components/ai-writing-assistant.tsx` — Extend with continue-writing
- Campaign editor — Add subject optimizer + content score panel

### Do NOT Recreate
- lib/ai.ts entirely — refactor, don't delete
- Tier gates (lib/features.ts) — already set up in Sprint 09

---

##  Definition of Done

- [ ] Subject optimizer generates 5 subject lines for any given content
- [ ] Content score returns 0-100 score with actionable suggestions
- [ ] AI continue-writing streams text into editor
- [ ] FREE user gets UpgradeCTA instead of AI features
- [ ] PRO user is blocked after 50 AI requests/day
- [ ] `npm run build` — zero TypeScript errors
