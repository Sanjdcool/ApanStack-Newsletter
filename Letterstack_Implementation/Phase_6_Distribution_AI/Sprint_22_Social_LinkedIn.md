# Sprint 22: Social Cross-Posting — LinkedIn First

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 6 — Distribution AI | **Execute After**: Beta Sprint 02 (Monetization Launch)
> **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Let creators publish their newsletter content to LinkedIn (Post + Article) with AI auto-reformatting. LinkedIn-first because it's the highest-ROI channel for newsletter creators and has a free API tier. X/Twitter is excluded (costs $100/month API minimum — available as future PRO gate).
> **Model Split**: ~5% Opus / ~95% Sonnet

---

## Industry Benchmark

| Product | Cross-Posting | AI Reformatting | Schedule | Analytics |
|---------|--------------|-----------------|----------|-----------|
| **Buffer** | ✅ Multi-channel | ❌ Manual only | ✅ Full calendar | ✅ Per-post |
| **Hootsuite** | ✅ Multi-channel | ❌ No AI | ✅ Full calendar | ✅ Advanced |
| **Later** | ✅ Visual calendar | ❌ No AI | ✅ Visual drag | ✅ Engagement |
| **Beehiiv** | Partial | ❌ No AI | ❌ None | ❌ |
| **Substack** | ✅ Substack Notes only | ❌ | ❌ | ❌ |
| **Ghost** | ❌ None | ❌ | ❌ | ❌ |
| **ConvertKit** | ❌ None | ❌ | ❌ | ❌ |

**Our position**: AI-powered reformatter that takes a 2,000-word newsletter → optimized LinkedIn post (3,000 char limit) with hooks, bullet points, and hashtags. Ghost/Substack/ConvertKit have nothing. Buffer/Later cost $15-18/mo separately — we bundle this free for PRO.

**Why LinkedIn first vs X/Twitter**:
- LinkedIn API: Free for personal OAuth + publishing (v2 API)
- X/Twitter API: Basic tier costs $100/month minimum as of 2024
- LinkedIn newsletter readers convert to buyers 3× better than Twitter followers (B2B context)

---

## Pre-Sprint Audit (READ FIRST)

| Area | File | Finding |
|------|------|---------|
| AI client | `lib/ai.ts` | ✅ Claude Sonnet available |
| BullMQ queue | `lib/queue.ts` | ✅ Queue infra available |
| OAuth implementation | `auth/` | Check NextAuth config — OAuth boilerplate exists |
| Secret encryption | any | ❌ AES-256 token encryption NOT yet built (build in Sprint 23, use here) |
| SocialConnection model | any | ❌ NOT BUILT |
| SocialPost model | any | ❌ NOT BUILT |

> **⚡ Pre-Build Status** (updated 2026-02-24):
> - [x] `SocialConnection` + `SocialPost` models added to `prisma/schema.prisma`
> - [x] `SocialPlatform` + `SocialPostStatus` enums added
> - [x] `socialConnections` + `socialPosts` relations added to `User` model
> - [x] `socialPosts` relation added to `Post` model
> - [ ] Migration NOT yet run — `npx prisma migrate dev` still pending

### Task Classification
```
✅ SKIP:  BullMQ queue setup, Claude AI client, NextAuth OAuth base
❗ NOTE:  Encrypt LinkedIn tokens (AES-256) — see lib/crypto.ts in Sprint 23 Day 1 — wire here too
🆕 BUILD: SocialConnection, SocialPost, OAuth PKCE flow, AI reformatter, publish queue
```

---

## Sprint Checklist

### Day 1 — Schema + Token Encryption Foundation

- [ ] **T1.1** 🔴 Add `SocialConnection` model to `prisma/schema.prisma`:
  ```prisma
  model SocialConnection {
    id             String    @id @default(cuid())
    userId         String
    user           User      @relation(fields: [userId], references: [id], onDelete: Cascade)
    platform       SocialPlatform
    accessToken    String    // AES-256 encrypted
    refreshToken   String?   // AES-256 encrypted
    tokenExpiry    DateTime?
    profileId      String    // LinkedIn URN: urn:li:person:xxxx
    profileName    String
    profilePicture String?
    isActive       Boolean   @default(true)
    connectedAt    DateTime  @default(now())
    lastUsedAt     DateTime?
    @@unique([userId, platform])
  }
  ```
- [ ] **T1.2** 🔴 Add `SocialPost` model:
  ```prisma
  model SocialPost {
    id             String    @id @default(cuid())
    postId         String
    post           Post      @relation(fields: [postId], references: [id], onDelete: Cascade)
    platform       SocialPlatform
    reformattedContent String  // What was actually posted
    status         SocialPostStatus @default(PENDING)
    scheduledFor   DateTime?
    postedAt       DateTime?
    externalId     String?   // LinkedIn post URN
    errorMessage   String?
    metrics        Json?     // { likes, comments, shares, impressions }
    metricsUpdatedAt DateTime?
    createdAt      DateTime  @default(now())
  }

  enum SocialPlatform { LINKEDIN }
  enum SocialPostStatus { PENDING SCHEDULED PUBLISHING PUBLISHED FAILED CANCELLED }
  ```
