# Instagram Integration Guide

> **Platform-specific implementation for Instagram cross-posting**
>
> *Part of: [SOCIAL_CROSSPOST_ROADMAP.md](./SOCIAL_CROSSPOST_ROADMAP.md)*

---

## 📋 Overview

| Feature | Support |
|---------|---------|
| **Feed Posts (Images)** | ✅ Single + Carousel |
| **Feed Posts (Videos)** | ✅ Reels (up to 90s) |
| **Stories** | ⚠️ Business API only |
| **Text-only Posts** | ❌ Not supported |
| **Scheduling** | ✅ Native (up to 75 days) |

> ⚠️ **Important**: Instagram API requires:
> - **Business or Creator account** (personal accounts not supported)
> - **Connected Facebook Page**
> - **Meta App with Instagram Graph API access**

---

## 🔐 Prerequisites & Setup

### Step 1: Instagram Account Requirements

```
1. Convert to Business/Creator Account
   └── Instagram → Settings → Account → Switch to Professional Account
   
2. Connect Facebook Page
   └── Instagram → Settings → Account → Linked Accounts → Facebook
   └── Must be admin of the Facebook Page
   
3. Facebook Page Settings
   └── Page Settings → Instagram → Connect Account
```

### Step 2: Create Meta App

1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Create new app → Select "Business" type
3. Add products:
   - **Instagram Graph API**
   - **Facebook Login**

### Step 3: Configure Permissions

```
Required Permissions:
├── instagram_basic (read profile)
├── instagram_content_publish (post content)
├── instagram_manage_comments (optional)
├── instagram_manage_insights (analytics)
├── pages_show_list (list connected pages)
├── pages_read_engagement
└── business_management (for business accounts)
```

### Step 4: Environment Variables

```env
META_APP_ID=123456789012345
META_APP_SECRET=abcdef1234567890
META_REDIRECT_URI=https://letterstack.com/api/social/callback/instagram
```

---

## 🔄 OAuth Flow

### Initiate OAuth

```typescript
// app/api/social/connect/instagram/route.ts

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return Response.redirect('/login');
  }
  
  const state = randomBytes(32).toString('hex');
  
  // Store state
  const response = new Response(null, { status: 302 });
  response.headers.set(
    'Set-Cookie',
    `instagram_oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`
  );
  
  const params = new URLSearchParams({
    client_id: process.env.META_APP_ID!,
    redirect_uri: process.env.META_REDIRECT_URI!,
    scope: 'instagram_basic,instagram_content_publish,instagram_manage_insights,pages_show_list,pages_read_engagement',
    response_type: 'code',
    state,
  });
  
  response.headers.set(
    'Location',
    `https://www.facebook.com/v18.0/dialog/oauth?${params}`
  );
  
  return response;
}
```

### Handle Callback

```typescript
// app/api/social/callback/instagram/route.ts

export async function GET(request: Request) {
  const session = await getServerSession();
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  
  // Exchange code for access token
  const tokenResponse = await fetch(
    `https://graph.facebook.com/v18.0/oauth/access_token?` +
    new URLSearchParams({
      client_id: process.env.META_APP_ID!,
      client_secret: process.env.META_APP_SECRET!,
      redirect_uri: process.env.META_REDIRECT_URI!,
      code: code!,
    })
  );
  
  const tokens = await tokenResponse.json();
  
  // Exchange for long-lived token (60 days)
  const longLivedResponse = await fetch(
    `https://graph.facebook.com/v18.0/oauth/access_token?` +
    new URLSearchParams({
      grant_type: 'fb_exchange_token',
      client_id: process.env.META_APP_ID!,
      client_secret: process.env.META_APP_SECRET!,
      fb_exchange_token: tokens.access_token,
    })
  );
  
  const longLivedTokens = await longLivedResponse.json();
  
  // Get Instagram Business Account ID
  const igAccount = await getInstagramBusinessAccount(longLivedTokens.access_token);
  
  if (!igAccount) {
    return Response.redirect('/settings/social?error=no_instagram_business_account');
  }
  
  // Save to database
  await prisma.socialAccount.upsert({
    where: {
      userId_platform_platformUserId: {
        userId: session.user.id,
        platform: 'INSTAGRAM',
        platformUserId: igAccount.id,
      },
    },
    update: {
      accessToken: encrypt(longLivedTokens.access_token),
      tokenExpiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
      isActive: true,
    },
    create: {
      userId: session.user.id,
      platform: 'INSTAGRAM',
      platformUserId: igAccount.id,
      platformUsername: igAccount.username,
      profileUrl: `https://instagram.com/${igAccount.username}`,
      profileImage: igAccount.profile_picture_url,
      accessToken: encrypt(longLivedTokens.access_token),
      tokenExpiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      pageId: igAccount.connected_page_id,
    },
  });
  
  return Response.redirect('/settings/social?success=instagram');
}

