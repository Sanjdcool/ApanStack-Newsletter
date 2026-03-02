# Google Business Profile Integration Guide

> **Platform-specific implementation for Google Business Profile cross-posting**
>
> *Part of: [SOCIAL_CROSSPOST_ROADMAP.md](./SOCIAL_CROSSPOST_ROADMAP.md)*

---

## 📋 Overview

| Feature | Support |
|---------|---------|
| **Text Posts** | ✅ Up to 1500 chars |
| **Images** | ✅ Single image per post |
| **Call-to-Action** | ✅ Book, Order, Learn More, etc. |
| **Events** | ✅ With dates and times |
| **Offers** | ✅ Discounts and promotions |
| **Products** | ✅ Product showcases |

> ⚠️ **Google Business Profile** (formerly Google My Business) is for businesses with physical locations or service areas. Best for local businesses.

---

## 🔐 Setup & Authentication

### Step 1: Google Cloud Console

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create new project or select existing
3. Enable APIs:
   - **My Business Business Information API**
   - **My Business Account Management API**

### Step 2: OAuth Consent Screen

```
1. Go to APIs & Services → OAuth consent screen
2. Select User Type: External
3. Fill app information:
   - App name: Letterstack
   - User support email
   - Developer contact
4. Add scopes:
   - https://www.googleapis.com/auth/business.manage
```

### Step 3: Create OAuth Credentials

```
1. Go to APIs & Services → Credentials
2. Create OAuth 2.0 Client ID
3. Application type: Web application
4. Authorized redirect URIs:
   - https://letterstack.com/api/social/callback/google-business
   - http://localhost:3000/api/social/callback/google-business (dev)
```

### Step 4: Environment Variables

```env
GOOGLE_CLIENT_ID=123456789-xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxx
GOOGLE_REDIRECT_URI=https://letterstack.com/api/social/callback/google-business
```

---

## 🔄 OAuth Flow

### Initiate OAuth

```typescript
// app/api/social/connect/google-business/route.ts

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return Response.redirect('/login');
  }
  
  const state = randomBytes(32).toString('hex');
  
  const response = new Response(null, { status: 302 });
  response.headers.set(
    'Set-Cookie',
    `google_oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`
  );
  
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/business.manage',
    access_type: 'offline',
    prompt: 'consent',
    state,
  });
  
  response.headers.set(
    'Location',
    `https://accounts.google.com/o/oauth2/v2/auth?${params}`
  );
  
  return response;
}
```

### Handle Callback

```typescript
// app/api/social/callback/google-business/route.ts

export async function GET(request: Request) {
  const session = await getServerSession();
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  
  // Verify state
  const cookies = request.headers.get('cookie') || '';
  const storedState = cookies.match(/google_oauth_state=([^;]+)/)?.[1];
  
  if (state !== storedState) {
    return Response.redirect('/settings/social?error=invalid_state');
  }
  
  // Exchange code for tokens
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code: code!,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
      grant_type: 'authorization_code',
    }),
  });
  
  const tokens = await tokenResponse.json();
  
  if (tokens.error) {
    return Response.redirect(`/settings/social?error=${tokens.error}`);
  }
  
  // Get business accounts
  const accounts = await getBusinessAccounts(tokens.access_token);
  
  if (!accounts.length) {
    return Response.redirect('/settings/social?error=no_business_account');
  }
  
  // Get first business location
  const locations = await getBusinessLocations(accounts[0].name, tokens.access_token);
  
  if (!locations.length) {
    return Response.redirect('/settings/social?error=no_locations');
  }
  
  const location = locations[0];
  
  // Save to database
  await prisma.socialAccount.upsert({
    where: {
      userId_platform_platformUserId: {
        userId: session.user.id,
        platform: 'GOOGLE_BUSINESS',
        platformUserId: location.name,
      },
    },
    update: {
      accessToken: encrypt(tokens.access_token),
      refreshToken: encrypt(tokens.refresh_token),
      tokenExpiresAt: new Date(Date.now() + tokens.expires_in * 1000),
      isActive: true,
    },
    create: {
      userId: session.user.id,
      platform: 'GOOGLE_BUSINESS',
      platformUserId: location.name,
      platformUsername: location.title,
      accessToken: encrypt(tokens.access_token),
      refreshToken: encrypt(tokens.refresh_token),
      tokenExpiresAt: new Date(Date.now() + tokens.expires_in * 1000),
    },
  });
  
  return Response.redirect('/settings/social?success=google-business');
}

