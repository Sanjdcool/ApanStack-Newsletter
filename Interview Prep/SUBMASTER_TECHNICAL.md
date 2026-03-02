# Sub-Master: Technical Architecture

> **Interview Prep - Deep Dive into System Design & Technical Decisions**
> 
> *Parent Document: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*

---

## 📋 Quick Reference

Use this document when asked about:
- System architecture and design
- Technology choices and trade-offs
- Scalability and performance
- Database design
- AI/ML implementation
- Infrastructure and DevOps

---

## 🏗️ System Architecture

### High-Level Architecture

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                              LETTERSTACK ARCHITECTURE                            │
├──────────────────────────────────────────────────────────────────────────────────┤
│                                                                                  │
│    CLIENTS                        │           SERVICES                           │
│    ───────                        │           ────────                           │
│  ┌─────────────┐                  │     ┌─────────────────────┐                 │
│  │   Web App   │◄─────────────────┼────▶│    Next.js App      │                 │
│  │  (Next.js)  │                  │     │    (SSR + API)      │                 │
│  └─────────────┘                  │     └──────────┬──────────┘                 │
│                                   │                │                             │
│  ┌─────────────┐                  │     ┌──────────▼──────────┐                 │
│  │   Mobile    │◄─────────────────┼────▶│    API Routes       │                 │
│  │   (PWA)     │                  │     │   /api/*            │                 │
│  └─────────────┘                  │     └──────────┬──────────┘                 │
│                                   │                │                             │
│                                   │     ┌──────────▼──────────┐                 │
│                                   │     │   Prisma ORM        │                 │
│                                   │     │   (Type-safe DB)    │                 │
│                                   │     └──────────┬──────────┘                 │
│                                   │                │                             │
├───────────────────────────────────┼────────────────┼─────────────────────────────┤
│                                   │                │                             │
│    DATA LAYER                     │     ┌──────────▼──────────┐                 │
│    ──────────                     │     │   PostgreSQL        │                 │
│                                   │     │   (Azure Flexible)  │                 │
│  ┌─────────────┐                  │     └─────────────────────┘                 │
│  │   Redis     │◄─────Session─────┤                                             │
│  │  (Caching)  │                  │     ┌─────────────────────┐                 │
│  └─────────────┘                  │     │   Azure Blob        │                 │
│                                   │     │   (File Storage)    │                 │
│                                   │     └─────────────────────┘                 │
│                                   │                                              │
├───────────────────────────────────┼──────────────────────────────────────────────┤
│                                   │                                              │
│    EXTERNAL SERVICES              │     ┌─────────────────────┐                 │
│    ─────────────────              │     │   Azure OpenAI      │                 │
│                                   │     │   (AI Services)     │                 │
│  ┌─────────────┐                  │     └─────────────────────┘                 │
│  │   Resend    │◄────Email────────┤                                             │
│  │   (Email)   │                  │     ┌─────────────────────┐                 │
│  └─────────────┘                  │     │   Vercel Cron       │                 │
│                                   │     │   (Background Jobs) │                 │
│  ┌─────────────┐                  │     └─────────────────────┘                 │
│  │   OAuth     │◄────Auth─────────┤                                             │
│  │  Providers  │                  │                                              │
│  └─────────────┘                  │                                              │
│                                   │                                              │
└──────────────────────────────────────────────────────────────────────────────────┘
```

### Request Flow

```
User Request → Vercel Edge → Next.js API Route → Prisma → PostgreSQL
                   ↓
              (Cache Check)
                   ↓
              Response with SSR/ISR HTML or JSON
```

---

## 💾 Database Design

### Core Schema Overview

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│      User       │     │    Newspaper    │     │      Post       │
├─────────────────┤     ├─────────────────┤     ├─────────────────┤
│ id              │     │ id              │     │ id              │
│ email           │     │ name            │     │ title           │
│ name            │◄───▶│ slug            │◄───▶│ content         │
│ image           │     │ description     │     │ slug            │
│ readingMode     │     │ ownerId     ────┼─────│ authorId        │
│ preferences     │     │ subscriberCount │     │ newspaperId     │
└────────┬────────┘     └─────────────────┘     │ aiSummary       │
         │                                       │ aiTags          │
         │       ┌─────────────────┐            │ status          │
         ├──────▶│  Subscription   │            └─────────────────┘
         │       ├─────────────────┤
         │       │ userId          │
         │       │ newspaperId     │
         │       │ createdAt       │
         │       └─────────────────┘
         │
         │       ┌─────────────────┐
         └──────▶│  ReadingLog     │
                 ├─────────────────┤
                 │ userId          │
                 │ postId          │
                 │ duration        │
                 │ readAt          │
                 └─────────────────┘
```

### Key Design Decisions

#### 1. Soft Deletes
```prisma
model Post {
  deletedAt DateTime?  // null = active, timestamp = deleted
}
```
**Why**: Allows recovery, maintains referential integrity for analytics.

#### 2. JSON Fields for Flexibility
```prisma
model Post {
  aiTags      String[]   // PostgreSQL array
  aiSummary   String?    @db.Text  // JSON string for complex data
  preferences Json?      // Flexible user preferences
}
```
**Why**: AI-generated content varies; schema flexibility reduces migrations.

#### 3. Indexes for Performance
```prisma
model Post {
  @@index([newspaperId, publishedAt])  // Feed queries
  @@index([authorId, status])          // Author dashboard
  @@index([aiTags])                    // Tag filtering
}
```

### Database Scaling Strategy

| Stage | Users | Strategy |
|-------|-------|----------|
| MVP | <10K | Single PostgreSQL instance |
| Growth | 10K-100K | Read replicas, connection pooling |
| Scale | 100K-1M | Horizontal sharding by user_id |
| Enterprise | 1M+ | Multi-region, specialized services |

---

## 🤖 AI Architecture

### Multi-Provider Abstraction

```typescript
// lib/services/ai-provider.ts

interface AIProvider {
  name: string;
  sendMessage(messages: Message[], options: AIOptions): Promise<AIResponse>;
}

class AIService {
  private providers: Map<string, AIProvider>;
  
  constructor() {
    this.providers = new Map([
      ['azure', new AzureOpenAIProvider()],
      ['openai', new OpenAIProvider()],
      ['gemini', new GeminiProvider()],
      ['claude', new ClaudeProvider()],
      ['ollama', new OllamaProvider()],
    ]);
  }
  
  async sendMessage(userId: string, messages: Message[]): Promise<AIResponse> {
    const config = await this.getUserConfig(userId);
    const provider = this.providers.get(config.provider) || this.defaultProvider;
    return provider.sendMessage(messages, config.options);
  }
}
```

**Why This Design**:
- **BYOK Support**: Users can use their own API keys
- **Cost Optimization**: Different providers for different tasks
- **Vendor Independence**: Not locked to one provider
- **Fallback Handling**: Automatic failover between providers

### AI Pipeline

```
New Post Created
       │
       ▼
┌──────────────────┐
│  Queue for AI    │
│  Processing      │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐     ┌──────────────────┐
│  Generate        │────▶│  Extract Tags    │
│  Summary         │     │  (Classification)│
└────────┬─────────┘     └────────┬─────────┘
         │                        │
         ▼                        ▼
┌──────────────────┐     ┌──────────────────┐
│  Extract         │     │  Generate        │
│  Highlights      │     │  Embeddings      │
└────────┬─────────┘     └────────┬─────────┘
         │                        │
         └────────────┬───────────┘
                      ▼
              ┌──────────────────┐
              │  Update Post     │
              │  in Database     │
              └──────────────────┘
```

---

## 🔒 Security Architecture

### Authentication Flow

```
User clicks "Sign In with Google"
         │
         ▼
┌──────────────────┐
│  NextAuth.js     │
│  Redirect to     │
│  Google OAuth    │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Google verifies │
│  credentials     │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Callback with   │
│  access token    │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Create/update   │
│  user in DB      │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│  Set secure      │
│  session cookie  │
└──────────────────┘
```

### API Security Layers

```typescript
// Middleware chain for API routes

async function handler(req: NextApiRequest) {
  // 1. Rate limiting
  await rateLimit(req);
  
  // 2. CSRF validation
  validateCsrfToken(req);
  
  // 3. Authentication
  const session = await getServerSession(req);
  if (!session) throw new UnauthorizedError();
  
  // 4. Authorization
  await checkPermissions(session.user, resource);
  
  // 5. Input validation
  const data = validateInput(req.body, schema);
  
  // 6. Business logic
  return processRequest(data);
}
```

### API Key Encryption (BYOK)

```typescript
// lib/services/encryption.ts

import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex');

export function encrypt(text: string): string {
  const iv = randomBytes(16);
  const cipher = createCipheriv(ALGORITHM, KEY, iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
}

export function decrypt(encrypted: string): string {
  const [ivHex, authTagHex, data] = encrypted.split(':');
  
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  
  const decipher = createDecipheriv(ALGORITHM, KEY, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(data, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}
```

---

## ⚡ Performance Optimizations

### Caching Strategy

| Layer | Technology | TTL | Use Case |
|-------|------------|-----|----------|
| CDN | Vercel Edge | 1h | Static assets, public pages |
| API | ISR | 5m | Explore page, popular content |
| Database | Prisma Query Cache | 30s | Repeated queries |
| Session | Redis | 24h | User sessions |

### Query Optimization Examples

```typescript
// ❌ Bad: N+1 Problem
const posts = await prisma.post.findMany();
for (const post of posts) {
  const author = await prisma.user.findUnique({ where: { id: post.authorId } });
}

// ✅ Good: Eager loading
const posts = await prisma.post.findMany({
  include: { author: true },
});
```

```typescript
// ❌ Bad: Fetching unnecessary data
const users = await prisma.user.findMany();

// ✅ Good: Select only needed fields
const users = await prisma.user.findMany({
  select: { id: true, name: true, image: true },
});
```

### Frontend Performance

```typescript
// Dynamic imports for code splitting
const AudioPlayer = dynamic(() => import('./AudioPlayer'), {
  loading: () => <Skeleton />,
  ssr: false,
});

// Image optimization
<Image
  src={author.image}
  alt={author.name}
  width={40}
  height={40}
  placeholder="blur"
  blurDataURL={BLUR_DATA_URL}
/>
```

---

## 🔄 Background Jobs Architecture

### Job Types

| Job | Frequency | Technology |
|-----|-----------|------------|
| Process AI Summaries | Every 5 min | Vercel Cron |
| Send Digest Emails | Daily 8 AM | Vercel Cron |
| Fetch RSS Jobs | Every 15 min | Vercel Cron |
| AI Job Matching | Daily | Vercel Cron |
| Cleanup Old Data | Weekly | Vercel Cron |

### Cron Implementation

```typescript
// vercel.json
{
  "crons": [
    { "path": "/api/cron/process-summaries", "schedule": "*/5 * * * *" },
    { "path": "/api/cron/send-digests", "schedule": "0 8 * * *" },
    { "path": "/api/cron/fetch-jobs", "schedule": "*/15 * * * *" }
  ]
}
```

```typescript
// app/api/cron/process-summaries/route.ts
export async function GET(request: Request) {
  // Verify cron secret
  const auth = request.headers.get('authorization');
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  // Process pending posts
  const result = await processPendingSummaries(20);
  
  return Response.json({ success: true, ...result });
}
```

---

## 📈 Scalability Considerations

### Current Architecture (MVP)
- Single Vercel deployment
- Single PostgreSQL instance
- Suitable for <50K users

### Growth Architecture (100K+ users)
```
┌─────────────────────────────────────────────────────────────────┐
│                        LOAD BALANCER                            │
│                     (Vercel Edge Network)                       │
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              │               │               │
              ▼               ▼               ▼
        ┌──────────┐   ┌──────────┐   ┌──────────┐
        │ Region 1 │   │ Region 2 │   │ Region 3 │
        │  (US)    │   │  (EU)    │   │ (APAC)   │
        └────┬─────┘   └────┬─────┘   └────┬─────┘
             │              │              │
             └──────────────┼──────────────┘
                            │
                            ▼
                    ┌──────────────┐
                    │   Primary    │
                    │   Database   │
                    │  (US-East)   │
                    └──────┬───────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │ Read     │ │ Read     │ │ Read     │
        │ Replica  │ │ Replica  │ │ Replica  │
        │ (EU)     │ │ (APAC)   │ │ (US)     │
        └──────────┘ └──────────┘ └──────────┘
