# Engineering-to-Business Translation Guide
> **Use this when:** Explaining technical work to executives, investors, non-technical PMs, or clients.  
> **Rule:** Never say "it's complicated." Use the business framing below instead.

---

## The Core Principle

Engineers describe *how* something works.  
You describe *why it matters* and *what breaks without it*.

> Instead of: "We implemented BullMQ with Redis as a backing queue for async email dispatch."  
> Say: "We built a reliable bulk-send engine — newsletters now send to 10,000 subscribers without timing out or duplicating emails."

---

## Section 1: What We Built — Platform Overview

Use this when asked: *"What exactly does Letterstack do, technically?"*

---

### The Platform, Explained in Business Terms

**Letterstack is a newsletter infrastructure platform** with three core systems:

| System | What it does (plain English) | Technical reality |
|--------|------------------------------|-------------------|
| **Creator Studio** | Lets writers create, format, and publish newsletters | Next.js app + Tiptap editor + Prisma DB |
| **Subscriber Engine** | Manages reader lists, subscriptions, and consent | PostgreSQL with GDPR fields + Zod-validated API |
| **Delivery Infrastructure** | Sends newsletters reliably at scale, tracks performance | BullMQ + Redis + Resend.com + webhooks |

---

## Section 2: Sprint-by-Sprint Business Summaries

### Sprint S01 — Email Deliverability

**What the engineers built:**
- A job queue system (BullMQ + Redis) for reliable bulk email sending
- Bounce detection and automatic list hygiene
- Spam complaint handling
- Email authentication headers (List-Unsubscribe)
- Verification emails for new subscribers

**How to say this in a business context:**

> "In Sprint 1, we hardened the email delivery infrastructure — the system that ensures newsletters actually reach inboxes. We introduced background job processing so large sends don't fail mid-way, automatic bounce detection to maintain list health, and subscriber verification flows. Without this work, creators could send to 10,000 subscribers and have thousands of emails silently fail with no visibility into why."

**Key metric unlocked:** *Deliverability rate — % of sends that reach inboxes*

---

### Sprint S03 — Authentication & Security

**What the engineers built:**
- IDOR fixes (ownership checks on all data access)
- GDPR data export + subscriber deletion endpoints
- Security response headers (CSP, HSTS, X-Frame-Options)
- Input validation on all API endpoints
- Request ID injection for audit tracing

**How to say this in a business context:**

> "In Sprint 3, we closed critical security vulnerabilities that could expose creator and subscriber data. We ensured no user can access another user's newsletters, subscriber lists, or revenue data. We also implemented GDPR compliance — any European subscriber can now export or delete their data on-demand. These protections are table stakes for any platform handling personal data at scale."

**Key metric unlocked:** *Security compliance — OWASP, GDPR readiness*

---

### Sprint S05 — Creator Analytics (Planned)

**What the engineers will build:**
- Email open tracking via pixel
- Click-through tracking via redirect URLs
- Analytics charts in creator dashboard
- Per-campaign performance breakdowns

**How to say this in a business context:**

> "Sprint 5 delivers the analytics layer — giving creators visibility into how their newsletters perform. Open rates, click rates, and subscriber engagement data will surface in a creator dashboard. This is what distinguishes a professional newsletter platform from a basic email sender, and it's the primary data point creators use to negotiate sponsorships and adjust their content strategy."

**Key metric unlocked:** *Open rate, click-through rate, engagement score*

---

### Sprint S07 — Creator UX Polish (Planned)

**What the engineers will build:**
- Live email preview in different email clients
- Spam score checker before send
- Autosave in the editor

**How to say this in a business context:**

> "Sprint 7 focuses on reducing creator anxiety before sending. They'll be able to preview exactly how their newsletter renders in Gmail, Outlook, and Apple Mail before sending, and get a real-time spam likelihood score. These features directly reduce support tickets and prevent the most common creator complaint: 'My newsletter looked broken in some readers' inboxes.'"

**Key metric unlocked:** *Creator satisfaction, send error rate reduction*

---

## Section 3: Common Technical Questions — Business Answers

### "How does your authentication work?"
> "We use industry-standard OAuth — users can sign in with Google or GitHub, or with their email and password. Sessions are managed with encrypted tokens, and every API endpoint verifies identity before returning any data."

