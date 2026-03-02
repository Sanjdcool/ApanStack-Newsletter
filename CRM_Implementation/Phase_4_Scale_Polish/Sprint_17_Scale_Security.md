# Sprint 17: Scale, Security & Production Readiness

> **Phase**: 4 — Scale & Polish (FINAL SPRINT 🏁) | **Duration**: 2 weeks (Days 225–238)  
> **Goal**: Production-grade performance optimization, comprehensive security hardening, observability stack, multi-tenant data isolation audit, infrastructure-as-code, load testing, GDPR/compliance foundations, and deployment automation  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: All Sprints 01–16 functional  
> **Key Extraction Sources**: Chatwoot (MIT — installation scripts, monitoring, rate limiting), EspoCRM (AGPL — security audit patterns — study only)

---

## 📋 Sprint Checklist

### Day 1–3: Performance Optimization
- [ ] **T1.1** Database query audit (identify N+1 queries, missing indexes, slow queries via pg_stat_statements)
- [ ] **T1.2** Add missing composite indexes on high-traffic tables (contacts, messages, conversations, deals, activities)
- [ ] **T1.3** Implement Redis caching layer (dashboard KPIs, user sessions, org settings, pipeline configs)
- [ ] **T1.4** Add API response caching (ETag/Last-Modified headers, conditional GET)
- [ ] **T1.5** Optimize bulk operations (batch inserts via Prisma createMany, cursor-based pagination for large datasets)
- [ ] **T1.6** Implement connection pooling (PgBouncer configuration for Prisma)
- [ ] **T1.7** Frontend bundle optimization (code splitting per route, dynamic imports, tree shaking audit)
- [ ] **T1.8** Image optimization (vite-imagetools for WebP conversion, `loading="lazy"` on `<img>`, CDN-served static assets)
- [ ] **T1.9** Add database read replicas support (separate read/write Prisma clients)

### Day 4–6: Security Hardening
- [ ] **T2.1** Security headers audit (CSP, HSTS, X-Frame-Options, X-Content-Type via helmet)
- [ ] **T2.2** Input sanitization audit (all user inputs: XSS via DOMPurify, SQL injection via parameterized queries)
- [ ] **T2.3** Authentication hardening (bcrypt cost factor 12, account lockout after 5 fails, session rotation)
- [ ] **T2.4** Implement RBAC audit trail (who changed what permission, when — AuditLog)
- [ ] **T2.5** Secrets management (rotate API keys, encryption keys; env-based vault pattern)
- [ ] **T2.6** File upload security (type validation, size limits, virus scan hook, isolated storage)
- [ ] **T2.7** API abuse prevention (per-IP rate limiting, bot detection, CAPTCHA on public forms)
- [ ] **T2.8** Dependency vulnerability scan (npm audit, Snyk integration in CI)
- [ ] **T2.9** PII encryption at rest (sensitive fields: phone, email encrypted in DB via Prisma middleware)
- [ ] **T2.10** CORS policy tightening (whitelist origins per org, no wildcard in production)

### Day 7–8: Multi-Tenant Isolation Audit
- [ ] **T3.1** Row-Level Security (RLS) policies for all tables (PostgreSQL RLS + Prisma middleware double-check)
- [ ] **T3.2** Create tenant isolation test suite (Org A CRUD → verify Org B cannot access)
- [ ] **T3.3** Audit all Prisma queries for orgId filtering (automated grep + manual review)
- [ ] **T3.4** File storage isolation (S3 prefix: /{orgId}/uploads/, signed URLs with org validation)
- [ ] **T3.5** Redis key namespacing (org:{orgId}:cache:* pattern, no cross-org leakage)
- [ ] **T3.6** Background job isolation (BullMQ jobs carry orgId, workers validate before processing)

### Day 9–10: Observability & Monitoring
- [ ] **T4.1** Structured logging (Pino/Winston → JSON format with requestId, orgId, userId, method, path, duration)
- [ ] **T4.2** Application Performance Monitoring (APM) integration (OpenTelemetry → traces, spans, metrics)
- [ ] **T4.3** Create health check endpoints (/healthz, /readyz, /livez — check DB, Redis, BullMQ)
- [ ] **T4.4** Error tracking integration (Sentry with environment tags, source maps, org/user context)
- [ ] **T4.5** Custom business metrics (Prometheus: active_conversations, messages_processed_total, deals_won_total, api_requests_total)
- [ ] **T4.6** Create ops dashboard (Grafana or internal: system health, queue depths, error rates, P95 latency)
- [ ] **T4.7** Set up alerting rules (P95 > 2s, error rate > 1%, queue depth > 1000, disk > 80%)
- [ ] **T4.8** Add `@socket.io/redis-adapter` for multi-instance WebSocket scaling (required when running 2+ API instances behind load balancer)

