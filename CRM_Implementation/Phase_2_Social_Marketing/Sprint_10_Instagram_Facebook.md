# Sprint 10: Instagram & Facebook Integration

> **Phase**: 2 — Social Marketing | **Duration**: 2 weeks (Days 127–140)  
> **Goal**: Instagram DM + comment replies, Facebook Messenger, extend Unified Inbox with IG/FB channels, social post publishing  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: Sprint 09 complete (WhatsApp + Unified Inbox, conversation model, chatbot engine working)  
> **Key Extraction Sources**: Chatwoot (MIT — Channel::FacebookPage, Channel::Instagram, IncomingMessageService), Postiz (AGPL — multi-provider social scheduling, media uploads — study only)
>
> **⚠️ UI Note**: The Unified Inbox (`/inbox`) already exists from Sprint 09. This sprint adds Instagram and Facebook as new channels to the same inbox. There is no separate "Unified Inbox Update" task — channel filters simply extend to include 📸 IG and 📘 FB alongside 💬 WA and ✉️ Email.

---

## 📋 Sprint Checklist

### Day 1–3: Instagram DM + Comment Integration
- [ ] **T1.1** Create Channel model (polymorphic: WHATSAPP, INSTAGRAM, FACEBOOK, EMAIL — extends Sprint 09 Conversation)
- [ ] **T1.2** Implement Instagram Graph API OAuth (connect IG Business account via Facebook Page)
- [ ] **T1.3** Create Instagram webhook receiver (messages, story_mention, comments)
- [ ] **T1.4** Build incoming DM processor (text, image, video, story_reply, story_mention)
- [ ] **T1.5** Build comment reply processor (comment on post → create conversation thread)
- [ ] **T1.6** Implement outgoing DM + comment reply via Instagram API
- [ ] **T1.7** Handle Instagram ice-breakers (conversation starters displayed on IG profile)
- [ ] **T1.8** Auto-link IG conversations to CRM contacts (by Instagram username or linked phone/email)

### Day 4–5: Facebook Messenger Integration
- [ ] **T2.1** Implement Facebook Page OAuth (connect page via Login dialog)
- [ ] **T2.2** Create Facebook Messenger webhook receiver (messages, postbacks, referrals)
- [ ] **T2.3** Build incoming Messenger processor (text, image, video, audio, file, template responses)
- [ ] **T2.4** Implement outgoing Messenger send (text, media, templates, quick replies, generic templates)
- [ ] **T2.5** Handle FB Messenger persistent menu + get_started button
- [ ] **T2.6** Auto-link FB conversations to CRM contacts (by Facebook user profile or linked email)
- [ ] **T2.7** Reuse Sprint 09 chatbot engine for Messenger flows (same FlowStep types)

### Day 6–7: Extend Unified Inbox with IG/FB Channels
- [ ] **T3.1** Refactor Conversation model to support multi-channel (add `channel` enum to existing model)
- [ ] **T3.2** Add Instagram + Facebook to existing Unified Inbox view (channel filter tabs: All | 💬 WA | ✉️ Email | 📸 IG | 📘 FB)
- [ ] **T3.3** Ensure channel filter toggle works for new channels
- [ ] **T3.4** Create channel-aware message composer (adapts UI per channel: WA templates, IG limits, FB quick replies)
- [ ] **T3.5** Implement cross-channel contact merge (same person on WA + IG → unified contact timeline)
- [ ] **T3.6** Add channel-specific rules (IG: 24h window, WA: template-only outside session, FB: standard messaging)
- [ ] **T3.7** Unified real-time WebSocket (all channels through single connection)

### Day 8–10: Social Post Publishing
- [ ] **T4.1** Create SocialPost model (draft → scheduled → published, multi-platform)
- [ ] **T4.2** Implement Instagram post publishing (image/carousel/reel via IG Content Publishing API)
- [ ] **T4.3** Implement Facebook Page post publishing (text, image, video, link)
- [ ] **T4.4** Create post scheduler (BullMQ delayed job: publish at scheduled time)
- [ ] **T4.5** Create post composer UI (write once → select platforms → preview per platform → schedule)
- [ ] **T4.6** Add media library (upload + store images/videos for reuse across posts)
- [ ] **T4.7** Create social post calendar view (scheduled posts on calendar)
- [ ] **T4.8** Add post analytics (reach, engagement, likes, comments, shares — fetched via API)

