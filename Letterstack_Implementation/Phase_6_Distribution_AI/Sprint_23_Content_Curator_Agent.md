# Sprint 23: Content Curator Agent — Full Pipeline + BYOK

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 6 — Distribution AI | **Execute After**: Sprint 22 (LinkedIn Cross-Posting)
> **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Build the self-correcting multi-step content generation agent with Bring Your Own Key (BYOK) support. Creator brings their OpenAI/Gemini/Anthropic/Azure key. Agent runs a 5-step Draft → Critique → Revise → Check → Final pipeline. This is the feature NO newsletter platform has. Jasper/Copy.ai have the pieces — Letterstack combines them for newsletter creators.
> **Model Split**: ~40% Opus (self-critique step) / ~60% Sonnet (draft + revision)

---

## Industry Benchmark — Self-Correcting AI

| Product | AI Writing | Self-Correction | BYOK | Brand Voice | Pipeline Steps |
|---------|-----------|----------------|------|------------|----------------|
| **Jasper AI** | ✅ | ❌ No | ✅ Yes | ✅ Brand Voice | Single-shot |
| **Copy.ai** | ✅ | ❌ No | ❌ No | ✅ Workflows | Single-shot |
| **Writesonic** | ✅ | Partial (1 revision) | ❌ | ❌ | 2-step |
| **Beehiiv AI** | ✅ | ❌ No | ❌ No | ❌ | Single-shot |
| **Substack AI** | ❌ None | — | — | — | — |
| **Ghost AI** | ❌ None | — | — | — | — |
| **Notion AI** | ✅ | ❌ | ❌ | ❌ | Single-shot |
| **Claude native** | ✅ | Extended Thinking | ❌ | ❌ | Internal |
| **GPT-4o system** | ✅ | Function calling | ❌ | Prompt only | Config-dependent |

**The Gap**: Every competitor uses single-shot generation. No newsletter platform has:
1. A structured multi-step critique-and-revise pipeline
2. Bring Your Own Key (use your existing OpenAI/Anthropic credits)
3. Style profiles that learn from YOUR past writing

**BYOK rationale**: Many creators already pay for OpenAI or Anthropic. Letting them use that key:
- Reduces Letterstack's AI cost to zero for BYOK users
- Increases trust (they control the API)
- Signals product maturity

---

## Pre-Sprint Audit (READ FIRST)

| Area | File | Finding |
|------|------|---------|
| AI client | `lib/ai.ts` | ✅ Claude client (Sprint 12) — extend this |
| Crypto | `lib/crypto.ts` | ✅ AES-256 from Sprint 22 — reuse |
| Post editor | components/ | ✅ AI writing assistant (Sprint 12) — upgrade |
| Queue | `lib/queue.ts` | ✅ BullMQ available — NOT needed for sync agent |
| UserAIProvider | any | ❌ NOT BUILT |
| StyleProfile | any | ❌ NOT BUILT |
| Agent pipeline | any | ❌ NOT BUILT |

> **⚡ Pre-Build Status** (updated 2026-02-24):
> - [x] `UserAIProvider` + `StyleProfile` models added to `prisma/schema.prisma`
> - [x] `AIProviderType` enum added
> - [x] `aiProviders` + `styleProfiles` relations added to `User` model
> - [ ] Migration NOT yet run — `npx prisma migrate dev` still pending

### Task Classification
```
✅ SKIP:  Claude AI client setup, BullMQ (agent is sync/streaming, not queued)
✅ REUSE: lib/crypto.ts from Sprint 22 (encrypt/decrypt API keys)
🔧 UPGRADE: AI writing assistant → streaming agent panel with step indicators
🆕 BUILD: BYOK model, multi-provider client, 5-step pipeline, style profiles, agent UI
```

---

## Sprint Checklist

### Day 1 — BYOK: Encrypted API Key Storage

