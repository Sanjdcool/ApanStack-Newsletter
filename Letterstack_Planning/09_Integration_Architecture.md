# 09 — Integration Architecture

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: Engineering, Integration Team, Architecture Review  
> **Status**: Complete  
> **Pattern**: Provider Abstraction Layer + Webhook-Driven Events

---

## Table of Contents

1. [Integration Landscape](#1-integration-landscape)
2. [Provider Abstraction Pattern](#2-provider-abstraction-pattern)
3. [AI Providers (OpenAI / Gemini / Azure)](#3-ai-providers)
4. [Email — Resend API](#4-email--resend-api)
5. [Payments — Stripe + Razorpay](#5-payments--stripe--razorpay)
6. [Storage — Supabase](#6-storage--supabase)
7. [OAuth — Google & GitHub](#7-oauth--google--github)
8. [Queue — BullMQ + Redis](#8-queue--bullmq--redis)
9. [Webhook Architecture](#9-webhook-architecture)
10. [Resilience Patterns](#10-resilience-patterns)
11. [Cross-References](#11-cross-references)

---

## 1. Integration Landscape

### External Service Map

```mermaid
graph TB
    LS[Letterstack<br/>Next.js 15]
    
    subgraph "AI Providers"
        OAI[OpenAI<br/>GPT-4]
        GEM[Google Gemini<br/>Gemini Pro]
        AAI[Azure OpenAI<br/>GPT-4]
    end
    
    subgraph "Email"
        RE[Resend<br/>Transactional + Bulk]
    end
    
    subgraph "Payments"
        ST[Stripe<br/>Global Payments]
        RZ[Razorpay<br/>India Payments]
    end
    
    subgraph "Storage"
        SP[Supabase<br/>Image Upload]
    end
    
    subgraph "Auth"
        GO[Google OAuth]
        GH[GitHub OAuth]
    end
    
    subgraph "Queue"
        RD[(Redis 7)]
        BQ[BullMQ Worker]
    end
    
    LS --> OAI
    LS --> GEM
    LS --> AAI
    LS --> RE
    LS --> ST
    LS --> RZ
    LS --> SP
    LS --> GO
    LS --> GH
    LS --> RD
    BQ --> RD
    BQ --> RE
    
    style LS fill:#6366f1,color:#fff
    style OAI fill:#10b981,color:#fff
    style ST fill:#3b82f6,color:#fff
    style RZ fill:#3b82f6,color:#fff
```

### Integration Summary

| Service | Purpose | Protocol | Auth | Rate Limit |
|:--|:--|:--|:--|:--|
| **OpenAI** | AI writing, summaries | REST | API Key (Bearer) | 500 RPM (GPT-4) |
| **Google Gemini** | AI writing (BYOK) | REST | API Key | 60 RPM |
| **Azure OpenAI** | AI writing (BYOK) | REST | API Key | Varies |
| **Resend** | Email delivery | REST | API Key | 100/s (Pro) |
| **Stripe** | Global payments | REST + Webhooks | Secret Key | 100/s |
| **Razorpay** | India payments | REST + Webhooks | Key + Secret | 25 TPS |
| **Supabase** | File storage | REST + SDK | Anon Key | 200 req/s |
| **Google OAuth** | Social sign-in | OAuth 2.0 | Client ID + Secret | — |
| **GitHub OAuth** | Social sign-in | OAuth 2.0 | Client ID + Secret | — |
| **Redis** | Cache + Queue | TCP | Password (optional) | — |

---

## 2. Provider Abstraction Pattern

### AI Provider Abstraction

```mermaid
graph TD
    API[API Route<br/>/api/ai/generate] --> ABS[AI Abstraction Layer<br/>lib/ai.ts]
    ABS --> |provider === 'openai'| OAI[OpenAI SDK]
    ABS --> |provider === 'gemini'| GEM[Gemini SDK]
    ABS --> |provider === 'azure'| AAI[Azure OpenAI SDK]
    
    OAI --> OAPI[api.openai.com]
    GEM --> GAPI[generativelanguage.googleapis.com]
    AAI --> AAPI[*.openai.azure.com]
    
    style ABS fill:#6366f1,color:#fff
```

### Abstraction Implementation

```typescript
// lib/ai.ts — Provider abstraction
interface AIProvider {
  generateText(prompt: string, options?: AIOptions): Promise<string>;
  summarize(content: string): Promise<string>;
}

function getProvider(config: UserAIProvider): AIProvider {
  switch (config.provider) {
    case "OPENAI":
      return new OpenAIProvider(config.apiKey);
    case "GOOGLE_GEMINI":
      return new GeminiProvider(config.apiKey);
    case "AZURE_OPENAI":
      return new AzureOpenAIProvider(config.apiKey, config.endpoint);
    default:
      return new OpenAIProvider(process.env.OPENAI_API_KEY!); // Platform default
  }
}
```

### BYOK (Bring Your Own Key) Architecture

| Aspect | Implementation |
|:--|:--|
| **Storage** | `UserAIProvider` model with AES-256 encrypted `apiKey` |
| **Decryption** | Server-side only, at call time |
| **Fallback** | Platform OpenAI key when user has no BYOK config |
| **Cost** | User pays own API costs; platform sets usage budget |
| **Providers** | OpenAI, Anthropic, Google Gemini, Azure OpenAI |

---

## 3. AI Providers

### OpenAI Integration

| Feature | Model | Endpoint | Token Budget |
|:--|:--|:--|:--|
| **AI Writing** | GPT-4 Turbo | `chat/completions` | 4,000 output |
| **Quick Read Summaries** | GPT-4 | `chat/completions` | 1,000 output |
| **Style Profile** | GPT-4 | `chat/completions` | 500 output |
| **Content Curator** (future) | GPT-4 | `chat/completions` | 2,000 output |

### AI Actions

| Action | Prompt Strategy | Input | Output |
|:--|:--|:--|:--|
| **Expand** | Continue writing in author's style | Selected text + style profile | Extended paragraph |
| **Shorten** | Condense while preserving meaning | Selected text | Concise version |
| **Rewrite** | Reformat for clarity | Selected text + tone setting | Rewritten text |
| **Quick Read** | Summarize newsletter for busy readers | Full post HTML | Key points + TL;DR |
| **Headlines** | Generate 5 headline variations | Post title + content preview | 5 title options |

### Token Cost Estimation

| Action | Avg Input Tokens | Avg Output Tokens | Cost (GPT-4 Turbo) |
|:--|:--|:--|:--|
| Quick Read | ~2,000 | ~500 | ~$0.03 |
| AI Expand | ~500 | ~300 | ~$0.01 |
| AI Rewrite | ~500 | ~400 | ~$0.01 |
| Headlines | ~300 | ~150 | ~$0.005 |

---

## 4. Email — Resend API

### Email Architecture

```mermaid
graph LR
    subgraph "Letterstack"
        API[Campaign API] --> BQ[BullMQ Queue]
        BQ --> WK[Worker Process]
    end
    
    subgraph "Resend"
        WK --> RE[Resend API]
        RE --> DEL[Email Delivery]
        DEL --> WH[Webhook Events]
    end
    
    WH --> API
    
    style BQ fill:#f59e0b,color:#fff
    style RE fill:#3b82f6,color:#fff
```

### Email Types

| Type | Trigger | Template | Rate |
|:--|:--|:--|:--|
| **Transactional** | User action (verify, welcome) | HTML template | Immediate |
| **Newsletter** | Campaign send | Post HTML + branding | Queued (batch) |
| **Bulk Campaign** | Scheduled campaign | Custom template | BullMQ worker |
| **Engagement** | Open/click webhook | — | Webhook tracking |

### Resend Configuration

```typescript
// lib/resend.ts
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendEmail(options: EmailOptions) {
  return resend.emails.send({
    from: `${options.senderName} <${options.senderEmail}>`,
    to: options.to,
    subject: options.subject,
    html: options.html,
    replyTo: options.replyTo,
    tags: [{ name: "campaign_id", value: options.campaignId }],
  });
}
```

### Email Campaign Worker

```typescript
// lib/worker.ts — BullMQ email campaign worker
import { Worker, Queue } from "bullmq";

const emailQueue = new Queue("email-campaign", { connection: redis });

const worker = new Worker("email-campaign", async (job) => {
  const { campaignId, subscribers, template } = job.data;
  
  // Process in batches of 50
  for (let i = 0; i < subscribers.length; i += 50) {
    const batch = subscribers.slice(i, i + 50);
    await Promise.all(batch.map(sub => sendEmail({
      to: sub.email,
      subject: template.subject,
      html: template.html,
      campaignId,
    })));
    
    // Update progress
    await job.updateProgress(Math.round((i / subscribers.length) * 100));
  }
}, { connection: redis, concurrency: 3 });
```

### Email Deliverability

| Practice | Implementation |
|:--|:--|
| **SPF** | DNS TXT record for Resend |
| **DKIM** | Resend-managed signing |
| **DMARC** | Policy: `quarantine` |
| **List-Unsubscribe** | One-click unsubscribe header |
| **Bounce handling** | Resend webhook → mark subscriber BOUNCED |
| **Complaint handling** | Resend webhook → mark subscriber COMPLAINED |

---

## 5. Payments — Stripe + Razorpay

### Dual Payment Architecture

```mermaid
graph TD
    USER[User] --> |Global| STRIPE[Stripe Checkout]
    USER --> |India| RAZORPAY[Razorpay Checkout]
    
    STRIPE --> SWH[Stripe Webhook<br/>Signature Verified]
    RAZORPAY --> RWH[Razorpay Webhook<br/>HMAC Verified]
    
    SWH --> OM[Order Manager<br/>Process Payment]
    RWH --> OM
    
    OM --> DB[(Orders Table)]
    OM --> ACCESS[Grant Access<br/>Publication / Product]
    
    style STRIPE fill:#6366f1,color:#fff
    style RAZORPAY fill:#3b82f6,color:#fff
```

### Payment Use Cases

| Use Case | Provider | Flow | Model |
|:--|:--|:--|:--|
| **Paid subscription** | Stripe/Razorpay | Checkout → Webhook → Subscriber update | Recurring |
| **Digital product** | Stripe/Razorpay | Checkout → Webhook → Order creation | One-time |
| **Mentorship session** | Stripe/Razorpay | Book → Pay → Session confirmed | One-time |
| **Group program** | Stripe/Razorpay | Enroll → Pay → Enrollment confirmed | One-time |
| **Mentorship plan** | Stripe/Razorpay | Subscribe → Pay → Plan subscription | Recurring |
| **Creator payout** | Stripe Connect / Manual | Payout request → Process → Transfer | On-demand |

### Webhook Verification

```typescript
// Stripe webhook verification
import Stripe from "stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;
  
  const event = stripe.webhooks.constructEvent(
    body,
    sig,
    process.env.STRIPE_WEBHOOK_SECRET!
  );
  
  switch (event.type) {
    case "checkout.session.completed":
      await handleCheckoutComplete(event.data.object);
      break;
    case "customer.subscription.updated":
      await handleSubscriptionUpdate(event.data.object);
      break;
  }
  
  return NextResponse.json({ received: true });
}
```

---

## 6. Storage — Supabase

### Storage Buckets

| Bucket | Content | Access | Max Size |
|:--|:--|:--|:--|
| `post-images` | Images in newsletter content | Public (CDN) | 10MB |
| `avatars` | User profile pictures | Public | 5MB |
| `logos` | Publication logos and covers | Public | 5MB |

### Upload Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant API as Next.js API
    participant SP as Supabase Storage
    participant CDN as Supabase CDN
    
    C->>API: POST /api/upload (multipart)
    API->>API: Validate file type + size
    API->>SP: Upload to bucket
    SP-->>API: Public URL
    API-->>C: { url: "https://...supabase.co/storage/..." }
    
    Note over C,CDN: Later, when displaying
    C->>CDN: GET image URL
    CDN-->>C: Cached image response
```

### Upload Configuration

```typescript
// lib/supabase.ts
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function uploadImage(file: File, bucket: string, path: string) {
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });
  
  if (error) throw error;
  
  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path);
  
  return publicUrl;
}
```

---

## 7. OAuth — Google & GitHub

### OAuth Flow

```mermaid
sequenceDiagram
    participant U as User
    participant LS as Letterstack
    participant P as OAuth Provider<br/>(Google/GitHub)
    
    U->>LS: Click "Sign in with Google"
    LS->>P: Redirect to authorization URL
    P->>U: Show consent screen
    U->>P: Grant permission
    P->>LS: Callback with authorization code
    LS->>P: Exchange code for tokens
    P-->>LS: Access token + user info
    LS->>LS: Upsert User + Account in DB
    LS->>U: Set session cookie, redirect to /dashboard
```

### Provider Configuration

| Provider | Scopes | Data Retrieved |
|:--|:--|:--|
| **Google** | `openid email profile` | Name, email, avatar |
| **GitHub** | `read:user user:email` | Name, email, avatar, username |

### Account Linking

| Scenario | Behavior |
|:--|:--|
| New Google user | Create User + Account; redirect to onboarding |
| Existing email (Google) | Link Google Account to existing User |
| Existing email (Credentials) | Allow adding Google Account to same User |
| Multiple providers | One User, multiple Account records |

---

## 8. Queue — BullMQ + Redis

### Queue Architecture

```mermaid
graph LR
    subgraph "API Process"
        API[Route Handler]
        API --> |add job| Q[BullMQ Queue]
    end
    
    subgraph "Redis"
        Q --> RD[(Redis 7)]
    end
    
    subgraph "Worker Process"
        RD --> W[BullMQ Worker]
        W --> RE[Resend API]
    end
    
    style Q fill:#f59e0b,color:#fff
    style RD fill:#ef4444,color:#fff
    style W fill:#22c55e,color:#fff
```

### Queue Types

| Queue | Purpose | Concurrency | Retry |
|:--|:--|:--|:--|
| `email-campaign` | Bulk email sending | 3 | 3 attempts, exponential backoff |
| `email-transactional` | Verification, welcome emails | 5 | 3 attempts |
| `ai-summary` (future) | Generate QuickRead summaries | 2 | 2 attempts |
| `webhook-delivery` (future) | Outbound webhooks | 5 | 5 attempts |

### Dead Letter Queue

| Behavior | Configuration |
|:--|:--|
| **Max retries** | 3 (campaigns), 5 (transactional) |
| **Backoff** | Exponential: 1s → 2s → 4s |
| **DLQ** | Failed jobs moved to `*-dlq` queue |
| **Alerting** | Log WARN on DLQ entries |
| **Manual retry** | Admin can requeue DLQ jobs (future) |

---

## 9. Webhook Architecture

### Inbound Webhooks

| Source | Endpoint | Verification | Events |
|:--|:--|:--|:--|
| **Stripe** | `/api/webhooks/stripe` | `stripe.webhooks.constructEvent()` | `checkout.session.completed`, `customer.subscription.updated/deleted` |
| **Razorpay** | `/api/webhooks/razorpay` | HMAC-SHA256 signature | `payment.captured`, `payment.failed`, `subscription.activated` |
| **Resend** | `/api/webhooks/resend` | Webhook secret header | `email.delivered`, `email.bounced`, `email.complained` |

### Webhook Security

| Practice | Implementation |
|:--|:--|
| **Signature verification** | Every webhook verified before processing |
| **Idempotency** | Event ID stored; deduplicate on replay |
| **Raw body** | Stripe requires raw body for signature check |
| **Immediate ACK** | Return 200 quickly; process asynchronously if needed |
| **Secret rotation** | Webhook secrets stored in env vars; rotatable |

### Outbound Webhooks (Future)

| Event | Payload | Use Case |
|:--|:--|:--|
| `post.published` | Post metadata + URL | External integrations |
| `subscriber.new` | Subscriber email + source | CRM sync |
| `payment.received` | Amount + customer | Accounting |

---

## 10. Resilience Patterns

### Circuit Breaker (Conceptual)

| Pattern | Applied To | Strategy |
|:--|:--|:--|
| **Retry** | Resend API, AI providers | 3 retries, exponential backoff |
| **Timeout** | All external HTTP calls | 30s default, 60s for AI |
| **Fallback** | AI provider down | Try next provider in chain |
| **Queue** | Email campaigns, heavy operations | BullMQ defers load |
| **Rate limiting** | AI calls per user | 20 req/hour budget |
| **Graceful degradation** | AI features unavailable | Disable AI buttons; core features unaffected |

### Error Handling Per Integration

| Service | Error | Response |
|:--|:--|:--|
| **OpenAI** | 429 Rate Limited | Retry after `Retry-After` header |
| **OpenAI** | 500 Server Error | Retry 3x, then return error to user |
| **Resend** | Bounce | Mark subscriber BOUNCED |
| **Resend** | Complaint | Mark subscriber COMPLAINED; stop sending |
| **Stripe** | Webhook validation fail | Return 400; log warning |
| **Supabase** | Upload fail | Return error; user can retry |
| **Redis** | Connection lost | BullMQ auto-reconnects; API degrades |

### Dependency Health Matrix

| Dependency | If Down | Impact | Recovery |
|:--|:--|:--|:--|
| **PostgreSQL** | App crashes | Full outage | Restart container |
| **Redis** | Queue stalls, cache miss | Degraded (no campaigns, cache) | Auto-reconnect |
| **Resend** | Emails queued but not sent | No email delivery | Retry from queue |
| **Stripe** | Payments fail | No purchases | Stripe status → retry |
| **OpenAI** | AI features disabled | Writing assistant unavailable | Try alt provider |
| **Supabase** | Uploads fail | No image uploads | Retry with backoff |

---

## 11. Cross-References

| Document | Relevance |
|:--|:--|
| **03 System Architecture** | Integration points in C4 diagrams |
| **04 Database Design** | Models for payments, email, AI, social |
| **05 API Design** | API routes that call external services |
| **07 Infrastructure** | Docker networking, environment variables |
| **08 Security Architecture** | Webhook verification, token encryption |
| **13 Technical Flow Diagrams** | Sequence diagrams for payment + email flows |
| **18 AI Agent Architecture** | Detailed AI provider integration |

---

*Generated: 2026-02-24 | Letterstack v0.1.0 | 9 External Integrations*