- [ ] **T1.3** 🔴 Run `npx prisma migrate dev --name sprint22-social-connections`
- [ ] **T1.4** 🔴 Create `lib/crypto.ts` — AES-256-GCM encryption for tokens:
  ```typescript
  // Uses process.env.ENCRYPTION_KEY (32-byte hex, set in .env)
  export function encrypt(plaintext: string): string  // Returns base64 ciphertext:iv:authTag
  export function decrypt(ciphertext: string): string // Reverses encrypt()
  ```
  - Never store raw OAuth tokens — always encrypt before DB write, decrypt before use
  - Add `ENCRYPTION_KEY` to `.env.example`

### Day 2 — LinkedIn OAuth 2.0 PKCE Flow

- [ ] **T2.1** 🟢 Register LinkedIn App credentials in LinkedIn Developer Portal:
  - Required OAuth 2.0 scopes: `openid`, `profile`, `email`, `w_member_social`
  - Set redirect URI: `{APP_URL}/api/social/linkedin/callback`
  - Add `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` to `.env.example`
- [ ] **T2.2** 🟢 Create `GET /api/social/linkedin/connect`:
  - Generates PKCE code_verifier + code_challenge
  - Stores code_verifier in server-side session (Redis, TTL: 10 minutes)
  - Redirects to LinkedIn OAuth 2.0 authorization URL
- [ ] **T2.3** 🟢 Create `GET /api/social/linkedin/callback`:
  - Exchanges authorization code for access_token + refresh_token
  - Calls LinkedIn `/v2/me` and `/v2/emailAddress` to get profile info
  - Extracts `id` (LinkedIn URN), `localizedFirstName + localizedLastName`, profile picture
  - Encrypts both tokens with `lib/crypto.ts`
  - Upserts `SocialConnection` record
  - Redirects to creator settings with `?connected=linkedin`
