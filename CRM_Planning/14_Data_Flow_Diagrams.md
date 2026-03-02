# 14 — Data Flow Diagrams

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Notation**: DFD (Yourdon/DeMarco) + Mermaid  
> **Status**: Draft  
> **Prerequisite**: [04_Database_Design](./04_Database_Design.md), [13_Technical_Flow_Diagrams](./13_Technical_Flow_Diagrams.md)

---

## Table of Contents

1. [System Context (Level 0)](#1-system-context-level-0)
2. [Core System DFD (Level 1)](#2-core-system-dfd-level-1)
3. [Data Lifecycle Per Entity](#3-data-lifecycle-per-entity)
4. [Cross-Module Data Flow](#4-cross-module-data-flow)
5. [Event-Driven Data Flow](#5-event-driven-data-flow)
6. [Data Transformation Pipeline](#6-data-transformation-pipeline)
7. [Caching Data Flow](#7-caching-data-flow)
8. [Data Import/Export Flow](#8-data-importexport-flow)

---

## 1. System Context (Level 0)

### 1.1 Context DFD

```mermaid
graph TB
    subgraph External["External Entities"]
        SMB["👤 SMB Owner<br/>(Admin)"]
        Agent["👤 Agent"]
        Customer["👤 End Customer<br/>(WhatsApp)"]
        Meta["🌐 Meta Platform<br/>(WA, IG, FB)"]
        OpenAI["🌐 OpenAI<br/>(GPT-4o)"]
        Razorpay["🌐 Razorpay"]
    end
    
    subgraph System["ApnaStack Platform"]
        Core["📦 ApnaStack<br/>CRM + Marketing<br/>+ Communication"]
    end
    
    SMB -->|"config, campaigns,<br/>team invites"| Core
    Core -->|"dashboards, reports,<br/>analytics"| SMB
    
    Agent -->|"messages, contacts,<br/>deal updates"| Core
    Core -->|"conversations,<br/>notifications, AI replies"| Agent
    
    Customer -->|"WA/IG/FB messages"| Meta
    Meta -->|"webhooks<br/>(inbound messages)"| Core
    Core -->|"API calls<br/>(outbound messages)"| Meta
    Meta -->|"delivery receipts"| Core
    
    Core -->|"prompts,<br/>embeddings"| OpenAI
    OpenAI -->|"completions,<br/>vectors"| Core
    
    Core -->|"subscriptions"| Razorpay
    Razorpay -->|"payment events"| Core
    
    style System fill:#3b82f6,color:#fff
    style External fill:#f1f5f9,color:#334155
```

---

## 2. Core System DFD (Level 1)

### 2.1 Module-Level Data Flow

```mermaid
graph TB
    subgraph External["External"]
        User["👤 User"]
        WA["📱 WhatsApp API"]
        Social["📱 IG/FB API"]
        AI["🤖 OpenAI"]
        Pay["💳 Razorpay"]
    end
    
    subgraph Modules["ApnaStack Modules"]
        Auth["🔐 Auth<br/>Module"]
        CRM["📊 CRM<br/>Module"]
        Comms["💬 Communication<br/>Module"]
        Marketing["📢 Marketing<br/>Module"]
        Intel["🧠 Intelligence<br/>Module"]
        Platform["⚙️ Platform<br/>Module"]
    end
    
    subgraph Stores["Data Stores"]
        PG[("PostgreSQL<br/>(35 tables)")]
        Redis[("Redis<br/>(cache + queues)")]
        MinIO[("MinIO<br/>(files)")]
    end
    
    User -->|"credentials"| Auth
    Auth -->|"JWT token"| User
    Auth -->|"member, org"| PG
    
    User -->|"CRUD ops"| CRM
    CRM -->|"contacts, deals"| PG
    CRM -->|"cached lists"| Redis
    
    WA -->|"inbound msgs"| Comms
    Comms -->|"outbound msgs"| WA
    Social -->|"DMs"| Comms
    Comms -->|"messages, convos"| PG
    Comms -->|"media files"| MinIO
    
    User -->|"campaigns"| Marketing
    Marketing -->|"segments, sends"| PG
    Marketing -->|"send queue"| Redis
    
    Comms -->|"context"| Intel
    Intel -->|"prompts"| AI
    AI -->|"completions"| Intel
    Intel -->|"scores, replies"| PG
    Intel -->|"embeddings"| PG
    
    User -->|"billing"| Platform
    Platform -->|"checkout"| Pay
    Pay -->|"events"| Platform
    Platform -->|"subscriptions"| PG
    
    style Modules fill:#3b82f6,color:#fff
    style Stores fill:#22c55e,color:#fff
```

---

## 3. Data Lifecycle Per Entity

### 3.1 Contact Data Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Created: Manual create / CSV import / WA auto-create
    Created --> Active: First interaction
    
    state Active {
        [*] --> Lead: Default status
        Lead --> Qualified: Agent qualifies
        Qualified --> Customer: Deal won
        Customer --> Churned: No activity 90d
        Churned --> Qualified: Re-engagement
    }
    
    Active --> Merged: Duplicate detected
    Merged --> Active: Surviving record enhanced
    
    Active --> SoftDeleted: User deletes
    SoftDeleted --> Active: Undo (within 30d)
    SoftDeleted --> HardDeleted: After 30 days
    HardDeleted --> [*]
    
    Active --> Exported: Data export request
    Exported --> Active: Export complete
```

**Contact Data Transformations:**

| Stage | Data Operation | Storage |
|:--|:--|:--|
| **Ingest** | Validate (Zod) → Encrypt PII (AES-256) → Hash for dedup (SHA-256) | PostgreSQL |
| **Enrich** | Auto-detect channel, merge WA profile, compute lead score | PostgreSQL + Redis |
| **Query** | Decrypt PII on read → format for API response | Memory → API |
| **Cache** | Contact detail cached (TTL: 1 min), lists cached (TTL: 2 min) | Redis |
| **Export** | Decrypt PII → format CSV/JSON → stream to client | Memory → HTTP |
| **Delete** | Soft-delete (30d) → Hard-delete + CASCADE + purge cache | PostgreSQL + Redis |

### 3.2 Message Data Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Received: Inbound webhook
    [*] --> Queued: Agent sends

    Received --> Stored: Worker processes
    Stored --> Indexed: For search
    
    Queued --> Sent: API call success
    Queued --> Failed: API error (after retries)
    Failed --> Queued: Manual retry
    
    Sent --> Delivered: Delivery webhook
    Delivered --> Read: Read webhook
    
    Stored --> Archived: After 2 years
    Read --> Archived: After 2 years
    Archived --> [*]: Purged per retention
```

**Message Volume Projections:**

| Phase | Messages/Month | Storage Growth | Table Size |
|:--|:--:|:--:|:--:|
| MVP (50 orgs) | 50K | 100 MB/mo | 500 MB |
| Growth (200 orgs) | 500K | 1 GB/mo | 6 GB |
| Scale (1K orgs) | 5M | 10 GB/mo | 50 GB |

### 3.3 Deal Data Lifecycle

```mermaid
stateDiagram-v2
    [*] --> New: Deal created
    
    state Pipeline {
        New --> Contacted: First outreach
        Contacted --> Qualified: Requirements confirmed
        Qualified --> Proposal: Proposal sent
        Proposal --> Negotiation: Counter-offer
        Negotiation --> Proposal: Revised proposal
    }
    
    Pipeline --> Won: Deal closed ✅
    Pipeline --> Lost: Deal lost ❌
    
    Won --> [*]: Archived after 1yr
    Lost --> Pipeline: Deal reopened
    Lost --> [*]: Archived after 6mo
    
    note right of Won
        Triggers:
        - Contact → Customer status
        - Revenue recognition
        - Win notification
        - Workflow automation
    end note
```

---

## 4. Cross-Module Data Flow

### 4.1 Contact Touches Multiple Modules

```mermaid
graph LR
    subgraph CRM["CRM Module"]
        Contact["Contact Record<br/>firstName, email,<br/>phone, status, tags"]
    end
    
    subgraph Comms["Communication"]
        Convo["Conversations[]"]
        Msgs["Messages[]"]
    end
    
    subgraph Marketing["Marketing"]
        Segment["Segment membership"]
        SendLog["Campaign send logs"]
    end
    
    subgraph Intel["Intelligence"]
        Score["Lead Score (0-100)"]
        Sentiment["Sentiment Analysis"]
    end
    
    subgraph Deals["Deal Management"]
        Deal["Deals[]"]
        Activity["Activities[]"]
    end
    
    Contact -->|"contactId FK"| Convo
    Contact -->|"participates in"| Msgs
    Contact -->|"matched by"| Segment
    Contact -->|"sent to"| SendLog
    Contact -->|"scored at"| Score
    Contact -->|"analyzed for"| Sentiment
    Contact -->|"associated with"| Deal
    Contact -->|"logged in"| Activity
    
    style CRM fill:#3b82f6,color:#fff
    style Comms fill:#22c55e,color:#fff
    style Marketing fill:#f59e0b,color:#fff
    style Intel fill:#8b5cf6,color:#fff
    style Deals fill:#ef4444,color:#fff
```

### 4.2 Cross-Module Event Flow

```mermaid
graph TB
    subgraph Events["Domain Events (Internal Bus)"]
        E1["contact.created"]
        E2["message.received"]
        E3["deal.stage_changed"]
        E4["deal.won"]
        E5["campaign.sent"]
        E6["contact.score_changed"]
    end
    
    subgraph Consumers["Event Consumers"]
        C1["Marketing → Add to 'new contacts' segment"]
        C2["Intelligence → Generate smart replies<br/>CRM → Update lastActivityAt"]
        C3["Automation → Trigger workflows<br/>CRM → Log activity"]
        C4["CRM → Update contact status: CUSTOMER<br/>Analytics → Revenue recognition"]
        C5["CRM → Update contact lastContactedAt"]
        C6["CRM → Update contact leadScore badge"]
    end
    
    E1 --> C1
    E2 --> C2
    E3 --> C3
    E4 --> C4
    E5 --> C5
    E6 --> C6
    
    style Events fill:#6366f1,color:#fff
    style Consumers fill:#22c55e,color:#fff
```

### 4.3 Data Dependency Graph

```mermaid
graph TD
    Org["Organization<br/>(root tenant)"] --> Member["Member<br/>(users)"]
    Org --> Contact["Contact"]
    Org --> Pipeline["Pipeline"]
    Org --> Channel["Channel Config"]
    Org --> Segment["Segment"]
    
    Contact --> Company["Company<br/>(optional)"]
    Contact --> Conversation["Conversation"]
    Contact --> Deal["Deal"]
    Contact --> Tag["Tag<br/>(many-to-many)"]
    Contact --> Activity["Activity"]
    
    Pipeline --> Stage["Stage"]
    Stage --> Deal
    Deal --> Activity
    
    Conversation --> Message["Message"]
    Message --> Attachment["Attachment<br/>(MinIO)"]
    
    Segment --> Campaign["Campaign"]
    Campaign --> SendLog["Send Log"]
    Channel --> Campaign
    
    Member --> Conversation
    Member --> Deal
    Member --> Activity
    
    style Org fill:#ef4444,color:#fff
    style Contact fill:#3b82f6,color:#fff
    style Deal fill:#f59e0b,color:#fff
    style Message fill:#22c55e,color:#fff
    style Campaign fill:#8b5cf6,color:#fff
```

---

## 5. Event-Driven Data Flow

### 5.1 Event Bus Architecture

```mermaid
graph LR
    subgraph Producers["Event Producers"]
        P1["CRM Service"]
        P2["Communication Service"]
        P3["Marketing Service"]
        P4["Webhook Controller"]
    end
    
    subgraph Bus["Event Bus (NestJS EventEmitter + BullMQ)"]
        Sync["Synchronous Events<br/>(in-process, <10ms)"]
        Async["Async Events<br/>(BullMQ queues)"]
    end
    
    subgraph Consumers["Event Consumers"]
        C1["Activity Logger"]
        C2["Automation Engine"]
        C3["Analytics Aggregator"]
        C4["Notification Service"]
        C5["Lead Scorer"]
        C6["Cache Invalidator"]
    end
    
    P1 & P2 & P3 & P4 --> Bus
    Bus --> C1 & C2 & C3 & C4 & C5 & C6
    
    style Producers fill:#3b82f6,color:#fff
    style Bus fill:#f59e0b,color:#fff
    style Consumers fill:#22c55e,color:#fff
```

### 5.2 Event Catalog

| Event | Producer | Sync Consumers | Async Consumers |
|:--|:--|:--|:--|
| `contact.created` | CRM | Cache invalidate | Segment recompute, welcome workflow |
| `contact.updated` | CRM | Cache invalidate | Segment recompute, score check |
| `contact.deleted` | CRM | Cache purge | Cascade cleanup |
| `deal.created` | CRM | Cache invalidate | Workflow check |
| `deal.stage_changed` | CRM | Cache invalidate | Activity log, workflow trigger, notification |
| `deal.won` | CRM | Cache invalidate | Contact status update, revenue log, celebration notification |
| `deal.lost` | CRM | Cache invalidate | Activity log, loss-reason analytics |
| `message.received` | Webhook | — | Store, smart-reply, score update, auto-assign |
| `message.sent` | Communication | — | Status tracking, lastContactedAt update |
| `message.status_changed` | Webhook | — | Campaign stats (if campaign message) |
| `campaign.scheduled` | Marketing | — | Queue batch sends |
| `campaign.completed` | Worker | — | Analytics compute, email report |
| `workflow.triggered` | Automation | — | Execute workflow steps |
| `member.invited` | Platform | — | Send invitation email |
| `subscription.charged` | Webhook | — | Plan upgrade, invoice creation |

### 5.3 Queue Topology

```mermaid
graph TB
    subgraph Queues["BullMQ Queues"]
        Q1["📱 whatsapp<br/>concurrency: 10<br/>rate: 50/sec"]
        Q2["📢 campaigns<br/>concurrency: 5<br/>rate: 50/sec"]
        Q3["⚙️ workflows<br/>concurrency: 3"]
        Q4["📧 emails<br/>concurrency: 5<br/>rate: 10/sec"]
        Q5["🤖 ai<br/>concurrency: 5<br/>rate: 30/min"]
    end
    
    subgraph DLQ["Dead Letter Queues"]
        D1["whatsapp-dlq"]
        D2["campaigns-dlq"]
        D3["workflows-dlq"]
        D4["emails-dlq"]
        D5["ai-dlq"]
    end
    
    Q1 -->|"3 retries failed"| D1
    Q2 -->|"3 retries failed"| D2
    Q3 -->|"3 retries failed"| D3
    Q4 -->|"5 retries failed"| D4
    Q5 -->|"2 retries failed"| D5
    
    style Queues fill:#3b82f6,color:#fff
    style DLQ fill:#ef4444,color:#fff
```

---

## 6. Data Transformation Pipeline

### 6.1 Inbound WhatsApp Message Pipeline

```mermaid
graph LR
    subgraph Input["Raw Input"]
        WH["Meta Webhook<br/>Payload"]
    end
    
    subgraph T1["Transform 1"]
        Verify["HMAC Verify<br/>(security)"]
    end
    
    subgraph T2["Transform 2"]
        Map["ACL Mapper<br/>(WA → Domain)"]
    end
    
    subgraph T3["Transform 3"]
        Enrich["Enrich<br/>+ Upsert Contact<br/>+ Find/Create Convo"]
    end
    
    subgraph T4["Transform 4"]
        Store["Persist<br/>PostgreSQL"]
    end
    
    subgraph T5["Transform 5"]
        Fan["Fan-out Events<br/>WS + AI + Automation"]
    end
    
    WH --> Verify --> Map --> Enrich --> Store --> Fan
    
    style Input fill:#ef4444,color:#fff
    style T1 fill:#f59e0b,color:#fff
    style T2 fill:#eab308,color:#fff
    style T3 fill:#22c55e,color:#fff
    style T4 fill:#3b82f6,color:#fff
    style T5 fill:#8b5cf6,color:#fff
```

**Data shape at each stage:**

```
Stage 1 (Raw):     { entry: [{ changes: [{ value: { messages: [{ id, from, type, text }] } }] }] }
Stage 2 (Mapped):  { direction: INBOUND, type: TEXT, content: "Hello", externalId: "wamid.xxx" }  
Stage 3 (Enriched):{ ...mapped, contactId: "uuid", conversationId: "uuid", orgId: "uuid" }
Stage 4 (Stored):  { id: "uuid", ...enriched, createdAt, updatedAt }
Stage 5 (Events):  message:new → [WebSocket, AI smart-reply, automation check, activity log]
```

### 6.2 Campaign Send Pipeline

```mermaid
graph LR
    subgraph Input["Input"]
        Campaign["Campaign<br/>segmentId<br/>templateId"]
    end
    
    subgraph Resolve["Resolve"]
        Segment["Segment Query<br/>→ Contact IDs"]
        Template["Load Template<br/>+ Variables"]
    end
    
    subgraph Batch["Batch (50/batch)"]
        Personalize["Personalize<br/>{{ firstName }}<br/>{{ company }}"]
        Validate["Validate<br/>24h window?<br/>opt-out?"]
    end
    
    subgraph Send["Send"]
        API["WhatsApp API<br/>POST /messages"]
        Log["Store send_log<br/>status: SENT"]
    end
    
    subgraph Track["Track"]
        Receipt["Delivery receipt<br/>→ update status"]
        Stats["Aggregate stats<br/>(Redis counter)"]
    end
    
    Campaign --> Resolve --> Batch --> Send --> Track
    
    style Input fill:#6366f1,color:#fff
    style Resolve fill:#3b82f6,color:#fff
    style Batch fill:#22c55e,color:#fff
    style Send fill:#f59e0b,color:#fff
    style Track fill:#8b5cf6,color:#fff
```

### 6.3 Analytics Aggregation Pipeline

```mermaid
graph TB
    subgraph Source["Raw Data Sources"]
        Messages["messages table"]
        Deals["deals table"]
        SendLogs["send_logs table"]
        Activities["activities table"]
    end
    
    subgraph Aggregate["Aggregation Layer (SQL)"]
        MsgAgg["Daily message counts<br/>by channel, direction"]
        DealAgg["Pipeline value by stage<br/>Win/loss rates"]
        CampAgg["Campaign performance<br/>delivery/read/reply rates"]
        ActAgg["Activity counts<br/>by type, by agent"]
    end
    
    subgraph Cache["Cache Layer (Redis)"]
        DashCache["dashboard:{orgId}<br/>TTL: 5 min"]
    end
    
    subgraph Present["Presentation"]
        KPI["KPI Cards"]
        Charts["Charts (Recharts)"]
        Tables["Report Tables"]
    end
    
    Source --> Aggregate --> Cache --> Present
    
    style Source fill:#3b82f6,color:#fff
    style Aggregate fill:#f59e0b,color:#fff
    style Cache fill:#22c55e,color:#fff
    style Present fill:#8b5cf6,color:#fff
```

---

## 7. Caching Data Flow

### 7.1 Cache-Aside Pattern

```mermaid
sequenceDiagram
    participant App as Application
    participant Cache as Redis Cache
    participant DB as PostgreSQL
    
    Note over App,DB: Read Path (Cache-Aside)
    App->>Cache: GET contacts:list:{orgId}:{filters_hash}
    alt Cache HIT
        Cache-->>App: Cached data ✅
    else Cache MISS
        App->>DB: SELECT contacts WHERE org_id = ?
        DB-->>App: Results
        App->>Cache: SET contacts:list:{orgId}:{hash} TTL:120s
        App->>App: Return results
    end
    
    Note over App,DB: Write Path (Cache Invalidation)
    App->>DB: INSERT/UPDATE/DELETE contact
    App->>Cache: DEL contacts:list:{orgId}:*
    App->>Cache: DEL contacts:detail:{contactId}
    Note over Cache: Pattern-based invalidation<br/>clears all list variations
```

### 7.2 Cache Key Map

| Key Pattern | Data | TTL | Invalidated By |
|:--|:--|:--:|:--|
| `contacts:list:{orgId}:{hash}` | Paginated contact list | 2 min | Contact create/update/delete |
| `contacts:detail:{id}` | Single contact | 1 min | Contact update/delete |
| `deals:pipeline:{orgId}:{pipelineId}` | Pipeline board data | 30s | Deal create/update/move |
| `conversations:list:{orgId}` | Conversation list | 30s | New message, status change |
| `dashboard:{orgId}` | Dashboard KPIs | 5 min | Periodic refresh |
| `search:{orgId}:{query}` | Search results | 1 min | Any relevant entity change |
| `smart-reply:{convId}:{msgId}` | AI suggestions | 2 min | New message received |
| `campaign:stats:{campaignId}` | Campaign metrics | Real-time | Delivery webhooks (HINCRBY) |
| `org:settings:{orgId}` | Org configuration | 15 min | Settings update |

---

## 8. Data Import/Export Flow

### 8.1 CSV Import Pipeline

```mermaid
graph TB
    subgraph Upload["1. Upload"]
        File["CSV File<br/>(max 10MB)"]
        Parse["Parse headers<br/>detect encoding"]
    end
    
    subgraph Map["2. Column Mapping"]
        Auto["Auto-detect<br/>(firstName, email, phone)"]
        Manual["Manual mapping<br/>(custom fields)"]
        Preview["Preview 5 rows"]
    end
    
    subgraph Validate["3. Validation"]
        Schema["Zod per-row<br/>validation"]
        Dedup["Duplicate check<br/>(phone_hash)"]
        Stats["Valid: 2,480<br/>Invalid: 15<br/>Duplicate: 5"]
    end
    
    subgraph Process["4. Batch Insert"]
        Batch["100 rows/batch<br/>with UPSERT"]
        Progress["WebSocket<br/>progress %"]
    end
    
    subgraph Result["5. Report"]
        Summary["Created: 2,480<br/>Updated: 0<br/>Skipped: 20<br/>Errors: 0"]
        Download["Download error<br/>rows CSV"]
    end
    
    Upload --> Map --> Validate --> Process --> Result
    
    style Upload fill:#3b82f6,color:#fff
    style Map fill:#22c55e,color:#fff
    style Validate fill:#f59e0b,color:#fff
    style Process fill:#8b5cf6,color:#fff
    style Result fill:#6366f1,color:#fff
```

### 8.2 Data Export Pipeline

```mermaid
graph LR
    subgraph Request["Request"]
        Export["POST /contacts/export<br/>{ format, filters, fields }"]
    end
    
    subgraph Process["Async Process"]
        Queue["BullMQ job"]
        Query["SELECT + cursor<br/>paginate 1000/batch"]
        Decrypt["Decrypt PII<br/>(AES-256 → plaintext)"]
        Format["Format rows<br/>(CSV or JSON)"]
        Write["Stream to file<br/>(MinIO temp)"]
    end
    
    subgraph Deliver["Deliver"]
        URL["Signed URL<br/>(1h expiry)"]
        Notify["WebSocket:<br/>export:ready"]
    end
    
    Request --> Process --> Deliver
    
    style Request fill:#3b82f6,color:#fff
    style Process fill:#f59e0b,color:#fff
    style Deliver fill:#22c55e,color:#fff
```

---

## 📎 Appendix

### A. Diagram Inventory

| Section | Diagrams | Type |
|:--|:--:|:--|
| System Context | 1 | DFD Level 0 |
| Core System | 1 | DFD Level 1 |
| Data Lifecycle | 3 | State diagrams |
| Cross-Module | 3 | Dependency + event flow |
| Event-Driven | 3 | Architecture + catalog + topology |
| Transformation | 3 | Pipeline diagrams |
| Caching | 1 sequence + 1 table | Cache-aside |
| Import/Export | 2 | Pipeline diagrams |
| **Total** | **17 diagrams** | |

### B. Data Volume Projections

| Entity | Year 1 Rows | Avg Row Size | Total Size | Growth/Month |
|:--|:--:|:--:|:--:|:--:|
| Messages | 10M | 1 KB | 10 GB | 800K rows |
| Send Logs | 25M | 200 B | 5 GB | 2M rows |
| Activities | 5M | 500 B | 2.5 GB | 400K rows |
| Contacts | 500K | 2 KB | 1 GB | 40K rows |
| Deals | 200K | 1 KB | 200 MB | 16K rows |
| **Total** | **~41M** | | **~20 GB** | |

### C. Cross-Reference

| This Document | Referenced By |
|:--|:--|
| Context DFD → | System Architecture (C4 Level 1) |
| Event catalog → | Integration Architecture (domain events) |
| Cache key map → | System Architecture (cache strategy) |
| Data lifecycle → | Database Design (retention), Security (deletion) |
| Queue topology → | Infrastructure Design (BullMQ) |

---

> **Document Status**: Draft v1.0  
> **Interview Focal Points**: Level 0/1 DFDs, contact data lifecycle with encryption stages, event-driven architecture, cache-aside pattern, data volume projections  
> **Feeds Into**: Sprint implementation files, Database Design, Performance tuning
