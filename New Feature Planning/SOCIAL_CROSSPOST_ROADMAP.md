# Social Media Cross-Posting Roadmap

> **Feature: Auto-publish posts to LinkedIn, Instagram, WhatsApp Channels, X (Twitter), and more**
>
> This roadmap provides step-by-step implementation guide for building social media cross-posting feature in Letterstack.

---

## 📋 Table of Contents

1. [Feature Overview](#feature-overview)
2. [Architecture Design](#architecture-design)
3. [Phase 1: Foundation](#phase-1-foundation)
4. [Phase 2: Platform Integrations](#phase-2-platform-integrations)
5. [Phase 3: Publishing Engine](#phase-3-publishing-engine)
6. [Phase 4: Analytics & Optimization](#phase-4-analytics--optimization)
7. [Database Schema](#database-schema)
8. [API Specifications](#api-specifications)

**Platform-Specific Guides:**
- [SOCIAL_LINKEDIN.md](./SOCIAL_LINKEDIN.md) - LinkedIn API Integration
- [SOCIAL_INSTAGRAM.md](./SOCIAL_INSTAGRAM.md) - Instagram/Meta API Integration
- [SOCIAL_WHATSAPP.md](./SOCIAL_WHATSAPP.md) - WhatsApp Channels Integration
- [SOCIAL_X_TWITTER.md](./SOCIAL_X_TWITTER.md) - X (Twitter) Integration
- [SOCIAL_GOOGLE_BUSINESS.md](./SOCIAL_GOOGLE_BUSINESS.md) - Google Business Profile
- [SOCIAL_FACEBOOK.md](./SOCIAL_FACEBOOK.md) - Facebook Pages Integration
- [SOCIAL_ANALYTICS.md](./SOCIAL_ANALYTICS.md) - Analytics Dashboard & Reporting

---

## 🎯 Feature Overview

### What We're Building

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     CROSS-POSTING FEATURE                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  USER WRITES POST IN LETTERSTACK                                            │
│                │                                                            │
│                ▼                                                            │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                     POST EDITOR                                       │ │
│  │  • Write newsletter/article                                          │ │
│  │  • AI generates social snippets                                       │ │
│  │  • Preview for each platform                                          │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                │                                                            │
│                ▼                                                            │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                     PUBLISHING OPTIONS                                │ │
│  │                                                                        │ │
│  │  ☑ LinkedIn     ☑ Instagram    ☐ WhatsApp     ☑ X (Twitter)         │ │
│  │                                                                        │ │
│  │  [Publish Now]  [Schedule]  [Preview All]                            │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                │                                                            │
│                ▼                                                            │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                     CROSS-POSTING ENGINE                              │ │
│  │  • Format content per platform                                        │ │
│  │  • Handle rate limits                                                 │ │
│  │  • Retry on failures                                                  │ │
│  │  • Track analytics                                                    │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                │                                                            │
│        ┌───────┼───────┬───────────┬───────────┐                          │
│        ▼       ▼       ▼           ▼           ▼                          │
│   ┌────────┐┌────────┐┌────────┐┌────────┐┌────────┐                     │
│   │LinkedIn││Instagram││WhatsApp││X/Twitter││ Google │                     │
│   └────────┘└────────┘└────────┘└────────┘└────────┘                     │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Supported Platforms

| Platform | Content Types | API Access | Difficulty |
|----------|---------------|------------|------------|
| **LinkedIn** | Text, Images, Articles, Documents | OAuth 2.0 | Medium |
| **Instagram** | Images, Carousels, Reels | Meta Graph API | High |
| **WhatsApp Channels** | Text, Images, Links | WhatsApp Business API | Medium |
| **X (Twitter)** | Text, Images, Threads | OAuth 2.0 | Medium |
| **Google Business** | Posts, Updates | Google My Business API | Low |
| **Facebook** | Posts, Images, Links | Meta Graph API | Medium |

### User Stories

```
AS A creator,
I WANT to publish my newsletter to social media automatically,
SO THAT I can reach my audience on multiple platforms without manual work.

AS A creator,
I WANT AI to generate platform-specific snippets,
SO THAT my content is optimized for each platform's format.

AS A creator,
I WANT to schedule my social posts,
SO THAT they go out at optimal times for engagement.

AS A creator,
I WANT to see analytics across all platforms,
SO THAT I can understand which platforms drive the most traffic.
```

---

## 🏗️ Architecture Design

### System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     CROSS-POSTING ARCHITECTURE                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  FRONTEND (Next.js)                                                         │
│  ──────────────────                                                         │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │ Social Accounts Settings │ Publishing UI │ Analytics Dashboard         ││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                    │                                        │
│                                    ▼                                        │
│  API LAYER                                                                  │
│  ─────────                                                                  │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │ /api/social/connect    │ OAuth connection management                   ││
│  │ /api/social/publish    │ Publish to platforms                          ││
│  │ /api/social/schedule   │ Schedule posts                                ││
│  │ /api/social/analytics  │ Fetch cross-platform analytics               ││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                    │                                        │
│                                    ▼                                        │
│  SERVICES LAYER                                                              │
│  ──────────────                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │                                                                         ││
│  │  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐    ││
│  │  │ Social Account  │    │   Publishing    │    │   AI Content    │    ││
│  │  │    Service      │    │    Service      │    │   Generator     │    ││
│  │  └─────────────────┘    └─────────────────┘    └─────────────────┘    ││
│  │                                                                         ││
│  │  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐    ││
│  │  │   Scheduler     │    │   Analytics     │    │   Rate Limit    │    ││
│  │  │   Service       │    │    Service      │    │   Manager       │    ││
│  │  └─────────────────┘    └─────────────────┘    └─────────────────┘    ││
│  │                                                                         ││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                    │                                        │
│                                    ▼                                        │
│  PLATFORM ADAPTERS                                                           │
│  ─────────────────                                                           │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐     ││
│  │ │ LinkedIn │ │Instagram │ │ WhatsApp │ │ X/Twitter│ │ Facebook │     ││
│  │ │ Adapter  │ │ Adapter  │ │ Adapter  │ │ Adapter  │ │ Adapter  │     ││
│  │ └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘     ││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                    │                                        │
│                                    ▼                                        │
│  EXTERNAL APIS                                                              │
│  ─────────────                                                              │
│  LinkedIn API │ Meta Graph API │ WhatsApp Business │ X API v2              │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Technology Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Queue System** | BullMQ + Redis | Async job processing, scheduling |
| **OAuth** | NextAuth.js | OAuth flow management |
| **Image Processing** | Sharp | Resize images per platform |
| **AI Generation** | Azure OpenAI | Generate platform-specific snippets |
| **Scheduling** | node-cron + DB | Scheduled publishing |
| **Token Storage** | Azure Key Vault | Secure token storage |

---

## 📋 Phase 1: Foundation (Week 1-2)

### 1.1 Database Schema Setup

```prisma
// Add to schema.prisma

// Connected social accounts
model SocialAccount {
  id                String   @id @default(cuid())
  userId            String
  user              User     @relation(fields: [userId], references: [id])
  
  platform          SocialPlatform
  platformUserId    String            // User ID on the platform
  platformUsername  String?           // Display name
  profileUrl        String?
  profileImage      String?
  
  // OAuth tokens (encrypted)
  accessToken       String            // Encrypted
  refreshToken      String?           // Encrypted
  tokenExpiresAt    DateTime?
  
  // Platform-specific data
  pageId            String?           // For FB pages, LinkedIn pages
  channelId         String?           // For WhatsApp channels
  
  // Status
  isActive          Boolean  @default(true)
  lastUsedAt        DateTime?
  lastError         String?
  
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  // Relations
  publications      SocialPublication[]
  
  @@unique([userId, platform, platformUserId])
  @@index([userId])
}

// Published posts tracking
model SocialPublication {
  id                String   @id @default(cuid())
  postId            String
  post              Post     @relation(fields: [postId], references: [id])
  socialAccountId   String
  socialAccount     SocialAccount @relation(fields: [socialAccountId], references: [id])
  
  // Content
  content           String   @db.Text
  mediaUrls         String[] // Images/videos attached
  linkUrl           String?  // Link to original post
  
  // Platform response
  platformPostId    String?  // ID of post on platform
  platformPostUrl   String?  // URL to view post
  
  // Status
  status            PublishStatus @default(PENDING)
  scheduledFor      DateTime?
  publishedAt       DateTime?
  errorMessage      String?
  retryCount        Int      @default(0)
  
  // Analytics
  impressions       Int      @default(0)
  engagements       Int      @default(0)
  clicks            Int      @default(0)
  lastSyncedAt      DateTime?
  
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  
  @@index([postId])
  @@index([status, scheduledFor])
}

enum SocialPlatform {
  LINKEDIN
  INSTAGRAM
  FACEBOOK
  TWITTER
  WHATSAPP
  GOOGLE_BUSINESS
}

enum PublishStatus {
  PENDING
  SCHEDULED
  PUBLISHING
  PUBLISHED
  FAILED
  CANCELLED
}
```

### 1.2 Folder Structure

```
lib/
├── social/
│   ├── index.ts                    # Main exports
│   ├── types.ts                    # Type definitions
│   ├── social-account-service.ts   # Account management
│   ├── publishing-service.ts       # Publishing logic
│   ├── scheduler-service.ts        # Scheduling
│   ├── analytics-service.ts        # Analytics aggregation
│   ├── content-generator.ts        # AI content generation
│   ├── rate-limiter.ts             # Rate limit handling
│   │
│   └── adapters/
│       ├── base-adapter.ts         # Abstract base class
│       ├── linkedin-adapter.ts
│       ├── instagram-adapter.ts
│       ├── twitter-adapter.ts
│       ├── whatsapp-adapter.ts
│       └── facebook-adapter.ts

app/
├── api/
│   └── social/
│       ├── connect/
│       │   └── [platform]/
│       │       └── route.ts        # OAuth initiation
│       ├── callback/
│       │   └── [platform]/
│       │       └── route.ts        # OAuth callback
│       ├── accounts/
│       │   └── route.ts            # List/manage accounts
│       ├── publish/
│       │   └── route.ts            # Publish to platforms
│       ├── schedule/
│       │   └── route.ts            # Schedule posts
│       └── analytics/
│           └── route.ts            # Get analytics
│
├── (dashboard)/
│   └── settings/
│       └── social/
│           └── page.tsx            # Social accounts settings
│
│   └── post/
│       └── [id]/
│           └── publish/
│               └── page.tsx        # Publishing interface
```

### 1.3 Base Adapter Pattern

```typescript
// lib/social/adapters/base-adapter.ts

export interface PublishRequest {
  content: string;
  imageUrls?: string[];
  linkUrl?: string;
  linkTitle?: string;
  linkDescription?: string;
}

export interface PublishResponse {
  success: boolean;
  platformPostId?: string;
  platformPostUrl?: string;
  error?: string;
}

export interface PlatformConfig {
  maxTextLength: number;
  supportsImages: boolean;
  maxImages: number;
  supportsLinks: boolean;
  supportsDocuments: boolean;
  supportsScheduling: boolean;
}

export abstract class SocialAdapter {
  protected account: SocialAccount;
  
  constructor(account: SocialAccount) {
    this.account = account;
  }
  
  // Must be implemented by each platform
  abstract get config(): PlatformConfig;
  abstract publish(request: PublishRequest): Promise<PublishResponse>;
  abstract refreshTokenIfNeeded(): Promise<void>;
  abstract getAnalytics(postId: string): Promise<AnalyticsData>;
  abstract validateContent(content: string): ValidationResult;
  
  // Shared utilities
  protected truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength - 3) + '...';
  }
  
  protected async uploadImage(imageUrl: string): Promise<string> {
    // Download and re-upload to platform
    // Implementation depends on platform
    throw new Error('Not implemented');
  }
}
```

### 1.4 Environment Variables

```env
# Add to .env

# LinkedIn
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret

# Meta (Instagram, Facebook, WhatsApp)
META_APP_ID=your_meta_app_id
META_APP_SECRET=your_meta_app_secret

# X (Twitter)
TWITTER_CLIENT_ID=your_twitter_client_id
TWITTER_CLIENT_SECRET=your_twitter_client_secret
TWITTER_BEARER_TOKEN=your_twitter_bearer_token

# WhatsApp Business
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_ACCESS_TOKEN=your_access_token

# Redis for job queue
REDIS_URL=redis://localhost:6379

# Encryption key for tokens
SOCIAL_TOKEN_ENCRYPTION_KEY=your_32_byte_key
```

---

## 📋 Phase 2: Platform Integrations (Week 3-5)

### Implementation Order

```
WEEK 3: LinkedIn Integration
─────────────────────────────
├── OAuth flow
├── Post to personal profile
├── Post to company page
├── Image uploads
└── Analytics fetch

WEEK 4: X (Twitter) + Instagram
────────────────────────────────
├── X/Twitter OAuth 2.0
├── Tweet posting
├── Thread creation
├── Instagram OAuth
├── Image posting
└── Carousel creation

WEEK 5: WhatsApp + Facebook
────────────────────────────
├── WhatsApp Business setup
├── Channel messaging
├── Facebook page posting
├── Link previews
└── Testing all platforms
```

### See Platform-Specific Documents

Each platform has its own detailed implementation guide:

| Platform | Document | Key Challenges |
|----------|----------|----------------|
| LinkedIn | [SOCIAL_LINKEDIN.md](./SOCIAL_LINKEDIN.md) | Company page permissions, article posting |
| Instagram | [SOCIAL_INSTAGRAM.md](./SOCIAL_INSTAGRAM.md) | Business account required, image-only |
| WhatsApp | [SOCIAL_WHATSAPP.md](./SOCIAL_WHATSAPP.md) | Channels API, template messages |
| X/Twitter | [SOCIAL_X_TWITTER.md](./SOCIAL_X_TWITTER.md) | Rate limits, OAuth 2.0 PKCE |

---

## 📋 Phase 3: Publishing Engine (Week 6-7)

### 3.1 AI Content Generation

```typescript
// lib/social/content-generator.ts

import { AIService } from '@/lib/services/ai-provider';

interface GeneratedContent {
  linkedin: string;
  twitter: string;
  instagram: string;
  whatsapp: string;
}

export async function generateSocialContent(
  originalPost: Post,
  userId: string
): Promise<GeneratedContent> {
  const aiService = new AIService();
  
  const prompt = `
You are a social media expert. Convert this newsletter post into platform-specific content.

Original Post:
Title: ${originalPost.title}
Content: ${originalPost.content.substring(0, 2000)}

Generate content for each platform following these rules:

LinkedIn (max 3000 chars):
- Professional tone
- Include insights and takeaways
- Add relevant hashtags (3-5)
- Include call-to-action to read full article

Twitter/X (max 280 chars):
- Engaging hook
- Key insight in one sentence
- 1-2 hashtags
- Link will be added automatically

Instagram (max 2200 chars):
- Engaging caption
- Story-telling style
- 5-10 relevant hashtags at end
- Emoji-friendly

WhatsApp (max 1024 chars):
- Conversational tone
- Key points as bullet list
- Clear call-to-action

Return JSON:
{
  "linkedin": "content here",
  "twitter": "content here",
  "instagram": "content here",
  "whatsapp": "content here"
}
`;

  const response = await aiService.generateContent(userId, prompt);
  return JSON.parse(response);
}
```

### 3.2 Publishing Service

```typescript
// lib/social/publishing-service.ts

import { SocialAdapter } from './adapters/base-adapter';
import { LinkedInAdapter } from './adapters/linkedin-adapter';
import { TwitterAdapter } from './adapters/twitter-adapter';
import { InstagramAdapter } from './adapters/instagram-adapter';
import { WhatsAppAdapter } from './adapters/whatsapp-adapter';

export class PublishingService {
  private getAdapter(account: SocialAccount): SocialAdapter {
    switch (account.platform) {
      case 'LINKEDIN':
        return new LinkedInAdapter(account);
      case 'TWITTER':
        return new TwitterAdapter(account);
      case 'INSTAGRAM':
        return new InstagramAdapter(account);
      case 'WHATSAPP':
        return new WhatsAppAdapter(account);
      default:
        throw new Error(`Unsupported platform: ${account.platform}`);
    }
  }
  
  async publishToMultiplePlatforms(
    post: Post,
    accounts: SocialAccount[],
    contents: Record<string, string>
  ): Promise<PublishResult[]> {
    const results: PublishResult[] = [];
    
    for (const account of accounts) {
      try {
        const adapter = this.getAdapter(account);
        
        // Refresh token if needed
        await adapter.refreshTokenIfNeeded();
        
        // Get platform-specific content
        const content = contents[account.platform.toLowerCase()];
        
        // Validate content
        const validation = adapter.validateContent(content);
        if (!validation.valid) {
          results.push({
            accountId: account.id,
            platform: account.platform,
            success: false,
            error: validation.errors.join(', '),
          });
          continue;
        }
        
        // Publish
        const response = await adapter.publish({
          content,
          linkUrl: `https://letterstack.com/post/${post.id}`,
          linkTitle: post.title,
          imageUrls: post.featuredImage ? [post.featuredImage] : [],
        });
        
        // Record result
        await prisma.socialPublication.create({
          data: {
            postId: post.id,
            socialAccountId: account.id,
            content,
            status: response.success ? 'PUBLISHED' : 'FAILED',
            platformPostId: response.platformPostId,
            platformPostUrl: response.platformPostUrl,
            publishedAt: response.success ? new Date() : null,
            errorMessage: response.error,
          },
        });
        
        results.push({
          accountId: account.id,
          platform: account.platform,
          success: response.success,
          postUrl: response.platformPostUrl,
          error: response.error,
        });
        
      } catch (error) {
        results.push({
          accountId: account.id,
          platform: account.platform,
          success: false,
          error: error.message,
        });
      }
    }
    
    return results;
  }
}
```

### 3.3 Job Queue for Async Publishing

```typescript
// lib/social/queue.ts

import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';

const connection = new Redis(process.env.REDIS_URL);

// Create queue
export const publishQueue = new Queue('social-publish', { connection });

// Add job to queue
export async function queuePublication(
  postId: string,
  accountIds: string[],
  contents: Record<string, string>,
  scheduledFor?: Date
): Promise<string> {
  const job = await publishQueue.add(
    'publish',
    { postId, accountIds, contents },
    {
      delay: scheduledFor ? scheduledFor.getTime() - Date.now() : 0,
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 60000, // 1 minute
      },
    }
  );
  
  return job.id;
}

// Worker to process jobs
export const publishWorker = new Worker(
  'social-publish',
  async (job) => {
    const { postId, accountIds, contents } = job.data;
    
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });
    
    const accounts = await prisma.socialAccount.findMany({
      where: { id: { in: accountIds } },
    });
    
    const publishingService = new PublishingService();
    const results = await publishingService.publishToMultiplePlatforms(
      post,
      accounts,
      contents
    );
    
    // Check if any failed
    const failures = results.filter(r => !r.success);
    if (failures.length > 0) {
      throw new Error(`Failed to publish to: ${failures.map(f => f.platform).join(', ')}`);
    }
    
    return results;
  },
  { connection }
);

