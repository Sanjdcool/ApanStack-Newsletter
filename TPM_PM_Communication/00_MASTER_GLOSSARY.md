# Master Technical Glossary — Letterstack Project
> **Last Updated:** Sprint S03 (Auth & Security)  
> **Maintained by:** TPM/PM  
> **Rule:** Add minimum 5 terms per sprint. Mark each term with the sprint it appeared in.

---

## How to Read This Glossary

| Column | What It Means |
|--------|--------------|
| **Term** | The exact word the engineering team uses |
| **Technical Definition** | What it actually does in the codebase |
| **Business Definition** | How you explain it in a meeting or email |
| **Risk if Missing** | What breaks or hurts the business if not done |
| **Sprint** | Which sprint introduced this work |

---

## A

### API (Application Programming Interface)
| | |
|--|--|
| **Technical** | A defined contract between two software components — one requests data/actions, the other responds. In this project: Next.js API Routes (`app/api/`) expose REST endpoints. |
| **Business** | The communication channel between our platform and third-party services (payment providers, email services, analytics tools). |
| **Risk if Missing** | None of the integrations — payments, email, analytics — would function. |
| **Sprint** | S00 |

### API Route
| | |
|--|--|
| **Technical** | A serverless function in Next.js under `app/api/`. Each file handles HTTP requests (GET, POST, DELETE) and runs on the edge or Node.js runtime. |
| **Business** | A dedicated endpoint that processes user or system requests — for example, when a creator sends a newsletter campaign, it calls an API route. |
| **Risk if Missing** | No dynamic functionality. The platform becomes a static page. |
| **Sprint** | S00 |

### Auth (Authentication)
| | |
|--|--|
| **Technical** | The process of verifying who a user is. Implemented via NextAuth v5 with Credentials (email/password), Google OAuth, and GitHub OAuth. Session stored in encrypted JWT cookies. |
| **Business** | The login system — ensuring only verified users access their account. |
| **Risk if Missing** | Anyone could access any user's account. Complete security failure. |
| **Sprint** | S00 |

### AuthZ (Authorization)
| | |
|--|--|
| **Technical** | After authentication, verifying what a user is *allowed* to do. Implemented in `lib/authz.ts` as ownership checks — e.g., `canAccessCampaign()` verifies the requesting user owns the campaign. |
| **Business** | Access control — ensuring User A cannot read, modify, or delete User B's newsletters, subscribers, or payment data. |
| **Risk if Missing** | Horizontal privilege escalation — users accessing other users' private data. Legal and reputational risk. |
| **Sprint** | S03 |

---

## B

### BullMQ
| | |
|--|--|
| **Technical** | A Node.js job queue library backed by Redis. Jobs (email send tasks) are enqueued and processed by a worker process asynchronously. Supports retries, concurrency, and cursor-based pagination. |
| **Business** | The scheduling engine that ensures newsletters are sent reliably in large batches — even when sending to 10,000 subscribers — without crashing the server or timing out. |
| **Risk if Missing** | Email sends would time out for large lists. No retry on failure. Subscribers would receive duplicate or missing emails. |
| **Sprint** | S01 |

### Batch Processing
| | |
|--|--|
| **Technical** | Splitting a large operation (send to 10,000 subscribers) into smaller chunks (e.g., 100 at a time) processed sequentially or in parallel by a worker. |
| **Business** | Processing subscribers in groups to stay within email provider limits, avoid rate limiting, and maintain deliverability scores. |
| **Risk if Missing** | Bulk send failures, email provider account suspension, degraded deliverability. |
| **Sprint** | S01 |

### Bounce (Email)
| | |
|--|--|
| **Technical** | An email that could not be delivered. *Hard bounce* = permanent failure (invalid address). *Soft bounce* = temporary failure (inbox full). Tracked via webhook from Resend.com. |
| **Business** | When a newsletter fails to reach a subscriber's inbox. High bounce rates damage our sender reputation and can cause our emails to be blocked by all major providers. |
| **Risk if Missing** | Continued sending to bad addresses tanks deliverability. Could get domain/IP blacklisted. |
| **Sprint** | S01 |

