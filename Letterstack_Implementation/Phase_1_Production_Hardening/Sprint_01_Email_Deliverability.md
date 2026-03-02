# Sprint 01: Email Deliverability & Compliance

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 1 — Production Hardening | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Harden the existing email pipeline — wire BullMQ to campaign send, secure unsubscribe, handle bounces via Resend webhook, migrate to React Email.
> **Prerequisites**: Sprint 00 complete ✅
> **Model Split**: ~60% Opus / ~40% Sonnet

---

## 📖 Pre-Sprint Audit (READ FIRST — before writing any code)

> Per the [Codebase_Audit.md](../Shared/Codebase_Audit.md) methodology: classify every task as DONE/UPGRADE/NEW before coding.

| Area | File to Read | Finding |
|------|-------------|---------|
| Subscriber schema | `prisma/schema.prisma` | ✅ SubscriberStatus (ACTIVE/UNSUBSCRIBED/BOUNCED/COMPLAINED), verificationToken, verificationExpiry — **EXIST** |
| Subscribe API | `app/api/subscribe/route.ts` | ✅ Rate limited, token gen, verification email — **WORKS** |
| Email verification page | `app/verify-email/page.tsx` | ✅ **EXISTS** |
| Campaign send | `app/api/campaigns/send/route.ts` | 🔧 **SYNC LOOP** — iterates subscribers one by one with `await sendEmail()` |
| BullMQ worker | `lib/workers/email-campaign-worker.ts` | ✅ Worker exists from Phase 0 — **NOT WIRED** to send route |
| Unsubscribe | (inline in send route) | ❌ Uses `?email=&pub=` — **NO TOKEN** — exploitable |
| Email library | `lib/email.ts` | 🔧 **RAW HTML STRINGS** — needs React Email |
| Verification emails | `lib/verification.ts` | 🔧 **RAW HTML TEMPLATE** — needs React Email |

### Sprint 01 Task Classification
```
✅ SKIP (already done):
  - SubscriberStatus enum (exists)
  - verificationToken/verificationExpiry fields (exist)
  - POST /api/subscribe handler (works)
  - app/verify-email page (exists)

🔧 WIRE (connect pieces that aren't integrated):
  - POST /api/campaigns/send → lib/workers/email-campaign-worker.ts (BullMQ MUST be wired)

🔧 UPGRADE (replace inferior implementations):
  - Unsubscribe: ?email= param → token-based
  - lib/email.ts: raw HTML → React Email render()
  - SubscriberStatus: add PENDING status (currently missing from enum)

🆕 BUILD (new, nothing exists):
  - app/api/webhooks/resend/route.ts (Resend webhook — bounce/complaint)
  - Token-based unsubscribe endpoint
  - List-Unsubscribe header injection
  - emails/ folder with React Email components
```

---

## 📋 Sprint Checklist

### Day 1 — Wire BullMQ to Campaign Send

> The BullMQ campaign worker was created in Phase 0 (`lib/workers/email-campaign-worker.ts`) but `app/api/campaigns/send/route.ts` still runs a **synchronous loop**. This is the single highest-impact fix.

- [ ] **T1.1** 🔴 Read `lib/workers/email-campaign-worker.ts` — understand what job data structure it expects
- [ ] **T1.2** 🔴 Read `app/api/campaigns/send/route.ts` — map the current sync loop logic
- [ ] **T1.3** 🔴 Rewrite `/api/campaigns/send` to: set `campaign.status = QUEUED`, add job to BullMQ queue, return `202 Accepted`
- [ ] **T1.4** 🔴 Verify the BullMQ worker processes the queue job (test with small subscriber list)
- [ ] **T1.5** 🟢 Add `QUEUED` status to `CampaignStatus` enum in schema if not present
- [ ] **T1.6** 🟢 Add `GET /api/campaigns/[id]/status` endpoint to poll job progress from BullMQ

### Day 2 — Add PENDING Status + Secure Unsubscribe