- [ ] **T2.4** 🟢 Create `POST /api/social/linkedin/disconnect`:
  - Deletes `SocialConnection` for current user
  - Does NOT revoke LinkedIn token (LinkedIn doesn't support programmatic revoke)
- [ ] **T2.5** 🟢 Create `GET /api/social/connections` — returns current user's connected platforms + connection status
- [ ] **T2.6** 🟢 LinkedIn token refresh: `lib/services/linkedin-auth.ts`:
  - `refreshLinkedInToken(userId)` — uses `refreshToken` to get new `accessToken`
  - Updates `SocialConnection.accessToken`, `tokenExpiry`
  - Auto-called when `tokenExpiry` is within 5 minutes

### Day 3 — AI Reformatter

- [ ] **T3.1** 🟢 Create `lib/services/social-formatter.ts`:
  ```typescript
  async function formatForLinkedIn(post: Post, format: 'post' | 'article'): Promise<{
    content: string,      // Formatted content
    hashtags: string[],   // Extracted/generated hashtags
    characterCount: number
  }>
  ```
  **LinkedIn Post format (3,000 char limit)**:
  ```
  AI prompt: "Reformat this newsletter as a LinkedIn post. Rules:
  - Start with a strong hook sentence (question or bold claim)
  - 3 core insights as bullet points (• symbol, not dashes)
  - Close with a thought-provoking question to drive comments
  - Add 3-5 relevant hashtags at end (from topicTags if available)
  - Total: 150-250 words, under 3000 characters
  - Tone: professional but conversational, not salesy"
  ```
  **LinkedIn Article format (100K char limit)**:
  ```
  AI prompt: "Adapt this newsletter as a LinkedIn article. Preserve structure.
  Add LinkedIn-native formatting: headers with ##, bullet lists.
  Add 'Originally published in [Newsletter Name]' at bottom."
  ```
- [ ] **T3.2** 🟢 Create `POST /api/posts/[id]/social/preview`:
  - Accepts `{ platform: 'LINKEDIN', format: 'post' | 'article' }`
  - Returns reformatted content preview without posting
  - No auth required for creator to preview their own post content
- [ ] **T3.3** 🟢 Create `components/social-preview.tsx`:
  - Two-tab preview: "LinkedIn Post" / "LinkedIn Article"
  - Character count + color indicator (green < 2500, yellow 2500-2800, red > 2800)
  - Editable textarea so creator can tweak AI output before posting
  - "Copy to clipboard" button

### Day 4 — Publish Engine + BullMQ Queue

- [ ] **T4.1** 🟢 Create `POST /api/posts/[id]/social/publish`:
  - Accepts `{ platform: 'LINKEDIN', format: 'post'|'article', content: string, scheduledFor?: string }`
  - Validates user has active `SocialConnection` for platform
  - Saves `SocialPost` record with `PENDING` status
  - Enqueues BullMQ job: `social-publish` with `{ socialPostId }`
  - Returns job ID for polling
- [ ] **T4.2** 🟢 Create BullMQ worker `lib/workers/social-publish-worker.ts`:
  - Loads `SocialPost` + `SocialConnection` (decrypts tokens)
  - Calls LinkedIn UGC Posts API (`POST https://api.linkedin.com/v2/ugcPosts`):
    ```json
    {
      "author": "urn:li:person:{profileId}",
      "lifecycleState": "PUBLISHED",
      "specificContent": {
        "com.linkedin.ugc.ShareContent": {
          "shareCommentary": { "text": "{content}" },
          "shareMediaCategory": "NONE"
        }
      },
      "visibility": { "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC" }
    }
    ```
  - On success: updates `SocialPost.status = PUBLISHED`, saves `externalId`
  - On failure: increments retry counter, marks `FAILED` after 3 retries
  - On token expired: triggers `refreshLinkedInToken()` before retry
- [ ] **T4.3** 🟢 Create `POST /api/posts/[id]/social/schedule`:
  - Sets `scheduledFor` timestamp on `SocialPost`
  - BullMQ delayed job executes at scheduled time
  - Creator can cancel: `DELETE /api/social/posts/[socialPostId]`

### Day 5 — Social Posts Dashboard + Polish

- [ ] **T5.1** 🟢 Create `components/social-posts-dashboard.tsx`:
  - Shows connected platform status (LinkedIn connected/disconnected + profile picture)
  - "Connect LinkedIn" button if not connected
  - Table: Date | Post Title | Platform | Status | Engagement
  - Status badges: Pending / Scheduled / Published / Failed (with error message tooltip)
- [ ] **T5.2** 🟢 Add "Share on LinkedIn" button to post editor toolbar:
  - Opens `SocialPreview` modal
  - "Post Now" / "Schedule" CTA
- [ ] **T5.3** 🟢 Add LinkedIn engagement metrics poll (once per day):
  - `GET https://api.linkedin.com/v2/socialActions/{externalId}` — fetch likes, comments
  - Store in `SocialPost.metrics` JSON
  - Show in dashboard
- [ ] **T5.4** 🔴 Security checklist:
  - [ ] All OAuth state params validated (CSRF prevention)
  - [ ] PKCE code_verifier never logged
  - [ ] Encrypted tokens never returned in API responses
  - [ ] `SocialConnection` read/write scoped to owner only (server-side auth check)
- [ ] **T5.5** 🟢 Run `npm run build` — zero TypeScript errors

---

## Files to Create / Modify

### Create
- `lib/crypto.ts` — AES-256-GCM encrypt/decrypt
- `lib/services/linkedin-auth.ts` — Token refresh
- `lib/services/social-formatter.ts` — AI reformatter
- `lib/workers/social-publish-worker.ts` — BullMQ publish worker
- `app/api/social/linkedin/connect/route.ts`
- `app/api/social/linkedin/callback/route.ts`
- `app/api/social/linkedin/disconnect/route.ts`
- `app/api/social/connections/route.ts`
- `app/api/posts/[id]/social/preview/route.ts`
- `app/api/posts/[id]/social/publish/route.ts`
- `app/api/posts/[id]/social/schedule/route.ts`
- `app/api/social/posts/[socialPostId]/route.ts`
- `components/social-preview.tsx`
- `components/social-posts-dashboard.tsx`

### Modify
- `prisma/schema.prisma` — SocialConnection, SocialPost, enums
- `lib/queue.ts` — Add `social-publish` job type
- Post editor toolbar — "Share on LinkedIn" button
- Creator settings page — Connected Accounts section
- `.env.example` — `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET`, `ENCRYPTION_KEY`

---


## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| SocialConnection schema + encryption (T1.1) | 🔴 Opus | Architecture — encrypted token storage design |
| SocialPost schema design (T1.2) | 🔴 Opus | Architecture — cross-platform post tracking model |
| Schema migration (T1.3) | 🔴 Opus | Migration includes encryption-dependent models |
| AES-256-GCM crypto module (T1.4) | 🔴 Opus | Security — token encryption must be correct |
| Security checklist (T5.4) | 🔴 Opus | Security — CSRF, PKCE, token scoping audit |
| OAuth flow + token refresh (T2.1–T2.6) | 🟢 Sonnet | LinkedIn API — documented OAuth patterns |
| AI social formatter (T3.1–T3.3) | 🟢 Sonnet | AI prompt + preview UI |
| Publishing + scheduling (T4.1–T4.3) | 🟢 Sonnet | BullMQ job + API routes |
| Dashboard + engagement metrics (T5.1–T5.3, T5.5) | 🟢 Sonnet | UI + polling + build check |

---

## Definition of Done

- [ ] Creator can connect LinkedIn via OAuth 2.0 (PKCE, no token leakage)
- [ ] AI reformatter produces LinkedIn post (150-250 words, hooks, hashtags)
- [ ] Creator can preview, edit, then publish directly or schedule
- [ ] BullMQ worker posts to LinkedIn API — status updates in dashboard
- [ ] Failed posts show error message + retry option
- [ ] LinkedIn metrics (likes, comments) fetched daily and displayed
- [ ] All tokens AES-256 encrypted at rest — raw tokens never in logs or API responses
- [ ] `npm run build` — zero TypeScript errors
