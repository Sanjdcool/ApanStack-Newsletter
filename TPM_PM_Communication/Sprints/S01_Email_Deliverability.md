# Sprint S01 — Email Deliverability | Vocabulary & Communication Guide
**Status:** ✅ COMPLETE  
**Sprint Goal:** Ensure newsletters reliably reach subscriber inboxes at scale, with bounce protection and sender reputation safeguards.

---

## 1. What This Sprint Was About (Non-Technical)

> Sprint 1 established the delivery infrastructure — the engine that physically sends newsletters from the platform to subscriber inboxes.  
> Before this sprint, campaigns could fail silently on large lists, and bad email addresses would be repeatedly retried, damaging our ability to reach any inbox at all.  
> This sprint added reliable bulk sending, automatic unhealthy-address detection, and a subscriber verification flow.

---

## 2. Technical Terms Introduced This Sprint

| Term | What it means in this sprint | Business translation |
|------|------------------------------|---------------------|
| **BullMQ** | Job queue library — campaigns are enqueued as jobs and processed by a worker | The scheduling engine that sends newsletters in controlled batches without timing out |
| **Redis** | In-memory backing store for the job queue | Fast-access memory that holds the queue of pending email jobs |
| **Email Worker** | `scripts/email-worker.ts` — a Node.js process that consumes jobs from the queue | The background engine that runs independently and sends emails without affecting the website |
| **Bounce** | Email that failed to deliver — hard (permanent) or soft (temporary) | A delivery failure — too many of these damage our ability to reach anyone's inbox |
| **Bounce Guard** | Worker check that stops a campaign if bounce rate exceeds 5% | An automatic safety brake — pauses sending if too many addresses are bad |
| **Webhook** | HTTP callback from Resend.com to our API when a delivery event occurs | An automated notification — "this email bounced / was complained about / was opened" |
| **HMAC** | Cryptographic signature validation on webhook payloads | A digital seal that proves the notification came from our email provider, not an attacker |
| **List-Unsubscribe Header** | Email header that exposes a one-click unsubscribe in supporting clients | The "unsubscribe" link in Gmail's menu — required by Google to maintain sender reputation |
| **Cursor Pagination** | DB query pattern using record ID as a cursor instead of OFFSET | A technique to process millions of subscribers without database slowdown |
| **Soft Bounce** | Temporary delivery failure (e.g., inbox full) | The email couldn't deliver right now — not the address's fault, will retry |
| **Hard Bounce** | Permanent delivery failure (address doesn't exist) | A dead address — must be removed immediately to protect sender reputation |
| **PENDING status** | New subscriber status before email verification | A subscriber who signed up but hasn't confirmed their email yet — not yet eligible for campaigns |
| **React Email** | Component library for building HTML email templates | The system that generates well-formatted, responsive newsletter HTML |
| **Svix** | Library for verifying webhook signatures from Resend.com | The authentication layer that ensures incoming webhook calls are legitimate |

---

## 3. Deliverables & Business Value Map

| Deliverable (Engineering) | Business Outcome | Success Metric |
|--------------------------|-----------------|----------------|
| BullMQ + Redis job queue for campaign sends | Campaigns send reliably to any list size without timeouts | Campaign completion rate — no silent failures |
| Email worker with cursor pagination + batch send | Scalable email dispatch to 100k+ subscribers | Batch processing rate; no DB degradation under load |
| Bounce guard at 5% threshold | Sender reputation protection | Bounce rate stays < 2% on subsequent campaigns |
| Webhook handlers: bounce, complaint, open, click | Real-time list hygiene — dead addresses auto-flagged | DB subscriber status updated within seconds of bounce event |
| HMAC webhook verification (Svix) | Webhook calls cannot be spoofed by attackers | Zero fraudulent status updates injected via fake webhook |
| List-Unsubscribe headers | Google/Yahoo compliance; reduces spam complaints | Spam complaint rate < 0.1% |
| Subscriber verification flow | Clean list from day one — only confirmed addresses receive campaigns | Email confirmation rate; reduction in hard bounces |
| React Email templates (newsletter, verification, welcome) | Professional, consistent email rendering across all clients | Render pass rate across Gmail, Outlook, Apple Mail |

---

## 4. Risks Addressed / Still Open

| Risk | Status | Action Taken |
|------|--------|-------------|
| Large campaign send timeouts | ✅ Resolved | Moved to async BullMQ worker |
| No bounce/complaint handling | ✅ Resolved | Webhook handlers implemented |
| Unverified webhook payloads | ✅ Resolved | HMAC via Svix |
| No subscriber verification | ✅ Resolved | PENDING status + verification email |
| No rate limiting on send endpoint | ⚠️ Open | Deferred to S02 |

---

## 5. Stakeholder Phrases (TPM Voice)

> **In a stand-up:**  
> "Sprint 1 is complete. Email delivery has been moved to an asynchronous queuing system — campaigns now send reliably regardless of list size, with automatic bounce detection and list hygiene. The platform is now deliverability-compliant with Google's 2024 bulk sender requirements."

> **To an exec:**  
> "We've addressed the single biggest risk to creator retention — email deliverability. Newsletters now land in inboxes reliably, bad addresses are automatically removed from lists, and our sender domain reputation is protected by bounce rate guards. Creators with large lists can now use the platform without worrying about failed sends."

> **On the webhook risk:**  
> "All incoming delivery notifications are cryptographically verified before being processed. An attacker cannot fabricate a 'bounce' signal to contaminate creator subscriber lists."

> **On bounce guard:**  
> "If a campaign starts generating an abnormal bounce rate — meaning a list has too many bad addresses — the system automatically pauses the campaign before it can damage our domain reputation."

---

## 6. Key Files Reference

| File | Purpose | TPM Description |
|------|---------|----------------|
| `lib/queue.ts` | BullMQ queue initialisation | The queue infrastructure — connects to Redis and defines job types |
| `scripts/email-worker.ts` | Worker process | The background engine that processes send jobs |
| `app/api/webhooks/resend/route.ts` | Webhook handler | Receives and processes delivery events from Resend.com |
| `app/unsubscribe/page.tsx` | Unsubscribe UI | The page subscribers land on when unsubscribing |
| `lib/render-email.ts` | Email template renderer | Converts React email components to HTML for sending |
| `emails/newsletter.tsx` | Newsletter template | The HTML structure of a sent newsletter |
| `emails/verification.tsx` | Verification email | The "confirm your email" message sent on subscribe |

---

## 7. Sprint Completion — Communication Docs Update Checklist
> ✅ = done | [ ] = still needs doing

**Step 1 — Update this file:**
- [x] Status marked `✅ COMPLETE` at top of this file
- [x] All terms populated in Section 2
- [x] Risks table populated and status marked in Section 4

**Step 2 — Update `00_MASTER_GLOSSARY.md`:**
- [x] BullMQ, Redis, Bounce, Bounce Guard, Batch Processing, Webhook, HMAC, List-Unsubscribe, Cursor Pagination, React Email, Resend.com, Worker, Soft/Hard Bounce terms added

**Step 3 — Update `01_ENGINEERING_TO_BUSINESS.md`:**
- [x] Sprint S01 business summary added under "Sprint-by-Sprint Business Summaries"
- [x] Plain-English deliverable descriptions written
- [x] Key metric unlocked: "Email Deliverability Rate" noted

**Step 4 — Update `02_CORPORATE_TEMPLATES.md`:**
- [ ] Write sprint completion email using Template #2 and send/store it
- [ ] Capture any stakeholder phrasing from this sprint that worked well

**Step 5 — Update `03_AGILE_PM_VOCABULARY.md`:**
- [ ] Add any process terms introduced (e.g. "bounce guard", "async queue pattern") if not already present

**Step 6 — Update project tracking:**
- [x] Sprint S01 marked `✅ DONE` in `PROJECT_TRACKER.md`

**Step 7 — Prepare next sprint:**
- [x] S03_Auth_Security.md created
- [x] S05_Creator_Analytics.md created
