# Letterstack (Apnastack) — Frontend Architecture Catalog

> **Generated**: 2026-02-24  
> **Framework**: Next.js 15 (App Router)  
> **Totals**: 60 pages · 3 layouts · 36 root components · 8 UI primitives · 12 lib utilities

---

## 1. Layout Hierarchy

```
app/layout.tsx  (Root)
├── AuthProvider  (next-auth SessionProvider)
│   └── ThemeProvider  (light/dark context)
│       └── ErrorBoundary
│           ├── app/posts/layout.tsx        — metadata-only wrapper for /posts/*
│           ├── app/mentorship/layout.tsx   — metadata-only wrapper for /mentorship/*
│           └── (all other routes)
```

| File | Type | Wraps | Providers / Notes |
|------|------|-------|-------------------|
| `app/layout.tsx` | Server | Entire app | `AuthProvider`, `ThemeProvider`, `ErrorBoundary`, Inter font, global CSS |
| `app/mentorship/layout.tsx` | Server | `/mentorship/*` | Metadata only (title/desc); passes children through |
| `app/posts/layout.tsx` | Server | `/posts/*` | Metadata only (title/desc/OG); passes children through |

---

## 2. Page Route Tree

**Legend**: 🟢 Server Component · 🔵 Client Component (`"use client"`)

### `/` — Public & Top-Level

| Route | File | Type | Purpose |
|-------|------|------|---------|
| `/` | `app/page.tsx` | 🟢 Server | Landing page — fetches first publication, renders `HomePageClient` |
| `/home` | `app/home/page.tsx` | 🟢 Server | Reader home feed — shows subscribed publications' posts |
| `/explore` | `app/explore/page.tsx` | 🟢 Server | Discover publications/posts — renders `ExplorePageClient` |
| `/library` | `app/library/page.tsx` | 🟢 Server | Reader's saved/bookmarked content |
| `/profile` | `app/profile/page.tsx` | 🟢 Server | Current user profile (reader view) — renders `ProfilePageClient` |
| `/stats` | `app/stats/page.tsx` | 🟢 Server | Publication analytics — renders `StatsClient` |
| `/chat` | `app/chat/page.tsx` | 🟢 Server | Real-time chat — renders `ChatPageClient` in Suspense |
| `/user-posts` | `app/user-posts/page.tsx` | 🟢 Server | User's own posts listing — renders `UserPostsClient` |
| `/onboarding` | `app/onboarding/page.tsx` | 🔵 Client | Multi-step new-user onboarding wizard |
| `/verify-email` | `app/verify-email/page.tsx` | 🔵 Client | Email verification via token in search params |

### `/auth/*` — Authentication

| Route | File | Type | Purpose |
|-------|------|------|---------|
| `/auth/signin` | `app/auth/signin/page.tsx` | 🔵 Client | Email/password sign-in form |
| `/auth/signup` | `app/auth/signup/page.tsx` | 🔵 Client | Registration form (name, email, password) |

### `/u/*` — Public Profiles

| Route | File | Type | Purpose |
|-------|------|------|---------|
| `/u/[handle]` | `app/u/[handle]/page.tsx` | 🟢 Server | Public user/publication profile with `generateMetadata` |

### `/posts/*` — Posts (Public Reader)

| Route | File | Type | Purpose |
|-------|------|------|---------|
| `/posts` | `app/posts/page.tsx` | 🔵 Client | Paginated post listing across all publications |
| `/posts/[slug]` | `app/posts/[slug]/page.tsx` | 🟢 Server | Individual post view with SEO metadata, engagement bar |

### `/jobs/*` — Job Board (Public)

| Route | File | Type | Purpose |
|-------|------|------|---------|
| `/jobs` | `app/jobs/page.tsx` | 🟢 Server | Job board listing — renders `JobsBoardClient` |
| `/jobs/[slug]` | `app/jobs/[slug]/page.tsx` | 🟢 Server | Single job detail — renders `JobDetailClient` |

### `/challenges/*` — Writing Challenges

| Route | File | Type | Purpose |
|-------|------|------|---------|
| `/challenges` | `app/challenges/page.tsx` | 🔵 Client | Browse/search writing challenges |
| `/challenges/new` | `app/challenges/new/page.tsx` | 🔵 Client | Create a new challenge |
| `/challenges/[id]` | `app/challenges/[id]/page.tsx` | 🔵 Client | View challenge detail |
| `/challenges/[id]/manage` | `app/challenges/[id]/manage/page.tsx` | 🔵 Client | Manage submissions/judging for a challenge |
| `/challenges/requests/new` | `app/challenges/requests/new/page.tsx` | 🔵 Client | Submit a new challenge request |
| `/challenges/requests/[id]` | `app/challenges/requests/[id]/page.tsx` | 🔵 Client | View challenge request detail |

