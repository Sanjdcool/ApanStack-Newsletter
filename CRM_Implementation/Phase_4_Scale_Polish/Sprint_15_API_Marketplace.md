# Sprint 15: Public API & Integrations Marketplace

> **Phase**: 4 — Scale & Polish (FIRST SPRINT) | **Duration**: 2 weeks (Days 197–210)  
> **Goal**: Public REST API with API key management, rate limiting, versioned OpenAPI documentation, outbound webhooks, OAuth2 app framework, developer portal, and integrations marketplace  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: All Phase 1–3 modules operational  
> **Key Extraction Sources**: Chatwoot (MIT — API tokens, webhooks, platform apps), Krayin CRM (MIT — REST API patterns), Postiz (AGPL — integration providers — study only)

---

## 📋 Sprint Checklist

### Day 1–3: Public API + API Key Management
- [ ] **T1.1** Create ApiKey model (per-org API keys with scopes, expiry, rate limits)
- [ ] **T1.2** Build API key authentication guard (X-Api-Key header validation)
- [ ] **T1.3** Create API versioning strategy (URL-based: /api/v1/..., v2 future)
- [ ] **T1.4** Build public API controllers (contacts, companies, deals, activities, conversations, messages, campaigns — CRUD endpoints)
- [ ] **T1.5** Implement API rate limiter (per-key: configurable requests/minute via @nestjs/throttler)
- [ ] **T1.6** Add API request logging (every call → ApiRequestLog for usage analytics)
- [ ] **T1.7** Create bulk API endpoints (batch create/update contacts, bulk deal import)
- [ ] **T1.8** Build pagination, filtering, sorting, field selection (sparse fieldsets: ?fields=id,name,email)

### Day 4–6: OpenAPI Documentation + Developer Portal
- [ ] **T2.1** Generate OpenAPI 3.0 spec from NestJS decorators (@nestjs/swagger)
- [ ] **T2.2** Add request/response schemas for all endpoints (DTO decorators → auto-generated)
- [ ] **T2.3** Create API playground (Swagger UI + try-it-out with API key input)
- [ ] **T2.4** Build developer portal page (docs, getting started, code examples, changelog)
- [ ] **T2.5** Generate SDK stubs (TypeScript, Python, PHP — auto-generated from OpenAPI spec)
- [ ] **T2.6** Create API key management UI (create, revoke, edit scopes, view usage)
- [ ] **T2.7** Add API usage dashboard (requests/day chart, top endpoints, error rates)

### Day 7–8: Outbound Webhooks
- [ ] **T3.1** Create Webhook model (per-org webhook endpoints with event subscriptions)
- [ ] **T3.2** Build webhook dispatch engine (event occurs → match subscriptions → POST to URL)
- [ ] **T3.3** Implement webhook signing (HMAC-SHA256 signature in X-ApnaStack-Signature header)
- [ ] **T3.4** Add retry logic (exponential backoff: 1m, 5m, 30m, 2h, 24h — max 5 retries)
- [ ] **T3.5** Create webhook event types (30+ events across all modules: contact.*, deal.*, conversation.*, campaign.*, etc.)
- [ ] **T3.6** Build webhook log viewer (recent deliveries, status, response code, retry history)
- [ ] **T3.7** Add webhook test endpoint ("send test payload" button)

### Day 9–11: OAuth2 Apps + Marketplace
- [ ] **T4.1** Create OAuthApp model (third-party apps with client_id, client_secret, redirect_uris, scopes)
- [ ] **T4.2** Implement OAuth2 authorization code flow (authorize → consent → callback → token)
- [ ] **T4.3** Build token management (access token + refresh token, expiry, revocation)
- [ ] **T4.4** Create IntegrationApp model (marketplace listings: name, description, icon, category, install flow)
- [ ] **T4.5** Build 6 native integrations: Shopify (orders → contacts), Razorpay (payments → deals), Google Sheets (export contacts), Slack (CRM notifications), Calendly (meetings → activities), Zapier (universal connector)
- [ ] **T4.6** Create marketplace browse UI (grid of integration cards, install/uninstall, configure)
- [ ] **T4.7** Build app installation flow (OAuth connect → scope consent → configure mapping → activate)
- [ ] **T4.8** Create installed integrations management page (active integrations, sync status, logs)

