# Target Operating Model (TOM)

> **Interview Quick Reference** `[CONSULTANT] [TPM] [AI ARCHITECT]`
> 
> **Key Insight:** Evolve from solo founder to 6-person cross-functional team by Month 18, with clear roles, agile processes, and automated DevOps. The TOM balances speed with scalability.

---

## 1. Operating Model Evolution

### Phase Progression

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    OPERATING MODEL EVOLUTION                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   PHASE 1: FOUNDER                 PHASE 2: CORE TEAM                       │
│   (Month 1-6)                      (Month 7-12)                             │
│   ┌─────────────┐                  ┌─────────────────────┐                  │
│   │  Founder    │                  │ Founder (CEO/CTO)   │                  │
│   │  (All Hats) │                  ├─────────────────────┤                  │
│   └─────────────┘                  │ Engineer │ Designer │                  │
│                                    └─────────────────────┘                  │
│                                                                              │
│   PHASE 3: SCALE TEAM              PHASE 4: GROWTH TEAM                     │
│   (Month 13-18)                    (Month 19-24)                            │
│   ┌─────────────────────────────┐  ┌───────────────────────────────────┐   │
│   │     Founder (CEO)           │  │       Founder (CEO)               │   │
│   ├─────────────────────────────┤  ├───────────────────────────────────┤   │
│   │ CTO    │ PM     │ Designer  │  │ CTO     │ PM      │ Head of Growth│   │
│   ├────────┴────────┴───────────┤  ├─────────┴─────────┴───────────────┤   │
│   │ 2x Engineers │ Contractor   │  │ 3x Engineers │ Designer │ DevOps  │   │
│   └─────────────────────────────┘  └───────────────────────────────────┘   │
│                                                                              │
│   Headcount: 1 → 3 → 5 → 7-8                                                │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Future State Organization

### Target Team Structure (Month 18)

| Role | FTE | Responsibilities | Hire Timeline |
|------|-----|-----------------|---------------|
| **Founder/CEO** | 1.0 | Vision, strategy, fundraising | Existing |
| **CTO** | 1.0 | Architecture, AI systems, tech decisions | Month 9 |
| **Product Manager** | 1.0 | Roadmap, user research, prioritization | Month 7 |
| **Full-Stack Engineer** | 2.0 | Feature development, bug fixes | Month 4, 10 |
| **DevOps/SRE** | 0.5 | Infrastructure, CI/CD, monitoring | Month 12 (part-time) |
| **Designer** | 0.5 | UI/UX, brand, user testing | Month 6 (contractor) |
| **Growth Marketer** | 0.5 | SEO, content, acquisition | Month 14 (part-time) |
| **Total** | **6.5** | | |

### Org Chart (Month 18)

```
                    ┌──────────────┐
                    │   Founder    │
                    │   CEO        │
                    └──────┬───────┘
                           │
          ┌────────────────┼────────────────┐
          │                │                │
    ┌─────┴─────┐    ┌─────┴─────┐    ┌─────┴─────┐
    │    CTO    │    │    PM     │    │  Growth   │
    │           │    │           │    │ (0.5 FTE) │
    └─────┬─────┘    └───────────┘    └───────────┘
          │
    ┌─────┴─────────────┐
    │                   │
┌───┴───┐         ┌─────┴─────┐
│ Eng 1 │         │   Eng 2   │
│       │         │ + DevOps  │
└───────┘         └───────────┘
```

---

## 3. Capability Model

### Core Capabilities Required

| Capability | Current State | Target State | Gap |
|------------|--------------|--------------|-----|
| **Frontend Development** | Strong (Next.js) | Expert | Low |
| **Backend Development** | Strong (Node.js) | Expert | Low |
| **AI/ML Engineering** | Medium (API usage) | Strong (fine-tuning) | Medium |
| **DevOps/SRE** | Basic (Vercel) | Advanced (Azure) | High |
| **Product Management** | Founder-led | Dedicated PM | High |
| **Design** | Minimal | Professional UX | High |
| **Growth Marketing** | None | Data-driven | Critical |
| **Security** | Basic | SOC 2 ready | Medium |

### Capability Development Plan

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    CAPABILITY ROADMAP                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   Q1 (M1-3): FOUNDATION                                                     │
│   ├── Hire: Designer (contractor)                                           │
│   ├── Build: CI/CD pipeline                                                 │
│   └── Learn: Advanced Azure, monitoring                                     │
│                                                                              │
│   Q2 (M4-6): CORE TEAM                                                      │
│   ├── Hire: First engineer                                                  │
│   ├── Build: Automated testing                                              │
│   └── Learn: Security best practices                                        │
│                                                                              │
│   Q3 (M7-9): SPECIALIZATION                                                 │
│   ├── Hire: PM, CTO candidate                                               │
│   ├── Build: Feature flags, A/B testing                                     │
│   └── Learn: ML fine-tuning                                                 │
│                                                                              │
│   Q4 (M10-12): SCALE                                                        │
│   ├── Hire: Second engineer, DevOps                                         │
│   ├── Build: Observability stack                                            │
│   └── Process: Sprint ceremonies, OKRs                                      │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Process Model

