# 13 — Technical Flow Diagrams

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Diagram Tool**: Mermaid (renders in GitHub, VS Code, docs)  
> **Status**: Draft  
> **Prerequisite**: All architecture documents (03-09)

---

## Table of Contents

1. [Authentication Flows](#1-authentication-flows)
2. [CRM Flows](#2-crm-flows)
3. [WhatsApp Communication Flows](#3-whatsapp-communication-flows)
4. [Campaign Execution Flows](#4-campaign-execution-flows)
5. [Workflow Automation Flows](#5-workflow-automation-flows)
6. [AI/Intelligence Flows](#6-aiintelligence-flows)
7. [Platform Administration Flows](#7-platform-administration-flows)
8. [Real-Time Event Flows](#8-real-time-event-flows)

---

## 1. Authentication Flows

### 1.1 User Registration (Email + Password)

```mermaid
sequenceDiagram
    participant Browser
    participant Next as React SPA
    participant API as NestJS API
    participant PG as PostgreSQL
    participant Redis
    participant Email as Resend
    
    Browser->>Next: Fill registration form
    Next->>API: POST /auth/register<br/>{ email, password, orgName, firstName }
    
    API->>API: Validate (Zod schema)
    API->>PG: Check email uniqueness
    alt Email exists
        API-->>Browser: 409 "Email already registered"
    end
    
    API->>API: bcrypt.hash(password, 12)
    
    API->>PG: BEGIN TRANSACTION
    API->>PG: INSERT Organization { name, plan: FREE }
    API->>PG: INSERT Member { email, passwordHash, role: ADMIN, orgId }
    API->>PG: INSERT Pipeline (default 5-stage)
    API->>PG: COMMIT
    
    API->>API: Sign JWT (access 1h, refresh 7d)
    API->>Redis: Store refresh token hash (TTL: 7d)
    
    API->>Email: Send welcome email (async, queued)
    
    API-->>Browser: 201 { accessToken, user, org }
    Browser->>Browser: Store access token (memory)<br/>Store refresh token (httpOnly cookie)
    Browser->>Next: Redirect to /setup (onboarding)
```

### 1.2 Login + Token Refresh

```mermaid
sequenceDiagram
    participant Browser
    participant API as NestJS API
    participant PG as PostgreSQL
    participant Redis
    
    Note over Browser,Redis: Login Flow
    Browser->>API: POST /auth/login { email, password }
    API->>PG: Find member by email_hash
    
    alt Member not found
        API-->>Browser: 401 "Invalid email or password"
        Note over API: Same message for both cases<br/>(prevents user enumeration)
    end
    
    API->>API: bcrypt.compare(password, stored hash)
    alt Password mismatch
        API->>Redis: INCR login_attempts:{ip} (TTL: 60s)
        API-->>Browser: 401 "Invalid email or password"
    end
    
    API->>API: Generate JWT pair
    API->>Redis: Store refresh_token:hash (7d)
    API->>PG: Update lastLoginAt
    API-->>Browser: 200 { accessToken, user }
    
    Note over Browser,Redis: Silent Token Refresh (1 hour later)
    Browser->>API: POST /auth/refresh (httpOnly cookie)
    API->>Redis: Validate refresh token hash
    
    alt Token reused (already rotated)
        API->>Redis: DELETE all tokens in family
        API-->>Browser: 401 "Session compromised, re-login"
    end
    
    API->>API: Generate new JWT pair
    API->>Redis: Store new refresh, invalidate old
    API-->>Browser: 200 { new accessToken }
```

### 1.3 Google OAuth Login

```mermaid
sequenceDiagram
    participant Browser
    participant Next as React SPA
    participant API as NestJS API
    participant Google
    participant PG as PostgreSQL
    
    Browser->>Next: Click "Sign in with Google"
    Next->>Google: Redirect: /o/oauth2/auth?scope=email,profile
    Google->>Browser: Show consent screen
    Browser->>Google: Approve
    Google->>Next: Redirect with ?code=abc123
    Next->>API: POST /auth/google { code }
    API->>Google: Exchange code → tokens
    Google-->>API: { id_token, access_token }
    API->>API: Decode id_token → { email, name, picture }
    
    API->>PG: Find member by email
    alt New user
        API->>PG: Create Org + Member (password: null)
        API-->>Browser: 201 + redirect to /setup
    else Existing user
        API->>API: Generate JWT tokens
        API-->>Browser: 200 + redirect to /dashboard
    end
```

---

## 2. CRM Flows

### 2.1 Create Contact (with Duplicate Detection)

```mermaid
sequenceDiagram
    participant Agent as Agent Browser
    participant API as NestJS API
    participant PG as PostgreSQL
    participant Cache as Redis Cache
    participant WS as WebSocket
    
    Agent->>API: POST /contacts<br/>{ firstName, phone, email, tags[] }
    
    API->>API: Validate (Zod contactSchema)
    API->>API: Encrypt PII (email → AES-256-GCM)
    API->>API: Hash for lookup (phone → SHA-256)
    
    API->>PG: Check duplicate by phone_hash + org_id
    alt Duplicate found
        API-->>Agent: 409 { existingContact, suggestion: "Merge?" }
    end
    
    API->>PG: INSERT contact (RLS: org_id auto-set)
    API->>PG: INSERT tags association (many-to-many)
    
    API->>Cache: Invalidate contacts:list:{orgId}
    API->>WS: Emit contact:created { contact }
    
    API->>PG: INSERT audit_log { action: CREATE, entity: CONTACT }
    
    API-->>Agent: 201 { data: contact }
```

### 2.2 Deal Pipeline — Move Stage (Kanban Drag)

```mermaid
sequenceDiagram
    participant Agent as Agent Browser
    participant TQ as TanStack Query
    participant API as NestJS API
    participant PG as PostgreSQL
    participant Queue as BullMQ
    participant WS as WebSocket
    
    Note over Agent,WS: Optimistic UI Update
    Agent->>Agent: Drag deal card from "Qualified" to "Proposal"
    Agent->>TQ: Optimistic update (move in local cache)
    Note over Agent: UI shows deal in "Proposal" immediately
    
    TQ->>API: PUT /deals/{id}/stage<br/>{ stageId: "proposal", position: 2 }
    
    API->>PG: BEGIN TRANSACTION
    API->>PG: SELECT deal WHERE id AND org_id (RLS)
    API->>PG: Validate stage transition rules
    API->>PG: UPDATE deal SET stageId, position, updatedAt
    API->>PG: INSERT activity { type: STAGE_CHANGED, from, to }
    API->>PG: COMMIT
    
    API->>WS: Emit deal:moved { dealId, oldStage, newStage }
    Note over WS: Other agents see real-time update
    
    API->>Queue: Enqueue automation.trigger-check<br/>{ event: DEAL_STAGE_CHANGED, dealId }
    
    API-->>TQ: 200 { data: updatedDeal }
    
    alt API Error
        TQ->>Agent: Rollback optimistic update
        Agent->>Agent: Show toast "Failed to move deal"
    end
```

### 2.3 Contact Import (CSV)

```mermaid
sequenceDiagram
    participant Agent as Agent Browser
    participant API as NestJS API
    participant Queue as BullMQ
    participant Worker as Worker Process
    participant PG as PostgreSQL
    participant WS as WebSocket
    
    Agent->>API: POST /contacts/import (multipart/form-data)<br/>file: contacts.csv, mapping: { col1: firstName, col2: phone }
    
    API->>API: Parse CSV headers, validate mapping
    API->>API: Quick validation (first 10 rows)
    API->>PG: INSERT import_job { status: PENDING, totalRows }
    API->>Queue: Enqueue contacts.import { jobId, file, mapping }
    API-->>Agent: 202 { jobId, status: PROCESSING }
    
    Worker->>Worker: Parse full CSV
    loop For each batch of 100 rows
        Worker->>Worker: Validate each row (Zod)
        Worker->>Worker: Encrypt PII, hash for dedup
        Worker->>PG: Check duplicates (batch phone_hash lookup)
        Worker->>PG: Bulk INSERT (skip duplicates)
        Worker->>PG: UPDATE import_job { processedRows }
        Worker->>WS: Emit import:progress { jobId, processed, total }
    end
    
    Worker->>PG: UPDATE import_job { status: COMPLETED, stats }
    Worker->>WS: Emit import:completed { jobId, created, skipped, errors }
    Agent->>Agent: Show import results summary
```

### 2.4 Contact Search (⌘K Global Search)

```mermaid
sequenceDiagram
    participant Agent as Agent Browser
    participant API as NestJS API
    participant PG as PostgreSQL
    participant Cache as Redis
    
    Agent->>Agent: Press ⌘K, type "ami"
    Agent->>Agent: Debounce 300ms
    Agent->>API: GET /search?q=ami&types=contacts,deals,companies&limit=5
    
    API->>Cache: Check search:{orgId}:ami
    alt Cache hit
        Cache-->>API: Cached results
        API-->>Agent: 200 { results }
    end
    
    API->>PG: SELECT contacts WHERE<br/>org_id = ? AND (firstName ILIKE '%ami%'<br/>OR lastName ILIKE '%ami%'<br/>OR phone_hash = hash('ami'))
    Note over PG: Uses GIN trigram index (pg_trgm)
    
    API->>PG: SELECT deals WHERE title ILIKE '%ami%'
    API->>PG: SELECT companies WHERE name ILIKE '%ami%'
    
    API->>API: Merge, rank by relevance
    API->>Cache: SET search:{orgId}:ami TTL:60s
    
    API-->>Agent: 200 { contacts: [...], deals: [...], companies: [...] }
    Agent->>Agent: Show results in command palette
```

---

## 3. WhatsApp Communication Flows

### 3.1 Full Conversation Lifecycle

```mermaid
sequenceDiagram
    participant Customer as WhatsApp Customer
    participant Meta as Meta Cloud API
    participant Hook as Webhook Controller
    participant Queue as BullMQ
    participant Worker as Worker
    participant PG as PostgreSQL
    participant WS as WebSocket
    participant Agent as Agent Browser
    
    Note over Customer,Agent: Customer Initiates (24h window opens)
    Customer->>Meta: "Hi, I want to know about your packages"
    Meta->>Hook: POST /webhooks/whatsapp
    Hook->>Hook: Verify HMAC ✅
    Hook-->>Meta: 200 OK (< 5s)
    Hook->>Queue: Enqueue whatsapp.inbound
    
    Worker->>PG: Upsert Contact (by phone)
    Worker->>PG: Upsert Conversation (status: OPEN)
    Worker->>PG: Store Message (direction: INBOUND)
    Worker->>WS: Emit message:new
    
    WS-->>Agent: 🔔 New message notification
    Agent->>Agent: Open conversation in inbox
    
    Note over Customer,Agent: Agent Replies (within 24h window)
    Agent->>API: POST /conversations/:id/messages<br/>{ content: "Here are our packages..." }
    API->>PG: Store Message (status: QUEUED)
    API->>Queue: Enqueue whatsapp.outbound
    API-->>Agent: 201 (message shown in chat immediately)
    
    Worker->>Meta: POST /messages { type: text, to: ... }
    Meta-->>Worker: { messages: [{ id: "wamid.xyz" }] }
    Worker->>PG: Update message (status: SENT)
    Worker->>WS: Emit message:status { SENT }
    
    Note over Meta,Agent: Delivery + Read Receipts
    Meta->>Hook: Status webhook: delivered
    Hook->>PG: Update message status: DELIVERED ✓✓
    Hook->>WS: Emit message:status { DELIVERED }
    
    Meta->>Hook: Status webhook: read
    Hook->>PG: Update message status: READ (blue ✓✓)
    Hook->>WS: Emit message:status { READ }
    
    Note over Customer,Agent: 24h Window Expires → Template Required
    Agent->>API: POST /conversations/:id/messages<br/>{ type: TEMPLATE, templateName: "follow_up" }
    API->>Queue: Enqueue whatsapp.outbound
    Worker->>Meta: POST /messages { type: template, template: ... }
```

### 3.2 Media Message Handling

```mermaid
sequenceDiagram
    participant Customer as WhatsApp Customer
    participant Meta as Meta API
    participant Hook as Webhook
    participant Worker as Worker
    participant MinIO as MinIO (S3)
    participant PG as PostgreSQL
    
    Customer->>Meta: Sends image/document
    Meta->>Hook: Webhook { type: image, image: { id: "media_123" } }
    Hook->>Worker: Enqueue
    
    Note over Worker: Download media from Meta (temporary URL)
    Worker->>Meta: GET /media/media_123
    Meta-->>Worker: { url: "https://..." }
    Worker->>Meta: GET https://... (download binary)
    Meta-->>Worker: Binary file data
    
    Note over Worker: Upload to our storage
    Worker->>Worker: Validate (type, size < 10MB)
    Worker->>Worker: Generate thumbnail (if image)
    Worker->>MinIO: PUT /org_{id}/media/{uuid}.jpg
    Worker->>MinIO: PUT /org_{id}/media/{uuid}_thumb.jpg
    
    Worker->>PG: Store message with attachments
    Note over PG: { type: IMAGE, attachments: [{ url, thumbnail, mimeType, size }] }
```

### 3.3 Conversation Assignment

```mermaid
sequenceDiagram
    participant System
    participant PG as PostgreSQL
    participant WS as WebSocket
    participant Manager as Manager
    participant Agent as Assigned Agent
    
    Note over System: Auto-assignment (round-robin)
    System->>PG: Get available agents (status: ONLINE)
    System->>PG: Get last-assigned agent
    System->>PG: Pick next agent (round-robin)
    System->>PG: UPDATE conversation SET assignedTo = agent_id
    System->>WS: Emit conversation:assigned { agentId }
    
    WS-->>Agent: 🔔 "New conversation assigned to you"
    WS-->>Manager: Update assignment dashboard
    
    Note over System: Manual re-assignment
    Manager->>API: PUT /conversations/:id/assign<br/>{ assignedTo: other_agent_id }
    API->>PG: UPDATE conversation
    API->>PG: INSERT activity { type: REASSIGNED }
    API->>WS: Emit conversation:reassigned
    WS-->>Agent: "Conversation transferred"
```

---

## 4. Campaign Execution Flows

### 4.1 Campaign Creation & Send

```mermaid
sequenceDiagram
    participant Marketer as Marketer Browser
    participant API as NestJS API
    participant PG as PostgreSQL
    participant Queue as BullMQ
    participant Worker as Worker
    participant Meta as WhatsApp API
    participant WS as WebSocket
    
    Note over Marketer: Step 1/4: Create Campaign
    Marketer->>API: POST /campaigns<br/>{ name, type: WHATSAPP, segmentId, templateId }
    API->>PG: INSERT campaign (status: DRAFT)
    API-->>Marketer: 201 { campaign }
    
    Note over Marketer: Step 2/4: Preview & Estimate
    Marketer->>API: GET /campaigns/:id/preview
    API->>PG: Count contacts in segment
    API-->>Marketer: { audienceSize: 2500, estimatedCost: "₹3,750" }
    
    Note over Marketer: Step 3/4: Schedule or Send Now
    Marketer->>API: POST /campaigns/:id/send
    API->>PG: UPDATE campaign status: SCHEDULED
    API->>Queue: Enqueue campaigns.execute { campaignId }
    API-->>Marketer: 202 { status: SCHEDULED }
    
    Note over Worker: Step 4/4: Execute
    Worker->>PG: Load campaign + segment + template
    Worker->>PG: Get contacts in segment (cursor pagination)
    
    loop For each batch of 50 contacts
        Worker->>Worker: Personalize template per contact
        Worker->>Meta: POST /messages (batch)
        Meta-->>Worker: { messages: [{ id: "wamid.1" }, ...] }
        Worker->>PG: INSERT send_logs (status: SENT)
        Worker->>PG: UPDATE campaign stats (sent += 50)
        Worker->>WS: Emit campaign:progress { sent, total }
    end
    
    Worker->>PG: UPDATE campaign status: COMPLETED
    Worker->>WS: Emit campaign:completed { stats }
    WS-->>Marketer: 🎉 Campaign complete: 2,480 sent, 20 failed
```

### 4.2 Campaign Analytics (Real-Time)

```mermaid
sequenceDiagram
    participant Meta as WhatsApp API
    participant Hook as Webhook
    participant PG as PostgreSQL
    participant Cache as Redis
    participant API as NestJS API
    participant Browser as Browser
    
    Note over Meta,Browser: Delivery receipt stream
    Meta->>Hook: Status: delivered (wamid.1)
    Hook->>PG: UPDATE send_log SET status: DELIVERED
    Hook->>Cache: HINCRBY campaign:{id}:stats delivered 1
    
    Meta->>Hook: Status: read (wamid.1)
    Hook->>PG: UPDATE send_log SET status: READ
    Hook->>Cache: HINCRBY campaign:{id}:stats read 1
    
    Note over Browser: Agent views analytics
    Browser->>API: GET /campaigns/:id/analytics
    API->>Cache: GET campaign:{id}:stats
    Cache-->>API: { sent: 2480, delivered: 2350, read: 1800, replied: 420 }
    API->>API: Calculate rates (delivery 94.8%, read 72.6%, reply 16.9%)
    API-->>Browser: { funnel data + rates }
```

---

## 5. Workflow Automation Flows

### 5.1 Trigger → Action Execution

```mermaid
sequenceDiagram
    participant Event as Domain Event
    participant Engine as Workflow Engine
    participant PG as PostgreSQL
    participant Queue as BullMQ
    participant Worker as Worker
    participant WA as WhatsApp API
    participant AI as OpenAI
    
    Event->>Engine: deal.stage_changed { dealId, from: "new", to: "qualified" }
    
    Engine->>PG: Find active workflows matching trigger:<br/>type: DEAL_STAGE_CHANGED, condition: to = "qualified"
    PG-->>Engine: [workflow_1, workflow_2]
    
    loop For each matching workflow
        Engine->>PG: INSERT workflow_execution { status: RUNNING }
        Engine->>Queue: Enqueue workflow.execute { workflowId, executionId, context }
    end
    
    Worker->>PG: Load workflow steps []
    
    Note over Worker: Step 1: Delay 5 minutes
    Worker->>Worker: Schedule delayed job (5 min)
    
    Note over Worker: Step 2 (after delay): Send WhatsApp
    Worker->>PG: Load contact from deal
    Worker->>WA: POST /messages { template: "deal_qualified_followup" }
    Worker->>PG: Log step execution { status: SUCCESS }
    
    Note over Worker: Step 3: Condition check
    Worker->>PG: Check deal.value > 50000
    alt Value > 50K
        Note over Worker: Step 4a: AI Enrichment
        Worker->>AI: Generate personalized pitch
        Worker->>PG: Update deal notes
    else Value <= 50K
        Note over Worker: Step 4b: Assign to junior agent
        Worker->>PG: Update deal.assignedTo
    end
    
    Worker->>PG: UPDATE workflow_execution { status: COMPLETED }
```

### 5.2 Visual Workflow Builder (Frontend)

```mermaid
graph TD
    subgraph Canvas["Workflow Builder Canvas"]
        Trigger["🔔 Trigger<br/>Deal Stage Changed<br/><em>to: Qualified</em>"]
        Delay["⏰ Delay<br/>Wait 5 minutes"]
        SendWA["📱 Send WhatsApp<br/>Template: deal_followup"]
        Condition{"💎 Condition<br/>Deal value > ₹50K?"}
        AIEnrich["🤖 AI Action<br/>Generate pitch"]
        Assign["👤 Assign<br/>Junior agent"]
        End1["✅ End"]
        End2["✅ End"]
    end
    
    Trigger --> Delay --> SendWA --> Condition
    Condition -->|"Yes"| AIEnrich --> End1
    Condition -->|"No"| Assign --> End2
    
    style Trigger fill:#6366f1,color:#fff
    style Delay fill:#f59e0b,color:#fff
    style SendWA fill:#22c55e,color:#fff
    style Condition fill:#3b82f6,color:#fff
    style AIEnrich fill:#8b5cf6,color:#fff
    style Assign fill:#ef4444,color:#fff
```

---

## 6. AI/Intelligence Flows

### 6.1 Smart Reply Generation

```mermaid
sequenceDiagram
    participant Agent as Agent Browser
    participant API as NestJS API
    participant PG as PostgreSQL
    participant Cache as Redis
    participant AI as OpenAI (GPT-4o-mini)
    
    Agent->>Agent: Opens conversation in inbox
    Agent->>API: GET /conversations/:id/smart-replies
    
    API->>Cache: Check smart-reply:{conversationId}:{lastMsgId}
    alt Cache hit (TTL: 2 min)
        Cache-->>API: Cached suggestions
        API-->>Agent: 200 { replies: [...] }
    end
    
    API->>PG: Load last 10 messages
    API->>PG: Load contact details (name, status, tags)
    API->>PG: Load org settings (industry, tone)
    
    API->>AI: POST /chat/completions<br/>model: gpt-4o-mini<br/>temperature: 0.7<br/>max_tokens: 300
    Note over AI: System: "You are an assistant for {bizName}..."<br/>User: Last 10 messages + context<br/>Format: JSON { replies: [3 suggestions] }
    
    AI-->>API: { replies: ["Sure! Let me...", "Thanks for...", "Would you like..."] }
    
    API->>Cache: SET smart-reply:{convId}:{msgId} TTL:120s
    API->>PG: Track AI usage (org budget)
    
    API-->>Agent: 200 { replies: [...] }
    Agent->>Agent: Show 3 clickable reply chips
    
    Note over Agent: Agent clicks a suggestion
    Agent->>API: POST /conversations/:id/messages<br/>{ content: "Sure! Let me..." }
```

### 6.2 Lead Scoring

```mermaid
sequenceDiagram
    participant Event as Domain Event
    participant Queue as BullMQ
    participant Worker as Worker
    participant PG as PostgreSQL
    participant AI as OpenAI
    
    Event->>Queue: Enqueue ai.lead-score<br/>Triggers: new contact, message received,<br/>deal created, activity logged
    
    Worker->>PG: Load contact with relations:<br/>conversations, deals, activities, tags
    
    Worker->>Worker: Calculate rule-based score
    Note over Worker: +10 has email<br/>+15 has phone<br/>+20 responded in 24h<br/>+25 has active deal<br/>+10 per conversation<br/>-10 no activity in 30d
    
    Worker->>AI: POST /chat/completions
    Note over AI: Prompt: "Score this lead 0-100<br/>based on engagement signals:<br/>[structured contact data]<br/>Return JSON { score, reasons[] }"
    
    AI-->>Worker: { score: 72, reasons: ["Active deal ₹50K", "Responded same-day", "Multiple conversations"] }
    
    Worker->>Worker: Blend: final = (rule * 0.4) + (ai * 0.6)
    Worker->>PG: UPDATE contact SET leadScore = 72, leadScoreReasons = [...]
    Worker->>PG: INSERT activity { type: LEAD_SCORE_UPDATED }
```

---

## 7. Platform Administration Flows

### 7.1 Team Member Invitation

```mermaid
sequenceDiagram
    participant Admin as Admin Browser
    participant API as NestJS API
    participant PG as PostgreSQL
    participant Email as Resend
    participant Invitee as Invitee Browser
    
    Admin->>API: POST /team/invite<br/>{ email: "agent@company.com", role: AGENT }
    
    API->>PG: Check member count vs plan limit
    alt Limit reached
        API-->>Admin: 403 "Upgrade plan to invite more members"
    end
    
    API->>API: Generate invite token (JWT, 72h expiry)
    API->>PG: INSERT invitation { email, role, token, expiresAt }
    API->>Email: Send invitation email with link
    API-->>Admin: 201 { invitation }
    
    Note over Invitee: 3 days later...
    Invitee->>API: GET /auth/invite/:token
    API->>PG: Validate invitation (not expired, not used)
    API-->>Invitee: Show registration form (email pre-filled)
    
    Invitee->>API: POST /auth/accept-invite<br/>{ token, password, firstName }
    API->>PG: Create Member (role from invitation, orgId from invitation)
    API->>PG: Mark invitation as accepted
    API->>API: Generate JWT tokens
    API-->>Invitee: 201 { accessToken, redirect: /dashboard }
```

### 7.2 Billing & Plan Upgrade

```mermaid
sequenceDiagram
    participant Admin as Admin Browser
    participant API as NestJS API
    participant PG as PostgreSQL
    participant RP as Razorpay
    participant Webhook as RP Webhook
    
    Admin->>API: GET /billing/plans
    API-->>Admin: [{ id: STARTER, price: 499 }, { id: GROWTH, price: 999 }, ...]
    
    Admin->>API: POST /billing/checkout { planId: GROWTH }
    API->>RP: Create Subscription { plan_id, customer }
    RP-->>API: { checkoutUrl: "https://rzp.io/..." }
    API-->>Admin: Redirect to Razorpay checkout
    
    Admin->>RP: Complete payment (card/UPI)
    
    RP->>Webhook: POST /webhooks/razorpay<br/>event: subscription.charged
    Webhook->>Webhook: Verify HMAC signature
    Webhook->>PG: UPDATE organization SET plan: GROWTH
    Webhook->>PG: UPDATE subscription SET status: ACTIVE
    Webhook->>PG: INSERT invoice { amount: 999, status: PAID }
    
    Note over Admin: Admin returns to app
    Admin->>API: GET /billing/current
    API-->>Admin: { plan: GROWTH, status: ACTIVE, nextBilling: ... }
```

---

## 8. Real-Time Event Flows

### 8.1 WebSocket Connection Lifecycle

```mermaid
sequenceDiagram
    participant Browser
    participant SocketIO as Socket.io Server
    participant Redis as Redis (Pub/Sub)
    participant API as NestJS API
    
    Note over Browser,API: Connection
    Browser->>SocketIO: connect({ auth: { token: JWT } })
    SocketIO->>SocketIO: Verify JWT
    SocketIO->>SocketIO: Join rooms: org_{orgId}, user_{userId}
    SocketIO->>Redis: Publish presence:online { userId }
    SocketIO-->>Browser: connected ✅
    
    Note over Browser,API: Receiving Events
    API->>Redis: Publish to org_{orgId}: message:new
    Redis->>SocketIO: Subscription notification
    SocketIO->>Browser: message:new { conversation, message }
    
    Note over Browser,API: Typing Indicator
    Browser->>SocketIO: typing:start { conversationId }
    SocketIO->>Redis: Publish typing:start to org room
    Redis->>SocketIO: Forward to other members in room
    SocketIO->>OtherBrowser: typing:update { conversationId, userId, isTyping: true }
    
    Note over Browser,API: Disconnection
    Browser->>SocketIO: disconnect
    SocketIO->>Redis: Publish presence:offline { userId }
    SocketIO->>SocketIO: Leave all rooms
```

### 8.2 Notification Routing

```mermaid
graph TB
    Event[Domain Event] --> Router{Notification Router}
    
    Router -->|"message:new"| InApp["🔔 In-App<br/>(WebSocket)"]
    Router -->|"message:new +<br/>user offline"| Push["📱 Push<br/>(Web Push API)"]
    Router -->|"deal:won"| InApp2["🔔 In-App<br/>(toast + bell)"]
    Router -->|"campaign:completed"| Email["📧 Email<br/>(campaign report)"]
    Router -->|"import:completed"| InApp3["🔔 In-App<br/>(toast)"]
    Router -->|"payment:failed"| Both["📧 Email +<br/>🔔 In-App"]
    
    style Event fill:#6366f1,color:#fff
    style Router fill:#3b82f6,color:#fff
    style InApp fill:#22c55e,color:#fff
    style Push fill:#f59e0b,color:#fff
    style Email fill:#8b5cf6,color:#fff
    style Both fill:#ef4444,color:#fff
```

---

## 📎 Appendix

### A. Diagram Inventory

| Section | Diagrams | Type |
|:--|:--:|:--|
| Authentication | 3 | Sequence |
| CRM | 4 | Sequence |
| WhatsApp Communication | 3 | Sequence |
| Campaign Execution | 2 | Sequence |
| Workflow Automation | 1 Sequence + 1 Flowchart | Mixed |
| AI/Intelligence | 2 | Sequence |
| Platform Administration | 2 | Sequence |
| Real-Time Events | 1 Sequence + 1 Flowchart | Mixed |
| **Total** | **19 diagrams** | |

### B. Cross-Reference

| This Document | Referenced By |
|:--|:--|
| Auth flows → | Security Architecture (JWT, bcrypt) |
| WhatsApp flows → | Integration Architecture (ACL pattern) |
| Campaign flows → | Marketing module sprint files |
| Workflow flows → | Automation module sprint files |
| WebSocket flows → | Frontend Architecture (real-time) |

---

> **Document Status**: Draft v1.0  
> **Interview Focal Points**: Walk through any sequence diagram end-to-end, explaining each arrow and decision point  
> **Feeds Into**: Sprint implementation files, code implementation reference
