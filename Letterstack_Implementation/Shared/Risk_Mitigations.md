# ⚠️ Risk Mitigations — Letterstack

> Known risks per phase with probability, impact, and mitigation strategies.
> Review before starting each sprint.

---

## Risk Rating Key
- **Probability**: HIGH / MED / LOW
- **Impact**: CRITICAL / HIGH / MEDIUM / LOW
- **Priority**: P1 (block launch) / P2 (significant) / P3 (minor)

---

## Phase 1 — Production Hardening Risks

### R1.1 — Email Deliverability Failures
| Attribute | Value |
|-----------|-------|
| Probability | HIGH |
| Impact | CRITICAL |
| Priority | P1 |

**Risk**: Campaigns land in spam. High bounce rate triggers Resend account suspension.

**Mitigations**:
- Implement double opt-in — never send to unverified emails
- Set up SPF/DKIM/DMARC records for sending domain
- Handle `email.bounced` and `email.complained` webhooks from Resend immediately
- Add bounce rate monitoring alert (threshold: >5%)
- Warm up new domain by sending small batches first (50/day → 200/day → 1000/day)

**Status**: ⬜ Not started — Sprint 01 task

---

### R1.2 — Redis / BullMQ Worker Crashes Mid-Campaign
| Attribute | Value |
|-----------|-------|
| Probability | MED |
| Impact | HIGH |
| Priority | P1 |

**Risk**: Worker crashes partway through a campaign send. Subscribers get duplicate or missing emails.

**Mitigations**:
- BullMQ job retries with exponential backoff (`attempts: 3`)
- Track which subscribers have been sent in DB before sending each batch
- Mark campaign `PARTIAL_SEND` status if worker fails
- Dashboard alert for stuck/failed jobs
- Use BullMQ `removeOnComplete: { count: 100 }` to prevent queue bloat

**Status**: ⬜ Not started — Sprint 02 task

---

### R1.3 — Schema Migration Failures in Production
| Attribute | Value |
|-----------|-------|
| Probability | MED |
| Impact | CRITICAL |
| Priority | P1 |

**Risk**: Running `prisma migrate deploy` on production corrupts data or breaks the app.

**Mitigations**:
- Every migration tested on staging environment first
- All migrations are additive (no column drops) — mark old columns as deprecated first
- Maintain a rollback plan for every migration (see `Database_Schema_Evolution.md`)
- Use `prisma migrate status` to verify before deploying
- DB backup before every production migration

**Status**: ⬜ Not started — Sprint 03 task

---

## Phase 2 — Feature Completeness Risks

### R2.1 — Analytics Tracking Accuracy
| Attribute | Value |
|-----------|-------|
| Probability | MED |
| Impact | HIGH |
| Priority | P2 |

**Risk**: Email open tracking (1x1 pixel) blocked by Apple MPP, Gmail proxy. Inflated open rates mislead creators.

**Mitigations**:
- Show "machine opens" separately from "human opens" by detecting Apple MPP user-agents
- Use click rates as primary engagement metric (more reliable than opens)
- Label open rate with a tooltip: "May include automated prefetching"
- Primary deliverability indicator = click rate, not open rate

**Status**: ⬜ Not started — Sprint 05 task

---

### R2.2 — Referral Fraud / Abuse
| Attribute | Value |
|-----------|-------|
| Probability | MED |
| Impact | MEDIUM |
| Priority | P2 |

**Risk**: Users generate fake signups with self-referral codes to earn rewards.

**Mitigations**:
- Require email verification before referral counts
- IP-rate limit referral signups (max 5 per IP per hour)
- Delay referral credit by 7 days (reduces throwaway account abuse)
- Mark suspected fraud accounts for manual review
- No direct cash rewards — only tier upgrades or feature unlocks

**Status**: ⬜ Not started — Sprint 06 task

---

## Phase 3 — Monetization Risks

### R3.1 — Stripe Webhook Missed Events
| Attribute | Value |
|-----------|-------|
| Probability | MED |
| Impact | CRITICAL |
| Priority | P1 |

**Risk**: Subscription lifecycle events (`customer.subscription.updated`, `invoice.payment_failed`) are missed, leaving DB out of sync with Stripe.

**Mitigations**:
- Verify webhook signature with `stripe.webhooks.constructEvent()` on every call
- Idempotency key on all webhook handlers
- Log every webhook event to a `WebhookLog` table (event_type, status, payload hash)
- Scheduled job: daily reconciliation of DB subscription status vs Stripe API
- Expose `/api/admin/reconcile-subscriptions` endpoint for manual trigger

**Status**: ⬜ Not started — Sprint 10 task

---

### R3.2 — Indian Payment Regulation (Razorpay / RBI)
| Attribute | Value |
|-----------|-------|
| Probability | LOW |
| Impact | HIGH |
| Priority | P2 |

**Risk**: RBI regulations on recurring payments require e-mandate compliance. Existing Razorpay integration may not handle recurring subscription correctly.

