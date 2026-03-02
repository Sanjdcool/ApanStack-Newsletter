# Sprint 06: Email Integration

> **Phase**: 1 — CRM MVP | **Duration**: 2 weeks (Days 71–84)  
> **Goal**: IMAP sync, SMTP send, email threading, templates, auto-link to CRM entities, shared inboxes  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: Sprint 05 completed (activities, contacts, deals working)  
> **Key Extraction Sources**: Krayin CRM (MIT — Email model 128 lines, InboundEmailProcessor, email helpers), EspoCRM (AGPL — Email tools 22 files, Mail core 67 files, threading, filters — study only), Chatwoot (MIT — channel-based inbox pattern, conversation email threading)
>
> **⚠️ UI Note**: The Email Inbox is **not** a standalone sidebar page. Email is a channel within the **Unified Inbox** (`/inbox` — Sprint 09). This sprint builds the email backend (IMAP/SMTP, threading, templates). The inbox UI uses channel filters (WhatsApp · Email · Instagram) to switch between channels.

---

## 📋 Sprint Checklist

### Day 1–3: Email Account & Message Models + IMAP Sync
- [ ] **T1.1** Create EmailAccount, Email, EmailThread, EmailAttachment Prisma models
- [ ] **T1.2** Create EmailAccount CRUD — connect personal IMAP/SMTP (OAuth for Gmail/Outlook + credentials)
- [ ] **T1.3** Implement IMAP connection service (imapflow library — connect, authenticate, list folders)
- [ ] **T1.4** Implement IMAP sync worker (BullMQ — fetch new messages, parse MIME, store in DB)
- [ ] **T1.5** Implement email threading (Message-ID, In-Reply-To, References headers → thread grouping)
- [ ] **T1.6** Parse and store email attachments (S3/MinIO upload)
- [ ] **T1.7** Create shared/team inbox feature (one IMAP account shared by team)
- [ ] **T1.8** Add incremental sync (UIDVALIDITY + last synced UID — only fetch new)

### Day 4–5: Email Sending & Composition
- [ ] **T2.1** Implement SMTP send service (nodemailer — compose, send, track)
- [ ] **T2.2** Create email compose API (to, cc, bcc, subject, body HTML, attachments)
- [ ] **T2.3** Implement reply/forward logic (proper RE:/FW: subject, quoted body, correct headers)
- [ ] **T2.4** Create email draft save/resume
- [ ] **T2.5** Implement send tracking (store sent emails, link to thread)
- [ ] **T2.6** Add email signature management (per-user HTML signatures)

### Day 6–7: Auto-Link & CRM Integration
- [ ] **T3.1** Implement auto-link engine (match email addresses → contacts, match domain → companies)
- [ ] **T3.2** Log email as activity on linked contact/deal (reuse Sprint 05 Activity model)
- [ ] **T3.3** Create "Send Email" action from contact/deal detail page
- [ ] **T3.4** Show email thread in contact/deal timeline (integrate with unified timeline)
- [ ] **T3.5** Create email-to-deal linking (manual: user links email thread to specific deal)
- [ ] **T3.6** Add last-contacted-at update (auto-update contact.lastContactedAt on email)

### Day 8–9: Email Templates & Bulk Email
- [ ] **T4.1** Create EmailTemplate model (name, subject, body with variables, category)
- [ ] **T4.2** Implement template variable engine ({{contact.firstName}}, {{deal.title}}, {{company.name}})
- [ ] **T4.3** Create template CRUD API + preview endpoint
- [ ] **T4.4** Implement bulk email send (select contacts → pick template → queue via BullMQ)
- [ ] **T4.5** Add email open tracking (1px pixel — optional, privacy-conscious)
- [ ] **T4.6** Add click tracking (URL rewriting through tracking endpoint)

### Day 10–12: Frontend — Email Components for Unified Inbox
- [ ] **T5.1** Build email channel view for Unified Inbox (threaded email list, reading pane — renders when "Email" channel selected in inbox dropdown)
- [ ] **T5.2** Create email thread view (conversation-style, oldest to newest, quoted collapse)
- [ ] **T5.3** Create email compose modal (rich text editor, attachments, template picker, CC/BCC)
- [ ] **T5.4** Create email account settings page (connect IMAP/SMTP, OAuth, shared inbox config)
- [ ] **T5.5** Create template manager page (CRUD, preview, variable insertion)
- [ ] **T5.6** Add email section to contact/deal detail page (linked emails tab)
- [ ] **T5.7** Add "Send Email" button on contact list (quick compose with prefilled recipient)

### Day 13–14: Testing & Polish
- [ ] **T6.1** Write IMAP sync integration test (mock IMAP server)
- [ ] **T6.2** Write email threading test (verify Message-ID/References grouping)
- [ ] **T6.3** Write auto-link test (email → contact/company matching)
- [ ] **T6.4** Write template variable substitution test
- [ ] **T6.5** Write send + track test (compose → send → appears in sent folder)
- [ ] **T6.6** Tenant isolation: email accounts + messages scoped by org

