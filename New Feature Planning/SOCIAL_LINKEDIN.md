# LinkedIn Integration Guide

> **Platform-specific implementation for LinkedIn cross-posting**
>
> *Part of: [SOCIAL_CROSSPOST_ROADMAP.md](./SOCIAL_CROSSPOST_ROADMAP.md)*

---

## 📋 Overview

| Feature | Support |
|---------|---------|
| **Personal Profile Posts** | ✅ Full support |
| **Company Page Posts** | ✅ Requires admin access |
| **Articles** | ✅ Native articles or links |
| **Images** | ✅ Up to 9 images |
| **Documents** | ✅ PDFs, slides |
| **Videos** | ✅ Up to 15 min |
| **Scheduling** | ⚠️ Via our queue (not native) |

---

## 🔐 OAuth Setup

### Step 1: Create LinkedIn App

1. Go to [LinkedIn Developers](https://developer.linkedin.com/)
2. Click "Create App"
3. Fill in:
   - App name: "Letterstack"
   - Company: Your LinkedIn company page
   - App logo
4. Add products:
   - **Share on LinkedIn** (required)
   - **Sign In with LinkedIn** (for auth)
   - **Marketing Developer Platform** (for company pages)

### Step 2: Configure OAuth

```
Redirect URLs:
- https://letterstack.com/api/social/callback/linkedin
- http://localhost:3000/api/social/callback/linkedin (dev)

Scopes needed:
- openid (sign in)
- profile (basic profile)
- email (email address)
- w_member_social (post to personal profile)
- w_organization_social (post to company pages)
- r_organization_admin (verify company admin)
```

### Step 3: Environment Variables

```env
LINKEDIN_CLIENT_ID=86xxxxxxxxxxxxxx
LINKEDIN_CLIENT_SECRET=yWxxxxxxxxxxxxxxxx
LINKEDIN_REDIRECT_URI=https://letterstack.com/api/social/callback/linkedin
```

---

## 🔄 OAuth Flow Implementation

### Initiate OAuth

```typescript
// app/api/social/connect/linkedin/route.ts

import { getServerSession } from 'next-auth';
import { randomBytes } from 'crypto';

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return Response.redirect('/login');
  }
  
  // Generate state for CSRF protection
  const state = randomBytes(32).toString('hex');
  
  // Store state in session/cookie for verification
  const response = new Response(null, {
    status: 302,
    headers: {
      'Set-Cookie': `linkedin_oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
    },
  });
  
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: process.env.LINKEDIN_CLIENT_ID!,
    redirect_uri: process.env.LINKEDIN_REDIRECT_URI!,
    state,
    scope: 'openid profile email w_member_social',
  });
  
  response.headers.set(
    'Location',
    `https://www.linkedin.com/oauth/v2/authorization?${params}`
  );
  
  return response;
}
```

### Handle Callback

```typescript
// app/api/social/callback/linkedin/route.ts

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return Response.redirect('/login');
  }
  
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');
  
  // Verify state
  const cookies = request.headers.get('cookie');
  const storedState = cookies?.match(/linkedin_oauth_state=([^;]+)/)?.[1];
  
  if (state !== storedState) {
    return Response.redirect('/settings/social?error=invalid_state');
  }
  
  if (error) {
    return Response.redirect(`/settings/social?error=${error}`);
  }
  
  // Exchange code for token
  const tokenResponse = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'authorization_code',
      code: code!,
      redirect_uri: process.env.LINKEDIN_REDIRECT_URI!,
      client_id: process.env.LINKEDIN_CLIENT_ID!,
      client_secret: process.env.LINKEDIN_CLIENT_SECRET!,
    }),
  });
  
  const tokens = await tokenResponse.json();
  
  if (tokens.error) {
    return Response.redirect(`/settings/social?error=${tokens.error}`);
  }
  
  // Get user profile
  const profileResponse = await fetch('https://api.linkedin.com/v2/userinfo', {
    headers: {
      Authorization: `Bearer ${tokens.access_token}`,
    },
  });
  
  const profile = await profileResponse.json();
  
  // Store in database (encrypt tokens)
  const encryptedAccessToken = encrypt(tokens.access_token);
  const encryptedRefreshToken = tokens.refresh_token ? encrypt(tokens.refresh_token) : null;
  
  await prisma.socialAccount.upsert({
    where: {
      userId_platform_platformUserId: {
        userId: session.user.id,
        platform: 'LINKEDIN',
        platformUserId: profile.sub,
      },
    },
    update: {
      accessToken: encryptedAccessToken,
      refreshToken: encryptedRefreshToken,
      tokenExpiresAt: new Date(Date.now() + tokens.expires_in * 1000),
      platformUsername: profile.name,
      profileImage: profile.picture,
      isActive: true,
    },
    create: {
      userId: session.user.id,
      platform: 'LINKEDIN',
      platformUserId: profile.sub,
      platformUsername: profile.name,
      profileUrl: `https://linkedin.com/in/${profile.sub}`,
      profileImage: profile.picture,
      accessToken: encryptedAccessToken,
      refreshToken: encryptedRefreshToken,
      tokenExpiresAt: new Date(Date.now() + tokens.expires_in * 1000),
    },
  });
  
  return Response.redirect('/settings/social?success=linkedin');
}
```

---

## 📝 Posting Implementation

### LinkedIn Adapter

```typescript
// lib/social/adapters/linkedin-adapter.ts

