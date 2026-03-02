# 15 — Non-Functional Requirements & SLA Targets

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: Engineering, SRE, Architecture Review, Interviewers  
> **Status**: Complete  
> **Standard**: ISO 25010 (Software Quality Characteristics)

---

## Table of Contents

1. [NFR Overview](#1-nfr-overview)
2. [Performance](#2-performance)
3. [Availability & Reliability](#3-availability--reliability)
4. [Scalability](#4-scalability)
5. [Security](#5-security)
6. [Usability](#6-usability)
7. [Maintainability](#7-maintainability)
8. [Observability](#8-observability)
9. [Compliance](#9-compliance)
10. [SLA Definitions](#10-sla-definitions)
11. [NFR Verification Matrix](#11-nfr-verification-matrix)
12. [Cross-References](#12-cross-references)

---

## 1. NFR Overview

### Priority Classification

| Priority | Description | Example |
|:--|:--|:--|
| **P0 — Critical** | Must meet before launch | Page load < 3s, auth works |
| **P1 — Important** | Must meet within 3 months post-launch | 99.5% uptime, sub-300ms APIs |
| **P2 — Desired** | Target within 6-12 months | Auto-scaling, full observability |
| **P3 — Aspirational** | Long-term targets | 99.9% uptime, multi-region |

---

## 2. Performance

### Page Performance Targets

| Metric | P0 Target | P1 Target | P2 Target | Measurement |
|:--|:--|:--|:--|:--|
| **First Contentful Paint (FCP)** | < 2.5s | < 1.5s | < 1.0s | Lighthouse |
| **Largest Contentful Paint (LCP)** | < 4.0s | < 2.5s | < 2.0s | Lighthouse |
| **Cumulative Layout Shift (CLS)** | < 0.25 | < 0.1 | < 0.05 | Lighthouse |
| **Interaction to Next Paint (INP)** | < 500ms | < 200ms | < 100ms | Lighthouse |
| **Time to First Byte (TTFB)** | < 800ms | < 200ms | < 100ms | Server monitoring |

### API Performance Targets

| Metric | P0 Target | P1 Target | Measurement |
|:--|:--|:--|:--|
| **p50 latency** | < 200ms | < 100ms | APM / k6 |
| **p95 latency** | < 500ms | < 300ms | APM / k6 |
| **p99 latency** | < 2s | < 1s | APM / k6 |
| **Error rate** | < 5% | < 1% | Health check |
| **Throughput** | > 50 req/s | > 200 req/s | k6 load test |

### Resource Budgets

| Resource | Budget | Enforcement |
|:--|:--|:--|
| **JavaScript bundle** (initial) | < 200KB gzipped | Webpack analyzer in CI |
| **Total page weight** | < 1MB | Lighthouse CI |
| **CSS** | < 50KB | Tailwind purge |
| **Image** (per image) | < 500KB | Upload validation |
| **API response size** | < 100KB | Pagination enforced |
| **DB query time** | < 100ms per query | Prisma logging |

---

## 3. Availability & Reliability

### Uptime Targets

| Stage | SLA Target | Allowed Downtime (Monthly) | Allowed Downtime (Annual) |
|:--|:--|:--|:--|
| **MVP** | 99.0% | 7h 18min | 3.65 days |
| **Growth** | 99.5% | 3h 39min | 1.83 days |
| **Scale** | 99.9% | 43min 50s | 8h 46min |
| **Enterprise** | 99.95% | 21min 55s | 4h 23min |

### Reliability Requirements

| Requirement | Target | Strategy |
|:--|:--|:--|
| **Mean Time to Detect (MTTD)** | < 5 min | Health checks every 60s |
| **Mean Time to Recover (MTTR)** | < 30 min | Docker restart, rollback |
| **Recovery Point Objective (RPO)** | < 24h (MVP) → < 1h (Scale) | pg_dump daily → WAL streaming |
| **Recovery Time Objective (RTO)** | < 1h (MVP) → < 15min (Scale) | Docker Compose up → K8s failover |
| **Deployment success rate** | > 95% | CI/CD with rollback |

### Failure Scenarios

| Scenario | Impact | Recovery |
|:--|:--|:--|
| **App container crash** | Full outage | Docker restart policy: `unless-stopped` |
| **PostgreSQL crash** | Full outage | Restart container + verify data |
| **Redis crash** | Queue stalls, no cache | Auto-reconnect; degrade (no campaigns) |
| **Resend outage** | No email delivery | Queue holds jobs; retry when back |
| **Stripe outage** | No payments | Show maintenance message |
| **VPS crash** | Full outage | Restore from backup on new VPS |

---

## 4. Scalability

### Scaling Targets

| Metric | MVP | Growth | Scale | Enterprise |
|:--|:--|:--|:--|:--|
| **Concurrent users** | 50 | 500 | 5,000 | 50,000 |
| **Total users** | 1,000 | 10,000 | 50,000 | 500,000 |
| **Posts** | 5,000 | 50,000 | 500,000 | 5,000,000 |
| **Email/month** | 3,000 | 50,000 | 500,000 | 5,000,000 |
| **DB size** | 1 GB | 10 GB | 50 GB | 200 GB |
| **Requests/sec** | 50 | 200 | 1,000 | 5,000 |

### Scaling Strategy

| Trigger | Action | Complexity |
|:--|:--|:--|
| CPU > 80% sustained | Upgrade VPS (vertical) | Low |
| DB > 5 GB | Move to managed PostgreSQL | Medium |
| Redis > 500 MB | Dedicated Redis instance | Low |
| Concurrent > 500 | Add second app instance + LB | Medium |
| Concurrent > 5,000 | Kubernetes + auto-scaling | High |

---

## 5. Security

### Security NFRs

| Requirement | Target | Verification |
|:--|:--|:--|
| **Authentication** | All protected routes require valid JWT | Middleware check |
| **Authorization** | RBAC enforced per endpoint | API-level checks |
| **Password storage** | bcrypt with cost factor 12 | Code review |
| **API key encryption** | AES-256-GCM | Code review |
| **TLS version** | TLS 1.3 minimum | SSL Labs test |
| **Security headers** | A+ on securityheaders.com | Middleware |
| **Dependency vulnerabilities** | 0 critical, 0 high in CI | npm audit |
| **OWASP Top 10** | All mitigated | Security review |
| **Session expiry** | 24h max | NextAuth config |
| **Rate limiting** | Per-IP and per-user | Middleware |
| **Webhook verification** | All inbound webhooks signature-checked | Code review |

---

## 6. Usability

### Usability NFRs

| Requirement | Target | Verification |
|:--|:--|:--|
| **Accessibility** | WCAG 2.1 Level AA | Lighthouse, axe-core |
| **Mobile responsive** | All pages work on 320px+ | Manual + Playwright |
| **Keyboard navigation** | All interactive elements reachable | Manual test |
| **Screen reader** | Meaningful ARIA labels | axe-core |
| **Color contrast** | 4.5:1 minimum (AA) | Lighthouse |
| **Error messages** | Clear, actionable, non-technical | UX review |
| **Loading states** | Skeleton UI for all async content | Visual review |
| **Onboarding** | Complete in < 3 minutes | User testing |
| **Browser support** | Chrome, Firefox, Safari, Edge (latest 2) | Playwright |
| **Offline** | Graceful degradation message | Manual test |

---

## 7. Maintainability

### Code Quality NFRs

| Requirement | Target | Measurement |
|:--|:--|:--|
| **TypeScript strict** | Enabled, zero `any` in new code | `tsc --noEmit` |
| **ESLint** | Zero warnings in CI | ESLint |
| **Test coverage** | > 80% overall | Vitest coverage |
| **Cyclomatic complexity** | < 15 per function | ESLint rules |
| **File length** | < 300 lines per file | Lint rule |
| **Dependency updates** | Monthly audit | Dependabot |
| **Documentation** | API routes documented | Review |
| **Code review** | All changes reviewed before merge | GitHub branch rules |

### Deployment NFRs

| Requirement | Target |
|:--|:--|
| **Build time** | < 3 minutes |
| **Deploy time** | < 5 minutes (rolling) |
| **Rollback time** | < 2 minutes |
| **Zero-downtime deploy** | P1 (growth phase) |
| **Feature flags** | P2 (scale phase) |

---

## 8. Observability

### Logging

| Level | Use | Retention |
|:--|:--|:--|
| **ERROR** | Unhandled exceptions, failed webhooks | 90 days |
| **WARN** | Rate limits, retry attempts, degradation | 30 days |
| **INFO** | Request/response, business events | 14 days |
| **DEBUG** | Development only, never in production | — |

### Monitoring Targets

| Monitor | Check | Frequency | Alert |
|:--|:--|:--|:--|
| **Health endpoint** | `/api/health` returns 200 | 60s | PagerDuty / email |
| **DB connectivity** | Prisma connection test | 60s | Same |
| **Redis connectivity** | ioredis ping | 60s | Same |
| **SSL certificate** | Days until expiry | Daily | < 14 days |
| **Disk usage** | < 80% | Hourly | > 80% |
| **Memory usage** | < 85% | 5min | > 85% |
| **CPU usage** | < 80% sustained | 5min | > 80% for 10min |
| **Error rate** | < 1% of requests | 5min | > 5% for 5min |

### Alerting Tiers

| Tier | Criteria | Response |
|:--|:--|:--|
| **SEV1 — Critical** | Service down, data loss | Immediate (5 min) |
| **SEV2 — Major** | Degraded performance, payment failures | < 30 min |
| **SEV3 — Minor** | Elevated errors, slow queries | < 4 hours |
| **SEV4 — Low** | Non-critical warnings | Next business day |

---

## 9. Compliance

### Data Protection

| Requirement | Standard | Implementation |
|:--|:--|:--|
| **Right to access** | GDPR Art. 15 | Data export API |
| **Right to erasure** | GDPR Art. 17 | Account deletion cascade |
| **Right to portability** | GDPR Art. 20 | JSON/CSV export |
| **Consent management** | GDPR Art. 7 | Cookie banner, opt-in |
| **Data minimization** | GDPR Art. 5 | Collect only necessary data |
| **Breach notification** | GDPR Art. 33 | < 72 hours |

### Email Compliance

| Requirement | Standard | Implementation |
|:--|:--|:--|
| **CAN-SPAM** | US law | Unsubscribe link in every email |
| **GDPR email** | EU law | Consent-based subscriptions |
| **List-Unsubscribe** | RFC 8058 | One-click unsubscribe header |
| **Physical address** | CAN-SPAM | Footer in campaign emails |

---

## 10. SLA Definitions

### Internal SLA (Platform to Users)

| Service | Metric | SLA | Measurement Period |
|:--|:--|:--|:--|
| **Platform availability** | Uptime | 99.5% | Monthly |
| **API response time** | p95 latency | < 300ms | Daily |
| **Email delivery** | Delivery rate | > 98% | Weekly |
| **Scheduled posts** | On-time publish | > 99% | Monthly |
| **Data durability** | No data loss | 99.99% | Annually |

### External SLA (Third-Party Dependencies)

| Provider | Their SLA | Our Fallback |
|:--|:--|:--|
| **Resend** | 99.99% | Queue + retry |
| **Stripe** | 99.99% | Show payment unavailable |
| **Supabase** | 99.9% | Cache recently uploaded images |
| **OpenAI** | 99.9% | BYOK provider fallback |

---

## 11. NFR Verification Matrix

| NFR Category | Verification Method | Frequency | Owner |
|:--|:--|:--|:--|
| **Performance** | Lighthouse CI + k6 load tests | Every PR + weekly | Engineering |
| **Availability** | Health checks + uptime monitor | Continuous | SRE |
| **Scalability** | k6 stress tests | Pre-release | Engineering |
| **Security** | npm audit + OWASP ZAP + code review | CI + weekly | Engineering |
| **Usability** | Lighthouse accessibility + manual | Monthly | Design + Engineering |
| **Maintainability** | ESLint + TS strict + test coverage | Every PR | Engineering |
| **Observability** | Log review + alert testing | Weekly | SRE |
| **Compliance** | Manual audit | Quarterly | Legal + Engineering |

---

## 12. Cross-References

| Document | Relevance |
|:--|:--|
| **07 Infrastructure** | Hosting capacity, scaling path, monitoring |
| **08 Security Architecture** | Security NFRs detailed implementation |
| **10 Testing Strategy** | How NFRs are verified through tests |
| **11 Cost Estimation** | Infrastructure costs for meeting NFRs |
| **17 RAID Log** | Risks of not meeting NFRs |

---

*Generated: 2026-02-24 | Letterstack v0.1.0 | 50+ Non-Functional Requirements*
