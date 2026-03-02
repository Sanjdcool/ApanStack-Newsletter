# Workstream 4: Marketplaces Charter

> **Interview Quick Reference** `[FOUNDER] [AI PM] [CONSULTANT]`
> 
> **Scope:** Two-sided marketplaces—Mentor Marketplace (connect professionals) and Project Marketplace (freelance work). H3 (Horizon 3) bets on future growth.

---

## 1. Workstream Overview

| Attribute | Value |
|-----------|-------|
| **Workstream ID** | WS4 |
| **Name** | Marketplaces |
| **Owner** | PM / Founder |
| **Duration** | Month 12-24 |
| **Investment** | 25% of total budget |
| **BCG Horizon** | H3 - Future Options |

### Strategic Vision

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    MARKETPLACE VISION                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   TODAY: Newsletter Reading Platform                                        │
│   ────────────────────────────────                                          │
│   User reads newsletters → Gets AI summaries → Finds jobs                   │
│                                                                              │
│   TOMORROW: Professional Growth Platform                                    │
│   ──────────────────────────────────────                                    │
│   User reads → Learns → Gets mentored → Finds work → Grows career           │
│                                                                              │
│   MARKETPLACE FLYWHEEL:                                                     │
│                                                                              │
│            Readers                                                          │
│               │                                                              │
│               ▼                                                              │
│        ┌─────────────┐           ┌─────────────┐                            │
│        │   Mentors   │◄─────────►│   Projects  │                            │
│        │ Marketplace │           │ Marketplace │                            │
│        └─────────────┘           └─────────────┘                            │
│               │                         │                                    │
│               └─────────┬───────────────┘                                    │
│                         ▼                                                    │
│                   Platform Revenue                                           │
│                   (20% commission)                                           │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Marketplace 1: Mentor Marketplace

### Concept

| Attribute | Description |
|-----------|-------------|
| **What** | 1-on-1 mentorship sessions between professionals |
| **Who** | Mentors: Industry experts, Mentees: Career growers |
| **How** | Book sessions, video calls, async Q&A |
| **Revenue** | 20% commission on session fees |

### User Personas

| Persona | Need | Value Prop |
|---------|------|------------|
| **Mentee (Junior PM)** | Career guidance, resume review | Access to senior PMs, personalized advice |
| **Mentor (Senior PM)** | Side income, give back | Monetize expertise, flexible schedule |

### User Flow

```
MENTEE FLOW:
Browse Mentors → Filter (Industry, Skill) → View Profile → Book Session → Pay → Meet → Review

MENTOR FLOW:
Apply → Approved → Set Availability → Set Pricing → Accept Booking → Conduct Session → Get Paid
```

### Data Model

```
Mentor
├── userId (FK)
├── headline, bio, expertise[]
├── industries[], skills[]
├── yearsExperience, currentRole, currentCompany
├── sessionTypes[] (CAREER_ADVICE, RESUME_REVIEW, MOCK_INTERVIEW, STRATEGY)
├── pricing (per session, per hour)
├── availability (calendar integration)
├── rating, reviewCount
├── totalSessions, earnings
├── isVerified, isFeatured
└── status (PENDING, APPROVED, SUSPENDED)

MentorSession
├── id, mentorId, menteeId
├── sessionType, duration
├── scheduledAt, meetingUrl
├── price, platformFee (20%)
├── status (SCHEDULED, COMPLETED, CANCELLED, NO_SHOW)
├── menteeNotes, mentorNotes
└── rating, review

MentorReview
├── sessionId, menteeId, mentorId
├── rating (1-5), review
└── isPublic
```

### Pricing Strategy

| Session Type | Duration | Suggested Price | Platform Fee |
|--------------|----------|-----------------|--------------|
| Career Chat | 30 min | $50 | $10 |
| Resume Review | 45 min | $75 | $15 |
| Mock Interview | 60 min | $100 | $20 |
| Strategy Session | 60 min | $150 | $30 |

---

## 3. Marketplace 2: Project Marketplace

### Concept

| Attribute | Description |
|-----------|-------------|
| **What** | Short-term freelance projects posted by companies |
| **Who** | Clients: Companies, Freelancers: Letterstack users |
| **How** | Post project → Get proposals → Hire → Deliver → Pay |
| **Revenue** | 15% commission on project value |

### Project Types

| Category | Examples | Avg Value |
|----------|----------|-----------|
| **Content** | Newsletter writing, blog posts | $500-2K |
| **Strategy** | Market research, competitor analysis | $2K-5K |
| **Design** | Newsletter templates, branding | $1K-3K |
| **Technical** | Automation, integrations | $2K-10K |

### User Flow

```
CLIENT FLOW:
Post Project → Describe Scope → Set Budget → Review Proposals → Hire → Milestone Payments → Complete

FREELANCER FLOW:
Browse Projects → Submit Proposal → Get Hired → Deliver Work → Get Paid
```

### Data Model