### Day 11–12: GDPR / Compliance + Data Management
- [ ] **T5.1** Implement data export (GDPR: export all contact data as JSON/CSV on request)
- [ ] **T5.2** Implement data deletion ("right to be forgotten": cascade delete contact + all related data)
- [ ] **T5.3** Consent tracking (contact-level: marketing consent, WhatsApp opt-in, data processing consent with timestamps)
- [ ] **T5.4** Data retention policies (configurable: auto-delete messages older than X months, archive old conversations)
- [ ] **T5.5** Audit log for sensitive operations (who viewed PII, who exported data, who deleted contacts)
- [ ] **T5.6** Cookie consent integration (frontend consent banner, analytics only after consent)
- [ ] **T5.7** Terms of service + privacy policy page templates

### Day 13–14: Load Testing + Deployment Automation
- [ ] **T6.1** Write k6 load tests (API endpoints: 100 concurrent users, 1000 req/min target)
- [ ] **T6.2** Write k6 webhook throughput test (1000 events/min → all webhooks dispatched within 5s)
- [ ] **T6.3** Write k6 real-time messaging test (500 concurrent WebSocket connections, message latency < 200ms)
- [ ] **T6.4** Create Docker Compose production stack (API + Web + Worker + PostgreSQL + Redis + Nginx)
- [ ] **T6.5** Create Dockerfile multi-stage builds (builder → production slim images)
- [ ] **T6.6** Write CI/CD pipeline (GitHub Actions: lint → test → build → push image → deploy)
- [ ] **T6.7** Create infrastructure-as-code templates (Terraform or Pulumi: AWS/GCP/Azure ready)
- [ ] **T6.8** Database migration strategy (Prisma migrate deploy in CI, rollback plan)

### Post-Beta Backlog: Search Infrastructure Upgrade (Meilisearch)
> **Trigger**: Contacts per org > 500K OR search P95 > 300ms. See [Doc 12 §7.4](../Planning/12_Architecture_Trade_offs.md) for full plan.

- [ ] **T7.1** Add Meilisearch container to Docker Compose (`getmeili/meilisearch:v1.11`, port 7700)
- [ ] **T7.2** Create `SearchIndexService` (NestJS wrapper for Meilisearch JS SDK — indexes: contacts, deals, conversations, messages)
- [ ] **T7.3** Build search sync worker (BullMQ job: on entity.created/updated → upsert into Meilisearch index)
- [ ] **T7.4** Run initial data migration script (bulk-index existing PostgreSQL data into Meilisearch)
- [ ] **T7.5** Swap search endpoints (replace `WHERE ... ILIKE` queries with Meilisearch federated search, add cross-entity `GET /search?q=`)

---

## 🔧 Detailed Implementation Guide

### T1.2: Critical Database Indexes