### Day 11–12: CRM ↔ Social Integration
- [ ] **T5.1** Log social interactions as Activity (type: SOCIAL) in unified timeline
- [ ] **T5.2** Add "Instagram" + "Facebook" tabs to contact detail page
- [ ] **T5.3** Create social profile enrichment (fetch IG/FB profile data → update contact)
- [ ] **T5.4** Add social channels as workflow trigger events (ig_dm_received, fb_message_received)
- [ ] **T5.5** Create social engagement dashboard widget (DMs, comments, response time per channel)

### Day 13–14: Testing & Polish
- [ ] **T6.1** Write Instagram DM webhook test (incoming DM → conversation + message stored)
- [ ] **T6.2** Write Facebook Messenger webhook test
- [ ] **T6.3** Write unified inbox query test (filter by channel, sort by lastMessageAt)
- [ ] **T6.4** Write post publishing test (compose → schedule → publish API called)
- [ ] **T6.5** Write cross-channel contact merge test
- [ ] **T6.6** Tenant isolation: all social accounts + conversations scoped by org

---

## 🔧 Detailed Implementation Guide

### T1.1 + T3.1: Schema Updates — Multi-Channel Support

```prisma
// Update existing Conversation model from Sprint 09

// Add channel enum
enum Channel {
  WHATSAPP
  INSTAGRAM
  FACEBOOK
  EMAIL
  WEB_CHAT

  @@map("channel")
}

// Add to Conversation model:
// channel  Channel  @default(WHATSAPP)

model InstagramAccount {
  id              String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId           String   @map("org_id") @db.Uuid

  igUserId        String   @map("ig_user_id") @db.VarChar(50)
  igUsername       String   @map("ig_username") @db.VarChar(100)
  igProfilePicUrl String?  @map("ig_profile_pic_url") @db.VarChar(500)
  pageId          String   @map("page_id") @db.VarChar(50)       // Linked Facebook Page ID
  pageName        String?  @map("page_name") @db.VarChar(100)

  // Auth
  accessToken     String   @map("access_token") @db.Text          // Encrypted long-lived token
  tokenExpiresAt  DateTime? @map("token_expires_at")

  isActive        Boolean  @default(true) @map("is_active")
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")

  organization Organization @relation(fields: [orgId], references: [id])

  @@index([orgId])
  @@map("instagram_accounts")
}

model FacebookAccount {
  id              String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId           String   @map("org_id") @db.Uuid

  pageId          String   @map("page_id") @db.VarChar(50)
  pageName        String   @map("page_name") @db.VarChar(100)
  pageCategory    String?  @map("page_category") @db.VarChar(100)

  // Auth
  pageAccessToken String   @map("page_access_token") @db.Text     // Encrypted page token
  userAccessToken String?  @map("user_access_token") @db.Text

  isActive        Boolean  @default(true) @map("is_active")
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")

  organization Organization @relation(fields: [orgId], references: [id])

  @@index([orgId])
  @@map("facebook_accounts")
}

model SocialPost {
  id             String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId          String   @map("org_id") @db.Uuid

  // Content
  content        String   @db.Text
  mediaUrls      String[] @map("media_urls") @default([])
  mediaType      PostMediaType? @map("media_type")             // IMAGE, VIDEO, CAROUSEL, REEL
  
  // Publishing targets
  platforms      Channel[]                                     // [INSTAGRAM, FACEBOOK]
  
  // Status per platform
  publishStatus  Json     @map("publish_status") @db.JsonB
  // { "INSTAGRAM": { "status": "published", "postId": "...", "publishedAt": "..." },
  //   "FACEBOOK": { "status": "scheduled", "scheduledAt": "..." } }

  // Scheduling
  status         PostStatus @default(DRAFT)
  scheduledAt    DateTime?  @map("scheduled_at")
  publishedAt    DateTime?  @map("published_at")

  // Analytics (fetched periodically)
  analytics      Json?     @db.JsonB
  // { "INSTAGRAM": { "likes": 45, "comments": 12, "reach": 1200, "shares": 3 }, ... }

  createdById    String    @map("created_by_id") @db.Uuid
  createdAt      DateTime  @default(now()) @map("created_at")
  updatedAt      DateTime  @updatedAt @map("updated_at")

  organization Organization @relation(fields: [orgId], references: [id])
  createdBy      User       @relation(fields: [createdById], references: [id])

  @@index([orgId, status])
  @@index([orgId, scheduledAt])
  @@map("social_posts")
}

model MediaAsset {
  id          String  @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String  @map("org_id") @db.Uuid
  fileName    String  @map("file_name") @db.VarChar(255)
  mimeType    String  @map("mime_type") @db.VarChar(100)
  size        Int                                             // Bytes
  storageKey  String  @map("storage_key") @db.VarChar(500)    // S3/MinIO key
  thumbnailKey String? @map("thumbnail_key") @db.VarChar(500)
  width       Int?
  height      Int?
  
  createdAt   DateTime @default(now()) @map("created_at")
  organization Organization @relation(fields: [orgId], references: [id])

  @@index([orgId])
  @@map("media_assets")
}

enum PostMediaType {
  IMAGE
  VIDEO
  CAROUSEL
  REEL

  @@map("post_media_type")
}

enum PostStatus {
  DRAFT
  SCHEDULED
  PUBLISHING
  PUBLISHED
  FAILED

  @@map("post_status")
}
```

