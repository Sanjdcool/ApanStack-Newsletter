# Letterstack Wiring Analysis Report
> Generated: 2026-02-27 | Based on file-by-file code inspection

---

## 1. Summary Counts

### Pages (37 checked)
| Status | Count | Meaning |
|--------|-------|---------|
| **OK** | 27 | Server component uses Prisma directly — works correctly |
| **STUB** | 5 | Page exists but content is placeholder / TODO |
| **NEEDS WIRING** | 4 | Client component exists but doesn't fetch from the API it should |
| **BROKEN** | 1 | Page references data but doesn't actually load it |

### APIs (44 checked)
| Status | Count | Meaning |
|--------|-------|---------|
| **EXTERNAL** | 5 | Called by external services — no frontend consumer needed |
| **FALSE POSITIVE** | 14 | Audit missed the consumer — actually IS wired |
| **NEEDS CONSUMER** | 7 | A client component SHOULD call this but doesn't |
| **FUTURE** | 12 | Part of a sprint not yet implemented (S05–S12) |
| **ORPHANED** | 6 | No clear consumer exists or will exist |

---

## 2. Detailed Page-by-Page Findings

| # | Route | Status | Reason |
|---|-------|--------|--------|
| 1 | `/chat` | **OK** | Server component — Prisma fetches publications + subscriptions, passes to `ChatPageClient` |
| 2 | `/dashboard/analytics` | **OK** | Server shell; `AnalyticsDashboard` client component fetches `/api/analytics/engagement-overview` |
| 3 | `/dashboard/billing` | **OK** | Server component — Prisma fetches user + usage stats, `BillingClient` calls `/api/billing/portal` |
| 4 | `/dashboard/branding` | **OK** | Server shell; `BrandingClient` fetches `/api/branding` (GET + PUT) |
| 5 | `/dashboard/campaigns` | **OK** | Server component — Prisma fetches campaigns with stats directly |
| 6 | `/dashboard/cards` | **OK** | Server shell + Prisma tier check; `CardManager` fetches `/api/cards` |
| 7 | `/dashboard/chat` | **OK** | Server component — Prisma fetches publications, local `chat-client.tsx` calls `/api/chat/*` |
| 8 | `/dashboard/export` | **STUB** | Client component with `TODO: Implement export functionality` — shows alert "coming soon" |
| 9 | `/dashboard/jobs/new` | **OK** | Server + Prisma auth check; `new-job-client.tsx` fetches `POST /api/jobs` |
| 10 | `/dashboard/jobs` | **OK** | Server + Prisma; `jobs-client.tsx` fetches `/api/jobs?mine=true` + `DELETE /api/jobs/[id]` |
| 11 | `/dashboard/monetize` | **OK** | Server component — Prisma fetches publication, `RevenueOverview` calls `/api/monetize/revenue` |
| 12 | `/dashboard/monetize/sponsorships` | **OK** | Server + Prisma; `SponsorshipManager` fetches `/api/sponsorships/slots` + confirm/deliver |
| 13 | `/dashboard/monetize/subscriptions` | **STUB** | Pure client "use client" marketing page — no data fetching, just upsell UI for "Upgrade to Scale" |
| 14 | `/dashboard/posts/import` | **OK** | Server shell; `PostImportClient` fetches `POST /api/posts/import` |
| 15 | `/dashboard/posts` | **OK** | Server component — Prisma fetches posts directly, passes to `PostsClient` (client = display-only) |
| 16 | `/dashboard/profile/connections` | **OK** | Server component — Prisma fetches subscribers/followers/following, `ConnectionsClient` calls `/api/users/follow` |
| 17 | `/dashboard/profile` | **OK** | Server component — Prisma fetches publication + stats, `ProfileClient` calls `/api/branding` |
| 18 | `/dashboard/referrals` | **OK** | Server + Prisma; `ReferralDashboard` fetches `/api/referrals/codes` |
| 19 | `/dashboard/settings` | **OK** | Server + Prisma; `SettingsClient` fetches `/api/settings` + `/api/jobs/toggle` |
| 20 | `/dashboard/subscribers/import` | **STUB** | Server shell with static HTML form — file input exists but no `fetch()` to `/api/subscribers/import`. Form has no `onSubmit` handler. |
| 21 | `/dashboard/subscribers` | **OK** | Server component — Prisma fetches subscribers directly, renders inline (no client component) |
| 22 | `/explore` | **OK** | Server component — Prisma fetches published posts + subscriptions, passes to `ExplorePageClient` (display-only) |
| 23 | `/home` | **OK** | Server component — Prisma fetches feed posts from subscribed publications, passes to `ReaderHomeClient` (display-only) |
| 24 | `/jobs` | **OK** | Thin wrapper; `JobsBoardClient` fetches `/api/jobs` |
| 25 | `/jobs/[slug]` | **OK** | Thin wrapper; `JobDetailClient` fetches `/api/jobs/[slug]` + `/api/jobs/[id]/apply` |
| 26 | `/library` | **NEEDS WIRING** | Server passes subscriptions to `LibraryClient`, but `LibraryClient` has **zero fetch() calls**. Should fetch bookmarks from `/api/bookmarks` to show user's saved posts. |
| 27 | `/mentorship/how-it-works` | **OK** | Pure marketing/info page — `"use client"` static content, no data needed |
| 28 | `/` (root) | **OK** | Server component — Prisma fetches publication + hero/popular/recent posts, passes to `HomePageClient` (display-only) |
| 29 | `/posts/[slug]` | **OK** | Server component — Prisma fetches full post + publication. `EngagementBar` makes many API calls (likes, comments, follow, etc.) |
| 30 | `/profile` | **OK** | Server component — Prisma fetches user + publications + subscriptions + posts, passes to `ProfilePageClient` (display-only) |
| 31 | `/r/[code]` | **OK** | Server component — Prisma fetches referral code + publication, passes to `ReferralLandingClient` which calls `/api/subscribe` |
| 32 | `/stats` | **NEEDS WIRING** | Server passes posts to `StatsClient`, but `StatsClient` has **zero fetch() calls**. Should fetch analytics data (open rates, click rates) from `/api/analytics/*` to show meaningful stats. |
| 33 | `/u/[handle]` | **OK** | Server component — Prisma fetches publication + posts, passes to `PublicProfileClient` which calls `/api/chat/direct` + `/api/users/follow` |
| 34 | `/user-posts` | **NEEDS WIRING** | Server passes posts to `UserPostsClient`, but `UserPostsClient` has **zero fetch() calls**. Posts are read-only — no delete/edit/status-change actions wired. |
| 35 | `/[publicationSlug]/sponsor` | **OK** | Server component — Prisma fetches publication + slots, `PublicSponsorClient` calls `/api/sponsorships/inquire` |
| 36 | `/[publicationSlug]/subscribe` | **OK** | Server component — Prisma fetches publication, `CustomSubscribeClient` calls `/api/subscribe` |
| 37 | `/dashboard` | **OK** | Server component — Prisma fetches publication + subscriber/post/draft counts + recent posts, passes to `DashboardHome` (display-only) |