```sql
-- High-traffic query optimization indexes

-- Contacts: search + sort + org filter (most queried table)
CREATE INDEX CONCURRENTLY idx_contacts_org_email ON contacts(org_id, email) WHERE deleted_at IS NULL;
CREATE INDEX CONCURRENTLY idx_contacts_org_phone ON contacts(org_id, phone) WHERE deleted_at IS NULL;
CREATE INDEX CONCURRENTLY idx_contacts_org_name ON contacts(org_id, first_name, last_name) WHERE deleted_at IS NULL;
CREATE INDEX CONCURRENTLY idx_contacts_org_score ON contacts(org_id, lead_score DESC) WHERE deleted_at IS NULL;
CREATE INDEX CONCURRENTLY idx_contacts_org_created ON contacts(org_id, created_at DESC) WHERE deleted_at IS NULL;

-- Messages: conversation timeline (heavy read path)
CREATE INDEX CONCURRENTLY idx_messages_conv_created ON messages(conversation_id, created_at DESC);
CREATE INDEX CONCURRENTLY idx_messages_org_created ON messages(org_id, created_at DESC);

-- Conversations: inbox queries (filtered, sorted)
CREATE INDEX CONCURRENTLY idx_conversations_org_status ON conversations(org_id, status, updated_at DESC);
CREATE INDEX CONCURRENTLY idx_conversations_org_channel ON conversations(org_id, channel, status);
CREATE INDEX CONCURRENTLY idx_conversations_assignee ON conversations(org_id, assigned_to_id, status);

-- Deals: pipeline views
CREATE INDEX CONCURRENTLY idx_deals_org_pipeline_stage ON deals(org_id, pipeline_id, stage_id) WHERE deleted_at IS NULL;
CREATE INDEX CONCURRENTLY idx_deals_org_status ON deals(org_id, status, updated_at DESC) WHERE deleted_at IS NULL;

-- Activities: contact timeline
CREATE INDEX CONCURRENTLY idx_activities_contact ON activities(contact_id, created_at DESC);
CREATE INDEX CONCURRENTLY idx_activities_org_due ON activities(org_id, due_date) WHERE completed_at IS NULL;

-- Webhook deliveries: log viewer
CREATE INDEX CONCURRENTLY idx_webhook_deliveries_webhook ON webhook_deliveries(webhook_id, created_at DESC);

-- API request logs: usage analytics
CREATE INDEX CONCURRENTLY idx_api_logs_key_date ON api_request_logs(api_key_id, created_at DESC);

-- AI usage logs: cost tracking
CREATE INDEX CONCURRENTLY idx_ai_usage_org_date ON ai_usage_logs(org_id, feature, created_at DESC);

-- Lead scoring rules: event lookup
CREATE INDEX CONCURRENTLY idx_scoring_rules_event ON lead_scoring_rules(org_id, event_type) WHERE is_active = true;

-- Contact identities: channel lookup
CREATE INDEX CONCURRENTLY idx_identities_channel ON contact_identities(org_id, channel, external_id);
```

---

### T1.3: Redis Caching Layer

```typescript
// apps/api/src/modules/cache/cache.service.ts

@Injectable()
export class CacheService {
  constructor(@InjectRedis() private readonly redis: Redis) {}

  // Cache with TTL
  async get<T>(key: string): Promise<T | null> {
    const data = await this.redis.get(key);
    return data ? JSON.parse(data) : null;
  }

  async set(key: string, value: any, ttlSeconds = 300): Promise<void> {
    await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  }

  async del(key: string): Promise<void> {
    await this.redis.del(key);
  }

  // Invalidate pattern (e.g., all caches for an org)
  async invalidatePattern(pattern: string): Promise<void> {
    const keys = await this.redis.keys(pattern);
    if (keys.length) await this.redis.del(...keys);
  }

  // Cache-aside pattern
  async getOrSet<T>(key: string, fetcher: () => Promise<T>, ttlSeconds = 300): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached) return cached;
    const data = await fetcher();
    await this.set(key, data, ttlSeconds);
    return data;
  }

  // Org-scoped cache keys
  orgKey(orgId: string, entity: string, id?: string): string {
    return id ? `org:${orgId}:${entity}:${id}` : `org:${orgId}:${entity}`;
  }
}

// Cache decorator for service methods
export function Cacheable(keyPrefix: string, ttl = 300) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
    descriptor.value = async function (...args: any[]) {
      const cache: CacheService = (this as any).cache;
      if (!cache) return originalMethod.apply(this, args);
      
      const key = `${keyPrefix}:${JSON.stringify(args)}`;
      return cache.getOrSet(key, () => originalMethod.apply(this, args), ttl);
    };
  };
}
```

#### What Gets Cached

| Data | Key Pattern | TTL | Invalidation |
|:--|:--|:--|:--|
| Dashboard KPIs | `org:{id}:dashboard:kpis` | 60s | On deal/contact create |
| Pipeline config | `org:{id}:pipeline:{id}` | 600s | On pipeline update |
| Org settings | `org:{id}:settings` | 300s | On settings save |
| User session | `session:{token}` | 3600s | On logout/token refresh |
| Contact by ID | `org:{id}:contact:{id}` | 120s | On contact update |
| Scoring rules | `org:{id}:scoring:rules` | 300s | On rule change |

---

### T2.1–T2.3: Security Hardening