---

### T1.2–T1.6: Instagram Service

```typescript
// apps/api/src/modules/social/services/instagram.service.ts

import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { EncryptionService } from '../../shared/services/encryption.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

const GRAPH_API = 'https://graph.facebook.com/v21.0';

@Injectable()
export class InstagramService {
  private readonly logger = new Logger(InstagramService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
    private readonly events: EventEmitter2,
  ) {}

  // --- OAuth: Exchange code for long-lived token ---
  async connectAccount(orgId: string, code: string, redirectUri: string) {
    // Step 1: Exchange code for short-lived token
    const tokenRes = await fetch(`${GRAPH_API}/oauth/access_token?client_id=${process.env.FB_APP_ID}&client_secret=${process.env.FB_APP_SECRET}&redirect_uri=${redirectUri}&code=${code}`);
    const { access_token: shortToken } = await tokenRes.json();

    // Step 2: Exchange for long-lived token (60 days)
    const longRes = await fetch(`${GRAPH_API}/oauth/access_token?grant_type=fb_exchange_token&client_id=${process.env.FB_APP_ID}&client_secret=${process.env.FB_APP_SECRET}&fb_exchange_token=${shortToken}`);
    const { access_token: longToken, expires_in } = await longRes.json();

    // Step 3: Get linked pages
    const pagesRes = await fetch(`${GRAPH_API}/me/accounts?access_token=${longToken}`);
    const { data: pages } = await pagesRes.json();

    // Step 4: Get IG Business Account from page
    const results = [];
    for (const page of pages) {
      const igRes = await fetch(`${GRAPH_API}/${page.id}?fields=instagram_business_account,name&access_token=${page.access_token}`);
      const igData = await igRes.json();
      
      if (igData.instagram_business_account) {
        const igId = igData.instagram_business_account.id;
        const igProfile = await fetch(`${GRAPH_API}/${igId}?fields=username,profile_picture_url&access_token=${page.access_token}`).then(r => r.json());

        const account = await this.prisma.instagramAccount.create({
          data: {
            orgId,
            igUserId: igId,
            igUsername: igProfile.username,
            igProfilePicUrl: igProfile.profile_picture_url,
            pageId: page.id,
            pageName: page.name,
            accessToken: this.encryption.encrypt(page.access_token),
            tokenExpiresAt: new Date(Date.now() + expires_in * 1000),
          },
        });
        results.push(account);
      }
    }
    return results;
  }

  // --- Send DM ---
  async sendDM(account: any, recipientId: string, message: string) {
    const token = this.encryption.decrypt(account.accessToken);
    return fetch(`${GRAPH_API}/${account.igUserId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ recipient: { id: recipientId }, message: { text: message } }),
    }).then(r => r.json());
  }

  // --- Send DM with Media ---
  async sendMediaDM(account: any, recipientId: string, type: 'image' | 'video', url: string) {
    const token = this.encryption.decrypt(account.accessToken);
    return fetch(`${GRAPH_API}/${account.igUserId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        recipient: { id: recipientId },
        message: { attachment: { type, payload: { url } } },
      }),
    }).then(r => r.json());
  }

  // --- Reply to Comment ---
  async replyToComment(account: any, commentId: string, message: string) {
    const token = this.encryption.decrypt(account.accessToken);
    return fetch(`${GRAPH_API}/${commentId}/replies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ message }),
    }).then(r => r.json());
  }

  // --- Publish Post (Content Publishing API) ---
  async publishPost(account: any, mediaUrl: string, caption: string, mediaType: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM' | 'REELS') {
    const token = this.encryption.decrypt(account.accessToken);

    if (mediaType === 'IMAGE') {
      // Step 1: Create media container
      const container = await fetch(`${GRAPH_API}/${account.igUserId}/media`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ image_url: mediaUrl, caption }),
      }).then(r => r.json());

      // Step 2: Publish
      const result = await fetch(`${GRAPH_API}/${account.igUserId}/media_publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ creation_id: container.id }),
      }).then(r => r.json());

      return result;
    }

    if (mediaType === 'REELS') {
      const container = await fetch(`${GRAPH_API}/${account.igUserId}/media`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ media_type: 'REELS', video_url: mediaUrl, caption }),
      }).then(r => r.json());

      // Poll for processing
      await this.waitForMediaProcessing(container.id, token);

      return fetch(`${GRAPH_API}/${account.igUserId}/media_publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ creation_id: container.id }),
      }).then(r => r.json());
    }

    if (mediaType === 'CAROUSEL_ALBUM') {
      // Handled by caller: create individual containers first, then album container
    }
  }

  // --- Fetch Post Analytics ---
  async getPostInsights(account: any, mediaId: string) {
    const token = this.encryption.decrypt(account.accessToken);
    const metrics = 'impressions,reach,engagement,likes,comments,shares,saved';
    const res = await fetch(`${GRAPH_API}/${mediaId}/insights?metric=${metrics}&access_token=${token}`);
    return res.json();
  }

  private async waitForMediaProcessing(containerId: string, token: string, maxAttempts = 30) {
    for (let i = 0; i < maxAttempts; i++) {
      const status = await fetch(`${GRAPH_API}/${containerId}?fields=status_code&access_token=${token}`).then(r => r.json());
      if (status.status_code === 'FINISHED') return;
      if (status.status_code === 'ERROR') throw new Error('Media processing failed');
      await new Promise(r => setTimeout(r, 2000)); // Wait 2s
    }
    throw new Error('Media processing timeout');
  }
}
```

---

### T2.1–T2.5: Facebook Messenger Service

```typescript
// apps/api/src/modules/social/services/facebook.service.ts