---

## 🔧 Detailed Implementation Guide

### T1.1: Prisma Schema — Email Models

```prisma
// Add to packages/database/prisma/schema.prisma

model EmailAccount {
  id            String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId         String    @map("org_id") @db.Uuid

  // Account info
  name          String    @db.VarChar(100)         // Display name ("Sales Inbox", "My Email")
  emailAddress  String    @map("email_address") @db.VarChar(320)
  accountType   EmailAccountType @map("account_type")  // PERSONAL, SHARED

  // IMAP config
  imapHost      String?   @map("imap_host") @db.VarChar(255)
  imapPort      Int?      @map("imap_port")
  imapSecure    Boolean   @default(true) @map("imap_secure")

  // SMTP config
  smtpHost      String?   @map("smtp_host") @db.VarChar(255)
  smtpPort      Int?      @map("smtp_port")
  smtpSecure    Boolean   @default(true) @map("smtp_secure")

  // Auth — encrypted at rest
  authType      EmailAuthType @default(CREDENTIALS) @map("auth_type")
  encryptedPassword String? @map("encrypted_password") @db.Text  // AES-256 encrypted
  oauthProvider String?   @map("oauth_provider") @db.VarChar(20)  // google, microsoft
  oauthTokens   Json?     @map("oauth_tokens") @db.JsonB          // {accessToken, refreshToken, expiresAt}

  // Sync state
  lastSyncedAt  DateTime? @map("last_synced_at")
  lastSyncedUid Int?      @map("last_synced_uid")
  uidValidity   Int?      @map("uid_validity")
  syncStatus    SyncStatus @default(IDLE) @map("sync_status")
  syncError     String?   @map("sync_error") @db.Text

  // Signature
  signature     String?   @db.Text                 // HTML signature

  // Ownership
  userId        String?   @map("user_id") @db.Uuid  // null for shared inboxes
  isActive      Boolean   @default(true) @map("is_active")

  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")

  // Relations
  organization Organization @relation(fields: [orgId], references: [id])
  user         User?     @relation(fields: [userId], references: [id])
  emails       Email[]
  sharedUsers  EmailAccountUser[]

  @@index([orgId])
  @@index([userId])
  @@map("email_accounts")
}

// Junction table for shared inbox access
model EmailAccountUser {
  emailAccountId String @map("email_account_id") @db.Uuid
  userId         String @map("user_id") @db.Uuid

  emailAccount EmailAccount @relation(fields: [emailAccountId], references: [id], onDelete: Cascade)
  user         User         @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@id([emailAccountId, userId])
  @@map("email_account_users")
}

model Email {
  id              String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId           String    @map("org_id") @db.Uuid
  emailAccountId  String    @map("email_account_id") @db.Uuid

  // Threading — EspoCRM pattern: Message-ID + References for thread assembly
  messageId       String?   @map("message_id") @db.VarChar(500) @unique
  inReplyTo       String?   @map("in_reply_to") @db.VarChar(500)
  references      String[]                                          // Array of Message-IDs in thread

  // Thread grouping
  threadId        String?   @map("thread_id") @db.Uuid

  // Email fields
  fromAddress     String    @map("from_address") @db.VarChar(320)
  fromName        String?   @map("from_name") @db.VarChar(255)
  toAddresses     Json      @map("to_addresses") @db.JsonB          // [{address, name}]
  ccAddresses     Json?     @map("cc_addresses") @db.JsonB
  bccAddresses    Json?     @map("bcc_addresses") @db.JsonB
  subject         String?   @db.VarChar(998)                        // RFC 2822 limit
  bodyHtml        String?   @map("body_html") @db.Text
  bodyText        String?   @map("body_text") @db.Text
  snippet         String?   @db.VarChar(300)                        // First 300 chars for preview

  // Classification
  direction       EmailDirection                                    // INBOUND, OUTBOUND
  folder          String    @default("inbox") @db.VarChar(50)       // inbox, sent, drafts, trash, archive
  isRead          Boolean   @default(false) @map("is_read")
  isStarred       Boolean   @default(false) @map("is_starred")
  isDraft         Boolean   @default(false) @map("is_draft")

  // CRM linking
  contactId       String?   @map("contact_id") @db.Uuid
  companyId       String?   @map("company_id") @db.Uuid
  dealId          String?   @map("deal_id") @db.Uuid

  // Tracking
  openCount       Int       @default(0) @map("open_count")
  lastOpenedAt    DateTime? @map("last_opened_at")
  clickCount      Int       @default(0) @map("click_count")

  // IMAP metadata
  imapUid         Int?      @map("imap_uid")
  imapFolder      String?   @map("imap_folder") @db.VarChar(100)

  // Timestamps
  sentAt          DateTime? @map("sent_at")
  receivedAt      DateTime  @map("received_at")
  createdAt       DateTime  @default(now()) @map("created_at")

  // Relations
  organization Organization  @relation(fields: [orgId], references: [id])
  emailAccount  EmailAccount  @relation(fields: [emailAccountId], references: [id])
  thread        EmailThread?  @relation(fields: [threadId], references: [id])
  contact       Contact?      @relation(fields: [contactId], references: [id])
  company       Company?      @relation(fields: [companyId], references: [id])
  deal          Deal?         @relation(fields: [dealId], references: [id])
  attachments   EmailAttachment[]

  @@index([orgId, emailAccountId, folder])
  @@index([orgId, threadId])
  @@index([orgId, contactId])
  @@index([orgId, dealId])
  @@index([orgId, receivedAt])
  @@index([messageId])
  @@map("emails")
}

model EmailThread {
  id            String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId         String   @map("org_id") @db.Uuid
  subject       String?  @db.VarChar(998)          // Normalized subject (stripped RE:/FW:)
  lastMessageAt DateTime @map("last_message_at")
  messageCount  Int      @default(1) @map("message_count")
  
  // CRM link (thread-level)
  contactId     String?  @map("contact_id") @db.Uuid
  dealId        String?  @map("deal_id") @db.Uuid

  organization Organization @relation(fields: [orgId], references: [id])
  emails       Email[]

  @@index([orgId, lastMessageAt])
  @@map("email_threads")
}

model EmailAttachment {
  id          String @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  emailId     String @map("email_id") @db.Uuid
  fileName    String @map("file_name") @db.VarChar(255)
  mimeType    String @map("mime_type") @db.VarChar(100)
  size        Int                                        // Bytes
  storageKey  String @map("storage_key") @db.VarChar(500) // S3/MinIO key
  
  email Email @relation(fields: [emailId], references: [id], onDelete: Cascade)
  
  @@index([emailId])
  @@map("email_attachments")
}

model EmailTemplate {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid
  name        String   @db.VarChar(100)
  subject     String   @db.VarChar(998)
  bodyHtml    String   @map("body_html") @db.Text
  category    String?  @db.VarChar(50)             // follow_up, introduction, proposal, etc.
  variables   String[] @default([])                 // ["contact.firstName", "deal.title", ...]
  isShared    Boolean  @default(true) @map("is_shared")
  createdById String   @map("created_by_id") @db.Uuid
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  organization Organization @relation(fields: [orgId], references: [id])
  createdBy    User         @relation(fields: [createdById], references: [id])

  @@index([orgId, category])
  @@map("email_templates")
}

// --- Enums ---

enum EmailAccountType {
  PERSONAL
  SHARED

  @@map("email_account_type")
}

enum EmailAuthType {
  CREDENTIALS
  OAUTH

  @@map("email_auth_type")
}

enum EmailDirection {
  INBOUND
  OUTBOUND

  @@map("email_direction")
}

enum SyncStatus {
  IDLE
  SYNCING
  ERROR

  @@map("sync_status")
}
```

