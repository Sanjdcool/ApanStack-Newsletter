# Workstream 3: Career Services Charter

> **Interview Quick Reference** `[AI PM] [TPM] [FOUNDER]`
> 
> **Scope:** Job seeker features—profile builder, job matching, application tracking, alerts. This transforms Letterstack from a reading app into a career platform. H2 (Horizon 2) work.

---

## 1. Workstream Overview

| Attribute | Value |
|-----------|-------|
| **Workstream ID** | WS3 |
| **Name** | Career Services |
| **Owner** | PM (or Founder) |
| **Duration** | Month 7-14 |
| **Investment** | 15% of total budget |
| **BCG Horizon** | H2 - Emerging Business |

### Strategic Rationale

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    WHY CAREER SERVICES?                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   1. DIFFERENTIATION                                                        │
│      No other newsletter platform has job matching                          │
│                                                                              │
│   2. MONETIZATION                                                           │
│      B2B revenue: $50-200 per job listing                                   │
│      Higher margin than consumer subscriptions                              │
│                                                                              │
│   3. DATA SYNERGY                                                           │
│      Reading behavior → Industry interest → Better job matches             │
│      Creates unique data moat                                               │
│                                                                              │
│   4. USER VALUE                                                             │
│      "Find your next job through what you read"                            │
│      Solves real problem for professionals                                  │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Scope Definition

### In Scope ✅

| Feature | Description | Priority |
|---------|-------------|----------|
| **Job Seeker Profile** | Skills, experience, preferences | P0 |
| **Job Matching (AI)** | Powered by WS2 Job Matcher agent | P0 |
| **Job Listings Ingestion** | Aggregate from job boards | P0 |
| **Match Dashboard** | View, save, apply workflow | P0 |
| **Application Tracker** | Track applied jobs, statuses | P1 |
| **Job Alerts** | Email/push for new matches | P1 |
| **AI Cover Letter** | Generate cover letters (BYOK) | P2 |
| **Resume Builder** | Basic profile → resume export | P2 |

### Out of Scope ❌

| Feature | Reason | Future WS |
|---------|--------|-----------|
| Mentor Marketplace | WS4 scope | WS4 |
| Creator Job Boards | Creator features | WS4 |
| Full ATS Integration | Too complex for MVP | Future |

---

## 3. User Journey

### Job Seeker Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    JOB SEEKER USER JOURNEY                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   STEP 1: PROFILE CREATION                                                  │
│   ─────────────────────────                                                 │
│   User → Complete Profile → Add Skills → Set Preferences                    │
│                                                                              │
│   Profile Fields:                                                           │
│   • Current role, company, experience years                                 │
│   • Skills (tag-based, searchable)                                          │
│   • Industries of interest                                                  │
│   • Preferred job type (Full-time, Contract, Remote)                        │
│   • Salary expectations (min/max)                                           │
│   • Location preferences                                                    │
│                                                                              │
│   STEP 2: DISCOVERY                                                         │
│   ─────────────────                                                         │
│   System runs Job Matcher → Surfaces top matches                            │
│                                                                              │
│   Match Card:                                                               │
│   ┌─────────────────────────────────────────┐                               │
│   │ [LOGO] Senior PM at Stripe      87%     │                               │
│   │ Remote • $180-220K • Full-time          │                               │
│   │                                         │                               │
│   │ Why you match:                          │                               │
│   │ ✓ 5+ years PM experience                │                               │
│   │ ✓ Payments industry knowledge           │                               │
│   │ ✗ Missing: SQL (recommended)            │                               │
│   │                                         │                               │
│   │ [Save] [Apply] [Dismiss]                │                               │
│   └─────────────────────────────────────────┘                               │
│                                                                              │
│   STEP 3: ACTION                                                            │
│   ──────────────                                                            │
│   Save → Saved Jobs list                                                    │
│   Apply → External link OR AI Cover Letter → Track                          │
│   Dismiss → Removed, improves algorithm                                     │
│                                                                              │
│   STEP 4: TRACKING                                                          │
│   ────────────────                                                          │
│   Application Tracker:                                                      │
│   • Applied → Interviewing → Offer → Accepted/Rejected                      │
│   • Notes, reminders, follow-up dates                                       │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Data Model

### Core Entities