### Bounce Guard
| | |
|--|--|
| **Technical** | A check in the email worker that pauses/cancels a campaign if the bounce rate exceeds a configured threshold (5%). Prevents sending to a poisoned list. |
| **Business** | An automated safety mechanism that stops a campaign from continuing if it's generating too many failed deliveries — protecting sender reputation. |
| **Risk if Missing** | Unchecked bad lists could permanently damage the platform's email domain reputation. |
| **Sprint** | S01 |

---

## C

### Campaign
| | |
|--|--|
| **Technical** | A database record in the `Campaign` Prisma model representing a newsletter broadcast — contains subject, content, status (`DRAFT`, `SCHEDULED`, `SENT`), and associated publication. |
| **Business** | A newsletter issue — a single edition that a creator writes and sends to their subscriber list. |
| **Risk if Missing** | Core product feature. Without campaigns, creators cannot publish. |
| **Sprint** | S00 |

### CSP (Content Security Policy)
| | |
|--|--|
| **Technical** | An HTTP response header that tells browsers which sources of content (scripts, styles, images) are allowed to load on a page. Configured in `next.config.ts`. |
| **Business** | A security control that blocks malicious third-party scripts from being injected into our pages — protection against cross-site scripting (XSS) attacks. |
| **Risk if Missing** | Attackers could inject scripts into the platform to steal user credentials or session tokens. |
| **Sprint** | S03 |

### CUID (Collision-resistant Unique Identifier)
| | |
|--|--|
| **Technical** | A unique ID format used as the primary key for most Prisma models. More readable than UUID, sortable, URL-safe. Validated via `cuidSchema` in `lib/validators.ts`. |
| **Business** | Unique record IDs used throughout the system — ensures each newsletter, subscriber, and campaign has a guaranteed unique identifier that's safe to expose in URLs. |
| **Risk if Missing** | ID collisions or exposure of auto-increment integers (which disclose record counts to competitors). |
| **Sprint** | S03 |

### Cursor Pagination
| | |
|--|--|
| **Technical** | A pagination technique using a record ID or timestamp as a "cursor" instead of LIMIT/OFFSET. Fetches the next N records *after* the cursor. Efficient for large datasets. Used in the email worker. |
| **Business** | A technique for processing large subscriber lists efficiently without overloading the database — ensures we can scale to millions of subscribers without performance degradation. |
| **Risk if Missing** | OFFSET-based pagination degrades severely at scale. At 100k+ subscribers, send jobs would become critically slow. |
| **Sprint** | S01 |

---

## D

### Database Schema
| | |
|--|--|
| **Technical** | The structure definition of all database tables, columns, types, and relationships. Defined in `prisma/schema.prisma`. Currently 50 models. |
| **Business** | The blueprint of all data the platform stores — users, newsletters, subscribers, payments, analytics. Changes to the schema affect all features simultaneously. |
| **Risk if Missing** | No data persistence. Any schema change executed carelessly can corrupt or lose data. |
| **Sprint** | S00 |

### Drip Sequence
| | |
|--|--|
| **Technical** | A series of pre-written, time-delayed automated emails triggered when a user subscribes. Managed via scheduled jobs rather than manual sends. |
| **Business** | An automated onboarding email series — e.g., "Welcome Day 1", "Getting Started Day 3", "First Newsletter Tips Day 7" — that runs without creator involvement after setup. |
| **Risk if Missing** | Creators cannot automate subscriber nurturing. Missed revenue opportunity on free tier upsell. |
| **Sprint** | S06 (planned) |

---

## E

### Edge Runtime
| | |
|--|--|
| **Technical** | Next.js execution environment that runs at the CDN edge (globally distributed), not on a centralised server. Faster cold starts, limited Node.js APIs available. |
| **Business** | Infrastructure optimisation that makes certain pages and APIs respond faster for users regardless of their geographic location. |
| **Risk if Missing** | Slower response times for global users. Increased hosting costs. |
| **Sprint** | S00 |

### Email Deliverability
| | |
|--|--|
| **Technical** | The composite metric of how reliably sent emails reach the recipient's inbox (not spam). Influenced by SPF/DKIM/DMARC DNS records, bounce rate, spam complaint rate, and sending volume patterns. |
| **Business** | Whether our newsletters actually land in inboxes. The single most critical metric for the platform — a creator with 100% deliverability retains subscribers; one with 20% loses them without knowing why. |
| **Risk if Missing** | Creators churn because their newsletters don't reach subscribers. Core value proposition failure. |
| **Sprint** | S01 |

---

## F

