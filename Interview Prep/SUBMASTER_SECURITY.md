# Sub-Master: Security & Compliance

> **Interview Prep - Deep Dive into Security Architecture, Privacy & Regulatory Compliance**
> 
> *Parent Document: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*

---

## 📋 Quick Reference

Use this document when asked about:
- Security architecture and practices
- Data privacy and GDPR compliance
- Authentication and authorization
- Encryption and data protection
- Incident response
- Vulnerability management

---

## 🔒 Security Architecture

### Defense in Depth

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     SECURITY LAYERS                                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  LAYER 1: EDGE / PERIMETER                                                  │
│  ─────────────────────────────                                              │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ CDN (Azure CDN / Cloudflare)                                        │   │
│  │ • DDoS protection                                                    │   │
│  │ • WAF (Web Application Firewall)                                    │   │
│  │ • Rate limiting                                                      │   │
│  │ • Bot detection                                                      │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
│  LAYER 2: NETWORK                  ▼                                        │
│  ────────────────────                                                       │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ Azure Virtual Network                                               │   │
│  │ • Private subnets                                                   │   │
│  │ • Network security groups                                           │   │
│  │ • Private endpoints (no public IPs for DB)                         │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
│  LAYER 3: APPLICATION              ▼                                        │
│  ────────────────────────                                                   │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ Next.js Application                                                 │   │
│  │ • Authentication (NextAuth.js)                                      │   │
│  │ • Authorization (role-based)                                        │   │
│  │ • Input validation                                                  │   │
│  │ • Output encoding                                                   │   │
│  │ • CSRF protection                                                   │   │
│  │ • Security headers                                                  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                        │
│  LAYER 4: DATA                     ▼                                        │
│  ─────────────────                                                          │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ Data Protection                                                     │   │
│  │ • Encryption at rest (AES-256)                                      │   │
│  │ • Encryption in transit (TLS 1.3)                                   │   │
│  │ • API key encryption (AES-256-GCM)                                  │   │
│  │ • Database access controls                                          │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Authentication Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     AUTHENTICATION FLOW                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   USER                                                                      │
│     │                                                                       │
│     ▼                                                                       │
│   ┌─────────────────┐                                                       │
│   │  Login Request  │                                                       │
│   └────────┬────────┘                                                       │
│            │                                                                │
│            ▼                                                                │
│   ┌─────────────────┐        ┌──────────────────┐                          │
│   │    NextAuth     │───────▶│   OAuth Provider │                          │
│   │                 │◀───────│   (Google, etc.) │                          │
│   └────────┬────────┘        └──────────────────┘                          │
│            │                                                                │
│            │ (Token exchange)                                               │
│            ▼                                                                │
│   ┌─────────────────┐        ┌──────────────────┐                          │
│   │   Create/Get    │───────▶│    PostgreSQL    │                          │
│   │   User Record   │◀───────│   (User table)   │                          │
│   └────────┬────────┘        └──────────────────┘                          │
│            │                                                                │
│            ▼                                                                │
│   ┌─────────────────┐                                                       │
│   │  Session Token  │  (Stored in HTTP-only, Secure cookie)                │
│   │    Created      │                                                       │
│   └────────┬────────┘                                                       │
│            │                                                                │
│            ▼                                                                │
│   ┌─────────────────┐                                                       │
│   │   Authenticated │                                                       │
│   │      User       │                                                       │
│   └─────────────────┘                                                       │
│                                                                             │
│   SESSION PROPERTIES:                                                       │
│   • HTTP-only cookie (no JS access)                                        │
│   • Secure flag (HTTPS only)                                               │
│   • SameSite=Lax (CSRF protection)                                         │
│   • 30-day expiration                                                      │
│   • Rolling sessions (extended on activity)                                │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Authorization Model