### Day 12–14: Testing + Phase 4a Polish
- [ ] **T5.1** Write API key auth test (valid key → success, expired → 401, wrong scope → 403)
- [ ] **T5.2** Write rate limiter test (exceed limit → 429, reset after window)
- [ ] **T5.3** Write webhook dispatch test (event → webhook fired → signed correctly)
- [ ] **T5.4** Write webhook retry test (endpoint fails → retried with backoff)
- [ ] **T5.5** Write OAuth2 flow test (authorize → consent → token → API call with token)
- [ ] **T5.6** Write bulk API test (batch create 100 contacts → all created correctly)
- [ ] **T5.7** Tenant isolation: API keys, webhooks, apps scoped by org

---

## 🔧 Detailed Implementation Guide

### T1.1 + T3.1 + T4.1 + T4.4: Prisma Schema

```prisma
model ApiKey {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid

  name        String   @db.VarChar(100)          // "Production Key", "Zapier Integration"
  keyHash     String   @unique @map("key_hash")  // SHA-256 of the actual key (never store plaintext)
  keyPrefix   String   @map("key_prefix") @db.VarChar(8)  // First 8 chars for identification

  // Scopes
  scopes      String[] @default(["read"])        // ['read', 'write', 'contacts', 'deals', 'conversations', 'campaigns', 'admin']
  
  // Limits
  rateLimit   Int      @default(60) @map("rate_limit")   // Requests per minute
  
  // Status
  isActive    Boolean  @default(true) @map("is_active")
  expiresAt   DateTime? @map("expires_at")
  lastUsedAt  DateTime? @map("last_used_at")

  // Stats
  totalRequests Int    @default(0) @map("total_requests")

  createdById String   @map("created_by_id") @db.Uuid
  createdAt   DateTime @default(now()) @map("created_at")

  organization Organization @relation(fields: [orgId], references: [id])
  createdBy    User         @relation(fields: [createdById], references: [id])
  logs         ApiRequestLog[]

  @@index([orgId])
  @@map("api_keys")
}

model ApiRequestLog {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  apiKeyId    String   @map("api_key_id") @db.Uuid
  orgId       String   @map("org_id") @db.Uuid

  method      String   @db.VarChar(10)           // GET, POST, PUT, DELETE
  path        String   @db.VarChar(500)
  statusCode  Int      @map("status_code")
  latencyMs   Int      @map("latency_ms")
  requestBody Json?    @map("request_body") @db.JsonB  // Truncated, no PII
  ipAddress   String?  @map("ip_address") @db.VarChar(45)
  userAgent   String?  @map("user_agent") @db.VarChar(300)

  createdAt   DateTime @default(now()) @map("created_at")

  apiKey       ApiKey       @relation(fields: [apiKeyId], references: [id])
  organization Organization @relation(fields: [orgId], references: [id])

  @@index([apiKeyId, createdAt])
  @@index([orgId, createdAt])
  @@map("api_request_logs")
}

model Webhook {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid

  name        String   @db.VarChar(100)
  url         String   @db.VarChar(500)          // Target URL
  secret      String   @db.VarChar(64)           // HMAC signing secret

  // Event subscriptions
  events      String[]                            // ['contact.created', 'deal.won', 'conversation.resolved']
  
  isActive    Boolean  @default(true) @map("is_active")
  
  // Health tracking
  consecutiveFailures Int @default(0) @map("consecutive_failures")
  lastDeliveredAt DateTime? @map("last_delivered_at")
  lastFailedAt    DateTime? @map("last_failed_at")
  autoDisabledAt  DateTime? @map("auto_disabled_at")  // Auto-disabled after 100 consecutive failures

  createdById String   @map("created_by_id") @db.Uuid
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  organization Organization @relation(fields: [orgId], references: [id])
  createdBy    User         @relation(fields: [createdById], references: [id])
  deliveries   WebhookDelivery[]

  @@index([orgId])
  @@map("webhooks")
}

model WebhookDelivery {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  webhookId   String   @map("webhook_id") @db.Uuid

  event       String   @db.VarChar(50)           // 'contact.created'
  payload     Json     @db.JsonB                 // Event payload sent
  
  // Delivery result
  status      DeliveryStatus @default(PENDING)
  httpStatus  Int?     @map("http_status")
  responseBody String? @map("response_body") @db.Text
  errorMessage String? @map("error_message") @db.Text
  latencyMs   Int?     @map("latency_ms")

  // Retries
  attempt     Int      @default(1)
  nextRetryAt DateTime? @map("next_retry_at")

  createdAt   DateTime @default(now()) @map("created_at")

  webhook Webhook @relation(fields: [webhookId], references: [id], onDelete: Cascade)

  @@index([webhookId, createdAt])
  @@map("webhook_deliveries")
}

model OAuthApp {
  id            String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  
  name          String   @db.VarChar(100)
  description   String?  @db.Text
  clientId      String   @unique @map("client_id") @db.VarChar(40)
  clientSecret  String   @map("client_secret")       // Encrypted
  redirectUris  String[] @map("redirect_uris")
  scopes        String[]
  
  iconUrl       String?  @map("icon_url") @db.VarChar(500)
  websiteUrl    String?  @map("website_url") @db.VarChar(500)
  
  isSystem      Boolean  @default(false) @map("is_system")   // System-level apps (Zapier, etc.)
  isActive      Boolean  @default(true) @map("is_active")

  createdAt     DateTime @default(now()) @map("created_at")
  
  tokens        OAuthToken[]
  installations IntegrationInstall[]

  @@map("oauth_apps")
}

model OAuthToken {
  id            String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  oauthAppId    String   @map("oauth_app_id") @db.Uuid
  orgId         String   @map("org_id") @db.Uuid
  userId        String   @map("user_id") @db.Uuid

  accessToken   String   @map("access_token")       // Encrypted
  refreshToken  String?  @map("refresh_token")       // Encrypted
  scopes        String[]
  
  expiresAt     DateTime @map("expires_at")
  revokedAt     DateTime? @map("revoked_at")

  createdAt     DateTime @default(now()) @map("created_at")

  app           OAuthApp     @relation(fields: [oauthAppId], references: [id])
  organization  Organization @relation(fields: [orgId], references: [id])

  @@index([orgId])
  @@map("oauth_tokens")
}

model IntegrationApp {
  id            String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  
  name          String   @db.VarChar(100)
  slug          String   @unique @db.VarChar(50)
  description   String   @db.Text
  longDescription String? @map("long_description") @db.Text
  
  category      String   @db.VarChar(30)             // 'ecommerce', 'payments', 'productivity', 'communication', 'analytics'
  iconUrl       String   @map("icon_url") @db.VarChar(500)
  
  // Connection type
  connectionType ConnectionType @map("connection_type")  // OAUTH, API_KEY, WEBHOOK, NATIVE
  
  // Config schema (what user needs to fill in to install)
  configSchema  Json     @map("config_schema") @db.JsonB
  
  // Data mapping (how external data maps to CRM entities)
  dataMapping   Json?    @map("data_mapping") @db.JsonB
  
  isActive      Boolean  @default(true) @map("is_active")
  installCount  Int      @default(0) @map("install_count")
  
  createdAt     DateTime @default(now()) @map("created_at")
  
  installations IntegrationInstall[]

  @@map("integration_apps")
}

model IntegrationInstall {
  id              String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId           String   @map("org_id") @db.Uuid
  integrationAppId String  @map("integration_app_id") @db.Uuid
  oauthAppId      String?  @map("oauth_app_id") @db.Uuid

  // Configuration (filled by user during install)
  config          Json     @db.JsonB
  
  // Status
  status          IntegrationStatus @default(CONNECTED)
  lastSyncAt      DateTime? @map("last_sync_at")
  lastError       String?   @map("last_error") @db.Text
  
  installedById   String   @map("installed_by_id") @db.Uuid
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")

  organization    Organization    @relation(fields: [orgId], references: [id])
  integrationApp  IntegrationApp  @relation(fields: [integrationAppId], references: [id])
  oauthApp        OAuthApp?       @relation(fields: [oauthAppId], references: [id])

  @@unique([orgId, integrationAppId])
  @@map("integration_installs")
}

enum DeliveryStatus {
  PENDING
  SUCCESS
  FAILED
  RETRYING

  @@map("delivery_status")
}

enum ConnectionType {
  OAUTH
  API_KEY
  WEBHOOK
  NATIVE

  @@map("connection_type")
}

enum IntegrationStatus {
  CONNECTED
  DISCONNECTED
  ERROR
  SYNCING

  @@map("integration_status")
}
```

