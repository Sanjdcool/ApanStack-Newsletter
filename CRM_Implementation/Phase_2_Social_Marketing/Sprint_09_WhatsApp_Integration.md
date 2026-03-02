# Sprint 09: WhatsApp Business Integration & Unified Inbox

> **Phase**: 2 — Social Marketing (FIRST SPRINT) | **Duration**: 2 weeks (Days 113–126)  
> **Goal**: WhatsApp Cloud API integration, **Unified Inbox** (multi-channel from day one), message templates, chatbot flows, and CRM entity linking  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: Phase 1 complete (contacts, deals, activities, workflows all operational)  
> **Key Extraction Sources**: Chatwoot (MIT — WhatsApp channel via Whatsapp::IncomingMessageService, Twilio/360Dialog integration), Whatomate (AGPL — WhatsApp-native CRM, template management, chatbot flow steps — study only), AiSensy (commercial — BSP patterns, flow builder UX — study only)
>
> **⚠️ UI Note**: The inbox at `/inbox` is the **Unified Inbox** — a single sidebar entry ("Inbox") with channel filter tabs (WhatsApp · Email · Instagram · Facebook). WhatsApp is the first channel connected here; Email (Sprint 06 backend) and Instagram/Facebook (Sprint 10) plug into the same inbox UI. There is no separate "WhatsApp Inbox" or "Email Inbox" sidebar item.

---

## 📋 Sprint Checklist

### Day 1–3: WhatsApp Cloud API Connection + Webhook
- [ ] **T1.1** Create WhatsAppAccount, Conversation, Message Prisma models
- [ ] **T1.2** Build WhatsApp Cloud API client service (send text, media, template, interactive)
- [ ] **T1.3** Create webhook receiver endpoint (verify token + process incoming messages)
- [ ] **T1.4** Implement incoming message processor (text, image, video, document, location, contacts, interactive responses)
- [ ] **T1.5** Implement delivery status webhook handler (sent, delivered, read, failed)
- [ ] **T1.6** Create WhatsApp account setup flow (WABA ID, phone number ID, access token — encrypted)
- [ ] **T1.7** Handle conversation auto-creation on first message from unknown number
- [ ] **T1.8** Auto-link incoming WhatsApp to existing CRM contact (by phone number match)

### Day 4–5: Message Templates (HSM)
- [ ] **T2.1** Create MessageTemplate model (synced from WhatsApp Business Manager)
- [ ] **T2.2** Build template sync service (fetch approved templates from Meta API)
- [ ] **T2.3** Implement template message send (select template → fill variables → send)
- [ ] **T2.4** Create template creation/submission flow (compose → submit to Meta for approval)
- [ ] **T2.5** Add template categories (marketing, utility, authentication) and variable rendering
- [ ] **T2.6** Handle template rate limiting and quality scoring

### Day 6–8: Unified Inbox UI + CRM Context Panel + Agent Assignment
- [ ] **T3.1** Create Unified Inbox 3-panel layout (conversation list, message thread, CRM context panel)
  - [ ] **T3.1a** Build channel filter dropdown (compact selector: All Channels / 💬 WhatsApp / ✉️ Email / 📸 Instagram / 📘 Facebook — replaces vertical list to save space)
- [ ] **T3.2** Build CRM Context Panel (right sidebar, 280px):
  - [ ] **T3.2a** CRM Quick Actions: "₹ Create Deal" (orange), "📅 Schedule Activity", "📝 Add Note" buttons
  - [ ] **T3.2b** Tags section: display + manage contact tags as pill badges
  - [ ] **T3.2c** Lead Score display: star rating (★★★★☆) + progress bar + score/100 + priority label
  - [ ] **T3.2d** Activity Timeline: channel-colored icons (💬 WA, 📞 Call, 📋 Deal), vertical timeline line
  - [ ] **T3.2e** AI assistant FAB (sparkle icon, bottom-right)
  - [ ] **T3.2f** Contact Details Card: avatar (64px, initials), name, Lead #ID, 🔥 "Hot Lead" badge (conditional: score ≥ 80), phone/email/location info