---

### T1.3–T1.8: IMAP Sync Service

```typescript
// apps/api/src/modules/email/services/imap-sync.service.ts

import { Injectable, Logger } from '@nestjs/common';
import { ImapFlow } from 'imapflow';
import { simpleParser, ParsedMail } from 'mailparser';
import { PrismaService } from '../../core/database/prisma.service';
import { StorageService } from '../../shared/services/storage.service';
import { EncryptionService } from '../../shared/services/encryption.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class ImapSyncService {
  private readonly logger = new Logger(ImapSyncService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
    private readonly encryption: EncryptionService,
    private readonly events: EventEmitter2,
  ) {}

  async syncAccount(accountId: string) {
    const account = await this.prisma.emailAccount.findUnique({ where: { id: accountId } });
    if (!account || !account.isActive) return;

    // Mark syncing
    await this.prisma.emailAccount.update({
      where: { id: accountId },
      data: { syncStatus: 'SYNCING', syncError: null },
    });

    let client: ImapFlow | null = null;
    try {
      client = await this.connect(account);
      await client.mailboxOpen('INBOX');

      // Incremental sync: fetch only new messages since last UID
      const searchCriteria: any = account.lastSyncedUid
        ? { uid: `${account.lastSyncedUid + 1}:*` }
        : { since: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }; // Last 30 days on first sync

      let processedCount = 0;
      let lastUid = account.lastSyncedUid || 0;

      for await (const message of client.fetch(searchCriteria, {
        envelope: true,
        source: true,
        uid: true,
        flags: true,
      })) {
        try {
          const parsed = await simpleParser(message.source);
          await this.processMessage(account, parsed, message.uid, message.flags);
          lastUid = Math.max(lastUid, message.uid);
          processedCount++;
        } catch (err) {
          this.logger.warn(`Failed to process UID ${message.uid}: ${err.message}`);
        }
      }

      // Update sync state
      await this.prisma.emailAccount.update({
        where: { id: accountId },
        data: {
          lastSyncedAt: new Date(),
          lastSyncedUid: lastUid,
          syncStatus: 'IDLE',
        },
      });

      this.logger.log(`Synced ${processedCount} emails for account ${account.emailAddress}`);

    } catch (err: any) {
      this.logger.error(`Sync failed for ${account.emailAddress}: ${err.message}`);
      await this.prisma.emailAccount.update({
        where: { id: accountId },
        data: { syncStatus: 'ERROR', syncError: err.message },
      });
    } finally {
      if (client) await client.logout().catch(() => {});
    }
  }

  private async connect(account: any): Promise<ImapFlow> {
    const password = account.authType === 'CREDENTIALS'
      ? this.encryption.decrypt(account.encryptedPassword)
      : undefined;

    const client = new ImapFlow({
      host: account.imapHost,
      port: account.imapPort || 993,
      secure: account.imapSecure,
      auth: account.authType === 'OAUTH' ? {
        user: account.emailAddress,
        accessToken: account.oauthTokens?.accessToken,
      } : {
        user: account.emailAddress,
        pass: password,
      },
      logger: false,
    });

    await client.connect();
    return client;
  }

  private async processMessage(account: any, parsed: ParsedMail, uid: number, flags: Set<string>) {
    // Skip if already exists
    if (parsed.messageId) {
      const existing = await this.prisma.email.findUnique({ where: { messageId: parsed.messageId } });
      if (existing) return;
    }

    // Threading: find or create thread
    const threadId = await this.resolveThread(account.orgId, parsed);

    // Auto-link to CRM entities
    const crmLinks = await this.autoLink(account.orgId, parsed);

    // Store attachments
    const attachmentData = [];
    for (const att of parsed.attachments || []) {
      const key = `${account.orgId}/emails/${parsed.messageId || uid}/${att.filename}`;
      await this.storage.upload(key, att.content, att.contentType);
      attachmentData.push({
        fileName: att.filename || 'attachment',
        mimeType: att.contentType,
        size: att.size,
        storageKey: key,
      });
    }

    const email = await this.prisma.email.create({
      data: {
        orgId: account.orgId,
        emailAccountId: account.id,
        messageId: parsed.messageId || null,
        inReplyTo: parsed.inReplyTo || null,
        references: (parsed.references || []) as string[],
        threadId,
        fromAddress: parsed.from?.value?.[0]?.address || '',
        fromName: parsed.from?.value?.[0]?.name || null,
        toAddresses: parsed.to?.value?.map((a) => ({ address: a.address, name: a.name })) || [],
        ccAddresses: parsed.cc?.value?.map((a) => ({ address: a.address, name: a.name })) || null,
        subject: parsed.subject || null,
        bodyHtml: parsed.html || null,
        bodyText: parsed.text || null,
        snippet: (parsed.text || '').substring(0, 300),
        direction: 'INBOUND',
        folder: 'inbox',
        isRead: flags.has('\\Seen'),
        receivedAt: parsed.date || new Date(),
        imapUid: uid,
        imapFolder: 'INBOX',
        contactId: crmLinks.contactId,
        companyId: crmLinks.companyId,
        attachments: { create: attachmentData },
      },
    });

    // Update thread message count
    if (threadId) {
      await this.prisma.emailThread.update({
        where: { id: threadId },
        data: { messageCount: { increment: 1 }, lastMessageAt: email.receivedAt },
      });
    }

    // Update contact lastContactedAt
    if (crmLinks.contactId) {
      await this.prisma.contact.update({
        where: { id: crmLinks.contactId },
        data: { lastContactedAt: email.receivedAt },
      });
    }

    // Emit for real-time notification
    this.events.emit('email.received', { email, accountId: account.id, orgId: account.orgId });
  }

  // --- Threading Logic (EspoCRM/Krayin pattern) ---
  private async resolveThread(orgId: string, parsed: ParsedMail): Promise<string | null> {
    // Strategy 1: Match via In-Reply-To header
    if (parsed.inReplyTo) {
      const parent = await this.prisma.email.findUnique({ where: { messageId: parsed.inReplyTo } });
      if (parent?.threadId) return parent.threadId;
    }

    // Strategy 2: Match via References header chain
    if (parsed.references?.length) {
      for (const ref of parsed.references as string[]) {
        const match = await this.prisma.email.findUnique({ where: { messageId: ref } });
        if (match?.threadId) return match.threadId;
      }
    }

    // Strategy 3: Match by normalized subject + participants (last resort)
    const normalizedSubject = this.normalizeSubject(parsed.subject || '');
    if (normalizedSubject) {
      const fromAddr = parsed.from?.value?.[0]?.address;
      const existing = await this.prisma.emailThread.findFirst({
        where: {
          orgId,
          subject: normalizedSubject,
          lastMessageAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, // Within 7 days
        },
        include: { emails: { select: { fromAddress: true, toAddresses: true }, take: 1 } },
      });
      if (existing) return existing.id;
    }

    // Create new thread
    const thread = await this.prisma.emailThread.create({
      data: {
        orgId,
        subject: this.normalizeSubject(parsed.subject || ''),
        lastMessageAt: parsed.date || new Date(),
      },
    });
    return thread.id;
  }

  // Strip RE: FW: Fwd: etc.
  private normalizeSubject(subject: string): string {
    return subject.replace(/^(re|fw|fwd):\s*/gi, '').trim();
  }

  // --- Auto-Link to CRM entities ---
  private async autoLink(orgId: string, parsed: ParsedMail): Promise<{ contactId?: string; companyId?: string }> {
    const allAddresses = [
      ...(parsed.from?.value || []),
      ...(parsed.to?.value || []),
      ...(parsed.cc?.value || []),
    ].map((a) => a.address?.toLowerCase()).filter(Boolean);

    // Find matching contacts
    for (const addr of allAddresses) {
      const contact = await this.prisma.contact.findFirst({
        where: { orgId, email: addr, deletedAt: null },
      });
      if (contact) return { contactId: contact.id, companyId: contact.companyId || undefined };
    }

    // Find matching companies by domain
    for (const addr of allAddresses) {
      const domain = addr?.split('@')[1];
      if (domain && !['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'].includes(domain)) {
        const company = await this.prisma.company.findFirst({
          where: { orgId, domain, deletedAt: null },
        });
        if (company) return { companyId: company.id };
      }
    }

    return {};
  }
}
```

