# 08 — Security Architecture

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Security Model**: Defense-in-Depth, Zero Trust Principles  
> **Status**: Draft  
> **Prerequisite**: [03_System_Architecture](./03_System_Architecture.md), [04_Database_Design](./04_Database_Design.md)

---

## Table of Contents

1. [Security Principles](#1-security-principles)
2. [Authentication Architecture](#2-authentication-architecture)
3. [Authorization (RBAC)](#3-authorization-rbac)
4. [Encryption](#4-encryption)
5. [OWASP Top 10 Mitigations](#5-owasp-top-10-mitigations)
6. [Multi-Tenancy Security](#6-multi-tenancy-security)
7. [API Security](#7-api-security)
8. [Data Privacy & Compliance](#8-data-privacy--compliance)
9. [Threat Model (STRIDE)](#9-threat-model-stride)
10. [Security Testing](#10-security-testing)
11. [Incident Response](#11-incident-response)
12. [Security Roadmap](#12-security-roadmap)

---

## 1. Security Principles

| Principle | Implementation |
|:--|:--|
| **Defense-in-depth** | Multiple security layers: edge (Cloudflare) → proxy (Nginx) → app (guards) → DB (RLS) |
| **Least privilege** | Roles grant minimum necessary permissions. DB connections have limited grants. |
| **Secure by default** | Auth required on all routes. RLS enabled on all tables. Encryption on by default. |
| **Fail securely** | Errors never leak system internals. Auth failures return generic messages. |
| **Input validation everywhere** | Zod schemas validate at API boundary. Prisma parameterizes all queries. |
| **Audit everything** | All state-changing operations logged with who, what, when, from where. |
| **Keep secrets secret** | No secrets in code. `.env` files (chmod 600). GitHub Secrets for CI/CD. |

### Security Architecture Layers

```mermaid
graph TB
    subgraph L1["Layer 1: Edge"]
        CF["Cloudflare<br/>DDoS protection<br/>WAF rules<br/>Bot management"]
    end
    
    subgraph L2["Layer 2: Transport"]
        TLS["TLS 1.3<br/>HSTS<br/>Certificate pinning"]
    end
    
    subgraph L3["Layer 3: Reverse Proxy"]
        Nginx["Nginx<br/>Rate limiting<br/>Security headers<br/>Request size limits"]
    end
    
    subgraph L4["Layer 4: Application"]
        Auth["JWT Authentication<br/>RBAC Authorization<br/>Input Validation (Zod)<br/>CSRF Protection"]
    end
    
    subgraph L5["Layer 5: Data"]
        DB["RLS (tenant isolation)<br/>Encryption at rest (AES-256)<br/>Parameterized queries<br/>Audit logging"]
    end
    
    L1 --> L2 --> L3 --> L4 --> L5
    
    style L1 fill:#ef4444,color:#fff
    style L2 fill:#f59e0b,color:#fff
    style L3 fill:#eab308,color:#fff
    style L4 fill:#22c55e,color:#fff
    style L5 fill:#3b82f6,color:#fff
```

---

## 2. Authentication Architecture

### 2.1 Authentication Flow

```mermaid
sequenceDiagram
    participant Browser
    participant ReactSPA as React SPA (Vite)
    participant API as NestJS API
    participant Redis
    participant PG as PostgreSQL
    
    Note over Browser,PG: Registration
    Browser->>API: POST /auth/register { email, password, orgName }
    API->>API: Hash password (bcrypt, 12 rounds)
    API->>PG: Create Organization + Member
    API->>API: Generate JWT (access + refresh)
    API->>Redis: Store refresh token (hash, 7d TTL)
    API-->>Browser: { accessToken, refreshToken }
    Browser->>Browser: Store accessToken in memory<br/>refreshToken in httpOnly cookie
    
    Note over Browser,PG: Login
    Browser->>API: POST /auth/login { email, password }
    API->>PG: Find member by email
    API->>API: bcrypt.compare(password, hash)
    alt Invalid credentials
        API-->>Browser: 401 "Invalid email or password"
        Note over API: Same message for both<br/>email-not-found and wrong-password<br/>(timing-safe comparison)
    else Valid
        API->>Redis: Store refresh token
        API-->>Browser: { accessToken, refreshToken }
    end
    
    Note over Browser,PG: Token Refresh
    Browser->>API: POST /auth/refresh (httpOnly cookie)
    API->>Redis: Validate + rotate refresh token
    Note over API,Redis: Token rotation: old token<br/>invalidated, new token issued
    API-->>Browser: { new accessToken, new refreshToken }
```

### 2.2 JWT Token Design

```typescript
// Access Token Payload (short-lived: 1 hour)
interface AccessTokenPayload {
  sub: string;      // Member ID (UUID)
  orgId: string;    // Organization ID
  role: Role;       // ADMIN | MANAGER | AGENT | VIEWER
  email: string;    // For display purposes
  iat: number;      // Issued at (Unix timestamp)
  exp: number;      // Expires at (iat + 3600)
}

// Token Configuration
const TOKEN_CONFIG = {
  accessToken: {
    algorithm: 'RS256',        // RSA asymmetric (public key can verify without secret)
    expiresIn: '1h',
    issuer: 'apnastack.com',
  },
  refreshToken: {
    algorithm: 'HS256',         // HMAC symmetric (only server verifies)
    expiresIn: '7d',
    storage: 'Redis (hashed)',  // SHA-256 hash stored in Redis
    rotation: true,             // New token on each refresh
    familyTracking: true,       // Detect token reuse → revoke family
  },
};
```

### 2.3 Password Security

| Aspect | Implementation |
|:--|:--|
| Hashing | bcrypt with cost factor 12 |
| Min length | 8 characters |
| Complexity | At least 1 uppercase, 1 lowercase, 1 number |
| Breached check | haveibeenpwned API (on registration) |
| Reset flow | Time-limited token (1 hour), single-use |
| Rate limit | 5 login attempts / minute per IP |
| Lockout | Account locked after 10 failed attempts (15 min) |

### 2.4 Session Management

| Feature | Implementation |
|:--|:--|
| Access token storage | JavaScript memory (NOT localStorage) |
| Refresh token storage | httpOnly, Secure, SameSite=Strict cookie |
| Token refresh | Silent — axios interceptor refreshes on 401 |
| Concurrent sessions | Max 5 per member (oldest revoked) |
| Logout | Invalidate refresh token in Redis |
| Forced logout | Admin can revoke all sessions for a member |

---

## 3. Authorization (RBAC)

### 3.1 RBAC Hierarchy

```mermaid
graph TD
    Admin["🔑 ADMIN<br/>Full access<br/>Settings, billing, API keys<br/>Team management"] --> Manager
    Manager["👔 MANAGER<br/>Everything except settings<br/>Campaigns, workflows<br/>Team view"] --> Agent
    Agent["👤 AGENT<br/>CRM operations<br/>Conversations, contacts<br/>Own deals"] --> Viewer
    Viewer["👁️ VIEWER<br/>Read-only access<br/>Dashboard, reports<br/>No modifications"]
    
    style Admin fill:#ef4444,color:#fff
    style Manager fill:#f59e0b,color:#fff
    style Agent fill:#3b82f6,color:#fff
    style Viewer fill:#6b7280,color:#fff
```

### 3.2 Permission Matrix

| Resource | Create | Read (All) | Read (Own) | Update | Delete | Assign |
|:--|:--:|:--:|:--:|:--:|:--:|:--:|
| **Contacts** | A,M,Ag | A,M,Ag | V | A,M,Ag | A,M | A,M |
| **Deals** | A,M,Ag | A,M | Ag,V | A,M,Ag(own) | A,M | A,M |
| **Conversations** | — | A,M | Ag | A,M,Ag(assigned) | — | A,M |
| **Campaigns** | A,M | A,M | — | A,M | A,M | — |
| **Workflows** | A,M | A,M | — | A,M | A,M | — |
| **Reports** | A,M | A,M,Ag | — | A,M | A,M | — |
| **Settings** | A | A | — | A | A | — |
| **API Keys** | A | A | — | — | A | — |
| **Team** | A | A,M | — | A | A | — |
| **Billing** | A | A | — | A | — | — |

> **Legend**: A = Admin, M = Manager, Ag = Agent, V = Viewer

### 3.3 RBAC Implementation

```typescript
// NestJS Guard Stack (executed in order)
@Controller('campaigns')
@UseGuards(JwtAuthGuard, RolesGuard)       // 1. Verify JWT, 2. Check role
export class CampaignController {
  
  @Post()
  @Roles(Role.MANAGER, Role.ADMIN)          // Decorator sets required roles
  @SetMetadata('action', 'create')
  create(@Body() dto: CreateCampaignDto, @CurrentUser() user: Member) {
    // RLS automatically filters by user.orgId
  }
}

// RolesGuard implementation
@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<Role[]>('roles', context.getHandler());
    if (!requiredRoles) return true;  // No role restriction
    
    const user = context.switchToHttp().getRequest().user;
    return requiredRoles.includes(user.role);
  }
}
```

---

## 4. Encryption

### 4.1 Encryption at Transit

| Connection | Encryption | Protocol |
|:--|:--|:--|
| Browser → Cloudflare | TLS 1.3 | HTTPS |
| Cloudflare → Nginx | TLS 1.2+ (Full Strict) | HTTPS |
| Nginx → App containers | Plaintext (localhost only) | HTTP |
| App → PostgreSQL | TLS 1.2 (sslmode=require) | PostgreSQL wire protocol |
| App → Redis | Plaintext (localhost only) | RESP |
| App → External APIs | TLS 1.2+ | HTTPS |

### 4.2 Encryption at Rest

```mermaid
graph LR
    subgraph App["Application Layer"]
        PII["PII Data<br/>(email, phone)"]
        Keys["Encryption Key<br/>(32 bytes, from env)"]
    end
    
    subgraph Encrypt["Encryption Process"]
        AES["AES-256-GCM<br/>Authenticated Encryption"]
        IV["Random 12-byte IV<br/>(prepended to ciphertext)"]
    end
    
    subgraph Store["Storage"]
        DB["PostgreSQL<br/>email_encrypted column<br/>email_hash column"]
    end
    
    PII --> AES
    Keys --> AES
    IV --> AES
    AES --> DB
    
    style App fill:#3b82f6,color:#fff
    style Encrypt fill:#8b5cf6,color:#fff
    style Store fill:#22c55e,color:#fff
```

```typescript
// lib/encryption.ts
import { createCipheriv, createDecipheriv, randomBytes, createHash } from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex');  // 32 bytes
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

export function encrypt(plaintext: string): string {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, KEY, iv);
  
  let encrypted = cipher.update(plaintext, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag();
  
  // IV + AuthTag + Ciphertext (all hex-encoded)
  return iv.toString('hex') + authTag.toString('hex') + encrypted;
}

export function decrypt(ciphertext: string): string {
  const iv = Buffer.from(ciphertext.slice(0, 24), 'hex');
  const authTag = Buffer.from(ciphertext.slice(24, 56), 'hex');
  const encrypted = ciphertext.slice(56);
  
  const decipher = createDecipheriv(ALGORITHM, KEY, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

// One-way hash for lookups (can't be reversed)
export function hashForLookup(value: string): string {
  return createHash('sha256')
    .update(value.toLowerCase().trim())
    .digest('hex');
}
```

### 4.3 What Gets Encrypted

| Field | Encryption | Hash for Lookup | Why |
|:--|:--:|:--:|:--|
| `email` | AES-256-GCM | SHA-256 | PII, needed for dedup |
| `phone` | AES-256-GCM | SHA-256 | PII, needed for dedup |
| `channel_configs.credentials` | AES-256-GCM | ❌ | WhatsApp tokens, API keys |
| `password` | bcrypt (12) | ❌ | One-way hash, not reversible |
| `api_keys.key` | ❌ | SHA-256 | Shown once, stored as hash |
| `messages.content` | ❌ | ❌ | Volume too high; encrypt at disk level |
| `deal.value` | ❌ | ❌ | Needs aggregation (SUM, AVG) |

### 4.4 Key Management

| Aspect | Current (Phase 1) | Future (Phase 2+) |
|:--|:--|:--|
| Key storage | Environment variable | HashiCorp Vault |
| Key rotation | Manual (quarterly) | Automated with key versioning |
| Key backup | Encrypted in password manager | Vault auto-backup |
| Key per tenant | ❌ Single key | ✅ Per-org keys (Vault) |

---

## 5. OWASP Top 10 Mitigations

### 5.1 Mitigation Matrix

| # | OWASP Risk | Mitigation | Implementation |
|:--|:--|:--|:--|
| A01 | **Broken Access Control** | RLS + RBAC + JWT | RLS enforces tenant isolation at DB level. Roles checked by NestJS guards. JWT carries orgId. |
| A02 | **Cryptographic Failures** | AES-256-GCM + TLS 1.3 | PII encrypted before storage. All transit over TLS. bcrypt for passwords. |
| A03 | **Injection** | Prisma ORM (parameterized) | Zero raw SQL in application code. `$queryRaw` uses parameterized queries. Zod validates all input. |
| A04 | **Insecure Design** | Threat modeling (STRIDE) | This security architecture document. Defense-in-depth. Fail-secure defaults. |
| A05 | **Security Misconfiguration** | Docker hardening + headers | Non-root containers. Security headers (HSTS, CSP, X-Frame). No default credentials. |
| A06 | **Vulnerable Components** | Dependabot + Trivy | Automated dependency scanning. npm audit in CI. Docker image scanning. |
| A07 | **Authentication Failures** | JWT + bcrypt + rate limiting | Token rotation, family tracking. 5 attempts/min. Account lockout. |
| A08 | **Data Integrity Failures** | Signed JWTs + webhook HMAC | RS256 for access tokens. SHA-256 HMAC for webhook verification. |
| A09 | **Logging & Monitoring Failures** | Pino + Sentry + audit log | Structured logging, error tracking, all mutations audited. |
| A10 | **Server-Side Request Forgery** | URL allowlist for webhooks | Webhook URLs validated against allowlist. No user-controlled internal URLs. |

### 5.2 Input Validation Flow

```mermaid
flowchart LR
    Input[User Input] --> Zod{Zod Schema<br/>Validation}
    Zod -->|Invalid| E400[400 Error +<br/>Field-level errors]
    Zod -->|Valid| Sanitize[Sanitize<br/>DOMPurify for HTML<br/>trim whitespace]
    Sanitize --> Prisma[Prisma ORM<br/>Parameterized Query]
    Prisma --> DB[(PostgreSQL)]
    
    style E400 fill:#ef4444,color:#fff
    style DB fill:#22c55e,color:#fff
```

### 5.3 Content Security Policy

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval';
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob: https://storage.apnastack.com;
  font-src 'self';
  connect-src 'self' 
    https://api.apnastack.com 
    wss://api.apnastack.com
    https://*.sentry.io;
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
```

---

## 6. Multi-Tenancy Security

### 6.1 Tenant Isolation Architecture

```mermaid
graph TB
    subgraph Request["Incoming Request"]
        JWT["JWT: { orgId: 'org_abc', role: 'AGENT' }"]
    end
    
    subgraph Layer1["Layer 1: Application"]
        Guard["AuthGuard → extract orgId"]
        Middleware["TenantMiddleware → SET app.org_id"]
    end
    
    subgraph Layer2["Layer 2: Database"]
        RLS["RLS Policy: org_id = current_setting('app.org_id')"]
        Query["SELECT * FROM contacts<br/>WHERE name LIKE '%amit%'<br/><em>RLS auto-appends: AND org_id = 'org_abc'</em>"]
    end
    
    subgraph Layer3["Layer 3: Storage"]
        S3["MinIO path: /org_abc/files/attachment.pdf"]
    end
    
    JWT --> Guard --> Middleware --> RLS --> Query
    Guard --> S3
    
    style Request fill:#f59e0b,color:#fff
    style Layer1 fill:#3b82f6,color:#fff
    style Layer2 fill:#22c55e,color:#fff
    style Layer3 fill:#8b5cf6,color:#fff
```

### 6.2 Cross-Tenant Attack Prevention

| Attack Vector | Mitigation |
|:--|:--|
| IDOR (change contact ID in URL) | RLS ensures query returns nothing if contact not in user's org |
| JWT tampering (change orgId) | RS256 signature verification; tampering invalidates token |
| SQL injection to bypass RLS | Prisma parameterized queries; no raw SQL from user input |
| API key from another org | API key hashed; lookup includes org_id verification |
| File access across tenants | MinIO bucket policy: prefix-based access per org |
| Cache poisoning | Cache keys prefixed with `org:{orgId}:` |
| WebSocket eavesdropping | Socket.io rooms scoped to `org_{orgId}` |

---

## 7. API Security

### 7.1 Security Headers

| Header | Value | Purpose |
|:--|:--|:--|
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | Force HTTPS |
| `X-Content-Type-Options` | `nosniff` | Prevent MIME sniffing |
| `X-Frame-Options` | `DENY` | Prevent clickjacking |
| `X-XSS-Protection` | `1; mode=block` | XSS filter |
| `Content-Security-Policy` | See §5.3 | Control resource loading |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Limit referrer info |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | Disable unused browser features |
| `X-Request-Id` | `req_<uuid>` | Request tracing |

### 7.2 Rate Limiting Strategy

```mermaid
graph TD
    Request[Incoming Request] --> Global{Global Rate Limit<br/>100 req/min per IP}
    Global -->|Exceeded| E429a[429 Too Many Requests]
    Global -->|OK| Auth{Authenticated?}
    Auth -->|No| PublicLimit{Public Limit<br/>20 req/min per IP}
    Auth -->|Yes| TenantLimit{Tenant Limit<br/>Based on plan}
    PublicLimit -->|Exceeded| E429b[429]
    TenantLimit -->|Exceeded| E429c[429]
    PublicLimit --> Process
    TenantLimit --> Endpoint{Endpoint-Specific<br/>Limits?}
    Endpoint -->|Yes| SpecialLimit{e.g., /auth/login<br/>5 req/min per IP}
    Endpoint -->|No| Process[Process Request]
    SpecialLimit -->|Exceeded| E429d[429]
    SpecialLimit --> Process
    
    style E429a fill:#ef4444,color:#fff
    style E429b fill:#ef4444,color:#fff
    style E429c fill:#ef4444,color:#fff
    style E429d fill:#ef4444,color:#fff
    style Process fill:#22c55e,color:#fff
```

### 7.3 Webhook Security

```typescript
// Verifying incoming webhooks from Meta (WhatsApp, Instagram, Facebook)
function verifyMetaWebhook(req: Request): boolean {
  const signature = req.headers['x-hub-signature-256'];
  const payload = JSON.stringify(req.body);
  
  const expected = crypto
    .createHmac('sha256', process.env.META_APP_SECRET!)
    .update(payload)
    .digest('hex');
  
  // Timing-safe comparison to prevent timing attacks
  return crypto.timingSafeEqual(
    Buffer.from(`sha256=${expected}`),
    Buffer.from(signature as string)
  );
}

// Outgoing webhooks to customers
function signOutgoingWebhook(payload: string, secret: string): string {
  return `sha256=${crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex')}`;
}
```

---

## 8. Data Privacy & Compliance

### 8.1 Data Classification

| Classification | Examples | Storage | Access | Retention |
|:--|:--|:--|:--|:--|
| **Restricted** | Passwords, API keys, encryption keys | Hashed/encrypted | System only | Until changed |
| **Confidential** | Email, phone, channel credentials | AES-256-GCM encrypted | Org admins + system | Until deletion |
| **Internal** | Deal values, conversation content | Plaintext in DB | Org members (role-based) | Org-controlled |
| **Public** | Organization name, plan type | Plaintext in DB | Anyone with auth | Indefinite |

### 8.2 GDPR-Ready Features

| GDPR Right | Implementation | Endpoint |
|:--|:--|:--|
| **Right to Access** | Export all user data as JSON/CSV | `GET /contacts/:id/data-export` |
| **Right to Erasure** | Hard-delete contact + CASCADE | `DELETE /contacts/:id?hard=true` |
| **Right to Portability** | Standard CSV/JSON export | `POST /contacts/export` |
| **Right to Rectification** | Standard update endpoints | `PUT /contacts/:id` |
| **Data Minimization** | Only collect necessary fields | Schema design (no unnecessary PII) |
| **Consent Management** | Opt-in tracking for campaigns | `contact.marketing_consent` field |
| **Breach Notification** | Incident response plan (§11) | Manual process (72-hour window) |

### 8.3 Data Retention

| Data Type | Default Retention | After Deletion | Backup Retention |
|:--|:--|:--|:--|
| Account data | Until account closure | 30 days (soft-delete) then hard-delete | 90 days |
| Contacts | Until org deletes | 30 days soft-delete | 90 days |
| Messages | 2 years | Permanent (audit) | 90 days |
| Audit logs | 1 year | Archived to cold storage | 3 years |
| Session tokens | 7 days (refresh) | Immediately purged | Not backed up |
| Backups | per schedule | Expiry per retention policy | N/A |

---

## 9. Threat Model (STRIDE)

### 9.1 STRIDE Analysis

```mermaid
mindmap
    root((ApnaStack<br/>Threats))
        Spoofing
            Stolen JWT tokens
            Forged webhook signatures
            Account takeover
        Tampering
            Modified API requests
            Cache poisoning
            Database manipulation
        Repudiation
            Denied actions
            Missing audit trail
            Log deletion
        Information Disclosure
            Cross-tenant data leak
            Error message leakage
            API enumeration
        Denial of Service
            API flooding
            Campaign spam
            Queue exhaustion
        Elevation of Privilege
            Role escalation
            JWT manipulation
            Admin impersonation
```

### 9.2 Top Threats & Mitigations

| # | Threat | STRIDE | Severity | Mitigation | Status |
|:--|:--|:--|:--:|:--|:--:|
| T1 | **Cross-tenant data access** | Information Disclosure | 🔴 Critical | RLS + org_id in JWT + cache prefixing | ✅ Implemented |
| T2 | **Account takeover** | Spoofing | 🔴 Critical | bcrypt + rate limiting + token rotation | ✅ Implemented |
| T3 | **SQL injection** | Tampering | 🔴 Critical | Prisma ORM (parameterized) + Zod validation | ✅ Implemented |
| T4 | **XSS** | Tampering | 🟡 High | CSP headers + React auto-escaping + DOMPurify | ✅ Implemented |
| T5 | **API rate abuse** | Denial of Service | 🟡 High | Multi-layer rate limiting (IP + org + endpoint) | ✅ Implemented |
| T6 | **Webhook forgery** | Spoofing | 🟡 High | HMAC-SHA256 signature verification | ✅ Implemented |
| T7 | **Insecure direct object reference** | Information Disclosure | 🟡 High | RLS (DB-level enforcement) | ✅ Implemented |
| T8 | **JWT tampering** | Elevation of Privilege | 🟡 High | RS256 asymmetric signing | ✅ Implemented |
| T9 | **Brute-force password** | Spoofing | 🟡 Medium | Rate limit (5/min) + lockout (10 attempts) | ✅ Implemented |
| T10 | **Missing audit trail** | Repudiation | 🟡 Medium | Audit log for all mutations | ✅ Designed |

---

## 10. Security Testing

### 10.1 Testing Strategy

| Test Type | Tool | Schedule | What It Covers |
|:--|:--|:--|:--|
| **Dependency scanning** | Dependabot + npm audit | Every PR | Known CVEs in dependencies |
| **Container scanning** | Trivy | Every build | Vulnerabilities in Docker images |
| **SAST** | ESLint security plugin | Every PR | Insecure code patterns |
| **Secret scanning** | GitHub Secret Scanning | Continuous | Leaked keys in repository |
| **DAST** (future) | OWASP ZAP | Weekly | Runtime vulnerability scanning |
| **Penetration testing** (future) | Manual / BugCrowd | Quarterly | Full-spectrum security assessment |

### 10.2 Security Test Cases

| Test | Expected Result |
|:--|:--|
| Access contact from another org | 404 Not Found (not 403, to prevent enumeration) |
| Login with wrong password (6th attempt) | 429 Rate Limited |
| Send request without Authorization header | 401 Authentication Required |
| Agent tries to access /settings | 403 Forbidden |
| Malformed JWT token | 401 Invalid Token |
| SQL injection in search (`'; DROP TABLE contacts; --`) | Normal search results (Prisma parameterizes) |
| XSS in contact name (`<script>alert(1)</script>`) | Stored as text, rendered escaped |
| Access api-keys endpoint as AGENT role | 403 Forbidden |
| Expired JWT (1h old) | 401 Token Expired |
| Reuse refresh token (already rotated) | All family tokens revoked, forced re-login |

---

## 11. Incident Response

### 11.1 Incident Severity Levels

| Level | Description | Response Time | Example |
|:--|:--|:--|:--|
| **P0 — Critical** | Data breach or complete service outage | < 15 min | Cross-tenant data exposed |
| **P1 — High** | Major feature broken, security vulnerability | < 1 hour | Authentication bypass found |
| **P2 — Medium** | Feature degraded, non-critical vulnerability | < 4 hours | Rate limiting not working |
| **P3 — Low** | Minor issue, informational | < 24 hours | Dependency CVE (no exploit path) |

### 11.2 Incident Response Playbook

```mermaid
flowchart TD
    Detect[Detect Incident<br/>Sentry / Uptime / User Report] --> Assess{Assess<br/>Severity}
    Assess -->|P0/P1| Immediate[Immediate Actions<br/>1. Acknowledge in Discord<br/>2. Status page update<br/>3. Isolate affected system]
    Assess -->|P2/P3| Queue[Queue for<br/>business hours]
    
    Immediate --> Investigate[Investigate<br/>Check logs, identify scope]
    Investigate --> Contain[Contain<br/>Revoke tokens / block IPs /<br/>disable feature]
    Contain --> Fix[Fix<br/>Deploy patch or<br/>rollback]
    Fix --> Verify[Verify<br/>Confirm fix,<br/>check for recurrence]
    Verify --> Notify[Notify<br/>Affected users,<br/>regulators if required]
    Notify --> PostMortem[Post-Mortem<br/>Root cause, timeline,<br/>action items]
    
    style Detect fill:#ef4444,color:#fff
    style Fix fill:#22c55e,color:#fff
    style PostMortem fill:#3b82f6,color:#fff
```

---

## 12. Security Roadmap

### 12.1 Implementation Phases

| Phase | Timeline | Features |
|:--|:--|:--|
| **Phase 1 (MVP)** | Sprint 1-4 | JWT auth, bcrypt, RLS, RBAC, input validation, security headers, rate limiting |
| **Phase 2 (Beta)** | Sprint 5-8 | Audit logging, encryption at rest (PII), webhook HMAC, Dependabot |
| **Phase 3 (GA)** | Sprint 9-12 | DAST scanning, secret rotation, account lockout, session management |
| **Phase 4 (Enterprise)** | Post-GA | SSO (SAML/OIDC), MFA (TOTP), IP allowlisting, SOC 2 prep, per-tenant encryption keys |

### 12.2 Security Maturity Model

| Capability | Current | Target (6 months) | Ideal |
|:--|:--:|:--:|:--:|
| Authentication | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ (MFA + Passwordless) |
| Authorization | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ (ABAC) |
| Encryption | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ (Per-tenant keys) |
| Monitoring | ⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ (SIEM) |
| Compliance | ⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ (SOC 2 + ISO 27001) |
| Incident Response | ⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ (Runbooks + Chaos) |

---

## 📎 Appendix

### A. Security Checklist (Pre-Launch)

- [ ] All sensitive environment variables in `.env` (not committed)
- [ ] GitHub Secret Scanning enabled
- [ ] Dependabot enabled for npm + Docker
- [ ] bcrypt cost factor ≥ 12
- [ ] JWT RS256 with key rotation plan
- [ ] RLS enabled on all tenant tables (test verified)
- [ ] PII encryption verified (email + phone)
- [ ] Security headers verified (securityheaders.com A+)
- [ ] Rate limiting active on auth + API endpoints
- [ ] HTTPS forced (HTTP → 301 redirect)
- [ ] No sensitive data in error messages
- [ ] File upload validated (type, size, no path traversal)
- [ ] CORS configured (only allowed origins)
- [ ] npm audit with 0 critical/high vulnerabilities
- [ ] Docker images scanned (Trivy)

### B. Cross-Reference

| This Document | Referenced By |
|:--|:--|
| Auth Architecture → | API Design (auth flow), Frontend (token storage) |
| RBAC Matrix → | API Design (role annotations), Sprint files |
| Encryption → | Database Design (encrypted columns) |
| OWASP Mitigations → | Testing Strategy (security tests) |
| Multi-Tenancy → | Database Design (RLS), System Architecture |
| Incident Response → | Infrastructure Design (monitoring), RAID Log |

---

> **Document Status**: Draft v1.0  
> **Interview Focal Points**: Defense-in-depth diagram, JWT design (RS256 access + HS256 refresh), RLS tenant isolation, OWASP mitigations, STRIDE threat model  
> **Feeds Into**: `10_Testing_Strategy.md`, `15_NFR_SLA_Targets.md`, Sprint implementation files
