# 17 — RAID Log

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Review Cadence**: Weekly (during sprint planning)  
> **Status**: Living Document  
> **Prerequisite**: All planning documents (01-16)

---

## Table of Contents

1. [Risks](#1-risks)
2. [Assumptions](#2-assumptions)
3. [Issues](#3-issues)
4. [Dependencies](#4-dependencies)
5. [Decision Log](#5-decision-log)

---

## 1. Risks

### 1.1 Risk Matrix

```mermaid
quadrantChart
    title Risk Assessment Matrix
    x-axis Low Impact --> High Impact
    y-axis Low Probability --> High Probability
    quadrant-1 Mitigate Actively
    quadrant-2 Monitor Closely
    quadrant-3 Accept
    quadrant-4 Contingency Plan
    R1 Meta API Changes: [0.7, 0.8]
    R2 Solo Dev Burnout: [0.8, 0.6]
    R3 WA Policy Rejection: [0.6, 0.5]
    R4 OpenAI Cost Spike: [0.4, 0.4]
    R5 Data Breach: [0.9, 0.2]
    R6 Competitor Feature: [0.5, 0.7]
    R7 Payment Integration: [0.3, 0.3]
```

### 1.2 Risk Register

| ID | Risk | Probability | Impact | Severity | Mitigation | Owner | Status |
|:--|:--|:--:|:--:|:--:|:--|:--|:--:|
| **R1** | Meta changes WhatsApp Cloud API (breaking changes, new pricing) | High | High | 🔴 Critical | ACL pattern isolates API changes. Monitor Meta changelog. Maintain 2 API versions. | Eng | Open |
| **R2** | Solo developer burnout / slower velocity than planned | High | High | 🔴 Critical | Strict sprint scope. MVP-first mindset. Automate repetitive tasks. Take breaks. | Self | Open |
| **R3** | WhatsApp Business template rejection / account review delays | Medium | High | 🔴 Critical | Follow Meta template guidelines strictly. Pre-approve templates. Build email fallback channel. | Eng | Open |
| **R4** | OpenAI API costs exceed budget at scale | Medium | Medium | 🟡 High | Per-org daily budgets. GPT-4o-mini default. Prompt caching. Usage alerts at ₹200/day. | Eng | Open |
| **R5** | Data breach / security incident | Low | Critical | 🟡 High | Encryption at rest (AES-256), RLS, bcrypt, security headers, npm audit, penetration testing. | Eng | Open |
| **R6** | Competitor (AiSensy, Interakt) launches CRM features | High | Medium | 🟡 High | Differentiate on all-in-one value (CRM + WA + Social). Move fast on MVP. Build community. | Business | Open |
| **R7** | Razorpay integration/approval delays | Low | Medium | 🟢 Medium | Apply early (2+ weeks before needed). Have manual billing fallback. | Eng | Open |
| **R8** | PostgreSQL performance degrades at scale (>1M contacts) | Medium | Medium | 🟡 High | Cursor pagination, proper indexes, PgBouncer, table partitioning plan ready. | Eng | Open |
| **R9** | WhatsApp Quality Rating drops (affects message delivery) | Medium | High | 🔴 Critical | Opt-in enforcement, unsubscribe handling, template quality monitoring, sending frequency limits. | Eng | Open |
| **R10** | Scope creep — adding features before MVP is solid | High | Medium | 🟡 High | Strict feature freeze after sprint scope. Track in RAID log. Say "Phase 2" aggressively. | Self | Open |
| **R11** | Browser/device compatibility issues | Medium | Low | 🟢 Medium | Test on Chrome, Firefox, Safari, Edge. Mobile Chrome + Safari. Progressive enhancement. | Eng | Open |
| **R12** | Redis memory exhaustion | Low | Medium | 🟢 Medium | LRU eviction policy, TTL on all keys, maxmemory set, monitoring alert at 80%. | Eng | Open |

### 1.3 Risk Response Plan (Top 3)

#### R1: Meta API Breaking Changes

```mermaid
graph LR
    Detect["📡 Detect<br/>Subscribe to Meta<br/>Developer changelog"] --> Assess["🔍 Assess<br/>Breaking vs<br/>non-breaking?"]
    Assess -->|"Non-breaking"| Adapt["🔧 Adapt<br/>Update ACL mapper<br/>No domain changes"]
    Assess -->|"Breaking"| Plan["📋 Plan<br/>1. Update ACL layer<br/>2. Test with sandbox<br/>3. Deploy with feature flag"]
    Plan --> Migrate["🚀 Migrate<br/>within 30 days<br/>(Meta deprecation window)"]
    
    style Detect fill:#3b82f6,color:#fff
    style Assess fill:#f59e0b,color:#fff
    style Adapt fill:#22c55e,color:#fff
    style Plan fill:#8b5cf6,color:#fff
    style Migrate fill:#ef4444,color:#fff
```

#### R2: Solo Developer Burnout

| Prevention | Implementation |
|:--|:--|
| Sprint scope discipline | Max 8 story points per sprint (2 weeks) |
| Automation | CI/CD, code generation, database migrations |
| Time-boxing | Max 10 hours/day. 1 full day off/week. |
| Progress visibility | This planning doc set = morale boost |
| Early hire trigger | When MRR > ₹1L, hire first junior dev |

#### R9: WhatsApp Quality Rating

| Quality Factor | How We Protect It |
|:--|:--|
| User opt-in | Require explicit opt-in before first business message |
| Unsubscribe | Every template includes opt-out option |
| Report rate | Monitor blocks/reports per campaign, pause if > 0.1% |
| Sending frequency | Max 2 campaigns/week per contact (configurable) |
| Content quality | Template pre-review checklist, no spammy language |

---

## 2. Assumptions

### 2.1 Assumptions Register

| ID | Assumption | Category | Confidence | Validation Method | Impact if Wrong |
|:--|:--|:--|:--:|:--|:--|
| **A1** | Indian SMBs will pay ₹499-2,499/month for an all-in-one CRM+WA platform | Market | Medium | Customer interviews, beta signups, competitor pricing analysis | Pivot pricing model |
| **A2** | WhatsApp Cloud API will remain free for platform providers (costs only on per-conversation basis) | Technical | High | Meta documentation, no signals of change | Budget re-plan needed |
| **A3** | GPT-4o-mini pricing will remain stable or decrease | Technical | High | OpenAI pricing trend (historically decreasing) | Switch to open-source LLM |
| **A4** | A single developer can build MVP in 4 months | Resourcing | Medium | Based on sprint plan (8 × 2-week sprints) | Extend timeline, reduce scope |
| **A5** | 4 vCPU / 8 GB VPS is sufficient for 50 orgs | Technical | High | Based on similar Node.js apps, database sizing | Upgrade VPS earlier |
| **A6** | Target users have basic technical literacy (can scan QR, use WhatsApp Business) | User | High | India's WA adoption = 530M+ users | Add guided onboarding |
| **A7** | Hetzner will maintain current pricing | Infrastructure | High | Hetzner has stable pricing history | Migrate to DigitalOcean/Vultr |
| **A8** | React 19 + Vite ecosystem will remain stable for 2+ years | Technical | High | React is dominant, Vite is the standard build tool | Framework migration (unlikely) |
| **A9** | Multi-tenant RLS approach scales to 10K orgs on single DB | Technical | Medium | PostgreSQL RLS is well-tested but few benchmarks at scale | Shard by org or separate DBs |
| **A10** | Free tier (100 contacts) will drive organic signups and upgrades | Business | Medium | Freemium model works for SMB SaaS | Remove free tier, trial only |

### 2.2 Assumptions to Validate First (Pre-MVP)

```mermaid
graph TB
    A1["A1: SMBs will pay ₹499+"] -->|"Validate with"| V1["Landing page<br/>+ waitlist signups"]
    A4["A4: Solo dev = 4 months"] -->|"Validate with"| V4["Sprint 1 velocity<br/>(first 2 weeks)"]
    A6["A6: Users can onboard"] -->|"Validate with"| V6["Beta user testing<br/>(5 SMB owners)"]
    A10["A10: Free tier drives upgrades"] -->|"Validate with"| V10["Beta cohort<br/>conversion rate"]
    
    style A1 fill:#ef4444,color:#fff
    style A4 fill:#f59e0b,color:#fff
    style A6 fill:#3b82f6,color:#fff
    style A10 fill:#8b5cf6,color:#fff
```

---

## 3. Issues

### 3.1 Current Issues

| ID | Issue | Severity | Status | Discovered | Resolution | Target Date |
|:--|:--|:--:|:--:|:--|:--|:--|
| **I1** | No real WhatsApp Business Account yet (need Meta Business Verification) | 🔴 Blocker | Open | Planning | Apply for Meta Business verification. Use test number for development. | Before Sprint 4 |
| **I2** | No Razorpay account — KYC process takes 3-7 days | 🟡 Medium | Open | Planning | Apply during Sprint 1. Use test mode until approved. | Before Sprint 7 |
| **I3** | No domain name purchased yet | 🟢 Low | Open | Planning | Purchase domain on Cloudflare. Setup DNS. | Sprint 1 |
| **I4** | Need to decide: Hetzner India vs Hetzner Germany datacenter | 🟡 Medium | Open | Planning | Benchmark latency from target user locations. India preferred for data residency. | Sprint 1 |
| **I5** | AGPL-derived code from reference repos needs compliance tracking | 🟡 Medium | Open | Analysis | LICENSE-DEBT markers in code. Compliance rewrite guide exists. | Ongoing |

### 3.2 Resolved Issues

| ID | Issue | Resolution | Date |
|:--|:--|:--|:--|
| — | No resolved issues yet (project in planning phase) | — | — |

---

## 4. Dependencies

### 4.1 External Dependencies

```mermaid
graph TB
    subgraph Critical["🔴 Critical Path"]
        D1["Meta Business<br/>Verification"]
        D2["WhatsApp Cloud API<br/>Access"]
        D3["Meta App Review<br/>(IG/FB permissions)"]
    end
    
    subgraph Important["🟡 Important"]
        D4["Razorpay KYC<br/>Approval"]
        D5["OpenAI API Key<br/>(Tier 1+)"]
        D6["Resend Account<br/>+ Domain Verification"]
    end
    
    subgraph Nice["🟢 Nice-to-Have"]
        D7["Google OAuth<br/>Consent Screen Approval"]
        D8["SSL Certificate<br/>(Let's Encrypt auto)"]
    end
    
    D1 --> D2
    D2 --> D3

    style Critical fill:#ef4444,color:#fff
    style Important fill:#f59e0b,color:#fff
    style Nice fill:#22c55e,color:#fff
```

### 4.2 Dependency Register

| ID | Dependency | Type | Lead Time | Needed By | Status | Fallback |
|:--|:--|:--|:--:|:--|:--:|:--|
| **D1** | Meta Business Verification | External | 1-4 weeks | Sprint 3 | ⏳ Not started | Use test phone number |
| **D2** | WhatsApp Cloud API access | External (gated by D1) | 1 day after D1 | Sprint 4 | ⏳ Not started | Develop against mock API |
| **D3** | Meta App Review (IG/FB) | External | 2-5 business days | Sprint 6 | ⏳ Not started | Social features delayed to Phase 2 |
| **D4** | Razorpay KYC approval | External | 3-7 days | Sprint 7 | ⏳ Not started | Manual billing / bank transfer |
| **D5** | OpenAI API key (Tier 1) | External | Instant (self-serve) | Sprint 5 | ⏳ Not started | Use free tier (3 RPM) for testing |
| **D6** | Resend domain verification | External | 1-2 days (DNS) | Sprint 3 | ⏳ Not started | Use default sender |
| **D7** | Google OAuth consent | External | 1-3 weeks (review) | Sprint 2 | ⏳ Not started | Email-only auth for MVP |
| **D8** | Domain name + DNS | External | Instant | Sprint 1 | ⏳ Not started | Use IP address temporarily |

### 4.3 Internal Dependencies (Module Order)

```mermaid
graph LR
    S1["Sprint 1-2<br/>Auth + Base"] --> S3["Sprint 3<br/>CRM Core"]
    S3 --> S4["Sprint 4<br/>WhatsApp"]
    S3 --> S5["Sprint 5<br/>Deals + AI"]
    S4 --> S6["Sprint 6<br/>Campaign +<br/>Social"]
    S5 --> S6
    S6 --> S7["Sprint 7<br/>Automation +<br/>Billing"]
    S7 --> S8["Sprint 8<br/>Polish +<br/>Launch"]
    
    style S1 fill:#22c55e,color:#fff
    style S3 fill:#3b82f6,color:#fff
    style S4 fill:#8b5cf6,color:#fff
    style S5 fill:#f59e0b,color:#fff
    style S6 fill:#6366f1,color:#fff
    style S7 fill:#ef4444,color:#fff
    style S8 fill:#ec4899,color:#fff
```

### 4.4 Technology Dependencies

| Category | Package | Version | Risk Level | Alternative |
|:--|:--|:--:|:--:|:--|
| **Runtime** | Node.js | 20 LTS | 🟢 Low | — |
| **Framework (FE)** | React 19 + Vite 6 | — | 🟢 Low | — (SPA, no SSR dependency) |
| **Framework (BE)** | NestJS | 10 | 🟢 Low | Fastify + tRPC |
| **Database** | PostgreSQL | 16 | 🟢 Low | — |
| **ORM** | Prisma | 5 | 🟡 Medium | Drizzle ORM |
| **Cache** | Redis | 7 | 🟢 Low | — |
| **Queue** | BullMQ | 5 | 🟢 Low | pg-boss |
| **UI** | shadcn/ui | Latest | 🟢 Low | Radix UI directly |
| **State** | TanStack Query | 5 | 🟢 Low | SWR |
| **AI** | OpenAI SDK | 4 | 🟡 Medium | Anthropic, Groq |
| **Payment** | Razorpay | Latest | 🟢 Low | Cashfree, PayU |
| **Testing** | Vitest | 1 | 🟢 Low | Jest |

---

## 5. Decision Log

### 5.1 Architecture Decisions

| ID | Decision | Date | Rationale | Alternatives Considered |
|:--|:--|:--|:--|:--|
| **ADR-01** | Monorepo (pnpm workspaces) | 2026-02-14 | Shared types, single CI pipeline, atomic commits | Separate repos (rejected: too much overhead for solo dev) |
| **ADR-02** | React 19 + Vite 6 SPA | 2026-02-16 | SPA ideal for logged-in CRM, no SSR needed, fastest DX, uses existing 194-component prototype | Next.js 14 App Router (rejected: SSR unnecessary, hydration issues with interactive components) |
| **ADR-03** | NestJS over Express | 2026-02-14 | Modular architecture, dependency injection, decorators, built-in pipes/guards | Express (rejected: too unstructured), Fastify (rejected: less ecosystem) |
| **ADR-04** | PostgreSQL over MongoDB | 2026-02-14 | ACID, RLS for multi-tenancy, pgvector for AI, mature indexing | MongoDB (rejected: no RLS, harder aggregations) |
| **ADR-05** | BullMQ over pg-boss | 2026-02-14 | Battle-tested, better dashboard, rate limiting, Redis-based (already have Redis) | pg-boss (rejected: extra DB load), RabbitMQ (rejected: overkill) |
| **ADR-06** | shadcn/ui over Ant Design | 2026-02-14 | Own the design, copy-paste components, Radix accessibility, Tailwind-free option | Ant Design (rejected: heavy, opinionated), MUI (rejected: complex theming) |
| **ADR-07** | Hetzner over AWS/Vercel | 2026-02-14 | 70% cheaper, predictable billing, no vendor lock-in | AWS (rejected: cost), Vercel (rejected: can't run BullMQ/Redis) |
| **ADR-08** | RLS over application-level org filtering | 2026-02-14 | Defense-in-depth, impossible to bypass, database-enforced | App-level WHERE clauses (rejected: single bug = data leak) |
| **ADR-09** | Cursor pagination over offset | 2026-02-14 | O(1) vs O(n), no duplicate/skip issues, works with real-time updates | Offset (rejected: degrades at scale) |
| **ADR-10** | ACL pattern for integrations | 2026-02-14 | Isolates domain from external API changes, testable, swappable | Direct API calls (rejected: tight coupling) |

---

## 📎 Appendix

### A. RAID Summary

| Category | Total Items | Critical | Open |
|:--|:--:|:--:|:--:|
| **Risks** | 12 | 3 (R1, R2, R9) | 12 |
| **Assumptions** | 10 | 2 (A1, A4) | 10 |
| **Issues** | 5 | 1 (I1) | 5 |
| **Dependencies** | 8 | 3 (D1, D2, D3) | 8 |
| **Decisions** | 10 | — | — |
| **Total** | **45 items** | **9 critical** | **35 open** |

### B. Cross-Reference

| This Document | Referenced By |
|:--|:--|
| Risks → | Architecture Trade-offs (risk-informed decisions) |
| Dependencies → | Sprint planning (blocked items) |
| Decisions → | All architecture documents (rationale) |
| Assumptions → | Business plan (validation strategy) |
| Issues → | Sprint 1 backlog (blockers) |

---

> **Document Status**: Living Document (updated weekly)  
> **Interview Focal Points**: Risk mitigation approach (ACL for R1, budget controls for R4), ADR process (10 documented decisions with alternatives), dependency management (critical path visualization)  
> **Feeds Into**: Sprint planning, retrospectives, risk reviews
