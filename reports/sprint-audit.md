# Letterstack Sprint Audit

**Generated:** February 27, 2026 at 11:36 PM

---

## Summary

| Metric | Count |
|--------|-------|
| API route files (app/api/) | **114** |
| Page routes (app/**/page.tsx) | **73** |
| Prisma models | **64** |
| Client components with API calls | **33** |
| Total fetch() calls | **190** |
| Pages wired to API | **34** |
| API routes with no consumer | **38** |

## 🟢 API Routes (114)

| Route | Methods | File |
|-------|---------|------|
| `/api/admin/invite-codes` | POST | app/api/admin/invite-codes/route.ts |
| `/api/admin/sync-subscriptions` | POST | app/api/admin/sync-subscriptions/route.ts |
| `/api/ai` | GET, POST | app/api/ai/route.ts |
| `/api/analytics/campaign-stats` | GET | app/api/analytics/campaign-stats/route.ts |
| `/api/analytics/engagement-overview` | GET | app/api/analytics/engagement-overview/route.ts |
| `/api/analytics/subscriber-growth` | GET | app/api/analytics/subscriber-growth/route.ts |
| `/api/auth/signin` | POST | app/api/auth/signin/route.ts |
| `/api/auth/signup` | POST | app/api/auth/signup/route.ts |
| `/api/auth/[...nextauth]` |  | app/api/auth/[...nextauth]/route.ts |
| `/api/billing/create-checkout` | POST | app/api/billing/create-checkout/route.ts |
| `/api/billing/portal` | GET | app/api/billing/portal/route.ts |
| `/api/bookmarks` | GET, POST | app/api/bookmarks/route.ts |
| `/api/bookmarks/[postId]` | GET, DELETE | app/api/bookmarks/[postId]/route.ts |
| `/api/branding` | GET, PUT | app/api/branding/route.ts |
| `/api/campaigns` | GET, POST | app/api/campaigns/route.ts |
| `/api/campaigns/schedule` | POST, DELETE | app/api/campaigns/schedule/route.ts |
| `/api/campaigns/send` | POST | app/api/campaigns/send/route.ts |
| `/api/campaigns/test` | POST | app/api/campaigns/test/route.ts |
| `/api/campaigns/[id]/preview` | GET | app/api/campaigns/[id]/preview/route.ts |
| `/api/campaigns/[id]` | GET, DELETE | app/api/campaigns/[id]/route.ts |
| `/api/campaigns/[id]/spam-check` | POST | app/api/campaigns/[id]/spam-check/route.ts |
| `/api/campaigns/[id]/status` | GET | app/api/campaigns/[id]/status/route.ts |
| `/api/cards/reorder` | POST | app/api/cards/reorder/route.ts |
| `/api/cards` | GET, POST | app/api/cards/route.ts |
| `/api/cards/[id]/click` | POST | app/api/cards/[id]/click/route.ts |
| `/api/cards/[id]` | DELETE, PATCH | app/api/cards/[id]/route.ts |
| `/api/challenges/requests` | GET, POST | app/api/challenges/requests/route.ts |
| `/api/challenges/requests/[id]/respond` | POST, PATCH | app/api/challenges/requests/[id]/respond/route.ts |
| `/api/challenges/requests/[id]` | GET, DELETE, PATCH | app/api/challenges/requests/[id]/route.ts |
| `/api/challenges` | GET, POST | app/api/challenges/route.ts |
| `/api/challenges/submissions` | GET | app/api/challenges/submissions/route.ts |
| `/api/challenges/submissions/[id]` | DELETE, PATCH | app/api/challenges/submissions/[id]/route.ts |
| `/api/challenges/[id]` | GET, DELETE, PATCH | app/api/challenges/[id]/route.ts |
| `/api/challenges/[id]/submissions` | GET, POST | app/api/challenges/[id]/submissions/route.ts |
| `/api/chat/direct` | GET, POST | app/api/chat/direct/route.ts |
| `/api/chat/direct/[id]` | GET, POST | app/api/chat/direct/[id]/route.ts |
| `/api/chat/reactions` | GET, POST | app/api/chat/reactions/route.ts |
| `/api/chat/replies` | GET, POST | app/api/chat/replies/route.ts |
| `/api/chat/replies/[id]` | DELETE, PATCH | app/api/chat/replies/[id]/route.ts |
| `/api/chat/settings` | GET, PATCH | app/api/chat/settings/route.ts |
| `/api/chat/threads` | GET, POST | app/api/chat/threads/route.ts |
| `/api/chat/threads/[id]` | GET, DELETE, PATCH | app/api/chat/threads/[id]/route.ts |
| `/api/drip/sequences` | GET, POST | app/api/drip/sequences/route.ts |
| `/api/drip/sequences/[id]/enroll` | POST | app/api/drip/sequences/[id]/enroll/route.ts |
| `/api/drip/sequences/[id]` | DELETE, PATCH | app/api/drip/sequences/[id]/route.ts |
| `/api/drip/sequences/[id]/steps` | GET, POST, DELETE | app/api/drip/sequences/[id]/steps/route.ts |
| `/api/feedback` | POST | app/api/feedback/route.ts |
| `/api/health` | GET | app/api/health/route.ts |
| `/api/jobs/profile` | GET, POST | app/api/jobs/profile/route.ts |
| `/api/jobs` | GET, POST | app/api/jobs/route.ts |
| `/api/jobs/toggle` | POST | app/api/jobs/toggle/route.ts |
| `/api/jobs/[id]/apply` | GET, POST | app/api/jobs/[id]/apply/route.ts |
| `/api/jobs/[id]` | GET, PUT, DELETE | app/api/jobs/[id]/route.ts |
| `/api/mentorship/match` | GET, POST | app/api/mentorship/match/route.ts |
| `/api/mentorship/mentee` | GET, POST | app/api/mentorship/mentee/route.ts |
| `/api/mentorship/mentors` | GET, POST | app/api/mentorship/mentors/route.ts |
| `/api/mentorship/mentors/[id]` | GET, PUT, DELETE | app/api/mentorship/mentors/[id]/route.ts |
| `/api/mentorship/payouts` | GET, POST, DELETE | app/api/mentorship/payouts/route.ts |
| `/api/mentorship/plans` | GET, POST | app/api/mentorship/plans/route.ts |
| `/api/mentorship/plans/[id]` | GET, PUT, DELETE | app/api/mentorship/plans/[id]/route.ts |
| `/api/mentorship/plans/[id]/subscribe` | POST | app/api/mentorship/plans/[id]/subscribe/route.ts |
| `/api/mentorship/programs` | GET, POST | app/api/mentorship/programs/route.ts |
| `/api/mentorship/programs/[id]/enroll` | POST, DELETE | app/api/mentorship/programs/[id]/enroll/route.ts |
| `/api/mentorship/programs/[id]` | GET, PUT, DELETE | app/api/mentorship/programs/[id]/route.ts |
| `/api/mentorship/reviews` | GET, POST | app/api/mentorship/reviews/route.ts |
| `/api/mentorship/reviews/[id]` | GET, PUT, DELETE | app/api/mentorship/reviews/[id]/route.ts |
| `/api/mentorship/sessions` | GET, POST | app/api/mentorship/sessions/route.ts |
| `/api/mentorship/sessions/[id]` | GET, PUT | app/api/mentorship/sessions/[id]/route.ts |
| `/api/monetize/discounts` | GET, POST | app/api/monetize/discounts/route.ts |
| `/api/monetize/orders` | GET | app/api/monetize/orders/route.ts |
| `/api/monetize/products` | GET, POST | app/api/monetize/products/route.ts |
| `/api/monetize/products/upload-file` | POST | app/api/monetize/products/upload-file/route.ts |
| `/api/monetize/revenue` | GET | app/api/monetize/revenue/route.ts |
| `/api/notifications` | GET, POST | app/api/notifications/route.ts |
| `/api/onboarding` | GET, POST | app/api/onboarding/route.ts |
| `/api/orders/[id]/download` | GET | app/api/orders/[id]/download/route.ts |
| `/api/posts/import` | POST | app/api/posts/import/route.ts |
| `/api/posts` | GET, POST | app/api/posts/route.ts |
| `/api/posts/view` | POST | app/api/posts/view/route.ts |
| `/api/posts/[id]/access` | GET | app/api/posts/[id]/access/route.ts |
| `/api/posts/[id]/comments` | GET, POST | app/api/posts/[id]/comments/route.ts |
| `/api/posts/[id]/like` | GET, POST | app/api/posts/[id]/like/route.ts |
| `/api/posts/[id]/report` | POST | app/api/posts/[id]/report/route.ts |
| `/api/posts/[id]/restack` | GET, POST | app/api/posts/[id]/restack/route.ts |
| `/api/posts/[id]` | GET, DELETE, PATCH | app/api/posts/[id]/route.ts |
| `/api/public/homepage` | GET | app/api/public/homepage/route.ts |
| `/api/public/posts` | GET | app/api/public/posts/route.ts |
| `/api/publications` | GET, POST | app/api/publications/route.ts |
| `/api/reader/checkout` | POST | app/api/reader/checkout/route.ts |
| `/api/referrals/codes` | GET, POST | app/api/referrals/codes/route.ts |
| `/api/referrals/[code]/stats` | GET, PATCH | app/api/referrals/[code]/stats/route.ts |
| `/api/search` | GET | app/api/search/route.ts |
| `/api/settings` | GET, PUT | app/api/settings/route.ts |
| `/api/sponsorships/inquire` | POST | app/api/sponsorships/inquire/route.ts |
| `/api/sponsorships/slots` | GET, POST | app/api/sponsorships/slots/route.ts |
| `/api/sponsorships/[id]/confirm` | PATCH | app/api/sponsorships/[id]/confirm/route.ts |
| `/api/sponsorships/[id]/deliver` | PATCH | app/api/sponsorships/[id]/deliver/route.ts |
| `/api/subscribe` | POST | app/api/subscribe/route.ts |
| `/api/subscribers/add` | POST | app/api/subscribers/add/route.ts |
| `/api/subscribers/import` | POST | app/api/subscribers/import/route.ts |
| `/api/subscribers/me/export` | GET | app/api/subscribers/me/export/route.ts |
| `/api/subscribers/me` | GET, DELETE | app/api/subscribers/me/route.ts |
| `/api/subscribers` | GET, POST | app/api/subscribers/route.ts |
| `/api/track/click/[campaignId]/[subscriberId]` | GET | app/api/track/click/[campaignId]/[subscriberId]/route.ts |
| `/api/track/open/[campaignId]/[subscriberId]` | GET | app/api/track/open/[campaignId]/[subscriberId]/route.ts |
| `/api/unsubscribe` | POST | app/api/unsubscribe/route.ts |
| `/api/users/block` | POST | app/api/users/block/route.ts |
| `/api/users/follow` | GET, POST | app/api/users/follow/route.ts |
| `/api/users/mute` | POST | app/api/users/mute/route.ts |
| `/api/users/[username]/cards` | GET | app/api/users/[username]/cards/route.ts |
| `/api/verify-email` | GET | app/api/verify-email/route.ts |
| `/api/webhooks/razorpay` | POST | app/api/webhooks/razorpay/route.ts |
| `/api/webhooks/resend` | POST | app/api/webhooks/resend/route.ts |
| `/api/webhooks/stripe` | POST | app/api/webhooks/stripe/route.ts |