```
Project
├── id, clientId (FK)
├── title, description, requirements[]
├── category, skills[]
├── budgetMin, budgetMax, budgetType (FIXED, HOURLY)
├── duration, deadline
├── status (OPEN, IN_PROGRESS, COMPLETED, CANCELLED)
├── proposalCount, viewCount
└── isFeatured

Proposal
├── id, projectId, freelancerId
├── coverLetter, proposedPrice, deliveryTime
├── status (PENDING, SHORTLISTED, ACCEPTED, REJECTED)
└── submittedAt

Contract
├── id, projectId, clientId, freelancerId
├── agreedPrice, milestones[]
├── startDate, endDate
├── status (ACTIVE, PAUSED, COMPLETED, DISPUTED)
└── platformFee (15%)

Milestone
├── contractId, title, description
├── amount, dueDate
├── status (PENDING, IN_PROGRESS, SUBMITTED, APPROVED, PAID)
└── deliverables[]
```

---

## 4. Platform Trust & Safety

### Verification System

| Level | Requirements | Badge |
|-------|--------------|-------|
| **Basic** | Email verified, profile complete | ✓ |
| **Verified** | LinkedIn connected, ID check | ✓✓ |
| **Pro** | 5+ reviews, 4.5+ rating | ⭐ |

### Payment Protection

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    ESCROW PAYMENT FLOW                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   1. Client funds milestone → Held in escrow (Razorpay/Stripe)              │
│   2. Freelancer completes work → Submits for review                         │
│   3. Client approves → Funds released (minus 15% fee)                       │
│   4. Dispute? → Platform arbitration → Resolution                           │
│                                                                              │
│   TIMELINE: 14-day auto-approval if client doesn't respond                  │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Deliverables & Timeline

### Phase 1: Mentor Marketplace MVP (Month 12-16)

| Deliverable | Acceptance Criteria | Status |
|-------------|-------------------|--------|
| Mentor Profiles | Apply, approve, display | 🔴 |
| Session Booking | Calendar, Calendly-like UX | 🔴 |
| Payment Integration | Razorpay/Stripe connect | 🔴 |
| Video Integration | Zoom/Meet links | 🔴 |
| Reviews System | Rate and review mentors | 🔴 |

### Phase 2: Project Marketplace MVP (Month 16-20)

| Deliverable | Acceptance Criteria | Status |
|-------------|-------------------|--------|
| Project Posting | Client can post jobs | 🔴 |
| Proposal System | Freelancers can apply | 🔴 |
| Escrow Payments | Milestone-based | 🔴 |
| Contract Management | Track progress | 🔴 |
| Dispute Resolution | Basic arbitration | 🔴 |

### Phase 3: Scale & Optimize (Month 20-24)

| Deliverable | Acceptance Criteria | Status |
|-------------|-------------------|--------|
| AI Matching | Match freelancers to projects | 🔴 |
| Featured Listings | Paid promotion | 🔴 |
| Analytics Dashboard | Earnings, performance | 🔴 |
| Mobile App | iOS/Android (future) | 🔴 |

---

## 6. Revenue Projections

### Mentor Marketplace

| Month | Active Mentors | Sessions/Mo | Avg Price | GMV | Revenue (20%) |
|-------|---------------|-------------|-----------|-----|---------------|
| 16 | 20 | 40 | $75 | $3,000 | $600 |
| 20 | 100 | 300 | $80 | $24,000 | $4,800 |
| 24 | 300 | 1,000 | $85 | $85,000 | $17,000 |

### Project Marketplace

| Month | Active Projects | Completed | Avg Value | GMV | Revenue (15%) |
|-------|-----------------|-----------|-----------|-----|---------------|
| 20 | 10 | 5 | $2,000 | $10,000 | $1,500 |
| 24 | 50 | 30 | $3,000 | $90,000 | $13,500 |

### Combined Revenue

| Month | Mentor Rev | Project Rev | Total |
|-------|------------|-------------|-------|
| 16 | $600 | $0 | $600 |
| 20 | $4,800 | $1,500 | $6,300 |
| 24 | $17,000 | $13,500 | **$30,500/mo** |

---

## 7. Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Mentor Signups** | 300 by Month 24 | Database |
| **Session Completion** | 85%+ | Tracking |
| **Mentor Rating** | 4.5+ average | Reviews |
| **Project Post Rate** | 50/month by M24 | Database |
| **Freelancer Success** | 60% hired rate | Tracking |
| **GMV** | $175K/month by M24 | Payments |

---

## 8. Risks & Mitigations

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Low supply (mentors) | High | Critical | Recruit aggressively, lower barrier |
| Low demand (mentees) | Medium | High | Content marketing, email campaigns |
| Payment disputes | Medium | High | Clear policies, escrow, arbitration |
| Quality issues | Medium | High | Verification, reviews, suspension |
| Competition (Topmate, etc) | High | Medium | Integration with newsletters, niche focus |

---

## 9. Interview Talking Points

### For Marketplace Questions:
- "Two-sided marketplace with 20%/15% take rates—industry standard"
- "Chicken-and-egg: Seed mentor supply first, then drive demand"
- "Escrow payments with 14-day auto-approval protects both sides"

### For Revenue Questions:
- "GMV target: $175K/month by Month 24, $30K platform revenue"
- "Mentor marketplace higher margin (20%) than project (15%)"
- "CAC offset: Users already on platform from newsletter reading"

### For Product Questions:
- "Trust & safety: 3-tier verification, reviews, dispute resolution"
- "AI matching for projects uses same Job Matcher infrastructure"
- "Calendar integration for seamless booking experience"

---

**Next:** [WS5_SECURITY_CHARTER.md](./WS5_SECURITY_CHARTER.md) | **Back:** [WS3_CAREER_SERVICES_CHARTER.md](./WS3_CAREER_SERVICES_CHARTER.md)
