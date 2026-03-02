# Beta Sprint 02: Monetization Go-Live

> ⚡ **Before starting**: Run [Sprint Startup Protocol](Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: Beta | **Duration**: 1 week | **Status**: IN_PROGRESS
> **Goal**: Launch paid newsletter + digital products to real users. Validate payment flows end-to-end.
> **Prerequisites**: Phase 3 complete (Sprints 09–11), Beta Sprint 01 passed
> **Model Split**: ~30% Opus / ~70% Sonnet (mostly QA and polish)

---

##  Pre-Sprint Context

By Beta Sprint 02:
- Phase 1 (Production Hardening) 
- Phase 2 (Feature Completeness) 
- Phase 3 (Monetization) 
- Beta Sprint 01 (Soft Launch cohort validated) 

This sprint is about **activating and verifying revenue** with the beta cohort before public launch.

---

##  Sprint Checklist

### Day 1 — Monetization QA Pass

- [x] **T1.1** 🔴 End-to-end test: Reader subscribes to paid newsletter  Stripe checkout  webhook  access granted
- [x] **T1.2** 🟢 End-to-end test: Creator uploads digital product  buyer purchases  download link received
- [x] **T1.3** 🟢 End-to-end test: Subscription canceled  access revoked  re-subscribe  access restored
- [x] **T1.4** 🟢 Test Razorpay payment flow: payment captured  order created
- [x] **T1.5** 🟢 Test discount codes: apply valid discount  reduced price  order created with discountId
- [x] **T1.6** 🟢 Run Stripe CLI with all webhook events: confirm no unhandled events logged

### Day 2 — Analytics + Revenue Reporting

- [x] **T2.1** 🟢 Verify subscription sync cron runs and fixes any discrepancies
- [x] **T2.2** 🟢 Revenue dashboard shows correct MRR (with test Stripe data)
- [x] **T2.3** 🟢 Campaign analytics: open rates, click rates showing correctly (from Sprint 05 tracking)
- [x] **T2.4** 🟢 Subscriber growth chart shows real data (SubscriberSnapshot populated)
- [x] **T2.5** 🟢 Paywall gate working on paid posts (confirmed by test reader account)

### Day 3 — Creator Onboarding Polish

- [x] **T3.1** 🟢 Verify onboarding flow: create account  create publication  first campaign goes out
- [ ] **T3.2** 🟢 Add in-app guide: "Set up your first paid post" checklist
- [ ] **T3.3** 🟢 Verify billing portal: creator can manage their creator plan
- [ ] **T3.4** 🟢 Stripe Connect: verify creator payout setup (if implemented in Sprint 10)
- [ ] **T3.5** 🟢 Check all email notifications fire correctly (new subscriber, new payment, new comment)

### Day 4 — Load + Security Testing

- [x] **T4.1** 🟢 Test BullMQ campaign to 1000 test subscribers — confirm no timeout
- [ ] **T4.2** 🔴 Run OWASP top-10 spot check:
  - IDOR: access another's campaign, order, post  all return 403
  - Injection: test SQL injection in search params
  - XSS: test user content rendering (posts, comments)
- [ ] **T4.3** 🟢 Verify: download URL expires after 15 minutes
- [ ] **T4.4** 🟢 Check Sentry for any errors from beta users (fix P1 issues)
- [ ] **T4.5** 🟢 Health check passes: `GET /api/health`  all green

### Day 5 — Launch Prep

- [ ] **T5.1** 🟢 Update `README.md` with current feature set
- [ ] **T5.2** 🟢 Verify all environment variables documented in `Shared/Environment_Setup.md`
- [ ] **T5.3** 🟢 Tag code: `git tag v1.0.0-beta` 
- [ ] **T5.4** 🟢 Create public product hunt / launch post draft
- [ ] **T5.5** 🟢 Final `npm run build` — zero TypeScript errors
- [ ] **T5.6** 🔴 Final `npm audit` — zero high/critical vulnerabilities

---

## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| Stripe E2E payment flow test (T1.1) | 🔴 Opus | Security — payment flow must be verified end-to-end |
| OWASP top-10 spot check (T4.2) | 🔴 Opus | Security audit — IDOR, injection, XSS verification |
| npm audit review (T5.6) | 🔴 Opus | Security — dependency vulnerability assessment |
| Payment + subscription QA (T1.2–T1.6) | 🟢 Sonnet | Testing known flows with documented patterns |
| Analytics + revenue dashboard (T2.1–T2.5) | 🟢 Sonnet | Verification of existing features |
| Creator onboarding polish (T3.1–T3.5) | 🟢 Sonnet | QA + UI polish |
| Load testing + error monitoring (T4.1, T4.3–T4.5) | 🟢 Sonnet | BullMQ load test + Sentry check |
| Launch prep + docs (T5.1–T5.5) | 🟢 Sonnet | Documentation + tagging |

---

##  Gate Criteria (Must Pass Before Phase 4)

- [ ] At least 1 real (non-test) paid subscriber onboarded
- [ ] BullMQ campaign to 1000 subscribers completes without error
- [ ] Zero P1 bugs open in Sentry
- [ ] IDOR spot check passed (all ownership checks working)
- [ ] Revenue dashboard showing real data
- [ ] Stripe webhook idempotency verified (no duplicate orders)