## 📄 Pages (73)

| Route | Type | API Calls | Actions |
|-------|------|-----------|--------|
| `/admin/feedback` | Server | — | — |
| `/auth/signin` | Client | `/api/auth/signin`, `/api/onboarding` | — |
| `/auth/signup` | Client | `/api/auth/signup`, `/api/auth/signin` | — |
| `/challenges/new` | Client | `/api/challenges` | — |
| `/challenges` | Client | `/api/challenges?limit=12&status=OPEN`, `/api/challenges/requests?limit=12` | — |
| `/challenges/requests/new` | Client | `/api/challenges/requests` | — |
| `/challenges/requests/[id]` | Client | `/api/challenges/requests/${id}`, `/api/challenges/requests/${id}/respond`, `/api/challenges/requests/${id}/respond` | — |
| `/challenges/[id]/manage` | Client | `/api/challenges/${id}`, `/api/challenges/${id}/submissions`, `/api/challenges/submissions/${submissionId}`, `/api/challenges/${id}`, `/api/challenges/${id}` | — |
| `/challenges/[id]` | Client | `/api/challenges/${id}`, `/api/challenges/${id}/submissions` | — |
| `/chat` | Server | — | — |
| `/dashboard/analytics` | Server | — | — |
| `/dashboard/billing` | Server | — | — |
| `/dashboard/branding` | Server | — | — |
| `/dashboard/campaigns/new` | Client | `/api/analytics/engagement-overview`, `/api/campaigns/${id}`, `/api/campaigns/test`, `/api/campaigns`, `/api/campaigns/send` | — |
| `/dashboard/campaigns` | Server | — | — |
| `/dashboard/cards` | Server | — | — |
| `/dashboard/chat` | Server | — | — |
| `/dashboard/export` | Client | — | — |
| `/dashboard/jobs/new` | Server | — | — |
| `/dashboard/jobs` | Server | — | — |
| `/dashboard/monetize/discounts` | Client | `/api/monetize/discounts`, `/api/monetize/products`, `/api/monetize/discounts` | — |
| `/dashboard/monetize/orders` | Client | `/api/monetize/orders` | — |
| `/dashboard/monetize` | Server | — | — |
| `/dashboard/monetize/products` | Client | `/api/monetize/products` | — |
| `/dashboard/monetize/sponsorships` | Server | — | — |
| `/dashboard/monetize/subscriptions` | Client | — | — |
| `/dashboard` | Server | — | — |
| `/dashboard/posts/edit/[id]` | Client | `/api/posts/${postId}`, `/api/posts/${postId}`, `/api/posts/${postId}` | — |
| `/dashboard/posts/import` | Server | — | — |
| `/dashboard/posts/new` | Client | `/api/posts` | — |
| `/dashboard/posts` | Server | — | — |
| `/dashboard/profile/connections` | Server | — | — |
| `/dashboard/profile` | Server | — | — |
| `/dashboard/quick-start` | Server | — | — |
| `/dashboard/referrals` | Server | — | — |
| `/dashboard/settings` | Server | — | — |
| `/dashboard/subscribers/add` | Client | `/api/subscribers/add` | — |
| `/dashboard/subscribers/import` | Server | — | — |
| `/dashboard/subscribers` | Server | — | — |
| `/explore` | Server | — | — |
| `/home` | Server | — | — |
| `/jobs` | Server | — | — |
| `/jobs/[slug]` | Server | — | — |
| `/library` | Server | — | — |
| `/mentorship/become-mentor` | Client | `/api/mentorship/mentors` | — |
| `/mentorship/book/[id]` | Client | `/api/mentorship/mentors/${mentorId}`, `/api/mentorship/sessions` | — |
| `/mentorship/dashboard` | Client | `/api/mentorship/sessions?limit=20`, `/api/mentorship/mentors?userId=`, `/api/mentorship/programs?enrolled=true`, `/api/mentorship/programs?mentorId=${mentorProfile.id}`, `/api/mentorship/sessions?mentorId=${mentorProfile.id}&role=mentor`, `/api/mentorship/reviews?limit=5`, `/api/chat/direct` | — |
| `/mentorship/how-it-works` | Client | — | — |
| `/mentorship/marketing` | Client | `/api/mentorship/mentors/me` | — |
| `/mentorship/mentors` | Client | `/api/mentorship/mentors?${params}` | — |
| `/mentorship/mentors/[id]/edit` | Client | `/api/mentorship/mentors/${mentorId}`, `/api/mentorship/mentors/${mentorId}` | — |
| `/mentorship/mentors/[id]` | Client | `/api/mentorship/mentors/${mentorId}`, `/api/mentorship/reviews?mentorId=${mentorId}&limit=10`, `/api/chat/direct` | — |
| `/mentorship` | Client | `/api/mentorship/mentors?limit=12`, `/api/mentorship/programs?limit=6`, `/api/mentorship/match?limit=6`, `/api/mentorship/mentors?${params}` | — |
| `/mentorship/payouts` | Client | `/api/mentorship/payouts`, `/api/mentorship/payouts`, `/api/mentorship/payouts` | — |
| `/mentorship/plans` | Client | `/api/mentorship/plans?mentorId=current`, `/api/mentorship/plans` | — |
| `/mentorship/profile` | Client | `/api/mentorship/mentee`, `/api/settings`, `/api/mentorship/mentee` | — |
| `/mentorship/programs/create` | Client | `/api/mentorship/programs` | — |
| `/mentorship/programs` | Client | `/api/mentorship/programs?limit=50`, `/api/mentorship/programs?${params}` | — |
| `/mentorship/programs/[id]` | Client | `/api/mentorship/programs/${programId}`, `/api/mentorship/programs/${programId}/enroll` | — |
| `/mentorship/sessions/[id]` | Client | `/api/mentorship/sessions/${sessionId}`, `/api/mentorship/sessions/${sessionId}`, `/api/mentorship/sessions/${sessionId}`, `/api/mentorship/sessions/${sessionId}`, `/api/mentorship/reviews` | — |
| `/onboarding` | Client | `/api/onboarding`, `/api/onboarding` | — |
| `/` | Server | — | — |
| `/posts` | Client | `/api/public/posts?page=${currentPage}&limit=20` | — |
| `/posts/[slug]` | Server | — | — |
| `/profile` | Server | — | — |
| `/r/[code]` | Server | — | — |
| `/stats` | Server | — | — |
| `/u/[handle]` | Server | — | — |
| `/unsubscribe` | Client | `/api/unsubscribe?token=${encodeURIComponent(token)}` | — |
| `/user-posts` | Server | — | — |
| `/verify-email` | Client | `/api/verify-email?token=${token}` | — |
| `/[publicationSlug]/sponsor` | Server | — | — |
| `/[publicationSlug]/subscribe` | Server | — | — |

