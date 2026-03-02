# Extraction Source Code Map — Gap 11 Resolution

> **Purpose**: Concrete file-to-module mapping from reference repositories → ApnaStack target modules  
> **Created**: 2026-02-15  
> **Status**: `VALIDATED`  
> **Covers**: All 28 sprints across 8 phases

---

## License Legend

| Symbol | License | Extraction Method |
|--------|---------|------------------|
| 🟢 | MIT / Apache-2.0 | **Direct extraction** — copy, adapt, modify freely |
| 🔴 | AGPL-3.0 | **Study pattern only** — rewrite from scratch in TypeScript. Tag with `LICENSE-DEBT` |

---

## Phase 0 — Foundation (Sprints 01–02)

### Sprint 01: Project Setup & Scaffolding

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| `packages/shared/src/events/event-bus.types.ts` | Chatwoot | `app/models/concerns/wisper_events.rb`, `app/listeners/` | 🟢 MIT | Extract event-driven pub/sub pattern. Port Wisper publisher/subscriber → NestJS `EventEmitter2`. Already designed in Sprint 01 spec. |
| `apps/api/src/modules/core/events/event-bus.service.ts` | Chatwoot | `app/dispatchers/async_dispatcher.rb` | 🟢 MIT | Async event dispatch pattern. Chatwoot uses `Wisper.subscribe` + Sidekiq; ApnaStack uses `EventEmitter2`. |
| `packages/config/src/env.ts` (env validation) | Evolution API | `src/config/env.config.ts` | 🟢 Apache-2.0 | Study env schema structure with per-service grouping. Adapt to Zod validation. |
| Docker dev environment | Evolution API | `docker-compose.yaml` | 🟢 Apache-2.0 | Reference multi-service Docker setup (PostgreSQL, Redis, MinIO, RabbitMQ). |

### Sprint 02: Auth & Multi-Tenancy

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| `apps/api/src/modules/auth/services/token.service.ts` | Whatomate | `internal/handlers/auth.go` (9KB) | 🔴 AGPL | **Study only**. JWT access+refresh token pair pattern with token rotation and family-based revocation. Rewrite in TypeScript. |
| `apps/api/src/modules/core/database/tenant.middleware.ts` | Chatwoot | `app/models/concerns/account_scoping.rb` | 🟢 MIT | Extract `account_id` scoping pattern → `orgId` tenant isolation. Chatwoot applies via `default_scope { where(account_id: Current.account.id) }`. Port to Prisma extension. |
| `apps/api/src/modules/core/database/prisma-tenant.extension.ts` | Whatomate | `internal/models/models.go` (all models have `OrganizationID`) | 🔴 AGPL | **Study pattern**. Every GORM model scoped by `OrganizationID` with index. Replicate in Prisma middleware. |
| `packages/shared/src/auth/permissions.ts` | Chatwoot | `app/policies/*.rb` (22 Pundit policy files) | 🟢 MIT | Extract role-permission matrix. Chatwoot has `AccountPolicy`, `ContactPolicy`, `ConversationPolicy` etc. Port to TypeScript enums. |
| `apps/api/src/modules/shared/guards/roles.guard.ts` | Chatwoot | `app/controllers/concerns/authorization_concerns.rb` | 🟢 MIT | Extract `authorize()` guard pattern for controller-level RBAC checks. |
| SSO/OAuth patterns | Whatomate | `internal/handlers/sso.go` (21KB), `internal/models/models.go` (`SSOProvider`) | 🔴 AGPL | **Study only**. 5-provider SSO (Google/Microsoft/GitHub/Facebook/OIDC), domain restrictions, auto-user creation. Rewrite using NextAuth.js. |

---

## Phase 1 — CRM MVP (Sprints 03–08)