```typescript
// Role-Based Access Control (RBAC)

enum Role {
  USER = 'user',           // Basic reader
  CREATOR = 'creator',     // Newsletter creator
  PREMIUM = 'premium',     // Paid subscriber
  ADMIN = 'admin',         // Internal admin
}

enum Permission {
  // Reading
  READ_INBOX = 'read:inbox',
  READ_EXPLORE = 'read:explore',
  
  // Creator
  CREATE_NEWSLETTER = 'create:newsletter',
  MANAGE_SUBSCRIBERS = 'manage:subscribers',
  VIEW_ANALYTICS = 'view:analytics',
  
  // Premium
  USE_AI_SUMMARY = 'use:ai_summary',
  USE_AUDIO = 'use:audio',
  
  // Admin
  MANAGE_USERS = 'manage:users',
  VIEW_SYSTEM = 'view:system',
}

const rolePermissions: Record<Role, Permission[]> = {
  [Role.USER]: [
    Permission.READ_INBOX,
    Permission.READ_EXPLORE,
  ],
  [Role.CREATOR]: [
    // Inherits USER
    Permission.CREATE_NEWSLETTER,
    Permission.MANAGE_SUBSCRIBERS,
    Permission.VIEW_ANALYTICS,
  ],
  [Role.PREMIUM]: [
    // Inherits USER
    Permission.USE_AI_SUMMARY,
    Permission.USE_AUDIO,
  ],
  [Role.ADMIN]: [
    // All permissions
  ],
};

// Middleware usage
async function requirePermission(
  permission: Permission,
  userId: string
): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { roles: true },
  });
  
  return user?.roles.some(role => 
    rolePermissions[role]?.includes(permission)
  );
}
```

---

## 🛡️ Data Protection

### Encryption Standards

| Data Type | At Rest | In Transit | Key Management |
|-----------|---------|------------|----------------|
| User data | AES-256 (Azure) | TLS 1.3 | Azure managed |
| API keys (BYOK) | AES-256-GCM | TLS 1.3 | Key Vault |
| Session tokens | Hashed (SHA-256) | Secure cookie | Auto-rotation |
| Passwords | N/A (OAuth only) | TLS 1.3 | N/A |
| Backups | AES-256 | TLS 1.3 | Azure managed |

### API Key Encryption (BYOK)

```typescript
// lib/security/encryption.ts

import { createCipheriv, createDecipheriv, randomBytes, scrypt } from 'crypto';
import { promisify } from 'util';

const scryptAsync = promisify(scrypt);
const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32;
const IV_LENGTH = 16;
const SALT_LENGTH = 16;
const AUTH_TAG_LENGTH = 16;

export async function encryptApiKey(
  apiKey: string,
  masterKey: string
): Promise<string> {
  // Generate salt and derive key
  const salt = randomBytes(SALT_LENGTH);
  const key = await scryptAsync(masterKey, salt, KEY_LENGTH) as Buffer;
  
  // Generate IV and encrypt
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  
  let encrypted = cipher.update(apiKey, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag();
  
  // Combine: salt + iv + authTag + encrypted
  return Buffer.concat([
    salt,
    iv,
    authTag,
    Buffer.from(encrypted, 'hex'),
  ]).toString('base64');
}

export async function decryptApiKey(
  encryptedKey: string,
  masterKey: string
): Promise<string> {
  const data = Buffer.from(encryptedKey, 'base64');
  
  // Extract components
  const salt = data.subarray(0, SALT_LENGTH);
  const iv = data.subarray(SALT_LENGTH, SALT_LENGTH + IV_LENGTH);
  const authTag = data.subarray(
    SALT_LENGTH + IV_LENGTH,
    SALT_LENGTH + IV_LENGTH + AUTH_TAG_LENGTH
  );
  const encrypted = data.subarray(SALT_LENGTH + IV_LENGTH + AUTH_TAG_LENGTH);
  
  // Derive key and decrypt
  const key = await scryptAsync(masterKey, salt, KEY_LENGTH) as Buffer;
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encrypted);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  
  return decrypted.toString('utf8');
}
```

---

## 📜 GDPR Compliance