// Handle job events
publishWorker.on('completed', async (job) => {
  console.log(`Job ${job.id} completed`);
});

publishWorker.on('failed', async (job, err) => {
  console.error(`Job ${job.id} failed:`, err);
  
  // Update publication status
  const { postId, accountIds } = job.data;
  await prisma.socialPublication.updateMany({
    where: {
      postId,
      socialAccountId: { in: accountIds },
      status: 'PUBLISHING',
    },
    data: {
      status: 'FAILED',
      errorMessage: err.message,
      retryCount: { increment: 1 },
    },
  });
});
```

---

## 📋 Phase 4: Analytics & Optimization (Week 8)

### 4.1 Analytics Aggregation

```typescript
// lib/social/analytics-service.ts

export class AnalyticsService {
  async syncAnalytics(publicationId: string): Promise<void> {
    const publication = await prisma.socialPublication.findUnique({
      where: { id: publicationId },
      include: { socialAccount: true },
    });
    
    if (!publication?.platformPostId) return;
    
    const adapter = this.getAdapter(publication.socialAccount);
    const analytics = await adapter.getAnalytics(publication.platformPostId);
    
    await prisma.socialPublication.update({
      where: { id: publicationId },
      data: {
        impressions: analytics.impressions,
        engagements: analytics.engagements,
        clicks: analytics.clicks,
        lastSyncedAt: new Date(),
      },
    });
  }
  