@Injectable()
export class FacebookService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
  ) {}

  // --- Send Messenger Message ---
  async sendMessage(account: any, recipientId: string, message: any) {
    const token = this.encryption.decrypt(account.pageAccessToken);
    return fetch(`${GRAPH_API}/me/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        recipient: { id: recipientId },
        message,
        messaging_type: 'RESPONSE',
      }),
    }).then(r => r.json());
  }

  // Convenience methods
  async sendText(account: any, recipientId: string, text: string) {
    return this.sendMessage(account, recipientId, { text });
  }

  async sendQuickReplies(account: any, recipientId: string, text: string, replies: { title: string; payload: string }[]) {
    return this.sendMessage(account, recipientId, {
      text,
      quick_replies: replies.map(r => ({ content_type: 'text', title: r.title, payload: r.payload })),
    });
  }

  async sendGenericTemplate(account: any, recipientId: string, elements: any[]) {
    return this.sendMessage(account, recipientId, {
      attachment: {
        type: 'template',
        payload: { template_type: 'generic', elements },
      },
    });
  }

  // --- Publish Page Post ---
  async publishPagePost(account: any, message: string, mediaUrl?: string) {
    const token = this.encryption.decrypt(account.pageAccessToken);
    const endpoint = mediaUrl
      ? `${GRAPH_API}/${account.pageId}/photos`
      : `${GRAPH_API}/${account.pageId}/feed`;

    const body: any = mediaUrl
      ? { url: mediaUrl, caption: message }
      : { message };

    return fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    }).then(r => r.json());
  }

  // --- Setup Persistent Menu ---
  async setupPersistentMenu(account: any, menuItems: { title: string; type: string; payload?: string; url?: string }[]) {
    const token = this.encryption.decrypt(account.pageAccessToken);
    return fetch(`${GRAPH_API}/me/messenger_profile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        persistent_menu: [{
          locale: 'default',
          composer_input_disabled: false,
          call_to_actions: menuItems.map(m => ({
            type: m.type, // 'postback' or 'web_url'
            title: m.title,
            payload: m.payload,
            url: m.url,
          })),
        }],
      }),
    }).then(r => r.json());
  }
}
```

---

### T3.1–T3.4: Unified Webhook Handler

```typescript
// apps/api/src/modules/social/social-webhook.controller.ts