### Feature Flag
| | |
|--|--|
| **Technical** | A runtime boolean toggle that enables/disables a code feature without deploying new code. Used to gate paid features in subscription tiers. |
| **Business** | A switch that activates premium features for paying customers. Allows gradual rollout and instant rollback without code deployments. |
| **Risk if Missing** | Cannot implement subscription tiers. Free users would get paid features, destroying monetisation. |
| **Sprint** | S09 (planned) |

---

## G

### GDPR (General Data Protection Regulation)
| | |
|--|--|
| **Technical** | EU regulation requiring explicit consent for data collection, right to data export, and right to erasure. Implemented: `gdprConsent` field on Subscriber, `/api/subscribers/me/export` endpoint, soft-delete on `/api/subscribers/me`. |
| **Business** | Legal compliance for handling European user data. Failure means fines up to €20M or 4% of global annual revenue, plus reputational damage. |
| **Risk if Missing** | Legal liability for every EU subscriber in the system. Platform cannot serve European creators. |
| **Sprint** | S03 |

---

## H

### HMAC (Hash-based Message Authentication Code)
| | |
|--|--|
| **Technical** | A cryptographic technique to verify that a webhook payload was sent by the expected sender (Resend.com, Svix) and hasn't been tampered with in transit. Validated using a shared secret. |
| **Business** | A digital signature on incoming automated messages — ensures that when our system receives a "bounce" or "complaint" notification, it actually came from our email provider and not a malicious third party. |
| **Risk if Missing** | Unverified webhooks. Attackers could send fake "bounce" signals to mark all our subscribers as invalid. |
| **Sprint** | S01 |

### HSTS (HTTP Strict Transport Security)
| | |
|--|--|
| **Technical** | HTTP response header that instructs browsers to only connect via HTTPS for a specified duration. Prevents downgrade attacks. Set in `next.config.ts`. |
| **Business** | Forces all user connections to be encrypted — prevents man-in-the-middle attacks where someone intercepts user data by sitting between the browser and our server. |
| **Risk if Missing** | Vulnerability to SSL stripping attacks, especially on public Wi-Fi. |
| **Sprint** | S03 |

---

## I

### IDOR (Insecure Direct Object Reference)
| | |
|--|--|
| **Technical** | A vulnerability where an authenticated user can access another user's resources by manipulating an ID in a request — e.g., changing `?campaignId=abc123` to `?campaignId=xyz789` to read another creator's draft. |
| **Business** | A data breach vulnerability — User A can read, edit, or delete User B's newsletters, subscribers, or financial data simply by guessing or iterating through IDs. |
| **Risk if Missing** | Full horizontal data breach. Any creator could exfiltrate all other creators' subscriber lists and revenue data. GDPR violation. |
| **Sprint** | S03 |

---

## J

### JWT (JSON Web Token)
| | |
|--|--|
| **Technical** | An encrypted, signed token stored in a cookie that carries the user's session identity. Contains user ID, role, and expiry. Server validates this on every request. |
| **Business** | The digital pass that proves a user is logged in. Without it, the server can't know who is making a request. |
| **Risk if Missing** | No persistent sessions. Users would be logged out on every page load. |
| **Sprint** | S00 |

---

## M

### Middleware
| | |
|--|--|
| **Technical** | Code that runs before every incoming request, before it reaches any page or API route. `middleware.ts` handles auth checks, request ID injection, and route protection. |
| **Business** | A security and routing layer — a gatekeeper that checks credentials before any page loads, ensuring unauthenticated users are redirected to login and protected routes remain secure. |
| **Risk if Missing** | All protected routes (dashboard, analytics, settings) accessible without login. |
| **Sprint** | S03 |

---

## O

### OAuth
| | |
|--|--|
| **Technical** | An open standard for access delegation. Users log in via Google or GitHub, which issues a token to our platform. We never store their Google/GitHub password. |
| **Business** | "Sign in with Google/GitHub" — reduces sign-up friction by letting users authenticate with existing accounts rather than creating new passwords. |
| **Risk if Missing** | Higher signup drop-off. Passwords would need to be stored and secured independently. |
| **Sprint** | S00 |