  async getPostAnalytics(postId: string): Promise<AggregatedAnalytics> {
    const publications = await prisma.socialPublication.findMany({
      where: { postId, status: 'PUBLISHED' },
    });
    
    return {
      totalImpressions: publications.reduce((sum, p) => sum + p.impressions, 0),
      totalEngagements: publications.reduce((sum, p) => sum + p.engagements, 0),
      totalClicks: publications.reduce((sum, p) => sum + p.clicks, 0),
      byPlatform: publications.map(p => ({
        platform: p.socialAccount.platform,
        impressions: p.impressions,
        engagements: p.engagements,
        clicks: p.clicks,
        postUrl: p.platformPostUrl,
      })),
    };
  }
}
```

### 4.2 Scheduling Cron Jobs

```typescript
// lib/social/scheduler.ts

import cron from 'node-cron';

// Sync analytics every hour
cron.schedule('0 * * * *', async () => {
  const recentPublications = await prisma.socialPublication.findMany({
    where: {
      status: 'PUBLISHED',
      publishedAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    },
  });
  
  const analyticsService = new AnalyticsService();
  for (const pub of recentPublications) {
    await analyticsService.syncAnalytics(pub.id);
  }
});

// Process scheduled posts every minute
cron.schedule('* * * * *', async () => {
  const scheduled = await prisma.socialPublication.findMany({
    where: {
      status: 'SCHEDULED',
      scheduledFor: { lte: new Date() },
    },
    include: { post: true, socialAccount: true },
  });
  
  for (const pub of scheduled) {
    await queuePublication(pub.postId, [pub.socialAccountId], {
      [pub.socialAccount.platform.toLowerCase()]: pub.content,
    });
    
    await prisma.socialPublication.update({
      where: { id: pub.id },
      data: { status: 'PUBLISHING' },
    });
  }
});
```

---

## 🖥️ UI Components

### Publishing Interface

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  Publish to Social Media                                             [X]   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Your article: "10 Tips for Better Newsletter Growth"                      │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │  SELECT PLATFORMS                                                     │ │
│  │                                                                        │ │
│  │  ☑ LinkedIn (@yourprofile)                    [Edit Content]          │ │
│  │  ☑ X/Twitter (@yourhandle)                    [Edit Content]          │ │
│  │  ☐ Instagram (@youraccount) - Not connected  [Connect]               │ │
│  │  ☑ WhatsApp Channel (Tech Updates)           [Edit Content]          │ │
│  │                                                                        │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │  PREVIEW: LinkedIn                                      [▾ Switch]    │ │
│  │  ─────────────────────────────────────────────────────────────────── │ │
│  │                                                                        │ │
│  │  📰 10 Tips for Better Newsletter Growth                              │ │
│  │                                                                        │ │
│  │  After helping 100+ creators grow their newsletters, here are the    │ │
│  │  key patterns I've noticed...                                         │ │
│  │                                                                        │ │
│  │  1. Consistency beats perfection                                      │ │
│  │  2. Subject lines are 80% of the battle                              │ │
│  │  ...                                                                   │ │
│  │                                                                        │ │
│  │  Read full article: letterstack.com/p/...                            │ │
│  │                                                                        │ │
│  │  #newsletters #creatoreconomy #growth                                 │ │
│  │                                                                        │ │
│  │  ────────────────────────────────────────────────────                │ │
│  │  ⟲ Regenerate with AI    ✏️ Edit manually                            │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  SCHEDULING                                                                 │
│  ──────────                                                                │
│  ○ Publish now                                                             │
│  ● Schedule for: [Jan 31, 2026 ▾]  [3:00 PM ▾]  [IST ▾]                  │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────│
│                                                                             │
│                        [Cancel]    [Schedule Publishing]                    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## ✅ Implementation Checklist

### Phase 1: Foundation
- [ ] Create database schema
- [ ] Set up folder structure
- [ ] Implement base adapter pattern
- [ ] Set up Redis and BullMQ
- [ ] Create token encryption utilities
- [ ] Build social accounts settings UI

### Phase 2: Platform Integrations
- [ ] LinkedIn OAuth and posting
- [ ] X/Twitter OAuth and posting
- [ ] Instagram OAuth and posting
- [ ] WhatsApp Channels integration
- [ ] Facebook Pages integration (optional)

### Phase 3: Publishing Engine
- [ ] AI content generation
- [ ] Publishing service
- [ ] Job queue implementation
- [ ] Retry logic and error handling
- [ ] Publishing UI

### Phase 4: Analytics
- [ ] Analytics sync per platform
- [ ] Aggregated analytics API
- [ ] Analytics dashboard UI
- [ ] Optimal timing suggestions

---

## 📊 Estimated Timeline

| Phase | Duration | Deliverable |
|-------|----------|-------------|
| Foundation | 2 weeks | Database, architecture, base adapters |
| Platform Integrations | 3 weeks | All 4 platforms working |
| Publishing Engine | 2 weeks | AI generation, scheduling, queue |
| Analytics & Polish | 1 week | Analytics, UI polish |
| **Total** | **8 weeks** | Complete feature |

---

## 🔗 Related Documents

- [SOCIAL_LINKEDIN.md](./SOCIAL_LINKEDIN.md) - LinkedIn integration details
- [SOCIAL_INSTAGRAM.md](./SOCIAL_INSTAGRAM.md) - Instagram/Meta integration
- [SOCIAL_WHATSAPP.md](./SOCIAL_WHATSAPP.md) - WhatsApp Channels guide
- [SOCIAL_X_TWITTER.md](./SOCIAL_X_TWITTER.md) - X/Twitter integration

---

*Last Updated: January 2026*
