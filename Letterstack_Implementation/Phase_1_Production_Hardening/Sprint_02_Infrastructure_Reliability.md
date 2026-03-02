# Sprint 02: Infrastructure Reliability

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 1 — Production Hardening | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Replace in-memory rate limiting with Redis, add Sentry error monitoring, harden the BullMQ worker, upgrade health check.
> **Prerequisites**: Sprint 01 complete (BullMQ wired, Redis available from Phase 0)
> **Model Split**: ~50% Opus / ~50% Sonnet

---

##  Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| Rate limiting | `lib/rate-limit.ts` |  **IN-MEMORY MAP** — dies on server restart, useless in multi-server |
| Health check | `app/api/health/route.ts` |  **DB check only** — no Redis ping, no worker heartbeat |
| Queue | `lib/queue.ts` |  ioredis client exists from Phase 0 — **reuse for rate limiting** |
| Worker | `lib/workers/email-campaign-worker.ts` |  Exists — check retry/error handling |
| Error tracking | `lib/monitoring.ts` |  **DOES NOT EXIST** |
| Logging | Throughout codebase |  `console.log` / `console.error` only — no structured logging |

### Sprint 02 Task Classification
```
 SKIP:
  - lib/queue.ts ioredis setup (exists — reuse same client)
  - app/api/health/route.ts basic structure (exists — upgrade it)

 UPGRADE:
  - lib/rate-limit.ts: in-memory Map  Redis sliding window (reuse ioredis from lib/queue.ts)
  - app/api/health/route.ts: add Redis ping + worker status

 BUILD:
  - lib/monitoring.ts: Sentry init + error capture helpers
  - lib/logger.ts: structured logging (pino or just console.error wrappers)
  - Worker retry/backoff hardening
  - Worker heartbeat mechanism
```

---

##  Sprint Checklist

### Day 1 — Redis Rate Limiting

- [ ] **T1.1**  Read `lib/queue.ts` — understand how ioredis client is exported
- [ ] **T1.2**  Read `lib/rate-limit.ts` — understand current Map-based API (keep function signature compatible)
- [ ] **T1.3**  Rewrite `lib/rate-limit.ts` to use Redis sliding window:
  - Import ioredis client from `lib/queue.ts` (or create shared `lib/redis.ts`)
  - Use `INCR` + `EXPIRE` pattern (atomic via Lua script)
  - Keep same `rateLimit(key, limit, windowMs)` signature
- [ ] **T1.4**  Test rate limiter with: 10 requests/minute to `/api/subscribe` (should block on 11th)
- [ ] **T1.5**  Consider extracting shared Redis client to `lib/redis.ts` (import in both queue.ts and rate-limit.ts)

### Day 2 — Sentry Error Monitoring

- [ ] **T2.1**  Install: `npm install @sentry/nextjs`
- [ ] **T2.2**  Run `npx @sentry/wizard@latest -i nextjs` (generates sentry.client.config.ts etc.)
- [ ] **T2.3**  Create `lib/monitoring.ts` with:
  - `captureException(error, context?)` — wraps Sentry.captureException
  - `captureMessage(msg, level?)` — wraps Sentry.captureMessage
  - `setUserContext(userId, email)` — for post-auth context
- [ ] **T2.4**  Wrap all API route `catch` blocks with `captureException()`:
  - Start with: campaigns/send, subscribe, webhooks/resend, campaigns/[id]
- [ ] **T2.5**  Add `SENTRY_DSN` + `NEXT_PUBLIC_SENTRY_DSN` to `Shared/Environment_Setup.md`
- [ ] **T2.6**  Test: trigger a fake error, verify it appears in Sentry dashboard

### Day 3 — Worker Hardening

