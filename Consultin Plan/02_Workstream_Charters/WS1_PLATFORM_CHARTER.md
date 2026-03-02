# Workstream 1: Platform Foundation Charter

> **Interview Quick Reference** `[TPM] [AI ARCHITECT] [FOUNDER]`
> 
> **Scope:** Core infrastructure—authentication, database, newsletter ingestion, reading experience, Quick Read summaries. This is H1 (Horizon 1) work: defend and extend the core product.

---

## 1. Workstream Overview

| Attribute | Value |
|-----------|-------|
| **Workstream ID** | WS1 |
| **Name** | Platform Foundation |
| **Owner** | Founder (CTO responsibilities) |
| **Duration** | Month 1-6 (ongoing maintenance after) |
| **Investment** | 40% of total budget |
| **BCG Horizon** | H1 - Core Business |

### Objectives

1. Build production-ready platform foundation
2. Enable newsletter subscription and ingestion
3. Deliver Quick Read (AI summary) experience
4. Achieve 99.5% uptime SLA
5. Support 10K MAU by Month 6

---

## 2. Scope Definition

### In Scope ✅

| Component | Description | Priority |
|-----------|-------------|----------|
| **Authentication** | OAuth (Google, GitHub), email/password | P0 |
| **User Management** | Profiles, settings, preferences | P0 |
| **Newsletter Ingestion** | RSS/Email parsing, content extraction | P0 |
| **Reading Experience** | Article view, reading list, bookmarks | P0 |
| **Quick Read** | AI-powered 30-second summaries | P0 |
| **Database** | PostgreSQL setup, Prisma ORM | P0 |
| **Email System** | Transactional emails (Resend) | P1 |
| **Search** | Basic full-text search | P1 |
| **Analytics** | Basic usage tracking | P2 |

### Out of Scope ❌

| Component | Reason | Owner |
|-----------|--------|-------|
| AI Agents (Content Curator) | WS2 | WS2 Team |
| Job Matching | WS3 | WS3 Team |
| Marketplaces | WS4 | WS4 Team |
| Security Hardening | WS5 | WS5 Team |
| Marketing | WS6 | WS6 Team |

---

## 3. Key Deliverables

### Milestone 1: MVP Foundation (Month 1-2)

| Deliverable | Acceptance Criteria | Status |
|-------------|-------------------|--------|
| Auth System | Google OAuth working, session management | 🟡 |
| Database Schema | Core models deployed (User, Newsletter, Post) | 🟡 |
| Basic UI | Landing, login, dashboard pages | 🟡 |
| CI/CD Pipeline | GitHub Actions → Vercel auto-deploy | ✅ |

### Milestone 2: Core Experience (Month 3-4)

| Deliverable | Acceptance Criteria | Status |
|-------------|-------------------|--------|
| Newsletter Subscription | Users can add RSS feeds | 🔴 |
| Content Ingestion | Automated parsing, 95% accuracy | 🔴 |
| Reading View | Clean article rendering | 🔴 |
| Quick Read v1 | AI summary in <3 seconds | 🔴 |

### Milestone 3: Polish & Scale (Month 5-6)

| Deliverable | Acceptance Criteria | Status |
|-------------|-------------------|--------|
| Email Digests | Daily summary emails | 🔴 |
| Search | Full-text search working | 🔴 |
| Performance | <2s page load, 99.5% uptime | 🔴 |
| 10K MAU Support | Infrastructure tested | 🔴 |

---

## 4. Technical Architecture

### System Components

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    WS1: PLATFORM ARCHITECTURE                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   FRONTEND (Vercel)                                                         │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │  Next.js 15  │  React 19  │  TailwindCSS  │  shadcn/ui            │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                     │                                        │
│   API LAYER                         ▼                                        │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │  Next.js API Routes  │  NextAuth.js  │  Prisma ORM                 │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                     │                                        │
│   SERVICES                          ▼                                        │
│   ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐      │
│   │ Auth         │ │ Newsletter   │ │ Quick Read   │ │ Email        │      │
│   │ (NextAuth)   │ │ Ingestion    │ │ (AI Summary) │ │ (Resend)     │      │
│   └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘      │
│                                     │                                        │
│   DATA LAYER                        ▼                                        │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │  PostgreSQL (Supabase → Azure)  │  Prisma ORM  │  Redis (future)   │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Data Model (Core Entities)

```
User
├── id, email, name, image
├── subscriptions[] → Newsletter
├── readingList[] → Post
└── settings → UserSettings

Newsletter
├── id, title, url, rssUrl
├── posts[] → Post
└── subscribers[] → User

Post
├── id, title, content, publishedAt
├── newsletter → Newsletter
├── quickRead → QuickReadSummary
└── readers[] → User

QuickReadSummary
├── id, postId
├── summary, keyPoints[], readTime
└── aiProvider, tokensUsed
```