### Development Process

| Process | Current | Target | Tool |
|---------|---------|--------|------|
| **Sprint Planning** | Ad-hoc | 2-week sprints | Linear/Jira |
| **Code Review** | Self-review | PR reviews mandatory | GitHub |
| **Testing** | Manual | 80% coverage, CI | Jest, Playwright |
| **Deployment** | Manual push | Automated CI/CD | GitHub Actions |
| **Monitoring** | Basic Vercel | Full observability | Azure Monitor |
| **Incidents** | Reactive | On-call rotation | PagerDuty |

### Meeting Cadence

| Meeting | Frequency | Participants | Duration |
|---------|-----------|--------------|----------|
| **Daily Standup** | Daily | All team | 15 min |
| **Sprint Planning** | Bi-weekly | PM, Eng | 1 hour |
| **Sprint Retro** | Bi-weekly | All team | 45 min |
| **Product Review** | Weekly | Founder, PM | 30 min |
| **Architecture Review** | Monthly | CTO, Eng | 1 hour |
| **All Hands** | Monthly | Everyone | 30 min |

---

## 5. Technology Operating Model

### System Architecture (Future State)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    TARGET ARCHITECTURE                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   USER LAYER                                                                │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │  Web App (Vercel)  │  Mobile (Future)  │  Email Digest             │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                     │                                        │
│   API LAYER                         ▼                                        │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │  Next.js API Routes  │  Edge Functions  │  WebSockets (Future)     │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                     │                                        │
│   SERVICE LAYER                     ▼                                        │
│   ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐      │
│   │ Auth Service │ │ AI Service   │ │ Job Service  │ │ Email Service│      │
│   │ (NextAuth)   │ │ (BYOK)       │ │ (Matcher)    │ │ (Resend)     │      │
│   └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘      │
│                                     │                                        │
│   DATA LAYER                        ▼                                        │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │  PostgreSQL (Azure)  │  Redis (Cache)  │  Blob Storage (Media)     │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### DevOps Pipeline

```
Code → PR → Review → CI Tests → Staging → Manual QA → Production
  │         │          │           │           │           │
  └─ Lint   └─ 2 approvals └─ 80%+ coverage └─ Auto-deploy └─ Canary
```

---

## 6. Governance Model

### Decision Rights (RAPID Framework)

| Decision Type | Recommend | Agree | Perform | Input | Decide |
|---------------|-----------|-------|---------|-------|--------|
| **Product Features** | PM | Eng | Eng | Users | Founder |
| **Architecture** | CTO | PM | Eng | - | CTO |
| **Hiring** | Lead | Team | HR | Team | Founder |
| **Pricing** | PM | CTO | Marketing | Users | Founder |
| **Security** | CTO | - | DevOps | - | CTO |
| **Partnerships** | PM | CTO | BD | - | Founder |

### Escalation Path

```
Issue → Team Lead → CTO/PM → Founder → Board (if exists)
  │         │           │         │
  │         │           │         └── Strategic decisions
  │         │           └── Cross-functional conflicts
  │         └── Technical/Product decisions
  └── Day-to-day operations
```

---

## 7. Interview Talking Points

### For Operating Model Questions:
- "Designed TOM to scale from 1 to 7 FTE over 18 months"
- "Used McKinsey 7S to align people, process, and technology"
- "Defined clear decision rights using RAPID framework"

### For Team Structure Questions:
- "Prioritized PM and CTO hires before expanding engineering"
- "Used contractors for design and DevOps to stay lean"
- "Each phase unlocks only after hitting gate criteria"

### For Process Questions:
- "Moving from ad-hoc to 2-week sprint cadence with retros"
- "Target: 80% test coverage, mandatory PR reviews, CI/CD"
- "Observability stack: Azure Monitor + Sentry + custom dashboards"

### For Architecture Questions:
- "Service-oriented architecture with clear boundaries"
- "BYOK abstraction layer supports 4+ AI providers"
- "Designed for horizontal scaling on Azure Container Apps"

---

**Next:** [../02_Workstream_Charters/WS1_PLATFORM_CHARTER.md](../02_Workstream_Charters/WS1_PLATFORM_CHARTER.md) | **Back:** [COMPETITIVE_LANDSCAPE.md](./COMPETITIVE_LANDSCAPE.md)