---

### T1.2 + T1.5: API Key Guard + Rate Limiter

```typescript
// apps/api/src/modules/api/guards/api-key.guard.ts

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const apiKey = request.headers['x-api-key'];
    if (!apiKey) throw new UnauthorizedException('API key required');

    // Hash the key to look up
    const keyHash = createHash('sha256').update(apiKey).digest('hex');
    const key = await this.prisma.apiKey.findUnique({ where: { keyHash } });

    if (!key) throw new UnauthorizedException('Invalid API key');
    if (!key.isActive) throw new UnauthorizedException('API key is deactivated');
    if (key.expiresAt && key.expiresAt < new Date()) throw new UnauthorizedException('API key expired');

    // Check scopes
    const requiredScopes = this.reflector.get<string[]>('api_scopes', context.getHandler()) || ['read'];
    const hasScope = requiredScopes.every(s => key.scopes.includes(s) || key.scopes.includes('admin'));
    if (!hasScope) throw new ForbiddenException(`Missing scope: ${requiredScopes.join(', ')}`);

    // Rate limit check
    await this.checkRateLimit(key);

    // Attach org context
    request.orgId = key.orgId;
    request.apiKeyId = key.id;

    // Update last used (fire-and-forget)
    this.prisma.apiKey.update({ where: { id: key.id }, data: { lastUsedAt: new Date(), totalRequests: { increment: 1 } } }).catch(() => {});

    return true;
  }

  private async checkRateLimit(key: any) {
    const windowStart = new Date(Date.now() - 60000);
    const recentRequests = await this.prisma.apiRequestLog.count({
      where: { apiKeyId: key.id, createdAt: { gte: windowStart } },
    });
    if (recentRequests >= key.rateLimit) {
      throw new HttpException({ statusCode: 429, message: 'Rate limit exceeded', retryAfter: 60 }, 429);
    }
  }
}

// Scope decorator
export const ApiScopes = (...scopes: string[]) => SetMetadata('api_scopes', scopes);
```