### `/mentorship/*` — Mentorship Platform

| Route | File | Type | Purpose |
|-------|------|------|---------|
| `/mentorship` | `app/mentorship/page.tsx` | 🔵 Client | Mentorship hub — browse mentors, search |
| `/mentorship/become-mentor` | `app/mentorship/become-mentor/page.tsx` | 🔵 Client | Multi-step mentor application |
| `/mentorship/how-it-works` | `app/mentorship/how-it-works/page.tsx` | 🔵 Client | Static explainer page |
| `/mentorship/marketing` | `app/mentorship/marketing/page.tsx` | 🔵 Client | Marketing tools — share links, QR codes |
| `/mentorship/dashboard` | `app/mentorship/dashboard/page.tsx` | 🔵 Client | Mentor dashboard — sessions, stats |
| `/mentorship/profile` | `app/mentorship/profile/page.tsx` | 🔵 Client | Mentor profile editor |
| `/mentorship/plans` | `app/mentorship/plans/page.tsx` | 🔵 Client | Manage mentorship plans/pricing |
| `/mentorship/payouts` | `app/mentorship/payouts/page.tsx` | 🔵 Client | Payout settings (bank, UPI) |
| `/mentorship/mentors` | `app/mentorship/mentors/page.tsx` | 🔵 Client | Browse all mentors with filters |
| `/mentorship/mentors/[id]` | `app/mentorship/mentors/[id]/page.tsx` | 🔵 Client | View mentor profile |
| `/mentorship/mentors/[id]/edit` | `app/mentorship/mentors/[id]/edit/page.tsx` | 🔵 Client | Edit mentor profile |
| `/mentorship/book/[id]` | `app/mentorship/book/[id]/page.tsx` | 🔵 Client | Book a session with a mentor |
| `/mentorship/sessions/[id]` | `app/mentorship/sessions/[id]/page.tsx` | 🔵 Client | View/manage mentorship session |
| `/mentorship/programs` | `app/mentorship/programs/page.tsx` | 🔵 Client | Browse mentorship programs |
| `/mentorship/programs/create` | `app/mentorship/programs/create/page.tsx` | 🔵 Client | Create a new program |
| `/mentorship/programs/[id]` | `app/mentorship/programs/[id]/page.tsx` | 🔵 Client | View program detail |

### `/dashboard/*` — Creator Dashboard (Authenticated)

| Route | File | Type | Purpose |
|-------|------|------|---------|
| `/dashboard` | `app/dashboard/page.tsx` | 🟢 Server | Dashboard home — stats overview, renders `DashboardHome` |
| `/dashboard/branding` | `app/dashboard/branding/page.tsx` | 🟢 Server | Publication branding settings — renders `BrandingClient` |
| `/dashboard/settings` | `app/dashboard/settings/page.tsx` | 🟢 Server | Account settings — renders `SettingsClient` |
| `/dashboard/chat` | `app/dashboard/chat/page.tsx` | 🟢 Server | Dashboard chat — renders local `ChatClient` |
| `/dashboard/export` | `app/dashboard/export/page.tsx` | 🔵 Client | Data export manager (placeholder) |
| **Posts** | | | |
| `/dashboard/posts` | `app/dashboard/posts/page.tsx` | 🟢 Server | Post management list — renders `PostsClient` |
| `/dashboard/posts/new` | `app/dashboard/posts/new/page.tsx` | 🔵 Client | Rich text post editor (TipTap, dynamic import) |
| `/dashboard/posts/edit/[id]` | `app/dashboard/posts/edit/[id]/page.tsx` | 🔵 Client | Edit existing post (TipTap, dynamic import) |
| `/dashboard/posts/import` | `app/dashboard/posts/import/page.tsx` | 🟢 Server | Import posts — renders `PostImportClient` |
| **Campaigns** | | | |
| `/dashboard/campaigns` | `app/dashboard/campaigns/page.tsx` | 🟢 Server | Email campaign list with status/metrics |
| `/dashboard/campaigns/new` | `app/dashboard/campaigns/new/page.tsx` | 🔵 Client | Compose new email campaign (rich text editor) |
| **Subscribers** | | | |
| `/dashboard/subscribers` | `app/dashboard/subscribers/page.tsx` | 🟢 Server | Subscriber list with stats |
| `/dashboard/subscribers/add` | `app/dashboard/subscribers/add/page.tsx` | 🔵 Client | Manually add a subscriber |
| `/dashboard/subscribers/import` | `app/dashboard/subscribers/import/page.tsx` | 🟢 Server | CSV import for subscribers |
| **Profile** | | | |
| `/dashboard/profile` | `app/dashboard/profile/page.tsx` | 🟢 Server | Edit creator profile — renders `ProfileClient` |
| `/dashboard/profile/connections` | `app/dashboard/profile/connections/page.tsx` | 🟢 Server | View followers/following — renders `ConnectionsClient` |
| **Monetization** | | | |
| `/dashboard/monetize/products` | `app/dashboard/monetize/products/page.tsx` | 🔵 Client | Manage digital products |
| `/dashboard/monetize/orders` | `app/dashboard/monetize/orders/page.tsx` | 🔵 Client | View order history |
| `/dashboard/monetize/discounts` | `app/dashboard/monetize/discounts/page.tsx` | 🔵 Client | Manage discount codes |
| `/dashboard/monetize/subscriptions` | `app/dashboard/monetize/subscriptions/page.tsx` | 🔵 Client | Paid subscription management |
| **Jobs** | | | |
| `/dashboard/jobs` | `app/dashboard/jobs/page.tsx` | 🟢 Server | Manage job listings — renders `JobsClient` |
| `/dashboard/jobs/new` | `app/dashboard/jobs/new/page.tsx` | 🟢 Server | Create job listing — renders `NewJobClient` |