- [ ] **T3.3** Build conversation header: contact name + Lead badge (#ID) + phone + call button + status dot
- [ ] **T3.4** Implement conversation assignment (manual + round-robin auto-assign)
- [ ] **T3.5** Create agent availability toggle (online/offline/away)
- [ ] **T3.6** Implement conversation status workflow (open → pending → resolved → closed)
- [ ] **T3.7** Add canned responses (quick reply templates for agents)
- [ ] **T3.8** Implement real-time message delivery via WebSocket/SSE
- [ ] **T3.8a** Add Redis pub/sub bridge for BullMQ worker → Socket.io Gateway (workers publish events via Redis; API gateway subscribes and emits to rooms)
- [ ] **T3.9** Add conversation labels/tags for organization
- [ ] **T3.10** Show 24-hour session window indicator (can only send free-form within 24h of last customer message)

### Day 9–10: Chatbot Flow Builder
- [ ] **T4.1** Create ChatbotFlow, FlowStep Prisma models
- [ ] **T4.2** Build flow step types (send_message, ask_question, condition, delay, assign_agent, api_call, set_attribute)
- [ ] **T4.3** Create chatbot engine (evaluate flow steps, handle user responses, advance flow state)
- [ ] **T4.4** Implement keyword/trigger-based flow activation ("hi", "menu", "support")
- [ ] **T4.5** ~~Build visual flow builder UI~~ → **See Sprint 09B** (`Sprint_09B_Flow_Builder.md`) for full visual flow builder implementation (35 tasks, 9 node types, AI generation, template gallery)
- [ ] **T4.6** Add flow ↔ CRM integration (create contact, update attributes, create deal from flow)

### Day 11–12: CRM ↔ WhatsApp Integration
- [ ] **T5.1** Add WhatsApp section to contact detail page (conversation history, send message)
- [ ] **T5.2** Create "Send WhatsApp" action button on contact list/detail
- [ ] **T5.3** Log WhatsApp messages as Activity (type: WHATSAPP) in unified timeline
- [ ] **T5.4** Add WhatsApp as workflow action (workflow → send WhatsApp template)
- [ ] **T5.5** Implement broadcast/campaign send (select contacts → pick template → queue send)
- [ ] **T5.6** Create WhatsApp analytics (messages sent/delivered/read, response rate, avg response time)
- [ ] **T5.7** Implement lead scoring display (read from Contact model `leadScore` field, render in CRM context panel)
- [ ] **T5.8** Create "Schedule Activity" quick action (opens Activity create modal with type selector: Call, Meeting, Task, Follow-up, Demo, Reminder — pre-filled with contact from conversation)
- [ ] **T5.9** Implement click-to-call (📞 button in conversation header → triggers call via VoIP/native dialer)

### Day 13–14: Testing & Polish
- [ ] **T6.1** Write webhook processing integration test (incoming message → stored + conversation created)
- [ ] **T6.2** Write template send test (select template → variables filled → API call made)
- [ ] **T6.3** Write auto-link test (incoming from known phone → linked to contact)
- [ ] **T6.4** Write chatbot flow test (trigger → steps execute → user response advances flow)
- [ ] **T6.5** Write conversation assignment test (round-robin distributes evenly)
- [ ] **T6.6** Tenant isolation: WhatsApp accounts + conversations scoped by org

---

## 🔧 Detailed Implementation Guide

### T1.1: Prisma Schema — WhatsApp Models

```prisma
// Add to packages/database/prisma/schema.prisma

model WhatsAppAccount {
  id              String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId           String   @map("org_id") @db.Uuid

  // Meta/WABA config
  wabaId          String   @map("waba_id") @db.VarChar(50)       // WhatsApp Business Account ID
  phoneNumberId   String   @map("phone_number_id") @db.VarChar(50)
  displayPhone    String   @map("display_phone") @db.VarChar(20) // Display: +91 98765 43210
  businessName    String   @map("business_name") @db.VarChar(100)

  // Auth — encrypted
  accessToken     String   @map("access_token") @db.Text          // Encrypted permanent access token
  webhookSecret   String   @map("webhook_secret") @db.VarChar(100)

  // Settings
  autoReply       String?  @map("auto_reply") @db.Text            // Auto-reply when no agent online
  greetingMessage String?  @map("greeting_message") @db.Text
  awayMessage     String?  @map("away_message") @db.Text
  businessHours   Json?    @map("business_hours") @db.JsonB       // { mon: { start: "09:00", end: "18:00" }, ... }

  isActive        Boolean  @default(true) @map("is_active")
  qualityRating   String?  @map("quality_rating") @db.VarChar(20) // GREEN, YELLOW, RED

  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")

  organization  Organization   @relation(fields: [orgId], references: [id])
  conversations Conversation[]
  templates     WATemplate[]

  @@index([orgId])
  @@map("whatsapp_accounts")
}

model Conversation {
  id                String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId             String   @map("org_id") @db.Uuid
  whatsappAccountId String   @map("whatsapp_account_id") @db.Uuid

  // Customer
  customerPhone     String   @map("customer_phone") @db.VarChar(20)  // E.164 format
  customerName      String?  @map("customer_name") @db.VarChar(255)
  customerProfilePic String? @map("customer_profile_pic") @db.VarChar(500)

  // CRM link
  contactId         String?  @map("contact_id") @db.Uuid

  // Status — Chatwoot pattern
  status            ConversationStatus @default(OPEN)
  
  // Assignment
  assigneeId        String?  @map("assignee_id") @db.Uuid
  teamId            String?  @map("team_id") @db.Uuid

  // 24h session window (WhatsApp rule)
  lastCustomerMsgAt DateTime? @map("last_customer_msg_at")   // Resets 24h window
  sessionExpiresAt  DateTime? @map("session_expires_at")     // lastCustomerMsgAt + 24h

  // Metadata
  labels            String[] @default([])
  unreadCount       Int      @default(0) @map("unread_count")
  lastMessageAt     DateTime? @map("last_message_at")
  lastMessagePreview String?  @map("last_message_preview") @db.VarChar(300)
  
  // Chatbot state
  activeBotFlowId   String?  @map("active_bot_flow_id") @db.Uuid
  botFlowState      Json?    @map("bot_flow_state") @db.JsonB // { currentStepId, context, waitingFor }

  createdAt         DateTime @default(now()) @map("created_at")
  updatedAt         DateTime @updatedAt @map("updated_at")

  organization    Organization    @relation(fields: [orgId], references: [id])
  whatsappAccount WhatsAppAccount @relation(fields: [whatsappAccountId], references: [id])
  contact         Contact?        @relation(fields: [contactId], references: [id])
  assignee        User?           @relation(fields: [assigneeId], references: [id])
  messages        Message[]
  activeBotFlow   ChatbotFlow?    @relation(fields: [activeBotFlowId], references: [id])

  @@unique([whatsappAccountId, customerPhone])
  @@index([orgId, status])
  @@index([orgId, assigneeId])
  @@index([orgId, lastMessageAt])
  @@map("conversations")
}

model Message {
  id              String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  conversationId  String   @map("conversation_id") @db.Uuid
  orgId           String   @map("org_id") @db.Uuid

  // Direction
  direction       MessageDirection                         // INBOUND, OUTBOUND
  senderType      SenderType @map("sender_type")           // CUSTOMER, AGENT, BOT, SYSTEM

  // Content
  messageType     WAMessageType @map("message_type")       // TEXT, IMAGE, VIDEO, DOCUMENT, AUDIO, LOCATION, CONTACTS, TEMPLATE, INTERACTIVE, REACTION
  content         Json?    @db.JsonB                       // Varies by messageType
  // TEXT: { body: "Hello" }
  // IMAGE: { url: "...", caption: "...", mimeType: "..." }
  // TEMPLATE: { templateName: "...", language: "en", components: [...] }
  // INTERACTIVE: { type: "list"|"button", body: "...", buttons: [...] }

  textBody        String?  @map("text_body") @db.Text      // Extracted text for search
  mediaUrl        String?  @map("media_url") @db.VarChar(500)
  mediaType       String?  @map("media_type") @db.VarChar(50)

  // WhatsApp message metadata
  waMessageId     String?  @map("wa_message_id") @db.VarChar(100) @unique  // Meta's message ID
  waTimestamp      DateTime? @map("wa_timestamp")

  // Delivery status
  deliveryStatus  DeliveryStatus @default(QUEUED) @map("delivery_status")
  deliveredAt     DateTime? @map("delivered_at")
  readAt          DateTime? @map("read_at")
  failedReason    String?  @map("failed_reason") @db.Text

  // Agent/Bot metadata
  senderId        String?  @map("sender_id") @db.Uuid     // User ID if agent-sent
  isFromBot       Boolean  @default(false) @map("is_from_bot")

  createdAt       DateTime @default(now()) @map("created_at")

  conversation Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  organization Organization @relation(fields: [orgId], references: [id])
  sender       User?        @relation(fields: [senderId], references: [id])

  @@index([conversationId, createdAt])
  @@index([orgId, createdAt])
  @@index([waMessageId])
  @@map("messages")
}

model WATemplate {
  id              String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId           String   @map("org_id") @db.Uuid
  whatsappAccountId String @map("whatsapp_account_id") @db.Uuid

  // Meta template info
  metaTemplateId  String   @map("meta_template_id") @db.VarChar(50)
  name            String   @db.VarChar(100)
  language        String   @db.VarChar(10)                  // en, hi, en_US, etc.
  category        WATemplateCategory                        // MARKETING, UTILITY, AUTHENTICATION
  status          WATemplateStatus @default(PENDING)        // PENDING, APPROVED, REJECTED

  // Template content
  components      Json     @db.JsonB                        // Header, Body, Footer, Buttons
  // [{ "type": "HEADER", "format": "TEXT", "text": "..." },
  //  { "type": "BODY", "text": "Hello {{1}}, your order {{2}} is..." },
  //  { "type": "FOOTER", "text": "Reply STOP to unsubscribe" },
  //  { "type": "BUTTONS", "buttons": [{ "type": "QUICK_REPLY", "text": "Track" }] }]

  variables       String[] @default([])                     // ["contact.firstName", "deal.title"]
  exampleValues   Json?    @map("example_values") @db.JsonB // For template submission review

  // Usage stats
  sentCount       Int      @default(0) @map("sent_count")
  deliveredCount  Int      @default(0) @map("delivered_count")
  readCount       Int      @default(0) @map("read_count")

  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")

  organization    Organization    @relation(fields: [orgId], references: [id])
  whatsappAccount WhatsAppAccount @relation(fields: [whatsappAccountId], references: [id])

  @@unique([whatsappAccountId, name, language])
  @@index([orgId, category, status])
  @@map("wa_templates")
}

model ChatbotFlow {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid

  name        String   @db.VarChar(100)
  description String?  @db.Text

  // Trigger
  triggerType FlowTriggerType @map("trigger_type")  // KEYWORD, FIRST_MESSAGE, MANUAL
  triggerKeywords String[] @map("trigger_keywords") @default([])  // ["hi","hello","menu"]

  // Flow definition — node + edges graph
  steps       Json     @db.JsonB                     // Array of FlowStep nodes
  edges       Json?    @db.JsonB                     // Connections between steps

  isActive    Boolean  @default(true) @map("is_active")
  executionCount Int   @default(0) @map("execution_count")

  createdById String   @map("created_by_id") @db.Uuid
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  organization Organization   @relation(fields: [orgId], references: [id])
  createdBy    User            @relation(fields: [createdById], references: [id])
  conversations Conversation[]

  @@index([orgId, isActive])
  @@map("chatbot_flows")
}

// --- Enums ---

enum ConversationStatus {
  OPEN
  PENDING
  RESOLVED
  CLOSED

  @@map("conversation_status")
}

enum MessageDirection {
  INBOUND
  OUTBOUND

  @@map("message_direction")
}

enum SenderType {
  CUSTOMER
  AGENT
  BOT
  SYSTEM

  @@map("sender_type")
}

enum WAMessageType {
  TEXT
  IMAGE
  VIDEO
  DOCUMENT
  AUDIO
  LOCATION
  CONTACTS
  TEMPLATE
  INTERACTIVE
  REACTION
  STICKER

  @@map("wa_message_type")
}

enum DeliveryStatus {
  QUEUED
  SENT
  DELIVERED
  READ
  FAILED

  @@map("delivery_status")
}

enum WATemplateCategory {
  MARKETING
  UTILITY
  AUTHENTICATION

  @@map("wa_template_category")
}

enum WATemplateStatus {
  PENDING
  APPROVED
  REJECTED
  PAUSED

  @@map("wa_template_status")
}

enum FlowTriggerType {
  KEYWORD
  FIRST_MESSAGE
  MANUAL

  @@map("flow_trigger_type")
}
```

---

### T1.2: WhatsApp Cloud API Client

```typescript
// apps/api/src/modules/whatsapp/services/whatsapp-api.service.ts

import { Injectable, Logger } from '@nestjs/common';
import { EncryptionService } from '../../shared/services/encryption.service';

const META_API_BASE = 'https://graph.facebook.com/v21.0';

@Injectable()
export class WhatsAppApiService {
  private readonly logger = new Logger(WhatsAppApiService.name);

  constructor(private readonly encryption: EncryptionService) {}

  // --- Send Text Message ---
  async sendText(account: any, to: string, body: string) {
    return this.sendMessage(account, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'text',
      text: { body },
    });
  }

  // --- Send Template Message ---
  async sendTemplate(account: any, to: string, templateName: string, languageCode: string, components?: any[]) {
    return this.sendMessage(account, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'template',
      template: {
        name: templateName,
        language: { code: languageCode },
        components: components || [],
      },
    });
  }

  // --- Send Interactive (Buttons / List) ---
  async sendInteractive(account: any, to: string, interactive: any) {
    return this.sendMessage(account, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type: 'interactive',
      interactive,
    });
  }

  // --- Send Media (Image/Video/Document/Audio) ---
  async sendMedia(account: any, to: string, type: 'image' | 'video' | 'document' | 'audio', mediaUrl: string, caption?: string) {
    return this.sendMessage(account, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to,
      type,
      [type]: { link: mediaUrl, caption },
    });
  }

  // --- Mark as Read ---
  async markAsRead(account: any, messageId: string) {
    return this.sendMessage(account, {
      messaging_product: 'whatsapp',
      status: 'read',
      message_id: messageId,
    });
  }

  // --- Fetch Templates from Meta ---
  async getTemplates(account: any): Promise<any[]> {
    const token = this.encryption.decrypt(account.accessToken);
    const url = `${META_API_BASE}/${account.wabaId}/message_templates?limit=250`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    return data.data || [];
  }

  // --- Download Media (incoming) ---
  async downloadMedia(account: any, mediaId: string): Promise<{ url: string; mimeType: string }> {
    const token = this.encryption.decrypt(account.accessToken);
    // Step 1: Get media URL
    const meta = await fetch(`${META_API_BASE}/${mediaId}`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then((r) => r.json());

    // Step 2: Download binary
    return { url: meta.url, mimeType: meta.mime_type };
  }

  // --- Core Send ---
  private async sendMessage(account: any, payload: any) {
    const token = this.encryption.decrypt(account.accessToken);
    const url = `${META_API_BASE}/${account.phoneNumberId}/messages`;

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const error = await res.json();
      this.logger.error(`WhatsApp API error: ${JSON.stringify(error)}`);
      throw new Error(`WhatsApp API ${res.status}: ${error.error?.message || 'Unknown error'}`);
    }

    const data = await res.json();
    return { waMessageId: data.messages?.[0]?.id, waStatus: data.messages?.[0]?.message_status };
  }
}
```

---

### T1.3–T1.8: Webhook Receiver + Message Processor

```typescript
// apps/api/src/modules/whatsapp/whatsapp-webhook.controller.ts

import { Controller, Get, Post, Body, Query, Req, Res, Logger } from '@nestjs/common';
import { IncomingMessageService } from './services/incoming-message.service';

@Controller('webhooks/whatsapp')
export class WhatsAppWebhookController {
  private readonly logger = new Logger(WhatsAppWebhookController.name);

  constructor(private readonly incomingService: IncomingMessageService) {}

  // Webhook verification (Meta sends GET to verify)
  @Get()
  verify(@Query('hub.mode') mode: string, @Query('hub.verify_token') token: string, @Query('hub.challenge') challenge: string) {
    if (mode === 'subscribe' && token === process.env.WA_WEBHOOK_VERIFY_TOKEN) {
      return challenge;
    }
    return 'Forbidden';
  }

  // Incoming events (messages + delivery statuses)
  @Post()
  async receive(@Body() body: any) {
    // Process asynchronously — respond 200 immediately
    const entries = body.entry || [];
    for (const entry of entries) {
      for (const change of entry.changes || []) {
        if (change.field === 'messages') {
          const value = change.value;
          const phoneNumberId = value.metadata?.phone_number_id;

          // Process incoming messages
          for (const message of value.messages || []) {
            await this.incomingService.processIncoming(phoneNumberId, value.contacts?.[0], message);
          }

          // Process delivery statuses
          for (const status of value.statuses || []) {
            await this.incomingService.processStatus(phoneNumberId, status);
          }
        }
      }
    }

    return { status: 'ok' };
  }
}

// --- Incoming Message Service (Chatwoot Whatsapp::IncomingMessageService pattern) ---
// apps/api/src/modules/whatsapp/services/incoming-message.service.ts

@Injectable()
export class IncomingMessageService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly waApi: WhatsAppApiService,
    private readonly chatbotEngine: ChatbotEngine,
    private readonly events: EventEmitter2,
  ) {}

  async processIncoming(phoneNumberId: string, contact: any, message: any) {
    // 1. Find WhatsApp account
    const account = await this.prisma.whatsAppAccount.findFirst({
      where: { phoneNumberId, isActive: true },
    });
    if (!account) return;

    const customerPhone = message.from; // E.164

    // 2. Find or create conversation
    let conversation = await this.prisma.conversation.findUnique({
      where: { whatsappAccountId_customerPhone: { whatsappAccountId: account.id, customerPhone } },
    });

    if (!conversation) {
      // Auto-link to CRM contact by phone
      const crmContact = await this.prisma.contact.findFirst({
        where: { orgId: account.orgId, phone: customerPhone, deletedAt: null },
      });

      conversation = await this.prisma.conversation.create({
        data: {
          orgId: account.orgId,
          whatsappAccountId: account.id,
          customerPhone,
          customerName: contact?.profile?.name || null,
          contactId: crmContact?.id || null,
          status: 'OPEN',
          lastCustomerMsgAt: new Date(),
          sessionExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });

      // If no CRM contact, create one
      if (!crmContact) {
        const newContact = await this.prisma.contact.create({
          data: {
            orgId: account.orgId,
            firstName: contact?.profile?.name?.split(' ')[0] || customerPhone,
            lastName: contact?.profile?.name?.split(' ').slice(1).join(' ') || null,
            phone: customerPhone,
            source: 'WHATSAPP',
            contactType: 'LEAD',
          },
        });
        await this.prisma.conversation.update({
          where: { id: conversation.id },
          data: { contactId: newContact.id },
        });
      }
    } else {
      // Update 24h session window
      await this.prisma.conversation.update({
        where: { id: conversation.id },
        data: {
          lastCustomerMsgAt: new Date(),
          sessionExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
          status: conversation.status === 'RESOLVED' ? 'OPEN' : conversation.status,
        },
      });
    }

    // 3. Parse message content
    const parsed = this.parseMessage(message);

    // 4. Store message
    const storedMessage = await this.prisma.message.create({
      data: {
        conversationId: conversation.id,
        orgId: account.orgId,
        direction: 'INBOUND',
        senderType: 'CUSTOMER',
        messageType: parsed.type,
        content: parsed.content,
        textBody: parsed.textBody,
        mediaUrl: parsed.mediaUrl,
        mediaType: parsed.mediaType,
        waMessageId: message.id,
        waTimestamp: new Date(parseInt(message.timestamp) * 1000),
        deliveryStatus: 'DELIVERED',
      },
    });

    // 5. Update conversation
    await this.prisma.conversation.update({
      where: { id: conversation.id },
      data: {
        lastMessageAt: storedMessage.createdAt,
        lastMessagePreview: parsed.textBody?.substring(0, 300) || `[${parsed.type}]`,
        unreadCount: { increment: 1 },
      },
    });

    // 6. Mark as read on WhatsApp
    await this.waApi.markAsRead(account, message.id);

    // 7. Check chatbot flow
    if (conversation.activeBotFlowId) {
      await this.chatbotEngine.processResponse(conversation, storedMessage);
    } else {
      // Check keyword triggers
      await this.chatbotEngine.checkKeywordTrigger(conversation, storedMessage);
    }

    // 8. Auto-assign if needed
    if (!conversation.assigneeId) {
      await this.autoAssign(account, conversation);
    }

    // 9. Emit for real-time UI
    this.events.emit('whatsapp.message.received', {
      message: storedMessage,
      conversation,
      orgId: account.orgId,
    });
  }

  async processStatus(phoneNumberId: string, status: any) {
    const update: any = { deliveryStatus: status.status?.toUpperCase() };
    if (status.status === 'delivered') update.deliveredAt = new Date();
    if (status.status === 'read') update.readAt = new Date();
    if (status.status === 'failed') update.failedReason = status.errors?.[0]?.message;

    await this.prisma.message.updateMany({
      where: { waMessageId: status.id },
      data: update,
    });
  }

  private parseMessage(message: any): { type: string; content: any; textBody?: string; mediaUrl?: string; mediaType?: string } {
    const type = message.type?.toUpperCase() || 'TEXT';
    switch (type) {
      case 'TEXT':
        return { type: 'TEXT', content: { body: message.text?.body }, textBody: message.text?.body };
      case 'IMAGE':
        return { type: 'IMAGE', content: message.image, textBody: message.image?.caption, mediaUrl: message.image?.id, mediaType: 'image' };
      case 'VIDEO':
        return { type: 'VIDEO', content: message.video, mediaUrl: message.video?.id, mediaType: 'video' };
      case 'DOCUMENT':
        return { type: 'DOCUMENT', content: message.document, textBody: message.document?.filename, mediaUrl: message.document?.id, mediaType: 'document' };
      case 'AUDIO':
        return { type: 'AUDIO', content: message.audio, mediaUrl: message.audio?.id, mediaType: 'audio' };
      case 'LOCATION':
        return { type: 'LOCATION', content: message.location, textBody: `📍 ${message.location?.latitude}, ${message.location?.longitude}` };
      case 'INTERACTIVE':
        const reply = message.interactive?.button_reply || message.interactive?.list_reply;
        return { type: 'INTERACTIVE', content: message.interactive, textBody: reply?.title || reply?.id };
      default:
        return { type, content: message[type.toLowerCase()] || {}, textBody: null };
    }
  }

  private async autoAssign(account: any, conversation: any) {
    // Round-robin: find next available agent
    const agents = await this.prisma.user.findMany({
      where: { orgId: account.orgId, isActive: true, role: { in: ['ADMIN', 'AGENT'] } },
      select: { id: true },
    });
    if (!agents.length) return;

    const totalConversations = await this.prisma.conversation.count({
      where: { orgId: account.orgId },
    });
    const nextAgent = agents[totalConversations % agents.length];

    await this.prisma.conversation.update({
      where: { id: conversation.id },
      data: { assigneeId: nextAgent.id },
    });
  }
}
```

---

### T4.2–T4.3: Chatbot Engine

```typescript
// apps/api/src/modules/whatsapp/services/chatbot-engine.service.ts

// FlowStep types (stored in ChatbotFlow.steps JSONB)
interface FlowStep {
  id: string;
  type: 'send_message' | 'ask_question' | 'condition' | 'delay' |
        'assign_agent' | 'api_call' | 'set_attribute' | 'create_contact' | 'create_deal';
  config: any;
  nextStepId?: string;           // Default next
  conditionalNext?: { condition: string; stepId: string }[];  // For condition type
}

@Injectable()
export class ChatbotEngine {
  constructor(
    private readonly prisma: PrismaService,
    private readonly waApi: WhatsAppApiService,
  ) {}

  async checkKeywordTrigger(conversation: any, message: any) {
    if (!message.textBody) return;
    const text = message.textBody.toLowerCase().trim();

    const flow = await this.prisma.chatbotFlow.findFirst({
      where: {
        orgId: conversation.orgId,
        isActive: true,
        triggerType: { in: ['KEYWORD', 'FIRST_MESSAGE'] },
        triggerKeywords: { hasSome: [text] },
      },
    });

    if (!flow) return;

    // Activate flow on conversation
    const steps = flow.steps as FlowStep[];
    const firstStep = steps[0];

    await this.prisma.conversation.update({
      where: { id: conversation.id },
      data: {
        activeBotFlowId: flow.id,
        botFlowState: { currentStepId: firstStep.id, context: {}, waitingFor: null },
      },
    });

    await this.executeStep(conversation, flow, firstStep);
  }

  async processResponse(conversation: any, message: any) {
    const flow = await this.prisma.chatbotFlow.findUnique({
      where: { id: conversation.activeBotFlowId },
    });
    if (!flow) return;

    const state = conversation.botFlowState as any;
    const steps = flow.steps as FlowStep[];
    const currentStep = steps.find((s) => s.id === state.currentStepId);
    if (!currentStep) return;

    // Process user response based on current step type
    if (currentStep.type === 'ask_question') {
      // Store answer in context
      const context = { ...state.context, [currentStep.config.variableName]: message.textBody };

      // Find next step
      const nextStepId = currentStep.nextStepId;
      const nextStep = steps.find((s) => s.id === nextStepId);

      if (nextStep) {
        await this.prisma.conversation.update({
          where: { id: conversation.id },
          data: { botFlowState: { currentStepId: nextStep.id, context, waitingFor: null } },
        });
        await this.executeStep(conversation, flow, nextStep, context);
      } else {
        // Flow complete
        await this.endFlow(conversation);
      }
    }
  }

  private async executeStep(conversation: any, flow: any, step: FlowStep, context: any = {}) {
    const account = await this.prisma.whatsAppAccount.findUnique({
      where: { id: conversation.whatsappAccountId },
    });

    switch (step.type) {
      case 'send_message':
        await this.waApi.sendText(account, conversation.customerPhone, this.interpolate(step.config.message, context));
        // Auto-advance to next step
        if (step.nextStepId) {
          const next = (flow.steps as FlowStep[]).find((s) => s.id === step.nextStepId);
          if (next) await this.executeStep(conversation, flow, next, context);
        }
        break;

      case 'ask_question':
        // Send question and wait for response
        if (step.config.buttons) {
          await this.waApi.sendInteractive(account, conversation.customerPhone, {
            type: 'button',
            body: { text: this.interpolate(step.config.message, context) },
            action: { buttons: step.config.buttons.map((b: any, i: number) => ({ type: 'reply', reply: { id: `btn_${i}`, title: b } })) },
          });
        } else {
          await this.waApi.sendText(account, conversation.customerPhone, this.interpolate(step.config.message, context));
        }
        // Update state to wait for response
        await this.prisma.conversation.update({
          where: { id: conversation.id },
          data: { botFlowState: { currentStepId: step.id, context, waitingFor: 'response' } },
        });
        break;

      case 'condition':
        // Evaluate condition and branch
        const value = context[step.config.variable];
        const match = step.conditionalNext?.find((cn) => {
          if (cn.condition === 'default') return true;
          return value?.toLowerCase() === cn.condition.toLowerCase();
        });
        if (match) {
          const next = (flow.steps as FlowStep[]).find((s) => s.id === match.stepId);
          if (next) await this.executeStep(conversation, flow, next, context);
        }
        break;

      case 'assign_agent':
        await this.prisma.conversation.update({
          where: { id: conversation.id },
          data: { assigneeId: step.config.userId || null, activeBotFlowId: null, botFlowState: null },
        });
        break;

      case 'set_attribute':
        if (conversation.contactId) {
          await this.prisma.contact.update({
            where: { id: conversation.contactId },
            data: { customAttributes: { ...await this.getContactAttrs(conversation.contactId), [step.config.key]: context[step.config.valueFrom] || step.config.value } },
          });
        }
        if (step.nextStepId) {
          const next = (flow.steps as FlowStep[]).find((s) => s.id === step.nextStepId);
          if (next) await this.executeStep(conversation, flow, next, context);
        }
        break;

      case 'create_deal':
        if (conversation.contactId) {
          await this.prisma.deal.create({
            data: {
              orgId: conversation.orgId,
              title: this.interpolate(step.config.title || 'WhatsApp Lead', context),
              pipelineId: step.config.pipelineId,
              stageId: step.config.stageId,
              value: step.config.value || 0,
              contactId: conversation.contactId,
              source: 'WHATSAPP',
              ownerId: conversation.assigneeId || step.config.ownerId,
            },
          });
        }
        if (step.nextStepId) {
          const next = (flow.steps as FlowStep[]).find((s) => s.id === step.nextStepId);
          if (next) await this.executeStep(conversation, flow, next, context);
        }
        break;

      case 'delay':
        // Schedule next step via BullMQ
        // this.flowQueue.add('continue-flow', { conversationId, flowId, nextStepId, context }, { delay: step.config.seconds * 1000 });
        break;
    }

    // Store sent messages as outbound
    if (['send_message', 'ask_question'].includes(step.type)) {
      await this.prisma.message.create({
        data: {
          conversationId: conversation.id,
          orgId: conversation.orgId,
          direction: 'OUTBOUND',
          senderType: 'BOT',
          messageType: step.config.buttons ? 'INTERACTIVE' : 'TEXT',
          content: step.config,
          textBody: step.config.message,
          deliveryStatus: 'SENT',
          isFromBot: true,
        },
      });
    }
  }

  private async endFlow(conversation: any) {
    await this.prisma.conversation.update({
      where: { id: conversation.id },
      data: { activeBotFlowId: null, botFlowState: null },
    });
  }

  private interpolate(template: string, context: any): string {
    return template.replace(/\{\{(\w+)\}\}/g, (_, key) => context[key] || '');
  }

  private async getContactAttrs(contactId: string) {
    const contact = await this.prisma.contact.findUnique({ where: { id: contactId }, select: { customAttributes: true } });
    return (contact?.customAttributes as any) || {};
  }
}
```

---

### Frontend: Inbox Layout

```
apps/web/src/app/(dashboard)/inbox/
├── page.tsx                           # WhatsApp inbox (3-panel)
├── components/
│   ├── inbox-layout.tsx               # 3-panel: conversations, messages, contact info
│   ├── conversation-list.tsx          # Left panel: search, filter, conversation cards
│   ├── conversation-card.tsx          # Avatar, name, preview, time, unread badge
│   ├── message-thread.tsx             # Center: message bubbles, timestamps, status ticks
│   ├── message-bubble.tsx             # Green (outbound) / white (inbound) + media preview
│   ├── message-input.tsx              # Text input, emoji, attach, template picker, canned responses
│   ├── contact-sidebar.tsx            # Right: contact info, deal links, activities, notes
│   ├── session-indicator.tsx          # 24h window bar: "Session expires in 4h 23m"
│   ├── template-send-modal.tsx        # Pick template → fill variables → preview → send
│   └── assignment-dropdown.tsx        # Assign conversation to agent
├── chatbot/
│   ├── flow-builder.tsx               # Reactflow-based visual editor
│   ├── flow-node.tsx                  # Custom node: send_message, ask_question, condition, etc.
│   ├── flow-sidebar.tsx               # Drag-to-add node types
│   └── flow-test-panel.tsx            # Simulate flow with test inputs
└── hooks/
    ├── use-conversations.ts
    ├── use-messages.ts
    ├── use-send-message.ts
    └── use-ws-messages.ts             # WebSocket for real-time
```

#### Inbox UI Wireframe

```
┌────────────────────────────────────────────────────────────────────────┐
│  💬 WhatsApp Inbox     [All ▼] [Mine ▼] [Unassigned]  🔍 Search     │
├──────────────┬─────────────────────────────┬───────────────────────────┤
│ CONVERSATIONS│  MESSAGES                   │  CONTACT DETAILS          │
│              │                             │                           │
│ ● Amit Shah  │  ┌──────────┐              │  👤 Amit Shah             │
│   "Hi, I'm  │  │ Hi, I'm  │ 10:23 AM     │  📞 +91 98765 43210      │
│   interested"│  │interested│              │  ✉️ amit@acme.in          │
│   10:23 AM ②│  │in your   │              │  🏢 Acme Corp             │
│              │  │product   │              │                           │
│ ○ Priya M    │  └──────────┘              │  ── CRM ──────────────    │
│   "Thanks!"  │                             │  💼 Deal: Q1 Proposal    │
│   9:45 AM    │         ┌──────────┐       │     Stage: Negotiation    │
│              │         │ Great to │ 10:25  │     Value: ₹5L           │
│ ○ New Lead   │         │ hear! Let│ ✓✓    │                           │
│   "menu"     │         │ me share │       │  📋 Recent Activities     │
│   8:30 AM    │         │ details  │       │  • Call logged 2d ago     │
│              │         └──────────┘       │  • Email sent 5d ago      │
│              │                             │                           │
│              │  ⏱️ Session: 13h 37m left   │  🏷️ Tags: Hot, Enterprise │
│              │                             │                           │
│              │  [📎] [😀] Type message... [📋 Template] [⏎ Send]     │
└──────────────┴─────────────────────────────┴───────────────────────────┘
```

---

## 📦 Extraction Sources for This Sprint

| Task | Source Repo | What to Extract | License | Action |
|:--|:--|:--|:--|:--|
| WhatsApp channel | Chatwoot | `Channel::Whatsapp`, `IncomingMessageService` | ✅ MIT | Port webhook + message processing pattern |
| Conversation model | Chatwoot | Conversation model, status workflow, assignment | ✅ MIT | Port to Prisma + adapt |
| Message threading | Chatwoot | Message model, conversation grouping | ✅ MIT | Port to WhatsApp conversation model |
| Canned responses | Chatwoot | `CannedResponse` model + API | ✅ MIT | Port quick replies concept |
| WhatsApp templates | Whatomate | Template management, variable engine | ⚠️ AGPL | **Study: template UI, sync pattern** |
| Chatbot flows | Whatomate | Flow steps, trigger system, conversation state | ⚠️ AGPL | **Study: step types, state machine** |
| Flow builder UX | AiSensy | Node-based visual flow editor | 🔒 Commercial | **Study: UX patterns only** |
| BSP integration | AiSensy | WhatsApp Cloud API wrapper patterns | 🔒 Commercial | **Study: API patterns only** |

---

## ✅ Sprint 09 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | WhatsApp account connects successfully | Add WABA ID + token → account active, templates synced |
| AC2 | Incoming messages received + stored | Send WhatsApp to number → message appears in inbox |
| AC3 | Reply sends via Cloud API | Agent types reply → message delivered on WhatsApp (✓✓) |
| AC4 | Auto-link to existing CRM contact | Message from known phone → conversation linked to contact |
| AC5 | Auto-create contact for new numbers | Unknown number → new Contact created with phone + name |
| AC6 | Template message sends correctly | Select template → fill variables → send → delivered |
| AC7 | 24h session window enforced | After 24h with no customer message → only templates allowed |
| AC8 | Chatbot flow triggers on keyword | Customer sends "hi" → chatbot sends greeting + menu |
| AC9 | Chatbot collects info and creates deal | Flow asks questions → answers stored → deal created |
| AC10 | Conversation assignment works | New conversation → auto-assigned to agent via round-robin |
| AC11 | Real-time message delivery | New message → agent sees it instantly (WebSocket) |
| AC12 | Tenant isolation | Org A conversations invisible to Org B |

---

## 🔗 Module Structure After Sprint 09

```
apps/api/src/modules/
├── (Phase 1 modules: auth, contact, company, deal, activity, email, workflow, dashboard, report)
├── whatsapp/
│   ├── whatsapp.module.ts
│   ├── whatsapp-webhook.controller.ts    # Webhook receiver (verify + process)
│   ├── whatsapp-account.controller.ts    # Account CRUD, setup
│   ├── conversation.controller.ts        # List, assign, status change
│   ├── message.controller.ts             # Send, media, template send
│   ├── template.controller.ts            # Template sync, CRUD, submit
│   ├── chatbot.controller.ts             # Flow CRUD, activate/deactivate
│   ├── services/
│   │   ├── whatsapp-api.service.ts       # Meta Cloud API client
│   │   ├── incoming-message.service.ts   # Process inbound messages
│   │   ├── template-sync.service.ts      # Sync templates from Meta
│   │   ├── chatbot-engine.service.ts     # Flow execution engine
│   │   └── broadcast.service.ts          # Bulk template sends
│   ├── workers/
│   │   └── broadcast.worker.ts           # BullMQ: process bulk sends
│   ├── gateway/
│   │   └── whatsapp.gateway.ts           # WebSocket: real-time messages
│   └── dto/
│       ├── send-message.dto.ts
│       ├── create-account.dto.ts
│       └── create-flow.dto.ts
```

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~300 (Chatwoot WhatsApp channel + conversation model) | |
| Lines Written New | ~4500 | |
| Extraction Ratio | ~7% | |
| MIT Lines | ~300 (Chatwoot conversation, message, canned responses) | |
| AGPL Lines | 0 (Whatomate chatbot patterns studied, fully rewritten) | |
| DB Migrations | 1 (WhatsAppAccount, Conversation, Message, WATemplate, ChatbotFlow) | |
| API Endpoints | ~22 (webhook: 2, accounts: 4, conversations: 4, messages: 4, templates: 4, chatbot: 4) | |
| UI Pages | 4 (inbox, template manager, chatbot flow builder, WA settings) | |
| Tests Written | ~14 (webhook, auto-link, templates, chatbot, assignment, isolation) | |

---

> **Next Sprint**: [Sprint_10_Instagram_Facebook.md](Sprint_10_Instagram_Facebook.md) — Instagram DM, Facebook Messenger, unified inbox  
> **Phase 2 Status**: 1 of 4 sprints complete
