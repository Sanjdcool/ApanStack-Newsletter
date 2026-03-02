# 08 — Security Architecture

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: Security Review, Engineering, Compliance  
> **Status**: Complete  
> **Security Model**: Defense-in-Depth + OWASP Top 10 + STRIDE

---

## Table of Contents

1. [Security Principles](#1-security-principles)
2. [Authentication Architecture](#2-authentication-architecture)
3. [Authorization (RBAC)](#3-authorization-rbac)
4. [Encryption](#4-encryption)
5. [OWASP Top 10 Mitigations](#5-owasp-top-10-mitigations)
6. [API Security](#6-api-security)
7. [Data Privacy & Compliance](#7-data-privacy--compliance)
8. [Threat Model (STRIDE)](#8-threat-model-stride)
9. [Security Testing](#9-security-testing)
10. [Incident Response](#10-incident-response)
11. [Security Roadmap](#11-security-roadmap)
12. [Cross-References](#12-cross-references)

---

## 1. Security Principles

| Principle | Implementation |
|:--|:--|
| **Defense in Depth** | Multiple layers: middleware → route handler → Prisma → PostgreSQL |
| **Least Privilege** | Users can only access own resources; ownership checks on every mutation |
| **Fail Secure** | Missing auth → 401; missing authorization → 403; errors → generic message |
| **Zero Trust Network** | Every API request authenticated independently; no trusted internal calls |
| **Secure by Default** | All routes protected unless explicitly marked public |
| **Input Validation** | Validate at API boundary; sanitize HTML output |

---

## 2. Authentication Architecture

### Auth Stack

| Component | Technology | Purpose |
|:--|:--|:--|
| **Framework** | NextAuth v5 (Auth.js) | Session management, OAuth |
| **Providers** | Google, GitHub, Credentials | Multi-provider sign-in |
| **Password Hashing** | bcrypt (10 rounds) | Credentials provider |
| **Session Strategy** | JWT (stateless) | Scalable, no session store |
| **Token Storage** | HTTP-only, Secure cookie | XSS-safe |

### Auth Flow Diagram

```mermaid
sequenceDiagram
    participant B as Browser
    participant MW as Middleware
    participant NA as NextAuth
    participant DB as Database
    
    Note over B,DB: OAuth Flow (Google/GitHub)
    B->>NA: GET /api/auth/signin
    NA->>B: Redirect to Google/GitHub
    B->>NA: Callback with auth code
    NA->>DB: Upsert User + Account
    NA->>B: Set JWT cookie (httpOnly, secure)
    
    Note over B,DB: Credentials Flow
    B->>NA: POST /api/auth/signin (email, password)
    NA->>DB: Find user by email
    NA->>NA: bcrypt.compare(password, hash)
    NA->>B: Set JWT cookie
    
    Note over B,DB: Protected Request
    B->>MW: GET /api/posts (with cookie)
    MW->>MW: Verify JWT, extract userId
    MW->>B: Forward to handler OR redirect to /auth/signin
```

### Session Configuration

```typescript
// auth.config.ts
export const authConfig = {
  session: { strategy: "jwt" },
  cookies: {
    sessionToken: {
      name: "next-auth.session-token",
      options: {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      },
    },
  },
  callbacks: {
    jwt: async ({ token, user }) => {
      if (user) token.id = user.id;
      return token;
    },
    session: async ({ session, token }) => {
      if (token) session.user.id = token.id as string;
      return session;
    },
  },
};
```

### Password Requirements

| Rule | Enforcement |
|:--|:--|
| **Minimum length** | 8 characters |
| **Hashing** | bcrypt with 10 salt rounds |
| **Storage** | Only hash stored; plaintext never persisted |
| **Comparison** | `bcrypt.compare()` (timing-safe) |

---

## 3. Authorization (RBAC)

### Subscription Tiers

| Tier | Capabilities | Price |
|:--|:--|:--|
| **FREE** | 1 publication, basic features, 500 subscribers | $0 |
| **PRO** | 3 publications, analytics, custom domain, mentorship | ₹499/mo |
| **BUSINESS** | Unlimited publications, AI features, priority support | ₹999/mo |

### Authorization Matrix

| Resource | Create | Read Own | Read Others | Update Own | Delete Own |
|:--|:--|:--|:--|:--|:--|
| Publication | Auth | Auth + Owner | Published only | Auth + Owner | Auth + Owner |
| Post | Auth + Pub Owner | Auth + Pub Owner | Published | Auth + Pub Owner | Auth + Pub Owner |
| Comment | Auth | Auth | Public on post | Auth + Author | Auth + Author |
| Chat Thread | Auth + Pub Sub | Auth + Pub Sub | Auth + Pub Sub | Auth + Author | Auth + Author |
| Mentor Profile | Auth | Auth | Public | Auth + Owner | Auth + Owner |
| Session Booking | Auth | Auth + Participant | — | Auth + Participant | Auth + Mentor |
| Challenge | Auth | Auth | Public (Open) | Auth + Creator | Auth + Creator |

### Authorization Check Pattern

```typescript
// Every API handler follows this pattern
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  // 1. Authentication
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  
  // 2. Resource lookup
  const post = await prisma.post.findUnique({
    where: { id: params.id },
    include: { publication: true },
  });
  
  if (!post) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  
  // 3. Authorization (ownership check)
  if (post.publication.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  
  // 4. Mutation
  const updated = await prisma.post.update({ where: { id: params.id }, data: body });
  return NextResponse.json(updated);
}
```

---

## 4. Encryption

### Encryption Matrix

| Data | Method | Key Management | Purpose |
|:--|:--|:--|:--|
| **Passwords** | bcrypt (10 rounds) | No key (one-way hash) | Auth |
| **JWT tokens** | HMAC-SHA256 | `NEXTAUTH_SECRET` env var | Session |
| **OAuth tokens** | AES-256-GCM | `ENCRYPTION_KEY` env var | Social connections |
| **AI API keys** | AES-256-GCM | `ENCRYPTION_KEY` env var | BYOK provider keys |
| **Data in transit** | TLS 1.3 | Let's Encrypt cert | HTTPS |
| **Database** | PostgreSQL native encryption | Managed | At rest |

### Encrypted Fields

| Model | Field | Encryption | Decryption Scope |
|:--|:--|:--|:--|
| `User` | `password` | bcrypt hash | Compare only (never decrypt) |
| `SocialConnection` | `accessToken` | AES-256-GCM | Server-side API calls only |
| `SocialConnection` | `refreshToken` | AES-256-GCM | Server-side refresh only |
| `UserAIProvider` | `apiKey` | AES-256-GCM | Server-side AI calls only |

---

## 5. OWASP Top 10 Mitigations

| # | Vulnerability | Risk | Letterstack Mitigation |
|:--|:--|:--|:--|
| **A01** | Broken Access Control | High | Ownership checks in every handler; middleware route protection; Prisma scoped queries (`where: { userId }`) |
| **A02** | Cryptographic Failures | High | bcrypt passwords; AES-256 encrypted tokens; TLS 1.3; no secrets in client bundle |
| **A03** | Injection | High | Prisma parameterized queries (no raw SQL); DOMPurify HTML sanitization; `Content-Type: application/json` |
| **A04** | Insecure Design | Medium | Multi-layer auth (middleware + handler); rate limiting on auth endpoints; CSRF via SameSite cookies |
| **A05** | Security Misconfiguration | Medium | Security headers (X-Frame-Options, CSP, HSTS); `standalone` build (no source exposure); non-root Docker user |
| **A06** | Vulnerable Components | Medium | `npm audit` in CI; Dependabot alerts; minimal dependencies |
| **A07** | Auth Failures | High | NextAuth managed sessions; bcrypt; account lockout (future); no session fixation |
| **A08** | Integrity Failures | Medium | Stripe/Razorpay webhook signature verification; npm lockfile integrity; Docker image pinning |
| **A09** | Logging Failures | Medium | Structured JSON logs; health endpoint monitoring; error tracking (Sentry planned) |
| **A10** | SSRF | Low | No user-controlled URL fetching; Supabase SDK for uploads; allowlisted external APIs |

---

## 6. API Security

### Security Headers

```typescript
// next.config.ts — security headers
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-XSS-Protection", value: "0" }, // Disabled: CSP preferred
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];
```

### Rate Limiting

| Endpoint | Limit | Window | Mechanism |
|:--|:--|:--|:--|
| `/api/auth/signin` | 5 attempts | 15 min | In-memory (current) |
| `/api/auth/signup` | 3 attempts | 1 hour | In-memory (current) |
| `/api/posts/view` | 100 views | 1 min | Deduplication per IP+user |
| `/api/ai/*` | 20 requests | 1 hour | Per user |
| **All APIs** (future) | 100 req | 1 min | Redis-backed sliding window |

### Input Validation

| Attack Vector | Defense | Implementation |
|:--|:--|:--|
| **SQL Injection** | Prisma parameterized queries | All DB access via Prisma ORM |
| **XSS** | DOMPurify sanitization + CSP | HTML content sanitized before storage |
| **CSRF** | SameSite=Lax cookie | NextAuth default configuration |
| **Mass Assignment** | Explicit field selection | Only known fields destructured from body |
| **Path Traversal** | No user-controlled file paths | Supabase handles file storage |

---

## 7. Data Privacy & Compliance

### GDPR Compliance

| Right | Implementation | Endpoint |
|:--|:--|:--|
| **Right to Access** | Export all user data as JSON | `/api/settings/export` (future) |
| **Right to Erasure** | Cascade delete user + all related data | `/api/settings/delete-account` |
| **Right to Rectification** | Update profile, publications | Standard profile APIs |
| **Right to Portability** | JSON export of posts, subscribers | `/api/settings/export` (future) |
| **Consent** | Cookie consent banner | Landing page |
| **Data Minimization** | Only collect necessary fields | Schema design principle |

### Data Classification

| Classification | Examples | Protection |
|:--|:--|:--|
| **Public** | Published posts, public profiles | No restriction |
| **Internal** | Draft posts, analytics | Auth + ownership |
| **Confidential** | Email addresses, payment data | Encrypted + access logged |
| **Restricted** | Passwords, API keys, OAuth tokens | Encrypted at rest + in transit |

### Cookie Policy

| Cookie | Purpose | Duration | Type |
|:--|:--|:--|:--|
| `next-auth.session-token` | Authentication | Session / 30d | Essential |
| `next-auth.csrf-token` | CSRF protection | Session | Essential |
| `theme` | Dark/light mode | 1 year | Functional |

---

## 8. Threat Model (STRIDE)

### STRIDE Analysis

```mermaid
graph TD
    subgraph "STRIDE Categories"
        S["🎭 Spoofing<br/>Identity"]
        T["📝 Tampering<br/>Data Modification"]
        R["🚫 Repudiation<br/>Deniability"]
        I["🔍 Information<br/>Disclosure"]
        D["💥 Denial of<br/>Service"]
        E["⬆️ Elevation of<br/>Privilege"]
    end
    
    style S fill:#ef4444,color:#fff
    style T fill:#f59e0b,color:#fff
    style R fill:#8b5cf6,color:#fff
    style I fill:#3b82f6,color:#fff
    style D fill:#ec4899,color:#fff
    style E fill:#10b981,color:#fff
```

### Threat Matrix

| STRIDE | Threat | Asset | Likelihood | Impact | Mitigation |
|:--|:--|:--|:--|:--|:--|
| **S — Spoofing** | Stolen JWT cookie | Auth session | Medium | High | httpOnly + Secure + SameSite cookies; short JWT expiry |
| **S — Spoofing** | Brute force login | User accounts | Medium | High | Rate limiting (5 attempts/15min); bcrypt slow hashing |
| **S — Spoofing** | OAuth token replay | OAuth flow | Low | High | State parameter in OAuth; one-time auth codes |
| **T — Tampering** | Modified request body | API data | Medium | Medium | Server-side validation; Prisma typed inputs |
| **T — Tampering** | Modified JWT payload | Session claims | Low | High | HMAC signature verification (NEXTAUTH_SECRET) |
| **T — Tampering** | Webhook forgery | Payment events | Medium | Critical | Stripe/Razorpay signature verification |
| **R — Repudiation** | Deny sending email | Campaign actions | Low | Medium | Audit timestamps on EmailCampaign model |
| **R — Repudiation** | Deny content creation | Post authorship | Low | Low | `createdAt` + `userId` on all models |
| **I — Info Disclosure** | Error stack traces | System internals | Medium | Medium | Generic error messages in production |
| **I — Info Disclosure** | Exposed API keys | Third-party access | Low | Critical | Server-only env vars; never in client bundle |
| **I — Info Disclosure** | Email enumeration | User database | Medium | Low | Generic "check your email" response for auth |
| **D — DoS** | API flood | Service availability | Medium | High | Rate limiting; CDN DDoS protection (future) |
| **D — DoS** | Large file upload | Storage/bandwidth | Low | Medium | Size limits on Supabase (50MB max) |
| **D — DoS** | Campaign to large list | Email quota | Low | Medium | BullMQ queue rate limiting; batch processing |
| **E — Elevation** | Accessing other user data | Authorization | Medium | Critical | Owner check in every API handler |
| **E — Elevation** | Tier bypass | Premium features | Low | Medium | Server-side tier validation; no client-side gates |

---

## 9. Security Testing

### Testing Strategy

| Test Type | Tool | Frequency | Scope |
|:--|:--|:--|:--|
| **Dependency Audit** | `npm audit` | Every CI build | Known CVEs in deps |
| **Static Analysis** | ESLint security rules | Every CI build | Code patterns |
| **SAST** (future) | Semgrep / CodeQL | Weekly | Source code vulnerabilities |
| **DAST** (future) | OWASP ZAP | Monthly | Running application |
| **Secret Scanning** | GitHub Secret Scanning | Continuous | Exposed credentials |
| **Penetration Test** (future) | Manual / Bug bounty | Annually | Full application |

### Security Checklist (Per PR)

- [ ] No secrets committed (check `.env` not tracked)
- [ ] All new endpoints have auth checks
- [ ] User input validated/sanitized
- [ ] No `eval()`, `dangerouslySetInnerHTML` without sanitization
- [ ] Prisma queries scoped to user's data
- [ ] Error messages don't leak internal details
- [ ] New dependencies checked with `npm audit`

---

## 10. Incident Response

### Incident Classification

| Severity | Description | Response Time | Example |
|:--|:--|:--|:--|
| **P0 — Critical** | Data breach, full outage | < 1 hour | Database exposed, auth bypass |
| **P1 — High** | Partial outage, security vuln | < 4 hours | Payment processing down |
| **P2 — Medium** | Feature degraded, non-critical vuln | < 24 hours | Email sending delayed |
| **P3 — Low** | Minor issue, enhancement | < 1 week | UI bug, cosmetic issue |

### Response Playbook

```mermaid
graph TD
    DETECT[Detect Incident] --> CLASS[Classify Severity]
    CLASS --> CONTAIN[Contain<br/>- Disable affected feature<br/>- Block malicious IPs<br/>- Rotate compromised secrets]
    CONTAIN --> INVEST[Investigate<br/>- Review logs<br/>- Identify root cause<br/>- Assess impact scope]
    INVEST --> FIX[Fix & Deploy<br/>- Patch vulnerability<br/>- Deploy hotfix<br/>- Verify fix]
    FIX --> RECOVER[Recover<br/>- Restore service<br/>- Notify affected users<br/>- Update status page]
    RECOVER --> RETRO[Retrospective<br/>- Write incident report<br/>- Update security measures<br/>- Add monitoring]
    
    style DETECT fill:#ef4444,color:#fff
    style FIX fill:#22c55e,color:#fff
```

---

## 11. Security Roadmap

| Phase | Security Enhancement | Sprint |
|:--|:--|:--|
| **Phase 1** | Basic auth, bcrypt, ownership checks | Sprint 1-2 |
| **Phase 2** | Rate limiting, input validation, CSRF | Sprint 3-5 |
| **Phase 3** | Webhook signature verification (Stripe/Razorpay) | Sprint 8-9 |
| **Phase 4** | OAuth token encryption (AES-256), BYOK key encryption | Sprint 22-23 |
| **Phase 5** | Sentry error tracking, structured audit logs | Sprint 24 |
| **Future** | WAF, DAST scanning, SOC2 compliance, 2FA | Post-launch |

---

## 12. Cross-References

| Document | Relevance |
|:--|:--|
| **02 PRD** | Subscription tiers, access control requirements |
| **03 System Architecture** | Auth middleware, request lifecycle |
| **04 Database Design** | Encrypted fields, cascade deletes |
| **05 API Design** | Auth patterns per endpoint |
| **07 Infrastructure** | TLS, network security, Docker hardening |
| **09 Integration** | Payment webhook verification, OAuth token handling |
| **10 Testing Strategy** | Security testing section |
| **15 NFR & SLA Targets** | Security-related non-functional requirements |
| **17 RAID Log** | Security risks and mitigations |

---

*Generated: 2026-02-24 | Letterstack v0.1.0 | Defense-in-Depth + OWASP + STRIDE*