async function getInstagramBusinessAccount(accessToken: string) {
  // Get Facebook pages user manages
  const pagesResponse = await fetch(
    `https://graph.facebook.com/v18.0/me/accounts?access_token=${accessToken}`
  );
  const pages = await pagesResponse.json();
  
  // For each page, check for connected Instagram account
  for (const page of pages.data) {
    const igResponse = await fetch(
      `https://graph.facebook.com/v18.0/${page.id}?fields=instagram_business_account{id,username,profile_picture_url}&access_token=${accessToken}`
    );
    const igData = await igResponse.json();
    
    if (igData.instagram_business_account) {
      return {
        ...igData.instagram_business_account,
        connected_page_id: page.id,
      };
    }
  }
  
  return null;
}
```

---

## 📝 Posting Implementation

### Instagram Adapter

```typescript
// lib/social/adapters/instagram-adapter.ts

export class InstagramAdapter extends SocialAdapter {
  private apiBase = 'https://graph.facebook.com/v18.0';
  
  get config(): PlatformConfig {
    return {
      maxTextLength: 2200,
      supportsImages: true,
      maxImages: 10, // Carousel up to 10
      supportsLinks: false, // Links not clickable in captions
      supportsDocuments: false,
      supportsScheduling: true,
    };
  }
  