```typescript
// apps/api/src/main.ts — Security middleware

import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Security headers
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],  // Tighten per-page
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        imgSrc: ["'self'", 'data:', 'https:', 'blob:'],
        connectSrc: ["'self'", 'https://api.openai.com', 'wss:'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
      },
    },
    hsts: { maxAge: 31536000, includeSubDomains: true, preload: true },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  }));

  // CORS (production: whitelist only)
  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Api-Key'],
  });

  // Global rate limiter (per-IP)
  app.use(rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => req.ip || req.headers['x-forwarded-for'] as string,
  }));

  // Request size limit
  app.use(json({ limit: '10mb' }));
  app.use(urlencoded({ extended: true, limit: '10mb' }));
}

// --- Account lockout ---
// apps/api/src/modules/auth/services/lockout.service.ts

@Injectable()
export class AccountLockoutService {
  private readonly MAX_ATTEMPTS = 5;
  private readonly LOCKOUT_MINUTES = 15;

  constructor(@InjectRedis() private readonly redis: Redis) {}

  async recordFailedAttempt(email: string): Promise<{ locked: boolean; remainingAttempts: number }> {
    const key = `lockout:${email}`;
    const attempts = await this.redis.incr(key);
    if (attempts === 1) await this.redis.expire(key, this.LOCKOUT_MINUTES * 60);
    
    return {
      locked: attempts >= this.MAX_ATTEMPTS,
      remainingAttempts: Math.max(0, this.MAX_ATTEMPTS - attempts),
    };
  }

  async isLocked(email: string): Promise<boolean> {
    const attempts = await this.redis.get(`lockout:${email}`);
    return (parseInt(attempts || '0')) >= this.MAX_ATTEMPTS;
  }

  async resetAttempts(email: string): Promise<void> {
    await this.redis.del(`lockout:${email}`);
  }
}
```

---

### T2.9: PII Encryption Middleware

```typescript
// apps/api/src/modules/security/prisma-encryption.middleware.ts

import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const PII_FIELDS = ['phone', 'email']; // Fields to encrypt at rest

export function createEncryptionMiddleware(encryptionKey: string) {
  const key = scryptSync(encryptionKey, 'salt', 32);

  return {
    async $allOperations(params: any, next: any) {
      // Encrypt PII on write
      if (['create', 'update', 'upsert', 'createMany'].includes(params.action)) {
        if (params.model === 'Contact') {
          encryptPIIFields(params.args.data, key);
        }
      }

      const result = await next(params);

      // Decrypt PII on read
      if (result && params.model === 'Contact') {
        if (Array.isArray(result)) {
          result.forEach(r => decryptPIIFields(r, key));
        } else {
          decryptPIIFields(result, key);
        }
      }

      return result;
    },
  };
}

function encryptPIIFields(data: any, key: Buffer) {
  if (!data) return;
  for (const field of PII_FIELDS) {
    if (data[field] && !data[field].startsWith('ENC:')) {
      const iv = randomBytes(16);
      const cipher = createCipheriv(ALGORITHM, key, iv);
      const encrypted = Buffer.concat([cipher.update(data[field], 'utf8'), cipher.final()]);
      const tag = cipher.getAuthTag();
      data[field] = `ENC:${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
    }
  }
}

function decryptPIIFields(data: any, key: Buffer) {
  if (!data) return;
  for (const field of PII_FIELDS) {
    if (data[field]?.startsWith('ENC:')) {
      const parts = data[field].split(':');
      const iv = Buffer.from(parts[1], 'hex');
      const tag = Buffer.from(parts[2], 'hex');
      const encrypted = Buffer.from(parts[3], 'hex');
      const decipher = createDecipheriv(ALGORITHM, key, iv);
      decipher.setAuthTag(tag);
      data[field] = decipher.update(encrypted) + decipher.final('utf8');
    }
  }
}
```

---

### T3.1: Row-Level Security

```sql
-- Enable RLS on all tenant-scoped tables

ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

-- Create policy: user can only see rows matching their org
-- App sets current_setting('app.current_org_id') before each query

CREATE POLICY tenant_isolation_contacts ON contacts
  USING (org_id::text = current_setting('app.current_org_id', true))
  WITH CHECK (org_id::text = current_setting('app.current_org_id', true));