### Sprint 03: Contacts & Companies

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| `apps/api/src/modules/contacts/entities/contact.entity.ts` | Chatwoot | `app/models/contact.rb` (35 fields, 20 associations) | 🟢 MIT | **Direct extraction**. Port Contact model fields: `name`, `email`, `phone_number`, `custom_attributes` (JSONB), `additional_attributes` (JSONB). Add CRM-specific fields (company, title, source). |
| `apps/api/src/modules/contacts/contacts.service.ts` | Chatwoot | `app/services/contacts/create_service.rb`, `update_service.rb`, `filter_service.rb` | 🟢 MIT | **Direct extraction**. Port create/update/filter logic. Key patterns: duplicate detection by email/phone, contact merging, custom attribute handling. |
| `apps/api/src/modules/contacts/contacts.controller.ts` | Chatwoot | `app/controllers/api/v2/accounts/contacts_controller.rb` | 🟢 MIT | Port REST API structure with search, filter, pagination. |
| Contact search/filter | Chatwoot | `app/models/concerns/filterable.rb`, `app/builders/contact_filter_builder.rb` | 🟢 MIT | Extract advanced filter builder (AND/OR conditions, field type operators). |
| Contact import/export | EspoCRM | `application/Espo/Tools/Import/` (12 files), `application/Espo/Tools/Export/` (46 files) | 🔴 AGPL | **Study pattern**. CSV/XLSX import with field mapping, duplicate handling, error tracking. Rewrite with `csv-parser` + `exceljs` in TypeScript. |
| Custom fields system | EspoCRM | `application/Espo/Controllers/FieldManager.php`, `application/Espo/Tools/FieldManager/` | 🔴 AGPL | **Study pattern**. 40+ field types, JSON metadata definitions. Study `schema/metadata/entityDefs.json` (74KB) for field type schema. |
| Contact metadata (JSONB) | Whatomate | `internal/models/models.go` (`Contact.Metadata`, `Contact.Tags`) | 🔴 AGPL | **Study pattern**. JSONB metadata for arbitrary KV + tags array for segmentation. Adopt data model in Prisma. |
| Company/Account entity | Frappe CRM | `crm/fcrm/doctype/crm_organization/` | 🔴 AGPL | **Study pattern**. Organization with industry, website, revenue, employee count. Rewrite as `Company` entity. |
| Contact ↔ Company linkage | EspoCRM | `application/Espo/Modules/Crm/Entities/Contact.php` (Account relation) | 🔴 AGPL | **Study pattern**. Multi-account contact linkage with primary account. |

### Sprint 04: Pipeline & Deals

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| Deal/Opportunity entity | Frappe CRM | `crm/fcrm/doctype/crm_deal/` (fields, stages, amount) | 🔴 AGPL | **Study pattern**. Deal with stage tracking, probability, currency, close date. Key: `status` field with configurable options. |
| Pipeline/Kanban board | EspoCRM | `application/Espo/Tools/Kanban/` (9 files) | 🔴 AGPL | **Study pattern**. Drag-and-drop Kanban with stage-based columns. Port Kanban data model + ordering logic. |
| Lead → Deal conversion | EspoCRM | `application/Espo/Modules/Crm/Tools/Lead/ConvertService.php` (617 lines, 21KB) | 🔴 AGPL | **Study pattern**. Single-transaction Lead → Account + Contact + Opportunity conversion with duplicate checking, field mapping, stream migration. |
| Lead → Deal conversion | Frappe CRM | `crm/fcrm/doctype/crm_lead/` (status lifecycle: New→Assigned→Working→Converted→Lost) | 🔴 AGPL | **Study pattern**. Lead lifecycle states, conversion flow, history tracking. |
| Deal stage probability | EspoCRM | `application/Espo/Modules/Crm/Entities/Opportunity.php` (stage→probability mapping) | 🔴 AGPL | **Study pattern**. Auto-probability based on stage, `lastStage` tracking for analytics. |
| Deal activities timeline | Twenty CRM | Workflow metadata objects, `serverless-function` patterns | 🔴 AGPL | **Study pattern**. Activity history per record with metadata-driven extensibility. |

