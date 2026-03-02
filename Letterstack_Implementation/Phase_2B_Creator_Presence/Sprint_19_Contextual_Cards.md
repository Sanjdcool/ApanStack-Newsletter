# Sprint 19: Contextual Cards — Creator Presence Engine

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 2B — Creator Presence | **Execute After**: Sprint 08 (Reader Experience), before Beta Sprint 01
> **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Give every creator a dynamic "presence layer" alongside their posts — mentorship booking, project showcase, open-to-work signal, and products — turning passive readers into active opportunities.
> **Model Split**: ~30% Opus / ~70% Sonnet

---

## Industry Benchmark

| Platform | What They Do | Gap Letterstack Fills |
|----------|-------------|----------------------|
| **Substack** | Static "About" text at bottom of post | No dynamic cards, no booking, no projects |
| **Medium** | Author bio card + "More from X" | No CTA customization per creator |
| **LinkedIn** | "Featured" section on profile | Not available *next to content* while reading |
| **Topmate** | Booking page (separate app) | Not embedded in newsletter posts |
| **Ghost** | Membership/support cards | Only one card type (membership) |
| **Beehiiv** | Sponsor cards (ad-focused) | Cards for readers, not creator monetization |

**Letterstack's Advantage**: Dynamic cards that creators control per-card — change what's shown based on their current offers, not a static bio. Full suite of card types from one platform.

---

## Pre-Sprint Audit (READ FIRST)

| Area | File | Finding |
|------|------|---------|
| User/profile model | `prisma/schema.prisma` | User model exists — bio, avatarUrl present |
| Post view page | `app/posts/` | Exists — needs sidebar slot |
| Monetize models | `prisma/schema.prisma` | Product model exists (Sprint 11 builds on it) |
| Contextual cards | any file | ❌ NOT BUILT — no card model |
| Topmate/booking | any file | ❌ NOT BUILT |

> **⚡ Pre-Build Status** (updated 2026-02-24):
> - [x] `ContextualCard` model + `CardType` enum added to `prisma/schema.prisma`
> - [x] `showContextualCards` field added to `User` model
> - [x] `app/api/cards/route.ts` created (GET list + POST create with tier validation + URL sanitization)
> - [ ] Migration NOT yet run — `npx prisma migrate dev` still pending

### Task Classification
```
✅ SKIP:  User model, Post view page structure
🆕 BUILD: ContextualCard model, card CRUD API, sidebar component, booking deeplinks
```

---

## Sprint Checklist

### Day 1 — Schema + Data Model

- [ ] **T1.1** 🔴 Design `ContextualCard` Prisma model:
  ```prisma
  model ContextualCard {
    id          String       @id @default(cuid())
    userId      String
    user        User         @relation(fields: [userId], references: [id], onDelete: Cascade)
    type        CardType
    title       String
    description String?
    ctaLabel    String       // e.g. "Book Session", "View Project", "Hire Me"
    ctaUrl      String       // External link or internal route
    price       String?      // e.g. "₹2,000/hr" — display string, not enforced
    isActive    Boolean      @default(true)
    sortOrder   Int          @default(0)
    clickCount  Int          @default(0)
    createdAt   DateTime     @default(now())
    updatedAt   DateTime     @updatedAt
  }

  enum CardType {
    MENTORSHIP      // "Book a 1:1 session"
    PROJECT         // "Open source project / side project"
    OPEN_TO_WORK    // "Available for senior roles"
    PRODUCT         // Link to a paid product
    COMMUNITY       // Discord/Slack/WhatsApp group invite
    CUSTOM          // Free-form CTA
  }
  ```
- [ ] **T1.2** 🔴 Add `cards ContextualCard[]` relation to `User` model
- [ ] **T1.3** 🔴 Add `showContextualCards Boolean @default(true)` to `User`
- [ ] **T1.4** 🔴 Run `npx prisma migrate dev --name sprint19-contextual-cards`

### Day 2 — Card Management API

- [ ] **T2.1** 🟢 Create `GET /api/cards` — returns current user's cards (auth required)
- [ ] **T2.2** 🟢 Create `POST /api/cards` — create new card (max 4 active cards per user)
  - Validate: title max 60 chars, description max 120 chars, ctaLabel max 25 chars
  - Validate: ctaUrl must be valid URL
  - Enforce: FREE tier max 2 active cards, PRO/BUSINESS max 4 (Sprint 09 tier logic)
- [ ] **T2.3** 🟢 Create `PATCH /api/cards/[id]` — update card (owner-only via `lib/authz.ts`)
- [ ] **T2.4** 🟢 Create `DELETE /api/cards/[id]` — delete card (owner-only)
- [ ] **T2.5** 🟢 Create `POST /api/cards/reorder` — save sortOrder array
- [ ] **T2.6** 🟢 Create `POST /api/cards/[id]/click` — increment clickCount (unauthenticated, rate-limited 1/IP/hour per card)
- [ ] **T2.7** 🟢 Create `GET /api/users/[username]/cards` — public endpoint for reader-facing card display

