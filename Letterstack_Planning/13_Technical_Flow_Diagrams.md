# 13 — Technical Flow Diagrams

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: Engineering, Architecture Review, Interviewers  
> **Status**: Complete  
> **Notation**: Mermaid Sequence Diagrams

---

## Table of Contents

1. [Authentication Flows](#1-authentication-flows)
2. [Post Publishing Flow](#2-post-publishing-flow)
3. [Email Campaign Flow](#3-email-campaign-flow)
4. [Payment Flows](#4-payment-flows)
5. [Mentorship Booking Flow](#5-mentorship-booking-flow)
6. [AI Writing Assistant Flow](#6-ai-writing-assistant-flow)
7. [Subscriber Management Flow](#7-subscriber-management-flow)
8. [Challenge / Contest Flow](#8-challenge--contest-flow)
9. [Onboarding Flow](#9-onboarding-flow)
10. [Cross-References](#10-cross-references)

---

## 1. Authentication Flows

### 1.1 OAuth Sign-In (Google / GitHub)

```mermaid
sequenceDiagram
    actor U as User
    participant B as Browser
    participant LS as Letterstack<br/>(NextAuth)
    participant P as OAuth Provider<br/>(Google/GitHub)
    participant DB as PostgreSQL

    U->>B: Click "Sign in with Google"
    B->>LS: GET /api/auth/signin/google
    LS->>P: Redirect to authorization URL
    P->>U: Display consent screen
    U->>P: Grant permission
    P->>LS: Callback with auth code
    LS->>P: POST /token (exchange code)
    P-->>LS: Access token + ID token
    LS->>DB: Upsert User + Account
    DB-->>LS: User record
    LS->>LS: Generate JWT session
    LS->>B: Set session cookie + redirect
    
    alt New User
        B->>LS: GET /onboarding
        LS->>U: Show onboarding wizard
    else Existing User
        B->>LS: GET /dashboard
        LS->>U: Show dashboard
    end
```

### 1.2 Credentials Sign-In

```mermaid
sequenceDiagram
    actor U as User
    participant B as Browser
    participant LS as Letterstack
    participant DB as PostgreSQL

    U->>B: Enter email + password
    B->>LS: POST /api/auth/callback/credentials
    LS->>DB: SELECT user WHERE email = ?
    DB-->>LS: User record (with hashed password)
    LS->>LS: bcrypt.compare(input, hash)
    
    alt Password matches
        LS->>LS: Generate JWT session
        LS->>B: Set cookie + redirect /dashboard
    else Password fails
        LS->>B: 401 Invalid credentials
    end
```

### 1.3 Email Verification

```mermaid
sequenceDiagram
    actor U as User
    participant LS as Letterstack
    participant DB as PostgreSQL
    participant RE as Resend

    U->>LS: POST /api/auth/register
    LS->>DB: Create User (emailVerified: null)
    LS->>LS: Generate verification token
    LS->>DB: Store VerificationToken
    LS->>RE: Send verification email
    RE-->>U: Email with verification link
    
    U->>LS: GET /verify-email?token=xxx
    LS->>DB: Lookup VerificationToken
    
    alt Token valid
        LS->>DB: UPDATE User SET emailVerified = NOW()
        LS->>DB: DELETE VerificationToken
        LS->>U: Redirect to /dashboard (verified)
    else Token expired/invalid
        LS->>U: Show error, offer resend
    end
```

---

## 2. Post Publishing Flow

### 2.1 Create → Edit → Publish

```mermaid
sequenceDiagram
    actor A as Author
    participant E as Tiptap Editor
    participant API as Next.js API
    participant DB as PostgreSQL
    participant SP as Supabase

    A->>E: Click "New Post"
    E->>API: POST /api/posts { title, publicationId }
    API->>DB: INSERT Post (status: DRAFT)
    DB-->>API: Post with ID
    API-->>E: { post: { id, title } }
    
    loop Autosave every 30s
        A->>E: Type content
        E->>API: PATCH /api/posts/[id] { content }
        API->>DB: UPDATE Post SET content = ?
    end
    
    opt Upload Image
        A->>E: Insert image
        E->>API: POST /api/upload (multipart)
        API->>SP: Upload to post-images bucket
        SP-->>API: Public URL
        API-->>E: { url: "https://..." }
        E->>E: Insert <img src="url" />
    end
    
    A->>E: Click "Publish"
    E->>API: POST /api/posts/[id]/publish
    API->>DB: UPDATE Post SET status='PUBLISHED', publishedAt=NOW()
    API->>DB: Generate unique slug
    DB-->>API: Updated post
    API-->>A: "Post published!" + public URL
```

### 2.2 Post Status State Machine

```mermaid
stateDiagram-v2
    [*] --> DRAFT: Create post
    DRAFT --> DRAFT: Auto-save
    DRAFT --> SCHEDULED: Schedule publish
    DRAFT --> PUBLISHED: Publish now
    SCHEDULED --> PUBLISHED: Scheduled time reached
    SCHEDULED --> DRAFT: Cancel schedule
    PUBLISHED --> DRAFT: Unpublish
    PUBLISHED --> ARCHIVED: Archive
    ARCHIVED --> DRAFT: Restore
```

---

## 3. Email Campaign Flow

### 3.1 Campaign Send

```mermaid
sequenceDiagram
    actor C as Creator
    participant API as Next.js API
    participant DB as PostgreSQL
    participant Q as BullMQ Queue
    participant RD as Redis
    participant W as Worker
    participant RE as Resend

    C->>API: POST /api/campaigns { postId, audienceFilter }
    API->>DB: Create Campaign (status: DRAFT)
    API-->>C: Campaign created
    
    C->>API: POST /api/campaigns/[id]/send
    API->>DB: UPDATE Campaign SET status='SENDING'
    API->>DB: SELECT subscribers matching filter
    DB-->>API: Subscriber list (N records)
    API->>Q: Add job { campaignId, subscribers[] }
    Q->>RD: Store job data
    API-->>C: "Campaign sending..."
    
    W->>RD: Poll for jobs
    RD-->>W: Campaign job
    
    loop Process in batches of 50
        W->>RE: POST /emails/batch (50 emails)
        RE-->>W: Accepted
        W->>RD: Update progress (X%)
    end
    
    W->>DB: UPDATE Campaign SET status='SENT', sentAt=NOW()
    
    Note over RE: Later — delivery events
    RE->>API: POST /api/webhooks/resend
    API->>DB: Update EmailEvent (delivered/bounced/opened)
```

### 3.2 Campaign State Machine

```mermaid
stateDiagram-v2
    [*] --> DRAFT: Create campaign
    DRAFT --> SENDING: Send now
    DRAFT --> SCHEDULED: Schedule
    SCHEDULED --> SENDING: Scheduled time
    SCHEDULED --> DRAFT: Cancel
    SENDING --> SENT: All batches complete
    SENDING --> FAILED: Critical error
    FAILED --> DRAFT: Retry
```

---

## 4. Payment Flows

### 4.1 Stripe Checkout (Subscription)

```mermaid
sequenceDiagram
    actor U as User
    participant LS as Letterstack
    participant DB as PostgreSQL
    participant ST as Stripe

    U->>LS: Click "Upgrade to Starter"
    LS->>ST: POST /checkout/sessions
    ST-->>LS: { url: "https://checkout.stripe.com/..." }
    LS-->>U: Redirect to Stripe Checkout
    
    U->>ST: Enter card details + Pay
    ST->>ST: Process payment
    
    alt Payment succeeds
        ST->>LS: POST /api/webhooks/stripe<br/>event: checkout.session.completed
        LS->>LS: Verify signature
        LS->>DB: UPDATE User SET subscriptionTier='STARTER'
        LS->>DB: CREATE Order (status: COMPLETED)
        ST-->>U: Redirect to /dashboard?success=true
    else Payment fails
        ST-->>U: Show error on checkout page
    end
```

### 4.2 Razorpay Checkout (India)

```mermaid
sequenceDiagram
    actor U as User
    participant LS as Letterstack
    participant DB as PostgreSQL
    participant RZ as Razorpay

    U->>LS: Click "Upgrade to Starter"
    LS->>RZ: POST /orders { amount, currency: INR }
    RZ-->>LS: { order_id: "order_xxx" }
    LS-->>U: Open Razorpay checkout modal
    
    U->>RZ: Enter UPI / card / net banking
    RZ->>RZ: Process payment
    
    RZ-->>U: Payment success callback
    U->>LS: POST /api/payments/razorpay/verify
    LS->>LS: Verify HMAC signature
    
    alt Signature valid
        LS->>DB: UPDATE User SET subscriptionTier='STARTER'
        LS->>DB: CREATE Order (status: COMPLETED)
        LS-->>U: Redirect to /dashboard?success=true
    else Signature invalid
        LS-->>U: 400 Payment verification failed
    end
    
    Note over RZ,LS: Async webhook confirmation
    RZ->>LS: POST /api/webhooks/razorpay<br/>event: payment.captured
    LS->>DB: Confirm order status
```

### 4.3 Creator Paid Newsletter Subscription

```mermaid
sequenceDiagram
    actor R as Reader
    participant LS as Letterstack
    participant ST as Stripe
    participant DB as PostgreSQL

    R->>LS: Visit publication page
    LS-->>R: Show free + paid tiers
    R->>LS: Click "Subscribe (₹499/mo)"
    LS->>ST: Create Checkout Session (recurring)
    ST-->>R: Stripe Checkout page
    R->>ST: Pay
    
    ST->>LS: Webhook: checkout.session.completed
    LS->>DB: CREATE Subscription (publicationId, userId, tier: PAID)
    LS->>DB: UPDATE subscriber count
    LS-->>R: "You're subscribed!"
    
    Note over ST,LS: Monthly recurring
    ST->>LS: Webhook: invoice.paid
    LS->>DB: Extend subscription period
```

---

## 5. Mentorship Booking Flow

```mermaid
sequenceDiagram
    actor M as Mentee
    participant LS as Letterstack
    participant DB as PostgreSQL
    participant ST as Stripe/Razorpay

    M->>LS: Browse /mentorship
    LS->>DB: SELECT mentors with availability
    DB-->>LS: Mentor list
    LS-->>M: Show available mentors
    
    M->>LS: Click mentor → View profile
    LS->>DB: SELECT mentor details + slots
    LS-->>M: Mentor profile + available times
    
    M->>LS: Select slot + format (1:1 / group)
    LS->>DB: Check slot availability
    LS->>ST: Create checkout session
    ST-->>M: Payment page
    M->>ST: Pay
    
    ST->>LS: Webhook: payment succeeded
    LS->>DB: CREATE MentorshipBooking (status: CONFIRMED)
    LS->>DB: UPDATE slot (booked: true)
    LS->>LS: Send confirmation emails (both parties)
    
    Note over M,LS: After session
    M->>LS: POST /api/mentorship/[id]/review
    LS->>DB: CREATE MentorReview (rating, comment)
```

---

## 6. AI Writing Assistant Flow

```mermaid
sequenceDiagram
    actor A as Author
    participant E as Tiptap Editor
    participant API as Next.js API
    participant DB as PostgreSQL
    participant AI as OpenAI / Gemini

    A->>E: Select text → Click "AI Expand"
    E->>API: POST /api/ai/generate
    Note right of E: { action: "expand", text: "...",<br/>styleProfileId: "..." }
    
    API->>DB: Check user AI credit budget
    
    alt Credits available
        API->>DB: SELECT StyleProfile for user
        DB-->>API: Style profile (tone, vocabulary, etc.)
        API->>API: Build prompt with style context
        
        alt User has BYOK
            API->>DB: SELECT UserAIProvider
            API->>API: Decrypt API key (AES-256)
            API->>AI: POST /chat/completions (user's key)
        else Platform key
            API->>AI: POST /chat/completions (platform key)
        end
        
        AI-->>API: Generated text
        API->>DB: Log AIWritingAction (tokens used)
        API->>DB: Decrement credit budget
        API-->>E: { result: "expanded text..." }
        E->>E: Insert at cursor position
    else No credits
        API-->>E: 403 "AI credits exhausted"
        E-->>A: "Upgrade plan for more AI credits"
    end
```

---

## 7. Subscriber Management Flow

### 7.1 Public Subscribe

```mermaid
sequenceDiagram
    actor R as Reader
    participant PG as Public Page
    participant API as Next.js API
    participant DB as PostgreSQL
    participant RE as Resend

    R->>PG: Visit /u/[username]/[publication]
    PG->>API: GET /api/public/publications/[slug]
    API->>DB: SELECT Publication + public posts
    DB-->>API: Publication data
    API-->>PG: Render public page
    
    R->>PG: Enter email → Click "Subscribe"
    PG->>API: POST /api/subscribers/subscribe
    API->>DB: Check if already subscribed
    
    alt New subscriber
        API->>DB: CREATE Subscriber (status: ACTIVE)
        API->>DB: INCREMENT Publication.subscriberCount
        API->>RE: Send welcome email
        API-->>PG: "Subscribed successfully!"
    else Already subscribed
        API-->>PG: "You're already subscribed"
    end
```

### 7.2 Unsubscribe (One-Click)

```mermaid
sequenceDiagram
    actor R as Reader
    participant E as Email Client
    participant API as Next.js API
    participant DB as PostgreSQL

    R->>E: Open newsletter email
    R->>E: Click "Unsubscribe" link
    E->>API: GET /api/subscribers/unsubscribe?token=xxx
    API->>API: Verify unsubscribe token
    API->>DB: UPDATE Subscriber SET status='UNSUBSCRIBED'
    API->>DB: DECREMENT Publication.subscriberCount
    API-->>R: "You've been unsubscribed"
```

---

## 8. Challenge / Contest Flow

```mermaid
sequenceDiagram
    actor CR as Creator
    actor P as Participant
    participant API as Next.js API
    participant DB as PostgreSQL

    CR->>API: POST /api/challenges
    Note right of CR: { title, description, rules,<br/>startDate, endDate, rewards }
    API->>DB: CREATE Challenge (status: UPCOMING)
    API-->>CR: Challenge created

    Note over CR,P: Challenge opens
    
    P->>API: GET /api/challenges/[id]
    API-->>P: Challenge details
    P->>API: POST /api/challenges/[id]/participate
    API->>DB: CREATE ChallengeParticipation
    
    P->>API: POST /api/challenges/[id]/submit
    Note right of P: { submissionUrl, description }
    API->>DB: CREATE ChallengeSubmission
    
    Note over CR,P: Challenge ends
    
    CR->>API: POST /api/challenges/[id]/judge
    Note right of CR: { submissions: [{ id, score, rank }] }
    API->>DB: UPDATE ChallengeSubmissions (scores)
    API->>DB: UPDATE Challenge SET status='COMPLETED'
    API->>DB: CREATE ChallengeRewards for winners
    API-->>CR: Results published
```

---

## 9. Onboarding Flow

```mermaid
sequenceDiagram
    actor U as New User
    participant OB as Onboarding Page
    participant API as Next.js API
    participant DB as PostgreSQL

    U->>OB: Lands on /onboarding (after first sign-in)
    
    rect rgb(240, 240, 255)
        Note over U,OB: Step 1: Profile Setup
        OB-->>U: Show profile form
        U->>OB: Enter name, bio, avatar
        OB->>API: PATCH /api/users/profile
        API->>DB: UPDATE User (name, bio, image)
    end
    
    rect rgb(240, 255, 240)
        Note over U,OB: Step 2: Create Publication
        OB-->>U: Show publication form
        U->>OB: Enter publication name, description
        OB->>API: POST /api/publications
        API->>DB: CREATE Publication
    end
    
    rect rgb(255, 240, 240)
        Note over U,OB: Step 3: Interests & Preferences
        OB-->>U: Show category/topic selector
        U->>OB: Select interests
        OB->>API: POST /api/users/interests
        API->>DB: UPDATE UserPreferences
    end
    
    OB->>API: PATCH /api/users/profile { onboardingComplete: true }
    API->>DB: UPDATE User SET onboardingComplete = true
    OB-->>U: Redirect to /dashboard
```

---

## 10. Cross-References

| Document | Relevance |
|:--|:--|
| **05 API Design** | All API endpoints referenced in flows |
| **04 Database Design** | Models and state machines for flows |
| **08 Security Architecture** | Auth flow security, webhook verification |
| **09 Integration Architecture** | External service integration details |
| **14 Data Flow Diagrams** | Complementary DFD perspective |

---

*Generated: 2026-02-24 | Letterstack v0.1.0 | 14 Mermaid Sequence Diagrams*