### Open Rate
| | |
|--|--|
| **Technical** | Percentage of delivered emails that were opened, tracked by embedding a 1×1 transparent pixel image. When the email client loads the image, it fires a GET request to our server. |
| **Business** | The primary engagement metric for newsletter creators — tells them what percentage of subscribers read each issue. Industry average is 20-25%. Used for campaign performance analysis. |
| **Risk if Missing** | Creators have no insight into whether their content is read. No ability to optimise subject lines or send times. Core retention risk. |
| **Sprint** | S05 |

---

## P

### Paywall
| | |
|--|--|
| **Technical** | A component (server or client) that checks a user's subscription tier and renders locked content with an upgrade CTA instead of the actual content. Implemented as `PaywallGate` component. |
| **Business** | The monetisation gate — subscribers must pay to access premium newsletter content. Critical for creator revenue generation. |
| **Risk if Missing** | Creators cannot monetise paid subscriber tiers. Revenue model fails entirely. |
| **Sprint** | S09 (planned) |

### Prisma
| | |
|--|--|
| **Technical** | A TypeScript ORM (Object-Relational Mapper) that provides type-safe database queries. Schema in `prisma/schema.prisma`. Synced to PostgreSQL via `prisma db push`. Currently 50 models. |
| **Business** | The layer through which the application reads and writes all data. Every subscriber list, every newsletter, every payment record goes through Prisma to the database. |
| **Risk if Missing** | No data persistence layer. Raw SQL queries would require significant manual effort and introduce injection vulnerabilities. |
| **Sprint** | S00 |

---

## R

### Rate Limiting
| | |
|--|--|
| **Technical** | Restricting how many requests a single IP or user can make within a time window (e.g., 100 API calls per minute). Planned implementation via Redis + Upstash. |
| **Business** | Protection against abuse — prevents a bad actor from hammering the platform with automated requests, which could slow it down for real users or be used for credential stuffing attacks. |
| **Risk if Missing** | Platform vulnerable to DoS, credential stuffing, and API abuse. |
| **Sprint** | S02 (planned) |

### React Email
| | |
|--|--|
| **Technical** | A component library for building email templates using React/JSX. Templates compiled to HTML via `renderEmail()` functions in `lib/render-email.ts`. |
| **Business** | The system that generates well-formatted, responsive HTML emails for newsletters, verification messages, and welcome emails — ensuring they render correctly across all email clients (Gmail, Outlook, Apple Mail). |
| **Risk if Missing** | Emails would require manual HTML coding for each client. Broken rendering in major email clients destroys creator credibility. |
| **Sprint** | S01 |

### Redis
| | |
|--|--|
| **Technical** | An in-memory key-value store used as the backing queue for BullMQ and future rate limiting. Hosted on Upstash (serverless Redis). Connected via REDIS_URL env variable. |
| **Business** | The fast-access memory layer — handles the queuing of email jobs and (in future) real-time rate limiting decisions without querying the main database. |
| **Risk if Missing** | No job queue. Email campaigns cannot be sent reliably at scale. |
| **Sprint** | S01 |

### Resend.com
| | |
|--|--|
| **Technical** | The transactional email API provider. Emails are sent via `lib/email.ts` calling the Resend API. Webhook events (bounces, complaints, opens, clicks) are received at `/api/webhooks/resend/`. |
| **Business** | Our email delivery infrastructure partner — the service that actually transmits newsletters from our platform to subscriber inboxes at scale. |
| **Risk if Missing** | No email sending capability at all. |
| **Sprint** | S01 |

---

## S

### Serverless Function
| | |
|--|--|
| **Technical** | A stateless compute unit that runs on-demand and scales automatically. Every API route in Next.js is deployed as a serverless function on Vercel. |
| **Business** | Pay-per-use server infrastructure — we only pay for actual request processing time, not idle servers. Scales automatically during traffic spikes. |
| **Risk if Missing** | Would require dedicated server management. Higher infrastructure cost and operational overhead. |
| **Sprint** | S00 |

### Soft Delete
| | |
|--|--|
| **Technical** | Setting a `deletedAt` timestamp on a record instead of removing it from the database. Queries filter out records where `deletedAt IS NOT NULL`. |
| **Business** | A reversible deletion mechanism — data appears deleted to the user but is retained for audit logs, regulatory compliance (GDPR data retention policies), and dispute resolution. |
| **Risk if Missing** | Hard deletes make GDPR right-to-erasure AND right-to-retain requirements difficult to balance. |
| **Sprint** | S03 |