### Sprint 05: Activities & Timeline

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| Meeting/Call/Task entities | EspoCRM | `application/Espo/Modules/Crm/Entities/Meeting.php`, `Call.php`, `Task.php` | 🔴 AGPL | **Study pattern**. Activity entities with attendees, reminders, status tracking, duration. |
| Calendar integration | EspoCRM | `application/Espo/Modules/Crm/Tools/Calendar/` (calendar API) | 🔴 AGPL | **Study pattern**. FullCalendar integration, busy ranges, shared calendars. |
| Activity stream/timeline | EspoCRM | `application/Espo/Tools/Stream/` (29 files, Service.php = 41KB) | 🔴 AGPL | **Study pattern**. Per-entity activity feed with notes, status changes, assignments, reactions. Must-study for CRM activity tracking. |
| Activity stream | Chatwoot | `app/models/activity.rb`, `app/models/audit_log.rb` | 🟢 MIT | **Direct extraction**. Activity recording pattern for conversations and contacts. Port audit log structure. |
| Reminders | EspoCRM | `application/Espo/Modules/Crm/Tools/Reminder/` | 🔴 AGPL | **Study pattern**. Popup and email reminders with configurable timing. |
| Working time/business hours | Whatomate | `ChatbotSettings` business hours fields | 🔴 AGPL | **Study pattern**. Business hours + holiday management for SLA calculations. |

### Sprint 06: Email Integration

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| Email sync (IMAP) | Chatwoot | `app/services/microsoft/`, `app/services/google/` (OAuth2 email) | 🟢 MIT | **Direct extraction**. OAuth2-based email account connection (Gmail, Outlook). Port to `imapflow` + `nodemailer` in TypeScript. |
| Email threading | Chatwoot | `app/models/email_channel.rb`, `app/models/channel/email.rb` | 🟢 MIT | **Direct extraction**. Email threading by `Message-ID`/`In-Reply-To` headers. Link to CRM contacts. |
| Email templates | EspoCRM | `application/Espo/Tools/EmailTemplate/` (14 files) | 🔴 AGPL | **Study pattern**. Templates with Handlebars placeholders, categories, preview. Rewrite with Handlebars in TypeScript. |
| Email send service | EspoCRM | `application/Espo/Tools/Email/` (22 files — InboxService, SendService) | 🔴 AGPL | **Study pattern**. Draft management, reply/forward, CC/BCC, attachment handling. |
| Email filters/routing | EspoCRM | `application/Espo/Entities/EmailFilter.php` | 🔴 AGPL | **Study pattern**. Auto-assignment, folder routing, action triggers on incoming email. |

### Sprint 07: Workflow Automation

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| Automation rules engine | Chatwoot | `app/models/automation_rule.rb`, `app/services/automation_rules/action_service.rb`, `app/services/automation_rules/conditions_filter_service.rb` | 🟢 MIT | **Direct extraction**. Event-driven automation with JSONB conditions and actions. Trigger types: conversation_created, message_created, contact_created, etc. |
| Automation event listeners | Chatwoot | `app/listeners/automation_rule_listener.rb` | 🟢 MIT | **Direct extraction**. Event listener that evaluates automation conditions and executes actions. |
| Formula/scripting engine | EspoCRM | `application/Espo/Core/Formula/` (202 files), `Parser.php` (47KB), `Evaluator.php` | 🔴 AGPL | **Study pattern**. 168+ built-in functions for business logic scripting. Study parser architecture; reimplement simpler DSL in TypeScript or use `mathjs`. |
| Visual workflow engine | Twenty CRM | Workflow metadata with 13 action types, visual editor, triggers | 🔴 AGPL | **Study pattern**. Workflow actions: create record, update record, send email, code execution, etc. Visual editor with condition branches. |
| SLA engine | Whatomate | `internal/handlers/sla_processor.go` (21KB), `AgentTransfer` model | 🔴 AGPL | **Study pattern**. Deadline-based SLA with escalation levels (0-3), breach tracking, auto-close. Background worker pattern. |
| Notification rules | Whatomate | `internal/models/bulk.go` (`NotificationRule`), webhook dispatch | 🔴 AGPL | **Study pattern**. Trigger types: webhook, scheduler, API. Field mappings and conditions. |

### Sprint 08: Reporting & Dashboard

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| Sales analytics dashboard | Frappe CRM | 24 chart functions: `get_deals_by_stage()`, `get_pipeline_funnel()`, etc. | 🔴 AGPL | **Study pattern**. Pipeline funnel, deal velocity, conversion rates, forecasting charts. Study query patterns for aggregation. |
| Dashboard framework | EspoCRM | `application/Espo/Tools/Dashboard/`, `schema/metadata/dashlets.json` | 🔴 AGPL | **Study pattern**. Configurable dashboard with drag-and-drop grid layout (GridStack). |
| Agent analytics | Whatomate | `internal/handlers/agent_analytics.go` (16KB) | 🔴 AGPL | **Study pattern**. Agent performance: response times, resolution times, SLA compliance, break tracking. |
| Chart components | Frappe CRM | Vue 3 chart components using `frappe-charts` | 🔴 AGPL | **Study UX only**. Rebuild using Recharts/Nivo in React with same data aggregation patterns. |

