# B01 Beta Retrospective (Soft Launch)

Date: 2026-02-27
Sprint: Beta Sprint 01 (B01)

## What Worked

- Core onboarding path now has guardrails end-to-end:
  - signup auto-signin to onboarding
  - onboarding slug conflict fix
  - dashboard checklist + quick-start guide
  - creator welcome email trigger
- Beta access control is now live:
  - invite-code schema + consumption logic
  - admin invite generation endpoint
  - signup invite input + conditional UX based on invite mode
- Feedback loop is operational:
  - NPS modal, floating feedback FAB, `POST /api/feedback`
  - admin feedback review page for triage
- P1 security hardening completed for admin surfaces:
  - shared admin guard (`resolveAdminAccess`)
  - allowlist/admin-secret enforcement across admin APIs/UI

## What Needed Fixing During B01

- Production route stability:
  - post detail page had a server-runtime break from DOMPurify SSR pathing
  - replaced with server-safe sanitizer helper and validated in production smoke
- Mobile usability regressions:
  - desktop-only sidebar and dense header controls on narrow viewports
  - added responsive visibility/overflow controls and truncation rules

## Open Risks

- Lighthouse gate remains unverified in this environment due local Chrome launcher permission/connectivity issues.
- Invite-code migration remains on `db push` (not `migrate dev`) because the existing database has migration-history drift.
- Admin access safety depends on correct env setup (`ADMIN_EMAILS` and/or `ADMIN_SECRET`) in each deployment target.

## B02 Entry Recommendations

1. Re-run Lighthouse in CI or a clean machine image and capture score evidence for homepage/post/dashboard.
2. Backfill migration history (or baseline migration) so future schema changes can use `prisma migrate dev`.
3. Start B02 monetization path after confirming production env contains strict admin config.
