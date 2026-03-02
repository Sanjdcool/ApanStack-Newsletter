# Facebook Pages Integration Guide

> **Platform-specific implementation for Facebook Pages cross-posting**
>
> *Part of: [SOCIAL_CROSSPOST_ROADMAP.md](./SOCIAL_CROSSPOST_ROADMAP.md)*

---

## 📋 Overview

| Feature | Support |
|---------|---------|
| **Text Posts** | ✅ Up to 63,206 chars |
| **Images** | ✅ Multiple per post |
| **Videos** | ✅ Up to 4GB |
| **Links** | ✅ With preview |
| **Scheduling** | ✅ Native API support |
| **Stories** | ⚠️ Limited API access |
| **Reels** | ✅ Supported |

---

## 🔐 Setup & Authentication

### Step 1: Meta App Setup

1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Create app or use existing (same as Instagram)
3. Add **Facebook Login** product
4. Add **Pages API** access

### Step 2: Required Permissions

```
pages_show_list       - List pages user manages
pages_read_engagement - Read page content
pages_manage_posts    - Create/edit posts
pages_read_user_content - Read user posts on page
publish_video         - For video posts
```

### Step 3: Environment Variables

```env
# Same as Instagram (Meta unified)
META_APP_ID=123456789012345
META_APP_SECRET=abcdef1234567890
META_REDIRECT_URI=https://letterstack.com/api/social/callback/facebook
```

---

## 🔄 OAuth Flow

### Initiate OAuth (Page Access)

```typescript
// app/api/social/connect/facebook/route.ts

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return Response.redirect('/login');
  }
  
  const state = randomBytes(32).toString('hex');
  
  const response = new Response(null, { status: 302 });
  response.headers.set(
    'Set-Cookie',
    `facebook_oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`
  );
  
  const params = new URLSearchParams({
    client_id: process.env.META_APP_ID!,
    redirect_uri: process.env.META_REDIRECT_URI!,
    scope: 'pages_show_list,pages_read_engagement,pages_manage_posts,pages_read_user_content',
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
// app/api/social/callback/facebook/route.ts

export async function GET(request: Request) {
  const session = await getServerSession();
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  
  // Exchange code for user access token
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
  
  // Exchange for long-lived token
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
  
  // Get pages user manages
  const pagesResponse = await fetch(
    `https://graph.facebook.com/v18.0/me/accounts?access_token=${longLivedTokens.access_token}`
  );
  
  const pages = await pagesResponse.json();
  
  if (!pages.data?.length) {
    return Response.redirect('/settings/social?error=no_pages');
  }
  
  // Save each page as a separate social account
  for (const page of pages.data) {
    await prisma.socialAccount.upsert({
      where: {
        userId_platform_platformUserId: {
          userId: session.user.id,
          platform: 'FACEBOOK',
          platformUserId: page.id,
        },
      },
      update: {
        accessToken: encrypt(page.access_token), // Page access token (never expires)
        platformUsername: page.name,
        isActive: true,
      },
      create: {
        userId: session.user.id,
        platform: 'FACEBOOK',
        platformUserId: page.id,
        platformUsername: page.name,
        profileUrl: `https://facebook.com/${page.id}`,
        accessToken: encrypt(page.access_token),
        pageId: page.id,
      },
    });
  }
  
  return Response.redirect('/settings/social?success=facebook');
}
```

---

## 📝 Posting Implementation

### Facebook Adapter

```typescript
// lib/social/adapters/facebook-adapter.ts

export class FacebookAdapter extends SocialAdapter {
  private apiBase = 'https://graph.facebook.com/v18.0';
  
  get config(): PlatformConfig {
    return {
      maxTextLength: 63206,
      supportsImages: true,
      maxImages: 10,
      supportsLinks: true,
      supportsDocuments: false,
      supportsScheduling: true,
    };
  }
  