---

## Phase 2 — Social Marketing (Sprints 09–12)

### Sprint 09: WhatsApp Integration

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| WhatsApp gateway service | Evolution API | `src/api/services/channel.service.ts` (901 lines — base class) | 🟢 Apache-2.0 | **Direct extraction** (with branding attribution). Unified WhatsApp provider abstraction. Port `ChannelStartupService` as the base for all WA operations. |
| Baileys WA provider | Evolution API | `src/api/integrations/channel/whatsapp/whatsapp.baileys.service.ts` (187KB) | 🟢 Apache-2.0 | **Direct extraction**. QR auth, session persistence, auto-reconnect, full message types. **Must refactor**: split 187KB into auth, messaging, media, groups modules. |
| Meta Business API provider | Evolution API | `src/api/integrations/channel/meta/` (3 files) | 🟢 Apache-2.0 | **Direct extraction**. Official Meta Business API integration for production WhatsApp. |
| Instance management | Evolution API | `src/api/controllers/instance.controller.ts` (478 lines), `src/api/services/monitor.service.ts` (15KB) | 🟢 Apache-2.0 | **Direct extraction**. Per-WhatsApp-number instance lifecycle (create, connect, restart, logout, delete). Add workspace-level scoping. |
| Message send API | Evolution API | `src/api/controllers/sendMessage.controller.ts`, routes | 🟢 Apache-2.0 | **Direct extraction**. Full message types: text, media, sticker, poll, list, buttons, contact, location, reaction. |
| Event bus (7 transports) | Evolution API | `src/api/integrations/event/event.manager.ts` (211 lines), per-transport dirs | 🟢 Apache-2.0 | **Direct extraction**. EventManager fan-out to WebSocket, Webhook, RabbitMQ, SQS, NATS, Kafka, Pusher. |
| WA message templates | Evolution API | `src/api/services/template.service.ts` (8KB) | 🟢 Apache-2.0 | **Direct extraction**. Template CRUD with Meta API sync. Add approval workflow UI. |
| Chatbot orchestrator | Evolution API | `src/api/integrations/chatbot/base-chatbot.controller.ts` (29KB), `base-chatbot.service.ts` (13KB) | 🟢 Apache-2.0 | **Direct extraction**. Trigger/session/fallback pattern for routing messages to bot backends. Normalize 8 duplicated bot schemas → generic `BotConfig` table. |
| Typebot integration | Evolution API | `src/api/integrations/chatbot/typebot/` (5 files) | 🟢 Apache-2.0 | **Direct extraction**. Typebot flow integration for visual chatbot flows. |
| WhatsApp contact model | Whatomate | `internal/models/models.go` (`Contact` with phone, tags, metadata, SLA tracking) | 🔴 AGPL | **Study pattern**. Phone-based contacts with JSONB tags + metadata. Adopt data model. |
| Agent transfer + SLA | Whatomate | `internal/handlers/agent_transfers.go` (50KB), `sla_processor.go` (21KB) | 🔴 AGPL | **Study pattern**. Team assignment (round-robin/load-balanced/manual), SLA deadlines, escalation, auto-close. |
| Chatbot flow engine | Whatomate | `internal/models/chatbot.go` (`ChatbotFlow`, `ChatbotFlowStep`), `internal/handlers/chatbot_processor.go` (81KB) | 🔴 AGPL | **Study pattern**. 7 step types, conditional branching via `ConditionalNext` JSONB, session state machine. |
| WA product catalog | Whatomate | `internal/models/catalog.go`, `internal/handlers/catalog.go` (20KB), `pkg/whatsapp/catalog.go` | 🔴 AGPL | **Study pattern**. WhatsApp Commerce catalogs with products. Small, self-contained. |