## ⚠️ API Routes With No Consumer (38)

These exist in `app/api/` but no page or component calls them:

| Route | Methods |
|-------|--------|
| `/api/admin/invite-codes` | POST |
| `/api/admin/sync-subscriptions` | POST |
| `/api/analytics/campaign-stats` | GET |
| `/api/analytics/subscriber-growth` | GET |
| `/api/auth/[...nextauth]` |  |
| `/api/campaigns/[id]/status` | GET |
| `/api/challenges/requests/[id]/respond` | POST, PATCH |
| `/api/challenges/requests/[id]` | GET, DELETE, PATCH |
| `/api/challenges/submissions/[id]` | DELETE, PATCH |
| `/api/challenges/[id]` | GET, DELETE, PATCH |
| `/api/challenges/[id]/submissions` | GET, POST |
| `/api/chat/settings` | GET, PATCH |
| `/api/drip/sequences` | GET, POST |
| `/api/drip/sequences/[id]/enroll` | POST |
| `/api/drip/sequences/[id]` | DELETE, PATCH |
| `/api/drip/sequences/[id]/steps` | GET, POST, DELETE |
| `/api/health` | GET |
| `/api/jobs/profile` | GET, POST |
| `/api/jobs/[id]/apply` | GET, POST |
| `/api/jobs/[id]` | GET, PUT, DELETE |
| `/api/mentorship/mentors/[id]` | GET, PUT, DELETE |
| `/api/mentorship/plans/[id]` | GET, PUT, DELETE |
| `/api/mentorship/plans/[id]/subscribe` | POST |
| `/api/mentorship/programs/[id]/enroll` | POST, DELETE |
| `/api/mentorship/programs/[id]` | GET, PUT, DELETE |
| `/api/mentorship/reviews/[id]` | GET, PUT, DELETE |
| `/api/mentorship/sessions/[id]` | GET, PUT |
| `/api/monetize/products/upload-file` | POST |
| `/api/orders/[id]/download` | GET |
| `/api/publications` | GET, POST |
| `/api/reader/checkout` | POST |
| `/api/subscribers/me/export` | GET |
| `/api/subscribers/me` | GET, DELETE |
| `/api/track/click/[campaignId]/[subscriberId]` | GET |
| `/api/track/open/[campaignId]/[subscriberId]` | GET |
| `/api/webhooks/razorpay` | POST |
| `/api/webhooks/resend` | POST |
| `/api/webhooks/stripe` | POST |