  async publish(request: PublishRequest): Promise<PublishResponse> {
    const accessToken = decrypt(this.account.accessToken);
    const igUserId = this.account.platformUserId;
    
    try {
      // Instagram requires at least one image
      if (!request.imageUrls?.length) {
        return {
          success: false,
          error: 'Instagram requires at least one image',
        };
      }
      
      let mediaId: string;
      
      if (request.imageUrls.length === 1) {
        // Single image post
        mediaId = await this.createSingleImagePost(
          igUserId,
          request.imageUrls[0],
          request.content,
          accessToken
        );
      } else {
        // Carousel post
        mediaId = await this.createCarouselPost(
          igUserId,
          request.imageUrls,
          request.content,
          accessToken
        );
      }
      
      // Publish the container
      const publishResponse = await fetch(
        `${this.apiBase}/${igUserId}/media_publish`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            creation_id: mediaId,
            access_token: accessToken,
          }),
        }
      );
      
      const published = await publishResponse.json();
      
      if (published.error) {
        return {
          success: false,
          error: published.error.message,
        };
      }
      
      // Get permalink
      const mediaResponse = await fetch(
        `${this.apiBase}/${published.id}?fields=permalink&access_token=${accessToken}`
      );
      const media = await mediaResponse.json();
      
      return {
        success: true,
        platformPostId: published.id,
        platformPostUrl: media.permalink,
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
  
  private async createSingleImagePost(
    igUserId: string,
    imageUrl: string,
    caption: string,
    accessToken: string
  ): Promise<string> {
    // Create media container
    const response = await fetch(
      `${this.apiBase}/${igUserId}/media`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image_url: imageUrl, // Must be publicly accessible URL
          caption: this.formatCaption(caption),
          access_token: accessToken,
        }),
      }
    );
    
    const data = await response.json();
    
    if (data.error) {
      throw new Error(data.error.message);
    }
    
    // Wait for container to be ready
    await this.waitForMediaReady(data.id, accessToken);
    
    return data.id;
  }
  
  private async createCarouselPost(
    igUserId: string,
    imageUrls: string[],
    caption: string,
    accessToken: string
  ): Promise<string> {
    // Create child containers for each image
    const childIds: string[] = [];
    
    for (const imageUrl of imageUrls.slice(0, 10)) {
      const response = await fetch(
        `${this.apiBase}/${igUserId}/media`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            image_url: imageUrl,
            is_carousel_item: true,
            access_token: accessToken,
          }),
        }
      );
      
      const data = await response.json();
      if (data.error) throw new Error(data.error.message);
      
      await this.waitForMediaReady(data.id, accessToken);
      childIds.push(data.id);
    }
    
    // Create carousel container
    const carouselResponse = await fetch(
      `${this.apiBase}/${igUserId}/media`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          media_type: 'CAROUSEL',
          children: childIds.join(','),
          caption: this.formatCaption(caption),
          access_token: accessToken,
        }),
      }
    );
    
    const carousel = await carouselResponse.json();
    if (carousel.error) throw new Error(carousel.error.message);
    
    await this.waitForMediaReady(carousel.id, accessToken);
    
    return carousel.id;
  }
  
  private async waitForMediaReady(mediaId: string, accessToken: string): Promise<void> {
    let attempts = 0;
    const maxAttempts = 30;
    
    while (attempts < maxAttempts) {
      const response = await fetch(
        `${this.apiBase}/${mediaId}?fields=status_code&access_token=${accessToken}`
      );
      const data = await response.json();
      
      if (data.status_code === 'FINISHED') {
        return;
      }
      
      if (data.status_code === 'ERROR') {
        throw new Error('Media processing failed');
      }
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      attempts++;
    }
    
    throw new Error('Media processing timeout');
  }
  
  private formatCaption(caption: string): string {
    // Add link in bio mention since links aren't clickable
    let formatted = caption;
    
    // Truncate if too long
    if (formatted.length > 2200) {
      formatted = formatted.substring(0, 2197) + '...';
    }
    
    return formatted;
  }
  
  async refreshTokenIfNeeded(): Promise<void> {
    // Meta long-lived tokens last 60 days
    // Refresh if expiring within 7 days
    if (!this.account.tokenExpiresAt) return;
    
    const expiresIn = this.account.tokenExpiresAt.getTime() - Date.now();
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    
    if (expiresIn > sevenDays) return;
    
    const accessToken = decrypt(this.account.accessToken);
    
    const response = await fetch(
      `https://graph.facebook.com/v18.0/oauth/access_token?` +
      new URLSearchParams({
        grant_type: 'fb_exchange_token',
        client_id: process.env.META_APP_ID!,
        client_secret: process.env.META_APP_SECRET!,
        fb_exchange_token: accessToken,
      })
    );
    
    const tokens = await response.json();
    
    if (tokens.error) {
      throw new Error(`Token refresh failed: ${tokens.error.message}`);
    }
    
    await prisma.socialAccount.update({
      where: { id: this.account.id },
      data: {
        accessToken: encrypt(tokens.access_token),
        tokenExpiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      },
    });
  }
  
  async getAnalytics(postId: string): Promise<AnalyticsData> {
    const accessToken = decrypt(this.account.accessToken);
    
    const response = await fetch(
      `${this.apiBase}/${postId}/insights?metric=impressions,reach,engagement,saved&access_token=${accessToken}`
    );
    
    const data = await response.json();
    
    const metrics = data.data.reduce((acc: any, metric: any) => {
      acc[metric.name] = metric.values[0]?.value || 0;
      return acc;
    }, {});
    
    return {
      impressions: metrics.impressions || 0,
      engagements: metrics.engagement || 0,
      clicks: 0, // Instagram doesn't have click tracking for posts
    };
  }
  
  validateContent(content: string): ValidationResult {
    const errors: string[] = [];
    
    if (content.length > 2200) {
      errors.push('Caption exceeds 2200 characters');
    }
    
    // Count hashtags (max 30)
    const hashtagCount = (content.match(/#\w+/g) || []).length;
    if (hashtagCount > 30) {
      errors.push('Maximum 30 hashtags allowed');
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
```

---

## 📸 Image Requirements

| Requirement | Specification |
|-------------|---------------|
| **Aspect Ratio** | 1.91:1 to 4:5 (feed), 9:16 (stories/reels) |
| **Min Dimensions** | 320px on shortest side |
| **Max Dimensions** | 1440px on shortest side |
| **Max File Size** | 8MB (images), 100MB (videos) |
| **Formats** | JPEG, PNG (images), MP4, MOV (videos) |

### Image Processing Helper

```typescript
import sharp from 'sharp';

async function prepareImageForInstagram(imageUrl: string): Promise<string> {
  // Download image
  const response = await fetch(imageUrl);
  const buffer = Buffer.from(await response.arrayBuffer());
  
  // Process with sharp
  const processed = await sharp(buffer)
    .resize(1080, 1080, {
      fit: 'cover',
      position: 'center',
    })
    .jpeg({ quality: 85 })
    .toBuffer();
  
  // Upload to your CDN and return URL
  return await uploadToAzureBlob(processed, 'instagram-media');
}
```

---

## ⚠️ Rate Limits

| Endpoint | Limit |
|----------|-------|
| **Content Publishing** | 25 posts per 24 hours |
| **API Calls (Graph)** | 200 calls/user/hour |
| **Stories** | 1 per user per hour (API) |

---

## 🔧 Troubleshooting

| Error | Solution |
|-------|----------|
| `No Instagram Business Account` | Connect IG to Facebook Page |
| `Image URL not accessible` | Ensure image is publicly hosted |
| `Invalid aspect ratio` | Resize image to valid ratios |
| `Rate limit exceeded` | Wait and retry, implement backoff |

---

*Part of: [SOCIAL_CROSSPOST_ROADMAP.md](./SOCIAL_CROSSPOST_ROADMAP.md)*