- [ ] **T2.1** 🔴 Add `PENDING` to `SubscriberStatus` enum in `prisma/schema.prisma`
- [ ] **T2.2** 🔴 Add `unsubscribeToken String @unique @default(cuid())` to `Subscriber` model
- [ ] **T2.3** 🔴 Add `bouncedAt DateTime?`, `complainedAt DateTime?`, `unsubscribedAt DateTime?`, `bounceReason String?` to Subscriber
- [ ] **T2.4** 🔴 Run `npx prisma migrate dev --name sprint01-pending-status-unsubscribe-token`
- [ ] **T2.5** 🔴 Create `GET /api/unsubscribe?token=xxx`: look up by `unsubscribeToken`, set status = UNSUBSCRIBED
- [ ] **T2.6** 🟢 Update campaign send worker to inject `unsubscribeToken` into the unsubscribe link
- [ ] **T2.7** 🟢 Update `/api/subscribe` default status to `PENDING` for new subscribers
- [ ] **T2.8** 🟢 Create `app/unsubscribe/page.tsx` — confirmation page

### Day 3 — Resend Webhook Handler

- [ ] **T3.1** 🔴 Install: `npm install svix`
- [ ] **T3.2** 🔴 Create `app/api/webhooks/resend/route.ts` with SVIX HMAC signature verification
- [ ] **T3.3** 🔴 Handle `email.bounced`: set `subscriber.status = BOUNCED`, `bouncedAt`, `bounceReason`
- [ ] **T3.4** 🔴 Handle `email.complained`: set `subscriber.status = COMPLAINED`, `complainedAt`
- [ ] **T3.5** 🟢 Handle `email.opened`: update `SubscriberEngagement.opened = true`, `openedAt`
- [ ] **T3.6** 🟢 Handle `email.clicked`: update `SubscriberEngagement.clicked = true`, `clickedAt`
- [ ] **T3.7** 🔴 Ensure BullMQ worker skips subscribers with `status != ACTIVE`
- [ ] **T3.8** 🟢 Add `RESEND_WEBHOOK_SECRET` to `Shared/Environment_Setup.md`

### Day 4 — React Email Migration

- [ ] **T4.1** 🟢 Install: `npm install react-email @react-email/components`
- [ ] **T4.2** 🟢 Add `"email:preview": "email dev --dir emails"` to `package.json` scripts
- [ ] **T4.3** 🟢 Create `emails/layouts/base.tsx` — base layout with publication name, footer, unsubscribe link
- [ ] **T4.4** 🟢 Create `emails/verification.tsx` — verification email (replaces lib/verification.ts HTML string)
- [ ] **T4.5** 🟢 Create `emails/newsletter.tsx` — campaign newsletter send template
- [ ] **T4.6** 🟢 Create `emails/welcome.tsx` — welcome email for new verified subscribers
- [ ] **T4.7** 🔴 Update `lib/email.ts`: add `renderEmail(component, props)` helper using React Email `render()`
- [ ] **T4.8** 🔴 Update `lib/verification.ts`: replace raw HTML with `renderEmail(VerificationEmail, {...})`
- [ ] **T4.9** 🟢 Update BullMQ worker to call `renderEmail(NewsletterEmail, {...})` for campaign sends

### Day 5 — List-Unsubscribe + Deliverability

- [ ] **T5.1** 🔴 Inject `List-Unsubscribe` and `List-Unsubscribe-Post` headers in all Resend sends
- [ ] **T5.2** 🔴 Add bounce rate guard in worker: if publication bounce rate > 5%, pause and alert creator
- [ ] **T5.3** 🟢 Create `docs/DNS_SETUP.md` — SPF, DKIM, DMARC record instructions
- [ ] **T5.4** 🟢 Run `npm run build` — zero TypeScript errors
- [ ] **T5.5** 🟢 Smoke test: subscribe → verify email → click verify → status=ACTIVE → unsubscribe → status=UNSUBSCRIBED

---

## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| BullMQ wiring (T1.2–T1.4) | 🔴 Opus | Must read + understand existing async worker architecture |
| Resend webhook HMAC (T3.2) | 🔴 Opus | Security-critical — must be correct |
| Subscriber status state machine | 🔴 Opus | State transitions affect deliverability permanently |
| Unsubscribe token migration | 🔴 Opus | Security design, must not break existing subscribers |
| React Email templates | 🟢 Sonnet | Well-defined layout, clear spec |
| Package.json, env docs | 🟢 Sonnet | Mechanical work |

---

## 🔧 Key Implementation Notes

