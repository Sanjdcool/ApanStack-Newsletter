# Workstream 5: Security & Compliance Charter

> **Interview Quick Reference** `[AI ARCHITECT] [TPM] [CONSULTANT]`
> 
> **Scope:** Security hardening, data protection, compliance (GDPR, SOC 2 readiness), and AI safety. Critical foundation for enterprise trust and marketplace payments.

---

## 1. Workstream Overview

| Attribute | Value |
|-----------|-------|
| **Workstream ID** | WS5 |
| **Name** | Security & Compliance |
| **Owner** | CTO / Founder |
| **Duration** | Month 6-18 (ongoing) |
| **Investment** | 10% of total budget |
| **Framework** | NIST Cybersecurity Framework |

### Why Security Matters

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    SECURITY DRIVERS                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   1. PAYMENTS (WS4)                                                         │
│      Marketplace requires PCI-DSS compliance                                │
│      Escrow handling needs security audit                                   │
│                                                                              │
│   2. USER DATA (WS3)                                                        │
│      Job seeker profiles = PII                                              │
│      GDPR compliance required for EU users                                  │
│                                                                              │
│   3. AI KEYS (WS2)                                                          │
│      BYOK stores user API keys                                              │
│      Key compromise = critical breach                                       │
│                                                                              │
│   4. ENTERPRISE SALES                                                       │
│      B2B customers require SOC 2 Type II                                    │
│      Security questionnaires are common                                     │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. NIST Cybersecurity Framework

### Framework Alignment

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    NIST CSF FUNCTIONS                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐              │
│   │IDENTIFY │→│ PROTECT │→│ DETECT  │→│ RESPOND │→│ RECOVER │              │
│   └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘              │
│       │           │           │           │           │                     │
│       ▼           ▼           ▼           ▼           ▼                     │
│   Asset       Access      Monitoring  Incident    Backup                    │
│   Inventory   Control     & Alerts    Response    & DR                      │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Implementation by Function

| Function | Activities | Priority |
|----------|------------|----------|
| **IDENTIFY** | Asset inventory, risk assessment, data classification | P0 |
| **PROTECT** | Access control, encryption, secure development | P0 |
| **DETECT** | Logging, monitoring, anomaly detection | P1 |
| **RESPOND** | Incident response plan, communication | P1 |
| **RECOVER** | Backup, disaster recovery, business continuity | P1 |

---

## 3. Security Architecture

### Defense in Depth

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   LAYER 1: PERIMETER                                                        │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │  Cloudflare WAF  │  DDoS Protection  │  Rate Limiting              │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│   LAYER 2: APPLICATION                                                      │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │  Input Validation  │  CSRF/XSS Protection  │  Secure Headers       │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│   LAYER 3: AUTHENTICATION                                                   │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │  OAuth 2.0  │  Session Management  │  MFA (planned)                │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│   LAYER 4: DATA                                                             │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │  Encryption at Rest (AES-256)  │  TLS 1.3  │  Key Vault            │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
│   LAYER 5: INFRASTRUCTURE                                                   │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │  Azure Security  │  Network Isolation  │  Secrets Management       │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Key Security Controls

### Authentication & Authorization

| Control | Implementation | Status |
|---------|---------------|--------|
| OAuth 2.0 | NextAuth.js with Google, GitHub | ✅ |
| Session Management | Secure cookies, 24h expiry | ✅ |
| Password Policy | Min 12 chars, complexity | 🟡 |
| MFA | TOTP (planned) | 🔴 |
| RBAC | Role-based access control | 🔴 |

### Data Protection

| Data Type | Classification | Protection |
|-----------|---------------|------------|
| User Email | PII | Encrypted, access logged |
| Passwords | Secret | bcrypt hashed, never stored plain |
| API Keys (BYOK) | Critical | AES-256, Key Vault |
| Job Profiles | PII | Encrypted, GDPR compliant |
| Payment Data | PCI Scope | Tokenized (Stripe/Razorpay) |

### Encryption Standards

| Context | Algorithm | Key Size |
|---------|-----------|----------|
| Data at Rest | AES-256-GCM | 256-bit |
| Data in Transit | TLS 1.3 | 256-bit |
| Password Hashing | bcrypt | Cost 12 |
| API Key Encryption | AES-256-GCM | 256-bit |
| Key Vault | Azure Key Vault HSM | FIPS 140-2 |

---

## 5. AI Security (Critical for BYOK)

### BYOK Key Protection

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    API KEY SECURITY                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   USER FLOW:                                                                │
│   1. User enters API key in Settings                                        │
│   2. Frontend sends key over HTTPS                                          │
│   3. Backend encrypts with AES-256                                          │
│   4. Master key retrieved from Azure Key Vault                              │
│   5. Encrypted key stored in Database                                       │
│   6. At runtime: Decrypt → Use → Dispose                                    │
│                                                                              │
│   SECURITY MEASURES:                                                        │
│   • Keys never logged or exposed in errors                                  │
│   • Decrypted keys held in memory only                                      │
│   • Rate limiting per key to detect abuse                                   │
│   • Key rotation reminders                                                  │
│   • Audit logs for key access                                               │
│                                                                              │
│   BREACH RESPONSE:                                                          │
│   • Immediate key rotation on detection                                     │
│   • User notification within 24 hours                                       │
│   • Provider notification (OpenAI, etc.)                                    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### AI Safety

