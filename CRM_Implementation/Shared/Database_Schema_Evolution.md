# Database Schema Evolution Log

> **Purpose**: Track every Prisma schema change per sprint for migration history and rollback reference  
> **Format**: Append new sprint entries as migrations are created

---

## Sprint 01 — Project Setup
- Initial Prisma schema created
- Base models: `User`, `Organization`, `OrgMember`
- Enums: `UserRole`

## Sprint 02 — Auth & Multi-Tenancy
- Added `RefreshToken` model
- Added `Invitation` model
- Added RLS helper columns (`org_id` on all tables)
- Enums: `InvitationStatus`

## Sprint 03 — Contacts & Companies
- Added `Contact`, `Company`, `Tag`, `ContactTag` models
- Added `CustomField`, `CustomFieldValue` models
- Added `ImportJob` model
- Enums: `ContactType`, `ContactSource`

## Sprint 04 — Pipeline & Deals
- Added `Pipeline`, `PipelineStage`, `Deal` models
- Added `DealProduct` model
- Enums: `DealStatus`

## Sprint 05 — Activities & Timeline
- Added `Activity` model (calls, tasks, meetings, notes)
- Added `EmailAccount`, `EmailMessage` models
- Enums: `ActivityType`, `ActivityStatus`

## Sprint 06 — Email Integration
- Extended `EmailAccount` with IMAP/SMTP settings
- Added `EmailThread`, `EmailAttachment` models
- Added `EmailTemplate` model

## Sprint 07 — Workflow Automation
- Added `Workflow`, `WorkflowExecution`, `WorkflowExecutionLog` models
- Added cron-based `WorkflowSchedule`
- Enums: `WorkflowStatus`, `TriggerType`

## Sprint 08 — Reporting & Dashboard
- Added `Report`, `SavedReport`, `ScheduledReport` models
- Added `DashboardWidget`, `DashboardLayout` models

## Sprint 09 — WhatsApp Integration
- Added `SocialAccount` model (channel: WHATSAPP)
- Added `Conversation`, `Message` models
- Added `MessageTemplate`, `ChatbotFlow`, `ChatbotStep` models
- Enums: `Channel`, `ConversationStatus`, `MessageDirection`, `MessageStatus`

## Sprint 10 — Instagram & Facebook
- Extended `SocialAccount` for INSTAGRAM, FACEBOOK channels
- Added `SocialPost` model (publishing)
- Extended `Conversation` for multi-channel

## Sprint 11 — Campaigns & Broadcasts
- Added `Campaign`, `CampaignRecipient`, `AudienceSegment` models
- Added `ABTestVariant`, `DripStep` models
- Enums: `CampaignType`, `CampaignStatus`

## Sprint 12 — Social Analytics
- Added `SocialMetricSnapshot`, `CampaignMetric` models
- Added `ReportWidget` for dashboard customization

## Sprint 13 — CRM-Social Bridge
- Added `ContactIdentity` model (cross-channel identity resolution)
- Added `LeadScoringRule` model
- Added `WebForm`, `WebFormSubmission` models
- Added `NotificationPreference`, `EscalationRule` models
- Extended `Contact` with `leadScore`, `leadGrade`, `scoreUpdatedAt`
- Enums: `ScoreCategory`

## Sprint 14 — Advanced Automation & AI
- Added `AIUsageLog` model
- Added `KnowledgeBase`, `KBArticle` models (with pgvector embedding)
- Added `AutomationTemplate` model

## Sprint 15 — API & Marketplace
- Added `ApiKey`, `ApiRequestLog` models
- Added `Webhook`, `WebhookDelivery` models
- Added `OAuthApp`, `OAuthToken` models
- Added `IntegrationApp`, `IntegrationInstall` models
- Enums: `DeliveryStatus`, `ConnectionType`, `IntegrationStatus`

## Sprint 16 — Mobile PWA
- Added `PushSubscription` model
- PWA manifest, service worker (no schema changes beyond push)

## Sprint 17 — Scale & Security
- Added 20+ composite indexes (performance)
- Added PII encryption middleware (no schema change — handled at app layer)
- Added RLS policies (PostgreSQL level)
- Added `AuditLog` model (GDPR compliance)
- Added consent fields to `Contact` (`marketingConsent`, `whatsappOptIn`, `dataProcessingConsent`)

---

> **Total Models**: ~45+ across 17 sprints  
> **Migration Strategy**: `npx prisma migrate dev` per sprint, `npx prisma migrate deploy` in CI
