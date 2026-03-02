# 17 — RAID Log (Risks, Assumptions, Issues, Dependencies)

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering / Product  
> **Audience**: Engineering, Product, Stakeholders, Interviewers  
> **Status**: Living Document  
> **Review Cadence**: Bi-weekly

---

## Table of Contents

1. [RAID Summary](#1-raid-summary)
2. [Risks](#2-risks)
3. [Assumptions](#3-assumptions)
4. [Issues](#4-issues)
5. [Dependencies](#5-dependencies)
6. [Decision Log](#6-decision-log)
7. [Cross-References](#7-cross-references)

---

## 1. RAID Summary

| Category | Open | Mitigated / Resolved | Total |
|:--|:--|:--|:--|
| **Risks** | 12 | 0 | 12 |
| **Assumptions** | 10 | 0 | 10 |
| **Issues** | 5 | 0 | 5 |
| **Dependencies** | 8 | 0 | 8 |
| **Decisions** | 11 | 0 | 11 |

---

## 2. Risks

### Risk Matrix

| ID | Risk | Likelihood | Impact | Severity | Mitigation | Owner |
|:--|:--|:--|:--|:--|:--|:--|
| **R-001** | Solo developer burnout / unavailability | High | Critical | **Very High** | Sprint pacing, 2-week sprints, clear scope per sprint | Founder |
| **R-002** | NextAuth v5 breaking changes | Medium | High | **High** | Lock version, pin dependencies, test on upgrade | Engineering |
| **R-003** | OpenAI API price increase | Medium | Medium | **Medium** | BYOK system offloads cost to users; multi-provider support | Engineering |
| **R-004** | Resend deliverability issues | Low | High | **Medium** | SPF/DKIM/DMARC setup; bounce handling; future multi-provider | Engineering |
| **R-005** | VPS data loss | Low | Critical | **High** | Daily pg_dump backups; off-site storage; DR plan | Engineering |
| **R-006** | Stripe/Razorpay API changes | Low | Medium | **Low** | SDK version pinning; webhook versioning | Engineering |
| **R-007** | Security breach (auth bypass) | Low | Critical | **High** | OWASP mitigations; JWT validation; rate limiting; penetration testing pre-launch | Engineering |
| **R-008** | Feature creep / scope expansion | High | Medium | **High** | Strict sprint scope; PRD feature gates; no unplanned features | Product |
| **R-009** | Low initial adoption | Medium | Medium | **Medium** | Content marketing; community building; freemium tier | Product |
| **R-010** | Prisma performance bottleneck at scale | Medium | Medium | **Medium** | Use `$queryRaw` for hot paths; add read replica at 10K users | Engineering |
| **R-011** | Email compliance violation (CAN-SPAM/GDPR) | Low | High | **Medium** | Unsubscribe in every email; consent tracking; physical address | Legal |
| **R-012** | AI content quality / hallucination | Medium | Low | **Low** | Human review required; AI is assistant not auto-publisher | Product |

### Risk Severity Matrix

```
           Impact
           Low    Medium   High    Critical
L  High   |      | R-008  |       | R-001
i  Medium | R-012| R-003  | R-002 | 
k         |      | R-009  | R-010 |
e  Low    |      | R-006  | R-004 | R-005
l         |      |        | R-011 | R-007
i
h
o
o
d
```

---

## 3. Assumptions

| ID | Assumption | Category | Validated? | Impact if Wrong |
|:--|:--|:--|:--|:--|
| **A-001** | Solo developer can deliver 24 sprints in 12 months | Capacity | No | Delay launch; reduce scope |
| **A-002** | Free tier of Resend (3,000 emails/mo) sufficient for MVP | Cost | Partially | Early upgrade to paid tier ($20/mo) |
| **A-003** | PostgreSQL on Docker is sufficient for MVP (no managed DB) | Technical | Yes | Easy migration to managed DB |
| **A-004** | BYOK reduces platform AI costs by 50-80% | Cost | No | Higher platform AI spending |
| **A-005** | Indian creators willing to pay ₹499-999/mo | Market | No | Re-price tiers; focus on other markets |
| **A-006** | Next.js App Router is stable enough for production | Technical | Mostly | Workarounds for edge cases |
| **A-007** | Users complete onboarding in < 3 minutes | UX | No | Add skip option; reduce steps |
| **A-008** | Hetzner/DigitalOcean VPS has 99%+ uptime | Infra | Yes | Migrate to different provider |
| **A-009** | Tiptap editor supports all needed rich text features | Technical | Yes | Custom ProseMirror plugins |
| **A-010** | 13 modules can coexist in a monolith without coupling issues | Architecture | Partially | Extract modules as needed |

---

## 4. Issues

| ID | Issue | Severity | Status | Resolution | Due |
|:--|:--|:--|:--|:--|:--|
| **I-001** | NextAuth v5 `auth()` API changed in recent beta | Medium | Open | Migrated to `getSession()` pattern; locked version | Done |
| **I-002** | Prisma 6.1 generates large client bundle | Low | Open | Use `prisma generate --no-engine` for edge compatibility | Sprint 3 |
| **I-003** | 36 files used incorrect auth import | High | Resolved | Batch replaced `await auth()` → `await getSession()` with corrected imports | Done |
| **I-004** | React hooks order violation in onboarding page | Medium | Resolved | Moved conditional logic after all hooks calls | Done |
| **I-005** | No automated backup for PostgreSQL | Medium | Open | Implement pg_dump cron + S3 upload | Sprint 5 |

---

## 5. Dependencies

### External Service Dependencies

| ID | Dependency | Type | Criticality | Fallback |
|:--|:--|:--|:--|:--|
| **D-001** | **OpenAI API** | AI generation | Medium | BYOK with alternate provider (Gemini, Azure) |
| **D-002** | **Resend** | Email delivery | High | Queue holds emails; future: add Postmark fallback |
| **D-003** | **Stripe** | Global payments | High | Show "payments temporarily unavailable" |
| **D-004** | **Razorpay** | India payments | High | Show alternative (Stripe) |
| **D-005** | **Supabase Storage** | Image uploads | Medium | Cache recent uploads; degrade gracefully |
| **D-006** | **Google OAuth** | Social sign-in | Medium | Credentials login + GitHub OAuth |
| **D-007** | **GitHub OAuth** | Social sign-in | Low | Credentials login + Google OAuth |
| **D-008** | **Redis** | Queue + cache | Medium | Queue stalls; app degrades but core works |

### Technology Dependencies

| Component | Version | EOL Risk | Upgrade Path |
|:--|:--|:--|:--|
| **Next.js** | 15.x | Low (active) | Follow major version releases |
| **React** | 19.x | Low (active) | Follow Next.js compatibility |
| **TypeScript** | 5.7.2 | Low (active) | Regular minor updates |
| **Prisma** | 6.1.0 | Low (active) | Follow migration guides |
| **PostgreSQL** | 16 | Low (LTS until 2028) | pg_upgrade when needed |
| **Node.js** | 20 LTS | Low (LTS until 2026) | Move to 22 LTS |
| **Redis** | 7 | Low | Backward compatible |
| **NextAuth** | v5 beta | **Medium** | Monitor for stable release; lock version |

---

## 6. Decision Log

| ID | Decision | Date | Context | Alternative Considered | Outcome |
|:--|:--|:--|:--|:--|:--|
| **DL-001** | Use Next.js 15 over Remix | 2025-01 | Need full-stack framework | Remix, SvelteKit | ✅ Good — stable, large ecosystem |
| **DL-002** | PostgreSQL over MongoDB | 2025-01 | Relational data (47 models) | MongoDB, MySQL | ✅ Good — ACID for payments |
| **DL-003** | Monolith over microservices | 2025-01 | Solo developer | Microservices | ✅ Good — fast iteration |
| **DL-004** | Self-hosted Docker over Vercel | 2025-02 | Cost budget | Vercel, Railway | ✅ Good — $10/mo vs $50+ |
| **DL-005** | JWT sessions over DB sessions | 2025-02 | Stateless performance | DB sessions | ✅ Good — lower latency |
| **DL-006** | Dual payments (Stripe + Razorpay) | 2025-02 | India market | Stripe only | Pending — launch will validate |
| **DL-007** | BullMQ over Inngest | 2025-03 | Self-hosted, no vendor cost | Inngest, QStash | ✅ Good — reliable queuing |
| **DL-008** | Tiptap over Slate/Draft.js | 2025-03 | Modern, ProseMirror-based | Slate.js, Draft.js | ✅ Good — excellent API |
| **DL-009** | Shadcn/ui over MUI | 2025-02 | Own the code, no runtime CSS-in-JS | MUI, Chakra | ✅ Good — full control |
| **DL-010** | BYOK AI architecture | 2025-04 | Reduce platform AI costs | Platform-only keys | Pending — need user feedback |
| **DL-011** | Remove Jobs Board feature | 2025-12 | Scope reduction; focus on core | Keep Jobs | ✅ Good — 47→47 models, cleaner focus |

---

## 7. Cross-References

| Document | Relevance |
|:--|:--|
| **01 BRD** | Business risks, market assumptions |
| **03 System Architecture** | ADRs cross-referenced in decisions |
| **07 Infrastructure** | Infrastructure risks and dependencies |
| **08 Security Architecture** | Security risks (R-007) detailed |
| **11 Cost Estimation** | Cost-related assumptions (A-002, A-004, A-005) |
| **12 Architecture Trade-offs** | Decisions expanded with analysis |

---

*Generated: 2026-02-24 | Letterstack v0.1.0 | 12 Risks, 10 Assumptions, 5 Issues, 8 Dependencies, 11 Decisions*