### Webhook HMAC Verification (T3.2)
```typescript
// app/api/webhooks/resend/route.ts
import { Webhook } from "svix";

export async function POST(req: Request) {
  const wh = new Webhook(process.env.RESEND_WEBHOOK_SECRET!);
  const payload = await req.text();
  const headers = {
    "svix-id": req.headers.get("svix-id")!,
    "svix-timestamp": req.headers.get("svix-timestamp")!,
    "svix-signature": req.headers.get("svix-signature")!,
  };
  let event: ResendWebhookEvent;
  try {
    event = wh.verify(payload, headers) as ResendWebhookEvent;
  } catch {
    return new Response("Invalid signature", { status: 401 });
  }
  // Route to handlers...
}
```

### Campaign Send → BullMQ (T1.3)
```typescript
// BEFORE (sync loop — times out for >100 subscribers):
// for (const subscriber of publication.subscribers) {
//   await sendEmail({ to: subscriber.email, ... });
// }

// AFTER (async BullMQ — returns 202 immediately):
await emailCampaignQueue.add("send-campaign", {
  campaignId: campaign.id,
  publicationId: publication.id,
});
await prisma.emailCampaign.update({
  where: { id: campaign.id },
  data: { status: "QUEUED", sentAt: new Date() },
});
return Response.json({ queued: true }, { status: 202 });
```

### Prisma Schema Additions Only (T2.1–T2.3)
> `verificationToken`, `verificationExpiry`, `SubscriberStatus` already exist — do NOT redefine.
```prisma
enum SubscriberStatus {
  PENDING      // ← ADD (missing from existing enum)
  ACTIVE
  UNSUBSCRIBED
  BOUNCED
  COMPLAINED
}

// Add to existing Subscriber model:
unsubscribeToken  String    @unique @default(cuid())
bouncedAt         DateTime?
complainedAt      DateTime?
unsubscribedAt    DateTime?
bounceReason      String?
```

### List-Unsubscribe Header (T5.1)
```typescript
// In lib/email.ts — inject into every Resend send call
headers: {
  "List-Unsubscribe": `<https://${domain}/api/unsubscribe?token=${subscriber.unsubscribeToken}>`,
  "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
}
```

---

## 📁 Files to Create / Modify

### Create (new files)
- `app/api/webhooks/resend/route.ts` — Bounce/complaint/open/click webhook
- `app/api/unsubscribe/route.ts` — Token-based unsubscribe
- `app/unsubscribe/page.tsx` — Unsubscribe confirmation page
- `emails/layouts/base.tsx` — Base React Email layout
- `emails/verification.tsx` — Verification email component
- `emails/newsletter.tsx` — Newsletter send template
- `emails/welcome.tsx` — Post-verification welcome email
- `docs/DNS_SETUP.md` — SPF/DKIM/DMARC instructions

### Modify (read before editing)
- `prisma/schema.prisma` — PENDING enum value + unsubscribeToken + timestamps
- `lib/email.ts` — Add `renderEmail()` helper
- `lib/verification.ts` — Replace raw HTML with React Email
- `app/api/campaigns/send/route.ts` — Replace sync loop with BullMQ enqueue
- `lib/workers/email-campaign-worker.ts` — Add `status != ACTIVE` guard + renderEmail
- `package.json` — Add `email:preview` script

### Do NOT Recreate
- `app/api/subscribe/route.ts` — Already functional
- `app/verify-email/page.tsx` — Already exists
- Subscriber model (mostly complete — only additions needed)

---

## ✅ Definition of Done

- [ ] Campaign send with 500 subscribers returns `202 Accepted` in < 500ms
- [ ] BullMQ worker processes the job in background (verify via queue dashboard or logs)
- [ ] Worker skips BOUNCED / UNSUBSCRIBED / COMPLAINED / PENDING subscribers
- [ ] Verified subscriber receives campaign email with token-based unsubscribe link
- [ ] Clicking unsubscribe link sets `status = UNSUBSCRIBED` (not email= param)
- [ ] Resend bounce webhook marks subscriber `BOUNCED`
- [ ] Invalid webhook signature returns 401
- [ ] All outgoing emails have `List-Unsubscribe` header (verify in Resend debug logs)
- [ ] React Email preview renders correctly: `npm run email:preview`
- [ ] `npm run build` — zero TypeScript errors
