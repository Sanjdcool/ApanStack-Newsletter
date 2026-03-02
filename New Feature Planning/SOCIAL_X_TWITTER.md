# X (Twitter) Integration Guide

> **Platform-specific implementation for X/Twitter cross-posting**
>
> *Part of: [SOCIAL_CROSSPOST_ROADMAP.md](./SOCIAL_CROSSPOST_ROADMAP.md)*

---

## 📋 Overview

| Feature | Support |
|---------|---------|
| **Tweets** | ✅ Up to 280 chars (Free), 25K (Premium) |
| **Images** | ✅ Up to 4 per tweet |
| **Videos** | ✅ Up to 2:20 min |
| **Threads** | ✅ Multiple connected tweets |
| **Polls** | ✅ Supported |
| **Scheduling** | ⚠️ Via our queue |

> ⚠️ **API Access Tiers**: X has different access levels with varying limits.

---

## 🔐 X Developer Setup

### Step 1: Apply for Developer Access

1. Go to [X Developer Portal](https://developer.twitter.com/)
2. Sign up/Log in
3. Apply for developer access
4. Select appropriate tier:
   - **Free**: 1,500 tweets/month (read), 500K tweets/month (read)
   - **Basic ($100/mo)**: 50K tweets/month (write), 10K tweets/month (read)
   - **Pro ($5,000/mo)**: Full access

### Step 2: Create Project & App

```
1. Create a Project
   └── Name: Letterstack
   └── Use case: Making a bot, Publishing tools
   
2. Create an App within Project
   └── App name: Letterstack Cross-Poster
   └── Get API keys

3. Configure User Authentication
   └── Type: OAuth 2.0
   └── App permissions: Read and Write
   └── Request email from users: Yes
```

### Step 3: OAuth 2.0 Configuration

```
Callback URIs:
- https://letterstack.com/api/social/callback/twitter
- http://localhost:3000/api/social/callback/twitter (dev)

Website URL:
- https://letterstack.com

Scopes:
- tweet.read
- tweet.write
- users.read
- offline.access (for refresh tokens)
```

### Step 4: Environment Variables

```env
TWITTER_CLIENT_ID=VG5xxxxxxxxxxxxxxxxxx
TWITTER_CLIENT_SECRET=1Dxxxxxxxxxxxxxxxxxxxx
TWITTER_REDIRECT_URI=https://letterstack.com/api/social/callback/twitter
```

---

## 🔄 OAuth 2.0 PKCE Flow

X uses OAuth 2.0 with PKCE (Proof Key for Code Exchange).

### Initiate OAuth

```typescript
// app/api/social/connect/twitter/route.ts

import { createHash, randomBytes } from 'crypto';

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return Response.redirect('/login');
  }
  
  // Generate PKCE code verifier and challenge
  const codeVerifier = randomBytes(32).toString('base64url');
  const codeChallenge = createHash('sha256')
    .update(codeVerifier)
    .digest('base64url');
  
  const state = randomBytes(16).toString('hex');
  
  // Store verifier and state in cookie
  const response = new Response(null, { status: 302 });
  response.headers.append(
    'Set-Cookie',
    `twitter_code_verifier=${codeVerifier}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`
  );
  response.headers.append(
    'Set-Cookie',
    `twitter_oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`
  );
  
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: process.env.TWITTER_CLIENT_ID!,
    redirect_uri: process.env.TWITTER_REDIRECT_URI!,
    scope: 'tweet.read tweet.write users.read offline.access',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });
  
  response.headers.set(
    'Location',
    `https://twitter.com/i/oauth2/authorize?${params}`
  );
  
  return response;
}
```

### Handle Callback

```typescript
// app/api/social/callback/twitter/route.ts