CREATE POLICY tenant_isolation_deals ON deals
  USING (org_id::text = current_setting('app.current_org_id', true))
  WITH CHECK (org_id::text = current_setting('app.current_org_id', true));

-- Repeat for all org-scoped tables...

-- Prisma middleware to set org context before each query
-- (This is defense-in-depth; application-level filtering is the primary guard)
```

---

### T4.1–T4.5: Observability Stack

```typescript
// apps/api/src/modules/monitoring/health.controller.ts

@Controller()
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    @InjectRedis() private readonly redis: Redis,
    @InjectQueue('default') private readonly queue: Queue,
  ) {}

  @Get('/healthz')
  async healthz() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  @Get('/readyz')
  async readyz() {
    const checks: Record<string, any> = {};

    // Database
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      checks.database = { status: 'ok' };
    } catch (e: any) {
      checks.database = { status: 'error', message: e.message };
    }

    // Redis
    try {
      await this.redis.ping();
      checks.redis = { status: 'ok' };
    } catch (e: any) {
      checks.redis = { status: 'error', message: e.message };
    }

    // BullMQ
    try {
      const waiting = await this.queue.getWaitingCount();
      checks.queue = { status: 'ok', waiting };
    } catch (e: any) {
      checks.queue = { status: 'error', message: e.message };
    }

    const allOk = Object.values(checks).every((c: any) => c.status === 'ok');
    return { status: allOk ? 'ready' : 'degraded', checks, timestamp: new Date().toISOString() };
  }
}

// --- Structured Logger ---
// apps/api/src/modules/monitoring/logger.ts

import { Logger } from 'nestjs-pino';
import { v4 as uuid } from 'uuid';

export const pinoConfig = {
  pinoHttp: {
    genReqId: () => uuid(),
    level: process.env.LOG_LEVEL || 'info',
    transport: process.env.NODE_ENV === 'development'
      ? { target: 'pino-pretty', options: { colorize: true } }
      : undefined,
    serializers: {
      req: (req: any) => ({
        method: req.method,
        url: req.url,
        orgId: req.orgId,
        userId: req.userId,
      }),
      res: (res: any) => ({ statusCode: res.statusCode }),
    },
    customProps: (req: any) => ({
      orgId: req.orgId,
      userId: req.userId,
      requestId: req.id,
    }),
  },
};

// --- Prometheus Metrics ---
// apps/api/src/modules/monitoring/metrics.service.ts

import { Counter, Histogram, Gauge, register } from 'prom-client';

@Injectable()
export class MetricsService {
  // HTTP metrics
  readonly httpRequestDuration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'HTTP request duration in seconds',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5],
  });

  // Business metrics
  readonly messagesProcessed = new Counter({
    name: 'messages_processed_total',
    help: 'Total messages processed',
    labelNames: ['channel', 'direction'],
  });

  readonly activeConversations = new Gauge({
    name: 'active_conversations',
    help: 'Number of active conversations',
    labelNames: ['channel'],
  });

  readonly dealsWon = new Counter({
    name: 'deals_won_total',
    help: 'Total deals won',
  });

  readonly apiRequests = new Counter({
    name: 'api_requests_total',
    help: 'Total API requests (public API)',
    labelNames: ['method', 'endpoint', 'status'],
  });

  readonly webhooksDispatched = new Counter({
    name: 'webhooks_dispatched_total',
    help: 'Total webhook deliveries',
    labelNames: ['status'],
  });

  readonly aiTokensUsed = new Counter({
    name: 'ai_tokens_used_total',
    help: 'Total AI tokens consumed',
    labelNames: ['feature', 'model'],
  });

  readonly queueDepth = new Gauge({
    name: 'queue_depth',
    help: 'BullMQ queue depth',
    labelNames: ['queue'],
  });

  @Get('/metrics')
  async getMetrics() {
    return register.metrics();
  }
}
```

---

### T5.1–T5.4: GDPR Compliance

```typescript
// apps/api/src/modules/compliance/gdpr.service.ts

@Injectable()
export class GDPRService {
  constructor(private readonly prisma: PrismaService) {}

