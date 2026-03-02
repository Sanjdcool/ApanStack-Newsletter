# Sprint S03 — Auth & Security | Vocabulary & Communication Guide
**Status:** ✅ COMPLETE  
**Sprint Goal:** Close horizontal privilege escalation vulnerabilities, implement GDPR compliance, and harden the platform against common web application attacks.

---

## 1. What This Sprint Was About (Non-Technical)

> Sprint 3 addressed the security and compliance posture of the platform.  
> Before this sprint, a logged-in user could access another creator's private newsletters and subscriber lists by manipulating URL parameters — a critical data breach risk.  
> Additionally, the platform had no GDPR mechanism for European subscribers to export or delete their data.  
> This sprint closed all of these exposures and added browser-level security controls that block common web attacks.

---

## 2. Technical Terms Introduced This Sprint

| Term | What it means in this sprint | Business translation |
|------|------------------------------|---------------------|
| **IDOR** | Insecure Direct Object Reference — accessing data by manipulating record IDs | A vulnerability where User A can read/edit/delete User B's data by guessing IDs |
| **AuthZ / Authorization** | Verifying what a user is *allowed* to do after they're logged in | Access control — ensuring creators can only manage their own data |
| **`lib/authz.ts`** | Ownership check helper functions (`canAccessCampaign`, `canAccessPost`, etc.) | The code module that enforces "you can only access what you own" |
| **GDPR** | EU data regulation — right to access, right to erasure, consent requirements | Legal framework governing how we store and process European user data |
| **Soft Delete** | Setting `deletedAt` instead of removing a database record | Reversible deletion — data appears gone to the user but is retained for audits |
| **Data Scrubbing** | Overwriting PII fields on deletion (e.g., email, name → placeholder values) | Removing identifying information while keeping the record skeleton for audit |
| **CSP (Content Security Policy)** | HTTP header defining allowed content sources | Browser-level protection blocking injected malicious scripts |
| **HSTS** | HTTP Strict Transport Security — forces HTTPS | Forces all connections to be encrypted, even if user types `http://` |
| **X-Frame-Options: DENY** | Prevents the site from being embedded in an iframe | Protection against clickjacking — malicious pages cannot overlay our UI |
| **Zod Schema** | TypeScript validation schema for API inputs | A strict guard at every API door — rejects invalid, malformed, or malicious input |
| **`lib/validators.ts`** | Shared Zod validation schemas | Central validation library — one source of truth for input rules |
| **`lib/selects.ts`** | Prisma select configs that exclude sensitive fields | Ensures API responses never accidentally return tokens, passwords, or private fields |
| **X-Request-Id** | Unique ID injected into every request header by middleware | An audit trail identifier — every request is traceable in logs |
| **Middleware** | Code in `middleware.ts` that runs before every request | The platform's security gatekeeper — inspects every request before it reaches any page |
| **GDPR Consent IP** | Storing the subscriber's IP at the moment of consent | Legal evidence of when and from where a subscriber agreed to receive emails |
| **Referrer-Policy** | HTTP header controlling what URL info is shared with external links | Privacy control — prevents sensitive URLs from being leaked to third-party sites |
| **Permissions-Policy** | HTTP header disabling unused browser capabilities (camera, microphone, etc.) | Reduces attack surface by explicitly blocking browser features we don't use |

---

## 3. Deliverables & Business Value Map

| Deliverable (Engineering) | Business Outcome | Success Metric |
|--------------------------|-----------------|----------------|
| `lib/authz.ts` ownership checks on all endpoints | Closes horizontal privilege escalation — creators cannot access each other's data | Zero data cross-access possible via API manipulation |
| GDPR: `/api/subscribers/me/export` (GET) | Subscribers can download all their data — required by EU law | GDPR compliance; legal exposure eliminated for EU users |
| GDPR: `/api/subscribers/me` (DELETE) + soft delete + scrub | Subscribers can request erasure — right to be forgotten | Full GDPR Article 17 compliance |
| `gdprConsent` + `gdprConsentAt` + `gdprConsentIp` on Subscriber | Consent is evidenced with timestamp and IP — audit-ready | Compliance documentation available for regulatory audit |
| `lib/validators.ts` Zod schemas | All API inputs validated before reaching the database | Eliminates injection vectors; reduces API error rate |
| `lib/selects.ts` safe Prisma selects | API responses never include tokens, passwords, or private fields | No accidental data leakage via over-selected fields |
| Security headers in `next.config.ts` | CSP, HSTS, DENY framing, X-Content-Type — browser-level threat reduction | OWASP Top 10 headers checklist satisfied |
| Request ID injection in middleware | Every request is traceable in logs for audit and debugging | Incident response time reduced; full request traceability |
| Auth protection on 8 additional routes | `/profile`, `/chat`, `/stats`, `/library`, `/user-posts`, `/jobs`, `/mentorship` gated | Unauthenticated access to creator tools blocked |