export async function GET(request: Request) {
  const session = await getServerSession();
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  
  // Get stored values from cookies
  const cookies = request.headers.get('cookie') || '';
  const storedState = cookies.match(/twitter_oauth_state=([^;]+)/)?.[1];
  const codeVerifier = cookies.match(/twitter_code_verifier=([^;]+)/)?.[1];
  
  if (state !== storedState) {
    return Response.redirect('/settings/social?error=invalid_state');
  }
  
  // Exchange code for tokens
  const credentials = Buffer.from(
    `${process.env.TWITTER_CLIENT_ID}:${process.env.TWITTER_CLIENT_SECRET}`
  ).toString('base64');
  
  const tokenResponse = await fetch('https://api.twitter.com/2/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${credentials}`,
    },
    body: new URLSearchParams({
      code: code!,
      grant_type: 'authorization_code',
      redirect_uri: process.env.TWITTER_REDIRECT_URI!,
      code_verifier: codeVerifier!,
    }),
  });
  
  const tokens = await tokenResponse.json();
  
  if (tokens.error) {
    return Response.redirect(`/settings/social?error=${tokens.error}`);
  }
  
  // Get user info
  const userResponse = await fetch('https://api.twitter.com/2/users/me', {
    headers: {
      'Authorization': `Bearer ${tokens.access_token}`,
    },
  });
  
  const user = await userResponse.json();
  
  // Save to database
  await prisma.socialAccount.upsert({
    where: {
      userId_platform_platformUserId: {
        userId: session.user.id,
        platform: 'TWITTER',
        platformUserId: user.data.id,
      },
    },
    update: {
      accessToken: encrypt(tokens.access_token),
      refreshToken: encrypt(tokens.refresh_token),
      tokenExpiresAt: new Date(Date.now() + tokens.expires_in * 1000),
      platformUsername: user.data.username,
      isActive: true,
    },
    create: {
      userId: session.user.id,
      platform: 'TWITTER',
      platformUserId: user.data.id,
      platformUsername: user.data.username,
      profileUrl: `https://twitter.com/${user.data.username}`,
      accessToken: encrypt(tokens.access_token),
      refreshToken: encrypt(tokens.refresh_token),
      tokenExpiresAt: new Date(Date.now() + tokens.expires_in * 1000),
    },
  });
  
  return Response.redirect('/settings/social?success=twitter');
}
```

---

## 📝 Posting Implementation

### Twitter Adapter

```typescript
// lib/social/adapters/twitter-adapter.ts

export class TwitterAdapter extends SocialAdapter {
  private apiBase = 'https://api.twitter.com/2';
  
  get config(): PlatformConfig {
    return {
      maxTextLength: 280, // 25000 for X Premium
      supportsImages: true,
      maxImages: 4,
      supportsLinks: true,
      supportsDocuments: false,
      supportsScheduling: false,
    };
  }
  
  async publish(request: PublishRequest): Promise<PublishResponse> {
    try {
      await this.refreshTokenIfNeeded();
      const accessToken = decrypt(this.account.accessToken);
      
      // Prepare tweet payload
      const tweetData: any = {
        text: this.formatTweet(request.content, request.linkUrl),
      };
      
      // Upload images if provided
      if (request.imageUrls?.length) {
        const mediaIds = await this.uploadMedia(request.imageUrls, accessToken);
        tweetData.media = {
          media_ids: mediaIds,
        };
      }
      
      // Create tweet
      const response = await fetch(`${this.apiBase}/tweets`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tweetData),
      });
      
      const result = await response.json();
      
      if (result.errors) {
        return {
          success: false,
          error: result.errors[0]?.message || 'Tweet creation failed',
        };
      }
      
      return {
        success: true,
        platformPostId: result.data.id,
        platformPostUrl: `https://twitter.com/${this.account.platformUsername}/status/${result.data.id}`,
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
  
  private formatTweet(content: string, linkUrl?: string): string {
    const maxLength = 280;
    let tweet = content;
    
    // Reserve space for link if provided
    if (linkUrl) {
      const linkLength = 23; // Twitter t.co links are always 23 chars
      const maxContentLength = maxLength - linkLength - 1; // -1 for space
      
      if (tweet.length > maxContentLength) {
        tweet = tweet.substring(0, maxContentLength - 3) + '...';
      }
      
      tweet = `${tweet} ${linkUrl}`;
    } else if (tweet.length > maxLength) {
      tweet = tweet.substring(0, maxLength - 3) + '...';
    }
    
    return tweet;
  }
  
  private async uploadMedia(imageUrls: string[], accessToken: string): Promise<string[]> {
    // X v2 API uses v1.1 for media uploads
    const mediaIds: string[] = [];
    
    for (const imageUrl of imageUrls.slice(0, 4)) {
      // Download image
      const imageResponse = await fetch(imageUrl);
      const imageBuffer = await imageResponse.arrayBuffer();
      const base64 = Buffer.from(imageBuffer).toString('base64');
      
      // Upload to Twitter (uses OAuth 1.0a for media upload)
      // This is simplified - actual implementation needs OAuth 1.0a signing
      const uploadResponse = await fetch(
        'https://upload.twitter.com/1.1/media/upload.json',
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`, // Simplified
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            media_data: base64,
          }),
        }
      );
      
      const uploaded = await uploadResponse.json();
      
      if (uploaded.media_id_string) {
        mediaIds.push(uploaded.media_id_string);
      }
    }
    
    return mediaIds;
  }
  
  async createThread(tweets: string[]): Promise<PublishResponse[]> {
    const results: PublishResponse[] = [];
    let replyToId: string | null = null;
    
    for (const tweetText of tweets) {
      await this.refreshTokenIfNeeded();
      const accessToken = decrypt(this.account.accessToken);
      
      const tweetData: any = {
        text: tweetText,
      };
      
      // If not first tweet, add reply reference
      if (replyToId) {
        tweetData.reply = {
          in_reply_to_tweet_id: replyToId,
        };
      }
      
      const response = await fetch(`${this.apiBase}/tweets`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tweetData),
      });
      
      const result = await response.json();
      
      if (result.errors) {
        results.push({
          success: false,
          error: result.errors[0]?.message,
        });
        break; // Stop thread on error
      }
      
      replyToId = result.data.id;
      results.push({
        success: true,
        platformPostId: result.data.id,
        platformPostUrl: `https://twitter.com/${this.account.platformUsername}/status/${result.data.id}`,
      });
      
      // Small delay between tweets
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    return results;
  }
  
  async refreshTokenIfNeeded(): Promise<void> {
    if (!this.account.tokenExpiresAt) return;
    
    const expiresIn = this.account.tokenExpiresAt.getTime() - Date.now();
    const fiveMinutes = 5 * 60 * 1000;
    
    if (expiresIn > fiveMinutes) return;
    
    const refreshToken = decrypt(this.account.refreshToken!);
    
    const credentials = Buffer.from(
      `${process.env.TWITTER_CLIENT_ID}:${process.env.TWITTER_CLIENT_SECRET}`
    ).toString('base64');
    
    const response = await fetch('https://api.twitter.com/2/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${credentials}`,
      },
      body: new URLSearchParams({
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
      }),
    });
    
