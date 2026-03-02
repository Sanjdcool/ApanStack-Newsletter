# Sub-Master: Social Media Cross-Posting

> **Interview preparation for social media integration feature**
>
> *Part of: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*

---

## 📋 Quick Reference

| Aspect | Details |
|--------|---------|
| **Feature** | Auto-publish posts to LinkedIn, Instagram, WhatsApp, X, Facebook, Google Business |
| **Architecture** | Adapter pattern + BullMQ job queue + Redis |
| **Platforms** | 6 social media platforms supported |
| **Key Tech** | OAuth 2.0, Meta Graph API, Platform-specific SDKs |
| **Timeline** | 8 weeks to full implementation |

---

## 🎯 Feature Overview

### What Problem Does It Solve?

```
CREATOR PAIN POINT:
"I write a newsletter, then manually copy-paste to LinkedIn, 
reformat for Twitter, create an image for Instagram, 
share to WhatsApp... It takes hours!"

OUR SOLUTION:
One-click cross-posting with AI-generated platform-optimized content
```

### Value Proposition

| Stakeholder | Benefit |
|-------------|---------|
| **Creators** | Save 2-3 hours per post, consistent branding |
| **Readers** | Discover content on preferred platform |
| **Letterstack** | Increased engagement, platform stickiness |

---

## 🏗️ Technical Architecture

### System Design

```
┌──────────────────────────────────────────────────────────────┐
│                    LETTERSTACK POST                          │
│                          │                                    │
│                          ▼                                    │
│  ┌─────────────────────────────────────────────────────────┐│
│  │                AI CONTENT GENERATOR                      ││
│  │  • Analyze post content                                  ││
│  │  • Generate platform-specific snippets                   ││
│  │  • Optimize hashtags, length, tone                       ││
│  └─────────────────────────────────────────────────────────┘│
│                          │                                    │
│                          ▼                                    │
│  ┌─────────────────────────────────────────────────────────┐│
│  │              PUBLISHING SERVICE                          ││
│  │  • Validate content per platform                         ││
│  │  • Handle rate limits                                    ││
│  │  • Retry on failures                                     ││
│  └─────────────────────────────────────────────────────────┘│
│                          │                                    │
│      ┌───────────┬───────┴───────┬───────────┐              │
│      ▼           ▼               ▼           ▼              │
│  ┌────────┐ ┌────────┐     ┌────────┐ ┌────────┐           │
│  │LinkedIn│ │Instagram│     │WhatsApp│ │X/Twitter│           │
│  │Adapter │ │ Adapter │     │ Adapter│ │ Adapter │           │
│  └────────┘ └────────┘     └────────┘ └────────┘           │
└──────────────────────────────────────────────────────────────┘
```

### Why This Design?

**Adapter Pattern Benefits:**
- **Extensibility**: Add new platforms without changing core logic
- **Isolation**: Platform-specific bugs don't affect others
- **Testability**: Mock individual adapters for testing
- **Maintainability**: Each adapter is self-contained

**Job Queue (BullMQ + Redis) Benefits:**
- **Reliability**: Retry failed posts automatically
- **Scheduling**: Schedule posts for optimal times
- **Rate Limiting**: Respect platform API limits
- **Scalability**: Process posts asynchronously

---

## 🔐 OAuth Implementation

### OAuth 2.0 Flow

```
┌──────┐     ┌────────────┐     ┌─────────────┐
│ User │     │ Letterstack│     │  Platform   │
└──┬───┘     └─────┬──────┘     └──────┬──────┘
   │               │                    │
   │ Connect       │                    │
   │──────────────>│                    │
   │               │                    │
   │               │  Redirect to OAuth │
   │               │───────────────────>│
   │               │                    │
   │               │<───────────────────│
   │               │   Auth code        │
   │               │                    │
   │               │  Exchange for token│
   │               │───────────────────>│
   │               │                    │
   │               │<───────────────────│
   │               │   Access + Refresh │
   │               │   tokens           │
   │               │                    │
   │  Connected!   │                    │
   │<──────────────│                    │
```

### Token Security

| Security Measure | Implementation |
|------------------|----------------|
| **Encryption at Rest** | AES-256-GCM for tokens in database |
| **Secure Storage** | Azure Key Vault for encryption keys |
| **Token Refresh** | Auto-refresh before expiration |
| **Scope Minimization** | Request only required permissions |