@Controller('webhooks/social')
export class SocialWebhookController {
  constructor(
    private readonly incomingService: UnifiedIncomingService,
  ) {}

  // Single webhook for both Instagram + Facebook
  @Get()
  verify(@Query('hub.mode') mode: string, @Query('hub.verify_token') token: string, @Query('hub.challenge') challenge: string) {
    if (mode === 'subscribe' && token === process.env.FB_WEBHOOK_VERIFY_TOKEN) return challenge;
    return 'Forbidden';
  }

  @Post()
  async receive(@Body() body: any) {
    for (const entry of body.entry || []) {
      // Instagram messaging
      if (entry.messaging) {
        for (const event of entry.messaging) {
          if (event.message) await this.incomingService.processInstagramDM(entry.id, event);
          if (event.postback) await this.incomingService.processPostback('FACEBOOK', entry.id, event);
        }
      }

      // Instagram comments
      if (entry.changes) {
        for (const change of entry.changes) {
          if (change.field === 'comments') {
            await this.incomingService.processInstagramComment(entry.id, change.value);
          }
        }
      }
    }
    return { status: 'ok' };
  }
}

// --- Unified Incoming Service ---
// apps/api/src/modules/social/services/unified-incoming.service.ts

@Injectable()
export class UnifiedIncomingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly igService: InstagramService,
    private readonly fbService: FacebookService,
    private readonly chatbotEngine: ChatbotEngine,
    private readonly events: EventEmitter2,
  ) {}

  async processInstagramDM(igUserId: string, event: any) {
    const account = await this.prisma.instagramAccount.findFirst({
      where: { igUserId, isActive: true },
    });
    if (!account) return;

    const senderId = event.sender.id;
    const conversation = await this.findOrCreateConversation(account.orgId, 'INSTAGRAM', senderId, {
      channelAccountId: account.id,
      customerName: null, // Fetched lazily
    });

    const message = await this.prisma.message.create({
      data: {
        conversationId: conversation.id,
        orgId: account.orgId,
        direction: 'INBOUND',
        senderType: 'CUSTOMER',
        messageType: this.mapIGMessageType(event.message),
        content: event.message,
        textBody: event.message.text || null,
        mediaUrl: event.message.attachments?.[0]?.payload?.url || null,
        deliveryStatus: 'DELIVERED',
      },
    });

    await this.updateConversationLastMessage(conversation.id, message);
    this.events.emit('social.message.received', { message, conversation, channel: 'INSTAGRAM', orgId: account.orgId });
  }

  async processMessengerMessage(pageId: string, event: any) {
    const account = await this.prisma.facebookAccount.findFirst({
      where: { pageId, isActive: true },
    });
    if (!account) return;

    const senderId = event.sender.id;
    const conversation = await this.findOrCreateConversation(account.orgId, 'FACEBOOK', senderId, {
      channelAccountId: account.id,
    });

    const message = await this.prisma.message.create({
      data: {
        conversationId: conversation.id,
        orgId: account.orgId,
        direction: 'INBOUND',
        senderType: 'CUSTOMER',
        messageType: event.message.attachments ? 'IMAGE' : 'TEXT',
        content: event.message,
        textBody: event.message.text || null,
        mediaUrl: event.message.attachments?.[0]?.payload?.url || null,
        deliveryStatus: 'DELIVERED',
      },
    });

    await this.updateConversationLastMessage(conversation.id, message);

    // Trigger chatbot if active
    if (conversation.activeBotFlowId) {
      await this.chatbotEngine.processResponse(conversation, message);
    }

    this.events.emit('social.message.received', { message, conversation, channel: 'FACEBOOK', orgId: account.orgId });
  }

  // --- Shared: find or create conversation ---
  private async findOrCreateConversation(orgId: string, channel: string, customerId: string, meta: any) {
    let conversation = await this.prisma.conversation.findFirst({
      where: { orgId, channel: channel as any, customerPhone: customerId }, // customerPhone doubles as social user ID
    });

    if (!conversation) {
      conversation = await this.prisma.conversation.create({
        data: {
          orgId,
          channel: channel as any,
          whatsappAccountId: null, // Not WA
          customerPhone: customerId, // Social user ID
          customerName: meta.customerName,
          status: 'OPEN',
          ...meta,
        },
      });
    }

    return conversation;
  }

  private mapIGMessageType(msg: any): string {
    if (msg.attachments) return msg.attachments[0].type?.toUpperCase() || 'IMAGE';
    if (msg.story) return 'STORY_REPLY';
    return 'TEXT';
  }

  private async updateConversationLastMessage(conversationId: string, message: any) {
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: {
        lastMessageAt: message.createdAt,
        lastMessagePreview: message.textBody?.substring(0, 300) || `[${message.messageType}]`,
        unreadCount: { increment: 1 },
      },
    });
  }
}
```

---

### T4.1–T4.5: Social Post Publisher

```typescript
// apps/api/src/modules/social/services/post-publisher.service.ts