- [ ] **T1.1** 🔴 Add `UserAIProvider` model to `prisma/schema.prisma`:
  ```prisma
  model UserAIProvider {
    id           String      @id @default(cuid())
    userId       String
    user         User        @relation(fields: [userId], references: [id], onDelete: Cascade)
    provider     AIProvider
    apiKey       String      // AES-256 encrypted (lib/crypto.ts)
    model        String      // e.g. "gpt-4o", "gemini-1.5-pro", "claude-3-7-sonnet"
    isActive     Boolean     @default(true)
    lastTestedAt DateTime?
    lastTestOk   Boolean?
    createdAt    DateTime    @default(now())
    @@unique([userId, provider])
  }

  enum AIProvider {
    OPENAI
    ANTHROPIC
    GOOGLE_GEMINI
    AZURE_OPENAI
  }
  ```
- [ ] **T1.2** 🔴 Run `npx prisma migrate dev --name sprint23-byok-style-profile`
- [ ] **T1.3** 🟢 Create `POST /api/settings/ai-providers`:
  - Accepts `{ provider, apiKey, model }`
  - Validates: apiKey is non-empty, model is valid for provider
  - Encrypts apiKey using `encrypt()` from `lib/crypto.ts`
  - Upserts `UserAIProvider` record
- [ ] **T1.4** 🟢 Create `POST /api/settings/ai-providers/test`:
  - Decrypts apiKey, makes minimal test call (1 token completion)
  - Returns `{ success: true, model }` or `{ success: false, error }`
  - Never returns the decrypted key in response
- [ ] **T1.5** 🟢 Create `DELETE /api/settings/ai-providers/[provider]` — removes key
- [ ] **T1.6** 🟢 Create BYOK settings UI (`components/byok-settings.tsx`):
  - Provider selection: OpenAI / Google Gemini / Anthropic / Azure OpenAI
  - API key input (masked, shows `sk-...****`)
  - Model picker per provider (e.g., for OpenAI: gpt-4o, gpt-4o-mini, gpt-4-turbo)
  - "Test Connection" button → live ✅/❌ status
  - "Using your own key — AI costs go to your provider account" explainer

### Day 2 — Multi-Provider AI Client

- [ ] **T2.1** 🟢 Create `lib/services/ai-provider.ts` — unified AI client:
  ```typescript
  interface AIProviderClient {
    complete(prompt: string, options?: { stream?: boolean, maxTokens?: number }): Promise<string>
    stream(prompt: string): AsyncIterable<string>
  }

  async function getAIClient(userId: string): Promise<AIProviderClient>
  // Priority: User's active BYOK provider → fallback to Letterstack's Claude Sonnet
  ```
- [ ] **T2.2** 🟢 Implement provider adapters:
  - `OpenAIAdapter`: Uses OpenAI SDK with user's key
  - `AnthropicAdapter`: Uses Anthropic SDK with user's key
  - `GeminiAdapter`: Uses `@google/generative-ai` SDK
  - `AzureOpenAIAdapter`: Uses Azure OpenAI endpoint + key
  - `LetterStackDefaultAdapter`: Uses Letterstack's Claude key (fallback)
- [ ] **T2.3** 🟢 `getAIClient` logic:
  1. Look up `UserAIProvider` where `userId AND isActive = true`
  2. If found: decrypt key, instantiate provider adapter
  3. If not found: use `LetterStackDefaultAdapter` (Letterstack pays for this)
- [ ] **T2.4** 🟢 Add `BYOK_ENABLED` feature flag — for early access control
- [ ] **T2.5** 🔴 Never log decrypted keys. Add `lib/logger.ts` with key-scrubbing middleware if not already present

### Day 3 — Self-Correcting 5-Step Pipeline

