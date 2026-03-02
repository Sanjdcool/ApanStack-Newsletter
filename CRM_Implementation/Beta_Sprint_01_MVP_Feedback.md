# Beta Sprint 1: MVP Feedback & Iteration

> **Timing**: After Phase 2 completion (Sprint 12) | **Duration**: 2 weeks  
> **Goal**: Deploy CRM + Social Marketing MVP to 5–10 beta users, collect structured feedback, fix critical bugs, and reprioritize Phase 3–4 features based on real usage data  
> **Status**: `NOT_STARTED`

---

## 📋 Checklist

### Week 1: Deploy & Onboard
- [ ] **B1.1** Deploy to staging/beta environment (Docker Compose on cloud VM)
- [ ] **B1.2** Create 5–10 beta user accounts across 2–3 organizations
- [ ] **B1.3** Prepare onboarding guide (10-minute walkthrough doc)
- [ ] **B1.4** Set up feedback collection (Google Form / Typeform with structured questions)
- [ ] **B1.5** Set up error tracking (Sentry) and basic analytics (Plausible/PostHog)
- [ ] **B1.6** Daily check-in with beta users (brief WhatsApp/call)

### Week 2: Collect, Analyze, Fix
- [ ] **B2.1** Compile feedback into categorized list (critical bugs, UX friction, feature requests)
- [ ] **B2.2** Fix all P0 bugs (app-breaking issues)
- [ ] **B2.3** Fix top 5 UX friction points
- [ ] **B2.4** Create "What Users Actually Use" report (track feature usage via analytics)
- [ ] **B2.5** Reprioritize Phase 3–4 backlog based on feedback

---

## 📊 Feedback Framework

### Key Questions for Beta Users

| # | Question | What It Tells Us |
|:--|:--|:--|
| 1 | Which 3 features do you use most? | Feature priority validation |
| 2 | What frustrated you most? | UX debt identification |
| 3 | What's missing that you expected? | Gap analysis |
| 4 | Would you pay ₹999/month for this? | Pricing validation |
| 5 | Do you use BOTH CRM and Social features? | Integration value validation |
| 6 | How does this compare to your current tools? | Competitive positioning |

### Decision Gate

> **Critical Question**: Do users actually use BOTH CRM and Social?

| Outcome | Action |
|:--|:--|
| ✅ Users use both → demand integration | Proceed with Phase 3 (CRM-Social Bridge) as planned |
| ⚠️ Users mostly use CRM only | Strengthen CRM features in Phase 3, simplify social integration |
| ⚠️ Users mostly use Social only | Strengthen social features, add more publishing/analytics |
| ❌ Neither is sticky | Reassess product-market fit — consider pivot |

---

## ✅ Exit Criteria

| # | Criteria | Required? |
|:--|:--|:--|
| 1 | 0 P0 bugs remaining | ✅ Yes |
| 2 | Top 5 UX issues addressed | ✅ Yes |
| 3 | Feedback report compiled | ✅ Yes |
| 4 | Phase 3–4 backlog reprioritized | ✅ Yes |
| 5 | At least 3 users say "I would pay for this" | ✅ Yes |
| 6 | Beta users retained (still using after 2 weeks) | ✅ Yes |