### GDPR Requirements & Implementation

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     GDPR COMPLIANCE MATRIX                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  REQUIREMENT                          OUR IMPLEMENTATION                    │
│  ───────────                          ──────────────────                    │
│                                                                             │
│  1. LAWFUL BASIS                                                            │
│     └── Consent for marketing         ☑ Opt-in email preferences           │
│     └── Contract for service          ☑ Terms of Service on signup         │
│     └── Legitimate interest for core  ☑ Documented in privacy policy       │
│                                                                             │
│  2. DATA MINIMIZATION                                                       │
│     └── Collect only necessary data   ☑ Minimal user profile               │
│     └── Retention limits              ☑ 90-day log retention               │
│                                                                             │
│  3. RIGHT TO ACCESS                                                         │
│     └── Export user data              ☑ Settings → Export Data             │
│     └── Machine-readable format       ☑ JSON export                        │
│                                                                             │
│  4. RIGHT TO ERASURE                                                        │
│     └── Delete account                ☑ Settings → Delete Account          │
│     └── Cascade to all related data   ☑ Soft delete + 30-day purge        │
│                                                                             │
│  5. RIGHT TO RECTIFICATION                                                  │
│     └── Edit personal data            ☑ Profile editing                    │
│                                                                             │
│  6. DATA PORTABILITY                                                        │
│     └── Export in standard format     ☑ JSON export (subscriptions, etc.)  │
│                                                                             │
│  7. PRIVACY BY DESIGN                                                       │
│     └── Built into architecture       ☑ Encryption, minimal logging        │
│                                                                             │
│  8. DATA PROTECTION OFFICER                                                 │
│     └── Required for large scale      ☐ Not required yet                   │
│                                                                             │
│  9. BREACH NOTIFICATION                                                     │
│     └── 72-hour notification          ☑ Incident response plan             │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### User Data Export

```typescript
// api/user/export/route.ts

export async function GET(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return new Response('Unauthorized', { status: 401 });
  }
  
  const userId = session.user.id;
  
  // Collect all user data
  const userData = {
    profile: await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        image: true,
        createdAt: true,
      },
    }),
    subscriptions: await prisma.subscription.findMany({
      where: { userId },
      include: { newspaper: { select: { name: true } } },
    }),
    bookmarks: await prisma.bookmark.findMany({
      where: { userId },
      include: { post: { select: { title: true } } },
    }),
    readingHistory: await prisma.readingProgress.findMany({
      where: { userId },
      select: { postId: true, completedAt: true },
    }),
    settings: await prisma.userSettings.findFirst({
      where: { userId },
    }),
  };
  
  return new Response(JSON.stringify(userData, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="letterstack-data-${userId}.json"`,
    },
  });
}
```

### Account Deletion

```typescript
// Soft delete with 30-day grace period
async function initiateAccountDeletion(userId: string) {
  // Mark for deletion
  await prisma.user.update({
    where: { id: userId },
    data: {
      deletionRequestedAt: new Date(),
      deletionScheduledFor: addDays(new Date(), 30),
    },
  });
  
  // Send confirmation email
  await sendEmail(user.email, 'Account Deletion Requested', {
    template: 'account-deletion',
    data: { deletionDate: addDays(new Date(), 30) },
  });
  
  // Log for audit
  await auditLog.create({
    action: 'DELETION_REQUESTED',
    userId,
    ipAddress: request.ip,
  });
}

// Cron job: Permanent deletion after 30 days
async function purgeScheduledDeletions() {
  const usersToDelete = await prisma.user.findMany({
    where: {
      deletionScheduledFor: { lte: new Date() },
    },
  });
  
  for (const user of usersToDelete) {
    await prisma.$transaction([
      // Delete all related data
      prisma.subscription.deleteMany({ where: { userId: user.id } }),
      prisma.bookmark.deleteMany({ where: { userId: user.id } }),
      prisma.readingProgress.deleteMany({ where: { userId: user.id } }),
      prisma.userSettings.deleteMany({ where: { userId: user.id } }),
      prisma.aiConfig.deleteMany({ where: { userId: user.id } }),
      
      // Finally delete user
      prisma.user.delete({ where: { id: user.id } }),
    ]);
    
    await auditLog.create({
      action: 'USER_PERMANENTLY_DELETED',
      userId: user.id,
    });
  }
}
```

---

## 🔐 Security Headers

### HTTP Security Headers

```typescript
// next.config.js or middleware.ts

