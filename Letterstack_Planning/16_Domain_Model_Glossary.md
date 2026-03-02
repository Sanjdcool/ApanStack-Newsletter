# 16 — Domain Model & Glossary

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: Engineering, Product, Architecture Review, Interviewers  
> **Status**: Complete  
> **Methodology**: Domain-Driven Design (DDD)

---

## Table of Contents

1. [Bounded Contexts](#1-bounded-contexts)
2. [Context Map](#2-context-map)
3. [Aggregate Roots](#3-aggregate-roots)
4. [Domain Events Catalog](#4-domain-events-catalog)
5. [Entity Lifecycles Summary](#5-entity-lifecycles-summary)
6. [Invariants & Business Rules](#6-invariants--business-rules)
7. [Ubiquitous Language Glossary](#7-ubiquitous-language-glossary)
8. [Cross-References](#8-cross-references)

---

## 1. Bounded Contexts

### Context Overview

Letterstack's 13 modules map to 7 bounded contexts:

```mermaid
graph TB
    subgraph "Identity Context"
        AUTH[Auth Module]
        USER[User Module]
        ONBOARD[Onboarding Module]
    end
    
    subgraph "Content Context"
        PUB[Publication Module]
        POST[Posts Module]
    end
    
    subgraph "Distribution Context"
        SUB[Subscriber Module]
        CAMP[Campaign Module]
    end
    
    subgraph "Engagement Context"
        SOCIAL[Social Module]
        CHALLENGE[Challenge Module]
    end
    
    subgraph "Monetization Context"
        PAY[Monetization Module]
    end
    
    subgraph "Learning Context"
        MENTOR[Mentorship Module]
    end
    
    subgraph "Intelligence Context"
        AI[AI Module]
    end
    
    style AUTH fill:#6366f1,color:#fff
    style POST fill:#22c55e,color:#fff
    style CAMP fill:#f59e0b,color:#fff
    style PAY fill:#3b82f6,color:#fff
    style AI fill:#ec4899,color:#fff
```

### Bounded Context Details

| Context | Modules | Key Models | Responsibility |
|:--|:--|:--|:--|
| **Identity** | Auth, User, Onboarding | User, Account, Session | Who you are; authentication & profile |
| **Content** | Publication, Posts | Publication, Post, Category | What you create; content lifecycle |
| **Distribution** | Subscriber, Campaign | Subscriber, Campaign, EmailEvent | How content reaches readers |
| **Engagement** | Social, Challenge | Like, Comment, Bookmark, Challenge | How readers interact with content |
| **Monetization** | Monetization | Order, SubscriptionTier, Product | How money flows |
| **Learning** | Mentorship | MentorProfile, Booking, Review | How knowledge is shared |
| **Intelligence** | AI | AIWritingAction, StyleProfile, UserAIProvider | How AI augments creators |

---

## 2. Context Map

```mermaid
graph LR
    ID[Identity<br/>Context] -->|User reference| CON[Content<br/>Context]
    CON -->|Post reference| DIST[Distribution<br/>Context]
    CON -->|Post reference| ENG[Engagement<br/>Context]
    ID -->|User reference| MON[Monetization<br/>Context]
    ID -->|User reference| LEARN[Learning<br/>Context]
    CON -->|Content for AI| INT[Intelligence<br/>Context]
    MON -->|Payment for| DIST
    MON -->|Payment for| LEARN
    
    style ID fill:#6366f1,color:#fff
    style CON fill:#22c55e,color:#fff
    style DIST fill:#f59e0b,color:#fff
    style ENG fill:#8b5cf6,color:#fff
    style MON fill:#3b82f6,color:#fff
    style LEARN fill:#14b8a6,color:#fff
    style INT fill:#ec4899,color:#fff
```

### Context Relationships

| Upstream | Downstream | Relationship | Description |
|:--|:--|:--|:--|
| Identity | Content | Conformist | Content context uses User as-is |
| Identity | Monetization | Conformist | Payments reference User directly |
| Content | Distribution | Customer-Supplier | Posts supply content for campaigns |
| Content | Engagement | Customer-Supplier | Posts supply content for interactions |
| Content | Intelligence | Customer-Supplier | Posts supply text for AI processing |
| Monetization | Distribution | Shared Kernel | Paid subscription tiers affect email access |
| Monetization | Learning | Shared Kernel | Payments enable mentorship bookings |

---

## 3. Aggregate Roots

### Aggregate Map

| Aggregate Root | Owned Entities | Value Objects |
|:--|:--|:--|
| **User** | Account, Session, VerificationToken, UserAIProvider | Email, HashedPassword |
| **Publication** | PublicationMember, PublicationInvite, CustomDomain | Slug |
| **Post** | PostCategory, PostAnalytics | Title, Content (HTML), Slug |
| **Subscriber** | — | Email, SubscriptionSource |
| **Campaign** | EmailEvent | Subject, PreviewText |
| **Order** | — | Amount, Currency |
| **Challenge** | ChallengeParticipation, ChallengeSubmission, ChallengeReward | Rules, Deadline |
| **MentorProfile** | MentorAvailability, MentorshipBooking, MentorReview | HourlyRate, Expertise |
| **StyleProfile** | — | Tone, Vocabulary, SentenceLength |

### Aggregate Boundaries

```mermaid
graph TD
    subgraph "User Aggregate"
        U[User] --> ACC[Account]
        U --> SESS[Session]
        U --> VT[VerificationToken]
        U --> UAIP[UserAIProvider]
    end
    
    subgraph "Publication Aggregate"
        PUB[Publication] --> PM[PublicationMember]
        PUB --> PI[PublicationInvite]
        PUB --> CD[CustomDomain]
    end
    
    subgraph "Post Aggregate"
        P[Post] --> PC[PostCategory]
        P --> PA[PostAnalytics]
    end
    
    subgraph "Challenge Aggregate"
        CH[Challenge] --> CP[ChallengeParticipation]
        CH --> CS[ChallengeSubmission]
        CH --> CR[ChallengeReward]
    end
    
    style U fill:#6366f1,color:#fff
    style PUB fill:#22c55e,color:#fff
    style P fill:#3b82f6,color:#fff
    style CH fill:#f59e0b,color:#fff
```

---

## 4. Domain Events Catalog

### Event Categories

| Event | Trigger | Downstream Effects |
|:--|:--|:--|
| **UserRegistered** | Sign-up completed | Send welcome email, create default publication |
| **UserVerified** | Email verification clicked | Enable full platform access |
| **UserUpgraded** | Payment confirmed | Update subscription tier, unlock features |
| **PostCreated** | New draft saved | Update drafts count |
| **PostPublished** | Author publishes | Generate slug, increment post count, notify subscribers (optional) |
| **PostScheduled** | Author schedules | Add to cron/scheduler |
| **PostArchived** | Author archives | Remove from public feeds |
| **SubscriberAdded** | Reader subscribes | Increment subscriber count, send welcome |
| **SubscriberRemoved** | Reader unsubscribes | Decrement count, stop emails |
| **SubscriberBounced** | Email hard bounce | Mark BOUNCED, stop delivery |
| **CampaignSent** | Worker completes all batches | Update campaign status, compute stats |
| **PaymentCompleted** | Stripe/Razorpay webhook | Create order, grant access |
| **PaymentFailed** | Payment declined | Show error, keep at current tier |
| **MentorshipBooked** | Payment confirmed | Create booking, notify mentor |
| **ChallengeSubmitted** | Participant submits | Increment submission count |
| **ChallengeJudged** | Creator judges | Create rewards, notify winners |
| **AIActionPerformed** | AI generation completes | Log token usage, decrement credits |

---

## 5. Entity Lifecycles Summary

| Entity | States | Terminal States |
|:--|:--|:--|
| **User** | ACTIVE, SUSPENDED, DELETED | DELETED |
| **Post** | DRAFT → SCHEDULED → PUBLISHED → ARCHIVED | ARCHIVED (soft), Deleted (hard) |
| **Subscriber** | ACTIVE → UNSUBSCRIBED / BOUNCED / COMPLAINED | BOUNCED, COMPLAINED |
| **Campaign** | DRAFT → SCHEDULED → SENDING → SENT / FAILED | SENT, FAILED |
| **Order** | PENDING → COMPLETED / FAILED / EXPIRED → REFUNDED | COMPLETED, REFUNDED, EXPIRED |
| **Challenge** | UPCOMING → ACTIVE → JUDGING → COMPLETED | COMPLETED |
| **MentorshipBooking** | PENDING → CONFIRMED → COMPLETED / CANCELLED | COMPLETED, CANCELLED |

See [Doc 13 — Technical Flow Diagrams](13_Technical_Flow_Diagrams.md) and [Doc 14 — Data Flow Diagrams](14_Data_Flow_Diagrams.md) for detailed state machine diagrams.

---

## 6. Invariants & Business Rules

### Critical Invariants

| Domain | Invariant | Enforcement |
|:--|:--|:--|
| **Auth** | One User per email address | DB unique constraint |
| **Auth** | Password must be >= 8 characters, hashed | Zod validation + bcrypt |
| **Content** | Post slug must be unique within publication | DB unique constraint |
| **Content** | Only DRAFT posts can be edited | API-level check |
| **Content** | Only author or publication admin can edit posts | RBAC check |
| **Distribution** | Cannot send campaign to 0 subscribers | Pre-send validation |
| **Distribution** | BOUNCED/COMPLAINED subscribers never receive emails | Query filter |
| **Monetization** | Order amount must be positive | Zod validation |
| **Monetization** | Webhook signature must verify before processing | Signature check |
| **Subscriptions** | FREE tier users cannot access PRO-gated features | Middleware check |
| **Mentorship** | Cannot book already-booked time slot | DB check + optimistic locking |
| **Challenge** | Submissions only accepted during ACTIVE period | Date range check |
| **AI** | User cannot exceed monthly AI credit budget | Budget decrement check |
| **AI** | BYOK API keys stored encrypted, decrypted only at call time | AES-256 |

### Business Rules

| Rule | Description |
|:--|:--|
| **BR-001** | Free users can create max 1 publication |
| **BR-002** | Free users limited to 5 posts/month |
| **BR-003** | Free users get 5 AI credits/month |
| **BR-004** | Starter users can create max 3 publications |
| **BR-005** | Campaign must be linked to a published post |
| **BR-006** | Mentorship session cannot be booked less than 24h in advance |
| **BR-007** | Challenge rewards distributed only after judging |
| **BR-008** | Platform takes 10-15% of mentorship session payments |
| **BR-009** | Creator gets 85-90% of paid newsletter subscription revenue |
| **BR-010** | Unpublishing a post does not unsend already-delivered emails |

---

## 7. Ubiquitous Language Glossary

### Core Terms

| Term | Definition | Context |
|:--|:--|:--|
| **Creator** | A user who publishes content (newsletters, posts) | Identity + Content |
| **Reader** | A user or non-user who consumes published content | Distribution |
| **Publication** | A branded newsletter channel owned by a creator | Content |
| **Post** | A single piece of content within a publication | Content |
| **Subscriber** | A reader who has opted in to receive a publication's emails | Distribution |
| **Campaign** | A targeted email send of a post to a subscriber segment | Distribution |
| **Draft** | An unpublished post being worked on by the author | Content |
| **Slug** | URL-safe identifier for a post or publication (e.g., `my-first-post`) | Content |

### Feature-Specific Terms

| Term | Definition | Context |
|:--|:--|:--|
| **Quick Read** | AI-generated summary of a newsletter post | Intelligence |
| **Style Profile** | AI-learned model of a creator's writing style | Intelligence |
| **BYOK** | Bring Your Own Key — user provides their own AI API key | Intelligence |
| **Engagement** | Likes, comments, and bookmarks on a post | Engagement |
| **Challenge** | A contest created by a creator with participation and judging | Engagement |
| **Participation** | A reader joining a challenge | Engagement |
| **Submission** | A participant's entry to a challenge | Engagement |
| **Mentorship Session** | A paid 1:1 or group meeting between mentor and mentee | Learning |
| **Mentor Profile** | A creator's public profile for offering mentorship | Learning |
| **Availability Slot** | A bookable time slot on a mentor's calendar | Learning |
| **Tier** | Subscription level: FREE, STARTER, PROFESSIONAL | Monetization |
| **Checkout** | Payment flow via Stripe or Razorpay | Monetization |
| **Webhook** | Server-to-server callback from external services | Integration |
| **Onboarding** | Multi-step wizard for new users to set up profile + publication | Identity |

### Technical Terms

| Term | Definition |
|:--|:--|
| **RSC** | React Server Component — rendered on server, zero client JS |
| **Client Component** | React component with `"use client"` directive, runs in browser |
| **BullMQ Job** | A background task queued in Redis (not an employment position) |
| **Dead Letter Queue (DLQ)** | Queue for failed jobs that exceeded retry limit |
| **JWT** | JSON Web Token — stateless session credential |
| **RBAC** | Role-Based Access Control |
| **Tiptap** | ProseMirror-based rich text editor used for post editing |
| **Prisma** | TypeScript ORM for PostgreSQL database access |
| **Resend** | Email delivery API service |

---

## 8. Cross-References

| Document | Relevance |
|:--|:--|
| **02 PRD** | Feature definitions aligned with glossary terms |
| **04 Database Design** | 47 models implementing domain entities |
| **05 API Design** | API routes organized by bounded context |
| **13 Technical Flow Diagrams** | Sequence diagrams visualizing domain processes |
| **14 Data Flow Diagrams** | Entity lifecycles as DFD state machines |

---

*Generated: 2026-02-24 | Letterstack v0.1.0 | 7 Bounded Contexts, 9 Aggregates, 17 Domain Events*