import { SocialAdapter, PublishRequest, PublishResponse, PlatformConfig } from './base-adapter';

export class LinkedInAdapter extends SocialAdapter {
  private apiBase = 'https://api.linkedin.com/v2';
  
  get config(): PlatformConfig {
    return {
      maxTextLength: 3000,
      supportsImages: true,
      maxImages: 9,
      supportsLinks: true,
      supportsDocuments: true,
      supportsScheduling: false, // We handle via our queue
    };
  }
  
  async publish(request: PublishRequest): Promise<PublishResponse> {
    try {
      const accessToken = decrypt(this.account.accessToken);
      const personUrn = `urn:li:person:${this.account.platformUserId}`;
      
      // Prepare post body
      const postBody: any = {
        author: personUrn,
        lifecycleState: 'PUBLISHED',
        specificContent: {
          'com.linkedin.ugc.ShareContent': {
            shareCommentary: {
              text: request.content,
            },
            shareMediaCategory: 'NONE',
          },
        },
        visibility: {
          'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
        },
      };
      
      // Add link if provided
      if (request.linkUrl) {
        postBody.specificContent['com.linkedin.ugc.ShareContent'].shareMediaCategory = 'ARTICLE';
        postBody.specificContent['com.linkedin.ugc.ShareContent'].media = [{
          status: 'READY',
          originalUrl: request.linkUrl,
          title: { text: request.linkTitle || '' },
          description: { text: request.linkDescription || '' },
        }];
      }
      
      // Add images if provided
      if (request.imageUrls?.length) {
        const imageAssets = await this.uploadImages(request.imageUrls, accessToken);
        postBody.specificContent['com.linkedin.ugc.ShareContent'].shareMediaCategory = 'IMAGE';
        postBody.specificContent['com.linkedin.ugc.ShareContent'].media = imageAssets.map(asset => ({
          status: 'READY',
          media: asset,
          title: { text: '' },
        }));
      }
      
      // Create post
      const response = await fetch(`${this.apiBase}/ugcPosts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'X-Restli-Protocol-Version': '2.0.0',
        },
        body: JSON.stringify(postBody),
      });
      
      if (!response.ok) {
        const error = await response.json();
        return {
          success: false,
          error: error.message || `LinkedIn API error: ${response.status}`,
        };
      }
      
      const result = await response.json();
      const postId = result.id; // urn:li:share:xxxxx
      const shareId = postId.split(':').pop();
      
      return {
        success: true,
        platformPostId: postId,
        platformPostUrl: `https://www.linkedin.com/feed/update/${postId}`,
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
  
  private async uploadImages(imageUrls: string[], accessToken: string): Promise<string[]> {
    const assets: string[] = [];
    
    for (const imageUrl of imageUrls) {
      // Step 1: Register upload
      const registerResponse = await fetch(`${this.apiBase}/assets?action=registerUpload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          registerUploadRequest: {
            recipes: ['urn:li:digitalmediaRecipe:feedshare-image'],
            owner: `urn:li:person:${this.account.platformUserId}`,
            serviceRelationships: [{
              relationshipType: 'OWNER',
              identifier: 'urn:li:userGeneratedContent',
            }],
          },
        }),
      });
      
      const registerData = await registerResponse.json();
      const uploadUrl = registerData.value.uploadMechanism['com.linkedin.digitalmedia.uploading.MediaUploadHttpRequest'].uploadUrl;
      const asset = registerData.value.asset;
      
      // Step 2: Download image
      const imageResponse = await fetch(imageUrl);
      const imageBuffer = await imageResponse.arrayBuffer();
      
      // Step 3: Upload to LinkedIn
      await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'image/jpeg',
        },
        body: imageBuffer,
      });
      
      assets.push(asset);
    }
    
    return assets;
  }
  
  async refreshTokenIfNeeded(): Promise<void> {
    // LinkedIn access tokens are long-lived (60 days)
    // Refresh if expiring within 7 days
    if (!this.account.tokenExpiresAt) return;
    
    const expiresIn = this.account.tokenExpiresAt.getTime() - Date.now();
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    
    if (expiresIn > sevenDays) return;
    
    if (!this.account.refreshToken) {
      throw new Error('No refresh token available');
    }
    
    const refreshToken = decrypt(this.account.refreshToken);
    
    const response = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        client_id: process.env.LINKEDIN_CLIENT_ID!,
        client_secret: process.env.LINKEDIN_CLIENT_SECRET!,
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
        refreshToken: tokens.refresh_token ? encrypt(tokens.refresh_token) : undefined,
        tokenExpiresAt: new Date(Date.now() + tokens.expires_in * 1000),
      },
    });
  }
  
  async getAnalytics(postId: string): Promise<AnalyticsData> {
    const accessToken = decrypt(this.account.accessToken);
    
    // LinkedIn share statistics
    const response = await fetch(
      `${this.apiBase}/socialActions/${encodeURIComponent(postId)}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'X-Restli-Protocol-Version': '2.0.0',
        },
      }
    );
    
    const data = await response.json();
    
    return {
      impressions: data.totalShareStatistics?.impressionCount || 0,
      engagements: 
        (data.totalShareStatistics?.likeCount || 0) +
        (data.totalShareStatistics?.commentCount || 0) +
        (data.totalShareStatistics?.shareCount || 0),
      clicks: data.totalShareStatistics?.clickCount || 0,
    };
  }
  
  validateContent(content: string): ValidationResult {
    const errors: string[] = [];
    
    if (content.length > this.config.maxTextLength) {
      errors.push(`Content exceeds ${this.config.maxTextLength} characters`);
    }
    
    if (content.length === 0) {
      errors.push('Content cannot be empty');
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
```

---

## 🏢 Company Page Posting

### Additional Scopes Required

```
w_organization_social - Post on behalf of organization
r_organization_admin - Verify admin access
```

### Organization Selection Flow

```typescript
// Get user's administered organizations
async function getUserOrganizations(accessToken: string): Promise<Organization[]> {
  const response = await fetch(
    'https://api.linkedin.com/v2/organizationalEntityAcls?q=roleAssignee&role=ADMINISTRATOR&projection=(elements*(organizationalTarget~))',
    {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    }
  );
  
  const data = await response.json();
  
  return data.elements.map((el: any) => ({
    id: el.organizationalTarget,
    name: el['organizationalTarget~']?.localizedName,
    logoUrl: el['organizationalTarget~']?.logoV2?.['original~']?.elements?.[0]?.identifiers?.[0]?.identifier,
  }));
}

// Post to organization
async function postToOrganization(
  organizationId: string,
  content: string,
  accessToken: string
): Promise<PublishResponse> {
  const postBody = {
    author: `urn:li:organization:${organizationId}`,
    lifecycleState: 'PUBLISHED',
    specificContent: {
      'com.linkedin.ugc.ShareContent': {
        shareCommentary: { text: content },
        shareMediaCategory: 'NONE',
      },
    },
    visibility: {
      'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
    },
  };
  
  const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0',
    },
    body: JSON.stringify(postBody),
  });
  
  // ... handle response
}
```

---

## ⚠️ Rate Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| **ugcPosts (create)** | 100 posts/day | 24 hours |
| **Share API** | 25 shares/day per member | 24 hours |
| **Image uploads** | 120/minute | 1 minute |
| **API calls general** | 1000/day | 24 hours |

### Rate Limit Handling

```typescript
async function handleRateLimit(response: Response): Promise<void> {
  if (response.status === 429) {
    const retryAfter = response.headers.get('Retry-After');
    const waitMs = retryAfter ? parseInt(retryAfter) * 1000 : 60000;
    
    throw new RateLimitError(`Rate limited. Retry after ${waitMs}ms`);
  }
}
```

---

## 🧪 Testing

### Test Post Creation

```typescript
// tests/social/linkedin.test.ts

describe('LinkedIn Adapter', () => {
  it('should create a text post', async () => {
    const adapter = new LinkedInAdapter(mockAccount);
    
    const result = await adapter.publish({
      content: 'Test post from Letterstack',
    });
    
    expect(result.success).toBe(true);
    expect(result.platformPostUrl).toContain('linkedin.com');
  });
  
  it('should validate content length', () => {
    const adapter = new LinkedInAdapter(mockAccount);
    const longContent = 'a'.repeat(3001);
    
    const validation = adapter.validateContent(longContent);
    
    expect(validation.valid).toBe(false);
    expect(validation.errors).toContain('Content exceeds 3000 characters');
  });
});
```

---

## 🔧 Troubleshooting

| Error | Cause | Solution |
|-------|-------|----------|
| `REVOKED_ACCESS_TOKEN` | User revoked access | Re-authenticate |
| `THROTTLED` | Rate limit hit | Wait and retry |
| `RESOURCE_NOT_FOUND` | Invalid URN | Check platform user ID |
| `PERMISSION_DENIED` | Missing scope | Request additional permissions |

---

*Part of: [SOCIAL_CROSSPOST_ROADMAP.md](./SOCIAL_CROSSPOST_ROADMAP.md)*