  async publish(request: PublishRequest): Promise<PublishResponse> {
    try {
      const accessToken = decrypt(this.account.accessToken);
      const pageId = this.account.pageId || this.account.platformUserId;
      
      let endpoint = `${this.apiBase}/${pageId}/feed`;
      let postData: any = {
        access_token: accessToken,
      };
      
      // Text content
      if (request.content) {
        postData.message = request.content;
      }
      
      // Link post
      if (request.linkUrl && !request.imageUrls?.length) {
        postData.link = request.linkUrl;
      }
      
      // Photo post
      if (request.imageUrls?.length) {
        if (request.imageUrls.length === 1) {
          // Single photo
          endpoint = `${this.apiBase}/${pageId}/photos`;
          postData.url = request.imageUrls[0];
          postData.caption = request.content;
          delete postData.message;
        } else {
          // Multiple photos - create unpublished photos first
          const photoIds = await this.uploadPhotos(request.imageUrls, accessToken, pageId);
          postData.attached_media = photoIds.map(id => ({ media_fbid: id }));
        }
      }
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postData),
      });
      
      const result = await response.json();
      
      if (result.error) {
        return {
          success: false,
          error: result.error.message,
        };
      }
      
      const postId = result.id || result.post_id;
      
      return {
        success: true,
        platformPostId: postId,
        platformPostUrl: `https://facebook.com/${postId}`,
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
  
  private async uploadPhotos(
    imageUrls: string[],
    accessToken: string,
    pageId: string
  ): Promise<string[]> {
    const photoIds: string[] = [];
    
    for (const imageUrl of imageUrls.slice(0, 10)) {
      const response = await fetch(
        `${this.apiBase}/${pageId}/photos`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: imageUrl,
            published: false, // Unpublished, will attach to post
            access_token: accessToken,
          }),
        }
      );
      
      const result = await response.json();
      if (result.id) {
        photoIds.push(result.id);
      }
    }
    
    return photoIds;
  }
  
  async schedulePost(
    request: PublishRequest,
    scheduledTime: Date
  ): Promise<PublishResponse> {
    const accessToken = decrypt(this.account.accessToken);
    const pageId = this.account.pageId || this.account.platformUserId;
    
    // Schedule must be 10 min to 6 months in future
    const unixTimestamp = Math.floor(scheduledTime.getTime() / 1000);
    
    const response = await fetch(
      `${this.apiBase}/${pageId}/feed`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: request.content,
          link: request.linkUrl,
          published: false,
          scheduled_publish_time: unixTimestamp,
          access_token: accessToken,
        }),
      }
    );
    
    const result = await response.json();
    
    return {
      success: !result.error,
      platformPostId: result.id,
      error: result.error?.message,
    };
  }
  
  async publishReel(
    videoUrl: string,
    description: string
  ): Promise<PublishResponse> {
    const accessToken = decrypt(this.account.accessToken);
    const pageId = this.account.pageId || this.account.platformUserId;
    
    // Initialize upload
    const initResponse = await fetch(
      `${this.apiBase}/${pageId}/video_reels`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          upload_phase: 'start',
          access_token: accessToken,
        }),
      }
    );
    
    const initResult = await initResponse.json();
    const videoId = initResult.video_id;
    const uploadUrl = initResult.upload_url;
    
    // Upload video
    const videoResponse = await fetch(videoUrl);
    const videoBuffer = await videoResponse.arrayBuffer();
    
    await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        'Authorization': `OAuth ${accessToken}`,
        'offset': '0',
        'file_size': videoBuffer.byteLength.toString(),
      },
      body: videoBuffer,
    });
    
    // Finish upload
    const finishResponse = await fetch(
      `${this.apiBase}/${pageId}/video_reels`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          upload_phase: 'finish',
          video_id: videoId,
          video_state: 'PUBLISHED',
          description,
          access_token: accessToken,
        }),
      }
    );
    
    const result = await finishResponse.json();
    
    return {
      success: result.success,
      platformPostId: videoId,
      platformPostUrl: `https://facebook.com/reel/${videoId}`,
    };
  }
  
  async refreshTokenIfNeeded(): Promise<void> {
    // Page access tokens obtained via long-lived user token don't expire
    // However, we should verify the token is still valid
    const accessToken = decrypt(this.account.accessToken);
    
    try {
      const response = await fetch(
        `${this.apiBase}/debug_token?input_token=${accessToken}&access_token=${accessToken}`
      );
      const data = await response.json();
      
      if (data.data?.is_valid === false) {
        throw new Error('Token expired, user needs to reauthorize');
      }
    } catch (error) {
      await prisma.socialAccount.update({
        where: { id: this.account.id },
        data: {
          isActive: false,
          lastError: 'Token invalid',
        },
      });
      throw error;
    }
  }
  
  async getAnalytics(postId: string): Promise<AnalyticsData> {
    const accessToken = decrypt(this.account.accessToken);
    
    // Get post insights
    const response = await fetch(
      `${this.apiBase}/${postId}/insights?metric=post_impressions,post_engaged_users,post_clicks&access_token=${accessToken}`
    );
    
    const data = await response.json();
    
    const metrics = data.data?.reduce((acc: any, metric: any) => {
      acc[metric.name] = metric.values[0]?.value || 0;
      return acc;
    }, {}) || {};
    
    return {
      impressions: metrics.post_impressions || 0,
      engagements: metrics.post_engaged_users || 0,
      clicks: metrics.post_clicks || 0,
    };
  }
  
  validateContent(content: string): ValidationResult {
    const errors: string[] = [];
    
    if (content.length > 63206) {
      errors.push('Post exceeds maximum length');
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
```

---

## 📌 Post Types

| Type | Endpoint | Use Case |
|------|----------|----------|
| **Text** | `/feed` | Status updates |
| **Link** | `/feed` (with link param) | Article shares |
| **Photo** | `/photos` | Single/multiple images |
| **Video** | `/videos` | Video uploads |
| **Reel** | `/video_reels` | Short-form video |

---

## ⚠️ Rate Limits

| Limit | Value |
|-------|-------|
| **Posts per page** | 50/hour |
| **API calls** | 200 calls/user/hour |
| **Photo uploads** | 25/hour |
| **Video uploads** | 10/day |

---

## 🔧 Troubleshooting

| Error | Solution |
|-------|----------|
| `(#200) Requires extended permission` | Request additional permissions |
| `Page token expired` | User must reauthorize |
| `(#100) Invalid parameter` | Check post format/content |
| `(#10) Cannot post to this page` | Verify page admin access |

---

## 🇮🇳 India-Specific Considerations

- **Compliance**: Follow DPDP Act for user data
- **Languages**: Support Hindi + regional languages
- **Content**: Avoid political content restrictions
- **Meta Contact**: business.facebook.com for support

---

*Part of: [SOCIAL_CROSSPOST_ROADMAP.md](./SOCIAL_CROSSPOST_ROADMAP.md)*