---

### T2.1–T2.6: Email Send Service

```typescript
// apps/api/src/modules/email/services/email-send.service.ts

import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { PrismaService } from '../../core/database/prisma.service';
import { EncryptionService } from '../../shared/services/encryption.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class EmailSendService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
    private readonly events: EventEmitter2,
  ) {}

  async send(orgId: string, userId: string, data: ComposeEmailDto) {
    const account = await this.prisma.emailAccount.findFirst({
      where: { id: data.emailAccountId, orgId },
    });
    if (!account) throw new Error('Email account not found');

    const transporter = this.createTransporter(account);

    // Generate Message-ID
    const messageId = `<${Date.now()}.${Math.random().toString(36).slice(2)}@${account.emailAddress.split('@')[1]}>`;

    // Build reply/forward headers
    const headers: any = { 'Message-ID': messageId };
    if (data.inReplyTo) headers['In-Reply-To'] = data.inReplyTo;
    if (data.references?.length) headers['References'] = data.references.join(' ');

    // Add tracking pixel (optional)
    let bodyHtml = data.bodyHtml;
    let trackingId: string | undefined;
    if (data.enableTracking) {
      trackingId = crypto.randomUUID();
      const pixel = `<img src="${process.env.API_URL}/api/email/track/${trackingId}/open.png" width="1" height="1" style="display:none" />`;
      bodyHtml = bodyHtml + pixel;
    }

    // Append signature
    if (account.signature && !data.skipSignature) {
      bodyHtml = bodyHtml + '<br/><div class="email-signature">' + account.signature + '</div>';
    }

    // Send via SMTP
    const result = await transporter.sendMail({
      from: `"${account.name}" <${account.emailAddress}>`,
      to: data.to.join(', '),
      cc: data.cc?.join(', '),
      bcc: data.bcc?.join(', '),
      subject: data.subject,
      html: bodyHtml,
      text: data.bodyText,
      headers,
      attachments: data.attachments?.map((a) => ({
        filename: a.fileName,
        path: a.url,
      })),
    });

    // Resolve thread for reply/forward
    let threadId = data.threadId;
    if (!threadId && data.inReplyTo) {
      const parent = await this.prisma.email.findUnique({ where: { messageId: data.inReplyTo } });
      threadId = parent?.threadId || undefined;
    }

    // Auto-link to CRM
    const contactLink = await this.findContactByEmail(orgId, data.to[0]);

    // Store in DB
    const email = await this.prisma.email.create({
      data: {
        orgId,
        emailAccountId: account.id,
        messageId,
        inReplyTo: data.inReplyTo,
        references: data.references || [],
        threadId,
        fromAddress: account.emailAddress,
        fromName: account.name,
        toAddresses: data.to.map((a) => ({ address: a })),
        ccAddresses: data.cc?.map((a) => ({ address: a })) || null,
        subject: data.subject,
        bodyHtml,
        bodyText: data.bodyText,
        snippet: (data.bodyText || '').substring(0, 300),
        direction: 'OUTBOUND',
        folder: 'sent',
        isRead: true,
        sentAt: new Date(),
        receivedAt: new Date(),
        contactId: contactLink?.contactId,
        companyId: contactLink?.companyId,
        dealId: data.dealId,
      },
    });

    // Update thread
    if (threadId) {
      await this.prisma.emailThread.update({
        where: { id: threadId },
        data: { messageCount: { increment: 1 }, lastMessageAt: new Date() },
      });
    }

    // Update contact lastContactedAt
    if (contactLink?.contactId) {
      await this.prisma.contact.update({
        where: { id: contactLink.contactId },
        data: { lastContactedAt: new Date() },
      });
    }

    this.events.emit('email.sent', { email, userId, orgId });
    return email;
  }

  // --- Draft management ---
  async saveDraft(orgId: string, userId: string, data: ComposeEmailDto) {
    return this.prisma.email.create({
      data: {
        orgId,
        emailAccountId: data.emailAccountId,
        fromAddress: '', // filled on send
        toAddresses: data.to?.map((a) => ({ address: a })) || [],
        subject: data.subject || '',
        bodyHtml: data.bodyHtml,
        bodyText: data.bodyText,
        direction: 'OUTBOUND',
        folder: 'drafts',
        isDraft: true,
        isRead: true,
        receivedAt: new Date(),
      },
    });
  }

  private createTransporter(account: any) {
    const password = account.authType === 'CREDENTIALS'
      ? this.encryption.decrypt(account.encryptedPassword)
      : undefined;

    return nodemailer.createTransport({
      host: account.smtpHost,
      port: account.smtpPort || 587,
      secure: account.smtpSecure,
      auth: account.authType === 'OAUTH' ? {
        type: 'OAuth2',
        user: account.emailAddress,
        accessToken: account.oauthTokens?.accessToken,
      } : {
        user: account.emailAddress,
        pass: password,
      },
    });
  }

  private async findContactByEmail(orgId: string, email: string) {
    const contact = await this.prisma.contact.findFirst({
      where: { orgId, email: email.toLowerCase(), deletedAt: null },
    });
    return contact ? { contactId: contact.id, companyId: contact.companyId } : null;
  }
}
```

