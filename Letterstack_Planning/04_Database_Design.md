# 04 — Database Design Document

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: Engineering, DBA, Architecture Review  
> **Status**: Complete  
> **Framework**: Domain-Driven Design (DDD) + Prisma ORM Conventions

---

## Table of Contents

1. [Database Overview](#1-database-overview)
2. [Technology Choices](#2-technology-choices)
3. [Domain Model — Bounded Contexts](#3-domain-model--bounded-contexts)
4. [Entity-Relationship Diagrams](#4-entity-relationship-diagrams)
5. [Model Catalog (All 47 Models)](#5-model-catalog-all-47-models)
6. [Enum Catalog (All 33 Enums)](#6-enum-catalog-all-33-enums)
7. [Indexing Strategy](#7-indexing-strategy)
8. [Relationship Patterns](#8-relationship-patterns)
9. [Data Integrity & Constraints](#9-data-integrity--constraints)
10. [Migration Strategy](#10-migration-strategy)
11. [Query Performance Patterns](#11-query-performance-patterns)
12. [Data Lifecycle & Soft Deletes](#12-data-lifecycle--soft-deletes)
13. [Audit & Timestamps](#13-audit--timestamps)
14. [Cross-References](#14-cross-references)

---

## 1. Database Overview

### Summary Statistics

| Metric | Count |
|:--|:--|
| **Total Models** | 47 |
| **Total Enums** | 33 |
| **Bounded Contexts** | 9 |
| **Many-to-Many Relations** | 0 (all explicit join tables) |
| **Self-Referencing Models** | 2 (PostComment, ChatReply) |
| **Polymorphic Relations** | 2 (PostLike, ChatReaction) |
| **Unique Constraints** | 35+ |
| **Composite Indexes** | 20+ |

### Database Characteristics

| Property | Value |
|:--|:--|
| **Engine** | PostgreSQL 16 Alpine |
| **ORM** | Prisma 6.1.0 |
| **ID Strategy** | CUID (collision-resistant unique IDs) |
| **Naming Convention** | snake_case table names (`@@map`), camelCase fields |
| **Timestamps** | `createdAt` + `updatedAt` on every model |
| **Soft Deletes** | `isDeleted` flag on Chat models |
| **Currency** | Stored in cents/paise (Int) to avoid floating-point |

---

## 2. Technology Choices

### Why PostgreSQL?

| Requirement | PostgreSQL Capability |
|:--|:--|
| Complex relations (47 models, deep joins) | Excellent relational join performance |
| ACID for payments (Stripe, Razorpay) | Full ACID compliance |
| Array fields (tags, skills, topics) | Native `String[]` array support |
| JSON fields (customFields, milestones) | `Json?` with JSONB storage |
| Full-text search (explore, discover) | `tsvector` + `gin` indexes (future) |
| Concurrent connections | Connection pooling via Prisma |

### Why Prisma?

| Need | Prisma Solution |
|:--|:--|
| Type-safe queries in TypeScript | Auto-generated client from schema |
| Migration management | `prisma migrate dev/deploy` |
| Introspection | `prisma db pull` from existing DB |
| GUI exploration | `prisma studio` |
| Relation handling | Implicit join resolution |

---

## 3. Domain Model — Bounded Contexts

```mermaid
graph TB
    subgraph "Identity Context"
        U[User]
        A[Account]
        S[Session]
        VT[VerificationToken]
    end
    
    subgraph "Content Context"
        PUB[Publication]
        P[Post]
        PS[PostSummary]
    end
    
    subgraph "Subscriber Context"
        SUB[Subscriber]
        EC[EmailCampaign]
        SE[SubscriberEngagement]
    end
    
    subgraph "Engagement Context"
        PL[PostLike]
        PC[PostComment]
        PR[PostRestack]
        PV[PostView]
        CR[ContentReport]
    end
    
    subgraph "Social Context"
        UF[UserFollow]
        UB[UserBlock]
        UM[UserMute]
    end
    
    subgraph "Commerce Context"
        PROD[Product]
        ORD[Order]
        DISC[Discount]
        PAYS[PaymentSettings]
        PMT[PayoutMethod]
        PTX[PayoutTransaction]
    end
    
    subgraph "Chat Context"
        CT[ChatThread]
        CRE[ChatReply]
        CRA[ChatReaction]
        CRS[ChatReadStatus]
        DC[DirectConversation]
        DM[DirectMessage]
    end
    
    subgraph "Career Context"
        MP[MentorProfile]
        MEP[MenteeProfile]
        MS[MentorshipSession]
        GMP[GroupMentorshipProgram]
        GPE[GroupProgramEnrollment]
        MR[MentorReview]
        MPL[MentorshipPlan]
        MPS[MentorshipPlanSubscription]
    end
    
    subgraph "Challenge Context"
        CHR[ChallengeRequest]
        CH[Challenge]
        CHRS[ChallengeResponse]
        CHS[ChallengeSubmission]
    end
    
    subgraph "AI Context"
        UAP[UserAIProvider]
        SP[StyleProfile]
        SC[SocialConnection]
        SOP[SocialPost]
        CC[ContextualCard]
    end
    
    U --> PUB
    U --> A
    PUB --> P
    PUB --> SUB
    PUB --> EC
    P --> PL
    P --> PC
    P --> PV
    P --> PS
    PUB --> CT
    U --> MP
    
    style U fill:#6366f1,color:#fff
    style PUB fill:#3b82f6,color:#fff
    style P fill:#3b82f6,color:#fff
```

---

## 4. Entity-Relationship Diagrams

### 4.1 Core Domain (Identity + Content + Subscribers)

```mermaid
erDiagram
    User ||--o{ Account : has
    User ||--o{ Session : has
    User ||--o{ Publication : creates
    
    Publication ||--o{ Post : contains
    Publication ||--o{ Subscriber : has
    Publication ||--o{ EmailCampaign : sends
    Publication ||--o{ Product : sells
    Publication ||--o{ ChatThread : hosts
    Publication ||--o{ Challenge : offers
    Publication ||--|| PaymentSettings : configures
    
    Post ||--o{ PostLike : receives
    Post ||--o{ PostComment : receives
    Post ||--o{ PostRestack : receives
    Post ||--o{ PostView : records
    Post ||--o| PostSummary : summarized_by
    Post ||--o{ SocialPost : cross_posted
    Post ||--o| ChallengeSubmission : linked_to
    
    EmailCampaign }o--o| Post : references
    EmailCampaign ||--o{ SubscriberEngagement : tracks
    Subscriber ||--o{ SubscriberEngagement : engages

    User {
        string id PK
        string email UK
        string name
        string password
        enum subscriptionTier
        boolean onboardingCompleted
    }
    
    Publication {
        string id PK
        string userId FK
        string slug UK
        string name
        string customDomain UK
        boolean isPaid
    }
    
    Post {
        string id PK
        string publicationId FK
        string title
        string slug
        json contentJson
        enum status
        datetime publishedAt
    }
    
    Subscriber {
        string id PK
        string publicationId FK
        string email
        enum status
        enum subscriptionType
    }
```

### 4.2 Mentorship Domain

```mermaid
erDiagram
    User ||--o| MentorProfile : "has mentor"
    User ||--o| MenteeProfile : "has mentee"
    
    MentorProfile ||--o{ MentorshipSession : provides
    MenteeProfile ||--o{ MentorshipSession : attends
    MentorProfile ||--o{ GroupMentorshipProgram : creates
    MentorProfile ||--o{ MentorReview : receives
    MentorProfile ||--o{ MentorshipPlan : designs
    
    MenteeProfile ||--o{ GroupProgramEnrollment : enrolls
    MenteeProfile ||--o{ MentorReview : writes
    MenteeProfile ||--o{ MentorshipPlanSubscription : subscribes
    
    GroupMentorshipProgram ||--o{ GroupProgramEnrollment : has
    GroupMentorshipProgram ||--o{ MentorshipSession : schedules
    
    MentorshipSession ||--o| MentorReview : reviewed_by
    MentorshipPlan ||--o{ MentorshipPlanSubscription : has
    
    MentorProfile {
        string id PK
        string userId FK
        string headline
        string_arr expertise
        int hourlyRate
        float averageRating
    }
    
    MentorshipSession {
        string id PK
        string mentorId FK
        string menteeId FK
        datetime scheduledAt
        int duration
        int price
        enum status
    }
```

### 4.3 Challenge Domain

```mermaid
erDiagram
    User ||--o{ ChallengeRequest : creates
    User ||--o{ Challenge : posts
    User ||--o{ ChallengeResponse : responds
    User ||--o{ ChallengeSubmission : submits
    
    ChallengeRequest ||--o{ ChallengeResponse : receives
    Challenge ||--o{ ChallengeSubmission : collects
    Challenge ||--o{ ChallengeResponse : linked_to
    
    Challenge {
        string id PK
        string creatorId FK
        string title
        string problemStatement
        enum category
        enum difficulty
        enum rewardType
        enum status
    }
    
    ChallengeSubmission {
        string id PK
        string challengeId FK
        string submitterId FK
        string postId FK
        enum status
        boolean isWinner
    }
```

### 4.4 Chat Domain

```mermaid
erDiagram
    Publication ||--o{ ChatThread : contains
    User ||--o{ ChatThread : creates
    
    ChatThread ||--o{ ChatReply : has
    ChatThread ||--o{ ChatReaction : receives
    ChatThread ||--o{ ChatReadStatus : tracked_by
    
    ChatReply ||--o{ ChatReply : "nested replies"
    ChatReply ||--o{ ChatReaction : receives
    
    DirectConversation ||--o{ DirectMessage : contains
    
    ChatThread {
        string id PK
        string publicationId FK
        string authorId FK
        string content
        boolean isPinned
        boolean isLocked
    }
    
    ChatReply {
        string id PK
        string threadId FK
        string parentReplyId FK
        string content
        int depth
    }
```

---

## 5. Model Catalog (All 47 Models)

### 5.1 Identity Context (4 models)

| # | Model | Table | Fields | Purpose |
|:--|:--|:--|:--|:--|
| 1 | **User** | `users` | 28 | Central user entity — creator, reader, mentor |
| 2 | **Account** | `accounts` | 11 | OAuth provider accounts (Google, GitHub) |
| 3 | **Session** | `sessions` | 4 | User sessions (managed by NextAuth) |
| 4 | **VerificationToken** | `verification_tokens` | 3 | Email verification tokens |

### 5.2 Content Context (3 models)

| # | Model | Table | Fields | Purpose |
|:--|:--|:--|:--|:--|
| 5 | **Publication** | `publications` | 28 | Newsletter brand/publication |
| 6 | **Post** | `posts` | 18+ | Newsletter content (articles) |
| 7 | **PostSummary** | `post_summaries` | 10 | AI-generated quick read summaries |

### 5.3 Subscriber Context (3 models)

| # | Model | Table | Fields | Purpose |
|:--|:--|:--|:--|:--|
| 8 | **Subscriber** | `subscribers` | 14 | Publication email subscribers |
| 9 | **EmailCampaign** | `email_campaigns` | 14 | Email campaign records |
| 10 | **SubscriberEngagement** | `subscriber_engagements` | 8 | Per-subscriber open/click tracking |

### 5.4 Engagement Context (5 models)

| # | Model | Table | Fields | Purpose |
|:--|:--|:--|:--|:--|
| 11 | **PostLike** | `post_likes` | 5 | Post like (user or email-based) |
| 12 | **PostComment** | `post_comments` | 10 | Post comments (self-referencing for nesting) |
| 13 | **PostRestack** | `post_restacks` | 7 | Post reshares with optional comment |
| 14 | **PostView** | `post_views` | 5 | Reading history / view tracking |
| 15 | **ContentReport** | `content_reports` | 9 | Report inappropriate content |

### 5.5 Social Context (3 models)

| # | Model | Table | Fields | Purpose |
|:--|:--|:--|:--|:--|
| 16 | **UserFollow** | `user_follows` | 6 | Follow publications or users |
| 17 | **UserBlock** | `user_blocks` | 5 | Block users |
| 18 | **UserMute** | `user_mutes` | 5 | Mute user notifications |

### 5.6 Commerce Context (6 models)

| # | Model | Table | Fields | Purpose |
|:--|:--|:--|:--|:--|
| 19 | **Product** | `products` | 12 | Digital products for sale |
| 20 | **Order** | `orders` | 14 | Purchase orders |
| 21 | **Discount** | `discounts` | 12 | Discount codes |
| 22 | **PaymentSettings** | `payment_settings` | 10 | Per-publication gateway config |
| 23 | **PayoutMethod** | `payout_methods` | 14 | Creator payout methods |
| 24 | **PayoutTransaction** | `payout_transactions` | 10 | Payout transaction records |

### 5.7 Chat Context (6 models)

| # | Model | Table | Fields | Purpose |
|:--|:--|:--|:--|:--|
| 25 | **ChatThread** | `chat_threads` | 10 | Publication chat threads |
| 26 | **ChatReply** | `chat_replies` | 9 | Thread replies (3-level nesting) |
| 27 | **ChatReaction** | `chat_reactions` | 7 | Emoji reactions |
| 28 | **ChatReadStatus** | `chat_read_status` | 4 | Read tracking per user |
| 29 | **DirectConversation** | `direct_conversations` | 5 | 1-on-1 DM conversations |
| 30 | **DirectMessage** | `direct_messages` | 7 | Individual DMs |

### 5.8 Career — Mentorship Context (8 models)

| # | Model | Table | Fields | Purpose |
|:--|:--|:--|:--|:--|
| 31 | **MentorProfile** | `mentor_profiles` | 30+ | Mentor details, expertise, pricing |
| 32 | **MenteeProfile** | `mentee_profiles` | 18 | Mentee goals, preferences |
| 33 | **MentorshipSession** | `mentorship_sessions` | 22 | 1-on-1 session bookings |
| 34 | **GroupMentorshipProgram** | `group_mentorship_programs` | 20 | Cohort programs |
| 35 | **GroupProgramEnrollment** | `group_program_enrollments` | 9 | Program enrollment + progress |
| 36 | **MentorReview** | `mentor_reviews` | 13 | Session reviews + ratings |
| 37 | **MentorshipPlan** | `mentorship_plans` | 20 | Structured learning paths |
| 38 | **MentorshipPlanSubscription** | `mentorship_plan_subscriptions` | 13 | Plan progress tracking |

### 5.9 Challenge Context (4 models)

| # | Model | Table | Fields | Purpose |
|:--|:--|:--|:--|:--|
| 39 | **ChallengeRequest** | `challenge_requests` | 12 | "Challenge Me" seeker posts |
| 40 | **Challenge** | `challenges` | 22 | Creator-posted challenges |
| 41 | **ChallengeResponse** | `challenge_responses` | 9 | Responses to challenge requests |
| 42 | **ChallengeSubmission** | `challenge_submissions` | 15 | Candidate solutions |

### 5.10 AI & Social Context (5 models)

| # | Model | Table | Fields | Purpose |
|:--|:--|:--|:--|:--|
| 43 | **ContextualCard** | `contextual_cards` | 11 | Profile CTA widgets |
| 44 | **SocialConnection** | `social_connections` | 10 | Connected social accounts |
| 45 | **SocialPost** | `social_posts` | 12 | Cross-posted social content |
| 46 | **UserAIProvider** | `user_ai_providers` | 9 | BYOK AI provider config |
| 47 | **StyleProfile** | `style_profiles` | 9 | Writing tone/style preferences |

---

## 6. Enum Catalog (All 33 Enums)

### Identity & Content Enums

| # | Enum | Values | Used By |
|:--|:--|:--|:--|
| 1 | `SubscriptionTier` | FREE, PRO, BUSINESS | User |
| 2 | `PostStatus` | DRAFT, SCHEDULED, PUBLISHED, ARCHIVED | Post |
| 3 | `ChatAccessLevel` | ALL_SUBSCRIBERS, PAID_ONLY, CONTRIBUTORS_ONLY | Publication |
| 4 | `ChatThreadAccessLevel` | ALL_SUBSCRIBERS, PAID_ONLY, CONTRIBUTORS_ONLY | Publication |

### Subscriber & Campaign Enums

| # | Enum | Values | Used By |
|:--|:--|:--|:--|
| 5 | `SubscriberStatus` | ACTIVE, UNSUBSCRIBED, BOUNCED, COMPLAINED | Subscriber |
| 6 | `SubscriptionType` | FREE, PAID | Subscriber |
| 7 | `CampaignStatus` | DRAFT, QUEUED, SENDING, SENT, FAILED | EmailCampaign |

### Engagement & Report Enums

| # | Enum | Values | Used By |
|:--|:--|:--|:--|
| 8 | `ReportReason` | SPAM, HARASSMENT, HATE_SPEECH, MISINFORMATION, VIOLENCE, COPYRIGHT, OTHER | ContentReport |
| 9 | `ReportStatus` | PENDING, REVIEWED, RESOLVED, DISMISSED | ContentReport |

### Commerce Enums

| # | Enum | Values | Used By |
|:--|:--|:--|:--|
| 10 | `ProductType` | SUBSCRIPTION, ONE_TIME, DIGITAL_DOWNLOAD | Product |
| 11 | `ProductStatus` | DRAFT, LIVE, ARCHIVED | Product |
| 12 | `OrderStatus` | PENDING, PAID, REFUNDED, FAILED, CANCELLED | Order |
| 13 | `DiscountType` | PERCENTAGE, FIXED | Discount |
| 14 | `DiscountStatus` | ACTIVE, INACTIVE, EXPIRED, DELETED | Discount |
| 15 | `PayoutStatus` | PENDING, PROCESSING, COMPLETED, FAILED, CANCELLED | PayoutTransaction |

### Mentorship Enums

| # | Enum | Values | Used By |
|:--|:--|:--|:--|
| 16 | `CareerStage` | STUDENT, EARLY_CAREER, MID_CAREER, SENIOR, CAREER_CHANGE, EXECUTIVE | MenteeProfile |
| 17 | `SessionType` | ONE_ON_ONE, GROUP, ASYNC | MentorshipSession, MenteeProfile |
| 18 | `SessionStatus` | PENDING, CONFIRMED, RESCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED, NO_SHOW | MentorshipSession |
| 19 | `GroupProgramStatus` | DRAFT, UPCOMING, ENROLLING, ACTIVE, COMPLETED, CANCELLED | GroupMentorshipProgram |
| 20 | `EnrollmentStatus` | PENDING, CONFIRMED, ACTIVE, COMPLETED, DROPPED, REFUNDED | GroupProgramEnrollment |
| 21 | `PlanSubscriptionStatus` | PENDING, ACTIVE, PAUSED, COMPLETED, CANCELLED | MentorshipPlanSubscription |

### Challenge Enums

| # | Enum | Values | Used By |
|:--|:--|:--|:--|
| 22 | `SkillLevel` | ENTRY, MID, SENIOR, LEAD, EXECUTIVE | ChallengeRequest, Challenge |
| 23 | `ChallengeCategory` | SOFTWARE_ENGINEERING, PRODUCT_MANAGEMENT, MARKETING, DESIGN, DATA_SCIENCE, SALES, OPERATIONS, FINANCE, CONTENT, OTHER | Challenge |
| 24 | `ChallengeDifficulty` | BEGINNER, INTERMEDIATE, ADVANCED, EXPERT | Challenge |
| 25 | `ChallengeStatus` | DRAFT, OPEN, IN_PROGRESS, REVIEWING, COMPLETED, CLOSED, CANCELLED | Challenge |
| 26 | `RewardType` | INTERVIEW, CASH, FREELANCE, INTERNSHIP, JOB_OFFER, CERTIFICATE, EXPOSURE | Challenge |
| 27 | `SubmissionStatus` | PENDING, UNDER_REVIEW, SHORTLISTED, ACCEPTED, REJECTED, WINNER | ChallengeSubmission |
| 28 | `ResponseStatus` | PENDING, ACCEPTED, DECLINED, EXPIRED | ChallengeResponse |

### AI & Platform Enums

| # | Enum | Values | Used By |
|:--|:--|:--|:--|
| 29 | `CardType` | MENTORSHIP, PROJECT, OPEN_TO_WORK, PRODUCT, COMMUNITY, CUSTOM | ContextualCard |
| 30 | `TopicTag` | TECHNOLOGY, STARTUP, FINANCE, MARKETING, DESIGN, CAREER, PRODUCTIVITY, HEALTH, SCIENCE, POLITICS, CULTURE, BUSINESS, AI_ML, WEB3, LEADERSHIP, OTHER | PostSummary (auto-tags) |
| 31 | `SocialPlatform` | LINKEDIN | SocialConnection, SocialPost |
| 32 | `SocialPostStatus` | PENDING, SCHEDULED, PUBLISHING, PUBLISHED, FAILED, CANCELLED | SocialPost |
| 33 | `AIProviderType` | OPENAI, ANTHROPIC, GOOGLE_GEMINI, AZURE_OPENAI, OTHER | UserAIProvider |

---

## 7. Indexing Strategy

### 7.1 Primary Keys

All models use `@id @default(cuid())` — CUIDs provide:
- Collision resistance (better than UUID for distributed systems)
- Sortable (roughly time-ordered)
- URL-safe (no special characters)

### 7.2 Unique Constraints

| Model | Unique Constraint | Purpose |
|:--|:--|:--|
| User | `email` | One account per email |
| User | `stripeCustomerId`, `stripeAccountId` | Prevent duplicate Stripe records |
| Publication | `slug` | URL-friendly unique identifier |
| Publication | `customDomain` | One publication per domain |
| Post | `[publicationId, slug]` | Slug unique within publication |
| Subscriber | `[publicationId, email]` | One subscription per email per pub |
| PostLike | `[postId, userId]`, `[postId, email]` | One like per user/email per post |
| PostRestack | `[postId, userId]`, `[postId, email]` | One restack per user per post |
| PostView | `[postId, userId]`, `[postId, email]` | Deduplicate views |
| ChatReaction | `[threadId, userId, emoji]` | One reaction type per user per thread |
| ChatReadStatus | `[threadId, userId]` | One read status per user per thread |
| DirectConversation | `[participant1Id, participant2Id]` | One conversation per pair |
| Discount | `[publicationId, code]` | Unique discount codes per pub |
| ChallengeSubmission | `[challengeId, submitterId]` | One submission per candidate per challenge |
| SocialConnection | `[userId, platform]` | One connection per platform per user |
| UserAIProvider | `[userId, provider]` | One config per provider per user |

### 7.3 Performance Indexes

| Model | Index | Query Pattern |
|:--|:--|:--|
| **Publication** | `[userId]`, `[slug]` | Dashboard queries, URL lookups |
| **Post** | `[publicationId]`, `[status]`, `[publishedAt]` | Feed queries |
| **Post** | `[publicationId, status, publishedAt]` | Published posts feed (composite) |
| **Post** | `[publicationId, status, createdAt]` | Draft/scheduled listing |
| **Subscriber** | `[publicationId, status, subscribedAt]` | Active subscriber lists |
| **EmailCampaign** | `[publicationId]`, `[status]`, `[sentAt]` | Campaign listing |
| **PostView** | `[postId]`, `[userId]`, `[email]` | View counts, reading history |
| **UserFollow** | `[publicationId]`, `[followedEmail]` | Follower counts |
| **ChatThread** | `[publicationId, createdAt]` | Thread listing |
| **ChatThread** | `[publicationId, isPinned, createdAt]` | Pinned-first listing |
| **ChatReply** | `[threadId, createdAt]` | Reply listing |
| **MentorProfile** | `[isAvailable, averageRating]` | Mentor discovery |
| **MentorProfile** | `[expertise]`, `[industries]` | Expertise search |
| **MentorshipSession** | `[mentorId, status]`, `[menteeId, status]` | Session dashboard |
| **Challenge** | `[creatorId]`, `[category]`, `[difficulty]`, `[status]` | Challenge filtering |
| **PayoutTransaction** | `[userId]`, `[status]` | Payout history |

---

## 8. Relationship Patterns

### 8.1 One-to-One Relationships

| Parent | Child | FK/Constraint |
|:--|:--|:--|
| User → MentorProfile | `userId @unique` | One mentor profile per user |
| User → MenteeProfile | `userId @unique` | One mentee profile per user |
| Publication → PaymentSettings | `publicationId @unique` | One payment config per pub |
| Post → PostSummary | `postId @unique` | One AI summary per post |
| Post → ChallengeSubmission | `postId @unique` | One submission linked per post |
| MentorshipSession → MentorReview | `sessionId @unique` | One review per session |

### 8.2 One-to-Many Relationships

| Parent | Children | Cardinality |
|:--|:--|:--|
| User → Publications | 1:N | Creator has multiple newsletters |
| User → Accounts | 1:N | Multiple OAuth providers |
| Publication → Posts | 1:N | Many articles per newsletter |
| Publication → Subscribers | 1:N | Many subscribers per newsletter |
| Publication → EmailCampaigns | 1:N | Many campaigns |
| Publication → Products | 1:N | Multiple products |
| Publication → ChatThreads | 1:N | Community threads |
| Post → PostLikes | 1:N | Many likes per post |
| Post → PostComments | 1:N | Many comments |
| ChatThread → ChatReplies | 1:N | Thread replies |
| MentorProfile → MentorshipSessions | 1:N | Session history |
| Challenge → ChallengeSubmissions | 1:N | Multiple solution submissions |

### 8.3 Self-Referencing Relationships

| Model | Relation | Max Depth | Pattern |
|:--|:--|:--|:--|
| **PostComment** | `parentId → PostComment.id` | Unlimited | Nested comment threads |
| **ChatReply** | `parentReplyId → ChatReply.id` | 3 levels | `depth` field enforces max |

### 8.4 Cascade Delete Strategy

| Parent | Children Cascade | Behavior |
|:--|:--|:--|
| User (delete) | Accounts, Sessions, Publications | Full cascade |
| Publication (delete) | Posts, Subscribers, Campaigns, Products, ChatThreads | Full cascade |
| Post (delete) | Likes, Comments, Restacks, Views, Summary, SocialPosts | Full cascade |
| ChatThread (delete) | Replies, Reactions, ReadStatuses | Full cascade |
| User (delete) | ChatThread.author → SetNull | Preserve threads, anonymize author |

---

## 9. Data Integrity & Constraints

### 9.1 Field-Level Constraints

| Model | Field | Constraint | Purpose |
|:--|:--|:--|:--|
| User | email | `@unique` | Single identity |
| Post | contentJson | `Json?` | Flexible Tiptap content |
| Post | contentHtml | `@db.Text` | Unlimited HTML length |
| Product | price | `Int` | Cents to avoid float issues |
| Order | amount | `Int` | Cents for precision |
| MentorProfile | hourlyRate | `Int` | Cents-based pricing |
| Publication | monthlyPrice, annualPrice | `Int?` | Nullable until monetized |
| MentorReview | overallRating | `Int` | 1-5 star rating |
| ChatReply | depth | `Int @default(1)` | Nesting level (max 3) |
| DirectConversation | lastMessagePreview | `@db.VarChar(200)` | Truncated preview |

### 9.2 Currency Handling

All monetary values stored as **integers in the smallest currency unit**:
- USD: cents (100 = $1.00)
- INR: paise (100 = ₹1.00)
- Currency field stored alongside for conversion

| Model | Amount Field | Currency Field |
|:--|:--|:--|
| Product | `price: Int` | `currency: String @default("USD")` |
| Order | `amount: Int` | `currency: String @default("USD")` |
| MentorProfile | `hourlyRate: Int` | `currency: String @default("USD")` |
| MentorshipSession | `price: Int` | `currency: String @default("USD")` |
| GroupMentorshipProgram | `price: Int` | `currency: String @default("USD")` |
| MentorshipPlan | `price: Int` | `currency: String @default("USD")` |
| PayoutTransaction | `amount: Int` | `currency: String @default("INR")` |

### 9.3 Encrypted Fields

| Model | Field | Encryption | Purpose |
|:--|:--|:--|:--|
| SocialConnection | `accessToken` | AES-256 | OAuth token protection |
| SocialConnection | `refreshToken` | AES-256 | OAuth refresh token |
| UserAIProvider | `apiKey` | AES-256 | BYOK AI key protection |
| User | `password` | bcrypt (hash) | Password storage |

---

## 10. Migration Strategy

### 10.1 Prisma Migration Commands

| Command | Purpose | Environment |
|:--|:--|:--|
| `prisma migrate dev` | Create + apply migration | Development |
| `prisma migrate deploy` | Apply pending migrations | Production |
| `prisma db push` | Push schema without migration file | Prototyping |
| `prisma generate` | Regenerate Prisma Client | After schema changes |
| `prisma studio` | Visual database browser | Development |

### 10.2 Migration Best Practices

| Practice | Implementation |
|:--|:--|
| **Named migrations** | `prisma migrate dev --name add_mentorship_models` |
| **No data loss** | Always add nullable fields first, then backfill |
| **Index before query** | Add indexes in same migration as new query patterns |
| **Enum expansion** | Only add values (never remove in production) |
| **Backward compatible** | New columns always have defaults or are nullable |

### 10.3 Schema Evolution Plan

| Phase | Schema Changes |
|:--|:--|
| Sprint 01 | Baseline migration — all 47 models |
| Sprint 02 | Add rate limiting tables (future) |
| Sprint 10 | Add custom domain verification fields |
| Sprint 22 | SocialConnection + SocialPost added |
| Sprint 23 | UserAIProvider + StyleProfile added |
| Sprint 25 | Knowledge Graph models (future) |

---

## 11. Query Performance Patterns

### 11.1 Common Query Patterns

| Query | Pattern | Optimization |
|:--|:--|:--|
| Home feed | Published posts from followed pubs, ordered by date | Composite index `[publicationId, status, publishedAt]` |
| Explore page | Published posts across all pubs, filtered by tags | Index on `[status, publishedAt]` + array `@>` operator |
| Subscriber list | Active subscribers with pagination | Index `[publicationId, status, subscribedAt]` |
| Post detail | Single post with likes, comments, views | Eager load with `include` |
| Mentor search | Available mentors filtered by expertise | GIN index on `expertise` array |
| Chat threads | Publication threads with pinned-first sort | Composite `[publicationId, isPinned, createdAt]` |

### 11.2 N+1 Prevention

```typescript
// BAD: N+1 query
const posts = await prisma.post.findMany();
for (const post of posts) {
  const likes = await prisma.postLike.count({ where: { postId: post.id } });
}

// GOOD: Single query with include
const posts = await prisma.post.findMany({
  include: { _count: { select: { likes: true, comments: true } } }
});

// GOOD: Denormalized counters (already on Post model)
// likeCount, commentCount, restackCount, viewCount
```

### 11.3 Pagination Pattern

```typescript
// Cursor-based pagination (recommended for feeds)
const posts = await prisma.post.findMany({
  take: 20,
  skip: 1,
  cursor: { id: lastPostId },
  orderBy: { publishedAt: 'desc' },
  where: { status: 'PUBLISHED' }
});
```

---

## 12. Data Lifecycle & Soft Deletes

### 12.1 Soft Delete Models

| Model | Field | Behavior |
|:--|:--|:--|
| ChatThread | `isDeleted: Boolean` | Thread hidden but preserved |
| ChatReply | `isDeleted: Boolean` | Reply hidden, structure preserved |
| DirectMessage | `isDeleted: Boolean` | Message hidden for sender |

### 12.2 Hard Delete (Cascade)

| Trigger | Cascaded Deletions |
|:--|:--|
| Delete User | All publications, posts, subscribers, accounts, sessions |
| Delete Publication | All posts, subscribers, campaigns, products, threads |
| Delete Post | All likes, comments, restacks, views, summaries |
| Delete ChatThread | All replies, reactions, read statuses |

### 12.3 Data Retention

| Data Type | Retention | Strategy |
|:--|:--|:--|
| User accounts | Indefinite | Until user requests deletion |
| Posts | Indefinite | Creator controls |
| Email campaigns | 2 years | Archive after 2 years |
| Engagement data | 1 year | Aggregate then purge raw |
| Chat messages | Indefinite | Soft delete only |
| Payment records | 7 years | Legal compliance |
| Verification tokens | 24 hours | Auto-expire |

---

## 13. Audit & Timestamps

### 13.1 Standard Timestamp Fields

Every model includes:
```prisma
createdAt DateTime @default(now())
updatedAt DateTime @updatedAt
```

### 13.2 Domain-Specific Timestamps

| Model | Field | Purpose |
|:--|:--|:--|
| Post | `publishedAt`, `scheduledAt` | Content lifecycle |
| Subscriber | `subscribedAt`, `unsubscribedAt`, `confirmedAt` | Subscription lifecycle |
| EmailCampaign | `scheduledAt`, `sentAt` | Campaign lifecycle |
| SubscriberEngagement | `openedAt`, `clickedAt` | Engagement timing |
| Order | `paidAt`, `refundedAt` | Payment lifecycle |
| MentorshipSession | `scheduledAt`, `cancelledAt` | Session lifecycle |
| GroupProgramEnrollment | `enrolledAt`, `completedAt`, `paidAt` | Program lifecycle |
| MentorshipPlanSubscription | `startedAt`, `completedAt`, `paidAt` | Plan lifecycle |
| ChallengeSubmission | `submittedAt`, `reviewedAt` | Review lifecycle |
| SocialConnection | `connectedAt`, `lastUsedAt` | Connection lifecycle |
| PostSummary | `generatedAt`, `regeneratedAt`, `overrideAt` | AI lifecycle |

---

## 14. Cross-References

| Document | Relation |
|:--|:--|
| [02_PRD](./02_PRD_Product_Requirements.md) | Feature requirements driving model design |
| [03_System_Architecture](./03_System_Architecture.md) | Prisma ORM integration |
| [05_API_Design](./05_API_Design.md) | API queries against these models |
| [13_Technical_Flow_Diagrams](./13_Technical_Flow_Diagrams.md) | Data flow through models |
| [14_Data_Flow_Diagrams](./14_Data_Flow_Diagrams.md) | Complete data lifecycle flows |
| [16_Domain_Model_Glossary](./16_Domain_Model_Glossary.md) | Domain terminology definitions |

---

*End of Document 04 — Database Design | Next: [05_API_Design.md](./05_API_Design.md)*