---

### T1.4: Public API Controller Example

```typescript
// apps/api/src/modules/api/v1/contacts-api.controller.ts

@ApiTags('Contacts')
@Controller('api/v1/contacts')
@UseGuards(ApiKeyGuard)
export class ContactsApiController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: ApiLoggerService,
  ) {}

  @Get()
  @ApiScopes('read', 'contacts')
  @ApiOperation({ summary: 'List contacts', description: 'Retrieve a paginated list of contacts' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Max 100' })
  @ApiQuery({ name: 'fields', required: false, type: String, description: 'Comma-separated field names' })
  @ApiQuery({ name: 'sort', required: false, type: String, description: 'Field to sort by, prefix with - for desc' })
  @ApiQuery({ name: 'filter[email]', required: false })
  @ApiQuery({ name: 'filter[phone]', required: false })
  @ApiQuery({ name: 'filter[tags]', required: false })
  async list(@Req() req: any, @Query() query: ListContactsDto) {
    const page = Math.max(1, query.page || 1);
    const limit = Math.min(100, Math.max(1, query.limit || 25));
    const skip = (page - 1) * limit;

    // Build where from filters
    const where: any = { orgId: req.orgId, deletedAt: null };
    if (query['filter[email]']) where.email = { contains: query['filter[email]'], mode: 'insensitive' };
    if (query['filter[phone]']) where.phone = { contains: query['filter[phone]'] };
    if (query['filter[tags]']) where.tags = { some: { tag: { name: query['filter[tags]'] } } };

    // Build select from fields
    const select = query.fields ? this.parseFields(query.fields) : undefined;

    // Build orderBy from sort
    const orderBy = this.parseSort(query.sort || '-createdAt');

    const [data, total] = await Promise.all([
      this.prisma.contact.findMany({ where, skip, take: limit, orderBy, select, include: select ? undefined : { tags: { include: { tag: true } }, company: { select: { id: true, name: true } } } }),
      this.prisma.contact.count({ where }),
    ]);

    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit), hasNext: page * limit < total },
    };
  }

  @Post()
  @ApiScopes('write', 'contacts')
  @ApiOperation({ summary: 'Create contact' })
  async create(@Req() req: any, @Body() dto: CreateContactApiDto) {
    return this.prisma.contact.create({
      data: { ...dto, orgId: req.orgId },
    });
  }

  @Get(':id')
  @ApiScopes('read', 'contacts')
  @ApiOperation({ summary: 'Get contact by ID' })
  async findOne(@Req() req: any, @Param('id') id: string) {
    const contact = await this.prisma.contact.findFirst({
      where: { id, orgId: req.orgId, deletedAt: null },
      include: { tags: { include: { tag: true } }, company: true, deals: { take: 5, include: { stage: true } }, identities: true },
    });
    if (!contact) throw new NotFoundException('Contact not found');
    return { data: contact };
  }

  @Put(':id')
  @ApiScopes('write', 'contacts')
  @ApiOperation({ summary: 'Update contact' })
  async update(@Req() req: any, @Param('id') id: string, @Body() dto: UpdateContactApiDto) {
    const contact = await this.prisma.contact.findFirst({ where: { id, orgId: req.orgId, deletedAt: null } });
    if (!contact) throw new NotFoundException('Contact not found');
    return { data: await this.prisma.contact.update({ where: { id }, data: dto }) };
  }

  @Delete(':id')
  @ApiScopes('write', 'contacts')
  @ApiOperation({ summary: 'Delete contact (soft delete)' })
  async remove(@Req() req: any, @Param('id') id: string) {
    await this.prisma.contact.updateMany({ where: { id, orgId: req.orgId }, data: { deletedAt: new Date() } });
    return { message: 'Contact deleted' };
  }

  // Bulk operations
  @Post('bulk')
  @ApiScopes('write', 'contacts')
  @ApiOperation({ summary: 'Bulk create/update contacts (max 100)' })
  async bulkUpsert(@Req() req: any, @Body() dto: BulkContactsDto) {
    if (dto.contacts.length > 100) throw new BadRequestException('Max 100 contacts per batch');

    const results = [];
    for (const contact of dto.contacts) {
      try {
        if (contact.email) {
          const existing = await this.prisma.contact.findFirst({ where: { orgId: req.orgId, email: contact.email, deletedAt: null } });
          if (existing) {
            results.push({ status: 'updated', data: await this.prisma.contact.update({ where: { id: existing.id }, data: contact }) });
            continue;
          }
        }
        results.push({ status: 'created', data: await this.prisma.contact.create({ data: { ...contact, orgId: req.orgId } }) });
      } catch (err: any) {
        results.push({ status: 'error', error: err.message, input: contact });
      }
    }
    return { data: results, meta: { total: results.length, created: results.filter(r => r.status === 'created').length, updated: results.filter(r => r.status === 'updated').length, errors: results.filter(r => r.status === 'error').length } };
  }

  private parseFields(fields: string) {
    const allowed = ['id', 'firstName', 'lastName', 'email', 'phone', 'contactType', 'source', 'leadScore', 'createdAt', 'updatedAt'];
    const requested = fields.split(',').filter(f => allowed.includes(f.trim()));
    const select: any = {};
    requested.forEach(f => select[f.trim()] = true);
    return Object.keys(select).length ? select : undefined;
  }

  private parseSort(sort: string) {
    const desc = sort.startsWith('-');
    const field = desc ? sort.substring(1) : sort;
    const allowed = ['createdAt', 'updatedAt', 'firstName', 'lastName', 'email', 'leadScore'];
    if (!allowed.includes(field)) return { createdAt: 'desc' as const };
    return { [field]: desc ? 'desc' as const : 'asc' as const };
  }
}
```