---

## 4. Risks Addressed / Still Open

| Risk | Status | Action Taken |
|------|--------|-------------|
| Horizontal privilege escalation (IDOR) | ✅ Resolved | Ownership checks on all sensitive endpoints |
| No GDPR data export | ✅ Resolved | Export endpoint implemented |
| No GDPR deletion | ✅ Resolved | Soft delete + data scrub implemented |
| Unvalidated API inputs (injection risk) | ✅ Resolved | Zod schemas on all boundaries |
| Token/PII leakage in API responses | ✅ Resolved | Prisma selects whitelist enforced |
| Missing security response headers | ✅ Resolved | CSP, HSTS, X-Frame-Options, etc. in next.config.ts |
| Unprotected routes (auth bypass) | ✅ Resolved | 8 additional routes protected in middleware |
| Rate limiting | ⚠️ Open | Deferred to S02 |
| Error monitoring / SIEM | ⚠️ Open | Deferred to S02 |

---

## 5. Stakeholder Phrases (TPM Voice)

> **In a stand-up:**  
> "Sprint 3 is complete. We've closed the horizontal privilege escalation vulnerability, implemented full GDPR subscriber rights, and added browser-level security controls. The platform now meets OWASP essentials for a production SaaS application."

> **To an exec (security focus):**  
> "Before this sprint, any logged-in user on the platform could access another creator's subscriber list, campaigns, and revenue data by manipulating request parameters. That exposure is now closed — every data access is server-side verified against the requesting user's ownership. We've also implemented GDPR compliance, meaning European users can export or delete their data on-demand."

> **To a compliance/legal audience:**  
> "We have GDPR-compliant subscriber management in place: explicit consent is collected at signup with a timestamp and IP address record. Subscribers can exercise their right to access via a data export endpoint, and their right to erasure via a deletion endpoint that scrubs personally identifiable information. Consent evidence is stored and auditable."

> **On security headers:**  
> "We've implemented the standard set of HTTP security headers: Content Security Policy to block injected scripts, HSTS to enforce encrypted connections, X-Frame-Options to prevent clickjacking, and Permissions-Policy to disable unused browser capabilities. These are the browser-level hardening controls that modern security audits assess."

---

## 6. Key Files Reference

| File | Purpose | TPM Description |
|------|---------|----------------|
| `lib/authz.ts` | Ownership verification helpers | The authorisation layer — enforces data ownership across all endpoints |
| `lib/validators.ts` | Zod input schemas | Input validation library — all API inputs are checked here |
| `lib/selects.ts` | Safe Prisma select configs | Response sanitisation — prevents sensitive fields from leaking in API responses |
| `next.config.ts` | Security response headers | Browser security configuration — CSP, HSTS, X-Frame-Options |
| `middleware.ts` | Auth gate + request ID | The platform gatekeeper — protects all sensitive routes |
| `app/api/subscribers/me/route.ts` | GDPR export + delete | The legal compliance endpoints — data export and right to erasure |
| `prisma/schema.prisma` | GDPR fields on Subscriber | Data model — `gdprConsent`, `gdprConsentAt`, `gdprConsentIp`, `deletedAt` |

---

## 7. Sprint Completion — Communication Docs Update Checklist
> ✅ = done | [ ] = still needs doing

**Step 1 — Update this file:**
- [x] Status marked `✅ COMPLETE` at top of this file
- [x] All terms populated in Section 2
- [x] Risks table populated and status marked in Section 4

**Step 2 — Update `00_MASTER_GLOSSARY.md`:**
- [x] IDOR, AuthZ, GDPR, Soft Delete, CSP, HSTS, X-Frame-Options, Zod, Middleware, CUID, Request ID, Referrer-Policy, Permissions-Policy terms added

**Step 3 — Update `01_ENGINEERING_TO_BUSINESS.md`:**
- [x] Sprint S03 business summary added under "Sprint-by-Sprint Business Summaries"
- [x] Plain-English deliverable descriptions written
- [x] Key metric unlocked: "Security compliance — OWASP, GDPR readiness" noted

**Step 4 — Update `02_CORPORATE_TEMPLATES.md`:**
- [ ] Write sprint completion email using Template #2 and send/store it
- [ ] Add any compliance/legal phrasing that landed well with stakeholders

**Step 5 — Update `03_AGILE_PM_VOCABULARY.md`:**
- [ ] Add any process terms introduced (e.g. OWASP, compliance audit terminology) if not already present

**Step 6 — Update project tracking:**
- [x] Sprint S03 marked `✅ DONE` in `PROJECT_TRACKER.md`

**Step 7 — Prepare next sprint:**
- [x] S05_Creator_Analytics.md created