---

### T4.2: Template Variable Engine

```typescript
// apps/api/src/modules/email/services/template.service.ts

@Injectable()
export class TemplateService {
  constructor(private readonly prisma: PrismaService) {}

  // Available variables per entity type
  private readonly variableMap: Record<string, (data: any) => Record<string, string>> = {
    contact: (c) => ({
      'contact.firstName': c.firstName || '',
      'contact.lastName': c.lastName || '',
      'contact.fullName': `${c.firstName} ${c.lastName || ''}`.trim(),
      'contact.email': c.email || '',
      'contact.phone': c.phone || '',
      'contact.jobTitle': c.jobTitle || '',
      'contact.company': c.company?.name || '',
    }),
    company: (co) => ({
      'company.name': co.name || '',
      'company.domain': co.domain || '',
      'company.industry': co.industry || '',
    }),
    deal: (d) => ({
      'deal.title': d.title || '',
      'deal.value': d.value?.toString() || '',
      'deal.stage': d.stage?.name || '',
      'deal.expectedClose': d.expectedCloseDate?.toLocaleDateString('en-IN') || '',
    }),
    user: (u) => ({
      'user.name': u.name || '',
      'user.email': u.email || '',
    }),
  };

  async renderTemplate(
    orgId: string,
    templateId: string,
    context: { contactId?: string; companyId?: string; dealId?: string; userId: string },
  ): Promise<{ subject: string; bodyHtml: string }> {
    const template = await this.prisma.emailTemplate.findFirst({ where: { id: templateId, orgId } });
    if (!template) throw new Error('Template not found');

    // Gather all variable data
    const vars: Record<string, string> = {};

    if (context.contactId) {
      const contact = await this.prisma.contact.findUnique({
        where: { id: context.contactId },
        include: { company: true },
      });
      if (contact) Object.assign(vars, this.variableMap.contact(contact));
    }
    if (context.companyId) {
      const company = await this.prisma.company.findUnique({ where: { id: context.companyId } });
      if (company) Object.assign(vars, this.variableMap.company(company));
    }
    if (context.dealId) {
      const deal = await this.prisma.deal.findUnique({
        where: { id: context.dealId },
        include: { stage: true },
      });
      if (deal) Object.assign(vars, this.variableMap.deal(deal));
    }
    const user = await this.prisma.user.findUnique({ where: { id: context.userId } });
    if (user) Object.assign(vars, this.variableMap.user(user));

    // Replace {{variable}} placeholders
    let subject = template.subject;
    let bodyHtml = template.bodyHtml;
    for (const [key, value] of Object.entries(vars)) {
      const regex = new RegExp(`\\{\\{\\s*${key.replace('.', '\\.')}\\s*\\}\\}`, 'g');
      subject = subject.replace(regex, value);
      bodyHtml = bodyHtml.replace(regex, value);
    }

    return { subject, bodyHtml };
  }

  // List available variables for template editor
  getAvailableVariables(): { category: string; variables: { key: string; label: string }[] }[] {
    return [
      { category: 'Contact', variables: [
        { key: 'contact.firstName', label: 'First Name' },
        { key: 'contact.lastName', label: 'Last Name' },
        { key: 'contact.fullName', label: 'Full Name' },
        { key: 'contact.email', label: 'Email' },
        { key: 'contact.phone', label: 'Phone' },
        { key: 'contact.jobTitle', label: 'Job Title' },
        { key: 'contact.company', label: 'Company Name' },
      ]},
      { category: 'Deal', variables: [
        { key: 'deal.title', label: 'Deal Title' },
        { key: 'deal.value', label: 'Deal Value' },
        { key: 'deal.stage', label: 'Current Stage' },
        { key: 'deal.expectedClose', label: 'Expected Close Date' },
      ]},
      { category: 'Sender', variables: [
        { key: 'user.name', label: 'Your Name' },
        { key: 'user.email', label: 'Your Email' },
      ]},
    ];
  }
}
```

