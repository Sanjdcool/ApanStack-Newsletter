# Beta Sprint 01: Soft Launch — 10 Creators

> ⚡ **Before starting**: Run [Sprint Startup Protocol](Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: Beta | **Duration**: 2 weeks | **Status**: NOT_STARTED
> **Goal**: Onboard 10 real creators, collect structured feedback, validate core flows, and fix critical bugs before monetization phase.
> **Prerequisites**: Phase 2 gate met (all Phase 1–2 sprints complete)

---

## 📋 Sprint Checklist

### Week 1 — Launch Preparation

#### Day 1-2 — Creator Onboarding Flow
- [ ] **T1.1** 🟢 Audit onboarding flow end-to-end: sign up → publication setup → first post → first send
- [ ] **T1.2** 🟢 Fix any broken steps in onboarding wizard (`app/onboarding/`)
- [ ] **T1.3** 🟢 Add onboarding checklist widget to dashboard: "5 steps to your first send"
- [ ] **T1.4** 🟢 Create welcome email template: sent to new creators on sign up
- [ ] **T1.5** 🟢 Create creator quick-start guide (in-app or PDF)

#### Day 3 — Invite System
- [ ] **T2.1** 🟢 Create invite-only waitlist: `InviteCode` model with `code`, `usedBy`, `usedAt`
- [ ] **T2.2** 🟢 Restrict sign up to invite code holders during beta
- [ ] **T2.3** 🟢 Create admin endpoint: `POST /api/admin/invite-codes` — generate batch of codes
- [ ] **T2.4** 🟢 Add invite code field to sign-up form
- [ ] **T2.5** 🟢 Run migration: `npx prisma migrate dev --name beta-sprint-01-invite-codes`

### Week 2 — Feedback Collection & Bug Fixes

#### Day 4-5 — Feedback Infrastructure
- [ ] **T3.1** 🟢 Add in-app NPS survey: modal after 7 days for new creators (score 0–10 + free text)
- [ ] **T3.2** 🟢 Create `Feedback` model: `userId`, `type` (NPS/BUG/FEATURE), `score?`, `body`, `page`, `createdAt`
- [ ] **T3.3** 🟢 Create feedback button in dashboard footer: floating "Give Feedback" button
- [ ] **T3.4** 🟢 Create `POST /api/feedback` endpoint
- [ ] **T3.5** 🟢 Create simple admin view: `app/admin/feedback/page.tsx` — table of all feedback

#### Day 6-7 — Bug Bash
- [ ] **T4.1** 🔴 Fix any P1 bugs found by beta creators (response within 24h)
- [ ] **T4.2** 🟢 Fix any UX friction reported by creators in first week
- [ ] **T4.3** 🟢 Performance audit: run Lighthouse on homepage, post page, dashboard — fix any <80 scores
- [ ] **T4.4** 🟢 Mobile audit: test all flows on mobile viewport — fix broken layouts
- [ ] **T4.5** 🟢 Write beta retrospective: what worked, what needs improvement before Phase 3

---

## 🎯 Beta Success Criteria

| Metric | Target |
|--------|--------|
| Creators onboarded | ≥ 10 |
| Creators who sent ≥1 campaign | ≥ 7 |
| Creators with ≥10 subscribers | ≥ 5 |
| NPS score | ≥ 30 |
| P1 bugs in core send flow | 0 |
| Creator-reported "would recommend" | ≥ 70% |

---

## 📋 Feedback Categories to Track

- **Onboarding friction**: Where do creators drop off?
- **Editor issues**: What formatting features are missing?
- **Email deliverability**: Any complaints about landing in spam?
- **Analytics gaps**: What data do creators want that isn't showing?
- **Missing features**: Top 3 requested features before paying

---


## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| P1 bug triage + fix (T4.1) | 🔴 Opus | Critical bug fixing under time pressure — requires judgment |
| Onboarding flow audit + fixes (T1.1–T1.5) | 🟢 Sonnet | QA walkthrough + UI fixes |
| Waitlist + invite system (T2.1–T2.5) | 🟢 Sonnet | CRUD for invite codes + sign-up gate |
| Feedback collection system (T3.1–T3.5) | 🟢 Sonnet | Standard model + API + admin table |
| UX fixes + performance audit (T4.2–T4.5) | 🟢 Sonnet | Lighthouse + mobile viewport fixes |

---

## ✅ Definition of Done

- [ ] 10 invite codes generated and distributed to target creators
- [ ] All invited creators can sign up, create publication, send campaign
- [ ] NPS survey collected from ≥7 creators
- [ ] All P1 bugs fixed within 24 hours of report
- [ ] Lighthouse scores: Homepage ≥90, Dashboard ≥80, Post page ≥85
- [ ] Beta retrospective document written
- [ ] Phase 3 priorities updated based on beta feedback
