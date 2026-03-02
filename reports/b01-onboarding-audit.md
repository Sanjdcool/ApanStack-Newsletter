# B01 Onboarding Audit (T1.1 / T1.2 / T1.3 / T1.4 / T1.5 / T2.1 / T2.2 / T2.3 / T2.4 / T2.5 / T3.1 / T3.2 / T3.3 / T3.4 / T3.5 / T4.1 / T4.2 / T4.3 / T4.4 / T4.5)

Date: 2026-02-27

## Scope Audited

- Sign up -> sign in -> onboarding
- Onboarding completion -> dashboard
- First post flow (`/dashboard/posts/new`)
- First campaign flow (`/dashboard/campaigns/new`)

## Findings

1. Onboarding slug conflict for existing users
- Issue: `/api/onboarding` rejected a slug even when it belonged to the same user.
- Fix: normalized slug handling + ownership-aware uniqueness check.

2. Signup friction (manual sign-in required)
- Issue: after successful signup, users were sent to sign-in screen.
- Fix: auto sign-in immediately after signup and redirect to onboarding.

3. Sign-in did not route incomplete users into onboarding
- Issue: sign-in always pushed to `/home`.
- Fix: sign-in now checks onboarding status and routes incomplete users to `/onboarding`.

4. Missing dashboard onboarding checklist widget
- Issue: no guided "first send" path from dashboard.
- Fix: added "5 Steps To Your First Send" checklist card with actionable links.

5. Missing creator welcome email on signup
- Issue: no creator-specific welcome message was sent after account creation.
- Fix: added a dedicated creator welcome email template and wired signup API to send it (non-blocking on email failure).

6. Missing creator quick-start guide
- Issue: there was no single in-app guide for first-time creators to complete first-send setup.
- Fix: added `/dashboard/quick-start` with a 5-step launch plan, linked it from dashboard navigation/checklist, and referenced it in creator welcome email.

7. Missing invite-only waitlist model
- Issue: signup had no way to gate beta access by invite code.
- Fix: added `InviteCode` model (`code`, `usedBy`, `usedAt`) in Prisma schema.

8. Signup not restricted to invite holders
- Issue: anyone could create an account during beta.
- Fix: `/api/auth/signup` now requires invite code (unless `BETA_INVITE_ONLY=false`) and atomically consumes valid codes in transaction.

9. Missing admin invite code generator endpoint
- Issue: no secure way to generate batches of invite codes.
- Fix: added `POST /api/admin/invite-codes` (session auth + optional `x-admin-secret` check) to generate unique code batches.

10. Signup UI missing invite code field
- Issue: sign-up page did not collect invite code.
- Fix: added required invite code input to `/auth/signup` and included it in signup API payload.

11. Missing in-app NPS survey after 7 days
- Issue: creators had no structured in-app prompt to provide NPS sentiment.
- Fix: added dashboard NPS modal (0-10 score + optional free-text reason) that appears 7 days after account creation, persists submit/dismiss state in localStorage, and re-prompts dismissed users after 3 days.

12. Missing persistent feedback data model
- Issue: no schema existed to store NPS/bug/feature feedback from creators.
- Fix: added `Feedback` model and `FeedbackType` enum with fields `userId`, `type`, `score?`, `body`, `page`, `createdAt`, plus `User.feedbacks` relation.

13. Missing dashboard floating feedback control
- Issue: creators had no always-accessible way to submit feedback from dashboard pages.
- Fix: added floating "Give Feedback" button and modal (BUG/FEATURE/NPS capture) in shared dashboard header so it is available across dashboard routes.

14. Missing feedback submission API
- Issue: feedback UI had no server endpoint to persist submissions.
- Fix: added `POST /api/feedback` with auth + input validation; wired both NPS modal and floating feedback modal to submit into `Feedback` table.

15. Missing admin feedback review screen
- Issue: no admin-facing interface existed to review submitted creator feedback.
- Fix: added `app/admin/feedback/page.tsx` with auth/access gating, searchable/filterable table, and recent feedback listing.

16. P1 admin access control gap on admin endpoints
- Issue: admin APIs (`/api/admin/invite-codes`, `/api/admin/sync-subscriptions`) allowed any authenticated user when `ADMIN_SECRET` was unset.
- Fix: added shared `resolveAdminAccess()` guard and enforced strict admin authorization via `ADMIN_EMAILS` allowlist and/or `ADMIN_SECRET` across admin routes and admin feedback page.

17. Signup invite-code UX friction when invite-only mode disabled
- Issue: signup form always required invite code, even if backend invite gating was disabled.
- Fix: made invite-code field conditional using `NEXT_PUBLIC_BETA_INVITE_ONLY`; when false, signup no longer blocks on invite-code input.

18. Post page production runtime break (impacted performance audit execution)
- Issue: `/posts/[slug]` failed in production flow with server-bundle/runtime errors tied to DOMPurify server import pathing.
- Fix: removed `isomorphic-dompurify` usage from post page server path and replaced with a server-safe `sanitizeForRender()` sanitizer helper.

19. Mobile layout regressions on reader and homepage
- Issue: desktop sidebar and dense header actions caused mobile overflow/clipping and reduced usability on narrow screens.
- Fix: hid reader sidebar on sub-`lg` screens, tightened mobile header/nav spacing, added truncation/overflow handling, and reduced non-essential header actions on mobile breakpoints.

20. Beta retrospective artifact missing
- Issue: B01 required a retrospective ("what worked / what needs improvement") before moving to B02.
- Fix: added `reports/b01-beta-retrospective.md` with outcomes, risks, and B02 action priorities.

## Files Updated

- `app/api/onboarding/route.ts`
- `app/auth/signup/page.tsx`
- `app/posts/[slug]/page.tsx`
- `components/reader-sidebar.tsx`
- `components/home-page-client.tsx`
- `reports/b01-beta-retrospective.md`
- `app/auth/signin/page.tsx`
- `app/dashboard/page.tsx`
- `components/dashboard-home.tsx`
- `emails/creator-welcome.tsx`
- `lib/render-email.ts`
- `app/api/auth/signup/route.ts`
- `app/dashboard/quick-start/page.tsx`
- `components/dashboard-sidebar.tsx`
- `prisma/schema.prisma`
- `app/api/admin/invite-codes/route.ts`
- `components/nps-survey-modal.tsx`
- `prisma/schema.prisma`
- `components/dashboard-feedback-fab.tsx`
- `components/dashboard-header.tsx`
- `app/api/feedback/route.ts`
- `app/admin/feedback/page.tsx`
- `.env.example`
- `lib/admin-auth.ts`
- `app/api/admin/invite-codes/route.ts`
- `app/api/admin/sync-subscriptions/route.ts`
- `app/auth/signup/page.tsx`

## Validation

- `npx tsc --noEmit` -> PASS
- `npx prisma db push --skip-generate` -> PASS
- `npx prisma generate` -> PASS
- `npx prisma migrate dev --name beta-sprint-01-invite-codes` -> BLOCKED (existing DB drift because migration history is not in repo)
- `npm run build` -> PASS
- Production smoke (`node .next/standalone/server.js`): `/` -> 200, `/posts/welcome-to-apnastack` -> 200
- Lighthouse rerun in this environment -> BLOCKED (Chrome launcher temp/profile permission/connectivity errors); mobile/performance fixes were applied based on observed regressions and validated with build + production route smoke.