## 🔴 Pages With No API Calls (39)

| Route | File |
|-------|------|
| `/admin/feedback` | app/admin/feedback/page.tsx |
| `/chat` | app/chat/page.tsx |
| `/dashboard/analytics` | app/dashboard/analytics/page.tsx |
| `/dashboard/billing` | app/dashboard/billing/page.tsx |
| `/dashboard/branding` | app/dashboard/branding/page.tsx |
| `/dashboard/campaigns` | app/dashboard/campaigns/page.tsx |
| `/dashboard/cards` | app/dashboard/cards/page.tsx |
| `/dashboard/chat` | app/dashboard/chat/page.tsx |
| `/dashboard/export` | app/dashboard/export/page.tsx |
| `/dashboard/jobs/new` | app/dashboard/jobs/new/page.tsx |
| `/dashboard/jobs` | app/dashboard/jobs/page.tsx |
| `/dashboard/monetize` | app/dashboard/monetize/page.tsx |
| `/dashboard/monetize/sponsorships` | app/dashboard/monetize/sponsorships/page.tsx |
| `/dashboard/monetize/subscriptions` | app/dashboard/monetize/subscriptions/page.tsx |
| `/dashboard` | app/dashboard/page.tsx |
| `/dashboard/posts/import` | app/dashboard/posts/import/page.tsx |
| `/dashboard/posts` | app/dashboard/posts/page.tsx |
| `/dashboard/profile/connections` | app/dashboard/profile/connections/page.tsx |
| `/dashboard/profile` | app/dashboard/profile/page.tsx |
| `/dashboard/quick-start` | app/dashboard/quick-start/page.tsx |
| `/dashboard/referrals` | app/dashboard/referrals/page.tsx |
| `/dashboard/settings` | app/dashboard/settings/page.tsx |
| `/dashboard/subscribers/import` | app/dashboard/subscribers/import/page.tsx |
| `/dashboard/subscribers` | app/dashboard/subscribers/page.tsx |
| `/explore` | app/explore/page.tsx |
| `/home` | app/home/page.tsx |
| `/jobs` | app/jobs/page.tsx |
| `/jobs/[slug]` | app/jobs/[slug]/page.tsx |
| `/library` | app/library/page.tsx |
| `/mentorship/how-it-works` | app/mentorship/how-it-works/page.tsx |
| `/` | app/page.tsx |
| `/posts/[slug]` | app/posts/[slug]/page.tsx |
| `/profile` | app/profile/page.tsx |
| `/r/[code]` | app/r/[code]/page.tsx |
| `/stats` | app/stats/page.tsx |
| `/u/[handle]` | app/u/[handle]/page.tsx |
| `/user-posts` | app/user-posts/page.tsx |
| `/[publicationSlug]/sponsor` | app/[publicationSlug]/sponsor/page.tsx |
| `/[publicationSlug]/subscribe` | app/[publicationSlug]/subscribe/page.tsx |

