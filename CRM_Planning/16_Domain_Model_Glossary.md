# 16 — Domain Model & Glossary (DDD)

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Methodology**: Domain-Driven Design (Eric Evans, 2003)  
> **Status**: Draft  
> **Why This Exists**: A shared language ensures every developer, document, and AI prompt uses the same terms. This prevents bugs caused by semantic ambiguity (e.g., is a "contact" the same as a "lead"?).

---

## Table of Contents

1. [Ubiquitous Language](#1-ubiquitous-language)
2. [Bounded Contexts](#2-bounded-contexts)
3. [Context Map](#3-context-map)
4. [Aggregate Roots & Entities](#4-aggregate-roots--entities)
5. [Value Objects](#5-value-objects)
6. [Domain Events Catalog](#6-domain-events-catalog)
7. [Entity Lifecycle Diagrams](#7-entity-lifecycle-diagrams)
8. [Anti-Corruption Layers](#8-anti-corruption-layers)
9. [Domain Rules & Invariants](#9-domain-rules--invariants)

---

## 1. Ubiquitous Language

> **Rule**: Every developer, document, database column, API endpoint, and UI label MUST use these exact terms. No synonyms. If the term is wrong, change it here first, then everywhere else.

### 1.1 Core Business Terms

| Term | Definition | NOT Called | Example |
|:--|:--|:--|:--|
| **Organization** | A tenant/company account. All data belongs to exactly one Organization. | Account, Workspace, Tenant | "Priya's Dental Clinic" |
| **Member** | A person who belongs to an Organization and can log in. Has exactly one Role. | User, Agent, Operator | "Ravi (Sales Manager)" |
| **Role** | A set of permissions assigned to a Member. Predefined: `ADMIN`, `MANAGER`, `AGENT`, `VIEWER`. | Permission Group, Access Level | "Neha has the MANAGER role" |
| **Contact** | An external person the Organization interacts with. May be a lead, customer, or partner. | Lead, Prospect, Client, User | "Amit Shah — amit@email.com — +91 98765 43210" |
| **Company** | An external organization. Contacts belong to Companies. | Account, Firm, Business | "TechCorp Pvt Ltd" |
| **Lead** | A Contact who has shown interest but hasn't transacted. Lead is a `status` on Contact, NOT a separate entity. | Prospect, Inquiry | "Contact with status=LEAD" |
| **Customer** | A Contact who has at least one Won deal. Customer is a `status` on Contact. | Client, Buyer | "Contact with status=CUSTOMER" |
| **Deal** | A potential revenue opportunity linked to a Contact. Moves through Pipeline stages. | Opportunity, Sale, Ticket | "Website Redesign — ₹2,50,000 — Proposal stage" |
| **Pipeline** | An ordered sequence of Stages that Deals progress through. | Funnel, Sales Process | "Default Sales Pipeline" |
| **Stage** | A step in a Pipeline. Has a name, order, probability, and type (open/won/lost). | Phase, Step, Status | "Negotiation (probability: 60%)" |
| **Activity** | A recorded interaction with a Contact (call, note, email, meeting, task). | Event, Log, History Item | "Call with Amit — 15 min — discussed pricing" |
| **Task** | A to-do item with assignee, due date, and status. A subtype of Activity. | Action Item, Reminder | "Follow up with Priya — due tomorrow" |
| **Tag** | A label attached to Contacts, Deals, or Conversations for categorization. | Label, Category, Group | "VIP", "Hot Lead", "Education" |
| **Custom Field** | A user-defined data field added to Contacts, Companies, or Deals. Stored in JSONB. | Extra Field, Attribute | "Preferred Language: Hindi" |

### 1.2 Communication Terms

| Term | Definition | NOT Called | Example |
|:--|:--|:--|:--|
| **Conversation** | A thread of messages between a Contact and the Organization on a specific Channel. | Chat, Thread, Ticket | "WhatsApp conversation with Amit" |
| **Message** | A single unit of communication within a Conversation. Has direction (inbound/outbound). | Text, Reply, Chat Message | "Hi, I'd like to know about your services" |
| **Channel** | The communication medium. Values: `WHATSAPP`, `INSTAGRAM`, `FACEBOOK`, `EMAIL`, `WEB_CHAT`, `SMS`. | Platform, Provider, Source | "This message came via WHATSAPP channel" |
| **Inbox** | The unified view where Agents manage all Conversations across all Channels. | Dashboard, Queue, Mailbox | "Agent's inbox showing 12 open conversations" |
| **Assignment** | Linking a Conversation to a specific Member (Agent) who is responsible for it. | Routing, Allocation | "Conversation assigned to Ankit" |
| **Canned Response** | A pre-written reply template that Agents can insert into messages. | Quick Reply, Saved Reply, Snippet | "Thank you for reaching out! Our team will..." |
| **Template** | A WhatsApp-approved message template with variable placeholders. | WA Template, HSM | "Order {{1}} shipped. Track: {{2}}" |

### 1.3 Campaign & Marketing Terms

| Term | Definition | NOT Called | Example |
|:--|:--|:--|:--|
| **Campaign** | A planned marketing communication sent to an Audience Segment via one or more Channels. | Broadcast, Blast, Mailer | "Diwali Sale 2026 — WA + Email" |
| **Broadcast** | A one-time message sent to many Contacts. A subtype of Campaign. | Blast, Mass Message | "Send template to 500 contacts now" |
| **Drip Sequence** | A multi-step Campaign where messages are sent at scheduled intervals after a Trigger. | Automation Sequence, Nurture | "Day 1: Welcome → Day 3: Features → Day 7: Offer" |
| **Audience Segment** | A dynamic group of Contacts filtered by CRM attributes + behavior data. | List, Cohort, Target Group | "Contacts tagged VIP AND last active in 30 days" |
| **A/B Test** | Sending two or more variants of a Campaign message to subsets of the Audience to measure which performs better. | Split Test, Experiment | "Variant A (formal) vs Variant B (casual)" |
| **Attribution** | Linking a Deal's revenue back to the Campaign that influenced it. | Tracking, Source | "₹2.5L deal attributed to Diwali Campaign" |

### 1.4 Automation & AI Terms

| Term | Definition | NOT Called | Example |
|:--|:--|:--|:--|
| **Workflow** | An automated sequence of Actions triggered by an Event, optionally filtered by Conditions. | Automation, Rule, Flow | "When deal stage = Won → send welcome WA + create onboarding task" |
| **Trigger** | The event that starts a Workflow. | Event, Hook, Signal | "contact.created", "deal.stage_changed" |
| **Condition** | A boolean expression that filters whether a Workflow continues. | Filter, Guard, Rule | "IF contact.tags CONTAINS 'VIP'" |
| **Action** | The operation a Workflow performs when Trigger and Conditions are met. | Step, Operation, Task | "Send WhatsApp template", "Update contact field" |
| **Chatbot Flow** | A visual decision tree that auto-responds to incoming messages. | Bot, Auto-responder | "Welcome → Ask interest → Route to agent" |
| **Smart Reply** | AI-generated reply suggestions (3 options) based on conversation context. | AI Reply, Auto-reply | "Here are 3 suggested responses..." |
| **Lead Score** | A numeric value (0-100) indicating a Contact's likelihood to convert, calculated by rules + AI. | Rating, Priority | "Score: 78 (opened 3 emails, replied to WA, visited pricing page)" |
| **Knowledge Base** | A collection of documents used by the RAG chatbot to answer questions. | FAQ, Help Docs | "Product manual, pricing PDF, return policy" |

### 1.5 Platform & Admin Terms

| Term | Definition | NOT Called | Example |
|:--|:--|:--|:--|
| **API Key** | A secret token for programmatic access to ApnaStack's API. Hash-stored. | Token, Secret, Credential | "ak_live_abc123..." |
| **Webhook** | An HTTP callback sent to an external URL when an Event occurs. | Callback, Notification Hook | "POST to https://example.com/webhook on deal.won" |
| **Integration** | A third-party service connected to ApnaStack via API/OAuth. | App, Connector, Plugin | "Shopify integration syncs orders to contacts" |
| **Subscription** | An Organization's billing plan (Free/Starter/Pro/Enterprise). | Plan, License, Tier | "Pro plan — 5 users — ₹9,995/month" |
| **Audit Log** | An immutable record of who did what and when in the Organization. | Activity Log, History | "Admin changed Ravi's role from AGENT to MANAGER at 14:32 IST" |

---

## 2. Bounded Contexts

> **Bounded Context**: A boundary within which a particular domain model is defined and applicable. Each context owns its data, has clear interfaces, and can evolve independently.

### 2.1 Context Overview

```mermaid
graph TB
    subgraph Identity["🔐 Identity Context"]
        Auth[Authentication]
        RBAC[Authorization]
        OrgMgmt[Org Management]
        MemberMgmt[Member Management]
    end
    
    subgraph CRM["👥 CRM Context"]
        Contacts[Contact Management]
        Companies[Company Management]
        Deals[Deal Pipeline]
        Activities[Activity Timeline]
    end
    
    subgraph Communication["💬 Communication Context"]
        Conversations[Conversation Management]
        Messages[Message Handling]
        Inbox[Unified Inbox]
        Routing[Assignment & Routing]
    end
    
    subgraph Social["📱 Social Context"]
        WhatsApp[WhatsApp Channel]
        Instagram[Instagram Channel]
        Facebook[Facebook Channel]
        Email[Email Channel]
    end
    
    subgraph Marketing["📢 Marketing Context"]
        Campaigns[Campaign Engine]
        Segments[Audience Segments]
        Templates[Template Management]
        Analytics[Campaign Analytics]
    end
    
    subgraph Automation["⚡ Automation Context"]
        Workflows[Workflow Engine]
        Chatbots[Chatbot Flows]
        Scoring[Lead Scoring]
    end
    
    subgraph Intelligence["🧠 Intelligence Context"]
        SmartReply[Smart Replies]
        Predictions[Predictions]
        RAG[RAG Chatbot]
        Sentiment[Sentiment Analysis]
    end
    
    subgraph Platform["🏗️ Platform Context"]
        APIGateway[API Gateway]
        Webhooks[Webhook Engine]
        Integrations[Integration Marketplace]
        Billing[Billing & Subscription]
    end
    
    Identity --> CRM
    Identity --> Communication
    CRM <--> Communication
    Social --> Communication
    CRM --> Marketing
    Communication --> Marketing
    CRM --> Automation
    Communication --> Automation
    Automation --> Intelligence
    Communication --> Intelligence
    Platform --> CRM
    Platform --> Communication
    
    style Identity fill:#667eea,color:#fff
    style CRM fill:#48bb78,color:#fff
    style Communication fill:#ed8936,color:#fff
    style Social fill:#e53e3e,color:#fff
    style Marketing fill:#9f7aea,color:#fff
    style Automation fill:#38b2ac,color:#fff
    style Intelligence fill:#ed64a6,color:#fff
    style Platform fill:#4a5568,color:#fff
```

### 2.2 Context Descriptions

| # | Context | Responsibility | Key Entities | Owns Data |
|:--|:--|:--|:--|:--|
| 1 | **Identity** | Authentication, authorization, org/member management | Organization, Member, Role, Session | Users, Orgs, Roles, Invitations |
| 2 | **CRM** | Contact lifecycle, deal management, activity tracking | Contact, Company, Deal, Pipeline, Stage, Activity, Task, Tag, CustomField | Contacts, Companies, Deals, Activities |
| 3 | **Communication** | Message routing, conversation management, inbox | Conversation, Message, Assignment, CannedResponse | Conversations, Messages |
| 4 | **Social** | External channel connectivity (WA, IG, FB, Email) | ChannelConfig, WebhookPayload, DeliveryStatus | Channel credentials, raw webhook logs |
| 5 | **Marketing** | Campaigns, audience segmentation, broadcast execution | Campaign, AudienceSegment, CampaignMessage, ABTest | Campaigns, Segments, Send logs |
| 6 | **Automation** | Event-driven workflows, chatbot flows, lead scoring | Workflow, WorkflowTrigger, WorkflowAction, ChatbotFlow, LeadScoreRule | Workflows, Chatbot flows, Score rules |
| 7 | **Intelligence** | AI-powered features (smart replies, predictions, RAG) | AIRequest, AIResponse, KnowledgeBase, Embedding | AI logs, embeddings, knowledge docs |
| 8 | **Platform** | API access, webhooks, integrations, billing | APIKey, WebhookEndpoint, IntegrationApp, Subscription, Invoice | API keys, webhook configs, billing |

### 2.3 Context Ownership Rules

> **Golden Rule**: Each entity is OWNED by exactly ONE context. Other contexts reference it by ID only.

| Entity | Owned By | Referenced By |
|:--|:--|:--|
| Organization | Identity | ALL contexts (via `orgId`) |
| Member | Identity | Communication (assignment), CRM (activity author) |
| Contact | CRM | Communication (conversation.contactId), Marketing (segment), Automation (scoring) |
| Conversation | Communication | CRM (activity timeline), Marketing (campaign replies) |
| Deal | CRM | Marketing (attribution), Automation (trigger), Intelligence (prediction) |
| Campaign | Marketing | Communication (campaign messages), CRM (attribution) |
| Workflow | Automation | CRM (triggered by), Communication (triggered by) |

---

## 3. Context Map

> **Context Map**: How bounded contexts relate to each other. Uses DDD relationship patterns.

### 3.1 Relationship Diagram

```mermaid
graph LR
    Identity -- "Shared Kernel<br/>(OrgId, MemberId)" --> CRM
    Identity -- "Shared Kernel" --> Communication
    Identity -- "Shared Kernel" --> Marketing
    Identity -- "Shared Kernel" --> Automation
    Identity -- "Shared Kernel" --> Platform
    
    CRM -- "Customer-Supplier<br/>(CRM supplies Contact data)" --> Communication
    CRM -- "Customer-Supplier" --> Marketing
    CRM -- "Customer-Supplier" --> Automation
    CRM -- "Customer-Supplier" --> Intelligence
    
    Social -- "Anti-Corruption Layer<br/>(transforms external models)" --> Communication
    
    Communication -- "Published Language<br/>(domain events)" --> CRM
    Communication -- "Published Language" --> Marketing
    Communication -- "Published Language" --> Automation
    
    Automation -- "Conformist<br/>(uses Intelligence API as-is)" --> Intelligence
    
    Platform -- "Open Host Service<br/>(public API)" --> External[External Apps]
    
    style Identity fill:#667eea,color:#fff
    style CRM fill:#48bb78,color:#fff
    style Communication fill:#ed8936,color:#fff
    style Social fill:#e53e3e,color:#fff
    style Marketing fill:#9f7aea,color:#fff
    style Automation fill:#38b2ac,color:#fff
    style Intelligence fill:#ed64a6,color:#fff
    style Platform fill:#4a5568,color:#fff
```

### 3.2 Relationship Patterns Used

| Pattern | Between | Why |
|:--|:--|:--|
| **Shared Kernel** | Identity ↔ All others | `orgId` and `memberId` are shared types used everywhere. Changes require coordinated updates. |
| **Customer-Supplier** | CRM → Communication, Marketing, Automation | CRM is "upstream" — it owns Contact/Deal data. Downstream contexts consume it but don't modify it. |
| **Anti-Corruption Layer (ACL)** | Social → Communication | External APIs (WhatsApp, Meta, SMTP) have their own models. ACL transforms them into our domain model. |
| **Published Language** | Communication → CRM, Marketing, Automation | Communication publishes domain events (`message.received`, `conversation.closed`). Consumers interpret them independently. |
| **Conformist** | Automation → Intelligence | Automation uses AI services as-is. If OpenAI changes their API, Automation adapts. |
| **Open Host Service** | Platform → External | Our public REST API is an OHS — a well-defined interface for external consumers. |

---

## 4. Aggregate Roots & Entities

> **Aggregate**: A cluster of entities treated as a single unit for data changes. The **Aggregate Root** is the entry point — all modifications go through it.

### 4.1 Aggregate Map

```mermaid
graph TB
    subgraph OrgAggregate["🏢 Organization Aggregate"]
        Org[Organization<br/>Aggregate Root]
        Member[Member]
        Role[Role]
        Invite[Invitation]
        Org --> Member
        Org --> Role
        Org --> Invite
    end
    
    subgraph ContactAggregate["👤 Contact Aggregate"]
        Contact[Contact<br/>Aggregate Root]
        ContactIdentity[ContactIdentity]
        CustomFieldValue[CustomFieldValue]
        ContactTag[ContactTag]
        Contact --> ContactIdentity
        Contact --> CustomFieldValue
        Contact --> ContactTag
    end
    
    subgraph DealAggregate["💰 Deal Aggregate"]
        Deal[Deal<br/>Aggregate Root]
        DealProduct[DealProduct]
        DealStageHistory[StageHistory]
        Deal --> DealProduct
        Deal --> DealStageHistory
    end
    
    subgraph ConversationAggregate["💬 Conversation Aggregate"]
        Conversation[Conversation<br/>Aggregate Root]
        Message[Message]
        Attachment[Attachment]
        Conversation --> Message
        Message --> Attachment
    end
    
    subgraph CampaignAggregate["📢 Campaign Aggregate"]
        Campaign[Campaign<br/>Aggregate Root]
        CampaignMessage[CampaignMessage]
        ABVariant[ABVariant]
        SendLog[SendLog]
        Campaign --> CampaignMessage
        Campaign --> ABVariant
        CampaignMessage --> SendLog
    end
    
    subgraph WorkflowAggregate["⚡ Workflow Aggregate"]
        Workflow[Workflow<br/>Aggregate Root]
        WFNode[WorkflowNode]
        WFEdge[WorkflowEdge]
        WFExecution[WorkflowExecution]
        Workflow --> WFNode
        Workflow --> WFEdge
        Workflow --> WFExecution
    end
    
    style Org fill:#667eea,color:#fff
    style Contact fill:#48bb78,color:#fff
    style Deal fill:#48bb78,color:#fff
    style Conversation fill:#ed8936,color:#fff
    style Campaign fill:#9f7aea,color:#fff
    style Workflow fill:#38b2ac,color:#fff
```

### 4.2 Aggregate Rules

| Rule | Description | Example |
|:--|:--|:--|
| **One transaction = one aggregate** | Never modify two aggregates in the same DB transaction | Creating a Deal does NOT auto-update the Contact in the same tx — emit event instead |
| **Reference by ID only** | Aggregates reference other aggregates by ID, not by object | `deal.contactId` (string), NOT `deal.contact` (object) in write model |
| **Root controls access** | All changes to inner entities go through the root | To add a Message, call `conversation.addMessage()`, not `message.save()` directly |
| **Eventual consistency** | Cross-aggregate consistency is handled via domain events | When `deal.stage_changed`, CRM emits event → Lead Scoring recalculates asynchronously |

### 4.3 Entity Definitions

#### Organization (Aggregate Root)

| Field | Type | Rules |
|:--|:--|:--|
| id | UUID | Immutable, auto-generated |
| name | string | Required, 2-100 chars |
| slug | string | Unique, URL-safe, derived from name |
| plan | enum | FREE / STARTER / PRO / ENTERPRISE |
| maxUsers | int | Derived from plan |
| maxContacts | int | Derived from plan |
| settings | JSONB | Timezone, currency, locale, branding |
| createdAt | DateTime | Immutable |

#### Contact (Aggregate Root)

| Field | Type | Rules |
|:--|:--|:--|
| id | UUID | Immutable |
| orgId | UUID | FK → Organization, RLS-enforced |
| firstName | string | Required |
| lastName | string | Optional |
| email | string | Optional, validated format, encrypted at rest |
| phone | string | Optional, E.164 format, encrypted at rest |
| status | enum | LEAD / QUALIFIED / CUSTOMER / CHURNED / ARCHIVED |
| source | enum | MANUAL / IMPORT / WHATSAPP / INSTAGRAM / FACEBOOK / WEB_FORM / API |
| companyId | UUID? | FK → Company (optional) |
| assignedTo | UUID? | FK → Member |
| leadScore | int | 0-100, recalculated by scoring engine |
| tags | Tag[] | Many-to-many |
| customFields | JSONB | Schema-less, validated against CustomFieldDefinition |
| lastActivityAt | DateTime | Updated on any interaction |
| createdAt | DateTime | Immutable |

#### Deal (Aggregate Root)

| Field | Type | Rules |
|:--|:--|:--|
| id | UUID | Immutable |
| orgId | UUID | FK → Organization, RLS-enforced |
| title | string | Required |
| contactId | UUID | FK → Contact (required) |
| pipelineId | UUID | FK → Pipeline |
| stageId | UUID | FK → Stage |
| value | Decimal | ≥ 0, nullable (some deals have no monetary value) |
| currency | string | Default: INR, ISO 4217 |
| probability | int | 0-100, auto-set from Stage default, overridable |
| expectedCloseDate | Date? | Optional |
| wonAt | DateTime? | Set when moved to Won stage |
| lostAt | DateTime? | Set when moved to Lost stage |
| lostReason | string? | Required when moving to Lost stage |
| assignedTo | UUID? | FK → Member |
| createdAt | DateTime | Immutable |

#### Conversation (Aggregate Root)

| Field | Type | Rules |
|:--|:--|:--|
| id | UUID | Immutable |
| orgId | UUID | FK → Organization, RLS-enforced |
| contactId | UUID | FK → Contact |
| channel | enum | WHATSAPP / INSTAGRAM / FACEBOOK / EMAIL / WEB_CHAT |
| status | enum | OPEN / PENDING / RESOLVED / CLOSED |
| assignedTo | UUID? | FK → Member |
| lastMessageAt | DateTime | Updated on each new message |
| unreadCount | int | Counted from agent's perspective |
| labels | string[] | Conversation-level tags |
| metadata | JSONB | Channel-specific data (WA phone, IG username, etc.) |

#### Message (Entity within Conversation)

| Field | Type | Rules |
|:--|:--|:--|
| id | UUID | Immutable |
| conversationId | UUID | FK → Conversation (aggregate root) |
| direction | enum | INBOUND / OUTBOUND |
| type | enum | TEXT / IMAGE / DOCUMENT / AUDIO / VIDEO / TEMPLATE / INTERACTIVE |
| content | text | Message body |
| metadata | JSONB | Template params, button data, media URL |
| status | enum | QUEUED / SENT / DELIVERED / READ / FAILED |
| sentBy | UUID? | FK → Member (null for inbound) |
| externalId | string? | Provider's message ID (for delivery tracking) |
| createdAt | DateTime | Immutable |

---

## 5. Value Objects

> **Value Object**: An immutable object defined by its attributes, not its identity. Two value objects with the same attributes are equal.

| Value Object | Fields | Used Where | Invariants |
|:--|:--|:--|:--|
| **PhoneNumber** | `countryCode: string`, `number: string`, `formatted: string` | Contact.phone, Template vars | Must be E.164 valid, countryCode starts with + |
| **EmailAddress** | `address: string`, `isVerified: boolean` | Contact.email, Member.email | Must match RFC 5322, lowercased |
| **Money** | `amount: Decimal`, `currency: Currency` | Deal.value, Invoice.total | amount ≥ 0, currency is ISO 4217 |
| **DateRange** | `start: DateTime`, `end: DateTime` | Campaign schedule, Report filters | start ≤ end |
| **Address** | `line1, line2, city, state, postalCode, country` | Contact.address, Company.address | postalCode validated per country |
| **GeoLocation** | `latitude: number`, `longitude: number` | Contact location (future) | -90 ≤ lat ≤ 90, -180 ≤ lng ≤ 180 |
| **Score** | `value: int`, `updatedAt: DateTime`, `factors: ScoreFactor[]` | Contact.leadScore | 0 ≤ value ≤ 100 |
| **Pagination** | `cursor: string?`, `limit: int`, `hasMore: boolean` | All list endpoints | 1 ≤ limit ≤ 100 |

---

## 6. Domain Events Catalog

> **Domain Event**: Something that happened in the domain that domain experts care about. Named in past tense. Published via internal event bus (BullMQ) for eventual consistency.

### 6.1 CRM Context Events

| Event | Trigger | Payload | Consumers |
|:--|:--|:--|:--|
| `contact.created` | New contact saved | `{ contactId, orgId, source, firstName, email, phone }` | Scoring, Communication, Analytics |
| `contact.updated` | Contact fields changed | `{ contactId, orgId, changedFields }` | Scoring, Segments |
| `contact.deleted` | Contact soft-deleted | `{ contactId, orgId }` | Communication, Marketing |
| `contact.merged` | Two contacts merged | `{ survivorId, mergedId, orgId }` | All contexts |
| `contact.tag_added` | Tag added to contact | `{ contactId, orgId, tagId, tagName }` | Segments, Automation |
| `contact.score_changed` | Lead score recalculated | `{ contactId, orgId, oldScore, newScore }` | CRM (UI update), Automation |
| `deal.created` | New deal created | `{ dealId, contactId, orgId, pipelineId, value }` | Analytics, Automation |
| `deal.stage_changed` | Deal moved to new stage | `{ dealId, orgId, fromStageId, toStageId, probability }` | Analytics, Automation, Scoring |
| `deal.won` | Deal moved to Won stage | `{ dealId, contactId, orgId, value }` | Analytics, Automation, Marketing (attribution) |
| `deal.lost` | Deal moved to Lost stage | `{ dealId, contactId, orgId, lostReason }` | Analytics, Automation |
| `activity.created` | Activity logged | `{ activityId, contactId, orgId, type }` | Timeline, Scoring |
| `task.overdue` | Task past due date | `{ taskId, assignedTo, orgId }` | Notifications |

### 6.2 Communication Context Events

| Event | Trigger | Payload | Consumers |
|:--|:--|:--|:--|
| `message.received` | Inbound message from any channel | `{ messageId, conversationId, contactId, orgId, channel, content }` | CRM (timeline), Automation, Intelligence, Scoring |
| `message.sent` | Outbound message sent | `{ messageId, conversationId, orgId, channel }` | CRM (timeline), Analytics |
| `message.delivered` | Delivery confirmation | `{ messageId, conversationId, externalId }` | Analytics |
| `message.read` | Read receipt | `{ messageId, conversationId }` | Analytics |
| `message.failed` | Send failure | `{ messageId, conversationId, error }` | Notifications, Analytics |
| `conversation.created` | New conversation started | `{ conversationId, contactId, orgId, channel }` | CRM (activity) |
| `conversation.assigned` | Conversation assigned to agent | `{ conversationId, assignedTo, orgId }` | Notifications |
| `conversation.resolved` | Conversation marked resolved | `{ conversationId, orgId, resolvedBy }` | Analytics, Automation |

### 6.3 Marketing Context Events

| Event | Trigger | Payload | Consumers |
|:--|:--|:--|:--|
| `campaign.created` | Campaign drafted | `{ campaignId, orgId, type, channel }` | Audit |
| `campaign.scheduled` | Campaign scheduled for send | `{ campaignId, orgId, scheduledAt, audienceSize }` | Notifications |
| `campaign.started` | Campaign send begins | `{ campaignId, orgId }` | Analytics |
| `campaign.completed` | All messages sent | `{ campaignId, orgId, sent, delivered, failed }` | Analytics, Notifications |
| `campaign.abtest_winner` | A/B test winner declared | `{ campaignId, orgId, winnerVariant }` | Analytics |

### 6.4 Automation Context Events

| Event | Trigger | Payload | Consumers |
|:--|:--|:--|:--|
| `workflow.executed` | Workflow triggered and ran | `{ workflowId, orgId, triggerId, success }` | Audit, Analytics |
| `workflow.failed` | Workflow execution failed | `{ workflowId, orgId, error }` | Notifications, Audit |
| `chatbot.handoff` | Chatbot escalated to human | `{ conversationId, orgId, reason }` | Communication (routing) |
| `lead_score.recalculated` | Score rule engine ran | `{ contactId, orgId, oldScore, newScore }` | CRM (UI), Automation |

### 6.5 Platform Context Events

| Event | Trigger | Payload | Consumers |
|:--|:--|:--|:--|
| `webhook.dispatched` | Webhook sent to external URL | `{ webhookId, eventType, url, statusCode }` | Audit |
| `webhook.failed` | Webhook delivery failed (after retries) | `{ webhookId, eventType, url, error }` | Notifications |
| `subscription.changed` | Org upgraded/downgraded plan | `{ orgId, fromPlan, toPlan }` | Identity (update limits) |
| `api_key.created` | New API key generated | `{ orgId, keyId, scopes }` | Audit |

---

## 7. Entity Lifecycle Diagrams

### 7.1 Contact Lifecycle

```mermaid
stateDiagram-v2
    [*] --> LEAD : Created (manual, import, WA, web form)
    LEAD --> QUALIFIED : Agent qualifies (adds deal or scores ≥ 50)
    QUALIFIED --> CUSTOMER : Deal won
    LEAD --> CUSTOMER : Direct purchase (no deal)
    CUSTOMER --> CHURNED : No activity for 90+ days
    CHURNED --> CUSTOMER : Re-engagement (new deal or message)
    LEAD --> ARCHIVED : Agent archives (junk, unresponsive)
    QUALIFIED --> ARCHIVED : Agent archives
    ARCHIVED --> LEAD : Reactivated manually
    
    note right of LEAD : Auto-created from\ninbound messages
    note right of CUSTOMER : Has ≥1 won deal
    note right of CHURNED : Auto-detected\nby scheduled workflow
```

### 7.2 Deal Lifecycle

```mermaid
stateDiagram-v2
    [*] --> New : Created
    New --> Contacted : First outreach
    Contacted --> Qualified : Interest confirmed
    Qualified --> Proposal : Proposal sent
    Proposal --> Negotiation : Counter/discussion
    Negotiation --> Won : Agreement signed ✅
    Negotiation --> Lost : Deal falls through ❌
    Proposal --> Lost : No response
    Contacted --> Lost : Not interested
    Qualified --> Lost : Budget mismatch
    Won --> [*]
    Lost --> [*]
    
    note right of Won : Triggers: welcome workflow,\ncontact.status → CUSTOMER
    note right of Lost : Requires: lostReason field
```

### 7.3 Conversation Lifecycle

```mermaid
stateDiagram-v2
    [*] --> OPEN : Inbound message received
    OPEN --> PENDING : Agent replies, awaiting customer
    PENDING --> OPEN : Customer replies
    OPEN --> RESOLVED : Agent marks resolved
    PENDING --> RESOLVED : Agent marks resolved
    RESOLVED --> OPEN : Customer sends new message (reopened)
    RESOLVED --> CLOSED : Auto-close after 48h no activity
    CLOSED --> OPEN : Customer sends new message (reopened)
    
    note right of OPEN : Appears in inbox\nwith unread badge
    note right of PENDING : Agent has replied,\nwaiting for response
    note right of CLOSED : Auto-archived,\nhidden from inbox
```

### 7.4 Campaign Lifecycle

```mermaid
stateDiagram-v2
    [*] --> DRAFT : Created
    DRAFT --> SCHEDULED : Send time set
    DRAFT --> SENDING : Send now clicked
    SCHEDULED --> SENDING : Scheduled time reached
    SENDING --> PARTIALLY_SENT : Some messages sent, some failed
    SENDING --> COMPLETED : All messages processed
    PARTIALLY_SENT --> COMPLETED : Retries exhausted
    COMPLETED --> [*]
    DRAFT --> CANCELLED : Creator cancels
    SCHEDULED --> CANCELLED : Creator cancels before send
    CANCELLED --> [*]
    
    note right of SENDING : Rate-limited,\nbatch processing
    note right of COMPLETED : Analytics available
```

### 7.5 Message Delivery Lifecycle

```mermaid
stateDiagram-v2
    [*] --> QUEUED : Message created
    QUEUED --> SENT : Provider accepted
    SENT --> DELIVERED : Reached device
    DELIVERED --> READ : Recipient opened
    QUEUED --> FAILED : Provider rejected
    SENT --> FAILED : Delivery timeout
    
    note right of QUEUED : In BullMQ queue
    note right of SENT : Provider confirmed\n(externalId assigned)
    note right of READ : WhatsApp blue ticks\nEmail open pixel
```

---

## 8. Anti-Corruption Layers

> **ACL**: A translation layer that prevents external models from "corrupting" our domain model. Each external API speaks a different language — the ACL translates into our ubiquitous language.

### 8.1 WhatsApp Cloud API → Communication Context

| External Concept | Their Term | Our Domain Term | Transformation |
|:--|:--|:--|:--|
| Phone number ID | `phone_number_id` | `channel.externalId` | Store as channel config |
| Incoming message | `messages[0]` | `Message (INBOUND)` | Extract text/media, map type |
| Message status | `statuses[0].status` | `Message.status` | `sent` → `SENT`, `delivered` → `DELIVERED`, `read` → `READ`, `failed` → `FAILED` |
| Template | `template.name` | `Template.externalName` | Map to our Template entity |
| Contact | `contacts[0].profile.name` | Used to enrich `Contact.firstName` | Only update if Contact.firstName is empty |
| Media | `image.id` / `document.id` | `Attachment.externalId` | Download via Graph API, store in S3 |

### 8.2 Meta Graph API (IG/FB) → Communication Context

| External Concept | Their Term | Our Domain Term | Transformation |
|:--|:--|:--|:--|
| Instagram DM | `messaging` webhook | `Message (INBOUND, channel=INSTAGRAM)` | Extract sender IGSID, map to Contact |
| IG comment | `comments` webhook | `Message (INBOUND, channel=INSTAGRAM)` with `type=COMMENT` | Different from DM — public vs private |
| FB message | `messaging` webhook | `Message (INBOUND, channel=FACEBOOK)` | Extract PSID, map to Contact |
| Page access token | `page_access_token` | `channel.accessToken` | Encrypted at rest |
| User profile | `/{user-id}?fields=name,profile_pic` | `Contact.firstName`, `Contact.avatarUrl` | Only fetch on first contact, cache |

### 8.3 OpenAI API → Intelligence Context

| External Concept | Their Term | Our Domain Term | Transformation |
|:--|:--|:--|:--|
| Chat completion | `chat.completions.create()` | `AIRequest → AIResponse` | Wrap in our provider interface |
| Tokens | `usage.total_tokens` | `AIRequest.tokensUsed` | Track per-org for cost allocation |
| Model | `gpt-4o-mini` | `AIProvider.model` | Configurable, abstracted |
| Embedding | `embeddings.create()` | `Embedding` stored in pgvector | 1536-dim vector per knowledge chunk |
| Tool calls | `tool_calls` | Not used in V1 | Future: function calling for chatbot actions |

### 8.4 Razorpay → Platform Context (Billing)

| External Concept | Their Term | Our Domain Term | Transformation |
|:--|:--|:--|:--|
| Subscription | `razorpay_subscription_id` | `Subscription.externalId` | Map to our plan tiers |
| Payment | `razorpay_payment_id` | `Payment.externalId` | Store for refund reference |
| Invoice | `razorpay_invoice_id` | `Invoice.externalId` | Generate our own PDF too |
| Webhook | `subscription.charged` | `subscription.changed` event | Transform status codes to our enum |
| Plan | `plan_id` | `Plan` entity | Our plans mapped to Razorpay plan IDs |

---

## 9. Domain Rules & Invariants

> **Invariant**: A business rule that must ALWAYS be true. Violations indicate a bug.

### 9.1 Organization Invariants

| # | Rule | Enforcement |
|:--|:--|:--|
| ORG-1 | Every entity MUST have a non-null `orgId` | Prisma schema `@default` + RLS policy |
| ORG-2 | A Member can ONLY access data within their Organization | RLS policy: `org_id = current_setting('app.org_id')` |
| ORG-3 | Number of Members ≤ `Organization.maxUsers` | Application-level check on member creation |
| ORG-4 | Number of Contacts ≤ `Organization.maxContacts` | Application-level check on contact creation/import |
| ORG-5 | An Organization must always have at least one ADMIN Member | Prevent last admin from being demoted/removed |

### 9.2 Contact Invariants

| # | Rule | Enforcement |
|:--|:--|:--|
| CON-1 | `firstName` is required, non-empty | Zod validation + DB NOT NULL |
| CON-2 | `email` must be valid RFC 5322 format if provided | Zod `.email()` validation |
| CON-3 | `phone` must be valid E.164 format if provided | Zod regex + libphonenumber |
| CON-4 | No two contacts in same org with identical (email AND phone) | Unique composite index + dedup check |
| CON-5 | `status` can only transition forward (LEAD→QUALIFIED→CUSTOMER) or to ARCHIVED | State machine validation in service |
| CON-6 | `leadScore` must be 0-100 | Zod `.int().min(0).max(100)` |

### 9.3 Deal Invariants

| # | Rule | Enforcement |
|:--|:--|:--|
| DEAL-1 | A Deal must belong to a Pipeline and a Stage | DB NOT NULL constraints |
| DEAL-2 | A Stage must belong to the Deal's Pipeline | Application validation on stage change |
| DEAL-3 | Moving to a Lost stage requires `lostReason` | Conditional validation in service |
| DEAL-4 | `value` must be ≥ 0 if provided | Zod `.nonnegative()` |
| DEAL-5 | When moved to Won stage, `wonAt` is auto-set and Contact.status → CUSTOMER | Domain event handler |
| DEAL-6 | Stage change emits `deal.stage_changed` event | Event emission in DealService |

### 9.4 Conversation Invariants

| # | Rule | Enforcement |
|:--|:--|:--|
| CONV-1 | A Conversation has exactly one Channel | DB NOT NULL + enum constraint |
| CONV-2 | `lastMessageAt` equals the most recent Message's `createdAt` | Updated atomically with message insert |
| CONV-3 | `unreadCount` is count of inbound messages since last agent reply | Recalculated on message insert/agent reply |
| CONV-4 | RESOLVED conversations auto-transition to CLOSED after 48h | Scheduled job (cron) |
| CONV-5 | Inbound message on CLOSED conversation reopens it to OPEN | Event handler on `message.received` |

### 9.5 Campaign Invariants

| # | Rule | Enforcement |
|:--|:--|:--|
| CAMP-1 | Campaign cannot be sent with empty Audience Segment | Validation before scheduling |
| CAMP-2 | WhatsApp campaigns must use approved Templates only | Template status check before send |
| CAMP-3 | A/B test variants must sum to 100% audience split | Zod validation |
| CAMP-4 | Campaign status is immutable once COMPLETED or CANCELLED | State machine in service |
| CAMP-5 | Sending respects channel rate limits | BullMQ with rate limiter |

---

## 📎 Appendix

### A. Naming Convention Summary

| Layer | Convention | Example |
|:--|:--|:--|
| Database tables | snake_case, plural | `contacts`, `deal_stage_histories` |
| Database columns | snake_case | `first_name`, `org_id`, `created_at` |
| TypeScript interfaces | PascalCase | `Contact`, `DealStageHistory` |
| TypeScript fields | camelCase | `firstName`, `orgId`, `createdAt` |
| API endpoints | kebab-case, plural nouns | `GET /api/v1/contacts`, `POST /api/v1/deals` |
| Domain events | dot.separated.past_tense | `contact.created`, `deal.stage_changed` |
| Enum values | UPPER_SNAKE_CASE | `LEAD`, `WON`, `WHATSAPP` |

### B. Cross-Reference

| This Document Section | Referenced By |
|:--|:--|
| Ubiquitous Language → | Every other planning + implementation document |
| Bounded Contexts → | `03_System_Architecture.md` (module boundaries) |
| Aggregate Roots → | `04_Database_Design.md` (table structure) |
| Domain Events → | `05_API_Design.md` (webhook events), `09_Integration_Architecture.md` |
| Entity Lifecycles → | `13_Technical_Flow_Diagrams.md` (state machines) |
| Anti-Corruption Layers → | `09_Integration_Architecture.md` (WhatsApp, Meta, Razorpay) |
| Domain Invariants → | Implementation sprint files (validation rules) |

---

> **Document Status**: Draft v1.0  
> **Usage**: Reference this document whenever naming anything — DB column, API field, UI label, variable name.  
> **Feeds Into**: `03_System_Architecture.md`, `04_Database_Design.md`, all sprint files
