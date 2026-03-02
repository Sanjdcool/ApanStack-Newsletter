# 04 — Database Design

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Database**: PostgreSQL 16 + pgvector + Row-Level Security  
> **ORM**: Prisma  
> **Status**: Draft  
> **Prerequisite**: [16_Domain_Model](./16_Domain_Model_Glossary.md), [03_System_Architecture](./03_System_Architecture.md)

---

## Table of Contents

1. [Database Architecture](#1-database-architecture)
2. [Entity-Relationship Diagrams](#2-entity-relationship-diagrams)
3. [Schema Design (All Tables)](#3-schema-design)
4. [Multi-Tenancy with Row-Level Security](#4-multi-tenancy-with-rls)
5. [Indexing Strategy](#5-indexing-strategy)
6. [Query Patterns & Optimization](#6-query-patterns--optimization)
7. [Data Types & Conventions](#7-data-types--conventions)
8. [Migration Strategy](#8-migration-strategy)
9. [Backup & Recovery](#9-backup--recovery)

---

## 1. Database Architecture

### 1.1 Single Database, Schema-per-Feature

```
┌──────────────────────────────────────────────────────────────┐
│                    PostgreSQL 16 Instance                      │
│                                                                │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │                  public schema                           │  │
│  │                                                          │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │  │
│  │  │ Identity │ │   CRM    │ │  Comms   │ │Marketing │   │  │
│  │  │ Tables   │ │ Tables   │ │ Tables   │ │ Tables   │   │  │
│  │  │          │ │          │ │          │ │          │   │  │
│  │  │ orgs     │ │contacts  │ │convos    │ │campaigns │   │  │
│  │  │ members  │ │companies │ │messages  │ │segments  │   │  │
│  │  │ sessions │ │deals     │ │assigns   │ │send_logs │   │  │
│  │  │ invites  │ │pipelines │ │          │ │          │   │  │
│  │  │          │ │activities│ │          │ │          │   │  │
│  │  │          │ │tags      │ │          │ │          │   │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │  │
│  │                                                          │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │  │
│  │  │Automation│ │   AI     │ │ Platform │ │  Audit   │   │  │
│  │  │ Tables   │ │ Tables   │ │ Tables   │ │ Tables   │   │  │
│  │  │          │ │          │ │          │ │          │   │  │
│  │  │workflows │ │embeddings│ │api_keys  │ │audit_log │   │  │
│  │  │wf_nodes  │ │kb_docs   │ │webhooks  │ │          │   │  │
│  │  │wf_execs  │ │ai_logs   │ │subscript.│ │          │   │  │
│  │  │chatbots  │ │          │ │invoices  │ │          │   │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘   │  │
│  │                                                          │  │
│  │  Extensions: uuid-ossp, pgvector, pg_trgm                │  │
│  │  RLS: Enabled on ALL tenant tables                       │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                                │
│  Connections: Prisma Client (pool: 10) + PgBouncer (future)   │
└──────────────────────────────────────────────────────────────┘
```

### 1.2 Key Design Decisions

| Decision | Choice | Rationale |
|:--|:--|:--|
| Single DB vs DB-per-tenant | **Single DB** | Simpler ops, shared connection pool, easier migrations |
| RLS vs Application-level filtering | **RLS** | Defense-in-depth; even raw SQL queries are tenant-safe |
| UUIDs vs Auto-increment IDs | **UUIDv4** | No sequential leakage, safe for API exposure, merge-friendly |
| Soft delete vs Hard delete | **Soft delete** (most tables) | Audit trail, undo capability, GDPR compliance |
| JSONB for custom fields | **JSONB column** | Avoids EAV anti-pattern, queryable, indexable with GIN |
| Timestamps | **UTC always** | Stored as UTC, converted to user timezone in application |
| Encryption | **Application-level** for PII | `email`, `phone` encrypted with AES-256-GCM before storage |

---

## 2. Entity-Relationship Diagrams

### 2.1 Full ER Diagram

```mermaid
erDiagram
    Organization ||--o{ Member : "has"
    Organization ||--o{ Invitation : "sends"
    Organization ||--o{ Contact : "owns"
    Organization ||--o{ Company : "owns"
    Organization ||--o{ Pipeline : "has"
    Organization ||--o{ Tag : "defines"
    Organization ||--o{ CustomFieldDef : "defines"
    Organization ||--o{ Conversation : "has"
    Organization ||--o{ Campaign : "runs"
    Organization ||--o{ Workflow : "configures"
    Organization ||--o{ ChannelConfig : "connects"
    Organization ||--o{ APIKey : "issues"
    Organization ||--o{ WebhookEndpoint : "registers"
    Organization ||--o{ Subscription : "subscribes"
    Organization ||--o{ Product : "sells"
    Organization ||--o{ Catalogue : "manages"
    Organization ||--o{ Order : "receives"
    Organization ||--o{ Payment : "processes"
    Organization ||--o{ SeoAudit : "audits"
    Organization ||--o{ SeoKeyword : "tracks"
    Organization ||--o{ SeoSchema : "generates"
    Organization ||--o{ GeoCitation : "monitors"
    Organization ||--o{ SeoContentOptimization : "optimizes"
    
    Member ||--o{ Activity : "creates"
    Member ||--o{ Conversation : "assigned_to"
    Member ||--o{ Deal : "assigned_to"
    
    Contact ||--o{ Deal : "has"
    Contact ||--o{ Activity : "about"
    Contact ||--o{ Conversation : "participates"
    Contact ||--o{ Order : "places"
    Contact ||--o{ Payment : "pays"
    Contact }o--o{ Tag : "tagged_with"
    Contact }o--|| Company : "belongs_to"
    
    Company ||--o{ Contact : "employs"
    
    Pipeline ||--o{ Stage : "contains"
    Stage ||--o{ Deal : "current_stage"
    
    Deal ||--o{ DealProduct : "includes"
    Deal ||--o{ DealStageHistory : "history"
    
    Product ||--o{ DealProduct : "attached_to"
    Product ||--o{ CatalogueProduct : "listed_in"
    Product ||--o{ OrderItem : "sold_as"
    Catalogue ||--o{ CatalogueProduct : "contains"
    
    Order ||--o{ OrderItem : "contains"
    Order ||--o{ Payment : "paid_by"
    
    Conversation ||--o{ Message : "contains"
    Message ||--o{ Attachment : "has"
    
    Campaign ||--o{ CampaignMessage : "sends"
    Campaign ||--o{ ABVariant : "tests"
    Campaign }o--|| AudienceSegment : "targets"
    
    Workflow ||--o{ WorkflowNode : "contains"
    Workflow ||--o{ WorkflowEdge : "connects"
    Workflow ||--o{ WorkflowExecution : "runs"
    Workflow }o--o| WorkflowCategory : "categorized"
    Workflow ||--o{ WorkflowVersion : "versions"
    
    AutomationTemplate ||--o{ Workflow : "deployed_as"
    AutomationTemplate }o--|| WorkflowCategory : "in_category"
    
    NLParseHistory ||--o{ NLFeedback : "receives"
```

### 2.2 CRM Domain ER (Detailed)

```mermaid
erDiagram
    Contact {
        uuid id PK
        uuid org_id FK
        string first_name
        string last_name
        string email_encrypted
        string phone_encrypted
        enum status
        enum source
        uuid company_id FK
        uuid assigned_to FK
        int lead_score
        jsonb custom_fields
        timestamp last_activity_at
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }
    
    Company {
        uuid id PK
        uuid org_id FK
        string name
        string domain
        string industry
        int employee_count
        jsonb address
        jsonb custom_fields
        timestamp created_at
        timestamp updated_at
    }
    
    Deal {
        uuid id PK
        uuid org_id FK
        string title
        uuid contact_id FK
        uuid pipeline_id FK
        uuid stage_id FK
        decimal value
        string currency
        int probability
        date expected_close_date
        uuid assigned_to FK
        timestamp won_at
        timestamp lost_at
        string lost_reason
        timestamp created_at
        timestamp updated_at
    }
    
    Pipeline {
        uuid id PK
        uuid org_id FK
        string name
        boolean is_default
        int display_order
        timestamp created_at
    }
    
    Stage {
        uuid id PK
        uuid pipeline_id FK
        string name
        enum type
        int probability
        string color
        int display_order
    }
    
    Activity {
        uuid id PK
        uuid org_id FK
        uuid contact_id FK
        uuid deal_id FK
        uuid member_id FK
        enum type
        string subject
        text body
        jsonb metadata
        timestamp due_date
        boolean is_completed
        timestamp created_at
    }
    
    Tag {
        uuid id PK
        uuid org_id FK
        string name
        string color
    }
    
    ContactTag {
        uuid contact_id FK
        uuid tag_id FK
    }
    
    DealStageHistory {
        uuid id PK
        uuid deal_id FK
        uuid from_stage_id FK
        uuid to_stage_id FK
        uuid changed_by FK
        int duration_seconds
        timestamp created_at
    }
    
    Contact ||--o{ Deal : "has"
    Contact }o--|| Company : "works_at"
    Contact }o--o{ Tag : "tagged"
    Deal }o--|| Pipeline : "in"
    Deal }o--|| Stage : "at"
    Deal ||--o{ DealStageHistory : "history"
    Pipeline ||--o{ Stage : "contains"
    Activity }o--|| Contact : "about"
    Activity }o--o| Deal : "related"
    ContactTag }o--|| Contact : "links"
    ContactTag }o--|| Tag : "links"
```

### 2.3 Communication Domain ER

```mermaid
erDiagram
    Conversation {
        uuid id PK
        uuid org_id FK
        uuid contact_id FK
        enum channel
        enum status
        uuid assigned_to FK
        timestamp last_message_at
        int unread_count
        string[] labels
        jsonb metadata
        timestamp created_at
        timestamp updated_at
    }
    
    Message {
        uuid id PK
        uuid conversation_id FK
        enum direction
        enum type
        text content
        jsonb metadata
        enum delivery_status
        uuid sent_by FK
        string external_id
        timestamp created_at
    }
    
    Attachment {
        uuid id PK
        uuid message_id FK
        string filename
        string mime_type
        int size_bytes
        string storage_key
        string url
        timestamp created_at
    }
    
    ChannelConfig {
        uuid id PK
        uuid org_id FK
        enum channel
        jsonb credentials_encrypted
        boolean is_active
        jsonb webhook_config
        timestamp created_at
        timestamp updated_at
    }
    
    CannedResponse {
        uuid id PK
        uuid org_id FK
        string title
        text content
        string shortcut
        uuid created_by FK
        timestamp created_at
    }
    
    Conversation ||--o{ Message : "contains"
    Message ||--o{ Attachment : "has"
```

### 2.4 Marketing Domain ER

```mermaid
erDiagram
    Campaign {
        uuid id PK
        uuid org_id FK
        string name
        enum type
        enum channel
        enum status
        uuid segment_id FK
        uuid created_by FK
        timestamp scheduled_at
        timestamp started_at
        timestamp completed_at
        jsonb stats
        timestamp created_at
        timestamp updated_at
    }
    
    AudienceSegment {
        uuid id PK
        uuid org_id FK
        string name
        jsonb filters
        boolean is_dynamic
        int cached_count
        timestamp last_calculated_at
        timestamp created_at
        timestamp updated_at
    }
    
    CampaignMessage {
        uuid id PK
        uuid campaign_id FK
        string variant_name
        text content
        jsonb template_data
        int audience_percentage
        timestamp created_at
    }
    
    SendLog {
        uuid id PK
        uuid campaign_message_id FK
        uuid contact_id FK
        enum status
        string external_id
        timestamp sent_at
        timestamp delivered_at
        timestamp read_at
        timestamp failed_at
        string error
    }
    
    Campaign }o--|| AudienceSegment : "targets"
    Campaign ||--o{ CampaignMessage : "has_variants"
    CampaignMessage ||--o{ SendLog : "tracks"
```

### 2.5 Commerce Domain ER

```mermaid
erDiagram
    Product {
        uuid id PK
        uuid org_id FK
        string name
        text description
        decimal price
        string currency
        string sku
        string category
        enum status
        string image_url
        string retailer_id
        string external_id
        string link
        jsonb metadata
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }

    Catalogue {
        uuid id PK
        uuid org_id FK
        string name
        string fb_catalogue_id
        enum status
        enum sync_status
        timestamp last_synced_at
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at
    }

    CatalogueProduct {
        uuid catalogue_id FK
        uuid product_id FK
        timestamp added_at
    }

    DealProduct {
        uuid deal_id FK
        uuid product_id FK
        int quantity
        decimal unit_price
        decimal total
    }

    Organization ||--o{ Product : "sells"
    Organization ||--o{ Catalogue : "manages"
    Organization ||--o{ Order : "receives"
    Catalogue ||--o{ CatalogueProduct : "contains"
    Product ||--o{ CatalogueProduct : "listed_in"
    Product ||--o{ DealProduct : "attached_to"
    Product ||--o{ OrderItem : "sold_as"
    Deal ||--o{ DealProduct : "includes"
    Contact ||--o{ Order : "places"
    Order ||--o{ OrderItem : "contains"
    Order ||--o{ Payment : "paid_by"
    Contact ||--o{ Payment : "pays"
```

### 2.6 SEO Domain ER 🆕

```mermaid
erDiagram
    SeoAudit {
        uuid id PK
        uuid org_id FK
        text url
        int score
        jsonb results
        jsonb issues
        timestamp created_at
    }

    SeoKeyword {
        uuid id PK
        uuid org_id FK
        text keyword
        int search_volume
        int difficulty
        enum intent
        int current_rank
        int previous_rank
        int best_rank
        jsonb serp_features
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    SeoRankHistory {
        uuid id PK
        uuid keyword_id FK
        uuid org_id FK
        int rank
        text url
        date date
    }

    SeoSchema {
        uuid id PK
        uuid org_id FK
        varchar type
        jsonb schema_json
        text page_url
        boolean is_valid
        timestamp created_at
        timestamp updated_at
    }

    GeoCitation {
        uuid id PK
        uuid org_id FK
        text query
        enum ai_engine
        boolean is_cited
        text citation_text
        enum sentiment
        timestamp checked_at
    }

    SeoContentOptimization {
        uuid id PK
        uuid org_id FK
        text page_url
        int seo_score
        jsonb suggestions
        jsonb generated_meta
        timestamp created_at
    }

    Organization ||--o{ SeoAudit : "audits"
    Organization ||--o{ SeoKeyword : "tracks"
    Organization ||--o{ SeoSchema : "generates"
    Organization ||--o{ GeoCitation : "monitors"
    Organization ||--o{ SeoContentOptimization : "optimizes"
    SeoKeyword ||--o{ SeoRankHistory : "history"
```

---

## 3. Schema Design

### 3.1 Table Summary (All 35 Tables)

| # | Module | Table | Rows (Year 1 Est.) | RLS | Soft Delete | Notes |
|:--|:--|:--|:--|:--:|:--:|:--|
| 1 | Identity | `organizations` | 500 | ❌ | ❌ | Root tenant table |
| 2 | Identity | `members` | 2,500 | ✅ | ✅ | Users within orgs |
| 3 | Identity | `sessions` | 5,000 | ✅ | ❌ | JWT refresh tokens |
| 4 | Identity | `invitations` | 1,000 | ✅ | ❌ | Pending invites |
| 5 | CRM | `contacts` | 2,500,000 | ✅ | ✅ | **Largest table** |
| 6 | CRM | `companies` | 250,000 | ✅ | ✅ | |
| 7 | CRM | `deals` | 500,000 | ✅ | ✅ | |
| 8 | CRM | `pipelines` | 1,500 | ✅ | ❌ | |
| 9 | CRM | `stages` | 10,000 | ❌ | ❌ | FK to pipeline (inherits org) |
| 10 | CRM | `activities` | 5,000,000 | ✅ | ❌ | Second largest table |
| 11 | CRM | `tags` | 25,000 | ✅ | ❌ | |
| 12 | CRM | `contact_tags` | 5,000,000 | ❌ | ❌ | Junction table |
| 13 | CRM | `custom_field_definitions` | 5,000 | ✅ | ❌ | Schema for custom fields |
| 14 | CRM | `deal_products` | 500,000 | ❌ | ❌ | |
| 15 | CRM | `deal_stage_histories` | 2,000,000 | ❌ | ❌ | Audit trail |
| 16 | Comms | `conversations` | 1,000,000 | ✅ | ❌ | |
| 17 | Comms | `messages` | 10,000,000 | ❌ | ❌ | **Highest write volume** |
| 18 | Comms | `attachments` | 2,000,000 | ❌ | ❌ | Metadata only (files in S3) |
| 19 | Comms | `channel_configs` | 2,000 | ✅ | ❌ | Encrypted credentials |
| 20 | Comms | `canned_responses` | 10,000 | ✅ | ❌ | |
| 21 | Marketing | `campaigns` | 50,000 | ✅ | ✅ | |
| 22 | Marketing | `audience_segments` | 25,000 | ✅ | ❌ | |
| 23 | Marketing | `campaign_messages` | 100,000 | ❌ | ❌ | A/B variants |
| 24 | Marketing | `send_logs` | 25,000,000 | ❌ | ❌ | **Most rows by Year 2** |
| 25 | Automation | `workflows` | 5,000 | ✅ | ✅ | |
| 26 | Automation | `workflow_nodes` | 25,000 | ❌ | ❌ | |
| 27 | Automation | `workflow_edges` | 25,000 | ❌ | ❌ | |
| 28 | Automation | `workflow_executions` | 5,000,000 | ❌ | ❌ | Execution logs |
| 29 | Automation | `chatbot_flows` | 2,500 | ✅ | ✅ | |
| 30 | AI | `knowledge_base_docs` | 50,000 | ✅ | ❌ | |
| 31 | AI | `embeddings` | 500,000 | ✅ | ❌ | pgvector (1536 dim) |
| 32 | Platform | `api_keys` | 5,000 | ✅ | ❌ | Hash-stored |
| 33 | Platform | `webhook_endpoints` | 10,000 | ✅ | ❌ | |
| 34 | Platform | `subscriptions` | 500 | ✅ | ❌ | |
| 35 | Platform | `audit_logs` | 10,000,000 | ✅ | ❌ | Append-only |
| 36 | Automation | `workflow_categories` | 100 | ✅ | ❌ | Template/workflow grouping |
| 37 | Automation | `automation_templates` | 500 | ✅ | ✅ | 15+ built-in + marketplace |
| 38 | Automation | `workflow_versions` | 50,000 | ❌ | ❌ | Rollback history |
| 39 | AI/NL | `nl_parse_history` | 100,000 | ✅ | ❌ | NL → flow parse logs |
| 40 | AI/NL | `nl_feedback` | 50,000 | ✅ | ❌ | User feedback on NL accuracy |
| 41 | Commerce | `products` | 500,000 | ✅ | ✅ | Tenant product catalog |
| 42 | Commerce | `catalogues` | 5,000 | ✅ | ✅ | Groups of products for WA Commerce |
| 43 | Commerce | `catalogue_products` | 1,000,000 | ❌ | ❌ | Junction table |
| 44 | Commerce | `orders` | 500,000 | ✅ | ❌ | Customer orders from WA Commerce |
| 45 | Commerce | `order_items` | 2,000,000 | ❌ | ❌ | Line items per order |
| 46 | Commerce | `payments` | 500,000 | ✅ | ❌ | Razorpay transaction records |
| 47 | SEO | `seo_audits` | 25,000 | ✅ | ❌ | Weekly site health crawl results |
| 48 | SEO | `seo_keywords` | 50,000 | ✅ | ❌ | Tracked keywords with rankings |
| 49 | SEO | `seo_rank_history` | 5,000,000 | ✅ | ❌ | Daily rank snapshots |
| 50 | SEO | `seo_schemas` | 10,000 | ✅ | ❌ | Generated JSON-LD markup |
| 51 | SEO | `geo_citations` | 100,000 | ✅ | ❌ | AI citation monitoring |
| 52 | SEO | `seo_content_optimizations` | 25,000 | ✅ | ❌ | Content optimization history |
| 53 | Analytics | `dashboard_widgets` | 10,000 | ✅ | ❌ | Per-user widget layout (grid) |
| 54 | Analytics | `saved_reports` | 5,000 | ✅ | ❌ | Custom report definitions + schedules |

### 3.2 Core Table Definitions (Prisma Format)

#### Identity Tables

```prisma
model Organization {
  id            String   @id @default(uuid())
  name          String   @db.VarChar(100)
  slug          String   @unique @db.VarChar(100)
  plan          Plan     @default(FREE)
  maxUsers      Int      @default(3) @map("max_users")
  maxContacts   Int      @default(1000) @map("max_contacts")
  settings      Json     @default("{}")  // timezone, currency, locale, branding
  logoUrl       String?  @map("logo_url")
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")

  members       Member[]
  invitations   Invitation[]
  contacts      Contact[]
  companies     Company[]
  pipelines     Pipeline[]
  tags          Tag[]
  conversations Conversation[]
  campaigns     Campaign[]
  workflows     Workflow[]
  channelConfigs ChannelConfig[]
  apiKeys       APIKey[]
  subscription  Subscription?
  products      Product[]
  catalogues    Catalogue[]
  orders        Order[]
  payments      Payment[]
  seoAudits     SeoAudit[]
  seoKeywords   SeoKeyword[]
  seoSchemas    SeoSchema[]
  geoCitations  GeoCitation[]
  seoOptimizations SeoContentOptimization[]
  dashboardWidgets DashboardWidget[]
  savedReports     SavedReport[]

  @@map("organizations")
}

enum Plan {
  FREE
  STARTER
  PRO
  ENTERPRISE
}

model Member {
  id             String   @id @default(uuid())
  orgId          String   @map("org_id")
  email          String   @db.VarChar(255)
  passwordHash   String   @map("password_hash")
  firstName      String   @map("first_name") @db.VarChar(100)
  lastName       String?  @map("last_name") @db.VarChar(100)
  avatarUrl      String?  @map("avatar_url")
  role           Role     @default(AGENT)
  isActive       Boolean  @default(true) @map("is_active")
  lastLoginAt    DateTime? @map("last_login_at")
  createdAt      DateTime @default(now()) @map("created_at")
  updatedAt      DateTime @updatedAt @map("updated_at")
  deletedAt      DateTime? @map("deleted_at")

  organization   Organization @relation(fields: [orgId], references: [id])
  activities     Activity[]
  assignedDeals  Deal[]   @relation("DealAssignee")
  assignedConversations Conversation[] @relation("ConversationAssignee")

  @@unique([orgId, email])
  @@index([orgId])
  @@map("members")
}

enum Role {
  ADMIN
  MANAGER
  AGENT
  VIEWER
}
```

#### CRM Tables

```prisma
model Contact {
  id             String    @id @default(uuid())
  orgId          String    @map("org_id")
  firstName      String    @map("first_name") @db.VarChar(100)
  lastName       String?   @map("last_name") @db.VarChar(100)
  emailEncrypted String?   @map("email_encrypted")   // AES-256-GCM
  emailHash      String?   @map("email_hash")         // For dedup lookup
  phoneEncrypted String?   @map("phone_encrypted")    // AES-256-GCM
  phoneHash      String?   @map("phone_hash")         // For dedup lookup
  status         ContactStatus @default(LEAD)
  source         ContactSource @default(MANUAL)
  companyId      String?   @map("company_id")
  assignedTo     String?   @map("assigned_to")
  leadScore      Int       @default(0) @map("lead_score")
  customFields   Json      @default("{}") @map("custom_fields")
  avatarUrl      String?   @map("avatar_url")
  lastActivityAt DateTime? @map("last_activity_at")
  createdAt      DateTime  @default(now()) @map("created_at")
  updatedAt      DateTime  @updatedAt @map("updated_at")
  deletedAt      DateTime? @map("deleted_at")

  organization   Organization @relation(fields: [orgId], references: [id])
  company        Company?  @relation(fields: [companyId], references: [id])
  deals          Deal[]
  activities     Activity[]
  conversations  Conversation[]
  tags           ContactTag[]
  sendLogs       SendLog[]
  orders         Order[]
  payments       Payment[]

  @@unique([orgId, emailHash])
  @@unique([orgId, phoneHash])
  @@index([orgId, status])
  @@index([orgId, leadScore])
  @@index([orgId, lastActivityAt])
  @@index([orgId, companyId])
  @@index([orgId, assignedTo])
  @@index([customFields], type: Gin)
  @@map("contacts")
}

enum ContactStatus {
  LEAD
  QUALIFIED
  CUSTOMER
  CHURNED
  ARCHIVED
}

enum ContactSource {
  MANUAL
  IMPORT
  WHATSAPP
  INSTAGRAM
  FACEBOOK
  WEB_FORM
  API
}

model Company {
  id            String   @id @default(uuid())
  orgId         String   @map("org_id")
  name          String   @db.VarChar(200)
  domain        String?  @db.VarChar(200)
  industry      String?  @db.VarChar(100)
  employeeCount Int?     @map("employee_count")
  address       Json     @default("{}")
  customFields  Json     @default("{}") @map("custom_fields")
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")
  deletedAt     DateTime? @map("deleted_at")

  organization  Organization @relation(fields: [orgId], references: [id])
  contacts      Contact[]

  @@index([orgId])
  @@index([orgId, name])
  @@map("companies")
}

model Deal {
  id                String    @id @default(uuid())
  orgId             String    @map("org_id")
  title             String    @db.VarChar(200)
  contactId         String    @map("contact_id")
  pipelineId        String    @map("pipeline_id")
  stageId           String    @map("stage_id")
  value             Decimal?  @db.Decimal(15, 2)
  currency          String    @default("INR") @db.VarChar(3)
  probability       Int       @default(0)
  expectedCloseDate DateTime? @map("expected_close_date") @db.Date
  assignedTo        String?   @map("assigned_to")
  wonAt             DateTime? @map("won_at")
  lostAt            DateTime? @map("lost_at")
  lostReason        String?   @map("lost_reason")
  createdAt         DateTime  @default(now()) @map("created_at")
  updatedAt         DateTime  @updatedAt @map("updated_at")
  deletedAt         DateTime? @map("deleted_at")

  contact           Contact   @relation(fields: [contactId], references: [id])
  pipeline          Pipeline  @relation(fields: [pipelineId], references: [id])
  stage             Stage     @relation(fields: [stageId], references: [id])
  assignee          Member?   @relation("DealAssignee", fields: [assignedTo], references: [id])
  products          DealProduct[]
  stageHistory      DealStageHistory[]
  activities        Activity[]

  @@index([orgId, pipelineId, stageId])
  @@index([orgId, contactId])
  @@index([orgId, assignedTo])
  @@index([orgId, expectedCloseDate])
  @@map("deals")
}

model Pipeline {
  id           String   @id @default(uuid())
  orgId        String   @map("org_id")
  name         String   @db.VarChar(100)
  isDefault    Boolean  @default(false) @map("is_default")
  displayOrder Int      @default(0) @map("display_order")
  createdAt    DateTime @default(now()) @map("created_at")

  organization Organization @relation(fields: [orgId], references: [id])
  stages       Stage[]
  deals        Deal[]

  @@index([orgId])
  @@map("pipelines")
}

model Stage {
  id           String    @id @default(uuid())
  pipelineId   String    @map("pipeline_id")
  name         String    @db.VarChar(100)
  type         StageType @default(OPEN)
  probability  Int       @default(0)
  color        String    @default("#6366f1") @db.VarChar(7)
  displayOrder Int       @default(0) @map("display_order")

  pipeline     Pipeline  @relation(fields: [pipelineId], references: [id], onDelete: Cascade)
  deals        Deal[]
  fromHistory  DealStageHistory[] @relation("FromStage")
  toHistory    DealStageHistory[] @relation("ToStage")

  @@index([pipelineId, displayOrder])
  @@map("stages")
}

enum StageType {
  OPEN
  WON
  LOST
}

model Activity {
  id          String       @id @default(uuid())
  orgId       String       @map("org_id")
  contactId   String       @map("contact_id")
  dealId      String?      @map("deal_id")
  memberId    String       @map("member_id")
  type        ActivityType
  subject     String?      @db.VarChar(200)
  body        String?      @db.Text
  metadata    Json         @default("{}")
  dueDate     DateTime?    @map("due_date")
  isCompleted Boolean      @default(false) @map("is_completed")
  createdAt   DateTime     @default(now()) @map("created_at")

  contact     Contact      @relation(fields: [contactId], references: [id])
  deal        Deal?        @relation(fields: [dealId], references: [id])
  member      Member       @relation(fields: [memberId], references: [id])

  @@index([orgId, contactId, createdAt])
  @@index([orgId, dealId])
  @@index([orgId, memberId, dueDate])
  @@index([orgId, type])
  @@map("activities")
}

enum ActivityType {
  CALL
  NOTE
  EMAIL
  MEETING
  TASK
  WHATSAPP
  SYSTEM
}

model Tag {
  id       String @id @default(uuid())
  orgId    String @map("org_id")
  name     String @db.VarChar(50)
  color    String @default("#6366f1") @db.VarChar(7)

  organization Organization @relation(fields: [orgId], references: [id])
  contacts     ContactTag[]

  @@unique([orgId, name])
  @@map("tags")
}

model ContactTag {
  contactId String @map("contact_id")
  tagId     String @map("tag_id")

  contact Contact @relation(fields: [contactId], references: [id], onDelete: Cascade)
  tag     Tag     @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([contactId, tagId])
  @@map("contact_tags")
}
```

#### Communication Tables

```prisma
model Conversation {
  id            String             @id @default(uuid())
  orgId         String             @map("org_id")
  contactId     String             @map("contact_id")
  channel       Channel
  status        ConversationStatus @default(OPEN)
  assignedTo    String?            @map("assigned_to")
  lastMessageAt DateTime?          @map("last_message_at")
  unreadCount   Int                @default(0) @map("unread_count")
  labels        String[]           @default([])
  metadata      Json               @default("{}")
  createdAt     DateTime           @default(now()) @map("created_at")
  updatedAt     DateTime           @updatedAt @map("updated_at")

  organization  Organization @relation(fields: [orgId], references: [id])
  contact       Contact      @relation(fields: [contactId], references: [id])
  assignee      Member?      @relation("ConversationAssignee", fields: [assignedTo], references: [id])
  messages      Message[]

  @@unique([orgId, contactId, channel])
  @@index([orgId, status, lastMessageAt])
  @@index([orgId, assignedTo])
  @@index([orgId, channel])
  @@map("conversations")
}

enum Channel {
  WHATSAPP
  INSTAGRAM
  FACEBOOK
  EMAIL
  WEB_CHAT
  SMS
}

enum ConversationStatus {
  OPEN
  PENDING
  RESOLVED
  CLOSED
}

model Message {
  id              String          @id @default(uuid())
  conversationId  String          @map("conversation_id")
  direction       MessageDirection
  type            MessageType     @default(TEXT)
  content         String?         @db.Text
  metadata        Json            @default("{}")
  deliveryStatus  DeliveryStatus  @default(QUEUED) @map("delivery_status")
  sentBy          String?         @map("sent_by")
  externalId      String?         @map("external_id")
  createdAt       DateTime        @default(now()) @map("created_at")

  conversation    Conversation    @relation(fields: [conversationId], references: [id])
  attachments     Attachment[]

  @@index([conversationId, createdAt])
  @@index([externalId])
  @@map("messages")
}

enum MessageDirection {
  INBOUND
  OUTBOUND
}

enum MessageType {
  TEXT
  IMAGE
  DOCUMENT
  AUDIO
  VIDEO
  TEMPLATE
  INTERACTIVE
  LOCATION
  STICKER
}

enum DeliveryStatus {
  QUEUED
  SENT
  DELIVERED
  READ
  FAILED
}

model Attachment {
  id          String   @id @default(uuid())
  messageId   String   @map("message_id")
  filename    String   @db.VarChar(255)
  mimeType    String   @map("mime_type") @db.VarChar(100)
  sizeBytes   Int      @map("size_bytes")
  storageKey  String   @map("storage_key")
  url         String?
  createdAt   DateTime @default(now()) @map("created_at")

  message     Message  @relation(fields: [messageId], references: [id], onDelete: Cascade)

  @@index([messageId])
  @@map("attachments")
}
```

#### Marketing & Campaign Tables

```prisma
model Campaign {
  id          String         @id @default(uuid())
  orgId       String         @map("org_id")
  name        String         @db.VarChar(200)
  type        CampaignType
  channel     Channel
  status      CampaignStatus @default(DRAFT)
  segmentId   String?        @map("segment_id")
  createdBy   String         @map("created_by")
  scheduledAt DateTime?      @map("scheduled_at")
  startedAt   DateTime?      @map("started_at")
  completedAt DateTime?      @map("completed_at")
  stats       Json           @default("{}") // { sent, delivered, read, replied, failed }
  createdAt   DateTime       @default(now()) @map("created_at")
  updatedAt   DateTime       @updatedAt @map("updated_at")
  deletedAt   DateTime?      @map("deleted_at")

  organization Organization    @relation(fields: [orgId], references: [id])
  segment      AudienceSegment? @relation(fields: [segmentId], references: [id])
  messages     CampaignMessage[]

  @@index([orgId, status])
  @@index([orgId, scheduledAt])
  @@map("campaigns")
}

enum CampaignType {
  BROADCAST
  DRIP
  TRIGGERED
}

enum CampaignStatus {
  DRAFT
  SCHEDULED
  SENDING
  PARTIALLY_SENT
  COMPLETED
  CANCELLED
}

model AudienceSegment {
  id              String   @id @default(uuid())
  orgId           String   @map("org_id")
  name            String   @db.VarChar(200)
  filters         Json     // { rules: [{ field, operator, value }], logic: "AND"|"OR" }
  isDynamic       Boolean  @default(true) @map("is_dynamic")
  cachedCount     Int      @default(0) @map("cached_count")
  lastCalculatedAt DateTime? @map("last_calculated_at")
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")

  campaigns       Campaign[]

  @@index([orgId])
  @@map("audience_segments")
}

model SendLog {
  id                String    @id @default(uuid())
  campaignMessageId String    @map("campaign_message_id")
  contactId         String    @map("contact_id")
  status            DeliveryStatus @default(QUEUED)
  externalId        String?   @map("external_id")
  sentAt            DateTime? @map("sent_at")
  deliveredAt       DateTime? @map("delivered_at")
  readAt            DateTime? @map("read_at")
  failedAt          DateTime? @map("failed_at")
  error             String?

  campaignMessage   CampaignMessage @relation(fields: [campaignMessageId], references: [id])
  contact           Contact @relation(fields: [contactId], references: [id])

  @@index([campaignMessageId, status])
  @@index([contactId])
  @@map("send_logs")
}
```

#### Commerce Tables 🆕

```prisma
model Product {
  id           String        @id @default(uuid())
  orgId        String        @map("org_id")
  name         String        @db.VarChar(200)
  description  String?       @db.Text
  price        Decimal       @db.Decimal(15, 2)
  currency     String        @default("INR") @db.VarChar(3)
  sku          String?       @db.VarChar(100)
  category     String?       @db.VarChar(100)
  status       ProductStatus @default(ACTIVE)
  imageUrl     String?       @map("image_url")
  retailerId   String?       @map("retailer_id") @db.VarChar(100)
  externalId   String?       @map("external_id") @db.VarChar(200)
  link         String?       @db.VarChar(500)
  metadata     Json          @default("{}")
  createdAt    DateTime      @default(now()) @map("created_at")
  updatedAt    DateTime      @updatedAt @map("updated_at")
  deletedAt    DateTime?     @map("deleted_at")

  organization Organization  @relation(fields: [orgId], references: [id])
  catalogues   CatalogueProduct[]
  dealProducts DealProduct[]
  orderItems   OrderItem[]

  @@index([orgId, status])
  @@index([orgId, category])
  @@index([orgId, name])
  @@unique([orgId, sku])
  @@map("products")
}

enum ProductStatus {
  ACTIVE
  DRAFT
  ARCHIVED
}

model Catalogue {
  id             String          @id @default(uuid())
  orgId          String          @map("org_id")
  name           String          @db.VarChar(200)
  fbCatalogueId  String?         @map("fb_catalogue_id") @db.VarChar(200)
  status         CatalogueStatus @default(ACTIVE)
  syncStatus     SyncStatus      @default(PENDING) @map("sync_status")
  lastSyncedAt   DateTime?       @map("last_synced_at")
  createdAt      DateTime        @default(now()) @map("created_at")
  updatedAt      DateTime        @updatedAt @map("updated_at")
  deletedAt      DateTime?       @map("deleted_at")

  organization   Organization    @relation(fields: [orgId], references: [id])
  products       CatalogueProduct[]

  @@index([orgId])
  @@unique([orgId, fbCatalogueId])
  @@map("catalogues")
}

enum CatalogueStatus {
  ACTIVE
  INACTIVE
}

enum SyncStatus {
  PENDING
  SYNCING
  SYNCED
  FAILED
}

model CatalogueProduct {
  catalogueId String   @map("catalogue_id")
  productId   String   @map("product_id")
  addedAt     DateTime @default(now()) @map("added_at")

  catalogue   Catalogue @relation(fields: [catalogueId], references: [id], onDelete: Cascade)
  product     Product   @relation(fields: [productId], references: [id], onDelete: Cascade)

  @@id([catalogueId, productId])
  @@map("catalogue_products")
}

model DealProduct {
  id        String  @id @default(uuid())
  dealId    String  @map("deal_id")
  productId String  @map("product_id")
  quantity  Int     @default(1)
  unitPrice Decimal @map("unit_price") @db.Decimal(15, 2)
  total     Decimal @db.Decimal(15, 2)

  deal    Deal    @relation(fields: [dealId], references: [id], onDelete: Cascade)
  product Product @relation(fields: [productId], references: [id])

  @@index([dealId])
  @@index([productId])
  @@map("deal_products")
}

model Order {
  id              String        @id @default(uuid())
  orgId           String        @map("org_id")
  contactId       String        @map("contact_id")
  orderNumber     String        @map("order_number") @db.VarChar(50)
  status          OrderStatus   @default(PENDING)
  channel         OrderChannel  @default(WHATSAPP)
  subtotal        Decimal       @db.Decimal(15, 2)
  tax             Decimal       @default(0) @db.Decimal(15, 2)
  discount        Decimal       @default(0) @db.Decimal(15, 2)
  total           Decimal       @db.Decimal(15, 2)
  currency        String        @default("INR") @db.VarChar(3)
  shippingAddress Json?         @map("shipping_address")
  notes           String?       @db.Text
  placedAt        DateTime?     @map("placed_at")
  confirmedAt     DateTime?     @map("confirmed_at")
  shippedAt       DateTime?     @map("shipped_at")
  deliveredAt     DateTime?     @map("delivered_at")
  cancelledAt     DateTime?     @map("cancelled_at")
  createdAt       DateTime      @default(now()) @map("created_at")
  updatedAt       DateTime      @updatedAt @map("updated_at")

  organization    Organization  @relation(fields: [orgId], references: [id])
  contact         Contact       @relation(fields: [contactId], references: [id])
  items           OrderItem[]
  payments        Payment[]

  @@unique([orgId, orderNumber])
  @@index([orgId, status])
  @@index([orgId, contactId])
  @@index([orgId, createdAt])
  @@map("orders")
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PROCESSING
  SHIPPED
  DELIVERED
  CANCELLED
  REFUNDED
}

enum OrderChannel {
  WHATSAPP
  WEB
  API
}

model OrderItem {
  id          String  @id @default(uuid())
  orderId     String  @map("order_id")
  productId   String? @map("product_id")
  productName String  @map("product_name") @db.VarChar(200)
  quantity    Int     @default(1)
  unitPrice   Decimal @map("unit_price") @db.Decimal(15, 2)
  total       Decimal @db.Decimal(15, 2)

  order   Order    @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product Product? @relation(fields: [productId], references: [id])

  @@index([orderId])
  @@map("order_items")
}

model Payment {
  id                 String        @id @default(uuid())
  orgId              String        @map("org_id")
  orderId            String        @map("order_id")
  contactId          String        @map("contact_id")
  razorpayPaymentId  String?       @map("razorpay_payment_id") @db.VarChar(200)
  razorpayOrderId    String?       @map("razorpay_order_id") @db.VarChar(200)
  amount             Decimal       @db.Decimal(15, 2)
  currency           String        @default("INR") @db.VarChar(3)
  status             PaymentStatus @default(PENDING)
  method             PaymentMethod?
  gatewayResponse    Json?         @map("gateway_response")
  refundId           String?       @map("refund_id") @db.VarChar(200)
  refundAmount       Decimal?      @map("refund_amount") @db.Decimal(15, 2)
  paidAt             DateTime?     @map("paid_at")
  refundedAt         DateTime?     @map("refunded_at")
  failedAt           DateTime?     @map("failed_at")
  createdAt          DateTime      @default(now()) @map("created_at")

  organization       Organization  @relation(fields: [orgId], references: [id])
  order              Order         @relation(fields: [orderId], references: [id])
  contact            Contact       @relation(fields: [contactId], references: [id])

  @@unique([razorpayPaymentId])
  @@index([orgId, status])
  @@index([orgId, orderId])
  @@index([orgId, contactId])
  @@map("payments")
}

enum PaymentStatus {
  PENDING
  AUTHORIZED
  CAPTURED
  FAILED
  REFUNDED
  PARTIALLY_REFUNDED
}

enum PaymentMethod {
  UPI
  CARD
  NETBANKING
  WALLET
  COD
}
```

#### SEO Tables 🆕

```prisma
model SeoAudit {
  id        String   @id @default(uuid())
  orgId     String   @map("org_id")
  url       String   @db.Text
  score     Int                        // 0-100
  results   Json                       // { performance, crawlability, onPage, mobile, security, structuredData }
  issues    Json                       // [{ type, severity, page, description, fix }]
  createdAt DateTime @default(now()) @map("created_at")

  organization Organization @relation(fields: [orgId], references: [id])

  @@index([orgId, createdAt])
  @@map("seo_audits")
}

model SeoKeyword {
  id            String        @id @default(uuid())
  orgId         String        @map("org_id")
  keyword       String        @db.Text
  searchVolume  Int?          @map("search_volume")
  difficulty    Int?                    // 0-100
  intent        KeywordIntent?
  currentRank   Int?          @map("current_rank")
  previousRank  Int?          @map("previous_rank")
  bestRank      Int?          @map("best_rank")
  serpFeatures  Json?         @map("serp_features")
  isActive      Boolean       @default(true) @map("is_active")
  createdAt     DateTime      @default(now()) @map("created_at")
  updatedAt     DateTime      @updatedAt @map("updated_at")

  organization  Organization  @relation(fields: [orgId], references: [id])
  rankHistory   SeoRankHistory[]

  @@unique([orgId, keyword])
  @@index([orgId, isActive])
  @@map("seo_keywords")
}

enum KeywordIntent {
  INFORMATIONAL
  COMMERCIAL
  TRANSACTIONAL
  NAVIGATIONAL
}

model SeoRankHistory {
  id        String   @id @default(uuid())
  keywordId String   @map("keyword_id")
  orgId     String   @map("org_id")
  rank      Int?
  url       String?  @db.Text
  date      DateTime @db.Date

  keyword   SeoKeyword @relation(fields: [keywordId], references: [id], onDelete: Cascade)

  @@unique([keywordId, date])
  @@index([orgId, date])
  @@map("seo_rank_history")
}

model SeoSchema {
  id         String   @id @default(uuid())
  orgId      String   @map("org_id")
  type       String   @db.VarChar(50)  // LocalBusiness, FAQPage, Product, HowTo, Event
  schemaJson Json     @map("schema_json")
  pageUrl    String?  @map("page_url") @db.Text
  isValid    Boolean  @default(true) @map("is_valid")
  createdAt  DateTime @default(now()) @map("created_at")
  updatedAt  DateTime @updatedAt @map("updated_at")

  organization Organization @relation(fields: [orgId], references: [id])

  @@index([orgId, type])
  @@map("seo_schemas")
}

model GeoCitation {
  id           String    @id @default(uuid())
  orgId        String    @map("org_id")
  query        String    @db.Text
  aiEngine     AiEngine  @map("ai_engine")
  isCited      Boolean   @map("is_cited")
  citationText String?   @map("citation_text") @db.Text
  sentiment    Sentiment?
  checkedAt    DateTime  @default(now()) @map("checked_at")

  organization Organization @relation(fields: [orgId], references: [id])

  @@index([orgId, aiEngine])
  @@index([orgId, checkedAt])
  @@map("geo_citations")
}

enum AiEngine {
  CHATGPT
  PERPLEXITY
  GOOGLE_AI_OVERVIEW
  GEMINI
}

enum Sentiment {
  POSITIVE
  NEUTRAL
  NEGATIVE
}

model SeoContentOptimization {
  id            String   @id @default(uuid())
  orgId         String   @map("org_id")
  pageUrl       String   @map("page_url") @db.Text
  seoScore      Int?     @map("seo_score")
  suggestions   Json?
  generatedMeta Json?    @map("generated_meta")
  createdAt     DateTime @default(now()) @map("created_at")

  organization  Organization @relation(fields: [orgId], references: [id])

  @@index([orgId])
  @@map("seo_content_optimizations")
}
```

#### Analytics Tables 🆕

```prisma
model DashboardWidget {
  id         String   @id @default(uuid())
  orgId      String   @map("org_id")
  userId     String   @map("user_id")
  widgetType String   @map("widget_type") @db.VarChar(50)
  title      String   @db.VarChar(100)
  gridX      Int      @default(0) @map("grid_x")
  gridY      Int      @default(0) @map("grid_y")
  gridW      Int      @default(4) @map("grid_w")
  gridH      Int      @default(3) @map("grid_h")
  config     Json?
  isVisible  Boolean  @default(true) @map("is_visible")
  sortOrder  Int      @default(0) @map("sort_order")
  createdAt  DateTime @default(now()) @map("created_at")
  updatedAt  DateTime @updatedAt @map("updated_at")

  organization Organization @relation(fields: [orgId], references: [id])
  user         Member       @relation(fields: [userId], references: [id])

  @@index([orgId, userId])
  @@map("dashboard_widgets")
}

model SavedReport {
  id           String     @id @default(uuid())
  orgId        String     @map("org_id")
  name         String     @db.VarChar(100)
  description  String?    @db.Text
  entityType   String     @map("entity_type") @db.VarChar(50)
  reportType   ReportType @map("report_type")
  columns      Json
  filters      Json?
  groupBy      String[]   @default([]) @map("group_by")
  aggregations Json?
  sortBy       Json?      @map("sort_by")
  chartType    String?    @map("chart_type") @db.VarChar(20)
  chartConfig  Json?      @map("chart_config")
  isShared     Boolean    @default(false) @map("is_shared")
  sharedWith   String[]   @default([]) @map("shared_with")
  schedule     Json?
  createdById  String     @map("created_by_id")
  createdAt    DateTime   @default(now()) @map("created_at")
  updatedAt    DateTime   @updatedAt @map("updated_at")

  organization Organization @relation(fields: [orgId], references: [id])
  createdBy    Member       @relation(fields: [createdById], references: [id])

  @@index([orgId, entityType])
  @@map("saved_reports")
}

enum ReportType {
  LIST
  SUMMARY
  MATRIX
}
```

#### AI Tables

```prisma
model Embedding {
  id          String   @id @default(uuid())
  orgId       String   @map("org_id")
  documentId  String   @map("document_id")
  chunkIndex  Int      @map("chunk_index")
  content     String   @db.Text
  vector      Unsupported("vector(1536)")
  metadata    Json     @default("{}")
  createdAt   DateTime @default(now()) @map("created_at")

  @@index([orgId])
  @@map("embeddings")
}
```

---

## 4. Multi-Tenancy with RLS

### 4.1 RLS Architecture

```mermaid
sequenceDiagram
    participant Client as Client
    participant API as NestJS API
    participant Middleware as TenantMiddleware
    participant Prisma as Prisma Client
    participant PG as PostgreSQL

    Client->>API: Request (JWT with orgId)
    API->>Middleware: Extract orgId from JWT
    Middleware->>Prisma: $executeRaw SET app.org_id = 'org_xxx'
    Note over PG: RLS policies now active<br/>All SELECT/INSERT/UPDATE/DELETE<br/>filtered by org_id
    Prisma->>PG: SELECT * FROM contacts WHERE ...
    Note over PG: RLS auto-appends:<br/>AND org_id = current_setting('app.org_id')
    PG-->>Prisma: Only this org's contacts
    Prisma-->>API: Filtered results
```

### 4.2 RLS Policy SQL

```sql
-- Enable RLS on all tenant tables
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
-- ... (all 25+ tenant tables)

-- Create policies (same pattern for all tables)
CREATE POLICY tenant_isolation_select ON contacts
  FOR SELECT
  USING (org_id = current_setting('app.org_id')::uuid);

CREATE POLICY tenant_isolation_insert ON contacts
  FOR INSERT
  WITH CHECK (org_id = current_setting('app.org_id')::uuid);

CREATE POLICY tenant_isolation_update ON contacts
  FOR UPDATE
  USING (org_id = current_setting('app.org_id')::uuid);

CREATE POLICY tenant_isolation_delete ON contacts
  FOR DELETE
  USING (org_id = current_setting('app.org_id')::uuid);

-- Bypass for admin operations (migrations, background jobs)
CREATE ROLE app_admin;
ALTER TABLE contacts FORCE ROW LEVEL SECURITY;
GRANT BYPASSRLS TO app_admin;  -- Only for migration/admin scripts
```

### 4.3 RLS Middleware (NestJS)

```typescript
// Simplified TenantMiddleware
@Injectable()
export class TenantMiddleware implements NestMiddleware {
  constructor(private prisma: PrismaService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const orgId = req.user?.orgId; // Extracted from JWT in AuthGuard
    
    if (!orgId) {
      throw new UnauthorizedException('Organization context required');
    }

    // Set PostgreSQL session variable for RLS
    await this.prisma.$executeRawUnsafe(
      `SET app.org_id = '${orgId}'`
    );

    next();
  }
}
```

### 4.4 Defense-in-Depth: 3 Layers of Tenant Isolation

| Layer | Mechanism | What It Catches |
|:--|:--|:--|
| **Application** | `where: { orgId }` in Prisma queries | Basic filtering (can be forgotten) |
| **Database** | RLS policies on every table | Catches any missed application-level filter |
| **Storage** | S3 prefix: `/{orgId}/files/...` | File access isolation |

---

## 5. Indexing Strategy

### 5.1 Index Types Used

| Index Type | PostgreSQL | When to Use | Example |
|:--|:--|:--|:--|
| **B-tree** | Default | Equality, range, ordering | `org_id`, `created_at`, `status` |
| **GIN** | Generalized Inverted | JSONB queries, arrays, full-text | `custom_fields`, `labels`, `tsvector` |
| **GiST** | Generalized Search Tree | pgvector similarity search | `embedding` vector columns |
| **Hash** | Hash-based | Exact equality only (rare) | `email_hash` lookups |
| **Partial** | Conditional | Sparse data, common filters | Active contacts only |

### 5.2 Key Indexes

```sql
-- ============================================
-- Contacts (high-read, high-filter table)
-- ============================================

-- Primary access pattern: list contacts for an org
CREATE INDEX idx_contacts_org_status ON contacts(org_id, status) 
  WHERE deleted_at IS NULL;

-- Search by name (trigram for fuzzy/partial matching)
CREATE INDEX idx_contacts_name_trgm ON contacts 
  USING gin ((first_name || ' ' || last_name) gin_trgm_ops);

-- Deduplication lookups
CREATE UNIQUE INDEX idx_contacts_org_email ON contacts(org_id, email_hash) 
  WHERE email_hash IS NOT NULL AND deleted_at IS NULL;

CREATE UNIQUE INDEX idx_contacts_org_phone ON contacts(org_id, phone_hash) 
  WHERE phone_hash IS NOT NULL AND deleted_at IS NULL;

-- Custom fields (JSONB queries like: custom_fields->>'city' = 'Mumbai')
CREATE INDEX idx_contacts_custom_fields ON contacts USING gin (custom_fields);

-- Lead scoring (sorted access)
CREATE INDEX idx_contacts_score ON contacts(org_id, lead_score DESC) 
  WHERE deleted_at IS NULL;

-- Last activity (for "inactive contacts" queries)
CREATE INDEX idx_contacts_last_activity ON contacts(org_id, last_activity_at) 
  WHERE deleted_at IS NULL;

-- ============================================
-- Messages (highest volume table)
-- ============================================

-- Primary access: messages in a conversation (paginated)
CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at DESC);

-- Delivery status tracking (webhook updates)
CREATE INDEX idx_messages_external_id ON messages(external_id) 
  WHERE external_id IS NOT NULL;

-- ============================================
-- Deals (pipeline queries)
-- ============================================

-- Kanban board: deals in a pipeline grouped by stage
CREATE INDEX idx_deals_pipeline ON deals(org_id, pipeline_id, stage_id) 
  WHERE deleted_at IS NULL;

-- Forecast: deals by expected close date
CREATE INDEX idx_deals_close_date ON deals(org_id, expected_close_date) 
  WHERE deleted_at IS NULL AND won_at IS NULL AND lost_at IS NULL;

-- ============================================
-- Conversations (inbox queries)
-- ============================================

-- Inbox: open conversations sorted by latest message
CREATE INDEX idx_conversations_inbox ON conversations(org_id, status, last_message_at DESC);

-- Agent's assigned conversations
CREATE INDEX idx_conversations_assignee ON conversations(org_id, assigned_to, status);

-- ============================================
-- Activities (timeline queries)
-- ============================================

-- Contact timeline: all activities for a contact
CREATE INDEX idx_activities_contact ON activities(org_id, contact_id, created_at DESC);

-- Task management: overdue tasks
CREATE INDEX idx_activities_tasks ON activities(org_id, member_id, due_date) 
  WHERE type = 'TASK' AND is_completed = false;

-- ============================================
-- AI: Vector similarity search
-- ============================================

-- Using IVFFlat for approximate nearest neighbor
CREATE INDEX idx_embeddings_vector ON embeddings 
  USING ivfflat (vector vector_cosine_ops) WITH (lists = 100);
```

### 5.3 Indexing Rules

| Rule | Rationale |
|:--|:--|
| Every index starts with `org_id` | RLS-compatible, partition-like performance |
| Use partial indexes with `WHERE deleted_at IS NULL` | Skip soft-deleted rows, smaller index |
| Compound indexes follow query filter order | `(org_id, status, created_at)` matches common `WHERE org_id = ? AND status = ? ORDER BY created_at` |
| GIN for JSONB, but only on queried tables | `contacts.custom_fields` (queried), not `deal.metadata` (rarely filtered) |
| No indexes on `messages.content` | Too large, use full-text search via `tsvector` column if needed |

---

## 6. Query Patterns & Optimization

### 6.1 Common Query Patterns

| Pattern | Query | Optimization |
|:--|:--|:--|
| **Contact list (paginated)** | `WHERE org_id = ? AND status = ? ORDER BY created_at DESC LIMIT 25 OFFSET ?` | Cursor-based pagination (using `id` + `created_at`), avoid OFFSET >1000 |
| **Contact search** | `WHERE org_id = ? AND (first_name ILIKE '%query%' OR last_name ILIKE '%query%' OR email_hash = ?)` | pg_trgm GIN index for fuzzy, hash for exact email |
| **Pipeline Kanban** | `WHERE org_id = ? AND pipeline_id = ? GROUP BY stage_id` + aggregates | Compound index, materialized SUM in application |
| **Conversation inbox** | `WHERE org_id = ? AND status = 'OPEN' ORDER BY last_message_at DESC` | Partial index on status=OPEN |
| **Contact timeline** | `(SELECT activities) UNION ALL (SELECT messages via conversations) ORDER BY created_at` | Separate queries, merge in application |
| **Campaign audience** | Dynamic segment: parse `filters` JSON → build SQL WHERE clause | Cache segment count, rebuild on contact changes |
| **Dashboard aggregates** | `COUNT(deals WHERE won_at > now() - interval '30 days')` | Redis cache (10min TTL), background refresh |

### 6.2 Pagination Strategy

```typescript
// ❌ BAD: Offset-based (gets slower with larger offsets)
// SELECT * FROM contacts WHERE org_id = ? OFFSET 50000 LIMIT 25
// PostgreSQL must scan 50,025 rows!

// ✅ GOOD: Cursor-based pagination
interface CursorPagination {
  cursor?: string;  // Base64 encoded { id, createdAt }
  limit: number;    // Max 100
}

// SELECT * FROM contacts
// WHERE org_id = ?
//   AND (created_at, id) < (cursor_created_at, cursor_id)
// ORDER BY created_at DESC, id DESC
// LIMIT 25
```

### 6.3 N+1 Prevention

```typescript
// ❌ N+1 Problem: Fetching contacts with their tags
const contacts = await prisma.contact.findMany({ where: { orgId } });
for (const c of contacts) {
  c.tags = await prisma.tag.findMany({ where: { contactId: c.id } });
  // This is N+1! 25 contacts = 26 queries!
}

// ✅ Eager loading with Prisma include
const contacts = await prisma.contact.findMany({
  where: { orgId },
  include: {
    tags: { include: { tag: true } },
    company: true,
  },
  take: 25,
});
// Just 1 query with JOINs
```

---

## 7. Data Types & Conventions

### 7.1 Column Naming Conventions

| Convention | Example | Rationale |
|:--|:--|:--|
| snake_case for columns | `first_name`, `org_id` | PostgreSQL convention |
| `_id` suffix for foreign keys | `contact_id`, `org_id` | Clear FK identification |
| `_at` suffix for timestamps | `created_at`, `deleted_at` | Consistent timestamp naming |
| `is_` prefix for booleans | `is_active`, `is_completed` | Clear boolean identification |
| `_encrypted` suffix for PII | `email_encrypted` | Signals encryption at rest |
| `_hash` suffix for hash lookups | `email_hash`, `phone_hash` | Signals one-way hash for search |
| `_count` suffix for denormalized counts | `unread_count` | Signals maintained counter |

### 7.2 Data Type Choices

| Data | PostgreSQL Type | Why Not Alternative |
|:--|:--|:--|
| IDs | `UUID` (v4) | Not `SERIAL` — no sequential guessing, merge-safe |
| Money | `DECIMAL(15,2)` | Not `FLOAT` — no floating-point rounding errors |
| Timestamps | `TIMESTAMPTZ` | Not `TIMESTAMP` — timezone-aware, stored as UTC |
| Enums | PostgreSQL `ENUM` | Not `VARCHAR` — DB-level validation, smaller storage |
| JSON data | `JSONB` | Not `JSON` — indexable, queryable, supports operators |
| Long text | `TEXT` | Not `VARCHAR(n)` — no arbitrary limits, same performance |
| Encrypted PII | `TEXT` (encrypted) | Not raw — AES-256-GCM encrypted before storage |
| AI vectors | `vector(1536)` | pgvector extension, 1536 = OpenAI embedding dimension |

---

## 8. Migration Strategy

### 8.1 Migration Rules

| Rule | Implementation |
|:--|:--|
| **Never drop columns in production** | Add new column → migrate data → deploy new code → drop old column |
| **Always add columns as nullable first** | `ALTER TABLE ADD COLUMN x TEXT NULL` → backfill → add NOT NULL |
| **Use Prisma migrations** | `prisma migrate dev` locally, `prisma migrate deploy` in CI/CD |
| **Backward-compatible changes only** | New code must work with both old and new schema |
| **Test migrations on copy of prod data** | Restore backup → run migration → verify |

### 8.2 Migration Workflow

```mermaid
flowchart LR
    Dev[Developer changes<br/>schema.prisma] --> Generate[prisma migrate dev<br/>--name descriptive_name]
    Generate --> Review[Review generated SQL<br/>in migrations/ folder]
    Review --> Test[Run against test DB<br/>with production-like data]
    Test --> PR[Create PR with<br/>migration + code changes]
    PR --> CI[CI: prisma migrate deploy<br/>on staging DB]
    CI --> Prod[Deploy: prisma migrate deploy<br/>on production DB]
    
    style Dev fill:#3b82f6,color:#fff
    style Prod fill:#ef4444,color:#fff
```

### 8.3 High-Volume Table Partitioning (Future)

When tables exceed 50M rows, consider partitioning:

```sql
-- Example: Partition messages by month
CREATE TABLE messages (
    id UUID DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL,
    content TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
) PARTITION BY RANGE (created_at);

-- Create monthly partitions
CREATE TABLE messages_2026_01 PARTITION OF messages
  FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');

CREATE TABLE messages_2026_02 PARTITION OF messages
  FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');

-- Auto-create future partitions via pg_partman extension
```

| Table | Partition Strategy | Trigger |
|:--|:--|:--|
| `messages` | Range by `created_at` (monthly) | When > 50M rows |
| `send_logs` | Range by `sent_at` (monthly) | When > 25M rows |
| `audit_logs` | Range by `created_at` (monthly) | When > 10M rows |
| `activities` | Range by `created_at` (quarterly) | When > 10M rows |

---

## 9. Backup & Recovery

### 9.1 Backup Strategy

| Type | Frequency | Retention | Tool | RPO |
|:--|:--|:--|:--|:--|
| **Full backup** | Daily (2 AM IST) | 30 days | pg_dump + compression | 24h |
| **WAL archiving** | Continuous | 7 days | pg_basebackup + WAL | < 1h |
| **Logical backup** | Weekly | 90 days | pg_dump (SQL format) | 7d |
| **S3 file backup** | Daily | 90 days | aws s3 sync | 24h |

### 9.2 Recovery Procedures

| Scenario | Recovery Method | RTO |
|:--|:--|:--|
| Accidental deletion (soft delete) | Restore `deleted_at` to NULL | < 5 min |
| Accidental deletion (hard) | Point-in-time recovery from WAL | < 1 hour |
| Database corruption | Full backup restore + WAL replay | < 4 hours |
| Complete server failure | New server + latest full backup | < 4 hours |
| Ransomware / attack | Off-site backup restore (S3) | < 8 hours |

---

## 📎 Appendix

### A. Database Statistics

| Metric | Count |
|:--|:--|
| Models (tables) | 42 |
| Enums | 18 |
| Indexes | 35+ |
| Relations | 45+ |
| JSONB columns | 18 |
| Encrypted columns | 4 |

> **Note**: Includes 5 automation tables (#36–40 from Phase 9) and 2 campaign journey tables (#41–42 from Phase 10).

### A.1 Campaign Journey Tables (Phase 10) 🆕

> **Source**: [26_Campaign_Orchestration_Feasibility.md](./26_Campaign_Orchestration_Feasibility.md)

| # | Module | Table | Rows (Year 1 Est.) | RLS | Soft Delete | Notes |
|:--|:--|:--|:--|:--:|:--:|:--|
| 41 | Journeys | `campaign_journeys` | 25,000 | ✅ | ✅ | Journey flow definitions (nodes, edges, trigger config) |
| 42 | Journeys | `journey_enrollments` | 5,000,000 | ✅ | ❌ | Per-contact journey state (current node, next action, channels sent) |

### B. Database Size Estimates (Year 1)

| Table | Rows | Avg Row Size | Est. Table Size | Est. Index Size |
|:--|:--|:--|:--|:--|
| contacts | 2.5M | 512 bytes | 1.2 GB | 800 MB |
| messages | 10M | 1 KB | 10 GB | 3 GB |
| activities | 5M | 256 bytes | 1.2 GB | 600 MB |
| send_logs | 25M | 128 bytes | 3 GB | 1.5 GB |
| embeddings | 500K | 6 KB (vector) | 3 GB | 1.5 GB |
| journey_enrollments 🆕 | 5M | 384 bytes | 1.8 GB | 900 MB |
| **Total** | | | **~22 GB** | **~9 GB** |

### C. Cross-Reference

| This Document | Referenced By |
|:--|:--|
| ER Diagrams → | Domain Model (entity definitions) |
| Prisma Schema → | All sprint implementation files |
| RLS Design → | System Architecture (multi-tenancy) |
| Indexing → | API Design (query performance) |
| Migration Strategy → | Shared/Database_Schema_Evolution.md |
| Campaign Journeys → | 26_Campaign_Orchestration_Feasibility.md (data model) 🆕 |

---

> **Document Status**: Draft v1.0  
> **Interview Focal Points**: ER diagrams, RLS multi-tenancy, indexing strategy, N-1 prevention, cursor pagination  
> **Feeds Into**: `05_API_Design.md`, `Implementation/Shared/Database_Schema_Evolution.md`, all sprint files