```

### Potential Bottlenecks & Solutions

| Bottleneck | Solution |
|------------|----------|
| Database connections | PgBouncer connection pooling |
| AI API rate limits | Queue with backoff, multiple providers |
| Email sending limits | Batch processing, multiple providers |
| Large file uploads | Direct-to-blob signed URLs |
| Complex queries | Materialized views, denormalization |

---

## 🎤 Interview Questions & Answers

### Q: "Why Next.js over other frameworks?"

> "We chose Next.js for several reasons:
> 
> 1. **SEO**: Newsletter content must be indexable. SSR/SSG gives us that.
> 2. **Developer Experience**: File-based routing, API routes, TypeScript support.
> 3. **Performance**: Automatic code splitting, image optimization, edge caching.
> 4. **Ecosystem**: Great compatibility with Prisma, NextAuth, Tailwind.
> 5. **Deployment**: Vercel provides zero-config deployment with edge caching.
> 
> We considered Remix and Nuxt but Next.js had the best balance of features and ecosystem maturity."

### Q: "How do you handle database migrations?"

> "We use Prisma Migrate for schema changes:
> 
> 1. **Development**: `prisma migrate dev` for local changes
> 2. **Staging**: Deploy and test migrations before production
> 3. **Production**: `prisma migrate deploy` during CI/CD
> 
> We follow these principles:
> - Never delete columns without a deprecation period
> - Add new columns as nullable first
> - Use feature flags when changing data format
> - Keep migrations small and incremental"

### Q: "How would you scale the AI pipeline?"

> "Our current approach handles moderate scale. At larger scale:
> 
> 1. **Queue System**: Replace sync processing with a proper queue (SQS/Redis)
> 2. **Worker Pool**: Dedicated workers for AI processing
> 3. **Batch Processing**: Group similar requests to reduce API calls
> 4. **Caching**: Cache common summaries (popular newsletters)
> 5. **Provider Distribution**: Route to different AI providers based on load
> 
> We've designed the AI abstraction layer to support this evolution."

---

## 🔗 Related Documents

- [AZURE_DEPLOYMENT_GUIDE.md](./AZURE_DEPLOYMENT_GUIDE.md) - Infrastructure setup
- [AZURE_AI_FOUNDRY_SETUP.md](./AZURE_AI_FOUNDRY_SETUP.md) - AI services configuration
- [JOB_AGGREGATION_ROADMAP.md](./JOB_AGGREGATION_ROADMAP.md) - Job features technical design

---

*Sub-Master: Technical Architecture v1.0*
*Parent: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*