```
JobSeekerProfile
├── userId (FK)
├── headline, bio
├── currentRole, currentCompany
├── experienceYears
├── skills[] (tags)
├── industries[]
├── jobTypes[] (FULL_TIME, PART_TIME, CONTRACT, FREELANCE)
├── workModes[] (REMOTE, HYBRID, ONSITE)
├── location, willingToRelocate
├── salaryMin, salaryMax, salaryCurrency
├── availability (IMMEDIATELY, 2_WEEKS, 1_MONTH, EXPLORING)
├── openToOffers (boolean)
└── profileCompleteness (0-100)

JobListing
├── id, source (MANUAL, LINKEDIN, INDEED, HIRED)
├── title, company, companyLogo
├── description, requirements[]
├── skills[] (extracted)
├── industry, location, workMode
├── jobType, experienceLevel
├── salaryMin, salaryMax
├── applicationUrl
├── postedAt, expiresAt
└── isActive, isFeatured

JobMatch (from WS2)
├── userId, jobId
├── overallScore (0-100)
├── [factor scores]
├── matchReasons[], skillGaps[], actionItems[]
└── status (NEW, VIEWED, SAVED, APPLIED, DISMISSED)

JobApplication
├── userId, jobId
├── status (APPLIED, SCREENING, INTERVIEWING, OFFER, REJECTED, WITHDRAWN)
├── appliedAt, lastUpdated
├── coverLetter (AI-generated)
├── notes[]
├── nextAction, nextActionDate
└── outcome
```

---

## 5. Job Aggregation Strategy

### Sources

| Source | Method | Volume | Priority |
|--------|--------|--------|----------|
| **Manual Posting** | Employers post directly | Low | P0 |
| **LinkedIn Jobs API** | Official API (paid) | High | P1 |
| **Indeed API** | RSS feeds | High | P1 |
| **Hired** | Partnership | Medium | P2 |
| **Newsletter Sponsors** | Extract from newsletters | Medium | P2 |

### Ingestion Pipeline

```
Source → Fetch → Parse → Normalize → Dedupe → Store → Index → Match
  │         │        │         │          │        │       │       │
  └ Cron    └ API    └ NLP     └ Schema   └ Hash   └ DB    └ Search └ AI
```

---

## 6. Deliverables & Timeline

### Phase 1: Profile & Foundation (Month 7-9)

| Deliverable | Acceptance Criteria | Owner |
|-------------|-------------------|-------|
| Job Seeker Profile UI | Complete form, 80%+ completion | Eng |
| Profile Data Model | Schema deployed, validated | Eng |
| Skills Taxonomy | 500+ skills, searchable | PM |
| Profile → Match Integration | Pass profile to WS2 | Eng |

### Phase 2: Job Listings (Month 9-11)

| Deliverable | Acceptance Criteria | Owner |
|-------------|-------------------|-------|
| Manual Job Posting | Admin can add jobs | Eng |
| LinkedIn Integration | API connected, syncing | Eng |
| Job Listing UI | Browse, filter, search | Eng |
| Match Dashboard | View matches, 3 actions | Eng |

### Phase 3: Application & Alerts (Month 11-14)

| Deliverable | Acceptance Criteria | Owner |
|-------------|-------------------|-------|
| Application Tracker | Status flow, notes | Eng |
| Job Alerts | Email digest, preferences | Eng |
| AI Cover Letter | BYOK integration | Eng |
| Analytics | Match quality tracking | PM |

---

## 7. Revenue Model

### B2B Job Listings

| Tier | Price | Features |
|------|-------|----------|
| **Basic** | $50 | 30-day listing, basic analytics |
| **Featured** | $100 | 30-day, priority placement, logo |
| **Premium** | $200 | 60-day, featured, candidate reach-out |
| **Enterprise** | Custom | Unlimited, ATS integration, dedicated support |

### Revenue Projections

| Month | Listings | Avg Price | Revenue |
|-------|----------|-----------|---------|
| 12 | 20 | $75 | $1,500 |
| 18 | 100 | $100 | $10,000 |
| 24 | 500 | $120 | $60,000 |

---

## 8. Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Profile Completion** | 70%+ users complete | Analytics |
| **Match Engagement** | 30% view rate | Click tracking |
| **Save Rate** | 10% of matches | Actions |
| **Apply Rate** | 5% of matches | Actions |
| **Job Listings** | 500 by Month 18 | Database |
| **NPS (Job Seekers)** | 40+ | Survey |

---

## 9. Risks & Mitigations

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Low job inventory | High | High | Partner with job boards, manual sourcing |
| Poor match quality | Medium | High | User feedback, algorithm tuning |
| Low profile completion | Medium | Medium | Gamification, LinkedIn import |
| Employers don't pay | Medium | High | Start free, prove ROI first |

---

## 10. Interview Talking Points

### For Product Questions:
- "Built job matching into newsletter platform—unique positioning"
- "B2B monetization (job listings) more scalable than B2C subscriptions"
- "User journey: Profile → Match → Save → Apply → Track"

### For Technical Questions:
- "Job aggregation pipeline: Fetch → Parse → Normalize → Dedupe → Match"
- "Skills taxonomy with 500+ tags for accurate matching"
- "AI Cover Letter uses BYOK—zero cost to platform"

### For Business Questions:
- "Revenue model: $50-200 per listing, $60K/month by Month 24"
- "Differentiation: No other newsletter platform has career services"
- "Data moat: Reading behavior predicts industry interest"

---

**Next:** [WS4_MARKETPLACES_CHARTER.md](./WS4_MARKETPLACES_CHARTER.md) | **Back:** [WS2_AI_AGENTS_CHARTER.md](./WS2_AI_AGENTS_CHARTER.md)