### "How do you handle user data privacy?"
> "We're GDPR-compliant — subscribers can export all their data or request full deletion at any time. We only collect consent-approved data, each record is timestamped with the consent event, and IP address is logged for audit compliance."

### "Is the platform secure?"
> "We've implemented the OWASP security essentials: all data access is ownership-checked so users can only see their own data, all inputs are validated before hitting the database, and we enforce HTTPS with strict browser security headers. We addressed horizontal privilege escalation (IDOR) vulnerabilities in Sprint 3."

### "How does email sending scale?"
> "Emails are sent via an asynchronous queue — campaigns are enqueued as jobs and processed in batches by a background worker, separate from the web server. This means a 100,000-subscriber send doesn't affect website performance, and failures automatically retry. We also enforce bounce rate guards to protect sender reputation."

### "What happens if the email service goes down?"
> "Failed jobs remain in the queue with retry logic. If our email provider (Resend.com) is down, jobs wait and retry automatically — no emails are lost. We also receive real-time webhook notifications for every bounce, complaint, or delivery failure, which feed into list hygiene automation."

### "What's your tech stack?"
> "We run a Next.js application on Vercel's global CDN, backed by PostgreSQL for all persistent data via the Prisma ORM. Background email jobs run on BullMQ with Redis. Email delivery is via Resend.com. Authentication uses NextAuth v5 with Google and GitHub OAuth. The entire codebase is TypeScript with strict mode for type safety."

---

## Section 4: Risk Communication — How to Frame Technical Risks

### The TPM Risk Formula:
> **[What the risk is]** → **[Who it affects]** → **[What we lose if not addressed]** → **[What the mitigation is]**

#### Example: IDOR Vulnerability
> "We identified that without ownership validation on data-access endpoints, a logged-in user could retrieve another creator's subscriber list by guessing record IDs. This affects all creator and subscriber data. If exploited, it would be a data breach with GDPR implications. We mitigated this in Sprint 3 by adding server-side ownership checks to every sensitive endpoint."

#### Example: Email Deliverability Without Queue
> "Sending a campaign to a large list synchronously risks HTTP timeouts, duplicate sends on retry, and no visibility into failures. This affects every creator campaign send. If not resolved, large lists simply couldn't be served. We mitigated this by implementing an async job queue (BullMQ + Redis) that handles sends in the background with retries and progress tracking."

#### Example: No Rate Limiting
> "Without rate limiting on our API endpoints, a malicious actor can send thousands of requests per second — either as a denial-of-service attack or as credential-stuffing. This affects platform availability for all users. Until Sprint 2 is complete, this is a known open risk. Planned mitigation: Redis-based IP-level rate limiting via Upstash."

---

## Section 5: Vocabulary Upgrade Table

Use this table to upgrade everyday phrasing to polished TPM/PM language:

| What you might say | What you should say instead |
|--------------------|----------------------------|
| "We fixed a bug" | "We resolved a regression in the campaign delivery pipeline" |
| "We added a login feature" | "We implemented OAuth 2.0 authentication with Google and GitHub identity providers" |
| "The database changed" | "We applied a schema migration adding GDPR consent fields to the Subscriber model" |
| "Emails were failing" | "We observed degraded deliverability — bounce rates exceeded acceptable thresholds" |
| "We made the API safer" | "We closed a horizontal privilege escalation vulnerability across all creator data endpoints" |
| "We added tracking" | "We instrumented campaign performance with open-rate and click-through tracking via pixel and redirect mechanisms" |
| "The server handles more users now" | "We scaled the email dispatch infrastructure from synchronous to asynchronous batch processing, enabling campaigns to 100k+ subscribers" |
| "We added error handling" | "We implemented fault-tolerant retry semantics in the job worker with configurable backoff strategy" |
| "We tested it" | "We validated the implementation against acceptance criteria with unit and integration coverage" |
| "The code is cleaner" | "We refactored the module to improve maintainability and reduce cyclomatic complexity" |
| "It's being deployed" | "We're promoting the build artifact to the production environment" |
| "The feature was removed" | "We deprecated the endpoint and flagged it for sunset in the next minor release" |