  // Right to data portability: export all data for a contact
  async exportContactData(orgId: string, contactId: string): Promise<any> {
    const contact = await this.prisma.contact.findFirst({
      where: { id: contactId, orgId },
      include: {
        tags: { include: { tag: true } },
        company: true,
        deals: { include: { stage: true, pipeline: true } },
        activities: true,
        identities: true,
        customFieldValues: true,
      },
    });
    if (!contact) throw new NotFoundException('Contact not found');

    // Get all messages from conversations
    const conversations = await this.prisma.conversation.findMany({
      where: { contactId, orgId },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });

    // Audit log this export
    await this.logSensitiveAccess(orgId, 'GDPR_EXPORT', contactId);

    return {
      exportedAt: new Date().toISOString(),
      contact: this.sanitizeForExport(contact),
      conversations: conversations.map(c => ({
        channel: c.channel,
        status: c.status,
        messages: c.messages.map(m => ({
          direction: m.direction,
          body: m.textBody,
          sentAt: m.createdAt,
        })),
      })),
    };
  }

  // Right to be forgotten: delete all contact data
  async deleteContactData(orgId: string, contactId: string, requestedBy: string): Promise<void> {
    const contact = await this.prisma.contact.findFirst({ where: { id: contactId, orgId } });
    if (!contact) throw new NotFoundException('Contact not found');

    // Cascade delete: conversations, messages, activities, deals, identities, scoring
    await this.prisma.$transaction([
      this.prisma.message.deleteMany({ where: { conversation: { contactId, orgId } } }),
      this.prisma.conversation.deleteMany({ where: { contactId, orgId } }),
      this.prisma.activity.deleteMany({ where: { contactId, orgId } }),
      this.prisma.deal.deleteMany({ where: { contactId, orgId } }),
      this.prisma.contactIdentity.deleteMany({ where: { contactId, orgId } }),
      this.prisma.contact.delete({ where: { id: contactId } }),
    ]);

    await this.logSensitiveAccess(orgId, 'GDPR_DELETION', contactId, requestedBy);
  }

  // Consent management
  async updateConsent(orgId: string, contactId: string, consent: ConsentUpdate) {
    return this.prisma.contact.update({
      where: { id: contactId },
      data: {
        marketingConsent: consent.marketing,
        marketingConsentAt: consent.marketing ? new Date() : undefined,
        whatsappOptIn: consent.whatsapp,
        whatsappOptInAt: consent.whatsapp ? new Date() : undefined,
        dataProcessingConsent: consent.dataProcessing,
        dataProcessingConsentAt: consent.dataProcessing ? new Date() : undefined,
      },
    });
  }

  private async logSensitiveAccess(orgId: string, action: string, entityId: string, userId?: string) {
    await this.prisma.auditLog.create({
      data: { orgId, action, entityType: 'CONTACT', entityId, userId, metadata: { timestamp: new Date() } },
    });
  }

  private sanitizeForExport(data: any) {
    const sanitized = { ...data };
    delete sanitized.orgId;
    delete sanitized.deletedAt;
    return sanitized;
  }
}

interface ConsentUpdate {
  marketing?: boolean;
  whatsapp?: boolean;
  dataProcessing?: boolean;
}
```

---

### T6.1: k6 Load Tests

```javascript
// tests/load/api-load-test.js

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const errorRate = new Rate('errors');
const contactsLatency = new Trend('contacts_latency');

export const options = {
  stages: [
    { duration: '30s', target: 20 },   // Ramp up
    { duration: '2m', target: 100 },   // Sustain 100 users
    { duration: '30s', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],   // 95% under 500ms
    errors: ['rate<0.01'],             // Error rate under 1%
  },
};

const API_KEY = __ENV.API_KEY;
const BASE_URL = __ENV.BASE_URL || 'http://localhost:4000';

const headers = { 'X-Api-Key': API_KEY, 'Content-Type': 'application/json' };

export default function () {
  // List contacts
  const listRes = http.get(`${BASE_URL}/api/v1/contacts?page=1&limit=25`, { headers });
  check(listRes, { 'list status 200': (r) => r.status === 200 });
  contactsLatency.add(listRes.timings.duration);
  errorRate.add(listRes.status !== 200);

  sleep(1);

  // Create contact
  const createRes = http.post(`${BASE_URL}/api/v1/contacts`, JSON.stringify({
    firstName: `Load${__VU}`,
    lastName: `Test${__ITER}`,
    email: `loadtest-${__VU}-${__ITER}@test.com`,
    phone: `+91900000${String(__VU).padStart(4, '0')}`,
  }), { headers });
  check(createRes, { 'create status 201': (r) => r.status === 201 });

  sleep(0.5);

  // Get single contact
  if (createRes.status === 201) {
    const id = JSON.parse(createRes.body).id;
    const getRes = http.get(`${BASE_URL}/api/v1/contacts/${id}`, { headers });
    check(getRes, { 'get status 200': (r) => r.status === 200 });
  }

  sleep(1);
}
```

---

### T6.4–T6.5: Docker Production Stack

```yaml
# docker-compose.prod.yml