---

### T5.1–T5.3: Frontend — Email Inbox

```
apps/web/src/app/(dashboard)/email/
├── page.tsx                          # Inbox layout (3-column)
├── compose/
│   └── page.tsx                      # Full compose page (for new window)
├── components/
│   ├── inbox-layout.tsx              # 3-column: sidebar, list, reading pane
│   ├── folder-sidebar.tsx            # Inbox, Sent, Drafts, Trash, Archive
│   ├── email-list.tsx                # Email thread list (subject, snippet, time, avatar)
│   ├── email-list-item.tsx           # Single row: unread bold, star, attachment icon
│   ├── email-thread-view.tsx         # Full thread: messages oldest→newest
│   ├── email-message.tsx             # Single message in thread: from, to, body, attachments
│   ├── compose-modal.tsx             # Rich text compose with template picker
│   ├── template-picker.tsx           # Dropdown: select template → auto-fill
│   ├── attachment-list.tsx           # File pills with download action
│   └── account-settings.tsx          # Connect IMAP/SMTP, OAuth buttons
└── hooks/
    ├── use-emails.ts                 # React Query: emails by folder
    ├── use-email-thread.ts           # Single thread messages
    ├── use-send-email.ts             # Mutation: compose + send
    └── use-email-accounts.ts         # Account list + sync status
```