@Injectable()
export class PostPublisherService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly igService: InstagramService,
    private readonly fbService: FacebookService,
    private readonly events: EventEmitter2,
  ) {}

  async createPost(orgId: string, userId: string, data: CreatePostDto) {
    return this.prisma.socialPost.create({
      data: {
        orgId,
        content: data.content,
        mediaUrls: data.mediaUrls || [],
        mediaType: data.mediaType,
        platforms: data.platforms,
        status: data.scheduledAt ? 'SCHEDULED' : 'DRAFT',
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
        publishStatus: data.platforms.reduce((acc, p) => ({ ...acc, [p]: { status: 'pending' } }), {}),
        createdById: userId,
      },
    });
  }

  async publishNow(orgId: string, postId: string) {
    const post = await this.prisma.socialPost.findFirst({ where: { id: postId, orgId } });
    if (!post) throw new Error('Post not found');

    await this.prisma.socialPost.update({ where: { id: postId }, data: { status: 'PUBLISHING' } });
    const results: Record<string, any> = {};

    for (const platform of post.platforms) {
      try {
        if (platform === 'INSTAGRAM') {
          const igAccount = await this.prisma.instagramAccount.findFirst({ where: { orgId, isActive: true } });
          if (igAccount && post.mediaUrls.length > 0) {
            const result = await this.igService.publishPost(igAccount, post.mediaUrls[0], post.content, (post.mediaType || 'IMAGE') as any);
            results[platform] = { status: 'published', postId: result.id, publishedAt: new Date().toISOString() };
          }
        }

        if (platform === 'FACEBOOK') {
          const fbAccount = await this.prisma.facebookAccount.findFirst({ where: { orgId, isActive: true } });
          if (fbAccount) {
            const result = await this.fbService.publishPagePost(fbAccount, post.content, post.mediaUrls[0]);
            results[platform] = { status: 'published', postId: result.id, publishedAt: new Date().toISOString() };
          }
        }
      } catch (err: any) {
        results[platform] = { status: 'failed', error: err.message };
      }
    }

    const allPublished = Object.values(results).every((r: any) => r.status === 'published');
    await this.prisma.socialPost.update({
      where: { id: postId },
      data: {
        status: allPublished ? 'PUBLISHED' : 'FAILED',
        publishStatus: results,
        publishedAt: allPublished ? new Date() : null,
      },
    });

    this.events.emit('social.post.published', { postId, results, orgId });
    return results;
  }
}
```

---

### Frontend Structure

```
apps/web/src/app/(dashboard)/
├── inbox/
│   ├── page.tsx                         # Unified inbox (updated from Sprint 09)
│   └── components/
│       ├── channel-filter.tsx           # Toggle: All | 💬 WA | 📸 IG | 📘 FB
│       ├── channel-badge.tsx            # Color-coded channel icon on conversation
│       └── channel-composer.tsx         # Adapts input per channel rules
├── social/
│   ├── posts/
│   │   ├── page.tsx                     # Post list (drafts, scheduled, published)
│   │   ├── new/
│   │   │   └── page.tsx                 # Post composer
│   │   └── components/
│   │       ├── post-composer.tsx        # Write + select platforms + preview + schedule
│   │       ├── platform-preview.tsx     # Render preview per platform (IG feed, FB post)
│   │       ├── media-uploader.tsx       # Drag-drop image/video upload
│   │       ├── post-calendar.tsx        # Calendar view of scheduled posts
│   │       └── post-analytics.tsx       # Engagement metrics per post
│   ├── media/
│   │   └── page.tsx                     # Media library (uploaded assets)
│   └── settings/
│       ├── page.tsx                     # Connect Instagram, Facebook accounts
│       └── components/
│           ├── ig-connect.tsx           # OAuth flow for Instagram
│           └── fb-connect.tsx           # OAuth flow for Facebook
```

#### Unified Inbox with Channel Badges

```
┌────────────────────────────────────────────────────────────────────┐
│  💬 Inbox    [All] [💬 WA] [📸 IG] [📘 FB]   🔍 Search          │
├──────────────┬─────────────────────────┬───────────────────────────┤
│ CONVERSATIONS│  MESSAGES               │  CONTACT DETAILS          │
│              │                         │                           │
│ 💬 Amit Shah │  ┌──────────┐          │  👤 Amit Shah             │
│   "Hi, inter│  │ Hi, int- │ 10:23 AM │  📞 +91 98765 43210      │
│   ested in..│  │ erested  │          │                           │
│   10:23 AM ②│  │ in your  │          │  Channels:                │
│              │  │ product  │          │  💬 WhatsApp ✅            │
│ 📸 @priya_m  │  └──────────┘          │  📸 Instagram: @amit_s    │
│   "Love this│                         │  📘 Facebook: Amit Shah   │
│   product!" │         Responded ✓✓    │                           │
│   9:45 AM ① │                         │  ── CRM ──────────        │
│              │                         │  💼 Deal: Q1 Proposal     │
│ 📘 John Doe  │  ⚡ Channel: WhatsApp   │  📋 3 Activities          │
│   "Get start│  ⏱️ Session: 13h left    │  📧 5 Emails              │
│   ed"        │                         │                           │
│   8:30 AM    │  [📎] [😀] Type... [⏎] │  [View Full Contact →]    │
└──────────────┴─────────────────────────┴───────────────────────────┘
```

---

## 📦 Extraction Sources

| Task | Source Repo | What to Extract | License | Action |
|:--|:--|:--|:--|:--|
| Instagram DM channel | Chatwoot | `Channel::Instagram`, `IncomingMessageService` | ✅ MIT | Port webhook + DM processing |
| Facebook Messenger channel | Chatwoot | `Channel::FacebookPage`, messenger templates | ✅ MIT | Port webhook + send patterns |
| Conversation model | Chatwoot | Multi-channel conversation, assignment | ✅ MIT | Already ported in Sprint 09, extend |
| Social scheduling | Postiz | Multi-provider posting, scheduler, media | ⚠️ AGPL | **Study: scheduling UX, media handling** |
| IG Content Publishing | Meta Docs | Official IG Graph API docs | N/A | Direct API integration |
| FB Messenger Platform | Meta Docs | Official Messenger API docs | N/A | Direct API integration |

---

## ✅ Sprint 10 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | Instagram account connects via OAuth | Connect flow → IG account linked, username displayed |
| AC2 | Instagram DM received and displayed | Customer sends IG DM → appears in unified inbox |
| AC3 | Reply to Instagram DM works | Agent replies in inbox → customer receives DM on Instagram |
| AC4 | Instagram comment creates conversation | Comment on IG post → conversation thread created |
| AC5 | Facebook Page connects via OAuth | Connect flow → FB page linked |
| AC6 | Messenger messages received | Customer messages page → appears in inbox |
| AC7 | Unified inbox shows all channels | Filter "All" → WA + IG + FB conversations together |
| AC8 | Channel badge distinguishes source | Each conversation shows 💬/📸/📘 badge to indicate channel |
| AC9 | Post published to Instagram | Compose → select IG → publish → post appears on IG profile |
| AC10 | Post published to Facebook | Compose → select FB → publish → post visible on FB page |
| AC11 | Scheduled post publishes at time | Schedule for future → BullMQ triggers publish at correct time |
| AC12 | Tenant isolation | Org A social accounts + posts invisible to Org B |

---

## 🔗 Module Structure After Sprint 10

```
apps/api/src/modules/
├── (Phase 1 modules...)
├── whatsapp/    (Sprint 09 — WhatsApp Cloud API)
├── social/
│   ├── social.module.ts
│   ├── social-webhook.controller.ts       # Unified IG + FB webhook
│   ├── instagram-account.controller.ts    # IG OAuth, account CRUD
│   ├── facebook-account.controller.ts     # FB OAuth, account CRUD
│   ├── social-post.controller.ts          # Post CRUD, publish, schedule
│   ├── media.controller.ts               # Media library CRUD
│   ├── services/
│   │   ├── instagram.service.ts           # IG Graph API client
│   │   ├── facebook.service.ts            # FB Graph API client
│   │   ├── unified-incoming.service.ts    # Multi-channel message processor
│   │   ├── post-publisher.service.ts      # Publish to multiple platforms
│   │   └── post-analytics.service.ts      # Fetch engagement metrics
│   ├── workers/
│   │   └── post-scheduler.worker.ts       # BullMQ: publish at scheduled time
│   └── dto/
│       ├── create-post.dto.ts
│       └── connect-account.dto.ts
```

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~350 (Chatwoot IG/FB channel patterns) | |
| Lines Written New | ~4200 | |
| MIT Lines | ~350 (Chatwoot channel services) | |
| AGPL Lines | 0 (Postiz scheduling studied, rewritten) | |
| API Endpoints | ~24 (IG: 6, FB: 6, posts: 6, media: 4, webhook: 2) | |
| UI Pages | 5 (unified inbox update, post composer, post calendar, media library, social settings) | |

---

> **Next Sprint**: [Sprint_11_Campaign_Broadcast.md](Sprint_11_Campaign_Broadcast.md) — Multi-channel campaigns, audience segmentation, broadcast scheduling  
> **Phase 2 Status**: 2 of 4 sprints complete