---

## 5. Timeline

### Gantt View

```
Month:    1         2         3         4         5         6
          ├─────────┼─────────┼─────────┼─────────┼─────────┤
Auth      ████████░░                                        
Database  ████████████░░                                    
UI/UX        ░░████████████░░                              
Ingestion       ░░░░████████████░░                         
Quick Read           ░░░░████████████░░                    
Email                     ░░░░░░████████░░                 
Search                         ░░░░████████░░              
Scale/QA                            ░░░░████████████

█ = Active Development    ░ = Planning/Support
```

### Key Dates

| Milestone | Date | Gate |
|-----------|------|------|
| Auth + DB Complete | Month 2 | G1 |
| Core Reading Experience | Month 4 | G2 |
| Quick Read Live | Month 5 | G2.5 |
| Platform Ready for Scale | Month 6 | G3 |

---

## 6. Resource Requirements

### Team

| Role | Allocation | Months | Cost |
|------|------------|--------|------|
| Founder (Full-stack) | 100% | 1-6 | Equity |
| Designer (Contractor) | 25% | 2-4 | $5K |
| Engineer (Hire) | 100% | 4-6 | $30K |
| **Total** | | | **$35K** |

### Infrastructure

| Service | Monthly Cost | 6-Month Total |
|---------|--------------|---------------|
| Vercel Pro | $20 | $120 |
| Database (Supabase/Neon) | $25 | $150 |
| Resend (Email) | $25 | $150 |
| AI API (Quick Read) | $50 | $300 |
| Monitoring | $10 | $60 |
| **Total** | **$130** | **$780** |

---

## 7. Dependencies

### Upstream (What WS1 Needs)

| Dependency | Owner | Status |
|------------|-------|--------|
| Azure account setup | Founder | ✅ Ready |
| Domain registration | Founder | 🟡 Pending |
| Design system | Designer | 🔴 Not Started |

### Downstream (What Depends on WS1)

| Workstream | Dependency | Blocker? |
|------------|------------|----------|
| WS2 (AI Agents) | Auth, Database | Yes |
| WS3 (Career) | User profiles | Yes |
| WS4 (Marketplaces) | Auth, Payments | Yes |
| WS5 (Security) | Core platform | Yes |
| WS6 (Growth) | Analytics | Partial |

---

## 8. Risks & Mitigations

| Risk | Probability | Impact | Mitigation | Owner |
|------|-------------|--------|------------|-------|
| Newsletter parsing fails | Medium | High | Multiple parsers, fallback to raw | Founder |
| AI summary quality poor | Medium | High | Prompt engineering, user feedback | Founder |
| Database scale limits | Low | High | Start with Supabase, migrate later | Founder |
| Single point of failure | High | Critical | Documentation, hire early | Founder |

---

## 9. Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| **MAU** | 10,000 | Analytics |
| **Uptime** | 99.5% | Monitoring |
| **Page Load** | <2 seconds | Lighthouse |
| **Quick Read Accuracy** | 4.0+ rating | User feedback |
| **Newsletters Ingested** | 1,000+ | Database |
| **Daily Active Users** | 1,000 | Analytics |

---

## 10. RACI Matrix

| Activity | Founder | Designer | Engineer |
|----------|---------|----------|----------|
| Architecture | A/R | I | C |
| Database Design | A/R | - | C |
| UI Implementation | C | A/R | R |
| API Development | A/R | - | R |
| Testing | A | - | R |
| Deployment | A/R | I | C |

**R** = Responsible, **A** = Accountable, **C** = Consulted, **I** = Informed

---

## 11. Interview Talking Points

### For TPM/Program Management:
- "Defined clear scope with in/out boundaries—prevented scope creep"
- "Used milestone-based delivery with gate reviews for go/no-go"
- "Mapped dependencies across 6 workstreams—WS1 is foundation for all"

### For Technical Questions:
- "Next.js + Prisma + PostgreSQL for type-safe full-stack"
- "Quick Read uses GPT-3.5 with 95% cache hit rate"
- "Designed for horizontal scaling—stateless API, managed database"

### For Resource Planning:
- "$35K people cost, $780 infrastructure for 6 months"
- "Started solo, hired engineer at Month 4 for velocity"
- "Contractor model for design kept fixed costs low"

---

**Next:** [WS2_AI_AGENTS_CHARTER.md](./WS2_AI_AGENTS_CHARTER.md) | **Back:** [../01_Strategy/TARGET_OPERATING_MODEL.md](../01_Strategy/TARGET_OPERATING_MODEL.md)