#### Inbox Layout

```
┌─────────────────────────────────────────────────────────────────────┐
│  📧 Email                    [Compose ✏️]                           │
├──────────┬─────────────────────┬────────────────────────────────────┤
│ FOLDERS  │  THREADS            │  MESSAGE VIEW                      │
│          │                     │                                     │
│ 📥 Inbox │  ● Project Proposal │  From: Amit Shah <amit@acme.in>   │
│    (12)  │    Amit Shah · 2h   │  To: you@company.com              │
│ 📤 Sent  │    "Let's discuss   │  CC: ravi@acme.in                 │
│ 📝 Drafts│     the proposal..  │  Date: 14 Feb 2026, 8:30 AM       │
│    (2)   │                     │                                     │
│ 🗑️ Trash │  Re: Q1 Forecast    │  Hi Team,                         │
│ 📁 Archv │    Priya M · 5h     │                                    │
│          │    "Updated numbers  │  Please find attached the revised │
│ ACCOUNTS │     attached..."     │  proposal for the Q1 project.     │
│ ✅ Sales │                     │                                     │
│ ✅ Suprt │  New Lead Inquiry    │  Key changes:                     │
│          │    john@web.com · 1d │  - Budget increased to ₹15L       │
│ [+ Add]  │    ⭐ 📎            │  - Timeline moved to March        │
│          │    "Interested in    │                                     │
│          │     your product..." │  📎 proposal_v2.pdf (1.2 MB)      │
│          │                     │  📎 timeline.xlsx (45 KB)          │
│          │                     │                                     │
│          │                     │  [Reply] [Forward] [Link to Deal]  │
└──────────┴─────────────────────┴────────────────────────────────────┘
```

---

## 📦 Extraction Sources for This Sprint

| Task | Source Repo | What to Extract | License | Action |
|:--|:--|:--|:--|:--|
| Email model + threading | Krayin CRM | `Email.php` (128 lines), InboundEmailProcessor | ✅ MIT | Port schema + processor pattern |
| IMAP sync helpers | Krayin CRM | `packages/Webkul/Email/src/Helpers/` (5 files) | ✅ MIT | Port to imapflow |
| Email CLI sync command | Krayin CRM | `Console/` (1 artisan command) | ✅ MIT | Port to NestJS cron |
| Email templates | Krayin CRM | Template model + variable system | ✅ MIT | Port + extend variables |
| Email tools (22 files) | EspoCRM | SendService, InboxService, threading | ⚠️ AGPL | **Study: thread assembly, draft mgmt** |
| Mail core (67 files) | EspoCRM | IMAP sync, MIME parsing, filters | ⚠️ AGPL | **Study: incremental sync pattern** |
| Email filters | EspoCRM | EmailFilter entity (auto-assign, routing) | ⚠️ AGPL | **Study: future phase** |
| Inbox channel pattern | Chatwoot | Channel::Email routing to conversation | ✅ MIT | Adapt for shared inbox concept |