---

## 📊 Platform Comparison

| Platform | Max Text | Images | Video | Scheduling | Rate Limit |
|----------|----------|--------|-------|------------|------------|
| **LinkedIn** | 3,000 | 9 | 15 min | Via queue | 100/day |
| **Instagram** | 2,200 | 10 carousel | 90s reels | Native | 25/day |
| **X/Twitter** | 280 | 4 | 2:20 | Via queue | 50K/month |
| **Facebook** | 63,206 | 10 | 4GB | Native | 50/hour |
| **WhatsApp** | 4,096 | 1 | 16MB | Via queue | 80/sec |
| **Google Biz** | 1,500 | 1 | N/A | Via queue | 100/day |

---

## 🧠 AI Content Generation

### How It Works

```typescript
// Prompt engineering for platform-specific content
const systemPrompt = `
You are a social media expert. Convert newsletter content 
into platform-optimized posts.

Rules:
- LinkedIn: Professional, insights-focused, 3-5 hashtags
- Twitter: Punchy hook, key insight, 1-2 hashtags
- Instagram: Story-telling, emoji-friendly, 5-10 hashtags
- WhatsApp: Conversational, bullet points, CTA
`;
```

### Content Optimization

| Platform | Tone | Format | CTA Style |
|----------|------|--------|-----------|
| **LinkedIn** | Professional | Insights + takeaways | "Read more" |
| **Instagram** | Casual/Visual | Story + hashtags | "Link in bio" |
| **X/Twitter** | Punchy/Witty | Hook + thread | "Full article" |
| **WhatsApp** | Conversational | Bullets + emoji | "Tap to read" |

---

## 📈 Analytics Architecture

### Metrics Tracked

```typescript
interface PlatformAnalytics {
  impressions: number;    // How many saw it
  reach: number;          // Unique viewers
  engagements: number;    // Likes + comments + shares
  clicks: number;         // Link clicks
  engagementRate: number; // engagements / impressions %
}
```

### Analytics Flow

```
Platform APIs → Hourly Sync → Database Snapshots → Dashboard
                    │
                    ├── Trend Analysis
                    ├── Viral Detection
                    └── Weekly Reports
```

---

## 💡 Interview Q&A

### Architecture Questions

**Q: Why did you choose the Adapter pattern for platform integrations?**

> The Adapter pattern was perfect because:
> 1. **Each platform has unique APIs** - LinkedIn uses OAuth 2.0, Meta uses Graph API, X uses PKCE
> 2. **Isolation** - A bug in the Instagram adapter doesn't crash Twitter posting
> 3. **Extensibility** - Adding TikTok later means just creating a new adapter
> 4. **Testing** - We can mock individual adapters for unit tests
> 
> Alternative was a monolithic service, but that would be harder to maintain and test.

**Q: How do you handle rate limits across different platforms?**

> We use a multi-layer approach:
> 1. **Per-platform rate limiters** - Track calls per account per platform
> 2. **BullMQ delayed jobs** - If rate limited, retry with exponential backoff
> 3. **Pre-flight checks** - Check remaining quota before publishing
> 4. **Graceful degradation** - If one platform fails, others still publish

**Q: How do you secure OAuth tokens?**

> Defense in depth:
> 1. **Encryption** - AES-256-GCM encryption before storing in database
> 2. **Key Management** - Encryption keys in Azure Key Vault, not env vars
> 3. **Minimal Scopes** - Only request permissions we actually need
> 4. **Token Rotation** - Automatic refresh before expiration
> 5. **Audit Logging** - Track all token access

---

### Scaling Questions

**Q: How would you scale this to 100K users posting simultaneously?**

> 1. **Job Queue Scaling** - Redis Cluster for BullMQ, multiple workers
> 2. **Database** - Read replicas for analytics, partitioning by user
> 3. **Rate Limit Sharing** - Distribute platform limits across users fairly
> 4. **Caching** - Cache platform configs, user preferences
> 5. **Async Everything** - All publishing is async, no blocking requests

**Q: What happens if a platform's API goes down?**

> 1. **Circuit Breaker** - After 5 failures, stop trying for 5 minutes
> 2. **Retry Queue** - Failed posts go to retry queue with backoff
> 3. **User Notification** - Alert user that publishing to X failed
> 4. **Fallback** - Offer to generate content for manual posting
> 5. **Monitoring** - PagerDuty alerts for sustained failures