- [ ] **T3.1** 🟢 Create `lib/services/curator-agent.ts` — the core agent:
  ```typescript
  interface AgentStep {
    step: 'DRAFT' | 'CRITIQUE' | 'REVISE' | 'CHECK' | 'FINAL'
    status: 'PENDING' | 'RUNNING' | 'DONE' | 'SKIPPED'
    output?: string
    feedback?: string   // Only for CRITIQUE step
  }

  async function* runCuratorAgent(
    input: { topic: string, outline?: string, styleProfileId?: string },
    userId: string
  ): AsyncGenerator<AgentStep>
  ```
  
  **5-Step Pipeline:**
  ```
  Step 1 — DRAFT (user's AI provider / Sonnet):
    Prompt: "Write a newsletter post about {topic}. {style instructions if profile set}
             Rough draft, 400-600 words, don't overthink."
    Output: draft text

  Step 2 — CRITIQUE (always Opus — Letterstack pays, max 500 tokens):
    Prompt: "You are a ruthless newsletter editor. Critique this draft:
             - Is the hook compelling? (Y/N + why)
             - Are there weak/vague sentences? (list them)
             - Does it deliver on the topic promise?
             - What ONE thing would make this 30% better?
             Be specific and direct. Do NOT rewrite."
    Output: structured critique feedback

  Step 3 — REVISE (user's AI provider / Sonnet):
    Prompt: "Revise this newsletter draft based on this editorial feedback.
             ORIGINAL DRAFT: {draft}
             FEEDBACK: {critique}
             Apply all valid feedback. Keep the author's voice.
             Improve the hook and remove weak sentences."
    Output: revised draft

  Step 4 — CHECK (Sonnet — fast quality gate):
    Prompt: "Check this newsletter for: [1] grammar [2] readability [3] flow.
             Output JSON: { score: 1-10, issues: string[], passesCheck: boolean }"
    If passesCheck = false AND score < 7: trigger one more revision round
    If passesCheck = true OR score >= 7: proceed to FINAL

  Step 5 — FINAL:
    Return polished draft + metadata: { wordCount, estimatedReadTime, suggestedTags }
  ```
- [ ] **T3.2** 🟢 Create `POST /api/agent/generate` — streaming endpoint:
  - Server-Sent Events (SSE) stream using Next.js `Response` + `ReadableStream`
  - Each `AgentStep` completion is flushed as an SSE event
  - Frontend displays steps in real-time
- [ ] **T3.3** 🟢 Track agent usage: `UserAIUsage` simple log (provider, steps count, timestamp) — no content stored

### Day 4 — Style Profiles

- [ ] **T4.1** 🔴 Add `StyleProfile` model:
  ```prisma
  model StyleProfile {
    id              String   @id @default(cuid())
    userId          String
    user            User     @relation(fields: [userId], references: [id])
    name            String   // e.g. "Professional", "Casual Friday", "Deep Dive"
    toneKeywords    String[] // e.g. ["analytical", "data-driven", "concise"]
    avoidPhrases    String[] // e.g. ["game-changer", "leverage", "synergy"]
    writingSample   String?  // Pasted example from creator's own writing
    examplePostIds  String[] // IDs of past posts to extract voice from
    isDefault       Boolean  @default(false)
    createdAt       DateTime @default(now())
    @@index([userId])
  }
  ```
- [ ] **T4.2** 🟢 Create `lib/services/style-extractor.ts`:
  - `extractStyleFromPosts(postIds: string[])`:
    - Fetches post content for given IDs
    - Sends to Claude Sonnet: "Analyze these writing samples. Extract: tone keywords (5), phrases the author uses frequently (5), phrases the author avoids."
    - Returns: `{ toneKeywords, favoritePatterns, avoidPhrases }`
- [ ] **T4.3** 🟢 Create `POST /api/style-profiles` — create/update profile
- [ ] **T4.4** 🟢 Create `GET /api/style-profiles` — list user's profiles
- [ ] **T4.5** 🟢 Create `components/style-profile-setup.tsx`:
  - "Create Style Profile" wizard:
    - Step 1: Name this style + pick tone keywords from tag cloud
    - Step 2: "Learn from my past posts" — select up to 5 posts
    - Step 3: "Phrases to avoid" — freeform tags input
    - Step 4: Preview how the agent will interpret this style
  - Shows: "Jasper calls this Brand Voice. We call it your Style Profile."

### Day 5 — Agent UI: Streaming Step-by-Step Panel

- [ ] **T5.1** 🟢 Create `components/curator-agent-panel.tsx` — floating panel in editor:
  - Input section: Topic input + outline textarea + Style Profile selector
  - "Generate with AI" button
  - Step progress: 5 step indicators with spinner → checkmark animation
    ```
    [✓] Draft generating...
    [⟳] Editor reviewing...
    [✓] Revising...
    [✓] Quality check passed (8/10)
    [✓] Final draft ready
    ```
  - Output: Streaming text display as final content arrives
  - "Insert into editor" button — injects content into post editor
  - "Regenerate from [step N]" — re-run from any step without starting over