---

## 3. Component Inventory

### Root Components (`components/`)

| # | Component | Client/Server | Purpose |
|---|-----------|---------------|---------|
| 1 | `activity-panel.tsx` | 🔵 Client | Notification activity feed panel (bell, likes, follows) |
| 2 | `ai-writing-assistant.tsx` | 🔵 Client | AI-powered writing suggestions/assistant overlay |
| 3 | `auth-provider.tsx` | 🔵 Client | Wraps app in `next-auth` `SessionProvider` |
| 4 | `branding-client.tsx` | 🔵 Client | Publication branding editor (logo, colors, name) |
| 5 | `chat-page-client.tsx` | 🔵 Client | Reader-facing real-time chat interface |
| 6 | `chat-space.tsx` | 🔵 Client | Chat room / messaging UI component |
| 7 | `collapsed-sidebar.tsx` | 🔵 Client | Minimized icon-only sidebar navigation |
| 8 | `connections-client.tsx` | 🔵 Client | Subscribers/followers/following tabs |
| 9 | `dashboard-header.tsx` | 🔵 Client | Top navigation bar for dashboard (search, theme toggle, chat) |
| 10 | `dashboard-home.tsx` | 🔵 Client | Dashboard overview cards (stats, quick actions) |
| 11 | `dashboard-layout.tsx` | 🟢 Server | Reusable dashboard shell with sidebar navigation |
| 12 | `dashboard-sidebar.tsx` | 🔵 Client | Full dashboard sidebar with section links |
| 13 | `engagement-bar.tsx` | 🔵 Client | Post engagement UI (likes, comments, share) |
| 14 | `error-boundary.tsx` | 🔵 Client | React error boundary with fallback UI |
| 15 | `explore-page-client.tsx` | 🔵 Client | Explore/discover feed with search and filters |
| 16 | `home-page-client.tsx` | 🔵 Client | Landing page hero, CTA, and feature showcase |
| 17 | `library-client.tsx` | 🔵 Client | Reader's saved/bookmarked articles list |
| 18 | `monetize-sidebar.tsx` | 🔵 Client | Sidebar navigation for monetization section |
| 19 | `notification-bell.tsx` | 🔵 Client | Notification bell icon with dropdown |
| 20 | `post-import-client.tsx` | 🔵 Client | CSV/file-based post import wizard |
| 21 | `posts-client.tsx` | 🔵 Client | Post management table (draft/published/scheduled) |
| 22 | `profile-client.tsx` | 🔵 Client | Creator profile editor (bio, image, social links) |
| 23 | `profile-page-client.tsx` | 🔵 Client | Reader-facing profile page display |
| 24 | `public-profile-client.tsx` | 🔵 Client | Public profile view (for `/u/[handle]`) |
| 25 | `reader-home-client.tsx` | 🔵 Client | Reader home feed with subscribed publication posts |
| 26 | `reader-sidebar.tsx` | 🔵 Client | Reader navigation sidebar (home, explore, library) |
| 27 | `search-modal.tsx` | 🔵 Client | Global search modal with results |
| 28 | `settings-client.tsx` | 🔵 Client | Account settings form (job seeker/hiring toggles) |
| 29 | `stats-client.tsx` | 🔵 Client | Publication analytics dashboard |
| 30 | `subscribe-button.tsx` | 🔵 Client | Inline subscribe CTA button |
| 31 | `subscribe-form.tsx` | 🔵 Client | Email subscription form (email input + submit) |
| 32 | `subscribe-modal.tsx` | 🔵 Client | Subscribe modal wrapping `SubscribeForm` |
| 33 | `theme-provider.tsx` | 🔵 Client | Light/dark theme context provider |
| 34 | `user-link.tsx` | 🔵 Client | Clickable user handle link component |
| 35 | `user-posts-client.tsx` | 🔵 Client | User's published posts feed |
| 36 | `user-settings-menu.tsx` | 🔵 Client | User avatar dropdown (profile, settings, sign out) |