version: '3.8'

services:
  api:
    build:
      context: .
      dockerfile: apps/api/Dockerfile
      target: production
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://apnastack:${DB_PASSWORD}@postgres:5432/apnastack
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=${JWT_SECRET}
      - ENCRYPTION_KEY=${ENCRYPTION_KEY}
    ports:
      - "4000:4000"
    depends_on:
      postgres: { condition: service_healthy }
      redis: { condition: service_healthy }
    deploy:
      replicas: 2
      resources:
        limits: { cpus: '1.0', memory: 1G }
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://localhost:4000/healthz"]
      interval: 30s
      timeout: 10s
      retries: 3

  web:
    build:
      context: .
      dockerfile: apps/web/Dockerfile
      target: production
    environment:
      - NEXT_PUBLIC_API_URL=https://api.apnastack.com
    ports:
      - "3000:3000"
    deploy:
      replicas: 2
      resources:
        limits: { cpus: '0.5', memory: 512M }

  worker:
    build:
      context: .
      dockerfile: apps/api/Dockerfile
      target: production
    command: ["node", "dist/worker.js"]
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://apnastack:${DB_PASSWORD}@postgres:5432/apnastack
      - REDIS_URL=redis://redis:6379
    depends_on:
      postgres: { condition: service_healthy }
      redis: { condition: service_healthy }
    deploy:
      replicas: 2
      resources:
        limits: { cpus: '0.5', memory: 512M }

  postgres:
    image: pgvector/pgvector:0.7.4-pg16
    environment:
      POSTGRES_DB: apnastack
      POSTGRES_USER: apnastack
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U apnastack"]
      interval: 10s
      timeout: 5s
      retries: 5
    deploy:
      resources:
        limits: { cpus: '1.0', memory: 2G }

  redis:
    image: redis:7-alpine
    command: redis-server --maxmemory 256mb --maxmemory-policy allkeys-lru
    volumes:
      - redisdata:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
    deploy:
      resources:
        limits: { cpus: '0.25', memory: 256M }

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/ssl:/etc/nginx/ssl:ro
    depends_on:
      - api
      - web

volumes:
  pgdata:
  redisdata:
```

```dockerfile
# apps/api/Dockerfile

# --- Builder ---
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY prisma/ prisma/
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build:api

# --- Production ---
FROM node:20-alpine AS production
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package.json ./

RUN npx prisma generate

USER appuser
EXPOSE 4000

CMD ["node", "dist/main.js"]
```

---

### T6.6: CI/CD Pipeline

```yaml
# .github/workflows/ci-cd.yml

name: CI/CD Pipeline