- [ ] **T5.2** 🟢 Add "AI Agent" button to post editor toolbar (next to existing AI writing assistant)
- [ ] **T5.3** 🟢 Create `/settings/ai` page:
  - Section 1: "Your AI Provider" — BYOK settings (from Day 1)
  - Section 2: "Style Profiles" — manage profiles
  - Section 3: "AI Usage" — simple log of recent generations (no content, just counts)
- [ ] **T5.4** 🟢 Show BYOK upgrade nudge if user is on FREE tier trying to use Agent:
  - "The Content Curator Agent is available on PRO. Or connect your own AI key for free access."
- [ ] **T5.5** 🔴 Rate limits for non-BYOK agent usage:
  - FREE: 3 full agent runs/month (uses Letterstack's Sonnet credits)
  - PRO: 50 runs/month
  - BYOK: Unlimited (they're paying their own provider)
- [ ] **T5.6** 🟢 Run `npm run build` — zero TypeScript errors

---

## Files to Create / Modify

### Create
- `lib/services/ai-provider.ts` — Multi-provider unified client
- `lib/services/curator-agent.ts` — 5-step pipeline  
- `lib/services/style-extractor.ts` — Voice extraction from past posts
- `app/api/settings/ai-providers/route.ts`
- `app/api/settings/ai-providers/test/route.ts`
- `app/api/settings/ai-providers/[provider]/route.ts`
- `app/api/agent/generate/route.ts` — SSE streaming endpoint
- `app/api/style-profiles/route.ts`
- `app/settings/ai/page.tsx`
- `components/byok-settings.tsx`
- `components/style-profile-setup.tsx`
- `components/curator-agent-panel.tsx`

### Modify
- `prisma/schema.prisma` — UserAIProvider + StyleProfile models (+ migration)
- `lib/ai.ts` — Refactor to use `ai-provider.ts` for consistent routing
- Post editor toolbar — Add "AI Agent" panel trigger
- `lib/crypto.ts` (Sprint 22) — Already exists, reuse for `apiKey` encryption

---


## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| UserAIProvider BYOK schema (T1.1) | 🔴 Opus | Architecture — encrypted key storage + provider model |
| Schema migration (T1.2) | 🔴 Opus | Migration includes encryption-dependent BYOK models |
| Key-scrubbing logger (T2.5) | 🔴 Opus | Security — must never log decrypted API keys |
| StyleProfile schema design (T4.1) | 🔴 Opus | Architecture — writing style data model |
| Non-BYOK rate limits (T5.5) | 🔴 Opus | Architecture — tier-based rate limiting for AI usage |
| BYOK settings UI + API (T1.3–T1.6) | 🟢 Sonnet | CRUD endpoints + settings panel |
| AI provider adapters (T2.1–T2.4) | 🟢 Sonnet | Provider abstraction — documented SDK patterns |
| Curator agent pipeline (T3.1–T3.3) | 🟢 Sonnet | Multi-step AI pipeline — follows established patterns |
| Style extractor + profile UI (T4.2–T4.5) | 🟢 Sonnet | AI analysis + UI components |
| Agent panel + settings page (T5.1–T5.4, T5.6) | 🟢 Sonnet | UI floating panel + settings + build check |

---

## Definition of Done

- [ ] Creator can add, test, and remove BYOK provider keys (stored encrypted, never returned in API)
- [ ] Multi-provider client routes to correct adapter (OpenAI / Gemini / Anthropic / Azure / Default)
- [ ] 5-step agent pipeline runs: Draft → Critique (Opus) → Revise → Check → Final
- [ ] Agent streams step-by-step progress to UI via SSE — steps visible in real time
- [ ] Style profile creation wizard works (manual + AI-extracted from past posts)
- [ ] Style profile instructions inject into Draft + Revise steps
- [ ] Rate limits enforced (3 free / 50 PRO / unlimited BYOK)
- [ ] No API keys logged or returned in any response
- [ ] `npm run build` — zero TypeScript errors