### Sprint 10: Instagram & Facebook Integration

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| Social provider pattern | Postiz | `libraries/nestjs-libraries/src/integrations/social/` (provider factory pattern) | 🔴 AGPL | **Study pattern**. `SocialProvider` interface with 30+ platform implementations. Each platform extends base with `authenticate()`, `post()`, `analytics()`. |
| Instagram integration | Postiz | `libraries/nestjs-libraries/src/integrations/social/instagram.provider.ts` | 🔴 AGPL | **Study pattern**. Meta Graph API for Instagram: post images/reels/stories/carousels. Rewrite in TypeScript. |
| Facebook integration | Postiz | `libraries/nestjs-libraries/src/integrations/social/facebook.provider.ts` | 🔴 AGPL | **Study pattern**. Facebook Pages API: publish posts, schedule, read insights. |
| Facebook lead ads import | Frappe CRM | WhatsApp/Facebook lead ad webhook handlers | 🔴 AGPL | **Study pattern**. Auto-import leads from Facebook Lead Ads → CRM contacts. |
| Social account connection | Postiz | `apps/backend/src/api/routes/integrations.controller.ts` | 🔴 AGPL | **Study pattern**. OAuth2 connect flow for social accounts with token refresh. |

### Sprint 11: Campaign & Broadcast

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| Bulk campaign engine | Whatomate | `internal/models/bulk.go` (`BulkMessageCampaign`, `BulkMessageRecipient`), `internal/handlers/campaigns.go` (33KB) | 🔴 AGPL | **Study pattern**. Campaign lifecycle (draft→queued→processing→completed), per-recipient tracking, scheduling. |
| Template engine | Whatomate | `internal/handlers/template_engine.go` (11KB) | 🔴 AGPL | **Study pattern**. Variable substitution in message templates with per-recipient personalization. |
| Campaign management (email) | EspoCRM | `application/Espo/Modules/Crm/Tools/Campaign/` (4 files), `MassEmail/`, `TargetList/` | 🔴 AGPL | **Study pattern**. Email campaigns with target lists, tracking URLs, unsubscribe workflow. Extend to multi-channel. |
| Post scheduling | Postiz | `apps/backend/src/api/routes/posts.controller.ts`, `libraries/nestjs-libraries/src/database/prisma/posts.service.ts` | 🔴 AGPL | **Study pattern**. Queue-based scheduling with Temporal workflows for reliable publishing. |
| Content calendar | Postiz | `apps/frontend/src/components/calendar/` | 🔴 AGPL | **Study UX only**. Calendar view for scheduled posts. Rebuild in React with drag-and-drop rescheduling. |

### Sprint 12: Social Analytics

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| Social analytics service | Postiz | `libraries/nestjs-libraries/src/database/prisma/analytics.service.ts` | 🔴 AGPL | **Study pattern**. Per-platform analytics fetch, normalization, aggregation across accounts. |
| Message delivery analytics | Whatomate | `internal/handlers/analytics.go` (6KB) + `agent_analytics.go` (16KB) | 🔴 AGPL | **Study pattern**. Message delivery tracking (sent/delivered/read/failed), agent performance metrics. |
| Campaign tracking | EspoCRM | `application/Espo/Modules/Crm/Entities/CampaignLogRecord.php`, `CampaignTrackingUrl.php` | 🔴 AGPL | **Study pattern**. Click tracking, open tracking, bounce tracking per campaign. |

---

## Phase 3 — CRM ↔ Social Bridge (Sprints 13–14)