---

## ✅ Sprint 06 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | Connect IMAP account (Gmail/Outlook/custom) | Add account → IMAP connection succeeds, test email fetched |
| AC2 | Incremental sync fetches only new emails | Sync twice → second sync only gets messages since last UID |
| AC3 | Emails threaded correctly | Reply chain groups under single thread with correct order |
| AC4 | Send email via SMTP | Compose + send → email delivered, stored in sent folder |
| AC5 | Reply/Forward preserves thread | Reply → correct In-Reply-To + References headers, thread updated |
| AC6 | Auto-link matches emails to contacts | Receive email from known contact → email.contactId set |
| AC7 | Auto-link matches domain to company | Email from user@acme.in → linked to Acme company |
| AC8 | Email appears in contact/deal timeline | Contact detail → Emails tab shows linked thread |
| AC9 | Template variables substitute correctly | Template with {{contact.firstName}} → rendered with "John" |
| AC10 | Draft saves and resumes | Save draft → reload → draft available with content |
| AC11 | Attachments stored and downloadable | Email with attachment → stored in S3, downloadable link works |
| AC12 | Tenant isolation: emails scoped by org | Org A emails invisible to Org B |

---

## 🔗 Module Structure After Sprint 06

```
apps/api/src/modules/
├── auth/          (Sprint 02)
├── organization/  (Sprint 02)
├── contact/       (Sprint 03)
├── company/       (Sprint 03)
├── tag/           (Sprint 03)
├── deal/          (Sprint 04)
├── activity/      (Sprint 05)
├── email/
│   ├── email.module.ts
│   ├── email.controller.ts          # CRUD, folder management, read/star
│   ├── email-compose.controller.ts  # Compose, reply, forward, send
│   ├── email-account.controller.ts  # Account CRUD, connect, disconnect
│   ├── template.controller.ts       # Template CRUD, preview, variables
│   ├── services/
│   │   ├── imap-sync.service.ts     # IMAP connection + incremental sync
│   │   ├── email-send.service.ts    # SMTP compose + send + tracking
│   │   ├── template.service.ts      # Variable engine + rendering
│   │   ├── auto-link.service.ts     # Email → Contact/Company matching
│   │   └── encryption.service.ts    # AES-256 for passwords
│   ├── workers/
│   │   ├── imap-sync.worker.ts      # BullMQ: periodic sync + on-demand
│   │   └── bulk-email.worker.ts     # BullMQ: send bulk emails
│   ├── cron/
│   │   └── email-sync.cron.ts       # Every 5 min: sync all active accounts
│   └── dto/
│       ├── compose-email.dto.ts
│       ├── create-account.dto.ts
│       └── create-template.dto.ts
├── shared/        (Sprint 01–03)
├── core/          (Sprint 01)
└── health/        (Sprint 01)
```

---

## 🔐 Security Notes

| Concern | Mitigation |
|:--|:--|
| **IMAP/SMTP credentials at rest** | AES-256-GCM encryption via `EncryptionService` using env `ENCRYPTION_KEY` |
| **OAuth tokens** | Stored in encrypted JSONB, auto-refresh before expiry |
| **Email body XSS** | Sanitize HTML with DOMPurify before rendering in frontend |
| **Attachment uploads** | Validate file type + size limits (10MB default), virus scan hook (future) |
| **Tracking pixel privacy** | Open tracking is opt-in per template, documented in settings |
| **Shared inbox access** | Only users in `EmailAccountUser` junction can access shared inbox emails |

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~250 (Krayin email model + processor patterns) | |
| Lines Written New | ~4200 | |
| Extraction Ratio | ~6% | |
| MIT Lines | ~250 (Krayin Email package) | |
| AGPL Lines | 0 (EspoCRM email tools studied, fully rewritten) | |
| DB Migrations | 1 (EmailAccount, Email, EmailThread, EmailAttachment, EmailTemplate, Reminder) | |
| API Endpoints | ~20 (emails: 8, accounts: 4, compose: 3, templates: 4, tracking: 1) | |
| UI Pages | 5 (inbox, compose, thread view, account settings, template manager) | |
| Tests Written | ~15 (IMAP sync, threading, auto-link, templates, send, isolation) | |

---

> **Next Sprint**: [Sprint_07_Workflow_Automation.md](Sprint_07_Workflow_Automation.md) — Event-driven workflow engine, condition builder, automated actions  
> **Phase 1 Status**: 6 of 8 sprints complete → CRM MVP nearly feature-complete