const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Content-Security-Policy',
    value: `
      default-src 'self';
      script-src 'self' 'unsafe-inline' 'unsafe-eval';
      style-src 'self' 'unsafe-inline';
      img-src 'self' data: https:;
      font-src 'self';
      connect-src 'self' https://api.letterstack.com;
      frame-ancestors 'none';
    `.replace(/\s+/g, ' ').trim(),
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
];
```

---

## ⚠️ Vulnerability Management

### Security Scanning

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     SECURITY SCANNING PIPELINE                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  PRE-COMMIT                                                                 │
│  ──────────                                                                 │
│  • git-secrets: Prevent secrets in commits                                 │
│  • Dependency check: npm audit                                             │
│                                                                             │
│  CI/CD PIPELINE                                                             │
│  ──────────────                                                             │
│  • SAST: CodeQL analysis                                                   │
│  • Dependencies: Dependabot + Snyk                                         │
│  • Container: Trivy scan                                                   │
│  • Secrets: TruffleHog                                                     │
│                                                                             │
│  PRODUCTION                                                                 │
│  ──────────                                                                 │
│  • WAF: Azure WAF protection                                               │
│  • Monitoring: Azure Defender                                              │
│  • Pen testing: Quarterly (planned)                                        │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Dependency Management

```yaml
# .github/dependabot.yml

version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 10
    labels:
      - "dependencies"
    reviewers:
      - "security-team"
    
    # Group minor/patch updates
    groups:
      production-dependencies:
        patterns:
          - "*"
        update-types:
          - "minor"
          - "patch"
```

---

## 🎤 Interview Questions & Answers

### Q: "How do you handle user data privacy?"

> "Privacy is built into our architecture, not bolted on:
> 
> **1. Data Minimization**: We only collect what's necessary. Email, name, and profile picture for authentication. Reading history for recommendations.
> 
> **2. Encryption**: All data encrypted at rest (AES-256) and in transit (TLS 1.3). BYOK API keys are encrypted with AES-256-GCM before storage.
> 
> **3. Access Controls**: Role-based access. Even our team can't access user content without audit logging.
> 
> **4. User Rights**: GDPR-compliant data export and deletion. Users can download all their data or delete their account completely.
> 
> **5. Transparency**: Clear privacy policy explaining what we collect, why, and how long we keep it."

### Q: "How are you GDPR compliant?"

> "We implement all key GDPR requirements:
> 
> **Lawful Basis**: Consent for marketing, contract for service, legitimate interest documented.
> 
> **User Rights**:
> - Right to access: Data export in settings
> - Right to erasure: Account deletion with 30-day grace period
> - Right to rectification: Profile editing
> - Right to portability: JSON export
> 
> **Technical Measures**:
> - Encryption everywhere
> - Minimal data collection
> - 90-day log retention
> - Privacy by design
> 
> **Process**:
> - Incident response plan for breach notification (72-hour requirement)
> - Data processing records maintained
> - Regular privacy impact assessments"

### Q: "How do you secure API keys users provide (BYOK)?"

> "This is critical since users trust us with their AI provider keys:
> 
> **1. Encryption**: AES-256-GCM encryption with a per-key salt. Even if our database is compromised, keys are encrypted.
> 
> **2. Key Management**: Master encryption key stored in Azure Key Vault, not in code or environment variables.
> 
> **3. Access Pattern**: Keys are decrypted only in memory, only when needed for AI calls. Never logged, never cached.
> 
> **4. Validation**: We validate keys work before storing, so users know immediately if there's an issue.
> 
> **5. Audit**: All key access is logged for audit purposes.
> 
> We treat user API keys like we'd treat passwords - they're sensitive credentials."

### Q: "What would you do if there was a data breach?"

> "We have an incident response plan:
> 
> **1. Contain** (First hour):
> - Isolate affected systems
> - Revoke compromised credentials
> - Preserve evidence
> 
> **2. Assess** (Day 1):
> - Determine scope: what data, how many users
> - Identify attack vector
> - Engage security expert if needed
> 
> **3. Notify** (Within 72 hours per GDPR):
> - Notify regulatory authorities if required
> - Notify affected users
> - Explain what happened, what we're doing, what they should do
> 
> **4. Remediate** (Week 1):
> - Patch vulnerability
> - Rotate all secrets
> - Implement additional controls
> 
> **5. Learn** (Post-incident):
> - Root cause analysis
> - Update security practices
> - Communicate improvements to users
> 
> Transparency is key - hiding breaches damages trust more than the breach itself."

---

## 🔗 Related Documents

- [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md) - Master overview
- [SUBMASTER_TECHNICAL.md](./SUBMASTER_TECHNICAL.md) - System architecture
- [SUBMASTER_AZURE.md](./SUBMASTER_AZURE.md) - Cloud security
- [SUBMASTER_AI.md](./SUBMASTER_AI.md) - BYOK security

---

*Sub-Master: Security & Compliance v1.0*
*Parent: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*