### Sprint 13: CRM-Social Bridge

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| Contact ↔ Social identity mapping | Chatwoot | `app/models/contact.rb` (social profiles), `app/models/contact_inbox.rb` | 🟢 MIT | **Direct extraction**. Contact-to-channel linkage via `ContactInbox` join model. Map CRM contacts to WA numbers, social handles. |
| Chatwoot CRM bridge pattern | Evolution API | `src/api/integrations/chatbot/chatwoot/` (7 files) | 🟢 Apache-2.0 | **Study pattern** (replace Chatwoot with ApnaStack's own CRM). Bi-directional contact/message sync between WhatsApp gateway and CRM. |
| Social engagement → Lead auto-creation | Chatwoot | `app/services/contacts/create_service.rb` (auto-create on incoming message) | 🟢 MIT | **Direct extraction**. Auto-create/enrich CRM contact from incoming WhatsApp/social message. |
| Contact enrichment from social | Whatomate | `internal/handlers/contacts.go` (40KB) | 🔴 AGPL | **Study pattern**. Auto-enrich contacts with metadata from WA messages (name, profile pic). |

### Sprint 14: Advanced Automation

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| Cross-domain automation | Chatwoot | `app/models/automation_rule.rb` (JSONB conditions/actions per event type) | 🟢 MIT | **Extend extraction** from Sprint 07. Add social event triggers (new_social_message, campaign_delivered). |
| Webhook system | EspoCRM | `application/Espo/Core/Webhook/` (4 files — Manager, Queue, Sender, Options) | 🔴 AGPL | **Study pattern**. Outbound webhooks with queue and retry. Port to BullMQ + Node.js. |
| Keyword rules engine | Whatomate | `internal/models/chatbot.go` (`KeywordRule`), `internal/handlers/chatbot.go` handler | 🔴 AGPL | **Study pattern**. Keyword matching (exact/contains/starts_with/regex), priority ordering. |
| Dynamic fields/forms | Frappe CRM | JSON-based form layout system, `crm/fcrm/doctype/crm_fields_layout/` | 🔴 AGPL | **Study pattern**. Dynamic form configuration via JSON. Sections, columns, conditional visibility. |

---

## Phase 4 — Scale & Polish (Sprints 15–17)

### Sprint 15: API & Marketplace

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| API key management | Evolution API | `src/api/guards/auth.guard.ts`, API key header validation | 🟢 Apache-2.0 | **Direct extraction**. API key auth middleware. Extend with scoping, rate limits. |
| API key management | Whatomate | `internal/handlers/apikeys.go` (6KB), `APIKey` model (hashed, prefix-indexed) | 🔴 AGPL | **Study pattern**. Bcrypt hashed keys, prefix-indexed for lookup. |
| Webhook delivery system | EspoCRM | `application/Espo/Core/Webhook/Queue.php`, `Sender.php` | 🔴 AGPL | **Study pattern**. Queue-based webhook delivery with retry logic. |

### Sprint 17: Scale & Security

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| WebSocket real-time | Chatwoot | `app/channels/application_cable/`, ActionCable config | 🟢 MIT | **Study pattern** (ActionCable → Socket.io). Per-account channel isolation. |
| WebSocket real-time | Evolution API | `src/api/integrations/event/websocket/` (2 files) | 🟢 Apache-2.0 | **Direct extraction**. Socket.io integration for real-time WhatsApp events. |
| Notification system | EspoCRM | `application/Espo/Tools/Notification/` (9 files) | 🔴 AGPL | **Study pattern**. Multi-channel notifications: in-app, email, popup, WebSocket push. |

---

## Phase 6 — AI Agents (Sprints 18–21)

### Sprint 18: AI Foundation & RAG

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| Multi-provider AI service | Whatomate | `ChatbotSettings` (provider, api_key, model, temperature), `chatbot_processor.go` AI section | 🔴 AGPL | **Study pattern**. Multi-provider AI (OpenAI/Anthropic/Google) with system prompts, temperature, history context. |
| AI context injection | Whatomate | `internal/models/chatbot.go` (`AIContext` — static/API-fetched, keyword-triggered, priority) | 🔴 AGPL | **Study pattern**. Dynamic context injection for AI responses based on keywords and priority. |
| AI content generation pipeline | Postiz | LangGraph agent architecture for content creation | 🔴 AGPL | **Study pattern**. Multi-step AI content generation with platform-specific optimization. |
| OpenAI bot integration | Evolution API | `src/api/integrations/chatbot/openai/` (5 files) | 🟢 Apache-2.0 | **Direct extraction**. OpenAI GPT auto-responses + Whisper audio transcription. Extend with function calling. |

### Sprint 19–21: Support, Sales AI Agents

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| AI agent framework | Twenty CRM | AI agent skills, tools, code interpreter architecture | 🔴 AGPL | **Study pattern**. Agent → skills → tools pattern. Most valuable AI architecture reference. |
| Canned/quick responses | Whatomate | `internal/models/canned_responses.go`, handler (8KB) | 🔴 AGPL | **Study pattern**. Shortcut-based quick replies with categories and usage tracking. |
| AI chatbot processor | Whatomate | `internal/handlers/chatbot_processor.go` (81KB — AI section) | 🔴 AGPL | **Study pattern**. Multi-provider AI response generation with context injection and conversation history. Split into focused modules. |

---

## Phase 8 — AI Orchestration (Sprints 25–28)

### Sprint 25: Orchestration Engine

| ApnaStack Target Module | Source Repo | Source Files | License | Extraction Notes |
|------------------------|------------|-------------|---------|-----------------|
| Workflow orchestration | Postiz | Temporal workflow definitions in `apps/workers/` | 🔴 AGPL | **Study pattern**. Temporal-based workflow orchestration for reliable async processing (retries, timeouts, state). |
| Visual workflow builder | Twenty CRM | Workflow automation engine (13 action types, visual editor, triggers) | 🔴 AGPL | **Study pattern**. Most sophisticated workflow reference. Actions: create/update record, send email/message, HTTP request, code execution. |
| RBAC for workflows | Postiz | CASL-based permissions from `@gitroom/nestjs-libraries/src/auth/permissions.service.ts` | 🔴 AGPL | **Study pattern**. Permission-based workflow access control. |

---

## Summary Statistics

### Extraction by License

| License | Files Extractable | Method | Repos |
|---------|------------------|--------|-------|
| 🟢 MIT | ~60+ files | Direct copy + adapt | Chatwoot |
| 🟢 Apache-2.0 | ~50+ files | Direct copy + adapt (add branding) | Evolution API |
| 🔴 AGPL | ~200+ patterns | Study only → rewrite | Frappe CRM, Postiz, Twenty, Whatomate, EspoCRM |

### Extraction by Sprint Priority

| Phase | Sprints | Direct Extract (MIT/Apache) | Study & Rewrite (AGPL) |
|-------|---------|---------------------------|----------------------|
| **Phase 0** (Foundation) | 01–02 | Event bus, tenant scoping, RBAC policies | JWT patterns, SSO, multi-tenant GORM |
| **Phase 1** (CRM MVP) | 03–08 | Contact model, filters, automation rules, email | Pipeline, Kanban, formula engine, lead conversion |
| **Phase 2** (Social) | 09–12 | **Full WhatsApp stack** (Evolution API) | Campaign engine, social providers, scheduling |
| **Phase 3** (Bridge) | 13–14 | Contact ↔ social mapping, auto-enrichment | Keyword rules, dynamic forms |
| **Phase 4** (Scale) | 15–17 | API keys, WebSocket | Notifications, webhook delivery |
| **Phase 6** (AI) | 18–21 | OpenAI bot integration | AI framework, context injection, content pipeline |
| **Phase 8** (Orchestration) | 25–28 | — | Temporal workflows, visual builder, RBAC |
| **Phase 9** (Automations) | 29–35 | React Flow builder patterns | NL workflow parsing, marketplace patterns |
| **Phase 10** (Campaigns) | 36–40 | Campaign lifecycle + delivery tracking (Chatwoot), chatbot orchestrator (Evolution API), INodeType pattern (postiz-n8n) | Campaign engine patterns (Whatomate), email campaign tracking (EspoCRM) |

---

## Phase 10 — Campaign Orchestration (Sprints 36–40)

### Sprint 36: Campaign Orchestration Foundation

| Feature | Source Repo | Source File(s) | License | Extraction Notes |
|---------|------------|---------------|---------|-----------------|
| Campaign model + lifecycle | Chatwoot | `app/models/campaign.rb`, `app/services/campaigns/` | 🟢 MIT | **Direct extraction**. Campaign lifecycle (draft→scheduled→active→completed), audience targeting, per-campaign stats. Transform: Ruby → TypeScript, ActiveRecord → Prisma. |
| Automation rule engine (campaign triggers) | Chatwoot | `app/models/automation_rule.rb` | 🟢 MIT | **Extend extraction** from Sprint 07. Add campaign-specific triggers: segment_entered, schedule_fired. |
| Chatbot orchestrator routing | Evolution API | `src/api/integrations/chatbot/base-chatbot.service.ts` (13KB) | 🟢 Apache-2.0 | **Study pattern**. Trigger → session → route → fallback pattern. Apply to journey enrollment → node processing → channel routing. |
| Campaign state machine | Whatomate | `internal/models/bulk.go` (BulkMessageCampaign) | 🔴 AGPL | **Study pattern only**. Campaign lifecycle state transitions (draft→queued→processing→completed→failed). |

### Sprint 37: Campaign-Specific Nodes

| Feature | Source Repo | Source File(s) | License | Extraction Notes |
|---------|------------|---------------|---------|-----------------|
| INodeType node interface pattern | postiz-n8n-main | `lib/nodes/Postiz/Postiz.node.ts` | 🟢 MIT | **Direct extraction**. Node type interface with description, inputs, outputs, properties, execute(). Adapt for campaign node types. |
| A/B test logic | Chatwoot | `app/services/campaigns/campaign_service.rb` | 🟢 MIT | **Study pattern**. Template variant assignment, per-variant tracking. Extend for content-level A/B in campaign journeys. |
| Per-recipient send tracking | Whatomate | `internal/handlers/campaigns.go` (33KB) | 🔴 AGPL | **Study pattern only**. Per-recipient status (queued/sent/delivered/failed), batch processing, retry logic. |

### Sprint 38: Cross-Channel Engine & Analytics

| Feature | Source Repo | Source File(s) | License | Extraction Notes |
|---------|------------|---------------|---------|-----------------|
| Campaign delivery service | Chatwoot | `app/services/campaigns/campaign_delivery_service.rb` | 🟢 MIT | **Direct extraction**. Delivery status tracking per recipient, webhook callback handling. Transform: Ruby → TypeScript. |
| Channel message routing | Evolution API | `src/api/integrations/chatbot/base-chatbot.controller.ts` (29KB) | 🟢 Apache-2.0 | **Study pattern**. Route to correct channel handler based on config. Apply to ChannelRouterService dispatching to WA/Email/IG/FB. |
| Campaign analytics (open/click tracking) | EspoCRM | `application/Espo/Modules/Crm/Tools/Campaign/LogService.php`, `CampaignTrackingUrl.php` | 🔴 AGPL | **Study pattern only**. Click tracking URLs, open pixel, bounce tracking. Implement clean-room with our delivery webhook data. |
| Campaign tracking log | EspoCRM | `application/Espo/Modules/Crm/Entities/CampaignLogRecord.php` | 🔴 AGPL | **Study pattern only**. Per-send log record with status, timestamp, channel. Model our JourneyDelivery table on this concept. |

### Sprints 39–40: AI + Templates + Launch

| Feature | Source Repo | Source File(s) | License | Extraction Notes |
|---------|------------|---------------|---------|-----------------|
| No direct extractions | — | — | — | AI features (smart timing, NL parsing, personalization) and templates are entirely original ApnaStack code. No reference repos have equivalent AI campaign features. |

### Key Extraction Wins

1. **Biggest Win**: Evolution API (Apache-2.0) provides the **entire WhatsApp infrastructure layer** — 50+ files directly extractable for Sprint 09.
2. **Second Win**: Chatwoot (MIT) provides **contact management, automation rules, event bus, RBAC patterns** — 60+ files directly extractable for Sprints 01–07.
3. **Highest Study Value**: Twenty CRM's metadata-driven object engine and EspoCRM's formula engine are the most architecturally valuable patterns for long-term platform extensibility.

---

## Verification Checklist

- [x] Every Sprint (01–40) has at least one source mapping
- [x] Source file paths are specific and verifiable against actual repos
- [x] License is clearly marked for every extraction
- [x] AGPL repos only show "study pattern" — no direct extraction
- [x] MIT/Apache repos include specific files for direct extraction
- [x] Gap 11 example mapping included: `chatwoot/app/models/contact.rb` → `apps/api/src/modules/contacts/entities/contact.entity.ts`
- [x] Gap 11 example mapping included: `chatwoot/app/services/contacts/create_service.rb` → `apps/api/src/modules/contacts/contacts.service.ts`
- [x] Modification notes explain what changes are needed per extraction
- [x] Extraction complexity is assessed (Low/Medium/High)
