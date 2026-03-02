# WhatsApp Channels Integration Guide

> **Platform-specific implementation for WhatsApp Channels cross-posting**
>
> *Part of: [SOCIAL_CROSSPOST_ROADMAP.md](./SOCIAL_CROSSPOST_ROADMAP.md)*

---

## 📋 Overview

| Feature | Support |
|---------|---------|
| **Text Messages** | ✅ Up to 4096 chars |
| **Images** | ✅ With captions |
| **Videos** | ✅ Up to 16MB |
| **Documents** | ✅ PDFs, etc. |
| **Links** | ✅ With preview |
| **Scheduling** | ⚠️ Via our queue |

> ⚠️ **WhatsApp Channels** (broadcast channels) are different from WhatsApp Business messaging. Channels allow one-way broadcast to unlimited followers.

---

## 🔐 WhatsApp Business Setup

### Step 1: Meta Business Account

1. Go to [Meta Business Suite](https://business.facebook.com/)
2. Create or access your Business Account
3. Verify your business

### Step 2: WhatsApp Business Platform

1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Create/select your app
3. Add **WhatsApp** product
4. Complete WhatsApp Business onboarding

### Step 3: Create WhatsApp Channel

```
1. Open WhatsApp Business app
2. Go to Channels → Create Channel
3. Customize channel (name, description, icon)
4. Note your Channel ID

OR via API:
POST https://graph.facebook.com/v18.0/{phone_number_id}/whatsapp_channels
```

### Step 4: Environment Variables

```env
WHATSAPP_PHONE_NUMBER_ID=123456789012345
WHATSAPP_BUSINESS_ACCOUNT_ID=987654321098765
WHATSAPP_ACCESS_TOKEN=EAAxxxxxxx...
WHATSAPP_CHANNEL_ID=your_channel_id
```

---

## 📝 Posting Implementation

### WhatsApp Adapter

```typescript
// lib/social/adapters/whatsapp-adapter.ts

export class WhatsAppAdapter extends SocialAdapter {
  private apiBase = 'https://graph.facebook.com/v18.0';
  
  get config(): PlatformConfig {
    return {
      maxTextLength: 4096,
      supportsImages: true,
      maxImages: 1, // One at a time
      supportsLinks: true,
      supportsDocuments: true,
      supportsScheduling: false,
    };
  }
  
  async publish(request: PublishRequest): Promise<PublishResponse> {
    const accessToken = decrypt(this.account.accessToken);
    const channelId = this.account.channelId;
    
    try {
      let messagePayload: any;
      
      if (request.imageUrls?.length) {
        // Post with image
        messagePayload = await this.createImageMessage(
          request.imageUrls[0],
          request.content,
          accessToken
        );
      } else if (request.linkUrl) {
        // Post with link preview
        messagePayload = this.createLinkMessage(
          request.content,
          request.linkUrl,
          request.linkTitle
        );
      } else {
        // Text only
        messagePayload = this.createTextMessage(request.content);
      }
      
      // Send to channel
      const response = await fetch(
        `${this.apiBase}/${channelId}/messages`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(messagePayload),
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
        platformPostId: result.messages?.[0]?.id,
        platformPostUrl: `https://whatsapp.com/channel/${channelId}`,
      };
      
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }
  
  private createTextMessage(text: string) {
    return {
      messaging_product: 'whatsapp',
      type: 'text',
      text: {
        body: this.formatText(text),
        preview_url: true,
      },
    };
  }
  
  private createLinkMessage(text: string, linkUrl: string, linkTitle?: string) {
    // Include link in text for preview
    const fullText = `${text}\n\n🔗 ${linkTitle || 'Read more'}: ${linkUrl}`;
    
    return {
      messaging_product: 'whatsapp',
      type: 'text',
      text: {
        body: this.formatText(fullText),
        preview_url: true,
      },
    };
  }
  
  private async createImageMessage(
    imageUrl: string,
    caption: string,
    accessToken: string
  ) {
    // First upload image to Meta
    const mediaId = await this.uploadMedia(imageUrl, accessToken);
    
    return {
      messaging_product: 'whatsapp',
      type: 'image',
      image: {
        id: mediaId,
        caption: this.formatText(caption),
      },
    };
  }
  
  private async uploadMedia(mediaUrl: string, accessToken: string): Promise<string> {
    // Download media
    const response = await fetch(mediaUrl);
    const buffer = await response.arrayBuffer();
    const contentType = response.headers.get('content-type') || 'image/jpeg';
    
    // Upload to WhatsApp
    const formData = new FormData();
    formData.append('messaging_product', 'whatsapp');
    formData.append('type', contentType);
    formData.append('file', new Blob([buffer], { type: contentType }));
    
    const uploadResponse = await fetch(
      `${this.apiBase}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/media`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
        body: formData,
      }
    );
    
    const result = await uploadResponse.json();
    
    if (result.error) {
      throw new Error(result.error.message);
    }
    
    return result.id;
  }
  
  private formatText(text: string): string {
    // WhatsApp formatting
    // *bold*, _italic_, ~strikethrough~, ```monospace```
    let formatted = text;
    
    // Convert markdown bold to WhatsApp bold
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '*$1*');
    
    // Convert markdown italic
    formatted = formatted.replace(/(?<!\*)\*(?!\*)([^*]+)(?<!\*)\*(?!\*)/g, '_$1_');
    
    // Truncate if needed
    if (formatted.length > 4096) {
      formatted = formatted.substring(0, 4093) + '...';
    }
    
    return formatted;
  }
  
  async refreshTokenIfNeeded(): Promise<void> {
    // WhatsApp access tokens can be permanent or need refresh
    // Check token validity
    const accessToken = decrypt(this.account.accessToken);
    
    try {
      const response = await fetch(
        `${this.apiBase}/debug_token?input_token=${accessToken}&access_token=${accessToken}`
      );
      const data = await response.json();
      
      if (data.data?.is_valid === false) {
        throw new Error('Token expired, needs re-authentication');
      }
    } catch (error) {
      // Mark account as needing reauth
      await prisma.socialAccount.update({
        where: { id: this.account.id },
        data: {
          isActive: false,
          lastError: 'Token expired',
        },
      });
      throw error;
    }
  }
  
  async getAnalytics(postId: string): Promise<AnalyticsData> {
    // WhatsApp Channel analytics are limited
    // Mostly follower count and message delivery stats
    const accessToken = decrypt(this.account.accessToken);
    
    const response = await fetch(
      `${this.apiBase}/${this.account.channelId}?fields=followers_count&access_token=${accessToken}`
    );
    
    const data = await response.json();
    
    return {
      impressions: data.followers_count || 0, // Approximate reach
      engagements: 0, // Not available for channels
      clicks: 0, // Not available
    };
  }
  
  validateContent(content: string): ValidationResult {
    const errors: string[] = [];
    
    if (content.length > 4096) {
      errors.push('Message exceeds 4096 characters');
    }
    
    if (content.length === 0) {
      errors.push('Message cannot be empty');
    }
    
    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
```

---

## 📱 WhatsApp Formatting

```
*bold*           → Bold text
_italic_         → Italic text  
~strikethrough~  → Strikethrough
```monospace```  → Monospace/code

Lists:
• Use bullet points
• Or numbered lists
1. First item
2. Second item

Emojis: Fully supported ✅
```

---

## 🔗 Link Previews

WhatsApp automatically generates link previews. For best results:

```typescript
// Ensure your pages have proper meta tags
<meta property="og:title" content="Your Title" />
<meta property="og:description" content="Your description" />
<meta property="og:image" content="https://yoursite.com/image.jpg" />
<meta property="og:url" content="https://yoursite.com/post" />
```

---

## ⚠️ Rate Limits

| Limit Type | Value |
|------------|-------|
| **Messages per second** | 80 |
| **Messages per day** | Unlimited (Channels) |
| **Media upload size** | 16MB |
| **Media types** | image, video, audio, document |

---

## 🔧 Troubleshooting

| Error | Solution |
|-------|----------|
| `Invalid channel ID` | Verify channel exists and is owned by your account |
| `Media upload failed` | Check file size and format |
| `Token expired` | Re-authenticate via Meta Business |
| `Channel not found` | Ensure channel is public/active |

---

*Part of: [SOCIAL_CROSSPOST_ROADMAP.md](./SOCIAL_CROSSPOST_ROADMAP.md)*
