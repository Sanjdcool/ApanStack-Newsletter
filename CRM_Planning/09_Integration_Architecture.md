# 09 — Integration Architecture

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Pattern**: Anti-Corruption Layer (ACL) for all external integrations  
> **Status**: Draft  
> **Prerequisite**: [03_System_Architecture](./03_System_Architecture.md), [16_Domain_Model](./16_Domain_Model_Glossary.md)

---

## Table of Contents

1. [Integration Landscape](#1-integration-landscape)
2. [Anti-Corruption Layer Pattern](#2-anti-corruption-layer-pattern)
3. [WhatsApp Cloud API](#3-whatsapp-cloud-api)
4. [Meta Graph API (Social)](#4-meta-graph-api)
5. [OpenAI API](#5-openai-api)
6. [Razorpay API](#6-razorpay-api)
7. [Email (SMTP/Resend)](#7-email)
8. [Google OAuth](#8-google-oauth)
9. [Resilience Patterns](#9-resilience-patterns)
10. [Integration Testing](#10-integration-testing)

---

## 1. Integration Landscape

### 1.1 Integration Map

```mermaid
graph TB
    subgraph Core["ApnaStack Core"]
        CRM["CRM Module"]
        Comms["Communication Module"]
        Marketing["Marketing Module"]
        AI["Intelligence Module"]
        Platform["Platform Module"]
    end
    
    subgraph External["External APIs"]
        WA["WhatsApp<br/>Cloud API"]
        Meta["Meta Graph API<br/>(IG + FB)"]
        OpenAI["OpenAI<br/>GPT-4o-mini"]
        Razorpay["Razorpay<br/>Payment API"]
        SMTP["Resend<br/>Email API"]
        Google["Google<br/>OAuth 2.0"]
    end
    
    subgraph ACL["Anti-Corruption Layers"]
        WAACL["WhatsApp ACL"]
        MetaACL["Meta ACL"]
        AIACL["AI ACL"]
        PayACL["Payment ACL"]
    end
    
    Comms --> WAACL --> WA
    Marketing --> MetaACL --> Meta
    AI --> AIACL --> OpenAI
    Platform --> PayACL --> Razorpay
    Marketing --> SMTP
    Platform --> Google
    
    style Core fill:#3b82f6,color:#fff
    style ACL fill:#8b5cf6,color:#fff
    style External fill:#22c55e,color:#fff
```

### 1.2 Integration Summary

| Integration | Direction | Protocol | Auth | Rate Limit | Cost |
|:--|:--|:--|:--|:--|:--|
| **WhatsApp Cloud API** | Bidirectional | REST + Webhooks | Bearer Token | 80 msg/sec | ₹0.35-1.50/conversation |
| **Meta Graph API** | Bidirectional | REST + Webhooks | OAuth 2.0 | 200 calls/user/hour | Free |
| **OpenAI** | Outbound only | REST | API Key | 3,500 RPM (tier 1) | ~₹0.50/smart reply |
| **Razorpay** | Bidirectional | REST + Webhooks | Key + Secret | 25 req/sec | 2% per transaction |
| **Resend (Email)** | Outbound only | REST | API Key | 10 req/sec | Free (3K/month) |
| **Google OAuth** | Inbound only | OAuth 2.0 | OAuth | N/A | Free |

---

## 2. Anti-Corruption Layer Pattern

### 2.1 Why ACL?

External APIs change their schemas, rate limits, and behavior without warning. The ACL pattern isolates our domain model from external API contracts.

```mermaid
graph LR
    subgraph Domain["Our Domain"]
        DM["Domain Model<br/>(Contact, Message,<br/>Conversation)"]
    end
    
    subgraph ACL["Anti-Corruption Layer"]
        Adapter["Adapter<br/>(translate external → domain)"]
        Client["API Client<br/>(HTTP calls, retry, auth)"]
        Mapper["Response Mapper<br/>(external DTO → domain entity)"]
    end
    
    subgraph External["External API"]
        API["WhatsApp / Meta /<br/>OpenAI / Razorpay"]
    end
    
    DM --> Adapter --> Client --> API
    API --> Client --> Mapper --> DM
    
    style Domain fill:#3b82f6,color:#fff
    style ACL fill:#8b5cf6,color:#fff
    style External fill:#ef4444,color:#fff
```

### 2.2 ACL Structure

```typescript
// Standard ACL module structure
📁 src/integrations/whatsapp/
├── whatsapp.module.ts          // NestJS module
├── whatsapp.service.ts         // Domain-facing service (our API)
├── whatsapp-api.client.ts      // HTTP client (external API calls)
├── whatsapp-webhook.controller.ts  // Incoming webhook handler
├── mappers/
│   ├── message.mapper.ts       // WA message format → our Message entity
│   ├── contact.mapper.ts       // WA contact → our Contact
│   └── template.mapper.ts      // WA template → our Template
├── dto/
│   ├── wa-inbound-message.dto.ts   // WhatsApp's incoming payload shape
│   ├── wa-send-message.dto.ts      // WhatsApp's outgoing request shape
│   └── wa-template.dto.ts
├── types/
│   └── whatsapp.types.ts       // External API type definitions
└── __tests__/
    ├── whatsapp.service.spec.ts
    └── message.mapper.spec.ts
```

---

## 3. WhatsApp Cloud API

### 3.1 Integration Overview

| Aspect | Detail |
|:--|:--|
| **API Version** | v19.0 (Meta Graph API) |
| **Base URL** | `https://graph.facebook.com/v19.0/{phoneNumberId}/messages` |
| **Auth** | System User Access Token (long-lived, 60 days) |
| **Webhook** | `POST /webhooks/whatsapp` (HMAC-SHA256 verified) |
| **Pricing** | Per-conversation (24h window): ₹0.35 user-initiated, ₹1.50 business-initiated |

### 3.2 Message Flow (Inbound)

```mermaid
sequenceDiagram
    participant User as WhatsApp User
    participant Meta as Meta Cloud API
    participant Webhook as Webhook Controller
    participant ACL as WhatsApp ACL
    participant Queue as BullMQ
    participant DB as PostgreSQL
    participant WS as WebSocket
    participant Agent as Agent Browser
    
    User->>Meta: Sends message
    Meta->>Webhook: POST /webhooks/whatsapp
    Webhook->>Webhook: Verify HMAC-SHA256 signature
    Webhook->>Webhook: Return 200 immediately (< 5 sec)
    Webhook->>Queue: Enqueue: whatsapp.inbound
    
    Queue->>ACL: Process message
    ACL->>ACL: Map WA format → Domain Message
    ACL->>DB: Find or create Contact (by phone)
    ACL->>DB: Find or create Conversation
    ACL->>DB: Store Message
    ACL->>WS: Emit message:new event
    WS->>Agent: Real-time notification
    
    par Async tasks
        ACL->>Queue: Enqueue: ai.smart-reply
        ACL->>Queue: Enqueue: automation.trigger-check
        ACL->>Queue: Enqueue: crm.update-last-activity
    end
```

### 3.3 Message Flow (Outbound)

```mermaid
sequenceDiagram
    participant Agent as Agent Browser
    participant API as NestJS API
    participant ACL as WhatsApp ACL
    participant Queue as BullMQ
    participant Meta as Meta Cloud API
    participant User as WhatsApp User
    
    Agent->>API: POST /conversations/:id/messages
    API->>DB: Store message (status: QUEUED)
    API->>Queue: Enqueue: whatsapp.outbound
    API-->>Agent: 201 { message, status: QUEUED }
    
    Queue->>ACL: Process outbound
    ACL->>ACL: Map Domain Message → WA format
    ACL->>Meta: POST /v19.0/{phoneId}/messages
    
    alt Success
        Meta-->>ACL: { messages: [{ id: "wamid.xxx" }] }
        ACL->>DB: Update message (status: SENT, externalId: wamid.xxx)
        ACL->>WS: Emit message:status { SENT }
    else Failure
        Meta-->>ACL: { error: { code: 131026 } }
        ACL->>DB: Update message (status: FAILED, error: "...")
        ACL->>WS: Emit message:status { FAILED }
    end
    
    Note over Meta,User: Meta delivers message
    Meta->>Webhook: Status webhook: delivered
    Webhook->>DB: Update message status: DELIVERED
    Meta->>Webhook: Status webhook: read
    Webhook->>DB: Update message status: READ
```

### 3.4 WhatsApp ACL Mapper

```typescript
// mappers/message.mapper.ts
export class WhatsAppMessageMapper {
  
  // WhatsApp format → Our domain
  static toDomain(waMessage: WAInboundMessage): CreateMessageInput {
    return {
      direction: 'INBOUND',
      type: this.mapMessageType(waMessage.type),
      content: this.extractContent(waMessage),
      externalId: waMessage.id,
      metadata: {
        waTimestamp: waMessage.timestamp,
        waType: waMessage.type,
        context: waMessage.context,  // Reply-to reference
      },
    };
  }
  
  // Our domain → WhatsApp format
  static toWhatsApp(message: Message, recipientPhone: string): WASendRequest {
    const base = {
      messaging_product: 'whatsapp',
      to: recipientPhone,
    };
    
    switch (message.type) {
      case 'TEXT':
        return { ...base, type: 'text', text: { body: message.content } };
      case 'IMAGE':
        return { ...base, type: 'image', image: { link: message.attachments[0].url } };
      case 'TEMPLATE':
        return {
          ...base,
          type: 'template',
          template: {
            name: message.metadata.templateName,
            language: { code: message.metadata.languageCode || 'en' },
            components: this.mapTemplateParams(message.metadata.params),
          },
        };
      default:
        throw new UnsupportedMessageTypeError(message.type);
    }
  }
  
  private static mapMessageType(waType: string): MessageType {
    const typeMap: Record<string, MessageType> = {
      'text': 'TEXT',
      'image': 'IMAGE',
      'document': 'DOCUMENT',
      'audio': 'AUDIO',
      'video': 'VIDEO',
      'sticker': 'STICKER',
      'location': 'LOCATION',
      'interactive': 'INTERACTIVE',
    };
    return typeMap[waType] || 'TEXT';
  }
}
```

### 3.5 WhatsApp Conversation Window (Cost Optimization)

```mermaid
graph LR
    subgraph Window["24-Hour Conversation Window"]
        First["User sends<br/>first message"] -->|"Window opens"| Free["Unlimited replies<br/>within 24h<br/>(₹0.35 total)"]
        Free -->|"24h expires"| Template["Must send<br/>Template message<br/>(₹1.50 business-initiated)"]
        Template -->|"User replies"| Reopen["New 24h window<br/>(₹0.35)"]
    end
    
    style Free fill:#22c55e,color:#fff
    style Template fill:#f59e0b,color:#fff
```

| Cost Optimization Strategy | Implementation |
|:--|:--|
| Respond within 24h window | Priority queue for incoming messages; auto-assign to available agent |
| Batch template sends | Campaign sends batched in 50/second; avoid duplicate conversations |
| Use user-initiated windows | Prompt users to message first (CTA buttons on website/social) |
| Template reuse | Cache approved templates; don't create redundant templates |

---

## 4. Meta Graph API

### 4.1 Social Channel Integration

| Channel | API | Features | Webhook Events |
|:--|:--|:--|:--|
| **Instagram** | Instagram Messaging API | Receive DMs, send replies, story mentions | `messages`, `messaging_postbacks` |
| **Facebook** | Messenger Platform | Receive messages, send replies, persistent menu | `messages`, `messaging_postbacks`, `feed` |

### 4.2 Instagram DM Flow

```mermaid
sequenceDiagram
    participant IG as Instagram User
    participant Meta as Meta Platform
    participant Hook as Webhook Controller
    participant ACL as Meta ACL
    participant DB as PostgreSQL
    
    IG->>Meta: Sends DM
    Meta->>Hook: POST /webhooks/instagram
    Hook->>Hook: Verify signature
    Hook->>ACL: Process IG message
    
    ACL->>ACL: Map IG format → Domain Message
    Note over ACL: IG uses different payload<br/>structure than WhatsApp
    ACL->>DB: Find/create Contact (by IG userId)
    ACL->>DB: Find/create Conversation (channel: INSTAGRAM)
    ACL->>DB: Store Message
    
    Note over ACL,DB: Unified inbox: IG messages<br/>appear alongside WA messages
```

### 4.3 Meta ACL Mapper

```typescript
// Unified mapper for both Instagram and Facebook
export class MetaSocialMapper {
  
  static toDomain(
    entry: MetaWebhookEntry, 
    channel: 'INSTAGRAM' | 'FACEBOOK'
  ): CreateMessageInput {
    const messaging = entry.messaging[0];
    
    return {
      direction: 'INBOUND',
      type: this.detectType(messaging),
      content: messaging.message?.text || '',
      externalId: messaging.message?.mid,
      metadata: {
        channel,
        senderId: messaging.sender.id,
        recipientId: messaging.recipient.id,
        timestamp: messaging.timestamp,
        // IG-specific: story mention, story reply
        storyMention: messaging.message?.attachments?.find(
          a => a.type === 'story_mention'
        ),
      },
    };
  }
  
  // Our domain → Meta reply format
  static toMetaReply(message: Message, recipientId: string): MetaSendRequest {
    return {
      recipient: { id: recipientId },
      message: { text: message.content },
      messaging_type: 'RESPONSE',
    };
  }
}
```

---

## 5. OpenAI API

### 5.1 Integration Overview

| Aspect | Detail |
|:--|:--|
| **Model** | GPT-4o-mini (cost-effective), GPT-4o (complex tasks) |
| **Base URL** | `https://api.openai.com/v1/chat/completions` |
| **Auth** | API Key (`Authorization: Bearer sk-...`) |
| **Rate Limit** | 3,500 RPM / 200K TPM (Tier 1) |
| **Cost** | GPT-4o-mini: $0.15/1M input, $0.60/1M output |

### 5.2 AI Features & Prompt Design

```mermaid
graph TB
    subgraph Features["AI Features"]
        SmartReply["Smart Reply<br/>(3 suggestions)"]
        Summarize["Conversation<br/>Summary"]
        LeadScore["Lead<br/>Scoring"]
        Chatbot["RAG<br/>Chatbot"]
        Sentiment["Sentiment<br/>Analysis"]
    end
    
    subgraph ACL["AI ACL"]
        Router["Model Router<br/>(select model by task)"]
        Prompt["Prompt Manager<br/>(versioned templates)"]
        Fallback["Fallback Handler<br/>(timeout → graceful degrade)"]
        Cost["Cost Tracker<br/>(per-org usage)"]
    end
    
    subgraph API["OpenAI API"]
        Mini["GPT-4o-mini<br/>(most tasks)"]
        Full["GPT-4o<br/>(complex analysis)"]
        Embed["text-embedding-3-small<br/>(RAG)"]
    end
    
    Features --> ACL --> API
    
    style Features fill:#3b82f6,color:#fff
    style ACL fill:#8b5cf6,color:#fff
    style API fill:#22c55e,color:#fff
```

### 5.3 Smart Reply Implementation

```typescript
// AI ACL Service
export class AIService {
  
  async generateSmartReplies(
    conversationId: string,
    orgId: string,
  ): Promise<string[]> {
    // 1. Get last 10 messages for context
    const messages = await this.messageRepo.findRecent(conversationId, 10);
    const contact = await this.contactRepo.findByConversation(conversationId);
    
    // 2. Build prompt
    const prompt = this.promptManager.getTemplate('smart-reply', {
      businessName: org.name,
      businessType: org.settings.industry,
      contactName: contact.firstName,
      conversationHistory: messages.map(m => ({
        role: m.direction === 'INBOUND' ? 'customer' : 'agent',
        content: m.content,
      })),
    });
    
    // 3. Call OpenAI with cost tracking
    const response = await this.aiClient.complete({
      model: 'gpt-4o-mini',
      messages: prompt,
      temperature: 0.7,
      max_tokens: 300,
      response_format: { type: 'json_object' },
    });
    
    // 4. Track cost
    await this.costTracker.record(orgId, {
      feature: 'smart-reply',
      model: 'gpt-4o-mini',
      inputTokens: response.usage.prompt_tokens,
      outputTokens: response.usage.completion_tokens,
    });
    
    // 5. Parse and return 3 suggestions
    const parsed = JSON.parse(response.choices[0].message.content);
    return parsed.replies;  // ["Reply 1", "Reply 2", "Reply 3"]
  }
}
```

### 5.4 Smart Reply Prompt Template

```typescript
// prompts/smart-reply.prompt.ts
export const SMART_REPLY_PROMPT = `
You are a helpful assistant for ${businessName}, a ${businessType} business.
Generate exactly 3 short, natural reply suggestions for the agent to respond to the customer.

Rules:
- Keep each reply under 50 words
- Match the conversation tone (formal/informal)
- Include one greeting/acknowledgment, one answer, one question
- Use Indian English conventions
- Never include pricing unless discussed in context
- Never promise anything not in the conversation

Conversation:
${conversationHistory}

Respond in JSON format:
{
  "replies": ["reply1", "reply2", "reply3"]
}
`;
```

### 5.5 RAG (Retrieval-Augmented Generation) Architecture

```mermaid
sequenceDiagram
    participant User as WhatsApp User
    participant Bot as Chatbot Module
    participant AI as AI ACL
    participant PG as PostgreSQL (pgvector)
    participant OpenAI as OpenAI API
    
    User->>Bot: "What are your gym membership plans?"
    Bot->>AI: Query RAG pipeline
    
    AI->>OpenAI: Embed query → vector
    OpenAI-->>AI: [0.023, -0.441, ...]  (1536 dims)
    
    AI->>PG: cosine_similarity(query_vector, embeddings)<br/>WHERE org_id = ? LIMIT 5
    PG-->>AI: Top 5 relevant knowledge base chunks
    
    AI->>OpenAI: GPT-4o-mini with context:<br/>System: "Answer using only these docs"<br/>Context: [top 5 chunks]<br/>User: "What are your gym membership plans?"
    OpenAI-->>AI: Generated answer
    
    AI-->>Bot: "We offer 3 plans: Basic (₹999/mo)..."
    Bot->>User: Send WhatsApp reply
```

### 5.6 AI Cost Controls

| Control | Implementation |
|:--|:--|
| Per-org daily budget | Track token usage in Redis counter; block when limit hit |
| Model routing | Simple tasks → GPT-4o-mini (10x cheaper). Complex → GPT-4o |
| Token limits | `max_tokens: 300` for replies, `max_tokens: 500` for summaries |
| Caching | Cache identical prompts (deduplicate RAG queries) for 5 min |
| Fallback | If OpenAI timeout > 10s → return canned responses |
| Rate limiting | Max 30 AI calls/min per org (configurable) |

---

## 6. Razorpay API

### 6.1 Payment Integration Flow

```mermaid
sequenceDiagram
    participant Admin as Admin Browser
    participant API as ApnaStack API
    participant ACL as Payment ACL
    participant RP as Razorpay API
    participant Webhook as Razorpay Webhook
    
    Admin->>API: POST /billing/checkout { plan: PRO }
    API->>ACL: Create subscription
    ACL->>RP: POST /subscriptions { plan_id, ... }
    RP-->>ACL: { id: "sub_xxx", short_url }
    ACL-->>API: { checkoutUrl }
    API-->>Admin: Redirect to Razorpay checkout
    
    Admin->>RP: Complete payment
    RP->>Webhook: POST /webhooks/razorpay
    Note over Webhook: event: subscription.charged
    Webhook->>Webhook: Verify signature (HMAC-SHA256)
    Webhook->>ACL: Process payment event
    ACL->>DB: Update subscription status: ACTIVE
    ACL->>DB: Update org plan: PRO
    ACL->>DB: Create invoice record
```

### 6.2 Payment ACL

```typescript
export class PaymentACLService {
  
  // Domain operation → Razorpay API call
  async createSubscription(org: Organization, plan: Plan): Promise<CheckoutResult> {
    const rpPlanId = this.mapPlanToRazorpay(plan);
    
    const subscription = await this.razorpayClient.subscriptions.create({
      plan_id: rpPlanId,
      total_count: 12,  // 12 months
      customer_notify: 1,
      notes: {
        orgId: org.id,
        orgName: org.name,
      },
    });
    
    return {
      subscriptionId: subscription.id,
      checkoutUrl: subscription.short_url,
      status: 'PENDING',
    };
  }
  
  // Razorpay webhook → Domain event
  processWebhookEvent(event: RazorpayWebhookEvent): DomainEvent {
    switch (event.event) {
      case 'subscription.charged':
        return new SubscriptionChargedEvent({
          orgId: event.payload.subscription.entity.notes.orgId,
          amount: event.payload.payment.entity.amount / 100,
          currency: event.payload.payment.entity.currency,
        });
      case 'subscription.cancelled':
        return new SubscriptionCancelledEvent({ ... });
      case 'payment.failed':
        return new PaymentFailedEvent({ ... });
    }
  }
}
```

---

## 7. Email

### 7.1 Email Integration (Resend)

| Aspect | Detail |
|:--|:--|
| **Provider** | Resend (free tier: 3,000 emails/month) |
| **Use Cases** | Transactional emails only (not marketing) |
| **Types** | Invitation, password reset, campaign reports, notifications |

### 7.2 Email Templates

| Template | Trigger | Variables |
|:--|:--|:--|
| `team-invitation` | Member invites teammate | `inviterName`, `orgName`, `inviteUrl` |
| `password-reset` | Forgot password | `resetUrl`, `expiryMinutes` |
| `deal-won` | Deal marked as won | `dealTitle`, `dealValue`, `contactName` |
| `campaign-report` | Campaign completed | `campaignName`, `stats` |
| `usage-warning` | Plan limit near 80% | `resource`, `usage`, `limit` |

---

## 8. Google OAuth

### 8.1 OAuth 2.0 Flow

```mermaid
sequenceDiagram
    participant User as User Browser
    participant App as React SPA (Vite)
    participant API as NestJS API
    participant Google as Google OAuth
    
    User->>App: Click "Sign in with Google"
    App->>Google: Redirect to accounts.google.com/o/oauth2<br/>scope: email, profile
    Google->>User: Show consent screen
    User->>Google: Approve
    Google->>App: Redirect with authorization code
    App->>API: POST /auth/google { code }
    API->>Google: Exchange code → access token
    Google-->>API: { access_token, id_token }
    API->>API: Decode id_token → { email, name, picture }
    API->>DB: Find or create member by email
    API->>API: Generate JWT tokens
    API-->>App: { accessToken, refreshToken }
```

---

## 9. Resilience Patterns

### 9.1 Pattern Overview

```mermaid
graph TB
    subgraph Patterns["Resilience Patterns"]
        Retry["🔄 Retry<br/>(Exponential Backoff)"]
        CB["⚡ Circuit Breaker<br/>(Fail Fast)"]
        Timeout["⏱️ Timeout<br/>(Don't Wait Forever)"]
        Fallback["🔀 Fallback<br/>(Graceful Degradation)"]
        BH["📦 Bulkhead<br/>(Isolate Failures)"]
    end
    
    Retry --> CB --> Timeout --> Fallback --> BH
    
    style Patterns fill:#3b82f6,color:#fff
```

### 9.2 Retry Strategy (Per Integration)

| Integration | Max Retries | Backoff | Retry On |
|:--|:--:|:--|:--|
| **WhatsApp (outbound)** | 3 | Exponential: 1s, 4s, 16s | 429, 500, 503, network timeout |
| **WhatsApp (webhook ack)** | 0 | N/A | Must return 200 within 5s |
| **Meta Graph API** | 3 | Exponential: 2s, 8s, 32s | 429, 500, network error |
| **OpenAI** | 2 | Fixed: 3s, 6s | 429, 500, 503 |
| **Razorpay** | 3 | Exponential: 1s, 4s, 16s | 500, 503 |
| **Resend (Email)** | 5 | Exponential: 10s, 30s, 60s, 120s, 300s | 429, 500 |

### 9.3 Circuit Breaker Configuration

```typescript
// Circuit breaker per external API
interface CircuitBreakerConfig {
  failureThreshold: number;    // Open circuit after N failures
  successThreshold: number;    // Close circuit after N successes
  timeout: number;             // Half-open after timeout (ms)
}

const CIRCUIT_BREAKERS: Record<string, CircuitBreakerConfig> = {
  whatsapp: { failureThreshold: 5, successThreshold: 3, timeout: 30_000 },
  meta:     { failureThreshold: 5, successThreshold: 3, timeout: 30_000 },
  openai:   { failureThreshold: 3, successThreshold: 2, timeout: 60_000 },
  razorpay: { failureThreshold: 3, successThreshold: 2, timeout: 30_000 },
  resend:   { failureThreshold: 5, successThreshold: 3, timeout: 60_000 },
};
```

```mermaid
stateDiagram-v2
    [*] --> Closed
    Closed --> Open: Failures >= threshold
    Open --> HalfOpen: After timeout (30s)
    HalfOpen --> Closed: Success >= threshold
    HalfOpen --> Open: Any failure
    
    Closed: Normal operation
    Closed: Count failures
    Open: Fail immediately
    Open: Return fallback
    HalfOpen: Allow limited requests
    HalfOpen: Test if service is back
```

### 9.4 Fallback Strategies

| Service Down | Fallback | User Experience |
|:--|:--|:--|
| **WhatsApp API** | Queue message in BullMQ, retry on recovery | "Message queued, will send when connection restored" |
| **OpenAI** | Return canned/template responses | Smart reply shows pre-written suggestions |
| **Razorpay** | Show "payment unavailable" message | "Payment processing is temporarily unavailable" |
| **Resend** | Queue email for later, try secondary SMTP | Email delayed but eventually delivered |
| **Meta (IG/FB)** | Queue message in BullMQ | Social replies delayed |

### 9.5 Timeout Configuration

| API Call | Timeout | Rationale |
|:--|:--:|:--|
| WhatsApp send message | 10s | Must be fast for real-time chat |
| Meta Graph API | 15s | Slightly slower, acceptable |
| OpenAI chat completion | 30s | LLM generation is inherently slow |
| OpenAI embeddings | 10s | Simple vector operation |
| Razorpay API | 15s | Payment processing |
| Resend email | 10s | Queued for async delivery |
| Webhook delivery (outgoing) | 10s | Customer servers may be slow |

---

## 10. Integration Testing

### 10.1 Testing Strategy

```mermaid
graph TB
    subgraph Unit["Unit Tests (Fast, No Network)"]
        Mapper["Test Mappers<br/>WA ↔ Domain"]
        Prompt["Test Prompt<br/>Generation"]
        Validator["Test Webhook<br/>Signature Validation"]
    end
    
    subgraph Integration["Integration Tests (With Mocks)"]
        MSW["MSW (Mock Service Worker)<br/>Mock external HTTP APIs"]
        Scenario["Test full flow:<br/>webhook → ACL → DB"]
    end
    
    subgraph E2E["E2E Tests (Sandbox APIs)"]
        Sandbox["WhatsApp Sandbox<br/>Razorpay Test Mode"]
    end
    
    Unit --> Integration --> E2E
    
    style Unit fill:#22c55e,color:#fff
    style Integration fill:#3b82f6,color:#fff
    style E2E fill:#f59e0b,color:#fff
```

### 10.2 Mock Strategy

| External API | Test Approach | Tool |
|:--|:--|:--|
| **WhatsApp** | MSW (Mock Service Worker) for HTTP, fixture files for webhooks | `msw` |
| **Meta Graph** | MSW mock responses | `msw` |
| **OpenAI** | MSW with fixture responses, test prompt templates separately | `msw` |
| **Razorpay** | Razorpay test mode (sandbox keys) | Razorpay test dashboard |
| **Resend** | Mock in tests, use test domain in staging | `msw` |

### 10.3 Critical Integration Test Cases

| Test | Verifies |
|:--|:--|
| WA webhook → message stored in DB | Full inbound pipeline |
| WA webhook with invalid HMAC → 401 | Webhook security |
| WA webhook returns 200 within 5 seconds | Meta's timeout requirement |
| Send WA message → API called with correct format | Outbound mapper |
| WA API returns 429 → message retried | Retry logic |
| OpenAI timeout → canned response returned | Fallback handling |
| Razorpay webhook → subscription updated | Payment flow |
| Circuit breaker opens after 5 failures | Resilience pattern |

---

## 📎 Appendix

### A. Integration Statistics

| Metric | Count |
|:--|:--|
| External integrations | **6** |
| Anti-Corruption Layers | **4** (WhatsApp, Meta, OpenAI, Razorpay) |
| Webhook endpoints (inbound) | **4** (/whatsapp, /instagram, /facebook, /razorpay) |
| Resilience patterns | **5** (Retry, Circuit Breaker, Timeout, Fallback, Bulkhead) |
| AI prompt templates | **5** (smart-reply, summarize, lead-score, chatbot, sentiment) |

### B. Cross-Reference

| This Document | Referenced By |
|:--|:--|
| WhatsApp Flow → | System Architecture (async pipeline), Sprint files |
| AI Service → | Frontend (smart reply UI), API Design (/ai/* endpoints) |
| Payment Flow → | API Design (/billing/* endpoints), Cost Estimation |
| Resilience Patterns → | Infrastructure Design (monitoring), Testing Strategy |
| ACL Pattern → | Domain Model (anti-corruption layers), Architecture Trade-offs |

---

> **Document Status**: Draft v1.0  
> **Interview Focal Points**: ACL pattern, WhatsApp inbound/outbound flows, RAG architecture, circuit breaker, cost optimization  
> **Feeds Into**: `10_Testing_Strategy.md`, Sprint implementation files, Cost Estimation