---

### T3.2–T3.5: Webhook Dispatch Engine

```typescript
// apps/api/src/modules/api/services/webhook-dispatch.service.ts

@Injectable()
export class WebhookDispatchService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('webhook-dispatch') private webhookQueue: Queue,
    private readonly events: EventEmitter2,
  ) {
    // Subscribe to all CRM + social events
    this.subscribeToEvents();
  }

  private subscribeToEvents() {
    const eventMap: Record<string, string> = {
      'contact.created': 'contact.created',
      'contact.updated': 'contact.updated',
      'contact.deleted': 'contact.deleted',
      'deal.created': 'deal.created',
      'deal.updated': 'deal.updated',
      'deal.status_changed': 'deal.status_changed',
      'deal.stage_changed': 'deal.stage_changed',
      'activity.created': 'activity.created',
      'conversation.created': 'conversation.created',
      'conversation.resolved': 'conversation.resolved',
      'conversation.assigned': 'conversation.assigned',
      'message.created': 'message.created',
      'campaign.completed': 'campaign.completed',
      'campaign.recipient.replied': 'campaign.recipient.replied',
      'csat.submitted': 'csat.submitted',
      'contact.score_changed': 'contact.score_changed',
      'form.submitted': 'contact.form_submitted',
    };

    Object.entries(eventMap).forEach(([internalEvent, webhookEvent]) => {
      this.events.on(internalEvent, (payload: any) => {
        this.dispatch(payload.orgId, webhookEvent, payload);
      });
    });
  }

  async dispatch(orgId: string, event: string, payload: any) {
    // Find matching webhook subscriptions
    const webhooks = await this.prisma.webhook.findMany({
      where: { orgId, isActive: true, events: { has: event }, autoDisabledAt: null },
    });

    for (const webhook of webhooks) {
      await this.webhookQueue.add('deliver', {
        webhookId: webhook.id,
        event,
        payload: this.sanitizePayload(payload),
        attempt: 1,
      });
    }
  }

  private sanitizePayload(payload: any): any {
    const sanitized = { ...payload };
    // Remove internal fields
    delete sanitized.orgId;
    delete sanitized.accessToken;
    delete sanitized.refreshToken;
    return sanitized;
  }
}

// --- BullMQ Worker: Deliver webhooks ---

@Processor('webhook-dispatch')
export class WebhookDeliveryWorker {
  private readonly retryDelays = [60, 300, 1800, 7200, 86400]; // 1m, 5m, 30m, 2h, 24h

  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('webhook-dispatch') private webhookQueue: Queue,
  ) {}

  @Process('deliver')
  async handleDelivery(job: Job<{ webhookId: string; event: string; payload: any; attempt: number }>) {
    const { webhookId, event, payload, attempt } = job.data;

    const webhook = await this.prisma.webhook.findUnique({ where: { id: webhookId } });
    if (!webhook || !webhook.isActive) return;

    const body = JSON.stringify({ event, timestamp: new Date().toISOString(), data: payload });
    const signature = this.sign(body, webhook.secret);

    const start = Date.now();
    let delivery: any = { webhookId, event, payload, attempt };

    try {
      const response = await fetch(webhook.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-ApnaStack-Event': event,
          'X-ApnaStack-Signature': `sha256=${signature}`,
          'X-ApnaStack-Delivery': job.id || '',
          'User-Agent': 'ApnaStack-Webhook/1.0',
        },
        body,
        signal: AbortSignal.timeout(30000), // 30s timeout
      });

      const latencyMs = Date.now() - start;
      const responseBody = await response.text().catch(() => '');

      if (response.ok) {
        await this.prisma.webhookDelivery.create({
          data: { ...delivery, status: 'SUCCESS', httpStatus: response.status, responseBody: responseBody.substring(0, 1000), latencyMs },
        });
        await this.prisma.webhook.update({ where: { id: webhookId }, data: { consecutiveFailures: 0, lastDeliveredAt: new Date() } });
      } else {
        throw new Error(`HTTP ${response.status}: ${responseBody.substring(0, 200)}`);
      }
    } catch (err: any) {
      const latencyMs = Date.now() - start;

      await this.prisma.webhookDelivery.create({
        data: { ...delivery, status: attempt < 5 ? 'RETRYING' : 'FAILED', errorMessage: err.message, latencyMs },
      });

      // Update failure count
      const updated = await this.prisma.webhook.update({
        where: { id: webhookId },
        data: { consecutiveFailures: { increment: 1 }, lastFailedAt: new Date() },
      });

      // Auto-disable after 100 consecutive failures
      if (updated.consecutiveFailures >= 100) {
        await this.prisma.webhook.update({ where: { id: webhookId }, data: { autoDisabledAt: new Date(), isActive: false } });
        return;
      }

      // Schedule retry
      if (attempt < 5) {
        const delay = this.retryDelays[attempt - 1] * 1000;
        await this.webhookQueue.add('deliver', { webhookId, event, payload, attempt: attempt + 1 }, { delay });
      }
    }
  }

  private sign(body: string, secret: string): string {
    return createHmac('sha256', secret).update(body).digest('hex');
  }
}
```