on:
  push: { branches: [main, develop] }
  pull_request: { branches: [main] }

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: pgvector/pgvector:0.7.4-pg16
        env: { POSTGRES_DB: test, POSTGRES_USER: test, POSTGRES_PASSWORD: test }
        ports: ['5432:5432']
        options: --health-cmd pg_isready --health-interval 10s --health-timeout 5s --health-retries 5
      redis:
        image: redis:7-alpine
        ports: ['6379:6379']
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: 'npm' }
      - run: npm ci
      - run: npx prisma generate
      - run: npx prisma migrate deploy
        env: { DATABASE_URL: 'postgresql://test:test@localhost:5432/test' }
      - run: npm run lint
      - run: npm run test
      - run: npm run test:e2e
      - run: npm audit --audit-level=high

  build-and-push:
    needs: lint-and-test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions: { packages: write }
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with: { registry: ghcr.io, username: ${{ github.actor }}, password: ${{ secrets.GITHUB_TOKEN }} }
      - uses: docker/build-push-action@v5
        with:
          push: true
          tags: |
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}/api:latest
            ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}/api:${{ github.sha }}
          file: apps/api/Dockerfile

  deploy:
    needs: build-and-push
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - run: echo "Deploy to production (configure per cloud provider)"
```

---

## 📦 Extraction Sources

| Task | Source Repo | What to Extract | License | Action |
|:--|:--|:--|:--|:--|
| Rate limiting | Chatwoot | Rack::Attack config, IP-based limits | ✅ MIT | Port rate limit patterns |
| Installation | Chatwoot | Docker setup, env configuration | ✅ MIT | Port Docker patterns |
| Security audit | EspoCRM | Authentication hardening, access control | ⚠️ AGPL | **Study: security patterns** |
| Load testing | k6 (AGPL core) | Test script patterns | ⚠️ AGPL | **k6 is a tool, not embedded** |

---

## ✅ Sprint 17 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | P95 API latency < 500ms | k6 load test with 100 concurrent users |
| AC2 | Dashboard loads < 2s | Cache hits for KPIs, no N+1 queries |
| AC3 | Security headers present | curl -I → CSP, HSTS, X-Frame-Options |
| AC4 | Account lockout works | 5 wrong passwords → locked 15 min |
| AC5 | PII encrypted at rest | DB query shows encrypted phone/email |
| AC6 | RLS enforced | Direct SQL query without org context → 0 rows |
| AC7 | Tenant isolation test | 100% pass — Org A cannot see Org B data |
| AC8 | Health endpoints work | /healthz, /readyz return correct status |
| AC9 | Metrics exported | /metrics → Prometheus format with business metrics |
| AC10 | GDPR export works | Export contact → complete JSON with all data |
| AC11 | GDPR delete works | Delete contact → all associated data removed |
| AC12 | Docker stack boots | docker compose up → all services healthy |
| AC13 | CI pipeline passes | Push to main → lint → test → build → image pushed |
| AC14 | Load test passes | 100 users × 2min → <1% error rate |

---

## 🏁 PROJECT COMPLETION SUMMARY

### All 17 Sprints — 4 Phases — Complete!

| Phase | Sprints | Duration | Key Deliverables |
|:--|:--|:--|:--|
| **0: Foundation** | 01–02 | 28 days | NestJS + React 19 + Vite + Prisma + Auth + RBAC + Org Management |
| **1: CRM MVP** | 03–08 | 84 days | Contacts + Companies + Deals + Activities + Email + Workflows + Dashboard |
| **2: Social Marketing** | 09–12 | 56 days | WhatsApp + Instagram + Facebook + Campaigns + Analytics |
| **3: CRM-Social Bridge** | 13–14 | 28 days | 360° Profiles + Cross-Channel Automation + AI + Lead Scoring |
| **4: Scale & Polish** | 15–17 | 42 days | Public API + PWA + Security + Monitoring + Production Deploy |
| **TOTAL** | **17** | **238 days** | **Full CRM + Social Marketing + AI Platform** |

### Final Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                        NGINX / CDN                               │
├──────────────────────────────────────────────────────────────────┤
│         React 19 PWA (Mobile + Desktop)                           │
├──────────────────────────────────────────────────────────────────┤
│         NestJS API (REST + WebSocket + OAuth2)                   │
├──────────┬───────────┬────────────┬──────────┬──────────────────┤
│  CRM     │  Social   │  AI/ML     │  API     │  Workers         │
│  Module  │  Module   │  Module    │  Gateway │  (BullMQ)        │
├──────────┴───────────┴────────────┴──────────┴──────────────────┤
│         PostgreSQL (pgvector)  │  Redis  │  S3 Storage          │
├────────────────────────────────┴─────────┴──────────────────────┤
│         OpenTelemetry  │  Prometheus  │  Sentry  │  Grafana     │
└──────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~100 (Chatwoot Docker/monitoring patterns) | |
| Lines Written New | ~3000 | |
| MIT Lines | ~100 | |
| AGPL Lines | 0 | |
| Database Indexes Added | ~20 composite indexes | |
| Security Measures | 10 (headers, lockout, PII encryption, RLS, etc.) | |
| Load Test Scenarios | 3 (API, webhooks, WebSocket) | |
| Docker Services | 5 (API, Web, Worker, PostgreSQL, Redis) | |

---

> **🎉 ApnaStack Implementation Plan Complete!**  
> 17 sprints × 14 days = 238 days to production-ready CRM + Social Marketing + AI Platform