| Risk | Control |
|------|---------|
| Prompt Injection | Input sanitization, output validation |
| Data Leakage | No PII in prompts, logging filtered |
| Model Abuse | Rate limiting, content filtering |
| Jailbreaking | System prompt hardening |

---

## 6. Compliance Roadmap

### GDPR Compliance

| Requirement | Status | Implementation |
|-------------|--------|----------------|
| Consent Management | 🟡 | Cookie banner, privacy policy |
| Right to Access | 🔴 | Export user data endpoint |
| Right to Delete | 🔴 | Account deletion with data purge |
| Data Portability | 🔴 | JSON export of user data |
| Breach Notification | 🔴 | 72-hour notification process |

### SOC 2 Preparation

| Trust Principle | Status | Actions Needed |
|-----------------|--------|----------------|
| **Security** | 🟡 | Formalize policies, penetration test |
| **Availability** | 🟡 | SLA definition, uptime monitoring |
| **Processing Integrity** | 🔴 | Input validation audit |
| **Confidentiality** | 🟡 | Encryption verified |
| **Privacy** | 🔴 | Privacy program formalization |

### PCI-DSS (for Payments)

| Requirement | Status | Notes |
|-------------|--------|-------|
| Don't store card data | ✅ | Using Stripe/Razorpay tokenization |
| Use compliant processor | ✅ | Both are PCI Level 1 |
| Secure transmission | ✅ | TLS 1.3 |
| Access control | 🟡 | Admin roles needed |

---

## 7. Deliverables & Timeline

### Phase 1: Foundation (Month 6-9)

| Deliverable | Acceptance Criteria | Priority |
|-------------|-------------------|----------|
| Security Policy | Documented, approved | P0 |
| Asset Inventory | All systems cataloged | P0 |
| Access Control | RBAC implemented | P0 |
| Encryption Audit | All data encrypted | P0 |
| Logging Setup | Centralized logs | P1 |

### Phase 2: Compliance (Month 9-12)

| Deliverable | Acceptance Criteria | Priority |
|-------------|-------------------|----------|
| GDPR Compliance | All rights implemented | P0 |
| Privacy Policy | Updated, lawyer reviewed | P0 |
| Cookie Consent | Banner implemented | P0 |
| Penetration Test | External audit, no criticals | P1 |
| Incident Response Plan | Documented, tested | P1 |

### Phase 3: Enterprise (Month 12-18)

| Deliverable | Acceptance Criteria | Priority |
|-------------|-------------------|----------|
| SOC 2 Type I | Audit initiated | P1 |
| MFA | Available for all users | P1 |
| Security Questionnaire | Template ready | P1 |
| Bug Bounty | Program launched | P2 |

---

## 8. Incident Response Plan

### Severity Levels

| Level | Description | Response Time | Example |
|-------|-------------|---------------|---------|
| **SEV 1** | Critical breach, data exposed | 15 min | API key leak |
| **SEV 2** | Security vulnerability found | 1 hour | XSS vulnerability |
| **SEV 3** | Suspicious activity | 4 hours | Unusual login patterns |
| **SEV 4** | Minor security issue | 24 hours | Weak password detected |

### Response Flow

```
Detection → Triage → Containment → Eradication → Recovery → Post-mortem
    │          │          │             │            │           │
    └ Monitor  └ Classify └ Stop spread └ Fix issue  └ Restore  └ Learn
```

---

## 9. Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Vulnerabilities** | 0 critical/high | Security scans |
| **Uptime** | 99.9% | Monitoring |
| **Incident Response** | <15 min SEV1 | Logs |
| **GDPR Requests** | <30 days | Tracking |
| **Penetration Test** | Pass | Annual audit |

---

## 10. Interview Talking Points

### For Security Questions:
- "Implemented NIST CSF with 5 functions: Identify, Protect, Detect, Respond, Recover"
- "Defense in depth: 5 layers from perimeter (WAF) to infrastructure"
- "BYOK keys encrypted with AES-256, master key in Azure Key Vault"

### For Compliance Questions:
- "GDPR compliant: consent, right to access, right to delete, data portability"
- "PCI-DSS: No card data stored—Stripe/Razorpay tokenization"
- "SOC 2 Type I planned for enterprise sales readiness"

### For AI Security Questions:
- "Prompt injection prevention: input sanitization, output validation"
- "API keys never logged, held in memory only during request"
- "Rate limiting per key to detect abuse and protect user quotas"

---

**Next:** [WS6_GROWTH_CHARTER.md](./WS6_GROWTH_CHARTER.md) | **Back:** [WS4_MARKETPLACES_CHARTER.md](./WS4_MARKETPLACES_CHARTER.md)