---

### Product Questions

**Q: How do you prioritize which platforms to support first?**

> Data-driven approach:
> 1. **User Research** - Surveyed 500 creators, 80% wanted LinkedIn + Twitter
> 2. **Market Analysis** - LinkedIn has highest B2B engagement
> 3. **Technical Feasibility** - LinkedIn and Twitter have mature APIs
> 4. **Business Value** - Professional platforms align with our newsletter focus
> 
> Rollout order: LinkedIn → Twitter → Instagram → Facebook → WhatsApp → Google

**Q: How does AI content generation maintain brand voice?**

> 1. **User Preferences** - Store preferred tone, hashtags, CTAs
> 2. **Learning from Edits** - Track when users edit AI suggestions
> 3. **A/B Testing** - Test different prompt variations
> 4. **Feedback Loop** - Users can rate generated content
> 5. **Custom Prompts** - Power users can customize system prompts

---

### Technical Deep Dives

**Q: Walk me through what happens when a user clicks "Publish to All"**

> 1. **Frontend** sends POST to `/api/social/publish` with post ID and selected platforms
> 2. **API validates** user owns the post and has connected accounts
> 3. **AI generates** platform-specific content for each selected platform
> 4. **Job created** in BullMQ for each publication (async)
> 5. **Worker picks up** job, gets adapter for platform
> 6. **Token refresh** if needed, then **publish** via platform API
> 7. **Response stored** - success/failure, platform post URL
> 8. **User notified** via WebSocket or polling
> 9. **Analytics sync** starts tracking impressions

**Q: How do you handle image requirements across platforms?**

> Each platform has different requirements:
> - **Instagram**: Square preferred, max 1080x1080
> - **LinkedIn**: 1200x627 for link previews
> - **Twitter**: 2:1 aspect ratio, max 5MB
> 
> Solution:
> 1. **Sharp library** for server-side image processing
> 2. **Pre-compute** multiple sizes when post is created
> 3. **CDN storage** for processed images
> 4. **Fallback** - If processing fails, use original

---

## 🔧 Implementation Challenges

### Challenge 1: Token Expiration Handling

**Problem**: Different platforms have different token lifetimes (LinkedIn 60 days, Twitter 2 hours)

**Solution**:
```typescript
// Before every API call
async function ensureValidToken(account: SocialAccount) {
  if (account.tokenExpiresAt < new Date(Date.now() + 5 * 60 * 1000)) {
    await refreshToken(account);
  }
}
```

### Challenge 2: Content Length Validation

**Problem**: Users write 3000-character LinkedIn posts, Twitter only allows 280

**Solution**:
```typescript
// AI-powered summarization
const twitterContent = await aiService.summarize(
  originalContent,
  { maxLength: 250, preserveHashtags: true }
);
```

### Challenge 3: Image Format Compatibility

**Problem**: Instagram requires public URLs, LinkedIn accepts base64

**Solution**:
```typescript
// Platform-specific upload strategy
const imageStrategy = {
  INSTAGRAM: 'public_url',    // Upload to CDN first
  LINKEDIN: 'base64',         // Direct upload
  TWITTER: 'chunked_upload',  // Multi-part upload
};
```

---

## 📚 Related Documents

| Document | Focus Area |
|----------|------------|
| [SOCIAL_CROSSPOST_ROADMAP.md](./SOCIAL_CROSSPOST_ROADMAP.md) | Full implementation roadmap |
| [SOCIAL_LINKEDIN.md](./SOCIAL_LINKEDIN.md) | LinkedIn API details |
| [SOCIAL_INSTAGRAM.md](./SOCIAL_INSTAGRAM.md) | Instagram/Meta integration |
| [SOCIAL_X_TWITTER.md](./SOCIAL_X_TWITTER.md) | X/Twitter OAuth 2.0 PKCE |
| [SOCIAL_ANALYTICS.md](./SOCIAL_ANALYTICS.md) | Analytics dashboard & reporting |

---

## ✅ Key Talking Points

1. **Adapter pattern** for extensible platform integrations
2. **BullMQ + Redis** for reliable async publishing
3. **AI-powered content optimization** per platform
4. **OAuth 2.0 security** with encrypted tokens in Key Vault
5. **Real-time analytics** with viral detection
6. **Graceful degradation** when platforms fail

---

*Back to: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*
