# 12 — Architecture Trade-offs & Decision Log

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: Engineering, Architecture Review, Interviewers  
> **Status**: Complete  
> **Format**: Decision Records + Trade-off Analysis

---

## Table of Contents

1. [Decision Framework](#1-decision-framework)
2. [Technology Selection Decisions](#2-technology-selection-decisions)
3. [Architecture Decisions](#3-architecture-decisions)
4. [Build vs Buy Analysis](#4-build-vs-buy-analysis)
5. [CAP Theorem & Consistency Choices](#5-cap-theorem--consistency-choices)
6. [Trade-off Matrix](#6-trade-off-matrix)
7. [Constraint-Driven Decisions](#7-constraint-driven-decisions)
8. [What We'd Build Differently](#8-what-wed-build-differently)
9. [Interview Talking Points](#9-interview-talking-points)
10. [Cross-References](#10-cross-references)

---

## 1. Decision Framework

### Decision Criteria

| Factor | Weight | Description |
|:--|:--|:--|
| **Developer velocity** | High | Solo developer — speed matters most |
| **Ecosystem maturity** | High | Well-documented, community-supported |
| **Operational simplicity** | High | Minimal DevOps overhead |
| **Cost** | High | Bootstrap budget |
| **Scalability** | Medium | Must scale to 50K users, not 50M |
| **Type safety** | Medium | Prevent bugs at compile time |
| **Performance** | Medium | Good enough > optimal |
| **Flexibility** | Low | Avoid premature abstraction |

### Decision Record Format

Each decision follows: **Context → Options → Decision → Rationale → Consequences**.

---

## 2. Technology Selection Decisions

### ADR-001: Next.js 15 as Full-Stack Framework

| Aspect | Detail |
|:--|:--|
| **Context** | Need a full-stack framework for a content-heavy SaaS with SSR, API routes, and dynamic pages |
| **Options** | Next.js 15, Remix, SvelteKit, Nuxt 3, Express + React SPA |
| **Decision** | **Next.js 15 (App Router)** |
| **Rationale** | Largest ecosystem, React Server Components for performance, built-in API routes, Vercel/self-host flexibility, most hiring pool |
| **Trade-off** | App Router is newer (less stable edge cases), bundle size larger than Svelte |
| **Rejected** | Remix (smaller ecosystem), SvelteKit (smaller hiring pool), Express+React (more boilerplate) |

### ADR-002: PostgreSQL 16 over MongoDB

| Aspect | Detail |
|:--|:--|
| **Context** | Complex relational data — users, publications, posts, subscriptions, payments |
| **Options** | PostgreSQL 16, MongoDB 7, MySQL 8, PlanetScale |
| **Decision** | **PostgreSQL 16** |
| **Rationale** | Strong relational model for 47 tables with complex joins, ACID transactions for payments, Prisma ORM support, free self-hosted |
| **Trade-off** | Vertical scaling initially; schema migrations required |
| **Rejected** | MongoDB (relational data is a poor fit), MySQL (fewer features), PlanetScale (cost) |

### ADR-003: Prisma ORM over raw SQL

| Aspect | Detail |
|:--|:--|
| **Context** | Need type-safe database access with migration management |
| **Options** | Prisma, Drizzle, TypeORM, Kysely, raw SQL |
| **Decision** | **Prisma 6.1** |
| **Rationale** | Best TypeScript integration, schema-as-source-of-truth, auto-generation, migration system |
| **Trade-off** | Performance overhead on complex queries; Prisma Client bundle size; can't optimize all queries |
| **Mitigation** | Use `$queryRaw` for performance-critical queries |
| **Rejected** | Drizzle (less mature), TypeORM (weaker TS types), raw SQL (no migrations) |

### ADR-004: Tailwind CSS + Shadcn/ui

| Aspect | Detail |
|:--|:--|
| **Context** | Need consistent, accessible UI with fast development |
| **Options** | Shadcn/ui + Tailwind, Chakra UI, Material UI, Ant Design |
| **Decision** | **Shadcn/ui + Tailwind CSS 3.4 + Radix UI** |
| **Rationale** | Copy-paste components (own the code), Radix accessibility, Tailwind for utility-first styling, no runtime CSS-in-JS |
| **Trade-off** | More initial setup than MUI; maintaining component copies |
| **Rejected** | MUI (heavy runtime, opinionated), Chakra (less flexible), Ant (large bundle) |

### ADR-005: NextAuth v5 for Authentication

| Aspect | Detail |
|:--|:--|
| **Context** | Need OAuth + credentials auth with session management |
| **Options** | NextAuth v5, Clerk, Auth0, Lucia, custom JWT |
| **Decision** | **NextAuth v5 (beta)** |
| **Rationale** | Deep Next.js integration, free, supports Google/GitHub/credentials, Prisma adapter |
| **Trade-off** | v5 is beta (some API instability); limited MFA |
| **Risk accepted** | v5 beta is stable enough for our use case; can lock version |
| **Rejected** | Clerk (cost), Auth0 (cost at scale), custom (security risk) |

### ADR-006: BullMQ over Serverless Queues

| Aspect | Detail |
|:--|:--|
| **Context** | Need background job processing for email campaigns |
| **Options** | BullMQ + Redis, Inngest, QStash, pg-boss, cron jobs |
| **Decision** | **BullMQ + ioredis (Redis 7)** |
| **Rationale** | Mature, reliable, self-hosted (no vendor cost), progress tracking, retry logic, dead letter queues |
| **Trade-off** | Requires Redis container; more operational overhead than serverless |
| **Rejected** | Inngest (vendor lock-in), QStash (cost), pg-boss (limited features) |

---

## 3. Architecture Decisions

### ADR-007: Monolith over Microservices

| Aspect | Detail |
|:--|:--|
| **Context** | Solo developer building a 13-module platform |
| **Options** | Monolith, Modular monolith, Microservices |
| **Decision** | **Monolith with modular boundaries** |
| **Rationale** | One repo, one deploy, one DB — fastest velocity for solo dev. Module separation via directory structure (not network boundaries). |
| **Trade-off** | All modules share one process; DB coupling |
| **Migration path** | Extract services only if specific modules need independent scaling |
| **Rejected** | Microservices (operational overhead for 1 dev is prohibitive) |

### ADR-008: Server Components by Default

| Aspect | Detail |
|:--|:--|
| **Context** | Next.js 15 App Router supports React Server Components (RSC) |
| **Decision** | **RSC by default, `"use client"` only when needed** |
| **Rationale** | Zero JS shipped for server-rendered pages, faster FCP/LCP, data fetching at component level |
| **Trade-off** | Can't use hooks/state in server components; "use client" boundary management |
| **Rule** | Interactive elements (forms, clicks, state) use client components; everything else stays server |

### ADR-009: Dual Payment Gateway (Stripe + Razorpay)

| Aspect | Detail |
|:--|:--|
| **Context** | Platform targets both Indian and global creators |
| **Options** | Stripe only, Razorpay only, Both, Paddle |
| **Decision** | **Both: Stripe (global) + Razorpay (India)** |
| **Rationale** | Razorpay has 2% fees for India domestic (vs Stripe 2.9% + intl fees); Stripe for global coverage |
| **Trade-off** | Two payment integrations to maintain; webhook handling for both |
| **Mitigation** | Unified Order model; payment provider abstracted behind common interface |

### ADR-010: Self-Hosted Docker over PaaS

| Aspect | Detail |
|:--|:--|
| **Context** | Need affordable, predictable hosting for MVP |
| **Options** | VPS + Docker, Vercel, Railway, Fly.io, AWS |
| **Decision** | **Hetzner/DigitalOcean VPS + Docker Compose** |
| **Rationale** | $10-24/mo vs $50-100+/mo on PaaS; full control; predictable pricing; no cold starts |
| **Trade-off** | Manual DevOps (updates, monitoring, backups); no auto-scaling |
| **Migration path** | Move to managed K8s or PaaS when revenue justifies it |
| **Rejected** | Vercel (expensive for background workers + DB), Railway (less predictable pricing) |

### ADR-011: JWT Sessions over Database Sessions

| Aspect | Detail |
|:--|:--|
| **Context** | NextAuth supports both JWT and database session strategies |
| **Decision** | **JWT sessions** |
| **Rationale** | No DB lookup per request; stateless API calls; lower latency |
| **Trade-off** | Can't revoke individual sessions (until expiry); token size in cookies |
| **Mitigation** | Short expiry (24h) with refresh; important state changes (password reset) force re-auth |

---

## 4. Build vs Buy Analysis

| Component | Decision | Rationale |
|:--|:--|:--|
| **Authentication** | Buy (NextAuth) | Critical security — don't roll your own |
| **Rich text editor** | Buy (Tiptap) | Complex DOM manipulation; mature solution |
| **UI components** | Hybrid (Shadcn/ui) | Copy-paste = own the code but leverage design |
| **Email delivery** | Buy (Resend) | Deliverability requires infrastructure |
| **Payment processing** | Buy (Stripe/Razorpay) | PCI compliance impossible to DIY |
| **AI/LLM** | Buy (OpenAI API) | Foundation models need massive compute |
| **Queue system** | Buy (BullMQ) | Battle-tested job processing |
| **Database** | Buy (PostgreSQL) | Proven, free, self-hosted |
| **Search** | Build (Prisma full-text) | Simple needs; avoid Elasticsearch cost |
| **Analytics** | Build (custom queries) | Domain-specific; no good off-the-shelf fit |
| **Email templates** | Build (React Email) | Tight integration with post rendering |
| **Dashboard** | Build (custom) | Core product differentiator |
| **Onboarding** | Build (custom) | Unique multi-step flow |

---

## 5. CAP Theorem & Consistency Choices

### System Positioning

```
     Consistency
        /\
       /  \
      / CP \
     /______\
    / Letter-\
   /  stack   \
  /____________\
Availability   Partition Tolerance
```

**Letterstack is CP-leaning in a single-node setup.** PostgreSQL provides strong consistency. In the event of a network partition (future multi-node), we choose consistency over availability.

### Consistency Decisions

| Domain | Consistency Level | Rationale |
|:--|:--|:--|
| **Payments** | Strong (ACID) | Money must be exact; double-charge = trust loss |
| **Post publishing** | Strong (ACID) | Published content must be consistent |
| **Subscriber counts** | Eventual (acceptable) | Slight delay in count updates is fine |
| **Analytics** | Eventual | Stats refresh periodically |
| **Email delivery** | At-least-once | Better to send duplicate than miss |
| **AI responses** | Best-effort | AI features can gracefully degrade |

---

## 6. Trade-off Matrix

### Key Trade-offs Made

| Trade-off | Chose | Over | Reason |
|:--|:--|:--|:--|
| **Speed** | Monolith | Microservices | Solo dev velocity |
| **Cost** | Self-hosted | PaaS | 5x cheaper at MVP |
| **DX** | Prisma | Raw SQL | Type safety, migrations |
| **Bundle** | Next.js | Svelte | Ecosystem, React community |
| **Auth** | NextAuth (free) | Clerk (paid) | Cost, no vendor lock-in |
| **Simplicity** | BullMQ | AWS SQS | Self-hosted, no cloud dependency |
| **Reach** | Dual payments | Stripe only | India market coverage |
| **Perf** | RSC default | Client SPA | Less JS shipped |
| **Safety** | TypeScript strict | JavaScript | Catch bugs at compile time |
| **Flexibility** | Shadcn (owned) | MUI (dependency) | Full component control |

### Trade-off Outcomes

| Decision | Upside Realized | Downside Experienced |
|:--|:--|:--|
| **Monolith** | Fast iteration, simple deploys | Module coupling in DB layer |
| **Self-hosted** | $10/mo vs $50+/mo | Manual backups, no auto-scale |
| **Prisma** | Zero runtime type errors in queries | Slow on complex aggregations |
| **Next.js App Router** | RSC performance gains | `"use client"` boundary confusion |
| **NextAuth v5 beta** | Great DX, free | Occasional breaking changes |

---

## 7. Constraint-Driven Decisions

### Constraints & Their Impact

| Constraint | Impact on Architecture |
|:--|:--|
| **Solo developer** | Monolith, minimal ops, TypeScript for safety net |
| **Bootstrap budget** | Self-hosted, free tiers, BYOK for AI |
| **India market** | Razorpay integration, ₹ pricing, INR-first UI |
| **Content platform** | SSR/SSG for SEO, rich text editor, email delivery |
| **13 modules** | Modular directory structure, shared DB |
| **24 sprints** | Incremental delivery, MVP-first approach |
| **47 Prisma models** | PostgreSQL (relational), careful migration strategy |

---

## 8. What We'd Build Differently

### Retrospective Analysis

| Area | What We Did | What We'd Change | When |
|:--|:--|:--|:--|
| **Database** | Single PostgreSQL | Read replicas + connection pooling (PgBouncer) | At 10K users |
| **Search** | Prisma `contains` | Dedicated search (Meilisearch/Typesense) | At 5K posts |
| **Caching** | Minimal Redis cache | Redis caching layer for hot queries | At 5K users |
| **Email** | Single Resend provider | Multi-provider failover (Resend + Postmark) | At 100K emails/mo |
| **Monitoring** | Docker healthchecks | Full observability (Grafana + Prometheus) | At Growth stage |
| **CDN** | Supabase Storage | Dedicated CDN (Cloudflare R2 + Images) | At 50K images |
| **Background jobs** | BullMQ worker process | Separate worker container + autoscale | At Scale stage |
| **Testing** | Manual + basic CI | Full test pyramid (300+ unit, 80 integration) | Already planned |

### Architectural Debt Log

| Debt Item | Risk | Priority | Estimated Effort |
|:--|:--|:--|:--|
| No connection pooling | DB connection exhaustion at scale | Medium | 2 days |
| No Redis caching layer | Unnecessary DB load | Low | 3 days |
| Single worker process | Email campaigns block each other | Low | 2 days |
| No rate limiting middleware | API abuse potential | Medium | 1 day |
| Manual DB backups | Data loss risk | Medium | 1 day (automate) |

---

## 9. Interview Talking Points

### System Design Questions

| Question | Answer Approach |
|:--|:--|
| "Why not microservices?" | Solo dev constraint → monolith is correct; explain migration path |
| "How do you handle payments?" | Dual gateway architecture; webhook verification; idempotency |
| "What happens if OpenAI is down?" | Graceful degradation; BYOK fallback; queue retry |
| "How do you scale this?" | VPS → Managed DB → Horizontal → K8s (with cost triggers) |
| "Why PostgreSQL over MongoDB?" | Relational data (47 models, complex joins); ACID for payments |
| "How do you handle email deliverability?" | SPF/DKIM/DMARC; bounce handling; complaint tracking |

### Key Numbers to Know

| Metric | Value |
|:--|:--|
| Models / Enums | 47 / 33 |
| API Routes / Handlers | 65 / 122 |
| Pages | 57 |
| Feature Modules | 13 |
| Sprints | 24 |
| Lines of Code | ~45K |
| Monthly Cost (MVP) | $16-92 |
| Break-even | ~12 paid users |
| Tech Stack | Next.js 15 + React 19 + TS 5.7 + PostgreSQL 16 + Prisma 6.1 |

### Architecture Principles Demonstrated

| Principle | Example in Letterstack |
|:--|:--|
| **Separation of Concerns** | Modular directory structure (13 modules) |
| **YAGNI** | No microservices, no K8s, no Elasticsearch — yet |
| **Defense in Depth** | Auth → RBAC → Input validation → Encryption |
| **Single Responsibility** | Each API route handles one resource operation |
| **Open/Closed** | AI provider abstraction — add new providers without modifying existing |
| **Fail Fast** | TypeScript strict + Zod validation at boundary |

---

## 10. Cross-References

| Document | Relevance |
|:--|:--|
| **03 System Architecture** | C4 diagrams, ADRs |
| **04 Database Design** | Model decisions, PostgreSQL justification |
| **07 Infrastructure** | Docker, hosting, scaling path |
| **08 Security Architecture** | Security trade-offs, OWASP mitigations |
| **11 Cost Estimation** | Cost implications of each decision |
| **17 RAID Log** | Risks from trade-off consequences |

---

*Generated: 2026-02-24 | Letterstack v0.1.0 | 11 Architecture Decision Records*
