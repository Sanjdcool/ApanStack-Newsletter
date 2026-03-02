# 15 — Non-Functional Requirements & SLA Targets

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Standard**: ISO 25010 (Software Quality Model)  
> **Status**: Draft  
> **Prerequisite**: All architecture docs (03-14)

---

## Table of Contents

1. [Performance](#1-performance)
2. [Availability & Reliability](#2-availability--reliability)
3. [Scalability](#3-scalability)
4. [Security NFRs](#4-security-nfrs)
5. [Usability](#5-usability)
6. [Maintainability](#6-maintainability)
7. [Observability](#7-observability)
8. [Compliance](#8-compliance)
9. [SLA Definitions](#9-sla-definitions)

---

## 1. Performance

### 1.1 API Response Time Targets

| Endpoint Category | P50 | P95 | P99 | Timeout |
|:--|:--:|:--:|:--:|:--:|
| **Auth** (login, token refresh) | < 100ms | < 300ms | < 500ms | 5s |
| **Contact CRUD** (single) | < 50ms | < 150ms | < 300ms | 5s |
| **List endpoints** (paginated) | < 100ms | < 300ms | < 500ms | 10s |
| **Search** (full-text) | < 150ms | < 400ms | < 800ms | 10s |
| **Dashboard** (aggregations) | < 200ms | < 500ms | < 1s | 15s |
| **File upload** (10MB max) | < 1s | < 3s | < 5s | 30s |
| **AI** (smart reply) | < 2s | < 5s | < 8s | 30s |
| **Webhook ack** (WA/Meta) | < 100ms | < 200ms | < 500ms | 5s |

### 1.2 Web Vitals Targets

```mermaid
graph LR
    subgraph Core["Core Web Vitals"]
        LCP["LCP<br/>Largest Contentful Paint<br/><strong>< 2.5s</strong>"]
        FID["INP<br/>Interaction to Next Paint<br/><strong>< 200ms</strong>"]
        CLS["CLS<br/>Cumulative Layout Shift<br/><strong>< 0.1</strong>"]
    end
    
    subgraph Extra["Additional Metrics"]
        FCP["FCP<br/>First Contentful Paint<br/><strong>< 1.8s</strong>"]
        TTFB["TTFB<br/>Time to First Byte<br/><strong>< 800ms</strong>"]
        TTI["TTI<br/>Time to Interactive<br/><strong>< 3.5s</strong>"]
    end
    
    style Core fill:#22c55e,color:#fff
    style Extra fill:#3b82f6,color:#fff
```

### 1.3 Bundle Size Targets

| Bundle | Target | Current Threshold |
|:--|:--:|:--|
| **Initial JS** (critical path) | < 100 KB gzip | Login, dashboard shell |
| **Total JS** (first route) | < 250 KB gzip | Full page with components |
| **Largest chunk** | < 50 KB gzip | Any single lazy chunk |
| **CSS** | < 30 KB gzip | Design system + page |
| **Total page weight** (no images) | < 500 KB | JS + CSS + fonts |

### 1.4 Database Performance

| Query Type | Target | Index Strategy |
|:--|:--:|:--|
| Point lookup (by ID) | < 1ms | Primary key (B-tree) |
| List (25 items, paginated) | < 10ms | Composite index + cursor |
| Full-text search | < 50ms | pg_trgm GIN index |
| Dashboard aggregation | < 100ms | Materialized view or cache |
| Vector similarity (RAG) | < 50ms | pgvector IVFFlat index |
| Complex report | < 500ms | Cached result (Redis) |

---

## 2. Availability & Reliability

### 2.1 Availability Targets

| Component | SLA Target | Downtime/Month | Measurement |
|:--|:--:|:--:|:--|
| **API** | 99.5% | 3.7 hours | BetterUptime HTTP check (1 min) |
| **WebSocket** | 99.0% | 7.3 hours | Connection success rate |
| **Webhook processing** | 99.9% | 43 seconds | Job failure rate |
| **Database** | 99.5% | 3.7 hours | pg_isready health check |
| **Overall platform** | 99.5% | 3.7 hours | Composite of all above |

> **Note**: 99.5% SLA for MVP is realistic for a single-VPS deployment. Scale to 99.9% with multi-server setup.

### 2.2 Availability Tier Roadmap

```mermaid
graph LR
    subgraph T1["Phase 1: 99.5%"]
        S1["Single VPS<br/>3.7h downtime/mo<br/>Planned maintenance windows"]
    end
    
    subgraph T2["Phase 2: 99.9%"]
        S2["VPS + DB replica<br/>43min downtime/mo<br/>Blue-green deploys"]
    end
    
    subgraph T3["Phase 3: 99.95%"]
        S3["Multi-server + LB<br/>22min downtime/mo<br/>Zero-downtime deploys"]
    end
    
    subgraph T4["Phase 4: 99.99%"]
        S4["K8s + managed DB<br/>4.3min downtime/mo<br/>Auto-scaling + failover"]
    end
    
    T1 --> T2 --> T3 --> T4
    
    style T1 fill:#22c55e,color:#fff
    style T2 fill:#3b82f6,color:#fff
    style T3 fill:#8b5cf6,color:#fff
    style T4 fill:#f59e0b,color:#fff
```

### 2.3 Reliability Metrics

| Metric | Target | How Measured |
|:--|:--:|:--|
| **MTBF** (Mean Time Between Failures) | > 168 hours (1 week) | Incident tracking |
| **MTTR** (Mean Time To Recovery) | < 30 minutes | Alert → resolution time |
| **Error rate** (5xx responses) | < 0.1% | Sentry + logs |
| **Job failure rate** (BullMQ) | < 0.5% | Bull Board dashboard |
| **Data durability** | 99.99% | WAL + daily backups |
| **Backup success rate** | 100% | Backup script monitoring |
| **Deploy success rate** | > 95% | CI/CD pipeline stats |

### 2.4 Recovery Objectives

| Scenario | RTO | RPO | Recovery Method |
|:--|:--:|:--:|:--|
| Application crash | 2 min | 0 | Docker auto-restart |
| VPS reboot | 5 min | 0 | Docker Compose `restart: unless-stopped` |
| Database corruption | 30 min | 1 hour | pg_dump restore from backup |
| Complete VPS failure | 4 hours | 1 hour | Provision new VPS + restore |
| Data center outage | 8 hours | 1 hour | Migrate to different region |

---

## 3. Scalability

### 3.1 Capacity Targets by Phase

| Metric | Phase 1 (MVP) | Phase 2 | Phase 3 | Phase 4 |
|:--|:--:|:--:|:--:|:--:|
| **Organizations** | 50 | 200 | 1,000 | 10,000 |
| **Concurrent users** | 25 | 100 | 500 | 5,000 |
| **API req/sec** | 50 | 200 | 1,000 | 10,000 |
| **WebSocket connections** | 50 | 200 | 1,000 | 10,000 |
| **Messages/day** | 5,000 | 20,000 | 100,000 | 1,000,000 |
| **Contacts (total)** | 50K | 200K | 1M | 10M |
| **DB size** | 5 GB | 20 GB | 100 GB | 1 TB |

### 3.2 Scaling Triggers

```mermaid
graph TD
    subgraph Monitors["What to Watch"]
        CPU["CPU > 75%<br/>sustained 30 min"]
        RAM["RAM > 85%"]
        Disk["Disk > 80%"]
        Latency["P95 > 500ms"]
        Queue["Queue depth > 1000"]
        Conn["DB connections > 80%"]
    end
    
    subgraph Actions["What to Do"]
        Optimize["🔧 Optimize First<br/>Queries, caching, indexes"]
        Vertical["⬆️ Vertical Scale<br/>Upgrade VPS"]
        Horizontal["↔️ Horizontal Scale<br/>Add servers"]
    end
    
    CPU & RAM & Latency --> Optimize
    Optimize -->|"Still high"| Vertical
    Vertical -->|"At limit"| Horizontal
    Disk --> Vertical
    Queue --> Horizontal
    Conn --> Optimize
    
    style Monitors fill:#f59e0b,color:#fff
    style Actions fill:#22c55e,color:#fff
```

### 3.3 Per-Tenant Limits

| Resource | Free | Starter | Growth | Pro |
|:--|:--:|:--:|:--:|:--:|
| API rate limit | 60/min | 200/min | 600/min | 1,200/min |
| Contacts | 100 | 1,000 | 10,000 | 50,000 |
| File storage | 100 MB | 1 GB | 5 GB | 25 GB |
| Message history | 30 days | 1 year | 2 years | Unlimited |
| Webhooks (outgoing) | 0 | 0 | 5 | 20 |
| API keys | 0 | 0 | 3 | 10 |

---

## 4. Security NFRs

| Requirement | Target | Verification |
|:--|:--|:--|
| Password hashing | bcrypt, 12 rounds | Unit test |
| JWT signing | RS256 (access), HS256 (refresh) | Config check |
| Encryption at rest (PII) | AES-256-GCM | Integration test |
| TLS version | 1.2 minimum, 1.3 preferred | SSL Labs scan |
| OWASP Top 10 | All mitigated | DAST scan |
| Dependency vulnerabilities | 0 critical, 0 high | `npm audit` |
| Token expiry | Access: 1h, Refresh: 7d | Config check |
| Rate limiting (auth) | 5 attempts / 15 min | Integration test |
| Security headers | All 8 required headers | Header check |
| SQL injection | Parameterized queries only | Code review + test |
| XSS | CSP + sanitization | DAST scan |

---

## 5. Usability

### 5.1 User Experience Targets

| Metric | Target | How Measured |
|:--|:--:|:--|
| **Task success rate** | > 90% | User testing sessions |
| **Time to send first WA message** | < 3 min (from login) | Onboarding funnel analytics |
| **Learning curve** (basic features) | < 1 hour | User feedback survey |
| **Mobile usability** | Fully functional ≥ 375px | Responsive testing |
| **Keyboard navigation** | All CRUD via keyboard | Accessibility audit |
| **Form completion rate** | > 85% | Analytics |

### 5.2 Responsive Breakpoints

| Breakpoint | Width | Layout |
|:--|:--:|:--|
| Mobile | 375-639px | Single column, bottom nav |
| Tablet | 640-1023px | Sidebar collapsed, 2-column |
| Desktop | 1024-1279px | Full sidebar, 2-column |
| Wide | 1280-1535px | Full sidebar, 3-column (inbox) |
| Ultra-wide | 1536px+ | Full sidebar, 3-column with extra panel |

### 5.3 Accessibility (WCAG 2.1 AA)

| Requirement | Implementation |
|:--|:--|
| Color contrast | Minimum 4.5:1 (text), 3:1 (large text) |
| Keyboard navigation | All interactive elements focusable + tab order |
| Screen reader | ARIA labels, roles, live regions |
| Focus indicators | Visible 2px ring on all interactive elements |
| Motion | `prefers-reduced-motion` media query respected |
| Text scaling | Readable up to 200% zoom |

---

## 6. Maintainability

### 6.1 Code Quality Targets

| Metric | Target | Tool |
|:--|:--:|:--|
| **TypeScript strict mode** | 100% | `tsconfig.json` |
| **Lint errors** | 0 | ESLint (CI gate) |
| **Type coverage** | > 95% | tsc --noEmit |
| **Cyclomatic complexity** (per function) | ≤ 10 | ESLint rule |
| **Function length** | ≤ 50 lines | ESLint rule |
| **File length** | ≤ 300 lines | Convention |
| **Test coverage** (critical modules) | ≥ 80% | Vitest + Istanbul |
| **Documentation** (public APIs) | 100% | JSDoc + tsdoc |

### 6.2 Dependency Management

| Rule | Implementation |
|:--|:--|
| Dependency audit | Weekly `npm audit` |
| Major version updates | Monthly review cycle |
| Lock file | `package-lock.json` committed |
| Max direct dependencies | ≤ 40 (currently ~30) |
| No deprecated packages | CI check |
| License compatibility | MIT/Apache-2.0/ISC only |

---

## 7. Observability

### 7.1 Three Pillars

```mermaid
graph TB
    subgraph Observability["Observability Stack"]
        Logs["📝 Logs<br/>(Pino → structured JSON)"]
        Metrics["📊 Metrics<br/>(Custom counters)"]
        Traces["🔍 Traces<br/>(Sentry transactions)"]
    end
    
    subgraph Storage["Storage"]
        LogStore["File rotation<br/>(30 days)"]
        MetricStore["Redis counters<br/>+ BetterUptime"]
        TraceStore["Sentry<br/>(5K events/mo free)"]
    end
    
    subgraph Alerts["Alerting"]
        PD["📧 Email alerts"]
        Slack["💬 Slack<br/>(future)"]
        SMS["📱 SMS<br/>(P1 only, future)"]
    end
    
    Logs --> LogStore
    Metrics --> MetricStore
    Traces --> TraceStore
    
    LogStore & MetricStore & TraceStore --> Alerts
    
    style Observability fill:#3b82f6,color:#fff
    style Storage fill:#22c55e,color:#fff
    style Alerts fill:#f59e0b,color:#fff
```

### 7.2 Key Metrics to Track

| Category | Metric | Alert Threshold |
|:--|:--|:--|
| **API** | Request rate (req/s) | — (baseline) |
| **API** | Error rate (5xx %) | > 1% for 5 min |
| **API** | P95 latency | > 500ms for 10 min |
| **Database** | Active connections | > 80% of max |
| **Database** | Query duration (slow log) | > 1s |
| **Queue** | Pending job count | > 500 for 15 min |
| **Queue** | Failed job count | > 10 in 5 min |
| **Cache** | Hit rate | < 80% (investigate) |
| **Cache** | Memory usage | > 80% maxmemory |
| **Disk** | Usage % | > 80% |
| **WhatsApp** | Webhook latency (ack) | > 2s |
| **AI** | Daily token spend | > ₹200/day |

### 7.3 Structured Log Format

```json
{
  "level": "info",
  "timestamp": "2026-02-14T12:00:00.000Z",
  "requestId": "req_abc123",
  "orgId": "org_xyz",
  "userId": "usr_def",
  "method": "POST",
  "path": "/api/v1/contacts",
  "statusCode": 201,
  "duration": 45,
  "message": "Contact created"
}
```

---

## 8. Compliance

### 8.1 Regulatory Requirements

| Regulation | Applicability | Implementation |
|:--|:--|:--|
| **IT Act 2000** (India) | All users | Data localization (Indian servers), reasonable security practices |
| **GDPR** (EU) | If EU users exist | Consent tracking, right to deletion, data export |
| **WhatsApp Business Policy** | All users | Opt-in required, template approval, brand guidelines |
| **Meta Platform Terms** | IG/FB integration | Data usage limitations, API TOS compliance |
| **PCI DSS** | Payments | Handled by Razorpay (no card data touches our servers) |
| **DPDPA** (India, upcoming) | All users | Notice, consent, purpose limitation |

### 8.2 Data Residency

| Data Type | Storage Location | Justification |
|:--|:--|:--|
| Customer PII | Hetzner India (or nearest) | Data localization |
| Backups | Backblaze B2 (US-West) | Offsite DR |
| Files/Media | MinIO (same VPS) | Co-located |
| AI prompts | OpenAI (US) | Processed, not stored |
| Payment data | Razorpay (India) | PCI-compliant |

---

## 9. SLA Definitions

### 9.1 SLA Per Plan

| SLA Metric | Free | Starter | Growth | Pro |
|:--|:--:|:--:|:--:|:--:|
| Uptime | Best effort | 99.0% | 99.5% | 99.5% |
| API response (P95) | Best effort | < 500ms | < 300ms | < 200ms |
| Support response | Community | 48h email | 24h email | 4h email |
| Data retention | 30 days | 1 year | 2 years | Unlimited |
| Backup frequency | None | Daily | Daily | 6-hourly |
| Incident communication | None | Status page | Status page | Direct email |

### 9.2 SLA Breach Response

```mermaid
graph TD
    Breach["SLA Breach<br/>Detected"]
    
    Breach --> Severity{Severity?}
    
    Severity -->|"P1: Platform down"| P1["Response: 15 min<br/>Resolve: 4 hours<br/>Notify: Immediate<br/>Credit: 10% monthly"]
    
    Severity -->|"P2: Major degradation"| P2["Response: 1 hour<br/>Resolve: 8 hours<br/>Notify: Status page<br/>Credit: 5% monthly"]
    
    Severity -->|"P3: Minor issue"| P3["Response: 4 hours<br/>Resolve: 24 hours<br/>Notify: Next update<br/>Credit: None"]
    
    Severity -->|"P4: Cosmetic"| P4["Response: 24 hours<br/>Resolve: Next release<br/>Notify: None<br/>Credit: None"]
    
    style Breach fill:#ef4444,color:#fff
    style P1 fill:#ef4444,color:#fff
    style P2 fill:#f59e0b,color:#fff
    style P3 fill:#3b82f6,color:#fff
    style P4 fill:#6b7280,color:#fff
```

### 9.3 Maintenance Windows

| Type | Frequency | Duration | Notification |
|:--|:--|:--:|:--|
| **Planned** (deploys) | Weekly (Tue/Thu) | < 2 min downtime | Status page, 24h advance |
| **Security patch** | As needed | < 5 min downtime | Email, 4h advance |
| **Infrastructure** | Monthly | < 30 min | Email, 72h advance |
| **Emergency** | Rare | As needed | Status page, real-time |

---

## 📎 Appendix

### A. NFR Summary Matrix

| Category | # Requirements | Critical Targets |
|:--|:--:|:--|
| Performance | 14 | P95 API < 300ms, LCP < 2.5s |
| Availability | 5 | 99.5% uptime, MTTR < 30 min |
| Scalability | 7 | 50 → 10K orgs, 50 → 10K RPS |
| Security | 11 | AES-256, bcrypt, OWASP Top 10 |
| Usability | 6 | < 3 min first WA message, WCAG 2.1 AA |
| Maintainability | 8 | Strict TypeScript, ≤ 10 complexity |
| Observability | 12 | 3 pillars, 12 alert rules |
| Compliance | 6 | IT Act, GDPR-ready, DPDPA-ready |
| **Total** | **69 NFRs** | |

### B. Cross-Reference

| This Document | Referenced By |
|:--|:--|
| API response times → | Testing Strategy (k6 benchmarks) |
| Availability targets → | Infrastructure Design (monitoring) |
| Security NFRs → | Security Architecture (OWASP) |
| Scalability targets → | Cost Estimation (scaling phases) |
| Observability → | Infrastructure Design (Pino, Sentry) |

---

> **Document Status**: Draft v1.0  
> **Interview Focal Points**: Performance budgets (API P95 < 300ms), 99.5% SLA with MTTR < 30min, Web Vitals targets, scaling triggers, 69 measurable NFRs  
> **Feeds Into**: Testing Strategy (benchmarks), Infrastructure Design (monitoring), sprint acceptance criteria