### Day 3 — Post View Sidebar Component

- [ ] **T3.1** 🟢 Create `components/contextual-card.tsx` — single card UI:
  - MENTORSHIP card: person icon + session price + "Book Session" button
  - PROJECT card: rocket icon + contributor count + "View Project" button
  - OPEN_TO_WORK card: briefcase icon + role interest + "Hire Me" button
  - PRODUCT card: shopping bag icon + price + "Get It" button
  - COMMUNITY card: users icon + member count + "Join" button
  - CUSTOM card: star icon + custom CTA button
- [ ] **T3.2** 🟢 Create `components/contextual-cards-sidebar.tsx`:
  - Fetches cards from `GET /api/users/[username]/cards`
  - Shows max 4 cards, sorted by `sortOrder`
  - "Follow" button above cards if reader not subscribed
  - Sticky sidebar on desktop, collapsed accordion on mobile
- [ ] **T3.3** 🟢 Wire sidebar into post view page (`app/posts/[slug]/page.tsx`):
  - Two-column layout: post content (left, 65%) + sidebar (right, 35%)
  - On mobile: sidebar collapses below post content
- [ ] **T3.4** 🟢 Show "No cards yet" empty state if creator has 0 active cards

### Day 4 — Card Management UI (Creator Dashboard)

- [ ] **T4.1** 🟢 Create `components/card-manager.tsx` — drag-to-reorder card list
- [ ] **T4.2** 🟢 Create `components/card-editor.tsx` — modal to create/edit a card:
  - Card type selector (icons + labels for each type)
  - Title, description, CTA label, CTA URL, price inputs
  - Live preview of how the card will look
  - "Active" toggle
- [ ] **T4.3** 🟢 Add "Contextual Cards" section to creator settings/profile page
- [ ] **T4.4** 🟢 Add card click analytics: "Your cards drove X clicks this month" on creator dashboard
- [ ] **T4.5** 🟢 When card type = MENTORSHIP: show Topmate/Calendly URL helper
  - "Your Topmate link: topmate.io/yourname — paste it as the CTA URL"
  - No direct API integration needed — just deep links

### Day 5 — Upgrade Nudge + Polish

- [ ] **T5.1** 🟢 If FREE user tries to add 3rd card: show upgrade modal ("PRO unlocks 4 cards")
- [ ] **T5.2** 🟢 Add card type badge on creator public profile page
- [ ] **T5.3** 🟢 Show "Powered by cards" zero-state on profile if no cards active
- [ ] **T5.4** 🔴 Security: validate all ctaUrl values (no `javascript:`, no `data:` URIs, no localhost in production)
- [ ] **T5.5** 🟢 Run `npm run build` — zero TypeScript errors

---

## Files to Create / Modify

### Create
- `app/api/cards/route.ts`
- `app/api/cards/[id]/route.ts`
- `app/api/cards/[id]/click/route.ts`
- `app/api/cards/reorder/route.ts`
- `app/api/users/[username]/cards/route.ts`
- `components/contextual-card.tsx`
- `components/contextual-cards-sidebar.tsx`
- `components/card-manager.tsx`
- `components/card-editor.tsx`

### Modify
- `prisma/schema.prisma` — ContextualCard model + CardType enum + User relation
- `app/posts/[slug]/page.tsx` — Add sidebar slot
- Creator settings page — Add Card Management section
- `lib/authz.ts` — Add `canEditCard(userId, cardId)` helper

---


## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| ContextualCard schema design (T1.1–T1.3) | 🔴 Opus | Architecture — data model with enum, constraints, relations |
| Schema migration (T1.4) | 🔴 Opus | Migration includes new model + enum + relation |
| ctaUrl validation / security (T5.4) | 🔴 Opus | Security — prevent `javascript:`, `data:` URI injection |
| CRUD API routes (T2.1–T2.7) | 🟢 Sonnet | Standard REST endpoints with auth checks |
| Reader-facing card UI (T3.1–T3.4) | 🟢 Sonnet | UI components — cards + sidebar layout |
| Creator card manager UI (T4.1–T4.5) | 🟢 Sonnet | Drag-reorder + modal editor + analytics |
| Tier gating + polish (T5.1–T5.3, T5.5) | 🟢 Sonnet | Upgrade modal + empty states + build check |

---

## Definition of Done

- [ ] Creator can create, edit, reorder, and delete contextual cards from dashboard
- [ ] Cards appear in post view sidebar for all readers
- [ ] Each card type renders correctly with correct icon + CTA
- [ ] Click tracking works (rate-limited)
- [ ] FREE tier limited to 2 cards, PRO to 4
- [ ] ctaUrl validation blocks JS injection
- [ ] Mobile layout collapses correctly
- [ ] `npm run build` — zero TypeScript errors