    const tokens = await response.json();
    
    if (tokens.error) {
      throw new Error(`Token refresh failed: ${tokens.error}`);
    }
    
    await prisma.socialAccount.update({
      where: { id: this.account.id },
      data: {
        accessToken: encrypt(tokens.access_token),
        refreshToken: encrypt(tokens.refresh_token),
        tokenExpiresAt: new Date(Date.now() + tokens.expires_in * 1000),
      },
    });
  }
  
  async getAnalytics(postId: string): Promise<AnalyticsData> {
    await this.refreshTokenIfNeeded();
    const accessToken = decrypt(this.account.accessToken);
    
    const response = await fetch(
      `${this.apiBase}/tweets/${postId}?tweet.fields=public_metrics`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      }
    );
    
    const data = await response.json();
    const metrics = data.data?.public_metrics;
    
    return {
      impressions: metrics?.impression_count || 0,
      engagements: 
        (metrics?.like_count || 0) +
        (metrics?.retweet_count || 0) +
        (metrics?.reply_count || 0) +
        (metrics?.quote_count || 0),
      clicks: metrics?.url_link_clicks || 0,
    };
  }
  
  validateContent(content: string): ValidationResult {
    const errors: string[] = [];
    
    if (content.length > 280) {
      errors.push('Tweet exceeds 280 characters');
    }
    
    if (content.length === 0) {
      errors.push('Tweet cannot be empty');
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
```

---

## 🧵 Thread Creation

For long-form content, convert to thread:

```typescript
function splitIntoThread(content: string, maxLength: number = 280): string[] {
  const sentences = content.split(/(?<=[.!?])\s+/);
  const tweets: string[] = [];
  let currentTweet = '';
  
  for (const sentence of sentences) {
    const testTweet = currentTweet ? `${currentTweet} ${sentence}` : sentence;
    
    if (testTweet.length <= maxLength - 5) { // Reserve space for "1/n"
      currentTweet = testTweet;
    } else {
      if (currentTweet) tweets.push(currentTweet);
      currentTweet = sentence;
    }
  }
  
  if (currentTweet) tweets.push(currentTweet);
  
  // Add thread numbers
  return tweets.map((tweet, i) => 
    tweets.length > 1 ? `${tweet} (${i + 1}/${tweets.length})` : tweet
  );
}
```

---

## ⚠️ Rate Limits

| Tier | Tweets/month | Read Tweets |
|------|--------------|-------------|
| **Free** | 1,500 | 500K |
| **Basic ($100)** | 50K | 10K/month |
| **Pro ($5,000)** | Full | 1M/month |

### Rate Limit Headers

```typescript
function handleRateLimits(response: Response) {
  const remaining = response.headers.get('x-rate-limit-remaining');
  const reset = response.headers.get('x-rate-limit-reset');
  
  if (remaining === '0') {
    const resetTime = new Date(parseInt(reset!) * 1000);
    throw new RateLimitError(`Rate limited until ${resetTime.toISOString()}`);
  }
}
```

---

## 🔧 Troubleshooting

| Error | Solution |
|-------|----------|
| `403 Forbidden` | Check app permissions, user may need to reauth |
| `Rate limit exceeded` | Implement backoff, upgrade tier |
| `Invalid token` | Refresh token or re-authenticate |
| `Duplicate content` | Vary tweet text slightly |

---

*Part of: [SOCIAL_CROSSPOST_ROADMAP.md](./SOCIAL_CROSSPOST_ROADMAP.md)*