### Spam Score
| | |
|--|--|
| **Technical** | A calculated metric (using SpamAssassin rules or similar) that predicts the likelihood of an email being flagged as spam by recipient mail servers. Shown in the UI via `SpamScoreIndicator` component. |
| **Business** | A pre-send quality check for creators — tells them if their newsletter subject line or content will likely land in spam folders before they send it. Directly impacts deliverability. |
| **Risk if Missing** | Creators send unknowingly spam-triggering content. Deliverability degrades, subscribers don't see newsletters, creators churn. |
| **Sprint** | S07 (planned) |

### SPF / DKIM / DMARC
| | |
|--|--|
| **Technical** | DNS authentication records that ISPs check to verify email legitimacy. SPF lists authorised sending IP ranges. DKIM adds cryptographic signatures. DMARC defines policy for failures. |
| **Business** | Email trust signals — the credentials that prove to Gmail, Outlook, and Yahoo that a newsletter is legitimate and from who it claims to be. Without them, emails go to spam or are rejected. |
| **Risk if Missing** | Emails blocked or spam-foldered regardless of content quality. Core deliverability failure. |
| **Sprint** | S01 |

---

## T

### Tracking Pixel
| | |
|--|--|
| **Technical** | A 1×1 transparent PNG served from `/api/track/open?id=...`. When an email client downloads this image, it triggers an event that records an "open" for the campaign and subscriber. |
| **Business** | The mechanism behind email open rate tracking — an invisible signal embedded in each email that tells the platform when a subscriber reads a newsletter. |
| **Risk if Missing** | No open rate data. Creators cannot measure newsletter engagement, optimise content, or justify pricing to sponsors. |
| **Sprint** | S05 |

### TypeScript (Strict Mode)
| | |
|--|--|
| **Technical** | A strongly-typed superset of JavaScript. `strict: true` in `tsconfig.json` enforces null checks, type safety, and eliminates entire categories of runtime errors at compile time. |
| **Business** | A development quality standard that catches bugs before deployment rather than after users report them. Reduces bug rate significantly in a codebase of this size. |
| **Risk if Missing** | Runtime crashes, null pointer errors, and type mismatches that only surface in production. Slower feature velocity on a large codebase. |
| **Sprint** | S00 |

---

## V

### Vercel
| | |
|--|--|
| **Technical** | The cloud deployment platform for the Next.js application. Provides serverless function hosting, CDN, preview deployments, and environment variable management. |
| **Business** | Our production hosting infrastructure — where the live platform runs. Handles auto-scaling, global CDN, and zero-downtime deployments. |
| **Risk if Missing** | Would require self-managed infrastructure (AWS/GCP VMs, Kubernetes). Significant DevOps overhead. |
| **Sprint** | S00 |

---

## W

### Webhook
| | |
|--|--|
| **Technical** | An HTTP POST request sent from a third-party service to our endpoint when an event occurs (e.g., Resend sends a webhook to `/api/webhooks/resend/` when an email bounces). Our code processes the event. |
| **Business** | An automated notification system — third-party services call us when something happens (email bounced, payment completed, subscription cancelled) so we can update our records in real time without polling. |
| **Risk if Missing** | Bounce data, payment confirmations, and complaint signals would never reach our system. Database would be out of sync with reality. |
| **Sprint** | S01 |

### Worker (Email Worker)
| | |
|--|--|
| **Technical** | A long-running Node.js process (`scripts/email-worker.ts`) that listens to the BullMQ queue and processes email send jobs. Separate from the Next.js server. |
| **Business** | The background engine that handles all bulk email operations — runs independently so newsletter sending doesn't interfere with the website's responsiveness. |
| **Risk if Missing** | Email sending blocks the main web server. Large campaigns time out. No retry logic. |
| **Sprint** | S01 |

---

## Z

### Zod
| | |
|--|--|
| **Technical** | A TypeScript-first schema validation library. Used in `lib/validators.ts` to validate all API inputs (emails, slugs, pagination params) before they reach the database. |
| **Business** | Input sanitisation layer — rejects malformed, malicious, or invalid data at the API boundary before it can corrupt the database or trigger security vulnerabilities. |
| **Risk if Missing** | Unvalidated inputs can cause database errors, data corruption, or injection attacks. |
| **Sprint** | S03 |

---

*Add new terms below this line as new sprints are completed.*