**Mitigations**:
- Use Razorpay Subscriptions API (not Recurring Orders) for creator subscriptions
- Stay updated with RBI e-Mandate circular (effective Oct 2021+)
- Add fallback to Stripe for international creators
- Document compliant payment flow before launch

**Status**: ⬜ Not started — Sprint 10 task

---

## Phase 4 — AI Intelligence Risks

### R4.1 — AI Prompt Injection via Newsletter Content
| Attribute | Value |
|-----------|-------|
| Probability | MED |
| Impact | HIGH |
| Priority | P1 |

**Risk**: Malicious creators embed prompt injection in newsletter content that manipulates the AI scoring/analysis features.

**Mitigations**:
- Sanitize all user-generated content before passing to AI (strip HTML, escape special chars)
- Wrap user content in explicit role delimiters: `<user_content>...</user_content>`
- Run AI analysis with minimal permissions — read-only, no tool calls
- Validate AI output schema before acting on it (zod parse AI responses)
- Rate limit AI feature usage per account

**Status**: ⬜ Not started — Sprint 12 task

---

### R4.2 — AI API Cost Overrun
| Attribute | Value |
|-----------|-------|
| Probability | HIGH |
| Impact | HIGH |
| Priority | P2 |

**Risk**: Heavy AI feature usage by FREE tier users causes runaway API costs.

**Mitigations**:
- Enforce AI quota per tier (Sprint 14) before launching AI features
- Cache AI results: subject optimizer scores cached for 24h per subject line
- Background compute embeddings once per post, not per query
- Alert threshold: if daily AI spend > $50, pause FREE tier AI features automatically
- Monthly budget cap on OpenAI dashboard

**Status**: ⬜ Not started — Sprint 14 task

---

## Phase 5 — AI Platform Moat Risks

### R5.1 — RAG Data Privacy (Subscriber Data Exposure)
| Attribute | Value |
|-----------|-------|
| Probability | MED |
| Impact | CRITICAL |
| Priority | P1 |

**Risk**: RAG "Ask my newsletter" feature accidentally includes subscriber PII in retrieved chunks sent to AI.

**Mitigations**:
- Embed only post content — never subscriber data, email addresses, payment info
- Strict scoping: retrieval always filtered by `publicationId` — no cross-creator data leakage
- Audit log every RAG query (who asked, what was retrieved)
- GDPR "right to access" applies to content embeddings — implement delete cascade

**Status**: ⬜ Not started — Sprint 16 task

---

### R5.2 — Agentic Workflow Runaway Costs
| Attribute | Value |
|-----------|-------|
| Probability | MED |
| Impact | HIGH |
| Priority | P2 |

**Risk**: Multi-step agent loops with tool calls iterate indefinitely due to edge cases, incurring large token costs.

**Mitigations**:
- Hard cap: max 10 agent steps per run
- Per-run cost cap: if total tokens > 50K, stop and report partial result
- Human-in-the-loop confirmation before any external tool actions (posting to social, sending emails)
- Circuit breaker: if agent errors 3 times in a row, abort and alert
- Queue agent runs via BullMQ — prevents unbounded concurrency

**Status**: ⬜ Not started — Sprint 17 task

---

## Cross-Phase Risks

### RX.1 — Single Point of Failure: Resend API
| Probability | Impact | Priority |
|-------------|--------|---------|
| LOW | CRITICAL | P2 |

**Risk**: Resend outage stops all email sending (transactional + campaigns).

**Mitigation**:
- Abstract email sending behind `lib/email.ts` interface
- Add fallback provider config (Postmark or Amazon SES) as secondary
- Queue campaigns via BullMQ — they retry when Resend recovers
- Status page monitoring: https://status.resend.com

---

### RX.2 — Vendor Lock-in: OpenAI API Changes
| Probability | Impact | Priority |
|-------------|--------|---------|
| MED | HIGH | P2 |

**Risk**: OpenAI changes pricing or deprecates model used for embeddings/scoring.

**Mitigation**:
- Vercel AI SDK migration (Sprint 15) creates provider-agnostic layer
- Never hardcode model names — use environment variables `AI_MODEL=gpt-4o-mini`
- Store embeddings with model identifier — can re-embed if model changes
- Budget: keep Anthropic Claude as fallback for generation tasks

---

### RX.3 — GDPR / Data Compliance
| Probability | Impact | Priority |
|-------------|--------|---------|
| HIGH (EU users) | CRITICAL | P1 |

**Risk**: Storing subscriber data without proper consent or deletion mechanisms creates legal risk.

**Mitigation**:
- Double opt-in for all subscribers (Sprint 01)
- GDPR consent field on subscriber model (Sprint 03)
- "Delete my data" endpoint for subscribers
- Publication privacy policy page template
- Data export endpoint (Sprint 03)
- Never store EU subscriber data on non-EU servers without standard contractual clauses