---

### T4.5: Native Integrations

```typescript
// apps/api/src/modules/api/integrations/shopify.integration.ts

export const SHOPIFY_INTEGRATION: Partial<IntegrationApp> = {
  name: 'Shopify',
  slug: 'shopify',
  description: 'Sync Shopify orders and customers to your CRM. Auto-create contacts on purchase, track order history on deal timeline.',
  category: 'ecommerce',
  connectionType: 'WEBHOOK',
  configSchema: {
    fields: [
      { key: 'shopUrl', label: 'Shopify Store URL', type: 'text', placeholder: 'yourstore.myshopify.com', required: true },
      { key: 'webhookSecret', label: 'Webhook Signing Secret', type: 'password', required: true },
      { key: 'createDeals', label: 'Create deal for each order?', type: 'boolean', default: true },
      { key: 'pipeline', label: 'Pipeline for orders', type: 'pipeline_select' },
    ],
  },
  dataMapping: {
    'orders/create': {
      contact: { email: '{{customer.email}}', firstName: '{{customer.first_name}}', lastName: '{{customer.last_name}}', phone: '{{customer.phone}}' },
      deal: { title: 'Order #{{order_number}}', value: '{{total_price}}', source: 'SHOPIFY' },
    },
  },
};

// Razorpay, Google Sheets, Slack, Calendly, Zapier follow similar patterns
export const INTEGRATION_REGISTRY = [
  SHOPIFY_INTEGRATION,
  {
    name: 'Razorpay', slug: 'razorpay', category: 'payments', connectionType: 'WEBHOOK',
    description: 'Track Razorpay payments as deal activities. Auto-update deal stage on successful payment.',
    configSchema: { fields: [{ key: 'webhookSecret', label: 'Webhook Secret', type: 'password', required: true }] },
  },
  {
    name: 'Google Sheets', slug: 'google-sheets', category: 'productivity', connectionType: 'OAUTH',
    description: 'Export contacts, deals, and reports to Google Sheets. Auto-sync on schedule.',
    configSchema: { fields: [{ key: 'spreadsheetId', label: 'Spreadsheet ID', type: 'text' }] },
  },
  {
    name: 'Slack', slug: 'slack', category: 'communication', connectionType: 'OAUTH',
    description: 'Get CRM notifications in Slack. Deal won, new lead, CSAT alerts — directly in your channels.',
    configSchema: { fields: [{ key: 'channel', label: 'Notification Channel', type: 'text', default: '#crm-alerts' }] },
  },
  {
    name: 'Calendly', slug: 'calendly', category: 'productivity', connectionType: 'WEBHOOK',
    description: 'Auto-create activities when meetings are booked. Link Calendly events to contacts and deals.',
    configSchema: { fields: [{ key: 'webhookSigningKey', label: 'Signing Key', type: 'password' }] },
  },
  {
    name: 'Zapier', slug: 'zapier', category: 'productivity', connectionType: 'OAUTH',
    description: 'Connect ApnaStack to 5000+ apps via Zapier. Use triggers and actions to automate anything.',
    configSchema: { fields: [] }, // Zapier handles its own config
  },
];
```

