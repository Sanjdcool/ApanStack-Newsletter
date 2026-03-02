# 05 — API Design

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Style**: REST (JSON) + WebSocket  
> **Base URL**: `https://api.apnastack.com/api/v1`  
> **Status**: Draft  
> **Prerequisite**: [16_Domain_Model](./16_Domain_Model_Glossary.md), [04_Database_Design](./04_Database_Design.md)

---

## Table of Contents

1. [API Principles](#1-api-principles)
2. [Authentication & Authorization](#2-authentication--authorization)
3. [Request & Response Conventions](#3-request--response-conventions)
4. [Endpoint Catalog](#4-endpoint-catalog)
5. [Request/Response Schemas](#5-requestresponse-schemas)
6. [Pagination, Filtering & Sorting](#6-pagination-filtering--sorting)
7. [Error Handling](#7-error-handling)
8. [Rate Limiting](#8-rate-limiting)
9. [Versioning Strategy](#9-versioning-strategy)
10. [Webhook Events](#10-webhook-events)
11. [WebSocket API](#11-websocket-api)

---

## 1. API Principles

| Principle | Implementation |
|:--|:--|
| **RESTful resource naming** | Plural nouns (`/contacts`, `/deals`), no verbs in URLs |
| **JSON everywhere** | Request body, response body, error body — all JSON |
| **Consistent naming** | `camelCase` for JSON fields (matches TypeScript). Snake_case only in DB. |
| **Stateless** | Every request carries its own auth context (JWT / API key) |
| **Idempotent writes** | PUT is idempotent, POST is not. DELETE is idempotent. |
| **HATEOAS-lite** | Include `_links` for pagination, not full HATEOAS |
| **Envelope responses** | `{ data, meta, errors }` wrapper on all responses |
| **HTTP status codes** | Use standard codes correctly (201 for create, 204 for delete) |

---

## 2. Authentication & Authorization

### 2.1 Auth Methods

| Method | Header | Use Case | TTL |
|:--|:--|:--|:--|
| **JWT Bearer** | `Authorization: Bearer <token>` | Web app, PWA | Access: 1h, Refresh: 7d |
| **API Key** | `X-API-Key: ak_live_<key>` | External integrations, scripts | Configurable (90d default) |
| **Webhook Signature** | `X-ApnaStack-Signature: sha256=<hash>` | Webhook verification | Per-request |

### 2.2 Auth Flow

```mermaid
sequenceDiagram
    participant Client
    participant API as API Server
    participant DB as PostgreSQL
    participant Redis
    
    Note over Client,Redis: Login Flow
    Client->>API: POST /auth/login { email, password }
    API->>DB: Find member by email
    API->>API: Verify bcrypt password
    API->>Redis: Store refresh token (7d TTL)
    API-->>Client: { accessToken (1h), refreshToken (7d) }
    
    Note over Client,Redis: Authenticated Request
    Client->>API: GET /contacts (Authorization: Bearer <accessToken>)
    API->>API: Verify JWT signature + expiry
    API->>API: Extract { userId, orgId, role }
    API->>DB: SET app.org_id (RLS)
    API->>DB: Query contacts
    API-->>Client: { data: [...contacts] }
    
    Note over Client,Redis: Token Refresh
    Client->>API: POST /auth/refresh { refreshToken }
    API->>Redis: Validate refresh token
    API->>API: Issue new access token
    API-->>Client: { accessToken (1h) }
```

### 2.3 RBAC Enforcement

```typescript
// Decorator-based RBAC
@Controller('campaigns')
export class CampaignController {
  
  @Post()
  @Roles(Role.MANAGER, Role.ADMIN)  // Only managers+ can create campaigns
  create(@Body() dto: CreateCampaignDto) { ... }
  
  @Get()
  @Roles(Role.AGENT, Role.MANAGER, Role.ADMIN)  // Agents can view
  findAll(@Query() query: QueryCampaignsDto) { ... }
  
  @Delete(':id')
  @Roles(Role.ADMIN)  // Only admins can delete
  remove(@Param('id') id: string) { ... }
}
```

| Endpoint Group | VIEWER | AGENT | MANAGER | ADMIN |
|:--|:--:|:--:|:--:|:--:|
| Contacts | GET | GET, POST, PUT | All | All |
| Deals | GET | GET, POST, PUT (own) | All | All |
| Conversations | ❌ | GET, POST (reply) | All + Assign | All |
| Campaigns | ❌ | ❌ | All | All |
| Workflows | ❌ | ❌ | GET, POST, PUT, DELETE | All |
| Automations | ❌ | ❌ | GET, POST, PUT | All |
| Automation Templates | ❌ | GET | GET, POST (deploy) | All |
| NL Flow Builder | ❌ | ❌ | POST | All |
| Settings | ❌ | ❌ | ❌ | All |
| API Keys | ❌ | ❌ | ❌ | All |
| Products & Catalogues | GET | GET | All | All |
| Orders & Payments | GET | GET, POST, PUT | All | All |
| SEO/AEO/GEO | ❌ | ❌ | GET, POST, DELETE | All |
| Analytics & Reporting | GET | GET | GET, POST, PUT | All |
| AI Administration | ❌ | ❌ | GET, POST | All |
| Security Dashboard | ❌ | ❌ | ❌ | GET |
| Push Notifications | ❌ | POST, PUT | POST, PUT | POST, PUT |

---

## 3. Request & Response Conventions

### 3.1 Response Envelope

```typescript
// Success: Single resource
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "firstName": "Amit",
    "lastName": "Shah",
    "email": "amit@example.com",
    "status": "LEAD",
    "createdAt": "2026-02-14T10:30:00.000Z"
  },
  "meta": {
    "requestId": "req_abc123"
  }
}

// Success: List
{
  "data": [ ... ],
  "meta": {
    "requestId": "req_abc123",
    "pagination": {
      "cursor": "eyJpZCI6IjU1MGU4NDAw...",
      "hasMore": true,
      "limit": 25,
      "total": 1247
    }
  }
}

// Error
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      { "field": "email", "message": "Invalid email format" },
      { "field": "phone", "message": "Must be E.164 format (e.g., +919876543210)" }
    ]
  },
  "meta": {
    "requestId": "req_abc123"
  }
}
```

### 3.2 Standard Headers

**Request Headers:**

| Header | Required | Example |
|:--|:--:|:--|
| `Authorization` | ✅ | `Bearer eyJhbGc...` or `ApiKey ak_live_...` |
| `Content-Type` | ✅ (on POST/PUT) | `application/json` |
| `Accept` | Optional | `application/json` |
| `X-Request-Id` | Optional | `req_custom_abc` (for tracing) |
| `X-Idempotency-Key` | Optional (on POST) | `idem_abc123` (dedup) |

**Response Headers:**

| Header | Description | Example |
|:--|:--|:--|
| `X-Request-Id` | Unique request identifier | `req_abc123` |
| `X-RateLimit-Limit` | Max requests per window | `100` |
| `X-RateLimit-Remaining` | Remaining requests | `87` |
| `X-RateLimit-Reset` | Window reset time (Unix) | `1708337400` |
| `X-Total-Count` | Total items (on list endpoints) | `1247` |

---

## 4. Endpoint Catalog

### 4.1 Authentication (4 endpoints)

| Method | Endpoint | Description | Auth | Role |
|:--|:--|:--|:--:|:--:|
| POST | `/auth/register` | Create new account + org | None | — |
| POST | `/auth/login` | Login → JWT tokens | None | — |
| POST | `/auth/refresh` | Refresh access token | Refresh | — |
| POST | `/auth/logout` | Invalidate refresh token | Bearer | Any |
| POST | `/auth/forgot-password` | Request password reset email | None | — |
| POST | `/auth/reset-password` | Reset password with token | None | — |
| GET | `/auth/me` | Get current user profile | Bearer | Any |

### 4.2 Organization & Members (8 endpoints)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/organization` | Get current org details | Any |
| PUT | `/organization` | Update org settings | ADMIN |
| GET | `/organization/members` | List all members | MANAGER+ |
| POST | `/organization/members/invite` | Send invitation email | ADMIN |
| PUT | `/organization/members/:id` | Update member role | ADMIN |
| DELETE | `/organization/members/:id` | Deactivate member | ADMIN |
| POST | `/organization/members/accept-invite` | Accept invitation | None |
| GET | `/organization/usage` | Get plan usage stats | ADMIN |

### 4.3 Contacts (12 endpoints)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/contacts` | List contacts (paginated, filterable) | AGENT+ |
| POST | `/contacts` | Create contact | AGENT+ |
| GET | `/contacts/:id` | Get contact detail (with relations) | AGENT+ |
| PUT | `/contacts/:id` | Update contact | AGENT+ |
| DELETE | `/contacts/:id` | Soft-delete contact | MANAGER+ |
| POST | `/contacts/import` | Import CSV (async job) | MANAGER+ |
| GET | `/contacts/import/:jobId` | Get import job status | MANAGER+ |
| POST | `/contacts/export` | Export contacts (async) | MANAGER+ |
| POST | `/contacts/:id/tags` | Add tags to contact | AGENT+ |
| DELETE | `/contacts/:id/tags/:tagId` | Remove tag from contact | AGENT+ |
| POST | `/contacts/merge` | Merge two contacts | MANAGER+ |
| GET | `/contacts/:id/timeline` | Get activity timeline | AGENT+ |

### 4.4 Companies (6 endpoints)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/companies` | List companies | AGENT+ |
| POST | `/companies` | Create company | AGENT+ |
| GET | `/companies/:id` | Get company detail | AGENT+ |
| PUT | `/companies/:id` | Update company | AGENT+ |
| DELETE | `/companies/:id` | Soft-delete company | MANAGER+ |
| GET | `/companies/:id/contacts` | Get company's contacts | AGENT+ |

### 4.5 Deals & Pipeline (14 endpoints)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/deals` | List deals (filterable) | AGENT+ |
| POST | `/deals` | Create deal | AGENT+ |
| GET | `/deals/:id` | Get deal detail | AGENT+ |
| PUT | `/deals/:id` | Update deal | AGENT+ |
| DELETE | `/deals/:id` | Soft-delete deal | MANAGER+ |
| PUT | `/deals/:id/stage` | Move deal to new stage | AGENT+ |
| PUT | `/deals/:id/won` | Mark deal as won | AGENT+ |
| PUT | `/deals/:id/lost` | Mark deal as lost (+ reason) | AGENT+ |
| GET | `/pipelines` | List pipelines | AGENT+ |
| POST | `/pipelines` | Create pipeline | MANAGER+ |
| PUT | `/pipelines/:id` | Update pipeline | MANAGER+ |
| DELETE | `/pipelines/:id` | Delete pipeline | ADMIN |
| POST | `/pipelines/:id/stages` | Add stage to pipeline | MANAGER+ |
| PUT | `/pipelines/:id/stages/reorder` | Reorder stages | MANAGER+ |

### 4.6 Activities & Tasks (8 endpoints)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/activities` | List activities (filterable) | AGENT+ |
| POST | `/activities` | Create activity/task | AGENT+ |
| GET | `/activities/:id` | Get activity detail | AGENT+ |
| PUT | `/activities/:id` | Update activity | AGENT+ |
| DELETE | `/activities/:id` | Delete activity | AGENT+ |
| PUT | `/activities/:id/complete` | Mark task complete | AGENT+ |
| GET | `/activities/tasks/overdue` | Get overdue tasks | AGENT+ |
| GET | `/activities/tasks/upcoming` | Get upcoming tasks | AGENT+ |

### 4.7 Conversations & Inbox (10 endpoints)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/conversations` | List conversations (inbox) | AGENT+ |
| GET | `/conversations/:id` | Get conversation + messages | AGENT+ |
| PUT | `/conversations/:id` | Update conversation (status, labels) | AGENT+ |
| PUT | `/conversations/:id/assign` | Assign to agent | MANAGER+ |
| PUT | `/conversations/:id/resolve` | Mark resolved | AGENT+ |
| GET | `/conversations/:id/messages` | Get messages (paginated) | AGENT+ |
| POST | `/conversations/:id/messages` | Send reply | AGENT+ |
| GET | `/conversations/unread-count` | Get unread counts by channel | AGENT+ |
| GET | `/canned-responses` | List canned responses | AGENT+ |
| POST | `/canned-responses` | Create canned response | MANAGER+ |

### 4.8 WhatsApp (6 endpoints)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| POST | `/whatsapp/send` | Send WhatsApp message | AGENT+ |
| POST | `/whatsapp/send-template` | Send template message | AGENT+ |
| GET | `/whatsapp/templates` | List approved templates | AGENT+ |
| POST | `/whatsapp/templates` | Create template (submit for approval) | MANAGER+ |
| POST | `/webhooks/whatsapp` | Receive WA webhook (Meta) | None (HMAC verified) |
| GET | `/whatsapp/config` | Get WA channel config | ADMIN |

### 4.9 Social (4 endpoints)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| POST | `/webhooks/instagram` | Receive IG webhook (Meta) | None (verified) |
| POST | `/webhooks/facebook` | Receive FB webhook (Meta) | None (verified) |
| GET | `/channels` | List connected channels | ADMIN |
| POST | `/channels/:channel/connect` | Connect new channel (OAuth) | ADMIN |

### 4.10 Campaigns (10 endpoints)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/campaigns` | List campaigns | MANAGER+ |
| POST | `/campaigns` | Create campaign (draft) | MANAGER+ |
| GET | `/campaigns/:id` | Get campaign detail + stats | MANAGER+ |
| PUT | `/campaigns/:id` | Update campaign | MANAGER+ |
| DELETE | `/campaigns/:id` | Delete campaign (draft only) | MANAGER+ |
| POST | `/campaigns/:id/schedule` | Schedule campaign send | MANAGER+ |
| POST | `/campaigns/:id/send-now` | Send campaign immediately | MANAGER+ |
| POST | `/campaigns/:id/cancel` | Cancel scheduled campaign | MANAGER+ |
| GET | `/campaigns/:id/analytics` | Get campaign analytics | MANAGER+ |
| POST | `/campaigns/:id/clone` | Clone campaign as draft | MANAGER+ |

### 4.11 Segments (5 endpoints)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/segments` | List audience segments | MANAGER+ |
| POST | `/segments` | Create segment | MANAGER+ |
| GET | `/segments/:id` | Get segment + preview count | MANAGER+ |
| PUT | `/segments/:id` | Update segment filters | MANAGER+ |
| GET | `/segments/:id/contacts` | Preview segment contacts | MANAGER+ |

### 4.12 Workflows & Automation (10 endpoints)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/workflows` | List workflows | MANAGER+ |
| POST | `/workflows` | Create workflow | MANAGER+ |
| GET | `/workflows/:id` | Get workflow detail (nodes, edges) | MANAGER+ |
| PUT | `/workflows/:id` | Update workflow | MANAGER+ |
| DELETE | `/workflows/:id` | Delete workflow | MANAGER+ |
| PUT | `/workflows/:id/activate` | Activate workflow | MANAGER+ |
| PUT | `/workflows/:id/deactivate` | Deactivate workflow | MANAGER+ |
| GET | `/workflows/:id/executions` | Get execution history | MANAGER+ |
| GET | `/workflows/templates` | List pre-built templates | MANAGER+ |
| POST | `/workflows/templates/:id/install` | Install template | MANAGER+ |

### 4.13 AI Features (4 endpoints)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| POST | `/ai/smart-reply` | Get 3 reply suggestions | AGENT+ |
| POST | `/ai/summarize` | Summarize conversation | AGENT+ |
| POST | `/ai/chatbot/query` | Query RAG chatbot | System |
| POST | `/ai/lead-score/recalculate` | Trigger score recalculation | MANAGER+ |

### 4.14 Dashboard & Reports (6 endpoints)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/dashboard/widgets` | Get dashboard widget data | Any |
| PUT | `/dashboard/layout` | Save widget layout | MANAGER+ |
| GET | `/reports` | List saved reports | MANAGER+ |
| POST | `/reports` | Create custom report | MANAGER+ |
| GET | `/reports/:id` | Get report data | MANAGER+ |
| POST | `/reports/:id/export` | Export report (CSV/PDF) | MANAGER+ |

### 4.15 Platform & Admin (14 endpoints)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/api-keys` | List API keys | ADMIN |
| POST | `/api-keys` | Create API key | ADMIN |
| DELETE | `/api-keys/:id` | Revoke API key | ADMIN |
| GET | `/webhooks` | List webhook endpoints | ADMIN |
| POST | `/webhooks` | Register webhook endpoint | ADMIN |
| PUT | `/webhooks/:id` | Update webhook | ADMIN |
| DELETE | `/webhooks/:id` | Delete webhook | ADMIN |
| GET | `/webhooks/:id/deliveries` | Get delivery history | ADMIN |
| GET | `/tags` | List all tags | AGENT+ |
| POST | `/tags` | Create tag | MANAGER+ |
| PUT | `/tags/:id` | Update tag | MANAGER+ |
| DELETE | `/tags/:id` | Delete tag | ADMIN |
| GET | `/custom-fields` | List custom field definitions | AGENT+ |
| POST | `/custom-fields` | Create custom field definition | ADMIN |

### 4.16 Billing (4 endpoints)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/billing/subscription` | Get current subscription | ADMIN |
| POST | `/billing/checkout` | Create Razorpay checkout session | ADMIN |
| GET | `/billing/invoices` | List invoices | ADMIN |
| POST | `/webhooks/razorpay` | Receive payment webhook | None (HMAC) |

### 4.17 Endpoint Summary

| Module | GET | POST | PUT | DELETE | Total |
|:--|:--:|:--:|:--:|:--:|:--:|
| Auth | 1 | 6 | 0 | 0 | **7** |
| Organization | 3 | 2 | 2 | 1 | **8** |
| Contacts | 4 | 4 | 1 | 2 | **11** |
| Companies | 3 | 1 | 1 | 1 | **6** |
| Deals & Pipeline | 3 | 3 | 5 | 2 | **13** |
| Activities | 4 | 1 | 2 | 1 | **8** |
| Conversations | 4 | 2 | 3 | 0 | **9** |
| WhatsApp | 2 | 3 | 0 | 0 | **5** |
| Social | 1 | 3 | 0 | 0 | **4** |
| Campaigns | 2 | 4 | 1 | 1 | **8** |
| Segments | 3 | 1 | 1 | 0 | **5** |
| Workflows | 3 | 3 | 3 | 1 | **10** |
| AI | 0 | 4 | 0 | 0 | **4** |
| Dashboard/Reports | 2 | 2 | 1 | 0 | **5** |
| Platform/Admin | 5 | 3 | 2 | 3 | **13** |
| Billing | 2 | 2 | 0 | 0 | **4** |
| Automations | 3 | 3 | 3 | 2 | **11** |
| Automation Templates | 3 | 2 | 0 | 0 | **5** |
| Automation Analytics | 2 | 1 | 0 | 0 | **3** |
| Automation AI & NL | 0 | 3 | 0 | 0 | **3** |
| NL Flow Builder | 0 | 2 | 0 | 0 | **2** |
| Products & Catalogues 🆕 | 3 | 4 | 2 | 3 | **12** |
| WA Pay (Orders & Payments) 🆕 | 4 | 4 | 2 | 0 | **10** |
| SEO/AEO/GEO 🆕 (Phase 7) | 8 | 5 | 0 | 1 | **14** |
| Analytics & Reporting 🆕 | 13 | 2 | 2 | 0 | **17** |
| AI Administration 🆕 | 3 | 1 | 0 | 0 | **4** |
| Security Dashboard 🆕 | 3 | 0 | 0 | 0 | **3** |
| Push Notifications 🆕 | 0 | 1 | 1 | 0 | **2** |
| **Total** | **91** | **78** | **35** | **18** | **~207** |

---

### 4.18 Automations — Workflow CRUD & Management (11 endpoints) 🆕

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/automations/workflows` | List workflows (paginated, filterable) | MANAGER+ |
| POST | `/automations/workflows` | Create new workflow | MANAGER+ |
| GET | `/automations/workflows/:id` | Get workflow detail (nodes, edges, versions) | MANAGER+ |
| PUT | `/automations/workflows/:id` | Update workflow (name, nodes, edges) | MANAGER+ |
| DELETE | `/automations/workflows/:id` | Delete workflow | ADMIN |
| PUT | `/automations/workflows/:id/activate` | Activate workflow | MANAGER+ |
| PUT | `/automations/workflows/:id/deactivate` | Deactivate workflow | MANAGER+ |
| POST | `/automations/workflows/:id/clone` | Clone workflow | MANAGER+ |
| POST | `/automations/workflows/:id/test-run` | Test workflow with mock data | MANAGER+ |
| POST | `/automations/workflows/bulk-action` | Bulk activate / deactivate / delete | ADMIN |
| GET | `/automations/workflows/:id/versions` | Get version history | MANAGER+ |

### 4.19 Automations — Templates & Gallery (5 endpoints) 🆕

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/automations/templates` | List templates (categories, search) | AGENT+ |
| GET | `/automations/templates/:id` | Get template preview (nodes, description) | AGENT+ |
| POST | `/automations/templates/:id/deploy` | Deploy template → live workflow (wizard) | MANAGER+ |
| GET | `/automations/templates/categories` | Get template categories | AGENT+ |
| POST | `/automations/templates/publish` | Publish workflow to marketplace | ADMIN |

### 4.20 Automations — Analytics & Monitoring (3 endpoints) 🆕

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/automations/analytics` | Get automation dashboard stats | MANAGER+ |
| GET | `/automations/analytics/executions` | Get execution logs (paginated, filterable) | MANAGER+ |
| POST | `/automations/analytics/export` | Export analytics (CSV/JSON/PDF) | MANAGER+ |

### 4.21 Automations — AI & NL Features (3 endpoints) 🆕

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| POST | `/automations/ai/suggestions` | Get smart workflow suggestions | MANAGER+ |
| POST | `/automations/ai/auto-fix` | Auto-fix broken workflow nodes | MANAGER+ |
| POST | `/automations/ai/health-score` | Calculate workflow health score | MANAGER+ |

### 4.22 NL Flow Builder (2 endpoints) 🆕

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| POST | `/flows/parse-natural-language` | Convert NL description → flow nodes | MANAGER+ |
| POST | `/flows/nl-feedback` | Submit feedback on NL parse accuracy | MANAGER+ |

### 4.23 Products & Catalogues (12 endpoints) 🆕

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/products` | List products (paginated, filterable by status/category/search) | AGENT+ |
| POST | `/products` | Create product | MANAGER+ |
| GET | `/products/:id` | Get product detail | AGENT+ |
| PUT | `/products/:id` | Update product | MANAGER+ |
| DELETE | `/products/:id` | Soft-delete product | MANAGER+ |
| GET | `/catalogues` | List catalogues | AGENT+ |
| POST | `/catalogues` | Create catalogue | MANAGER+ |
| PUT | `/catalogues/:id` | Update catalogue (name, status) | MANAGER+ |
| DELETE | `/catalogues/:id` | Soft-delete catalogue | ADMIN |
| POST | `/catalogues/:id/sync` | Sync catalogue with Facebook Commerce Manager | MANAGER+ |
| POST | `/catalogues/:id/products` | Add products to catalogue (batch) | MANAGER+ |
| DELETE | `/catalogues/:id/products` | Remove products from catalogue (batch) | MANAGER+ |

### 4.24 WA Pay — Orders & Payments (10 endpoints) 🆕

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/orders` | List orders (paginated, filterable by status/contact/date) | AGENT+ |
| POST | `/orders` | Create order (from WA conversation or manual) | AGENT+ |
| GET | `/orders/:id` | Get order detail (items, payments, contact) | AGENT+ |
| PUT | `/orders/:id` | Update order (status, notes, shipping) | AGENT+ |
| PUT | `/orders/:id/cancel` | Cancel order (+ trigger refund if paid) | MANAGER+ |
| GET | `/payments` | List payments (paginated, filterable) | AGENT+ |
| GET | `/payments/:id` | Get payment detail (gateway response) | AGENT+ |
| POST | `/payments/:id/refund` | Initiate refund via Razorpay | MANAGER+ |
| POST | `/orders/:id/payment-link` | Generate Razorpay payment link for order | AGENT+ |
| POST | `/webhooks/razorpay-commerce` | Receive commerce payment webhook (HMAC verified) | None |

### 4.25 SEO/AEO/GEO (14 endpoints) 🆕 — Phase 7

> Ported from [Doc 20 §9.2](file:///d:/Interview%20Prep/GitHub/CRM%20WA/Future%20SMB%20CRM/Planning/20_SEO_AEO_GEO_Strategy.md). Implementation scheduled for months 15-20.

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/seo/audit` | Get latest site audit results | MANAGER+ |
| POST | `/seo/audit/run` | Trigger manual site audit | MANAGER+ |
| GET | `/seo/keywords` | List tracked keywords with rankings | MANAGER+ |
| POST | `/seo/keywords` | Add keywords to track | MANAGER+ |
| DELETE | `/seo/keywords/:id` | Remove tracked keyword | MANAGER+ |
| GET | `/seo/keywords/suggestions` | AI keyword suggestions | MANAGER+ |
| GET | `/seo/schemas` | Get generated JSON-LD schemas | MANAGER+ |
| POST | `/seo/schemas/validate` | Validate schema markup | MANAGER+ |
| GET | `/seo/content/optimize` | Get content optimization suggestions | MANAGER+ |
| POST | `/seo/content/generate-meta` | AI-generate meta tags | MANAGER+ |
| GET | `/seo/local/gbp` | Google Business Profile data | MANAGER+ |
| POST | `/seo/local/gbp/sync` | Sync data to Google Business Profile | ADMIN |
| GET | `/seo/geo/citations` | AI citation tracking results | MANAGER+ |
| GET | `/seo/dashboard` | Unified SEO/AEO/GEO metrics | MANAGER+ |

### 4.26 Analytics & Reporting (17 endpoints) 🆕

> Back-fills [Sprint 08](file:///d:/Interview%20Prep/GitHub/CRM%20WA/Future%20SMB%20CRM/Implementation/Phase_1_CRM_MVP/Sprint_08_Reporting_Dashboard.md) dashboard/report APIs + fills Doc 29 §2.9 advanced analytics gaps.

**Dashboard KPIs & Charts (7 endpoints)**

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/dashboard/widgets` | Get user's widget layout | AGENT+ |
| PUT | `/dashboard/widgets` | Save widget layout (batch) | AGENT+ |
| GET | `/dashboard/kpis` | All KPI values (revenue, pipeline, win rate, cycle, contacts) | AGENT+ |
| GET | `/dashboard/charts/revenue` | Revenue over time (line chart data) | AGENT+ |
| GET | `/dashboard/charts/funnel` | Pipeline funnel (stage counts + values) | AGENT+ |
| GET | `/dashboard/charts/leaderboard` | Sales rep leaderboard | MANAGER+ |
| GET | `/dashboard/charts/forecast` | Revenue forecast (weighted pipeline) | MANAGER+ |

**Reports (5 endpoints)**

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/reports` | List saved reports | AGENT+ |
| POST | `/reports` | Create custom report | AGENT+ |
| GET | `/reports/:id` | Execute report + get data | AGENT+ |
| PUT | `/reports/:id` | Update report config | AGENT+ |
| POST | `/reports/:id/export` | Export report (CSV/XLSX/PDF) | AGENT+ |

**Advanced Analytics (5 endpoints)**

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/analytics/conversations` | Response times, volume, resolution rates by channel | MANAGER+ |
| GET | `/analytics/csat` | CSAT scores, trends, agent breakdown | MANAGER+ |
| GET | `/analytics/social` | Social channel metrics (reach, engagement, followers) | MANAGER+ |
| GET | `/analytics/ai` | AI agent performance (resolution rate, handoff rate, accuracy) | MANAGER+ |
| GET | `/analytics/ai/costs` | AI token usage, costs per model, cost trends | ADMIN |

### 4.27 AI Administration (4 endpoints) 🆕

> Fills Doc 29 §2.8 partial gap — advanced automation features.

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/workflows/:id/suggestions` | AI-generated optimization suggestions | MANAGER+ |
| GET | `/workflows/:id/versions` | List workflow version history | MANAGER+ |
| POST | `/workflows/:id/versions/:versionId/restore` | Restore previous workflow version | ADMIN |
| GET | `/workflows/:id/predictions` | Predictive analytics for workflow outcomes | MANAGER+ |

> **Note**: Workflow-scoped audit logs are served by the existing `GET /audit-logs?entityType=workflow&entityId=:id` filter — no new endpoint needed.

### 4.28 Security Dashboard (3 endpoints) 🆕

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/security/overview` | Security health score, recent alerts, compliance status | ADMIN |
| GET | `/security/login-history` | Login attempts (success/fail), IP, device, location | ADMIN |
| GET | `/security/active-sessions` | Currently active sessions for all org members | ADMIN |

### 4.29 Push Notifications (2 endpoints) 🆕

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| POST | `/notifications/devices` | Register device for push (FCM/APNs token) | AGENT+ |
| PUT | `/notifications/preferences` | Update notification preferences (channels, quiet hours) | AGENT+ |

---

## 5. Request/Response Schemas

### 5.1 Contact CRUD

```typescript
// POST /contacts — Create Contact
// Request:
interface CreateContactRequest {
  firstName: string;          // Required, 1-100 chars
  lastName?: string;          // Optional
  email?: string;             // Validated RFC 5322
  phone?: string;             // Validated E.164 (e.g., +919876543210)
  status?: ContactStatus;     // Default: LEAD
  source?: ContactSource;     // Default: MANUAL
  companyId?: string;         // UUID of existing company
  assignedTo?: string;        // UUID of member
  tags?: string[];            // Array of tag IDs
  customFields?: Record<string, any>;  // { "city": "Mumbai", "age": 32 }
}

// Response: 201 Created
interface ContactResponse {
  id: string;
  firstName: string;
  lastName: string | null;
  email: string | null;       // Decrypted for response
  phone: string | null;       // Decrypted for response
  status: ContactStatus;
  source: ContactSource;
  company: { id: string; name: string } | null;
  assignedTo: { id: string; name: string } | null;
  leadScore: number;
  tags: { id: string; name: string; color: string }[];
  customFields: Record<string, any>;
  lastActivityAt: string | null;  // ISO 8601
  createdAt: string;
  updatedAt: string;
}
```

### 5.2 Deal Pipeline

```typescript
// PUT /deals/:id/stage — Move Deal
// Request:
interface MoveDealRequest {
  stageId: string;           // Target stage UUID
  lostReason?: string;       // Required if target stage type = LOST
}

// Response: 200 OK
interface DealResponse {
  id: string;
  title: string;
  contact: { id: string; firstName: string; lastName: string | null };
  pipeline: { id: string; name: string };
  stage: { id: string; name: string; type: StageType; color: string };
  value: number | null;
  currency: string;
  probability: number;
  expectedCloseDate: string | null;
  assignedTo: { id: string; name: string } | null;
  wonAt: string | null;
  lostAt: string | null;
  lostReason: string | null;
  daysInStage: number;       // Calculated field
  createdAt: string;
  updatedAt: string;
}
```

### 5.3 Conversation & Message

```typescript
// POST /conversations/:id/messages — Send Reply
// Request:
interface SendMessageRequest {
  type: 'TEXT' | 'IMAGE' | 'DOCUMENT' | 'TEMPLATE' | 'INTERACTIVE';
  content?: string;          // For TEXT
  templateId?: string;       // For TEMPLATE
  templateParams?: Record<string, string>;  // Template variables
  mediaUrl?: string;         // For IMAGE/DOCUMENT
  buttons?: InteractiveButton[];  // For INTERACTIVE
}

// Response: 201 Created
interface MessageResponse {
  id: string;
  conversationId: string;
  direction: 'OUTBOUND';
  type: MessageType;
  content: string | null;
  deliveryStatus: DeliveryStatus;  // Initially 'QUEUED'
  sentBy: { id: string; name: string };
  attachments: AttachmentResponse[];
  createdAt: string;
}
```

### 5.4 Campaign

```typescript
// POST /campaigns — Create Campaign
// Request:
interface CreateCampaignRequest {
  name: string;
  type: 'BROADCAST' | 'DRIP' | 'TRIGGERED';
  channel: 'WHATSAPP' | 'EMAIL';
  segmentId: string;
  messages: {
    variantName: string;     // "Variant A" / "Variant B"
    content: string;
    templateId?: string;     // For WhatsApp
    templateParams?: Record<string, string>;
    audiencePercentage: number;  // Must sum to 100
  }[];
  scheduledAt?: string;      // ISO 8601 (null = draft)
}

// GET /campaigns/:id/analytics — Campaign Analytics
interface CampaignAnalyticsResponse {
  campaignId: string;
  name: string;
  status: CampaignStatus;
  stats: {
    total: number;
    sent: number;
    delivered: number;
    read: number;
    replied: number;
    failed: number;
    deliveryRate: number;    // delivered / sent * 100
    readRate: number;        // read / delivered * 100
    replyRate: number;       // replied / delivered * 100
  };
  variants: {
    name: string;
    stats: { sent: number; delivered: number; read: number; replied: number };
    winner: boolean;
  }[];
  attributedDeals: {
    count: number;
    totalValue: number;
  };
  timeline: {
    timestamp: string;
    sent: number;
    delivered: number;
    read: number;
  }[];
}
```

### 5.5 Product & Catalogue

```typescript
// POST /products — Create Product
// Request:
interface CreateProductRequest {
  name: string;               // Required, 1-200 chars
  description?: string;
  price: number;              // Required, >= 0
  currency?: string;          // Default: "INR"
  sku?: string;               // Unique within org
  category?: string;
  imageUrl?: string;          // MinIO presigned URL
  retailerId?: string;        // External retailer ID
  link?: string;              // Product URL
  metadata?: Record<string, any>;
}

// Response: 201 Created
interface ProductResponse {
  id: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  sku: string | null;
  category: string | null;
  status: ProductStatus;      // 'ACTIVE' | 'DRAFT' | 'ARCHIVED'
  imageUrl: string | null;    // Presigned URL (time-limited)
  retailerId: string | null;
  externalId: string | null;
  link: string | null;
  createdAt: string;          // ISO 8601
  updatedAt: string;
}

// POST /catalogues — Create Catalogue
// Request:
interface CreateCatalogueRequest {
  name: string;                // Required, 1-200 chars
  productIds?: string[];       // Optional initial products to add
}

// Response: 201 Created
interface CatalogueResponse {
  id: string;
  name: string;
  status: CatalogueStatus;     // 'ACTIVE' | 'INACTIVE'
  syncStatus: SyncStatus;      // 'PENDING' | 'SYNCING' | 'SYNCED' | 'FAILED'
  productCount: number;        // Computed from junction table
  lastSyncedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// POST /catalogues/:id/sync — Sync with Facebook Commerce Manager
// Response: 202 Accepted
interface SyncCatalogueResponse {
  catalogueId: string;
  syncStatus: 'SYNCING';
  productsToSync: number;
  estimatedCompletionAt: string;  // ISO 8601
}

// POST /catalogues/:id/products — Add products to catalogue
// Request:
interface AddCatalogueProductsRequest {
  productIds: string[];        // Array of product UUIDs (max 100)
}

// DELETE /catalogues/:id/products — Remove products from catalogue
// Request:
interface RemoveCatalogueProductsRequest {
  productIds: string[];        // Array of product UUIDs
}
```

### 5.6 Order & Payment

```typescript
// POST /orders — Create Order
// Request:
interface CreateOrderRequest {
  contactId: string;
  channel?: OrderChannel;         // Default: 'WHATSAPP'
  items: {
    productId?: string;           // Optional — links to Products module
    productName: string;
    quantity: number;
    unitPrice: number;
  }[];
  tax?: number;
  discount?: number;
  shippingAddress?: {
    line1: string; line2?: string;
    city: string; state: string; pincode: string; country?: string;
  };
  notes?: string;
}

// Response: 201 Created
interface OrderResponse {
  id: string;
  orderNumber: string;            // Auto-generated: "ORD-20260216-0042"
  contact: { id: string; firstName: string; lastName: string | null; phone: string | null };
  status: OrderStatus;
  channel: OrderChannel;
  items: OrderItemResponse[];
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  currency: string;
  shippingAddress: object | null;
  payments: PaymentSummary[];     // Nested payment summaries
  placedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface OrderItemResponse {
  id: string;
  productId: string | null;
  productName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

// GET /payments — Payment List Item
interface PaymentResponse {
  id: string;
  order: { id: string; orderNumber: string };
  contact: { id: string; firstName: string; phone: string | null };
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: PaymentMethod | null;
  razorpayPaymentId: string | null;
  paidAt: string | null;
  refundAmount: number | null;
  refundedAt: string | null;
  createdAt: string;
}

// POST /payments/:id/refund — Initiate Refund
// Request:
interface RefundRequest {
  amount?: number;                // Partial refund; omit for full refund
  reason?: string;
}

// POST /orders/:id/payment-link — Generate Razorpay Payment Link
// Response: 201 Created
interface PaymentLinkResponse {
  paymentLinkId: string;
  paymentLinkUrl: string;         // Short URL to share via WhatsApp
  amount: number;
  expiresAt: string;              // ISO 8601
}
```

---

## 6. Pagination, Filtering & Sorting

### 6.1 Cursor-Based Pagination

```
GET /contacts?cursor=eyJpZCI6Ijg3NjU0MzIx&limit=25

Response meta:
{
  "pagination": {
    "cursor": "eyJpZCI6IjEyMzQ1Njc4",  // Base64 { id, createdAt }
    "hasMore": true,
    "limit": 25,
    "total": 1247                        // Approximate, cached
  }
}
```

| Parameter | Type | Default | Max | Description |
|:--|:--|:--:|:--:|:--|
| `cursor` | string | — | — | Opaque cursor from previous response |
| `limit` | int | 25 | 100 | Items per page |

### 6.2 Filtering

```
GET /contacts?status=LEAD&tags=vip,hot-lead&search=amit&assignedTo=user_123&createdAfter=2026-01-01
```

| Pattern | Example | Description |
|:--|:--|:--|
| **Equality** | `?status=LEAD` | Exact match |
| **Multi-value** | `?tags=vip,hot-lead` | Contact has ANY of these tags |
| **Search** | `?search=amit` | Fuzzy search across name, email, phone |
| **Date range** | `?createdAfter=2026-01-01&createdBefore=2026-02-01` | ISO 8601 dates |
| **Custom field** | `?customFields.city=Mumbai` | JSONB field filter |
| **Numeric range** | `?leadScoreMin=50&leadScoreMax=100` | Between values |
| **Boolean** | `?isCompleted=false` | Exact boolean |
| **Null check** | `?assignedTo=null` | Unassigned items |

### 6.3 Sorting

```
GET /contacts?sort=-createdAt        // Descending (default)
GET /contacts?sort=firstName          // Ascending
GET /contacts?sort=-leadScore,firstName  // Multi-sort
```

| Convention | Example | Description |
|:--|:--|:--|
| No prefix | `sort=firstName` | Ascending (A-Z, 0-9) |
| `-` prefix | `sort=-createdAt` | Descending (newest first) |
| Multiple | `sort=-leadScore,firstName` | Primary + secondary sort |

### 6.4 Field Selection (Sparse Fieldsets)

```
GET /contacts?fields=id,firstName,lastName,email,tags
```

Reduces response size for list views that don't need all fields (e.g., dropdown selectors).

---

## 7. Error Handling

### 7.1 Error Response Format

```typescript
interface ErrorResponse {
  error: {
    code: string;           // Machine-readable error code
    message: string;        // Human-readable message
    details?: ErrorDetail[];  // Field-level errors (validation)
    documentationUrl?: string;  // Link to docs
  };
  meta: {
    requestId: string;
    timestamp: string;
  };
}

interface ErrorDetail {
  field: string;
  message: string;
  code: string;  // 'required', 'invalid_format', 'too_long', etc.
}
```

### 7.2 Error Code Catalog

| HTTP Status | Error Code | Description | Example |
|:--|:--|:--|:--|
| 400 | `VALIDATION_ERROR` | Request body/query validation failed | Missing required field, bad email format |
| 400 | `INVALID_STATE` | Operation not allowed in current state | Editing a completed campaign |
| 401 | `AUTHENTICATION_REQUIRED` | No auth token provided | Missing Authorization header |
| 401 | `TOKEN_EXPIRED` | JWT access token expired | Use refresh endpoint |
| 401 | `INVALID_TOKEN` | Malformed or invalid token | Corrupted JWT |
| 403 | `FORBIDDEN` | Authenticated but not authorized | Agent trying to access Settings |
| 403 | `PLAN_LIMIT_EXCEEDED` | Org exceeded plan limits | Free plan max 1000 contacts |
| 404 | `NOT_FOUND` | Resource does not exist | Invalid contact ID |
| 404 | `ROUTE_NOT_FOUND` | Endpoint does not exist | Typo in URL |
| 409 | `CONFLICT` | Duplicate resource | Contact with same email exists |
| 409 | `MERGE_CONFLICT` | Concurrent modification | Stale ETag on update |
| 413 | `PAYLOAD_TOO_LARGE` | Request body exceeds limit | File upload >10MB |
| 422 | `BUSINESS_RULE_VIOLATION` | Domain rule violated | Deal requires lostReason for Lost stage |
| 429 | `RATE_LIMITED` | Too many requests | Retry after X seconds |
| 500 | `INTERNAL_ERROR` | Unexpected server error | Bug (logged to Sentry) |
| 502 | `EXTERNAL_SERVICE_ERROR` | External API failure | WhatsApp API down |
| 503 | `SERVICE_UNAVAILABLE` | System overloaded | Circuit breaker tripped |

### 7.3 Error Handling Flow

```mermaid
flowchart TD
    Request[Incoming Request] --> Validation{Zod<br/>Validation}
    Validation -->|Invalid| E400[400 VALIDATION_ERROR]
    Validation -->|Valid| Auth{Auth<br/>Guard}
    Auth -->|No Token| E401a[401 AUTHENTICATION_REQUIRED]
    Auth -->|Expired| E401b[401 TOKEN_EXPIRED]
    Auth -->|Valid| RBAC{RBAC<br/>Check}
    RBAC -->|Forbidden| E403[403 FORBIDDEN]
    RBAC -->|OK| Service{Business<br/>Logic}
    Service -->|Not Found| E404[404 NOT_FOUND]
    Service -->|Duplicate| E409[409 CONFLICT]
    Service -->|Rule Violation| E422[422 BUSINESS_RULE_VIOLATION]
    Service -->|External Failure| E502[502 EXTERNAL_SERVICE_ERROR]
    Service -->|Success| Response[200/201/204]
    
    style E400 fill:#f59e0b,color:#fff
    style E401a fill:#ef4444,color:#fff
    style E401b fill:#ef4444,color:#fff
    style E403 fill:#ef4444,color:#fff
    style E404 fill:#6366f1,color:#fff
    style E409 fill:#f97316,color:#fff
    style E422 fill:#f97316,color:#fff
    style E502 fill:#ef4444,color:#fff
    style Response fill:#22c55e,color:#fff
```

---

## 8. Rate Limiting

### 8.1 Rate Limit Tiers

| Plan | Requests/Minute | Requests/Hour | Burst (per second) |
|:--|:--:|:--:|:--:|
| Free | 60 | 1,000 | 5 |
| Starter | 300 | 10,000 | 20 |
| Pro | 600 | 30,000 | 50 |
| Enterprise | 1,200 | 60,000 | 100 |
| API Key | Per-key configuration | — | Per-key |

### 8.2 Rate Limit Implementation

```typescript
// Using Redis sliding window algorithm
@Module({})
class RateLimitModule {
  // Global rate limit
  @UseGuards(RateLimitGuard)
  // Key: org_id + plan tier
  // Window: 1 minute sliding window
  // Response on limit: 429 + Retry-After header
}
```

### 8.3 Special Rate Limits

| Endpoint | Extra Limit | Reason |
|:--|:--|:--|
| `POST /auth/login` | 5/min per IP | Brute-force prevention |
| `POST /auth/forgot-password` | 3/hour per email | Abuse prevention |
| `POST /whatsapp/send` | 50/sec per org | WhatsApp API limit upstream |
| `POST /contacts/import` | 5/hour | Heavy DB operation |
| `POST /campaigns/:id/send-now` | 1/min per campaign | Prevent accidental re-sends |
| `POST /ai/*` | 30/min per org | OpenAI cost control |

---

## 9. Versioning Strategy

### 9.1 URL-Based Versioning

```
https://api.apnastack.com/api/v1/contacts    ← Current
https://api.apnastack.com/api/v2/contacts    ← Future (breaking changes)
```

### 9.2 Versioning Rules

| Rule | Description |
|:--|:--|
| **Non-breaking changes** don't bump version | Adding new fields, new endpoints, new query params |
| **Breaking changes** require new version | Removing fields, changing field types, changing behavior |
| **Support old version for 12 months** | After new version, old version gets security patches only |
| **Deprecation header** | `Sunset: Sat, 01 Mar 2028 00:00:00 GMT` on deprecated versions |

### 9.3 What Counts as Breaking vs Non-Breaking

| Change | Breaking? | Example |
|:--|:--:|:--|
| Add response field | ❌ No | Add `avatarUrl` to Contact response |
| Add optional request field | ❌ No | Add `middleName?` to CreateContact |
| Add new endpoint | ❌ No | Add `GET /contacts/:id/notes` |
| Add query parameter | ❌ No | Add `?source=WHATSAPP` filter |
| Add enum value | ⚠️ Maybe | Add `SMS` to Channel enum |
| Remove response field | ✅ Yes | Remove `fullName` from response |
| Rename field | ✅ Yes | `firstName` → `given_name` |
| Change field type | ✅ Yes | `value: string` → `value: number` |
| Change required/optional | ✅ Yes | `email` optional → required |
| Remove endpoint | ✅ Yes | Delete `GET /contacts/search` |

---

## 10. Webhook Events

### 10.1 Webhook Delivery

```mermaid
sequenceDiagram
    participant System as ApnaStack
    participant Queue as BullMQ
    participant Endpoint as Customer Webhook URL
    
    System->>Queue: Enqueue webhook job
    Queue->>Endpoint: POST https://customer.com/webhook
    Note over Queue,Endpoint: Body + X-ApnaStack-Signature header
    
    alt Success (2xx)
        Endpoint-->>Queue: 200 OK
        Queue->>System: Mark delivered ✅
    else Failure (5xx or timeout)
        Endpoint-->>Queue: 500 Error
        Queue->>Queue: Retry in 10s
        Queue->>Endpoint: Retry #2
        alt Still failing
            Queue->>Queue: Retry in 60s
            Queue->>Endpoint: Retry #3
            Queue->>System: Mark failed ❌ (DLQ)
        end
    end
```

### 10.2 Available Webhook Events

| Category | Event | Payload Summary |
|:--|:--|:--|
| **Contact** | `contact.created` | Full contact object |
| | `contact.updated` | Contact + changed fields |
| | `contact.deleted` | Contact ID |
| **Deal** | `deal.created` | Full deal object |
| | `deal.stage_changed` | Deal + from/to stage |
| | `deal.won` | Deal + value |
| | `deal.lost` | Deal + reason |
| **Conversation** | `conversation.created` | Conversation + channel |
| | `conversation.assigned` | Conversation + assignee |
| | `conversation.resolved` | Conversation + resolver |
| **Message** | `message.received` | Message + contact + channel |
| | `message.sent` | Message + delivery status |
| **Campaign** | `campaign.completed` | Campaign + stats |
| **Workflow** | `workflow.executed` | Workflow + trigger + result |
| | `workflow.failed` | Workflow + error |

### 10.3 Webhook Signature Verification

```typescript
// Customer verifies webhook authenticity:
const crypto = require('crypto');

function verifyWebhook(payload: string, signature: string, secret: string): boolean {
  const expected = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  return `sha256=${expected}` === signature;
}

// Check header: X-ApnaStack-Signature: sha256=abc123...
```

---

## 11. WebSocket API

### 11.1 Connection

```typescript
// Client connection
const socket = io('wss://api.apnastack.com', {
  auth: { token: 'jwt_access_token' },
  transports: ['websocket'],
});

// Server authenticates and joins rooms
socket.on('connect', () => {
  // Auto-joined: org_{orgId}, user_{userId}
  console.log('Connected to real-time updates');
});
```

### 11.2 WebSocket Events

| Direction | Event | Payload | Purpose |
|:--|:--|:--|:--|
| Server → Client | `message:new` | `{ conversationId, message }` | New message in inbox |
| Server → Client | `message:status` | `{ messageId, status }` | Delivery status update |
| Server → Client | `conversation:assigned` | `{ conversationId, assignee }` | Assignment notification |
| Server → Client | `contact:updated` | `{ contactId, fields }` | Contact changed |
| Server → Client | `deal:moved` | `{ dealId, stage }` | Deal stage changed |
| Server → Client | `notification` | `{ title, body, action }` | General notification |
| Client → Server | `typing:start` | `{ conversationId }` | User is typing |
| Client → Server | `typing:stop` | `{ conversationId }` | User stopped typing |
| Client → Server | `presence:ping` | `{}` | Heartbeat (30s) |

---

## 12. Campaign Journey Orchestration (15 endpoints — Phase 10) 🆕

> **Source**: [26_Campaign_Orchestration_Feasibility.md](./26_Campaign_Orchestration_Feasibility.md)

| Method | Endpoint | Description | Role |
|:--|:--|:--|:--:|
| GET | `/journeys` | List campaign journeys (status filter, paginated) | MANAGER+ |
| POST | `/journeys` | Create campaign journey (draft) | MANAGER+ |
| GET | `/journeys/:id` | Get journey detail (nodes, edges, stats) | MANAGER+ |
| PUT | `/journeys/:id` | Update journey (nodes, edges, settings) | MANAGER+ |
| DELETE | `/journeys/:id` | Delete journey (draft only) | ADMIN |
| PUT | `/journeys/:id/activate` | Activate journey (start enrollments) | MANAGER+ |
| PUT | `/journeys/:id/pause` | Pause journey | MANAGER+ |
| PUT | `/journeys/:id/archive` | Archive journey | MANAGER+ |
| GET | `/journeys/:id/enrollments` | List enrollments (status, progress) | MANAGER+ |
| POST | `/journeys/:id/enrollments` | Manually enroll contacts | MANAGER+ |
| DELETE | `/journeys/:id/enrollments/:enrollmentId` | Remove contact from journey | MANAGER+ |
| GET | `/journeys/:id/analytics` | Journey funnel analytics (per-node conversion) | MANAGER+ |
| GET | `/journey-templates` | List pre-built journey templates | AGENT+ |
| POST | `/journey-templates/:id/deploy` | Deploy template as new journey | MANAGER+ |
| POST | `/journeys/:id/optimize` | AI: suggest optimal timing / channel | MANAGER+ |

---

## 📎 Appendix

### A. API Statistics

| Metric | Count |
|:--|:--|
| Total endpoints | **120** |
| GET endpoints | 42 (35%) |
| POST endpoints | 44 (37%) |
| PUT endpoints | 22 (18%) |
| DELETE endpoints | 12 (10%) |
| Webhook events | 15 |
| WebSocket events | 9 |
| Auth-protected | 113 (94%) |
| Public | 7 (6%) |

### B. Cross-Reference

| This Document | Referenced By |
|:--|:--|
| Endpoint Catalog → | Frontend Architecture (API client), Sprint files |
| Auth Flow → | System Architecture (auth module) |
| Error Codes → | Frontend Architecture (error handling UI) |
| Rate Limits → | Infrastructure Design (Redis config) |
| Webhook Events → | Domain Model (domain events), Integration Architecture |
| WebSocket Events → | Frontend Architecture (real-time updates) |

---

> **Document Status**: Draft v1.0  
> **Interview Focal Points**: REST design principles, RBAC model, cursor pagination, error handling, rate limiting, webhook reliability  
> **Feeds Into**: `06_Frontend_Architecture.md`, `09_Integration_Architecture.md`, Sprint implementation files