- [ ] **T3.1**  Read `lib/workers/email-campaign-worker.ts` — identify missing retry/error logic
- [ ] **T3.2**  Add BullMQ job retry config: `{ attempts: 3, backoff: { type: "exponential", delay: 5000 } }`
- [ ] **T3.3**  Wrap worker `process()` body in try/catch — call `captureException()` on failure
- [ ] **T3.4**  On worker job failure (all retries exhausted): set `campaign.status = FAILED`, store error message
- [ ] **T3.5**  On worker job complete: set `campaign.status = SENT`
- [ ] **T3.6**  Add worker event listeners: `worker.on("failed", ...)`, `worker.on("completed", ...)`
- [ ] **T3.7**  Add per-email error capture: if individual subscriber send fails, log + continue (don't fail entire job)

### Day 4 — Health Check Upgrade + Structured Logging

- [ ] **T4.1**  Read `app/api/health/route.ts` — understand current DB check
- [ ] **T4.2**  Upgrade `/api/health` to check:
  - PostgreSQL: existing `prisma.$queryRaw` check 
  - Redis: `redis.ping()`  check for "PONG"
  - BullMQ worker: check queue job counts (waiting/active/failed)
- [ ] **T4.3**  Return structured response: `{ db: "ok", redis: "ok", queue: { waiting, active, failed }, uptime }`
- [ ] **T4.4**  Create `lib/logger.ts` with:
  - `log.info(message, context?)` — structured JSON to stdout
  - `log.warn(message, context?)` — structured JSON to stderr
  - `log.error(message, error?, context?)` — calls `captureException` + logs

### Day 5 — Integration + npm run build

- [ ] **T5.1**  Replace all `console.log` in lib/ files with `log.info()` / `log.error()`
- [ ] **T5.2**  Replace all `console.error` in api/ routes with `log.error()`
- [ ] **T5.3**  Run `npm run build` — verify zero TypeScript errors
- [ ] **T5.4**  Hit `GET /api/health` — verify all three checks pass
- [ ] **T5.5**  Simulate Redis failure — verify health check returns 503 with partial status

---

##  AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| Redis rate limit Lua script (T1.3) |  Opus | Atomic Redis operations require precision |
| Sentry integration + lib/monitoring.ts |  Sonnet | Well-documented API, clear implementation |
| Worker retry/backoff config |  Opus | Must understand BullMQ job lifecycle |
| Health check upgrade |  Sonnet | Straightforward multi-service ping |
| Structured logging |  Sonnet | Simple wrapper pattern |

---

##  Key Implementation Notes

### Redis Sliding Window Rate Limit (T1.3)
```typescript
// lib/rate-limit.ts — replacement using Redis
import { redis } from "@/lib/redis"; // shared client

export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): Promise<{ success: boolean; remaining: number }> {
  const now = Date.now();
  const window = Math.floor(now / windowMs);
  const redisKey = `rl:${key}:${window}`;

  const count = await redis.incr(redisKey);
  if (count === 1) {
    await redis.expire(redisKey, Math.ceil(windowMs / 1000));
  }

  return {
    success: count <= limit,
    remaining: Math.max(0, limit - count),
  };
}
```

### Shared Redis Client (T1.5)
```typescript
// lib/redis.ts — reuse ioredis from Phase 0 setup
import IORedis from "ioredis";

export const redis = new IORedis(process.env.REDIS_URL!, {
  maxRetriesPerRequest: null, // required by BullMQ
});
```

### Worker Retry Config (T3.2)
```typescript
// lib/workers/email-campaign-worker.ts
const worker = new Worker("email-campaign", processJob, {
  connection: redis,
  concurrency: 5, // process 5 campaigns simultaneously
});

// In queue add call (lib/queue.ts):
await emailCampaignQueue.add("send-campaign", data, {
  attempts: 3,
  backoff: { type: "exponential", delay: 5000 },
  removeOnComplete: 100,
  removeOnFail: 50,
});
```

---

##  Files to Create / Modify

### Create
- `lib/redis.ts` — Shared ioredis client (export from queue.ts or new file)
- `lib/monitoring.ts` — Sentry wrapper: captureException, captureMessage, setUserContext
- `lib/logger.ts` — Structured logging: log.info, log.warn, log.error
- `sentry.client.config.ts` — Sentry client config (from wizard)
- `sentry.server.config.ts` — Sentry server config (from wizard)

### Modify (read before editing)
- `lib/rate-limit.ts` — Replace in-memory Map with Redis sliding window
- `lib/queue.ts` — Import from lib/redis.ts or export ioredis client
- `lib/workers/email-campaign-worker.ts` — Add retry config, error capture, status updates
- `app/api/health/route.ts` — Add Redis ping + queue stats

### Do NOT Recreate
- BullMQ worker file — already exists, only hardening needed
- lib/queue.ts ioredis setup — already wired from Phase 0

---

##  Definition of Done

- [ ] Rate limiter blocks 11th request within 60s window for same IP (test with curl)
- [ ] Redis restart does NOT reset rate limit counters (was resetting with in-memory)
- [ ] Sentry receives a test error capture in dashboard
- [ ] `/api/health` returns `{ db: "ok", redis: "ok", queue: {...} }`
- [ ] `/api/health` returns 503 if Redis is unreachable
- [ ] Failed campaign job sets `campaign.status = FAILED` in DB
- [ ] Worker retries failed emails up to 3 times with exponential backoff
- [ ] `npm run build` — zero TypeScript errors