## 🗄️ Prisma Models (64)

`User` (48 fields), `InviteCode` (6 fields), `Account` (13 fields), `Session` (5 fields), `VerificationToken` (3 fields), `Publication` (47 fields), `Post` (31 fields), `PostLike` (6 fields), `PostComment` (13 fields), `PostRestack` (8 fields), `PostView` (7 fields), `UserFollow` (6 fields), `UserBlock` (6 fields), `UserMute` (6 fields), `ContentReport` (18 fields), `Subscriber` (30 fields), `EmailCampaign` (20 fields), `SubscriberEngagement` (25 fields), `Product` (18 fields), `Order` (21 fields), `Discount` (16 fields), `PaymentSettings` (24 fields), `ChatThread` (16 fields), `ChatReply` (16 fields), `ChatReaction` (9 fields), `ChatReadStatus` (5 fields), `DirectConversation` (8 fields), `DirectMessage` (10 fields), `JobSeekerProfile` (27 fields), `JobListing` (32 fields), `JobApplication` (31 fields), `MentorProfile` (43 fields), `MenteeProfile` (28 fields), `MentorshipSession` (31 fields), `GroupMentorshipProgram` (29 fields), `GroupProgramEnrollment` (13 fields), `MentorReview` (18 fields), `MentorshipPlan` (28 fields), `MentorshipPlanSubscription` (41 fields), `ChallengeRequest` (18 fields), `Challenge` (33 fields), `ChallengeResponse` (14 fields), `ChallengeSubmission` (43 fields), `ContextualCard` (18 fields), `PostSummary` (21 fields), `SocialConnection` (13 fields), `SocialPost` (20 fields), `UserAIProvider` (10 fields), `SubscriberSnapshot` (9 fields), `StyleProfile` (20 fields), `PayoutMethod` (19 fields), `PayoutTransaction` (15 fields), `WebhookEvent` (11 fields), `SponsorshipSlot` (10 fields), `Sponsorship` (12 fields), `ReferralCode` (10 fields), `Referral` (8 fields), `DripSequence` (10 fields), `DripStep` (7 fields), `DripEnrollment` (9 fields), `Notification` (11 fields), `Bookmark` (6 fields), `ReadingStreak` (11 fields), `Feedback` (8 fields)