### UI Primitives (`components/ui/`)

| # | Component | Client/Server | Purpose |
|---|-----------|---------------|---------|
| 1 | `button.tsx` | 🟢 Server | Variant-based button (shadcn/ui, CVA + Radix Slot) |
| 2 | `card.tsx` | 🟢 Server | Card container (Card, CardHeader, CardContent, etc.) |
| 3 | `input.tsx` | 🟢 Server | Styled text input (forwardRef) |
| 4 | `label.tsx` | 🟢 Server | Form label component |
| 5 | `rich-text-editor.tsx` | 🔵 Client | TipTap-based WYSIWYG editor (images, links, code) |
| 6 | `skeleton.tsx` | 🟢 Server | Loading skeleton placeholder |
| 7 | `textarea.tsx` | 🟢 Server | Styled multi-line text input |
| 8 | `toast.tsx` | 🟢 Server | Ephemeral toast notification |

---

## 4. Utility Library Inventory (`lib/`)

| File | Purpose |
|------|---------|
| `ai.ts` | Multi-provider AI service (OpenAI, Gemini, Azure OpenAI) — config, chat completion |
| `auth.ts` | NextAuth v5 config — Prisma adapter, Credentials + Google + GitHub providers |
| `email.ts` | Email sending via Resend SDK — templated transactional emails |
| `image-utils.ts` | HTML image extraction helper (`extractFirstImage` from post HTML) |
| `prisma.ts` | Singleton PrismaClient for DB access (dev logging, global caching) |
| `queue.ts` | BullMQ job queue backed by Redis (lazy init, safe to import anywhere) |
| `rate-limit.ts` | In-memory request rate limiter middleware (IP-based, window + max) |
| `razorpay.ts` | Razorpay payment SDK init + customer/order helpers |
| `session-cache.ts` | React `cache()`-wrapped `auth()` — deduplicates session lookups per request |
| `stripe.ts` | Stripe SDK init + customer/product/subscription helpers |
| `utils.ts` | General utilities — `cn()` (clsx + tailwind-merge), `formatDate()` |
| `verification.ts` | Cryptographic token generation for email verification |

---

## 5. Summary Statistics

| Category | Count |
|----------|-------|
| **Pages total** | **60** |
| — Server components | 22 |
| — Client components | 38 |
| **Layouts** | **3** |
| **Root components** | **36** |
| — Client | 35 |
| — Server | 1 (`dashboard-layout.tsx`) |
| **UI primitives** | **8** |
| — Client | 1 (`rich-text-editor.tsx`) |
| — Server | 7 |
| **Lib utilities** | **12** |
| **Total .tsx component files** | **44** |

### Architectural Patterns

- **Data fetching**: Server pages use `getSession()` (cached) + Prisma queries, pass data as props to `*Client` components
- **Auth guard**: Most protected pages call `redirect("/auth/signin")` if no session
- **Code splitting**: `RichTextEditor` loaded via `next/dynamic` with SSR disabled
- **Theme**: Custom `ThemeProvider` context (light/dark), not next-themes
- **Payments**: Dual payment stack — Razorpay (India) + Stripe (global)
- **AI**: Multi-provider abstraction (OpenAI / Gemini / Azure) via `AI_PROVIDER` env
- **Rich text**: TipTap editor with image, link, and code extensions
- **Caching**: `export const revalidate = 60` on landing page; React `cache()` for session