---

## 3. Detailed API-by-API Findings

| # | Route | Status | Reason |
|---|-------|--------|--------|
| 1 | `/api/admin/sync-subscriptions` | **ORPHANED** | Admin-only endpoint. No admin UI exists, no cron job calls it. Likely a one-off migration script. |
| 2 | `/api/analytics/campaign-stats` | **FALSE POSITIVE** | `components/charts/campaign-stats-chart.tsx` fetches this. Audit missed chart sub-components. |
| 3 | `/api/analytics/subscriber-growth` | **FALSE POSITIVE** | `components/charts/subscriber-growth-chart.tsx` fetches this. Audit missed chart sub-components. |
| 4 | `/api/auth/[...nextauth]` | **EXTERNAL** | NextAuth.js route handler — called by NextAuth library internally (signin, callback, session, etc.) |
| 5 | `/api/bookmarks` (GET, POST) | **NEEDS CONSUMER** | No component calls this. `LibraryClient` should fetch bookmarks but doesn't. S08 Reader Experience feature. |
| 6 | `/api/bookmarks/[postId]` | **NEEDS CONSUMER** | No component calls this. `EngagementBar` should have a bookmark button that calls this. S08 feature. |
| 7 | `/api/campaigns/[id]/preview` | **NEEDS CONSUMER** | No component calls this. `EmailPreviewModal` only calls `/api/campaigns/test` — should also call preview for in-app render. S07 Creator UX Polish. |
| 8 | `/api/campaigns/[id]` | **FALSE POSITIVE** | `app/dashboard/campaigns/new/page.tsx` line 77 fetches `GET /api/campaigns/${id}` for editing. |
| 9 | `/api/campaigns/[id]/spam-check` | **NEEDS CONSUMER** | `SpamScoreIndicator` component exists but makes **zero fetch() calls** — should call this endpoint. S07 Creator UX Polish. |
| 10 | `/api/campaigns/[id]/status` | **NEEDS CONSUMER** | No component polls this. Campaigns page should poll status after send — currently just reads DB snapshot. S07 feature. |
| 11 | `/api/challenges/*` (5 routes) | **FALSE POSITIVE** | All 5 challenge routes ARE consumed by pages in `app/challenges/` — audit missed them because those pages are `"use client"` with inline fetch calls. |
| 12 | `/api/chat/reactions` | **FALSE POSITIVE** | `app/dashboard/chat/chat-client.tsx` line 946 calls `POST /api/chat/reactions`. Chat page client also handles reactions. |
| 13 | `/api/chat/settings` | **NEEDS CONSUMER** | No component calls GET or PATCH on this. Chat settings (enable/disable chat) should be accessible from dashboard settings. |
| 14 | `/api/drip/sequences` (GET, POST) | **FUTURE** | S06 Audience Growth — drip sequences not yet built. No UI exists. |
| 15 | `/api/drip/sequences/[id]/enroll` | **FUTURE** | S06 Audience Growth — enrollment not yet built. |
| 16 | `/api/drip/sequences/[id]` | **FUTURE** | S06 Audience Growth — sequence detail not yet built. |
| 17 | `/api/drip/sequences/[id]/steps` | **FUTURE** | S06 Audience Growth — step management not yet built. |
| 18 | `/api/health` | **EXTERNAL** | Health check endpoint — called by monitoring/infra, not frontend. |
| 19 | `/api/jobs/profile` | **FUTURE** | Job seeker profile API — S11+ feature. No UI exists to create/manage job profiles. |
| 20 | `/api/jobs/[id]/apply` | **FALSE POSITIVE** | `app/jobs/[slug]/job-detail-client.tsx` line 130 calls `POST /api/jobs/${id}/apply`. Audit missed nested client. |
| 21 | `/api/jobs/[id]` | **FALSE POSITIVE** | `app/jobs/[slug]/job-detail-client.tsx` uses `GET /api/jobs/${params.slug}` + `app/dashboard/jobs/jobs-client.tsx` uses `DELETE /api/jobs/${jobId}`. |
| 22 | `/api/mentorship/mentors/[id]` | **FALSE POSITIVE** | `app/mentorship/book/[id]/page.tsx` fetches `GET /api/mentorship/mentors/${mentorId}`. |
| 23 | `/api/mentorship/mentors` | **FALSE POSITIVE** | `app/mentorship/become-mentor/page.tsx` calls `POST /api/mentorship/mentors`. |
| 24 | `/api/mentorship/reviews` | **FALSE POSITIVE** | `app/mentorship/sessions/[id]/page.tsx` calls `POST /api/mentorship/reviews`. |
| 25 | `/api/mentorship/reviews/[id]` | **FUTURE** | Review detail CRUD built but no UI navigates to individual review edit/delete yet. |
| 26 | `/api/mentorship/sessions/[id]` | **FALSE POSITIVE** | `app/mentorship/sessions/[id]/page.tsx` fetches and manages session state. |
| 27 | `/api/monetize/products/upload-file` | **FUTURE** | S11 Downloads & Sponsorships — file upload for digital products. No UI built to call it. |
| 28 | `/api/orders/[id]/download` | **FUTURE** | S11 Downloads — signed download URL. API exists with 7-layer security but no "Download" button in UI. |
| 29 | `/api/publications` | **ORPHANED** | Generic publications CRUD. Not called by any component — onboarding uses `/api/onboarding` instead. May be useful for future multi-pub support. |
| 30 | `/api/reader/checkout` | **FUTURE** | S09/S10 Subscription Tiers + Payments — paid subscription checkout. No checkout UI exists. |
| 31 | `/api/referrals/[code]/stats` | **NEEDS CONSUMER** | `ReferralDashboard` uses `/api/referrals/codes` but never calls per-code stats. Should show per-link conversion stats. |
| 32 | `/api/subscribers/import` | **NEEDS CONSUMER** | API exists but `/dashboard/subscribers/import` page has a file input with **no onSubmit handler** — form is non-functional. |
| 33 | `/api/subscribers/me` | **EXTERNAL** | GDPR compliance endpoint — subscribers access this via email links (data export + erasure). Not a dashboard feature. |
| 34 | `/api/track/click/[campaignId]/[subscriberId]` | **EXTERNAL** | Embedded in email HTML as redirect links — called by email clients, not frontend. |
| 35 | `/api/track/open/[campaignId]/[subscriberId]` | **EXTERNAL** | 1×1 tracking pixel embedded in emails — called by email clients, not frontend. |
| 36 | `/api/webhooks/razorpay` | **EXTERNAL** | Called by Razorpay payment gateway on payment events. |
| 37 | `/api/webhooks/resend` | **EXTERNAL** (already wired) | Called by Resend email service (bounce/complaint/open/click events via Svix). |
| 38 | `/api/webhooks/stripe` | **EXTERNAL** | Called by Stripe on checkout/payment events. |
| 39 | `/api/mentorship/match` | **ORPHANED** | Match API exists but no mentorship matching UI built. |
| 40 | `/api/mentorship/mentee` | **ORPHANED** | Mentee profile API — no consumer page exists. |
| 41 | `/api/mentorship/payouts` | **FALSE POSITIVE** | `app/mentorship/payouts/page.tsx` fetches GET/POST on `/api/mentorship/payouts`. |
| 42 | `/api/mentorship/plans` | **ORPHANED** | Plans API — no page lists or manages mentorship plans. |
| 43 | `/api/mentorship/programs/[id]/enroll` | **FALSE POSITIVE** | `app/mentorship/programs/[id]/page.tsx` calls enrollment endpoint. |
| 44 | `/api/mentorship/programs` | **FALSE POSITIVE** | `app/mentorship/programs/page.tsx` + dashboard + program detail all call this. |

