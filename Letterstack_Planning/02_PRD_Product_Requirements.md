# 02 — Product Requirements Document (PRD)

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Product & Engineering  
> **Audience**: Engineering, Design, QA, Product  
> **Status**: Complete  
> **Framework**: Google Design Doc + Shape Up (Basecamp) + MoSCoW Prioritization

---

## Table of Contents

1. [Product Vision & Mission](#1-product-vision--mission)
2. [User Personas](#2-user-personas)
3. [Feature Modules Overview](#3-feature-modules-overview)
4. [Module 1: Auth & Onboarding](#4-module-1-auth--onboarding)
5. [Module 2: Content Publishing](#5-module-2-content-publishing)
6. [Module 3: Subscriber Management](#6-module-3-subscriber-management)
7. [Module 4: Email Campaigns](#7-module-4-email-campaigns)
8. [Module 5: Monetization & Payments](#8-module-5-monetization--payments)
9. [Module 6: Reader Experience](#9-module-6-reader-experience)
10. [Module 7: Post Engagement](#10-module-7-post-engagement)
11. [Module 8: Social Graph](#11-module-8-social-graph)
12. [Module 9: Chat & Messaging](#12-module-9-chat--messaging)
13. [Module 10: Mentorship Marketplace](#13-module-10-mentorship-marketplace)
14. [Module 11: Challenge Marketplace](#14-module-11-challenge-marketplace)
15. [Module 12: AI Writing Assistant](#15-module-12-ai-writing-assistant)
16. [Module 13: Analytics & Stats](#16-module-13-analytics--stats)
17. [MoSCoW Prioritization](#17-moscow-prioritization)
18. [Release Plan & Phasing](#18-release-plan--phasing)
19. [Non-Functional Requirements Summary](#19-non-functional-requirements-summary)
20. [User Journey Maps](#20-user-journey-maps)
21. [Cross-References](#21-cross-references)

---

## 1. Product Vision & Mission

### Vision
> **Help busy professionals stay informed in minutes, not hours — while empowering creators to build sustainable businesses around their expertise.**

### Mission
Build the central hub for professional content consumption — where newsletters meet mentorship, career growth, and community.

### Strategic Roadmap (4 Phases)

```mermaid
graph LR
    P1[Phase 1<br/>Reader-First<br/>Discover + Read + Follow] --> P2[Phase 2<br/>Engagement<br/>Chat + Community + Social]
    P2 --> P3[Phase 3<br/>Career<br/>Mentorship + Challenges]
    P3 --> P4[Phase 4<br/>Monetization<br/>Payments + Products + Creator Economy]
    
    style P1 fill:#3b82f6,color:#fff
    style P2 fill:#8b5cf6,color:#fff
    style P3 fill:#f59e0b,color:#fff
    style P4 fill:#22c55e,color:#fff
```

### Product Principles

| # | Principle | Explanation |
|:--|:--|:--|
| 1 | **Reader-first** | Every feature must add value to readers, not just creators |
| 2 | **AI-augmented, not AI-replaced** | AI assists human creativity; never auto-publishes |
| 3 | **Creator-owned audience** | Creators own their subscriber list and can export anytime |
| 4 | **Simple defaults, powerful options** | Works out of the box; power users unlock depth |
| 5 | **Dual-sided value** | Platform must serve both sides of the marketplace |

---

## 2. User Personas

### Persona 1: "Creator Priya" — Newsletter Writer

| Attribute | Detail |
|:--|:--|
| **Role** | Independent tech newsletter creator |
| **Age** | 30, based in Bangalore |
| **Current Tools** | Substack (publishing), Topmate (mentorship), Mailchimp (email) |
| **Monthly Spend** | ₹3,000-₹5,000 across tools |
| **Goals** | Grow subscriber base, monetize via paid subs + mentoring, reduce tool fragmentation |
| **Frustrations** | Substack takes 10% of revenue; managing 4 tools is time-consuming; no community features |
| **Success Metric** | Consolidate to single platform, grow from 500 to 5,000 subscribers in 12 months |

### Persona 2: "Reader Arjun" — Knowledge Worker

| Attribute | Detail |
|:--|:--|
| **Role** | Senior software engineer at a startup |
| **Age** | 28, based in Mumbai |
| **Current Tools** | Gmail (newsletter reading), HN/Reddit (discovery) |
| **Behavior** | Subscribes to 10+ newsletters, reads 2-3, misses most in inbox |
| **Goals** | Stay informed without inbox clutter, discover new newsletters |
| **Frustrations** | Newsletters buried in gmail promotions tab; takes 30+ min to skim; misses career opportunities |
| **Success Metric** | Read 5+ newsletters in <15 min via AI summaries; discover 2+ new newsletters/month |

### Persona 3: "Mentor Deepak" — Industry Expert

| Attribute | Detail |
|:--|:--|
| **Role** | Engineering Manager at a FAANG company |
| **Age** | 35, writes a weekly leadership newsletter |
| **Current Tools** | Ghost (publishing), Topmate (consultations), Calendly (scheduling) |
| **Goals** | Monetize expertise through mentorship + newsletter, build community |
| **Frustrations** | Consultation bookings are separate from his content platform; no way to challenge his readers |
| **Success Metric** | Book 10+ mentorship sessions/month through his newsletter audience |

---

## 3. Feature Modules Overview

```mermaid
graph TB
    subgraph "Creator Tools"
        M2[Publishing]
        M3[Subscribers]
        M4[Campaigns]
        M5[Monetization]
        M13[AI Writing]
        M14[Analytics]
    end
    
    subgraph "Reader Experience"
        M6[Reader Home]
        M7[Engagement]
        M8[Social Graph]
    end
    
    subgraph "Community & Career"
        M9[Chat]
        M11[Mentorship]
        M12[Challenges]
    end
    
    subgraph "Platform Core"
        M1[Auth & Onboarding]
    end
    
    M1 --> M2
    M1 --> M6
    M2 --> M4
    M2 --> M7
    M3 --> M4
    M5 --> M11
    M5 --> M12
    M6 --> M8
    M9 --> M11
    
    style M1 fill:#6366f1,color:#fff
    style M2 fill:#3b82f6,color:#fff
    style M3 fill:#3b82f6,color:#fff
    style M4 fill:#3b82f6,color:#fff
    style M5 fill:#3b82f6,color:#fff
    style M13 fill:#3b82f6,color:#fff
    style M14 fill:#3b82f6,color:#fff
    style M6 fill:#22c55e,color:#fff
    style M7 fill:#22c55e,color:#fff
    style M8 fill:#22c55e,color:#fff
    style M9 fill:#f59e0b,color:#fff
    style M11 fill:#f59e0b,color:#fff
    style M12 fill:#f59e0b,color:#fff
```

| # | Module | Models | API Routes | Pages | Status |
|:--|:--|:--|:--|:--|:--|
| 1 | Auth & Onboarding | User, Account, Session, VerificationToken | 5 | 4 | ✅ Built |
| 2 | Content Publishing | Post, Publication | 12 | 8 | ✅ Built |
| 3 | Subscriber Management | Subscriber, SubscriberEngagement | 8 | 3 | ✅ Built |
| 4 | Email Campaigns | EmailCampaign | 6 | 3 | ✅ Built |
| 5 | Monetization | Product, Order, Discount, PaymentSettings | 10 | 5 | ✅ Built |
| 6 | Reader Experience | PostView, PostSummary | 5 | 6 | ✅ Built |
| 7 | Post Engagement | PostLike, PostComment, PostRestack, ContentReport | 8 | 2 | ✅ Built |
| 8 | Social Graph | UserFollow, UserBlock, UserMute | 4 | 2 | ✅ Built |
| 9 | Chat & Messaging | ChatThread, ChatReply, ChatReaction, ChatReadStatus, DirectConversation, DirectMessage | 6 | 3 | ✅ Built |
| 10 | Mentorship | MentorProfile, MenteeProfile, MentorshipSession, GroupMentorshipProgram, GroupProgramEnrollment, MentorReview, MentorshipPlan, MentorshipPlanSubscription | 8 | 6 | ✅ Built |
| 11 | Challenge Marketplace | Challenge, ChallengeRequest, ChallengeResponse, ChallengeSubmission | 5 | 4 | ✅ Built |
| 12 | AI Writing | (uses OpenAI/Gemini APIs) | 2 | 1 | ✅ Built |
| 13 | Analytics | (aggregates from engagement models) | 4 | 3 | ✅ Built |

---

## 4. Module 1: Auth & Onboarding

### 4.1 User Stories

| ID | Story | Priority |
|:--|:--|:--|
| AU-01 | As a user, I can sign up with Google so I can start quickly | Must |
| AU-02 | As a user, I can sign up with GitHub so I can use my dev identity | Must |
| AU-03 | As a user, I can sign up with email + password as a fallback | Must |
| AU-04 | As a new user, I complete a multi-step onboarding to set up my publication | Must |
| AU-05 | As a user, I can verify my email address via token-based verification | Should |
| AU-06 | As a user, I am redirected to onboarding if I haven't completed it | Must |

### 4.2 Functional Requirements

| Req | Description | Implementation |
|:--|:--|:--|
| Auth providers | Google, GitHub, Credentials (email+password) | NextAuth v5 with PrismaAdapter |
| Password hashing | bcrypt with salt rounds | bcryptjs library |
| Session management | JWT-based sessions | NextAuth JWT strategy |
| Onboarding flow | 5-step wizard (profile, publication, content, preferences, done) | `/onboarding` page with step state |
| Email verification | Token-based with expiry | VerificationToken model + Resend |
| Middleware protection | Redirect unauthenticated users | `middleware.ts` with matcher |

### 4.3 Data Model

```
User (id, email, emailVerified, name, password, image, stripeCustomerId, 
      stripeAccountId, subscriptionTier, onboardingCompleted, 
      hasExistingNewsletter, previousPlatform, emailListSize, howHeardAboutUs,
      isMentor, isMentee, showContextualCards, 
      preferQuickRead, topicPreferences)
      
Account (id, userId, type, provider, providerAccountId, tokens...)
Session (id, sessionToken, userId, expires)
VerificationToken (identifier, token, expires)
```

---

## 5. Module 2: Content Publishing

### 5.1 User Stories

| ID | Story | Priority |
|:--|:--|:--|
| PB-01 | As a creator, I can write posts using a rich text editor | Must |
| PB-02 | As a creator, I can save drafts and publish when ready | Must |
| PB-03 | As a creator, I can schedule posts for future publication | Must |
| PB-04 | As a creator, I can add SEO metadata (title, description, OG image) | Should |
| PB-05 | As a creator, I can tag/categorize my posts | Must |
| PB-06 | As a creator, I can mark posts as paid-only content | Must |
| PB-07 | As a creator, I can view all my posts with status filters | Must |
| PB-08 | As a creator, I can edit and update published posts | Must |
| PB-09 | As a creator, I can import posts via RSS feed | Could |
| PB-10 | As a creator, I can embed images in posts (via Supabase storage) | Must |

### 5.2 Functional Requirements

| Req | Description | Implementation |
|:--|:--|:--|
| Rich text editor | Full-featured WYSIWYG with formatting, images, links | Tiptap (ProseMirror) with extensions |
| Content storage | Dual format — JSON (editing) + HTML (rendering) | `contentJson` (Tiptap JSON) + `contentHtml` |
| Post statuses | DRAFT → SCHEDULED → PUBLISHED → ARCHIVED | PostStatus enum with transitions |
| Scheduling | Cron-based publishing at scheduled time | scheduledAt field + BullMQ job |
| SEO | Meta title, description, OG image per post | metaTitle, metaDescription, ogImage fields |
| Slug generation | Auto-generated from title, unique per publication | `[publicationId, slug]` unique constraint |
| Image upload | Drag-and-drop image upload with preview | Supabase storage integration |
| Engagement counters | View, like, comment, restack counts | Denormalized counters on Post model |

### 5.3 Publication Configuration

| Feature | Description |
|:--|:--|
| **Branding** | Logo, cover image, primary/accent colors, font family |
| **Custom Domain** | Custom domain mapping (unique constraint) |
| **Content Tags** | Tag-based categorization stored as string array |
| **Frequency** | Publish frequency metadata |
| **Email Settings** | Custom from name, from email, reply-to email |
| **Chat Settings** | Enable/disable, access levels (all/paid/contributors) |
| **Monetization** | Paid subscription toggle with monthly/annual pricing |
| **Pledge System** | Optional pledge tiers (monthly/annual/founding) |

---

## 6. Module 3: Subscriber Management

### 6.1 User Stories

| ID | Story | Priority |
|:--|:--|:--|
| SM-01 | As a creator, I can view my subscriber list with status filters | Must |
| SM-02 | As a creator, I can import subscribers via CSV | Must |
| SM-03 | As a creator, I can tag subscribers for segmentation | Should |
| SM-04 | As a creator, I can add custom fields to subscribers | Could |
| SM-05 | As a creator, I can export my subscribers (CSV) | Must |
| SM-06 | As a subscriber, I receive email verification on subscribe | Must |
| SM-07 | As a subscriber, I can unsubscribe with one click | Must |
| SM-08 | As a creator, I can see subscriber engagement metrics | Should |

### 6.2 Functional Requirements

| Req | Description | Implementation |
|:--|:--|:--|
| Subscriber statuses | ACTIVE, UNSUBSCRIBED, BOUNCED, COMPLAINED | SubscriberStatus enum |
| Subscription types | FREE, PAID | SubscriptionType enum + Stripe subscription |
| CSV import | Upload CSV → parse → validate → bulk insert | `/api/subscribers/import` + Papa Parse |
| Email verification | Token-based double opt-in | verificationToken + verificationExpiry |
| Tagging | Multiple tags per subscriber (string array) | tags field on Subscriber model |
| Custom fields | Arbitrary JSON fields per subscriber | customFields (Json?) field |
| Engagement tracking | Opens, clicks, link tracking per campaign | SubscriberEngagement model |

---

## 7. Module 4: Email Campaigns

### 7.1 User Stories

| ID | Story | Priority |
|:--|:--|:--|
| EC-01 | As a creator, I can create email campaigns from published posts | Must |
| EC-02 | As a creator, I can customize subject line and preview text | Must |
| EC-03 | As a creator, I can send test emails before broadcasting | Must |
| EC-04 | As a creator, I can send campaigns to all or segmented subscribers | Must |
| EC-05 | As a creator, I can schedule campaigns for later delivery | Should |
| EC-06 | As a creator, I can view campaign analytics (opens, clicks, bounces) | Must |

### 7.2 Functional Requirements

| Req | Description | Implementation |
|:--|:--|:--|
| Email provider | Transactional email delivery | Resend API |
| Queue system | Async email sending with retry | BullMQ + Redis |
| Campaign statuses | DRAFT → QUEUED → SENDING → SENT / FAILED | CampaignStatus enum |
| Open tracking | Pixel tracking for email opens | Tracking pixel embed |
| Click tracking | URL wrapping for click tracking | Link rewriting + redirect |
| Bounce handling | Handle Resend webhook for bounces | Webhook endpoint + subscriber status update |
| Unsubscribe | One-click unsubscribe in email footer | Signed unsubscribe URL |

### 7.3 Email Worker Architecture

```mermaid
sequenceDiagram
    participant Creator
    participant API as API Route
    participant Queue as BullMQ Queue
    participant Worker as Email Worker
    participant Resend as Resend API
    participant DB as PostgreSQL

    Creator->>API: Send Campaign
    API->>DB: Update status → QUEUED
    API->>Queue: Add email jobs (batched)
    Queue->>Worker: Process email job
    Worker->>Resend: Send email
    Resend-->>Worker: Success/Failure
    Worker->>DB: Update engagement record
    Worker->>DB: Update campaign stats
```

---

## 8. Module 5: Monetization & Payments

### 8.1 User Stories

| ID | Story | Priority |
|:--|:--|:--|
| MN-01 | As a creator, I can create digital products (one-time, subscription, download) | Must |
| MN-02 | As a creator, I can set prices in USD or INR | Must |
| MN-03 | As a creator, I can create discount codes (% or fixed) | Should |
| MN-04 | As a creator, I can connect Stripe or Razorpay | Must |
| MN-05 | As a creator, I can view orders and revenue | Must |
| MN-06 | As a reader, I can purchase products via Stripe or Razorpay | Must |
| MN-07 | As a creator, I can set up paid newsletter subscriptions | Must |
| MN-08 | As a creator, I can enable pledge tiers (monthly/annual/founding) | Could |

### 8.2 Payment Gateway Architecture

```mermaid
graph TD
    subgraph "Payment Flow"
        UI[Checkout UI] --> GW{Gateway Router}
        GW -->|International| S[Stripe Connect]
        GW -->|India/INR| R[Razorpay]
        S --> WH1[Stripe Webhooks]
        R --> WH2[Razorpay Webhooks]
        WH1 --> OE[Order Engine]
        WH2 --> OE
        OE --> DB[(PostgreSQL)]
    end
    
    style S fill:#635bff,color:#fff
    style R fill:#072654,color:#fff
```

### 8.3 Data Models

- **Product**: `id, publicationId, name, description, price, currency, type (SUBSCRIPTION|ONE_TIME|DIGITAL_DOWNLOAD), status, stripePriceId, stripeProductId`
- **Order**: `id, productId, customerEmail, amount, currency, paymentProvider (stripe|razorpay), status (PENDING|PAID|REFUNDED|FAILED), discountId`
- **Discount**: `id, name, code, type (PERCENTAGE|FIXED), value, firstTimeOnly, maxUses, usedCount, productId, status, expiresAt`
- **PaymentSettings**: `id, publicationId, stripeEnabled, razorpayEnabled, defaultGateway, country`

---

## 9. Module 6: Reader Experience

### 9.1 User Stories

| ID | Story | Priority |
|:--|:--|:--|
| RE-01 | As a reader, I can browse a personalized home feed of newsletters | Must |
| RE-02 | As a reader, I can explore and discover new newsletters by topic | Must |
| RE-03 | As a reader, I can save posts to my library for later reading | Must |
| RE-04 | As a reader, I can read AI-generated summaries (Quick Read) | Should |
| RE-05 | As a reader, I can follow/unfollow publications | Must |
| RE-06 | As a reader, I can view a publication's landing page with branding | Must |
| RE-07 | As a reader, I can read individual posts with full formatting | Must |

### 9.2 Pages & Routes

| Page | Route | Description |
|:--|:--|:--|
| Home | `/home` | Personalized feed of followed publications |
| Explore | `/explore` | Topic-based discovery with search |
| Library | `/library` | Saved posts and reading history |
| Post Detail | `/posts/[slug]` | Individual post view with engagement |
| Publication | `/u/[slug]` | Creator's public-facing page |
| Stats | `/stats` | Reader analytics (post views, engagement) |

### 9.3 Quick Read (AI Summaries)

| Feature | Implementation |
|:--|:--|
| Summary generation | OpenAI GPT → ~100 word summary |
| Key points | 3-5 bullet points extracted |
| Read time | Seconds-based skim time estimate |
| Auto-tagging | Topic classification via AI |
| Override | Creator can override AI summary |
| Storage | PostSummary model (1:1 with Post) |

---

## 10. Module 7: Post Engagement

### 10.1 User Stories

| ID | Story | Priority |
|:--|:--|:--|
| PE-01 | As a reader, I can like posts | Must |
| PE-02 | As a reader, I can comment on posts | Must |
| PE-03 | As a reader, I can restack (share) posts with optional comment | Should |
| PE-04 | As a reader, I can report inappropriate content | Must |
| PE-05 | As a creator, I can moderate comments (approve/delete) | Must |
| PE-06 | As a reader, I can reply to comments (nested threading) | Should |

### 10.2 Engagement Models

- **PostLike**: Unique per `[postId, userId]` or `[postId, email]` — supports both registered and anonymous users
- **PostComment**: Nested via `parentId` self-reference → supports infinite threaded replies
- **PostRestack**: Unique per user per post — resharing with optional comment
- **ContentReport**: Report with reason enum (SPAM, HARASSMENT, HATE_SPEECH, MISINFORMATION, VIOLENCE, COPYRIGHT, OTHER) + status tracking (PENDING → REVIEWED → RESOLVED/DISMISSED)

---

## 11. Module 8: Social Graph

### 11.1 User Stories

| ID | Story | Priority |
|:--|:--|:--|
| SG-01 | As a reader, I can follow publications and users | Must |
| SG-02 | As a user, I can block other users | Must |
| SG-03 | As a user, I can mute other users (hide from feed) | Should |
| SG-04 | As a user, I can see my followers and following | Should |

### 11.2 Social Graph Models

- **UserFollow**: Supports following publications (`publicationId`) AND individual users (`followedEmail`) — dual-purpose follow
- **UserBlock**: Bidirectional block — blocker/blocked by email or userId
- **UserMute**: Soft mute — hide from feed without blocking

---

## 12. Module 9: Chat & Messaging

### 12.1 User Stories

| ID | Story | Priority |
|:--|:--|:--|
| CH-01 | As a member, I can create threads in a publication's chat space | Must |
| CH-02 | As a member, I can reply to threads (up to 3 levels deep) | Must |
| CH-03 | As a member, I can react to threads and replies with emojis | Should |
| CH-04 | As a creator, I can pin/lock/delete threads | Must |
| CH-05 | As a creator, I can set chat access levels (all/paid/contributors) | Must |
| CH-06 | As a user, I can send direct messages to other users | Should |
| CH-07 | As a user, I can see unread indicators | Could |

### 12.2 Chat Architecture

| Feature | Implementation |
|:--|:--|
| Thread model | ChatThread with content, pinned, locked, deleted flags |
| Reply nesting | ChatReply with `depth` field (max 3), `parentReplyId`, `rootReplyId` |
| Reactions | ChatReaction with emoji string, unique per user per content |
| Read status | ChatReadStatus tracking last-read timestamp per thread per user |
| DMs | DirectConversation (2-party) + DirectMessage with read tracking |
| Access control | Publication-level settings: ChatAccessLevel + ChatThreadAccessLevel enums |

---

---

## 13. Module 10: Mentorship Marketplace

### 13.1 User Stories

| ID | Story | Priority |
|:--|:--|:--|
| MT-01 | As a mentor, I can create a mentor profile with expertise and pricing | Must |
| MT-02 | As a mentor, I can set availability and session durations | Must |
| MT-03 | As a mentee, I can discover mentors by expertise and industry | Must |
| MT-04 | As a mentee, I can book paid 1-on-1 sessions | Must |
| MT-05 | As a mentee, I can leave reviews and ratings for sessions | Must |
| MT-06 | As a mentor, I can create group mentorship programs | Should |
| MT-07 | As a mentor, I can create structured mentorship plans | Should |
| MT-08 | As a mentor, I can respond to mentee reviews | Could |
| MT-09 | As a mentee, I can subscribe to mentorship plans | Should |
| MT-10 | As a mentor, I can track my earnings and request payouts | Must |

### 13.2 Mentorship Data Model Summary

```
MentorProfile    → expertise, hourlyRate, sessionDurations, availability, ratings, stats
MenteeProfile    → goals, skillsToLearn, careerStage, budget, preferences
MentorshipSession → scheduling, pricing, meeting details, notes, status pipeline
GroupMentorshipProgram → cohort-based, capacity, curriculum, enrollment
GroupProgramEnrollment → payment, progress tracking
MentorReview     → ratings (overall, knowledge, communication, helpfulness), comments
MentorshipPlan   → structured learning paths with milestones
MentorshipPlanSubscription → progress tracking, milestone completion
```

### 13.3 Session Status Flow

```mermaid
stateDiagram-v2
    [*] --> PENDING: Mentee books
    PENDING --> CONFIRMED: Mentor accepts
    PENDING --> CANCELLED: Either cancels
    CONFIRMED --> RESCHEDULED: Either reschedules
    RESCHEDULED --> CONFIRMED: New time agreed
    CONFIRMED --> IN_PROGRESS: Session starts
    IN_PROGRESS --> COMPLETED: Session ends
    CONFIRMED --> NO_SHOW: Neither joins
    COMPLETED --> [*]
```

### 13.4 Payout System

| Feature | Implementation |
|:--|:--|
| Payout methods | Bank transfer, UPI (India), Stripe Express | 
| Models | PayoutMethod, PayoutTransaction (from schema) |
| Flow | Session paid → Hold period → Creator requests payout → Platform transfers |

---

## 14. Module 11: Challenge Marketplace

### 14.1 User Stories

| ID | Story | Priority |
|:--|:--|:--|
| CL-01 | As a participant, I can create "Challenge Me" requests | Must |
| CL-02 | As a creator, I can create challenges for participants | Must |
| CL-03 | As a creator, I can respond to challenge requests | Must |
| CL-04 | As a participant, I can submit solutions (including as newsletter posts) | Must |
| CL-05 | As a creator, I can review and rate submissions | Must |
| CL-06 | As a creator, I can award winners | Should |

### 14.2 Challenge Flow

```mermaid
sequenceDiagram
    participant Participant
    participant Platform as Letterstack
    participant Creator

    Participant->>Platform: Create "Challenge Me" request
    Creator->>Platform: Browse challenge requests
    Creator->>Platform: Create challenge / respond to request
    Platform->>Participant: Notify of new challenge
    Participant->>Platform: Submit solution (as post or external)
    Creator->>Platform: Review submission
    Creator->>Platform: Rate + Award winner
    Platform->>Participant: Notify of result
```

### 14.3 Challenge Categories

`SOFTWARE_ENGINEERING`, `PRODUCT_MANAGEMENT`, `MARKETING`, `DESIGN`, `DATA_SCIENCE`, `SALES`, `OPERATIONS`, `FINANCE`, `CONTENT`, `OTHER`

### 14.4 Reward Types

`INTERVIEW`, `CASH`, `FREELANCE`, `INTERNSHIP`, `JOB_OFFER`, `CERTIFICATE`, `EXPOSURE`

---

## 15. Module 12: AI Writing Assistant

### 15.1 User Stories

| ID | Story | Priority |
|:--|:--|:--|
| AI-01 | As a creator, I can select text and apply AI writing actions | Must |
| AI-02 | As a creator, I can choose from 8 writing actions | Must |
| AI-03 | As a creator, I can use platform AI keys or bring my own (BYOK) | Must |
| AI-04 | As a creator, I can create style profiles for consistent voice | Should |
| AI-05 | As a creator, I can switch between AI providers (OpenAI, Gemini) | Should |

### 15.2 AI Writing Actions

| # | Action | Prompt Direction |
|:--|:--|:--|
| 1 | **Improve** | Enhance clarity, flow, and engagement |
| 2 | **Fix Grammar** | Correct grammar, punctuation, typos |
| 3 | **Shorten** | Make concise while keeping meaning |
| 4 | **Expand** | Add depth, examples, and detail |
| 5 | **Simplify** | Use simpler vocabulary and shorter sentences |
| 6 | **Rephrase** | Rewrite with different wording, same meaning |
| 7 | **Complete** | Continue writing from current position |
| 8 | **Generate** | Generate new content from a prompt |

### 15.3 BYOK Architecture

```
UserAIProvider (userId, provider, apiKey (encrypted), isActive, isDefault)
StyleProfile   (userId, name, tone, vocabulary, sampleText)
```

- Providers: `OPENAI`, `GEMINI`, `AZURE_OPENAI`
- API keys stored AES-256 encrypted
- Style profiles allow persona-based writing (formal, casual, technical, etc.)

---

## 16. Module 13: Analytics & Stats

### 16.1 User Stories

| ID | Story | Priority |
|:--|:--|:--|
| AN-01 | As a creator, I can see post-level analytics (views, likes, comments) | Must |
| AN-02 | As a creator, I can see subscriber growth over time | Must |
| AN-03 | As a creator, I can see email campaign performance | Must |
| AN-04 | As a creator, I can see revenue metrics | Should |
| AN-05 | As a reader, I can see my reading stats | Could |

### 16.2 Analytics Data Sources

| Metric | Source Model | Aggregation |
|:--|:--|:--|
| Post views | PostView | COUNT + time series |
| Likes | PostLike | COUNT per post |
| Comments | PostComment | COUNT per post |
| Restacks | PostRestack | COUNT per post |
| Subscribers | Subscriber | COUNT by status + growth |
| Email opens | SubscriberEngagement.opened | Rate calculation |
| Email clicks | SubscriberEngagement.clicked | Rate calculation |
| Revenue | Order (status = PAID) | SUM by period |
| Session bookings | MentorshipSession | COUNT + revenue |

---

## 17. MoSCoW Prioritization

### Must Have (P0) — Launch Blockers

| Feature | Module | Rationale |
|:--|:--|:--|
| OAuth + email sign-up | Auth | Core entry |
| Multi-step onboarding | Auth | First impression |
| Rich text editor + publish | Publishing | Core value prop |
| Post reading (detail page) | Reader | Core value prop |
| Subscriber management | Subscribers | Creator essential |
| Email campaign send | Campaigns | Newsletter platform core |
| Basic analytics | Analytics | Creator needs metrics |
| Explore page | Reader | Content discovery |
| Like, comment, report | Engagement | Minimum engagement |
| Profile/publication page | Reader | Creator identity |

### Should Have (P1) — Soon After Launch

| Feature | Module | Rationale |
|:--|:--|:--|
| AI writing assistant | AI | Differentiator |
| Stripe payment integration | Monetization | Revenue enabler |
| Chat threads + replies | Chat | Community building |
| Mentor profiles + booking | Mentorship | Creator monetization |
| Post scheduling | Publishing | Creator workflow |
| Subscriber import (CSV) | Subscribers | Migration support |
| Quick Read (AI summaries) | Reader | Time-saving feature |

### Could Have (P2) — Nice to Have

| Feature | Module | Rationale |
|:--|:--|:--|
| Razorpay integration | Monetization | India optimization |
| Challenge marketplace | Challenges | Unique differentiator |
| Group mentorship programs | Mentorship | Scale mentorship |
| Mentorship plans | Mentorship | Structured learning |
| DMs | Chat | 1-on-1 connection |
| BYOK AI | AI | Power users |
| Style profiles | AI | Consistent voice |
| Social cross-posting | Publishing | Distribution |
| Contextual cards | Reader | Profile widgets |
| Pledge system | Monetization | Creator support |

### Won't Have (P3) — Deferred

| Feature | Rationale |
|:--|:--|
| Mobile apps | Web-first, PWA coverage |
| Video/audio hosting | Complexity, cost |
| White-label | Enterprise premature |
| Ad marketplace | Need scale first |
| Real-time collaboration | Limited demand |

---

## 18. Release Plan & Phasing

### Phase 1: Foundation (Sprints 1-6)

| Sprint | Focus | Key Deliverables |
|:--|:--|:--|
| Sprint 01 | Infra & Core | DB migration, auth hardening, error boundaries |
| Sprint 02 | API Security | Rate limiting, validation, CORS, helmet |
| Sprint 03 | Publishing Polish | Editor UX, image upload, previews, scheduling |
| Sprint 04 | Subscriber & Campaigns | Import, verification, email worker, analytics |
| Sprint 05 | Engagement | Likes, comments, restacks, reports, moderation |
| Sprint 06 | Reader Experience | Home feed, explore, library, SEO, responsive |

### Phase 2: Monetization (Sprints 7-10)

| Sprint | Focus | Key Deliverables |
|:--|:--|:--|
| Sprint 07 | Payments | Stripe Connect, product creation, checkout |
| Sprint 08 | Advanced Payments | Razorpay, orders dashboard, discounts |
| Sprint 09 | Analytics | Dashboard, charts, metrics, export |
| Sprint 10 | Branding | Custom domains, Logo, Colors, Fonts |

### Phase 3: Community (Sprints 11-13)

| Sprint | Focus | Key Deliverables |
|:--|:--|:--|
| Sprint 11 | Chat Space | Threads, replies, reactions, access control |
| Sprint 12 | DMs + Notifications | Direct messages, in-app notifications |
| Sprint 13 | Social Graph | Follow/Block/Mute, connections page |

### Phase 4: Career Growth (Sprints 14-17)

| Sprint | Focus | Key Deliverables |
|:--|:--|:--|
| Sprint 14 | Mentorship Core | Mentor/mentee profiles, session booking |
| Sprint 15 | Mentorship Advanced | Group programs, plans, reviews, payouts |
| Sprint 16 | Challenge Marketplace | Challenges, submissions, requests, reviews |
| Sprint 17 | AI Writing | Inline assistant, multi-provider, actions |

### Phase 5: Intelligence (Sprints 18-21)

| Sprint | Focus | Key Deliverables |
|:--|:--|:--|
| Sprint 18 | Contextual Cards | Profile widgets, CTA cards |
| Sprint 19 | Quick Read | AI summaries, key points, auto-tags |
| Sprint 20 | Content Curator Agent | AI newsletter recommendations |
| Sprint 21 | Social Cross-Posting | LinkedIn, Twitter auto-share |

### Phase 6: Scale (Sprints 22-24)

| Sprint | Focus | Key Deliverables |
|:--|:--|:--|
| Sprint 22 | BYOK + Style Profiles | Custom AI keys, writing personas |
| Sprint 23 | Knowledge Graph | Content relationship mapping |
| Sprint 24 | Production Hardening | Load testing, monitoring, CDN, caching |

---

## 19. Non-Functional Requirements Summary

| Category | Requirement | Target |
|:--|:--|:--|
| **Performance** | Page load time (LCP) | < 2.5s |
| **Performance** | API response time (p95) | < 500ms |
| **Performance** | Time to Interactive (TTI) | < 3.5s |
| **Availability** | Uptime | 99.5% |
| **Scalability** | Concurrent users | 10,000 (initial) |
| **Security** | Auth | OWASP Top 10 compliant |
| **Security** | Data encryption | TLS 1.3 in transit, AES-256 at rest for secrets |
| **Accessibility** | WCAG compliance | Level AA |
| **SEO** | Server-side rendering | Next.js SSR + static generation |
| **Mobile** | Responsive design | Full responsive (no native app) |
| **Email** | Delivery rate | > 95% |
| **AI** | Response time | < 5s per action |

*Detailed NFR targets in [15_NFR_SLA_Targets.md](./15_NFR_SLA_Targets.md)*

---

## 20. User Journey Maps

### 21.1 Creator Journey

```mermaid
journey
    title Creator's First Week
    section Day 1 - Sign Up
      Visit landing page: 5: Creator
      Sign up with Google: 5: Creator
      Complete onboarding: 4: Creator
      Create publication: 5: Creator
    section Day 2 - First Post
      Open editor: 5: Creator
      Write first post: 4: Creator
      Add images: 4: Creator
      Preview + publish: 5: Creator
    section Day 3 - Grow
      Import subscribers (CSV): 3: Creator
      Send first campaign: 4: Creator
      View analytics: 4: Creator
    section Day 5 - Engage
      Read comments: 4: Creator
      Reply to readers: 5: Creator
      Create chat thread: 4: Creator
    section Day 7 - Monetize
      Connect Stripe: 3: Creator
      Create paid product: 4: Creator
      Set up mentorship profile: 3: Creator
```

### 21.2 Reader Journey

```mermaid
journey
    title Reader's First Week
    section Day 1 - Discover
      Visit explore page: 5: Reader
      Browse by topic: 4: Reader
      Read a post: 5: Reader
    section Day 2 - Engage
      Sign up: 5: Reader
      Follow 3 publications: 5: Reader
      Like + comment: 4: Reader
    section Day 3 - Habit
      Check home feed: 5: Reader
      Use Quick Read summaries: 5: Reader
      Save to library: 4: Reader
    section Day 5 - Community
      Join chat thread: 4: Reader
      DM a creator: 3: Reader
    section Day 7 - Career
      Browse challenges: 4: Reader
      Book mentorship session: 3: Reader
```

---

## 21. Cross-References

| Document | Relation |
|:--|:--|
| [01_BRD](./01_BRD_Business_Requirements.md) | Business context, market analysis, revenue model |
| [03_System_Architecture](./03_System_Architecture.md) | Technical implementation of all modules |
| [04_Database_Design](./04_Database_Design.md) | Detailed ER diagrams for all 47 models |
| [05_API_Design](./05_API_Design.md) | API contracts for all 65 routes |
| [06_Frontend_Architecture](./06_Frontend_Architecture.md) | Page structure, component hierarchy |
| [15_NFR_SLA_Targets](./15_NFR_SLA_Targets.md) | Detailed non-functional requirements |
| [19_Interview_Prep_Guide](./19_Interview_Prep_Guide.md) | How to discuss features in interviews |

---

*End of Document 02 — PRD | Next: [03_System_Architecture.md](./03_System_Architecture.md)*