async function getBusinessAccounts(accessToken: string) {
  const response = await fetch(
    'https://mybusinessaccountmanagement.googleapis.com/v1/accounts',
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  const data = await response.json();
  return data.accounts || [];
}

async function getBusinessLocations(accountName: string, accessToken: string) {
  const response = await fetch(
    `https://mybusinessbusinessinformation.googleapis.com/v1/${accountName}/locations`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  const data = await response.json();
  return data.locations || [];
}
```

---

## 📝 Posting Implementation

### Google Business Adapter

```typescript
// lib/social/adapters/google-business-adapter.ts

export class GoogleBusinessAdapter extends SocialAdapter {
  private apiBase = 'https://mybusiness.googleapis.com/v4';
  
  get config(): PlatformConfig {
    return {
      maxTextLength: 1500,
      supportsImages: true,
      maxImages: 1,
      supportsLinks: true,
      supportsDocuments: false,
      supportsScheduling: false,
    };
  }
  
  async publish(request: PublishRequest): Promise<PublishResponse> {
    try {
      await this.refreshTokenIfNeeded();
      const accessToken = decrypt(this.account.accessToken);
      const locationId = this.account.platformUserId;
      
      // Create local post
      const postData: any = {
        languageCode: 'en-IN', // Indian English
        summary: request.content.substring(0, 1500),
        topicType: 'STANDARD',
      };
      
      // Add call-to-action if link provided
      if (request.linkUrl) {
        postData.callToAction = {
          actionType: 'LEARN_MORE',
          url: request.linkUrl,
        };
      }
      
      // Add media if image provided
      if (request.imageUrls?.length) {
        const mediaItem = await this.uploadMedia(request.imageUrls[0], accessToken);
        postData.media = [mediaItem];
      }
      
      const response = await fetch(
        `${this.apiBase}/${locationId}/localPosts`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(postData),
        }
      );
      
      const result = await response.json();
      
      if (result.error) {
        return {
          success: false,
          error: result.error.message,
        };
      }
      
      return {
        success: true,
        platformPostId: result.name,
        platformPostUrl: result.searchUrl || `https://business.google.com/`,
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
  
  private async uploadMedia(imageUrl: string, accessToken: string): Promise<any> {
    // Download image
    const imageResponse = await fetch(imageUrl);
    const imageBuffer = await imageResponse.arrayBuffer();
    
    // Upload to Google
    const uploadResponse = await fetch(
      `https://mybusiness.googleapis.com/v4/${this.account.platformUserId}/media`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          mediaFormat: 'PHOTO',
          sourceUrl: imageUrl, // Google can fetch from URL
        }),
      }
    );
    
    const media = await uploadResponse.json();
    return media;
  }
  
  async createEvent(
    title: string,
    description: string,
    startDate: Date,
    endDate: Date,
    linkUrl?: string
  ): Promise<PublishResponse> {
    await this.refreshTokenIfNeeded();
    const accessToken = decrypt(this.account.accessToken);
    
    const eventData = {
      languageCode: 'en-IN',
      topicType: 'EVENT',
      event: {
        title: title.substring(0, 58),
        schedule: {
          startDate: {
            year: startDate.getFullYear(),
            month: startDate.getMonth() + 1,
            day: startDate.getDate(),
          },
          startTime: {
            hours: startDate.getHours(),
            minutes: startDate.getMinutes(),
          },
          endDate: {
            year: endDate.getFullYear(),
            month: endDate.getMonth() + 1,
            day: endDate.getDate(),
          },
          endTime: {
            hours: endDate.getHours(),
            minutes: endDate.getMinutes(),
          },
        },
      },
      summary: description.substring(0, 1500),
      callToAction: linkUrl ? {
        actionType: 'LEARN_MORE',
        url: linkUrl,
      } : undefined,
    };
    
    const response = await fetch(
      `${this.apiBase}/${this.account.platformUserId}/localPosts`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
      }
    );
    
    const result = await response.json();
    
    return {
      success: !result.error,
      platformPostId: result.name,
      error: result.error?.message,
    };
  }
  
  async createOffer(
    title: string,
    description: string,
    couponCode: string,
    startDate: Date,
    endDate: Date,
    linkUrl?: string
  ): Promise<PublishResponse> {
    await this.refreshTokenIfNeeded();
    const accessToken = decrypt(this.account.accessToken);
    
    const offerData = {
      languageCode: 'en-IN',
      topicType: 'OFFER',
      offer: {
        couponCode,
        redeemOnlineUrl: linkUrl,
        termsConditions: description,
      },
      summary: title.substring(0, 1500),
    };
    
    const response = await fetch(
      `${this.apiBase}/${this.account.platformUserId}/localPosts`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(offerData),
      }
    );
    
    const result = await response.json();
    
    return {
      success: !result.error,
      platformPostId: result.name,
      error: result.error?.message,
    };
  }
  
  async refreshTokenIfNeeded(): Promise<void> {
    if (!this.account.tokenExpiresAt) return;
    
    const expiresIn = this.account.tokenExpiresAt.getTime() - Date.now();
    const fiveMinutes = 5 * 60 * 1000;
    
    if (expiresIn > fiveMinutes) return;
    
    const refreshToken = decrypt(this.account.refreshToken!);
    
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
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
        tokenExpiresAt: new Date(Date.now() + tokens.expires_in * 1000),
      },
    });
  }
  
  async getAnalytics(postId: string): Promise<AnalyticsData> {
    await this.refreshTokenIfNeeded();
    const accessToken = decrypt(this.account.accessToken);
    
    const response = await fetch(
      `${this.apiBase}/${postId}?readMask=topicType,searchUrl,callToAction,name,summary,state,createTime,updateTime,event,offer`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );
    
    // Google Business doesn't provide detailed post analytics via API
    // Basic metrics available through Insights API
    return {
      impressions: 0,
      engagements: 0,
      clicks: 0,
    };
  }
  
  validateContent(content: string): ValidationResult {
    const errors: string[] = [];
    
    if (content.length > 1500) {
      errors.push('Post exceeds 1500 characters');
    }
    
    if (content.length === 0) {
      errors.push('Post cannot be empty');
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

| Type | Use Case | CTA Options |
|------|----------|-------------|
| **STANDARD** | General updates | Learn More, Book, Order, etc. |
| **EVENT** | Events with dates | Sign Up, RSVP, etc. |
| **OFFER** | Promotions/discounts | Redeem, Shop, etc. |
| **PRODUCT** | Product showcase | Buy, Order, etc. |

### Call-to-Action Types

```typescript
type CTAType = 
  | 'BOOK'
  | 'ORDER'
  | 'SHOP'
  | 'LEARN_MORE'
  | 'SIGN_UP'
  | 'GET_OFFER'
  | 'CALL';
```

---

## ⚠️ Rate Limits

| Limit | Value |
|-------|-------|
| **Posts per location** | 100/day |
| **API calls** | 10,000/day per project |
| **Media uploads** | 50/day per location |

---

*Part of: [SOCIAL_CROSSPOST_ROADMAP.md](./SOCIAL_CROSSPOST_ROADMAP.md)*