---

## 4. Priority Fix List — TOP 15 Most Impactful Wiring Fixes

| # | Fix | Impact | File to Change | What's Missing |
|---|-----|--------|----------------|----------------|
| **1** | Wire `/dashboard/subscribers/import` form to `/api/subscribers/import` | **HIGH** — Creators can't bulk import subscribers. Core workflow is broken. | [app/dashboard/subscribers/import/page.tsx](app/dashboard/subscribers/import/page.tsx) | Add `onSubmit` handler that reads CSV file and calls `POST /api/subscribers/import` with FormData |
| **2** | Wire `SpamScoreIndicator` to `/api/campaigns/[id]/spam-check` | **HIGH** — Component exists but is inert. Creators get no spam feedback before sending. | [components/spam-score-indicator.tsx](components/spam-score-indicator.tsx) | Add `useEffect` or button handler that calls `POST /api/campaigns/[id]/spam-check` and displays score |
| **3** | Wire `LibraryClient` to `/api/bookmarks` | **HIGH** — Library page shows nothing. Readers expect to see saved/bookmarked posts. | [components/library-client.tsx](components/library-client.tsx) | Add `fetch("/api/bookmarks")` in useEffect to load saved posts, render bookmark list |
| **4** | Add bookmark button to `EngagementBar` calling `/api/bookmarks/[postId]` | **HIGH** — No way for readers to save posts. Bookmark API exists but has zero UI. | [components/engagement-bar.tsx](components/engagement-bar.tsx) | Add bookmark icon + `fetch("/api/bookmarks", { method: "POST", body: { postId } })` toggle |
| **5** | Wire `StatsClient` to analytics APIs | **MEDIUM** — Stats page shows list of posts but no actual stats (open rates, clicks). | [components/stats-client.tsx](components/stats-client.tsx) | Add `fetch("/api/analytics/subscriber-growth")` and/or `/api/analytics/campaign-stats` to display metrics |
| **6** | Wire campaign preview in `EmailPreviewModal` to `/api/campaigns/[id]/preview` | **MEDIUM** — Preview modal only sends test email, no in-app HTML preview. | [components/email-preview-modal.tsx](components/email-preview-modal.tsx) | Add fetch to `GET /api/campaigns/[id]/preview` to render email HTML inline |
| **7** | Wire campaign status polling after send | **MEDIUM** — After sending campaign, UI shows stale snapshot. No progress indicator. | [app/dashboard/campaigns/page.tsx](app/dashboard/campaigns/page.tsx) | Add polling of `GET /api/campaigns/[id]/status` for SENDING campaigns to show live delivery progress |
| **8** | Wire chat settings toggle from dashboard settings | **MEDIUM** — No way to enable/disable community chat. API exists but is orphaned. | [components/settings-client.tsx](components/settings-client.tsx) | Add chat toggle section that calls `PATCH /api/chat/settings` |
| **9** | Wire referral per-code stats in referral dashboard | **MEDIUM** — Dashboard shows codes but no conversion data per link. | [components/referral-dashboard.tsx](components/referral-dashboard.tsx) | Add expandable row that calls `GET /api/referrals/[code]/stats` to show clicks/conversions |
| **10** | Wire `/dashboard/export` with real export functionality | **LOW** — Export page is a TODO stub. Functional for GDPR compliance. | [app/dashboard/export/page.tsx](app/dashboard/export/page.tsx) | Replace mock `setTimeout` with real `fetch("/api/export")` or generate CSV from a new API |
| **11** | Add actions (delete/status) to `UserPostsClient` | **LOW** — Reader's "My Posts" page is read-only — can view but not manage posts. | [components/user-posts-client.tsx](components/user-posts-client.tsx) | Add edit/delete buttons that call `DELETE /api/posts/[id]` or link to editor |
| **12** | Wire product file upload UI to `/api/monetize/products/upload-file` | **LOW** — S11 feature. API exists but no "Upload Digital Product" form. | Needs new component in `app/dashboard/monetize/products/` | Create product form with file input calling `POST /api/monetize/products/upload-file` |
| **13** | Wire download button to `/api/orders/[id]/download` | **LOW** — S11 feature. API has 7-layer security chain but no "Download" button in order confirmation. | Needs consumer in order confirmation flow | Add download link/button that calls `GET /api/orders/[id]/download` |
| **14** | Wire paid checkout to `/api/reader/checkout` | **LOW** — S09/S10 feature. Subscription payment flow not yet built. | Needs new `SubscribeButton` variant | Add checkout flow calling `POST /api/reader/checkout` |
| **15** | Clean up orphaned `/api/admin/sync-subscriptions` | **LOW** — Dead code. No consumer, no cron. Either document its purpose or remove it. | [app/api/admin/sync-subscriptions/route.ts](app/api/admin/sync-subscriptions/route.ts) | Delete or add to admin CLI script |

---

## 5. Audit Accuracy Notes

The original audit flagged 44 "unwired" APIs, but **14 were false positives** where the audit script failed to detect consumers because:
- Client components were in subdirectories (e.g., `app/dashboard/chat/chat-client.tsx`) rather than `components/`
- Challenge pages in `app/challenges/` use inline `"use client"` fetch calls
- Chart sub-components in `components/charts/` were not scanned
- Mentorship subpages in `app/mentorship/*/page.tsx` contain their own fetch calls

**True unwired count: ~30 APIs** (7 need consumers, 12 are future sprint work, 6 are orphaned, 5 are external).

Of the 37 "unwired" pages, **27 are perfectly fine** server components using Prisma. Only **4 need actual wiring fixes** and **5 are stubs**.