---

### Frontend Structure

```
apps/web/src/app/(dashboard)/
├── settings/
│   ├── api/
│   │   ├── page.tsx                       # API keys list + create
│   │   ├── [id]/
│   │   │   └── page.tsx                   # API key detail + usage stats
│   │   └── docs/
│   │       └── page.tsx                   # Developer portal + Swagger embed
│   ├── webhooks/
│   │   ├── page.tsx                       # Webhook list
│   │   ├── new/
│   │   │   └── page.tsx                   # Create webhook + event selection
│   │   └── [id]/
│   │       └── page.tsx                   # Webhook detail + delivery log
│   └── integrations/
│       ├── page.tsx                       # Marketplace grid (all apps)
│       ├── [slug]/
│       │   └── page.tsx                   # App detail + install flow
│       └── installed/
│           └── page.tsx                   # Active integrations management
```

#### Marketplace UI Layout

```
┌─────────────────────────────────────────────────────────────────────┐
│  🔌 Integrations Marketplace           [Search integrations...]    │
│                                                                     │
│  [All] [E-commerce] [Payments] [Productivity] [Communication]      │
│                                                                     │
│  ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐   │
│  │  🛍️ Shopify       │ │  💳 Razorpay      │ │  📊 Google Sheets │   │
│  │                   │ │                   │ │                   │   │
│  │  Sync orders and │ │  Track payments  │ │  Export contacts  │   │
│  │  customers to    │ │  as deal         │ │  and deals to     │   │
│  │  your CRM        │ │  activities      │ │  Sheets           │   │
│  │                   │ │                   │ │                   │   │
│  │  [✅ Connected]   │ │  [Install →]     │ │  [Install →]     │   │
│  └──────────────────┘ └──────────────────┘ └──────────────────┘   │
│                                                                     │
│  ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐   │
│  │  💬 Slack         │ │  📅 Calendly      │ │  ⚡ Zapier        │   │
│  │                   │ │                   │ │                   │   │
│  │  CRM alerts in   │ │  Auto-create     │ │  Connect to       │   │
│  │  your Slack      │ │  activities from │ │  5000+ apps       │   │
│  │  channels        │ │  bookings        │ │                   │   │
│  │                   │ │                   │ │                   │   │
│  │  [Install →]     │ │  [Install →]     │ │  [Install →]     │   │
│  └──────────────────┘ └──────────────────┘ └──────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📦 Extraction Sources

| Task | Source Repo | What to Extract | License | Action |
|:--|:--|:--|:--|:--|
| API tokens | Chatwoot | Token model, API authentication | ✅ MIT | Port key management + guard |
| Webhooks | Chatwoot | Webhook model, dispatch engine, HMAC signing | ✅ MIT | Port dispatch + retry pattern |
| Platform apps | Chatwoot | PlatformApp model, OAuth flow | ✅ MIT | Port OAuth2 + app framework |
| REST API | Krayin CRM | API controllers, pagination, filtering | ✅ MIT | Port API patterns |
| Integration providers | Postiz | Provider abstraction, OAuth connect flow | ⚠️ AGPL | **Study: integration architecture** |

---

## 📡 Webhook Event Types (30+)

| Entity | Events |
|:--|:--|
| Contact | `contact.created`, `contact.updated`, `contact.deleted`, `contact.merged`, `contact.score_changed` |
| Company | `company.created`, `company.updated`, `company.deleted` |
| Deal | `deal.created`, `deal.updated`, `deal.deleted`, `deal.stage_changed`, `deal.status_changed` |
| Activity | `activity.created`, `activity.updated`, `activity.completed` |
| Conversation | `conversation.created`, `conversation.assigned`, `conversation.resolved`, `conversation.reopened` |
| Message | `message.created`, `message.delivered`, `message.read` |
| Campaign | `campaign.started`, `campaign.completed`, `campaign.recipient.replied`, `campaign.recipient.opted_out` |
| CSAT | `csat.submitted` |
| Form | `form.submitted` |
| Workflow | `workflow.executed`, `workflow.failed` |

---

## ✅ Sprint 15 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | API key auth works | X-Api-Key header → valid org context loaded |
| AC2 | Expired key rejected | Key past expiresAt → 401 response |
| AC3 | Scope enforcement | Key with 'read' scope → POST returns 403 |
| AC4 | Rate limiting works | Exceed limit → 429 with retryAfter |
| AC5 | Pagination correct | ?page=2&limit=10 → correct offset + totalPages |
| AC6 | Sparse fieldsets work | ?fields=id,email → only those fields returned |
| AC7 | Bulk create works | POST /contacts/bulk with 50 → all created + report |
| AC8 | Swagger docs render | /api/docs → all endpoints documented + try-it-out |
| AC9 | Webhook fires on event | Contact created → webhook fired within 5s |
| AC10 | Webhook signed correctly | HMAC signature validates on receiver side |
| AC11 | Webhook retries work | Target 500 → retried after 1m, 5m,... |
| AC12 | OAuth2 flow works | Authorize → consent → callback → token → API call |
| AC13 | Integration installs | Shopify → configure → connected → orders sync |
| AC14 | Tenant isolation | Org A API keys, webhooks, apps invisible to Org B |

---

## 🔗 Module Structure After Sprint 15

```
apps/api/src/modules/
├── (All Phase 1–3 modules...)
├── api/
│   ├── api.module.ts
│   ├── guards/
│   │   └── api-key.guard.ts               # X-Api-Key authentication
│   ├── v1/
│   │   ├── contacts-api.controller.ts     # /api/v1/contacts  (CRUD + bulk)
│   │   ├── companies-api.controller.ts    # /api/v1/companies
│   │   ├── deals-api.controller.ts        # /api/v1/deals
│   │   ├── activities-api.controller.ts   # /api/v1/activities
│   │   ├── conversations-api.controller.ts # /api/v1/conversations
│   │   └── campaigns-api.controller.ts    # /api/v1/campaigns
│   ├── services/
│   │   ├── api-key.service.ts             # Key CRUD, hash, validate
│   │   ├── api-logger.service.ts          # Request logging middleware
│   │   └── webhook-dispatch.service.ts    # Event → webhook POST
│   ├── workers/
│   │   └── webhook-delivery.worker.ts     # BullMQ: deliver + retry
│   ├── oauth/
│   │   ├── oauth.controller.ts            # /oauth/authorize, /oauth/token
│   │   └── oauth.service.ts              # Token management
│   ├── integrations/
│   │   ├── integrations.controller.ts     # Marketplace browse + install
│   │   ├── integration-apps.seed.ts       # 6 native integrations
│   │   └── handlers/
│   │       ├── shopify.handler.ts
│   │       ├── razorpay.handler.ts
│   │       └── calendly.handler.ts
│   ├── api-keys.controller.ts             # Key management UI endpoints
│   ├── webhooks.controller.ts             # Webhook CRUD + test
│   └── dto/
│       ├── create-api-key.dto.ts
│       ├── create-webhook.dto.ts
│       └── list-contacts.dto.ts
```

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~350 (Chatwoot API tokens, webhooks, platform apps) | |
| Lines Written New | ~5000 | |
| MIT Lines | ~350 (Chatwoot) | |
| AGPL Lines | 0 (Postiz integration patterns studied only) | |
| API Endpoints | ~50+ (6 resource CRUDs × ~6 each + keys + webhooks + OAuth + marketplace) | |
| UI Pages | 8 (API keys, key detail, docs, webhooks, webhook detail, marketplace, app detail, installed) | |
| Webhook Events | 30+ events across all modules | |
| Native Integrations | 6 (Shopify, Razorpay, Google Sheets, Slack, Calendly, Zapier) | |

---

> **Next Sprint**: [Sprint_16_Mobile_PWA.md](Sprint_16_Mobile_PWA.md) — Progressive Web App, mobile-optimized UI, push notifications, offline support  
> **Phase 4 Status**: 1 of 3 sprints complete
