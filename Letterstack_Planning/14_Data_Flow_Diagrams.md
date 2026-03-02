# 14 — Data Flow Diagrams

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: Engineering, Architecture Review, Interviewers  
> **Status**: Complete  
> **Notation**: DFD (Yourdon-DeMarco) + Mermaid

---

## Table of Contents

1. [DFD Level 0 — Context Diagram](#1-dfd-level-0--context-diagram)
2. [DFD Level 1 — System Overview](#2-dfd-level-1--system-overview)
3. [DFD Level 2 — Content Module](#3-dfd-level-2--content-module)
4. [DFD Level 2 — Email Module](#4-dfd-level-2--email-module)
5. [DFD Level 2 — Payment Module](#5-dfd-level-2--payment-module)
6. [DFD Level 2 — AI Module](#6-dfd-level-2--ai-module)
7. [Entity Lifecycle Diagrams](#7-entity-lifecycle-diagrams)
8. [Cross-Module Data Flows](#8-cross-module-data-flows)
9. [Data at Rest & In Transit](#9-data-at-rest--in-transit)
10. [Cross-References](#10-cross-references)

---

## 1. DFD Level 0 — Context Diagram

```mermaid
graph TB
    CR((Creator))
    RD((Reader))
    AD((Admin))
    
    LS[Letterstack<br/>Platform]
    
    OAI[OpenAI / Gemini]
    RE[Resend Email]
    ST[Stripe]
    RZ[Razorpay]
    SP[Supabase Storage]
    GO[Google OAuth]
    GH[GitHub OAuth]
    
    CR -->|posts, campaigns,<br/>settings| LS
    LS -->|analytics, dashboard,<br/>AI suggestions| CR
    
    RD -->|subscribe, read,<br/>engage| LS
    LS -->|newsletters, content,<br/>recommendations| RD
    
    AD -->|admin actions| LS
    LS -->|system metrics| AD
    
    LS <-->|AI generation| OAI
    LS <-->|email delivery| RE
    LS <-->|global payments| ST
    LS <-->|India payments| RZ
    LS <-->|file storage| SP
    LS <-->|authentication| GO
    LS <-->|authentication| GH
    
    style LS fill:#6366f1,color:#fff
    style CR fill:#22c55e,color:#fff
    style RD fill:#3b82f6,color:#fff
    style AD fill:#f59e0b,color:#fff
```

### External Entity Descriptions

| Entity | Data In | Data Out |
|:--|:--|:--|
| **Creator** | Posts, campaigns, publication settings, mentorship availability | Dashboard, analytics, subscriber lists, revenue reports |
| **Reader** | Email, subscribe action, engagement (like/comment/bookmark) | Newsletter emails, public posts, recommendations |
| **Admin** | Moderation actions, system configuration | User reports, system health metrics |
| **OpenAI/Gemini** | Prompts + context | Generated text, summaries |
| **Resend** | Email content + recipients | Delivery status, open/click events |
| **Stripe** | Checkout request | Payment confirmation, subscription events |
| **Razorpay** | Order request | Payment verification, subscription events |
| **Supabase** | Image files | Public URLs |
| **Google/GitHub** | Auth code | User profile data, tokens |

---

## 2. DFD Level 1 — System Overview

```mermaid
graph TB
    CR((Creator))
    RD((Reader))
    
    subgraph "Letterstack Platform"
        AUTH[1.0<br/>Authentication]
        CONTENT[2.0<br/>Content Management]
        EMAIL[3.0<br/>Email & Campaigns]
        PAYMENT[4.0<br/>Payments]
        AI[5.0<br/>AI Services]
        SOCIAL[6.0<br/>Social & Analytics]
        MENTOR[7.0<br/>Mentorship]
    end
    
    DB[(PostgreSQL)]
    RD2[(Redis)]
    
    CR --> AUTH
    RD --> AUTH
    AUTH --> DB
    
    CR --> CONTENT
    CONTENT --> DB
    CONTENT --> AI
    
    CONTENT --> EMAIL
    EMAIL --> DB
    EMAIL --> RD2
    
    CR --> PAYMENT
    RD --> PAYMENT
    PAYMENT --> DB
    
    CR --> AI
    AI --> DB
    
    CR --> SOCIAL
    SOCIAL --> DB
    
    CR --> MENTOR
    RD --> MENTOR
    MENTOR --> DB
    MENTOR --> PAYMENT
    
    style AUTH fill:#6366f1,color:#fff
    style CONTENT fill:#22c55e,color:#fff
    style EMAIL fill:#f59e0b,color:#fff
    style PAYMENT fill:#3b82f6,color:#fff
    style AI fill:#ec4899,color:#fff
    style SOCIAL fill:#8b5cf6,color:#fff
    style MENTOR fill:#14b8a6,color:#fff
```

### Process Descriptions

| Process | Description | Data Stores |
|:--|:--|:--|
| **1.0 Authentication** | User registration, login, session management, OAuth | User, Account, Session |
| **2.0 Content Management** | CRUD posts, publications, rich text editing, scheduling | Post, Publication, Category |
| **3.0 Email & Campaigns** | Campaign creation, audience targeting, batch sending, tracking | Campaign, Subscriber, EmailEvent |
| **4.0 Payments** | Stripe/Razorpay checkout, subscriptions, orders, refunds | Order, SubscriptionTier |
| **5.0 AI Services** | Writing assistance, summaries, headline generation, BYOK | AIWritingAction, UserAIProvider, StyleProfile |
| **6.0 Social & Analytics** | Engagement tracking, publication analytics, social sharing | Like, Comment, Bookmark, Analytics |
| **7.0 Mentorship** | Mentor profiles, availability, booking, reviews | MentorProfile, Booking, Review |

---

## 3. DFD Level 2 — Content Module

```mermaid
graph TB
    CR((Creator))
    RD((Reader))
    
    subgraph "2.0 Content Management"
        CP[2.1<br/>Create Post]
        EP[2.2<br/>Edit Post]
        PB[2.3<br/>Publish]
        SC[2.4<br/>Schedule]
        CAT[2.5<br/>Categorize]
    end
    
    DB_POST[(Posts)]
    DB_PUB[(Publications)]
    DB_CAT[(Categories)]
    SP[Supabase<br/>Storage]
    
    CR -->|title, content| CP
    CP -->|draft post| DB_POST
    CP -->|images| SP
    
    CR -->|edits, images| EP
    EP -->|updated content| DB_POST
    EP -->|images| SP
    
    CR -->|publish action| PB
    PB -->|status: PUBLISHED| DB_POST
    PB -->|slug generation| DB_POST
    
    CR -->|schedule datetime| SC
    SC -->|status: SCHEDULED| DB_POST
    
    CR -->|category selection| CAT
    CAT -->|post-category link| DB_CAT
    
    DB_POST -->|published posts| RD
    
    style CP fill:#22c55e,color:#fff
    style PB fill:#3b82f6,color:#fff
```

### Content Data Dictionary

| Data Flow | Source | Destination | Fields |
|:--|:--|:--|:--|
| **Draft post** | Creator | Posts store | title, content (HTML), authorId, publicationId |
| **Published post** | Posts store | Reader | title, content, slug, publishedAt, author |
| **Image upload** | Creator | Supabase | file (binary), bucket, path |
| **Image URL** | Supabase | Posts store | publicUrl (HTTPS) |
| **Schedule** | Creator | Posts store | scheduledAt (timestamp), status: SCHEDULED |

---

## 4. DFD Level 2 — Email Module

```mermaid
graph TB
    CR((Creator))
    
    subgraph "3.0 Email & Campaigns"
        CC[3.1<br/>Create Campaign]
        AF[3.2<br/>Audience Filter]
        QJ[3.3<br/>Queue Jobs]
        SE[3.4<br/>Send Emails]
        TR[3.5<br/>Track Events]
    end
    
    DB_C[(Campaigns)]
    DB_S[(Subscribers)]
    DB_E[(EmailEvents)]
    RD[(Redis /<br/>BullMQ)]
    RE[Resend<br/>API]
    
    CR -->|campaign details| CC
    CC -->|campaign record| DB_C
    
    CC -->|audience criteria| AF
    AF -->|query| DB_S
    DB_S -->|filtered list| AF
    AF -->|subscriber batch| QJ
    
    QJ -->|email jobs| RD
    RD -->|dequeued jobs| SE
    SE -->|email payload| RE
    RE -->|delivery status| TR
    TR -->|event record| DB_E
    
    style QJ fill:#f59e0b,color:#fff
    style SE fill:#3b82f6,color:#fff
```

### Email Data Dictionary

| Data Flow | Fields |
|:--|:--|
| **Campaign record** | postId, subject, previewText, audienceFilter, status |
| **Audience filter** | publicationId, status: ACTIVE, tier: FREE/PAID, tags |
| **Email job** | campaignId, subscriberEmail, personalizedHTML |
| **Email payload** | from, to, subject, html, replyTo, tags[] |
| **Delivery event** | messageId, event (delivered/bounced/opened/clicked), timestamp |

---

## 5. DFD Level 2 — Payment Module

```mermaid
graph TB
    USER((User))
    
    subgraph "4.0 Payments"
        CO[4.1<br/>Create Order]
        PG[4.2<br/>Payment Gateway]
        WH[4.3<br/>Webhook Handler]
        GA[4.4<br/>Grant Access]
    end
    
    DB_O[(Orders)]
    DB_U[(Users)]
    ST[Stripe]
    RZ[Razorpay]
    
    USER -->|purchase intent| CO
    CO -->|order record| DB_O
    
    CO -->|checkout session| PG
    PG -->|global payments| ST
    PG -->|India payments| RZ
    
    ST -->|payment events| WH
    RZ -->|payment events| WH
    WH -->|update status| DB_O
    
    WH -->|access grant| GA
    GA -->|tier upgrade| DB_U
    
    style PG fill:#3b82f6,color:#fff
    style WH fill:#f59e0b,color:#fff
```

### Payment Data Dictionary

| Data Flow | Fields |
|:--|:--|
| **Purchase intent** | productType, productId, priceId, currency |
| **Order record** | userId, amount, currency, provider, status: PENDING |
| **Checkout session** | orderId, successUrl, cancelUrl, lineItems |
| **Payment event** | eventType, orderId, paymentId, amount, status |
| **Access grant** | userId, subscriptionTier, validUntil |

---

## 6. DFD Level 2 — AI Module

```mermaid
graph TB
    CR((Creator))
    
    subgraph "5.0 AI Services"
        PA[5.1<br/>Parse Action]
        BP[5.2<br/>Build Prompt]
        RP[5.3<br/>Route Provider]
        GN[5.4<br/>Generate]
        LG[5.5<br/>Log & Budget]
    end
    
    DB_SP[(StyleProfiles)]
    DB_AK[(UserAIProviders)]
    DB_LOG[(AIWritingActions)]
    AI[AI Provider<br/>API]
    
    CR -->|action + selected text| PA
    PA -->|parsed request| BP
    
    DB_SP -->|style context| BP
    BP -->|full prompt| RP
    
    RP -->|check BYOK| DB_AK
    DB_AK -->|encrypted key| RP
    RP -->|API call| GN
    GN -->|prompt| AI
    AI -->|response text| GN
    
    GN -->|log entry| LG
    LG -->|usage record| DB_LOG
    GN -->|generated text| CR
    
    style RP fill:#ec4899,color:#fff
    style GN fill:#6366f1,color:#fff
```

### AI Data Dictionary

| Data Flow | Fields |
|:--|:--|
| **Action request** | action (expand/shorten/rewrite/headlines), selectedText, postId |
| **Style context** | tone, vocabulary, sentence length, formality level |
| **Full prompt** | system prompt, user message, style instructions, constraints |
| **BYOK config** | provider, encryptedApiKey, endpoint, model |
| **Usage record** | userId, action, inputTokens, outputTokens, cost, provider |

---

## 7. Entity Lifecycle Diagrams

### 7.1 Post Lifecycle

```mermaid
stateDiagram-v2
    [*] --> DRAFT: Author creates post
    DRAFT --> DRAFT: Edit / autosave
    DRAFT --> SCHEDULED: Set publish date
    DRAFT --> PUBLISHED: Publish immediately
    SCHEDULED --> PUBLISHED: Cron triggers at scheduledAt
    SCHEDULED --> DRAFT: Cancel schedule
    PUBLISHED --> DRAFT: Unpublish
    PUBLISHED --> ARCHIVED: Archive
    ARCHIVED --> DRAFT: Restore
    ARCHIVED --> [*]: Permanent delete
```

### 7.2 Subscriber Lifecycle

```mermaid
stateDiagram-v2
    [*] --> ACTIVE: Subscribe (form/import)
    ACTIVE --> UNSUBSCRIBED: One-click unsubscribe
    ACTIVE --> BOUNCED: Email bounced (hard)
    ACTIVE --> COMPLAINED: Marked as spam
    UNSUBSCRIBED --> ACTIVE: Re-subscribe
    BOUNCED --> [*]: Permanently removed
    COMPLAINED --> [*]: Permanently removed
```

### 7.3 Order Lifecycle

```mermaid
stateDiagram-v2
    [*] --> PENDING: Checkout initiated
    PENDING --> COMPLETED: Payment confirmed (webhook)
    PENDING --> FAILED: Payment failed
    PENDING --> EXPIRED: Checkout session expired
    COMPLETED --> REFUNDED: Admin/user refund
    FAILED --> PENDING: Retry payment
```

### 7.4 Campaign Lifecycle

```mermaid
stateDiagram-v2
    [*] --> DRAFT: Create campaign
    DRAFT --> SCHEDULED: Set send time
    DRAFT --> SENDING: Send now
    SCHEDULED --> SENDING: Cron triggers
    SCHEDULED --> DRAFT: Cancel
    SENDING --> SENT: All emails processed
    SENDING --> PARTIAL: Some failed, some sent
    PARTIAL --> SENDING: Retry failed
    SENT --> [*]
```

---

## 8. Cross-Module Data Flows

### Post → Campaign → Delivery Flow

```mermaid
graph LR
    subgraph "Content Module"
        POST[Post<br/>PUBLISHED]
    end
    
    subgraph "Email Module"
        CAMP[Campaign]
        Q[BullMQ Queue]
        SEND[Email Worker]
    end
    
    subgraph "Analytics"
        TRACK[Event Tracker]
        STATS[Campaign Stats]
    end
    
    POST -->|postId| CAMP
    CAMP -->|jobs| Q
    Q -->|batches| SEND
    SEND -->|delivery events| TRACK
    TRACK -->|aggregated| STATS
    
    style POST fill:#22c55e,color:#fff
    style Q fill:#f59e0b,color:#fff
    style SEND fill:#3b82f6,color:#fff
```

### Auth → Payment → Access Flow

```mermaid
graph LR
    subgraph "Auth"
        SESSION[User Session]
    end
    
    subgraph "Payment"
        CHECKOUT[Checkout]
        WH[Webhook]
    end
    
    subgraph "Access Control"
        TIER[Subscription Tier]
        GATE[Feature Gate]
    end
    
    SESSION -->|userId| CHECKOUT
    CHECKOUT -->|payment| WH
    WH -->|tier update| TIER
    TIER -->|tier check| GATE
    GATE -->|allow/deny| SESSION
    
    style CHECKOUT fill:#3b82f6,color:#fff
    style TIER fill:#6366f1,color:#fff
```

---

## 9. Data at Rest & In Transit

### Data Classification

| Classification | Examples | Storage | Encryption |
|:--|:--|:--|:--|
| **PII** | email, name, bio | PostgreSQL | At-rest encryption (disk) |
| **Sensitive** | passwords, API keys | PostgreSQL | bcrypt (passwords), AES-256 (keys) |
| **Financial** | payment records, orders | PostgreSQL | At-rest encryption |
| **Content** | posts, comments | PostgreSQL | At-rest encryption |
| **Media** | images, avatars | Supabase Storage | CDN (public) |
| **Transient** | sessions, queue jobs | Redis | In-memory (no persistence) |

### Data in Transit

| Path | Protocol | Encryption |
|:--|:--|:--|
| Browser → Letterstack | HTTPS | TLS 1.3 |
| Letterstack → PostgreSQL | TCP | Docker internal (same host) |
| Letterstack → Redis | TCP | Docker internal (same host) |
| Letterstack → Resend | HTTPS | TLS 1.3 |
| Letterstack → Stripe | HTTPS | TLS 1.3 |
| Letterstack → OpenAI | HTTPS | TLS 1.3 |
| Letterstack → Supabase | HTTPS | TLS 1.3 |

---

## 10. Cross-References

| Document | Relevance |
|:--|:--|
| **03 System Architecture** | C4 container diagram maps to DFD Level 0 |
| **04 Database Design** | Entity models referenced in data dictionaries |
| **05 API Design** | API routes as data flow triggers |
| **08 Security Architecture** | Encryption details for data at rest/transit |
| **09 Integration Architecture** | External service data flows |
| **13 Technical Flow Diagrams** | Complementary sequence diagram perspective |

---

*Generated: 2026-02-24 | Letterstack v0.1.0 | 4 DFD Levels + 4 Entity Lifecycles*
