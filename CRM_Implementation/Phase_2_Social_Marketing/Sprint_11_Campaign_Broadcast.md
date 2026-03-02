# Sprint 11: Campaign Hub & Broadcast Messaging

> **Phase**: 2 — Social Marketing | **Duration**: 2 weeks (Days 141–154)  
> **Goal**: Campaign Hub (tabbed: Campaigns · Calendar · Activity), multi-channel campaign engine, audience segmentation, scheduled broadcast sends, A/B testing, drip sequences, campaign analytics  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: Sprints 09–10 complete (WhatsApp templates, IG/FB posting, unified inbox operational)  
> **Key Extraction Sources**: Chatwoot (MIT — Campaign model, audience filters, one-off/ongoing campaigns), Whatomate (AGPL — WhatsApp campaign sends, contact segmentation — study only), AiSensy (commercial — broadcast UX, scheduled sends — study only)
>
> **⚠️ UI Note**: The sidebar entry is **"Campaigns"** (megaphone icon) which opens the **Campaign Hub** — a tabbed interface with: **Campaigns** (list, wizard, analytics), **Calendar** (FullCalendar from Sprint 05 APIs), **Activity** (timeline from Sprint 05 APIs). KPI stat cards (Total Campaigns, Active, Scheduled, Completion Rate) and an Export button appear at the top.

---

## 📋 Sprint Checklist

### Day 1–3: Audience Segmentation Engine
- [ ] **T1.1** Create Audience, AudienceRule Prisma models
- [ ] **T1.2** Build SegmentationService (filter contacts by attribute, tag, activity, deal stage, channel)
- [ ] **T1.3** Implement rule types: property match, tag inclusion, deal stage, last activity date, channel subscribed, custom attribute
- [ ] **T1.4** Add AND/OR rule group logic (reuse ConditionEvaluator from Sprint 07)
- [ ] **T1.5** Create dynamic vs static segments (dynamic: recalculated at send time; static: snapshot at creation)
- [ ] **T1.6** Build audience preview (show matching contact count + sample before campaign send)
- [ ] **T1.7** Add opt-out/unsubscribe tracking per channel (contact.channelOptOuts: string[])

### Day 4–6: Campaign Engine
- [ ] **T2.1** Create Campaign, CampaignMessage, CampaignRecipient Prisma models
- [ ] **T2.2** Build campaign types: one-off broadcast, scheduled broadcast, drip sequence
- [ ] **T2.3** Implement one-off broadcast (select audience → compose → send immediately)
- [ ] **T2.4** Implement scheduled broadcast (select audience → compose → pick date/time → BullMQ delayed)
- [ ] **T2.5** Implement drip sequence (multi-step campaign: Day 0 → Day 3 → Day 7, with exit conditions)
- [ ] **T2.6** Add multi-channel support (WhatsApp template, Instagram DM, Facebook message, Email — per campaign)
- [ ] **T2.7** Build throttled send queue (BullMQ rate limiter: max N messages/second to avoid API limits)
- [ ] **T2.8** Handle per-recipient personalization ({{contact.firstName}}, {{deal.title}}, {{company.name}})

### Day 7–8: A/B Testing + Smart Send
- [ ] **T3.1** Create A/B test variant support (2–4 variants per campaign)
- [ ] **T3.2** Implement random split (50/50, 33/33/33, custom ratios)
- [ ] **T3.3** Add winner selection logic (best open rate / click rate / reply rate after test window)
- [ ] **T3.4** Implement "send to remaining" after A/B winner determined
- [ ] **T3.5** Add smart send time (per-contact optimal send time based on past engagement — v2 placeholder)

### Day 9–11: Campaign UI
- [ ] **T4.1** Create campaign list page (drafts, scheduled, active, completed)
- [ ] **T4.2** Build campaign creation wizard (4 steps: Type → Audience → Compose → Schedule/Review)
- [ ] **T4.3** Create audience builder UI (visual rule builder with AND/OR groups, contact count preview)
- [ ] **T4.4** Create message composer per channel (WhatsApp: template picker, IG: text, FB: text + quick replies, Email: rich editor)
- [ ] **T4.5** Create drip sequence builder (timeline view: step cards with delay between)
- [ ] **T4.6** Create A/B test setup UI (variant tabs, split ratio slider, winner criteria, test duration)
- [ ] **T4.7** Create campaign detail/analytics page (stats, recipient list, delivery funnel)

### Day 12–14: Analytics + Testing
- [ ] **T5.1** Build campaign analytics service (sent, delivered, read, replied, clicked, failed, opted-out)
- [ ] **T5.2** Create delivery funnel visualization (sent → delivered → read → replied)
- [ ] **T5.3** Add per-recipient status tracking (each contact's delivery journey)
- [ ] **T5.4** Write campaign send integration test (audience resolved → messages queued → delivered)
- [ ] **T5.5** Write drip sequence test (step 1 sends → delay → step 2 sends → exit condition stops)
- [ ] **T5.6** Write A/B test (split → variants sent → winner selected → remainder sent)
- [ ] **T5.7** Write opt-out test (contact opts out → excluded from future campaigns)
- [ ] **T5.8** Tenant isolation: campaigns scoped by org

---

## 🔧 Detailed Implementation Guide

### T1.1 + T2.1: Prisma Schema

```prisma
// Audience Segmentation

model Audience {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid

  name        String   @db.VarChar(100)
  description String?  @db.Text

  // Segment type
  segmentType SegmentType @default(DYNAMIC) @map("segment_type")

  // Filter rules (reuses workflow ConditionGroup format)
  rules       Json     @db.JsonB
  // { "operator": "AND", "conditions": [
  //     { "field": "tags", "operator": "contains", "value": "premium" },
  //     { "field": "deal.stage.name", "operator": "equals", "value": "Won" },
  //     { "field": "lastActivityAt", "operator": "older_than", "value": "30d" },
  //     { "operator": "OR", "conditions": [
  //       { "field": "channel", "operator": "subscribed", "value": "WHATSAPP" },
  //       { "field": "channel", "operator": "subscribed", "value": "EMAIL" }
  //     ]}
  //   ]
  // }

  // Cached count (for dynamic)
  cachedCount Int?     @map("cached_count")
  lastCountAt DateTime? @map("last_count_at")

  // Static segment: snapshot of contact IDs
  staticContactIds String[] @default([]) @map("static_contact_ids")

  createdById String   @map("created_by_id") @db.Uuid
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  organization Organization @relation(fields: [orgId], references: [id])
  createdBy    User         @relation(fields: [createdById], references: [id])
  campaigns    Campaign[]

  @@index([orgId])
  @@map("audiences")
}

enum SegmentType {
  DYNAMIC    // Re-evaluated at query time
  STATIC     // Fixed snapshot of contacts

  @@map("segment_type")
}

// Campaign

model Campaign {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid

  name        String   @db.VarChar(150)
  description String?  @db.Text
  
  campaignType CampaignType @map("campaign_type")   // ONE_OFF, SCHEDULED, DRIP

  // Audience
  audienceId  String?  @map("audience_id") @db.Uuid

  // Channel + content
  channel     Channel                                 // WHATSAPP, INSTAGRAM, FACEBOOK, EMAIL
  
  // Message content (for one-off / scheduled)
  messageContent Json? @map("message_content") @db.JsonB
  // WhatsApp: { "templateName": "welcome_offer", "language": "en", "variables": ["{{contact.firstName}}"] }
  // Instagram: { "text": "Hi {{contact.firstName}}! Check out our new..." }
  // Email: { "subject": "...", "body": "...", "templateId": "..." }

  // Drip steps (for DRIP type)
  dripSteps   Json?    @map("drip_steps") @db.JsonB
  // [{ "stepNumber": 1, "delayDays": 0, "content": {...}, "exitCondition": null },
  //  { "stepNumber": 2, "delayDays": 3, "content": {...}, "exitCondition": { "field": "replied", "op": "eq", "value": true } },
  //  { "stepNumber": 3, "delayDays": 7, "content": {...} }]

  // A/B Testing
  isABTest    Boolean  @default(false) @map("is_ab_test")
  abConfig    Json?    @map("ab_config") @db.JsonB
  // { "variants": [
  //     { "id": "A", "weight": 50, "content": {...} },
  //     { "id": "B", "weight": 50, "content": {...} }
  //   ],
  //   "winnerCriteria": "open_rate",     // open_rate, click_rate, reply_rate
  //   "testDurationHours": 24,
  //   "testSamplePercent": 20,           // Test with 20%, send winner to remaining 80%
  //   "winnerId": null
  // }

  // Status
  status      CampaignStatus @default(DRAFT)
  scheduledAt DateTime?  @map("scheduled_at")
  startedAt   DateTime?  @map("started_at")
  completedAt DateTime?  @map("completed_at")

  // Stats (aggregated from recipients)
  totalRecipients Int   @default(0) @map("total_recipients")
  sentCount       Int   @default(0) @map("sent_count")
  deliveredCount  Int   @default(0) @map("delivered_count")
  readCount       Int   @default(0) @map("read_count")
  repliedCount    Int   @default(0) @map("replied_count")
  clickedCount    Int   @default(0) @map("clicked_count")
  failedCount     Int   @default(0) @map("failed_count")
  optedOutCount   Int   @default(0) @map("opted_out_count")

  createdById String   @map("created_by_id") @db.Uuid
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  organization Organization      @relation(fields: [orgId], references: [id])
  audience     Audience?          @relation(fields: [audienceId], references: [id])
  createdBy    User               @relation(fields: [createdById], references: [id])
  recipients   CampaignRecipient[]

  @@index([orgId, status])
  @@index([orgId, scheduledAt])
  @@map("campaigns")
}

model CampaignRecipient {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  campaignId  String   @map("campaign_id") @db.Uuid
  contactId   String   @map("contact_id") @db.Uuid

  // A/B variant assigned
  variantId   String?  @map("variant_id") @db.VarChar(10)  // "A", "B", "C"

  // Drip progress
  currentStep Int?     @map("current_step")
  nextStepAt  DateTime? @map("next_step_at")
  exitedAt    DateTime? @map("exited_at")
  exitReason  String?   @map("exit_reason") @db.VarChar(50) // 'replied', 'opted_out', 'completed'

  // Delivery tracking
  status       RecipientStatus @default(PENDING)
  sentAt       DateTime? @map("sent_at")
  deliveredAt  DateTime? @map("delivered_at")
  readAt       DateTime? @map("read_at")
  repliedAt    DateTime? @map("replied_at")
  clickedAt    DateTime? @map("clicked_at")
  failedAt     DateTime? @map("failed_at")
  failedReason String?   @map("failed_reason") @db.Text

  // Message reference
  messageId    String?  @map("message_id") @db.Uuid  // Links to Message table

  createdAt    DateTime @default(now()) @map("created_at")

  campaign Campaign @relation(fields: [campaignId], references: [id], onDelete: Cascade)
  contact  Contact  @relation(fields: [contactId], references: [id])

  @@unique([campaignId, contactId])
  @@index([campaignId, status])
  @@map("campaign_recipients")
}

enum CampaignType {
  ONE_OFF
  SCHEDULED
  DRIP

  @@map("campaign_type")
}

enum CampaignStatus {
  DRAFT
  SCHEDULED
  ACTIVE       // Sending in progress
  PAUSED
  COMPLETED
  CANCELLED

  @@map("campaign_status")
}

enum RecipientStatus {
  PENDING
  SENT
  DELIVERED
  READ
  REPLIED
  CLICKED
  FAILED
  OPTED_OUT

  @@map("recipient_status")
}
```

---

### T1.2–T1.6: Segmentation Service

```typescript
// apps/api/src/modules/campaign/services/segmentation.service.ts

@Injectable()
export class SegmentationService {
  constructor(private readonly prisma: PrismaService) {}

  // Resolve audience → list of contact IDs
  async resolveAudience(orgId: string, audience: any): Promise<string[]> {
    if (audience.segmentType === 'STATIC') {
      return audience.staticContactIds;
    }

    // Dynamic: build Prisma where from rules
    const where = this.buildWhere(orgId, audience.rules);
    const contacts = await this.prisma.contact.findMany({
      where,
      select: { id: true },
    });
    return contacts.map(c => c.id);
  }

  // Get audience count (for preview)
  async getAudienceCount(orgId: string, rules: any): Promise<{ count: number; sample: any[] }> {
    const where = this.buildWhere(orgId, rules);
    const [count, sample] = await Promise.all([
      this.prisma.contact.count({ where }),
      this.prisma.contact.findMany({ where, take: 5, select: { id: true, firstName: true, lastName: true, phone: true, email: true } }),
    ]);
    return { count, sample };
  }

  private buildWhere(orgId: string, rules: any): any {
    const where: any = { orgId, deletedAt: null };

    if (!rules?.conditions) return where;

    const conditions = rules.conditions.map((c: any) => this.ruleToWhere(c));
    
    if (rules.operator === 'OR') {
      where.OR = conditions;
    } else {
      Object.assign(where, ...conditions);
    }

    return where;
  }

  private ruleToWhere(rule: any): any {
    // Nested group
    if (rule.operator === 'AND' || rule.operator === 'OR') {
      const nested = rule.conditions.map((c: any) => this.ruleToWhere(c));
      return rule.operator === 'OR' ? { OR: nested } : Object.assign({}, ...nested);
    }

    const { field, operator, value } = rule;

    // Property match
    if (['firstName', 'lastName', 'email', 'phone', 'source', 'contactType'].includes(field)) {
      return this.fieldCondition(field, operator, value);
    }

    // Tag filter
    if (field === 'tags') {
      if (operator === 'contains') return { tags: { some: { name: value } } };
      if (operator === 'not_contains') return { tags: { none: { name: value } } };
    }

    // Deal stage
    if (field === 'deal.stage.name') {
      return { deals: { some: { stage: { name: value } } } };
    }

    // Has deal in pipeline
    if (field === 'deal.pipeline.name') {
      return { deals: { some: { pipeline: { name: value } } } };
    }

    // Deal status
    if (field === 'deal.status') {
      return { deals: { some: { status: value } } };
    }

    // Last activity
    if (field === 'lastActivityAt') {
      const days = parseInt(value.replace('d', ''));
      const cutoff = new Date(Date.now() - days * 86400000);
      if (operator === 'older_than') return { activities: { every: { createdAt: { lt: cutoff } } } };
      if (operator === 'newer_than') return { activities: { some: { createdAt: { gt: cutoff } } } };
    }

    // Channel subscribed (has conversation on channel)
    if (field === 'channel') {
      if (operator === 'subscribed') return { conversations: { some: { channel: value } } };
    }

    // Custom attribute
    if (field.startsWith('custom.')) {
      const attrKey = field.replace('custom.', '');
      return { customAttributes: { path: [attrKey], equals: value } };
    }

    return {};
  }

  private fieldCondition(field: string, op: string, value: any) {
    const ops: Record<string, any> = {
      equals: { [field]: value },
      not_equals: { [field]: { not: value } },
      contains: { [field]: { contains: value, mode: 'insensitive' } },
      starts_with: { [field]: { startsWith: value, mode: 'insensitive' } },
      is_empty: { [field]: null },
      is_not_empty: { [field]: { not: null } },
    };
    return ops[op] || {};
  }
}
```

---

### T2.2–T2.8: Campaign Send Engine

```typescript
// apps/api/src/modules/campaign/services/campaign-engine.service.ts

@Injectable()
export class CampaignEngineService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly segmentation: SegmentationService,
    private readonly waApi: WhatsAppApiService,
    private readonly igService: InstagramService,
    private readonly fbService: FacebookService,
    @InjectQueue('campaign-send') private sendQueue: Queue,
  ) {}

  // Launch campaign
  async launchCampaign(orgId: string, campaignId: string) {
    const campaign = await this.prisma.campaign.findFirst({
      where: { id: campaignId, orgId },
      include: { audience: true },
    });
    if (!campaign || !campaign.audience) throw new Error('Campaign or audience not found');

    // 1. Resolve audience
    const contactIds = await this.segmentation.resolveAudience(orgId, campaign.audience);

    // 2. Filter out opted-out contacts
    const eligibleContacts = await this.filterOptedOut(orgId, contactIds, campaign.channel);

    // 3. Create recipient records
    const recipients = eligibleContacts.map((contactId, i) => ({
      campaignId,
      contactId,
      status: 'PENDING' as const,
      variantId: campaign.isABTest ? this.assignVariant(campaign.abConfig, i, eligibleContacts.length) : null,
    }));

    await this.prisma.campaignRecipient.createMany({ data: recipients });

    // 4. Update campaign stats
    await this.prisma.campaign.update({
      where: { id: campaignId },
      data: { status: 'ACTIVE', startedAt: new Date(), totalRecipients: eligibleContacts.length },
    });

    // 5. Queue sends (throttled)
    for (const recipient of recipients) {
      // For A/B tests: only send to test sample initially
      if (campaign.isABTest && this.isTestSample(campaign.abConfig, recipient)) {
        await this.sendQueue.add('send-message', {
          campaignId, contactId: recipient.contactId, variantId: recipient.variantId,
        }, { delay: 0 });
      } else if (!campaign.isABTest) {
        await this.sendQueue.add('send-message', {
          campaignId, contactId: recipient.contactId,
        }, { delay: 0 });
      }
    }
  }

  // A/B: Assign variant based on weight
  private assignVariant(abConfig: any, index: number, total: number): string {
    const variants = abConfig?.variants || [];
    let cumulative = 0;
    const ratio = index / total;
    for (const v of variants) {
      cumulative += v.weight / 100;
      if (ratio < cumulative) return v.id;
    }
    return variants[variants.length - 1]?.id || 'A';
  }

  private isTestSample(abConfig: any, recipient: any): boolean {
    return true; // Simplified: all go into test initially
  }

  // Filter out contacts who opted out of this channel
  private async filterOptedOut(orgId: string, contactIds: string[], channel: string): Promise<string[]> {
    const contacts = await this.prisma.contact.findMany({
      where: { id: { in: contactIds }, orgId },
      select: { id: true, channelOptOuts: true },
    });
    return contacts
      .filter(c => !(c.channelOptOuts as string[] || []).includes(channel))
      .map(c => c.id);
  }
}

// --- BullMQ Worker: Send Individual Message ---
// apps/api/src/modules/campaign/workers/campaign-send.worker.ts

@Processor('campaign-send')
export class CampaignSendWorker {
  constructor(
    private readonly prisma: PrismaService,
    private readonly waApi: WhatsAppApiService,
    private readonly personalizer: PersonalizationService,
  ) {}

  @Process('send-message')
  async handleSend(job: Job<{ campaignId: string; contactId: string; variantId?: string }>) {
    const { campaignId, contactId, variantId } = job.data;

    const [campaign, contact] = await Promise.all([
      this.prisma.campaign.findUnique({ where: { id: campaignId } }),
      this.prisma.contact.findUnique({ where: { id: contactId }, include: { company: true, deals: { take: 1, orderBy: { createdAt: 'desc' } } } }),
    ]);

    if (!campaign || !contact) return;

    // Get content (A/B variant or default)
    const content = variantId
      ? (campaign.abConfig as any)?.variants?.find((v: any) => v.id === variantId)?.content
      : campaign.messageContent;

    // Personalize
    const personalized = this.personalizer.personalize(content, contact);

    try {
      let messageResult: any;

      if (campaign.channel === 'WHATSAPP') {
        const waAccount = await this.prisma.whatsAppAccount.findFirst({ where: { orgId: campaign.orgId, isActive: true } });
        messageResult = await this.waApi.sendTemplate(waAccount, contact.phone!, personalized.templateName, personalized.language, personalized.components);
      }

      // Update recipient
      await this.prisma.campaignRecipient.updateMany({
        where: { campaignId, contactId },
        data: { status: 'SENT', sentAt: new Date(), messageId: messageResult?.waMessageId },
      });

      // Increment campaign counter
      await this.prisma.campaign.update({ where: { id: campaignId }, data: { sentCount: { increment: 1 } } });

    } catch (err: any) {
      await this.prisma.campaignRecipient.updateMany({
        where: { campaignId, contactId },
        data: { status: 'FAILED', failedAt: new Date(), failedReason: err.message },
      });
      await this.prisma.campaign.update({ where: { id: campaignId }, data: { failedCount: { increment: 1 } } });
    }
  }
}
```

---

### T2.5: Drip Sequence Engine

```typescript
// apps/api/src/modules/campaign/services/drip-engine.service.ts

@Injectable()
export class DripEngineService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('campaign-send') private sendQueue: Queue,
  ) {}

  // Cron: check drip steps every 15 minutes
  @Cron('*/15 * * * *')
  async processDripSteps() {
    const now = new Date();

    // Find recipients with pending next steps
    const pendingSteps = await this.prisma.campaignRecipient.findMany({
      where: {
        nextStepAt: { lte: now },
        exitedAt: null,
        campaign: { campaignType: 'DRIP', status: 'ACTIVE' },
      },
      include: { campaign: true, contact: true },
      take: 100,
    });

    for (const recipient of pendingSteps) {
      const dripSteps = recipient.campaign.dripSteps as any[];
      const currentStep = dripSteps.find((s: any) => s.stepNumber === recipient.currentStep);
      const nextStep = dripSteps.find((s: any) => s.stepNumber === (recipient.currentStep || 0) + 1);

      // Check exit condition
      if (currentStep?.exitCondition) {
        const shouldExit = await this.checkExitCondition(recipient, currentStep.exitCondition);
        if (shouldExit) {
          await this.prisma.campaignRecipient.update({
            where: { id: recipient.id },
            data: { exitedAt: now, exitReason: 'condition_met' },
          });
          continue;
        }
      }

      if (nextStep) {
        // Queue send for next step
        await this.sendQueue.add('send-message', {
          campaignId: recipient.campaignId,
          contactId: recipient.contactId,
          stepContent: nextStep.content,
        });

        // Schedule the step after next
        const followingStep = dripSteps.find((s: any) => s.stepNumber === nextStep.stepNumber + 1);
        await this.prisma.campaignRecipient.update({
          where: { id: recipient.id },
          data: {
            currentStep: nextStep.stepNumber,
            nextStepAt: followingStep
              ? new Date(now.getTime() + followingStep.delayDays * 86400000)
              : null,
            exitedAt: !followingStep ? now : null,
            exitReason: !followingStep ? 'completed' : null,
          },
        });
      } else {
        // No more steps — drip complete
        await this.prisma.campaignRecipient.update({
          where: { id: recipient.id },
          data: { exitedAt: now, exitReason: 'completed' },
        });
      }
    }
  }

  private async checkExitCondition(recipient: any, condition: any): Promise<boolean> {
    if (condition.field === 'replied') {
      return !!recipient.repliedAt;
    }
    if (condition.field === 'clicked') {
      return !!recipient.clickedAt;
    }
    if (condition.field === 'opted_out') {
      return recipient.status === 'OPTED_OUT';
    }
    return false;
  }
}
```

---

### T3.1–T3.4: A/B Testing Service

```typescript
// apps/api/src/modules/campaign/services/ab-test.service.ts

@Injectable()
export class ABTestService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('campaign-send') private sendQueue: Queue,
  ) {}

  // Cron: check if A/B test window has elapsed
  @Cron('0 * * * *') // Every hour
  async checkABTestResults() {
    const activeCampaigns = await this.prisma.campaign.findMany({
      where: { isABTest: true, status: 'ACTIVE' },
    });

    for (const campaign of activeCampaigns) {
      const abConfig = campaign.abConfig as any;
      if (abConfig?.winnerId) continue; // Already determined

      const testDuration = abConfig.testDurationHours || 24;
      const testStart = campaign.startedAt;
      if (!testStart || Date.now() - testStart.getTime() < testDuration * 3600000) continue;

      // Calculate winner
      const variantStats = await this.getVariantStats(campaign.id);
      const winner = this.selectWinner(variantStats, abConfig.winnerCriteria);

      // Update config with winner
      await this.prisma.campaign.update({
        where: { id: campaign.id },
        data: {
          abConfig: { ...abConfig, winnerId: winner.variantId },
        },
      });

      // Send winner content to remaining recipients
      const remainingRecipients = await this.prisma.campaignRecipient.findMany({
        where: { campaignId: campaign.id, status: 'PENDING' },
      });

      for (const r of remainingRecipients) {
        await this.sendQueue.add('send-message', {
          campaignId: campaign.id,
          contactId: r.contactId,
          variantId: winner.variantId,
        });
      }
    }
  }

  private async getVariantStats(campaignId: string) {
    const recipients = await this.prisma.campaignRecipient.groupBy({
      by: ['variantId'],
      where: { campaignId, variantId: { not: null } },
      _count: { id: true },
    });

    const stats: any[] = [];
    for (const group of recipients) {
      const variantId = group.variantId!;
      const total = group._count.id;
      const delivered = await this.prisma.campaignRecipient.count({ where: { campaignId, variantId, status: { in: ['DELIVERED', 'READ', 'REPLIED', 'CLICKED'] } } });
      const read = await this.prisma.campaignRecipient.count({ where: { campaignId, variantId, readAt: { not: null } } });
      const replied = await this.prisma.campaignRecipient.count({ where: { campaignId, variantId, repliedAt: { not: null } } });
      const clicked = await this.prisma.campaignRecipient.count({ where: { campaignId, variantId, clickedAt: { not: null } } });

      stats.push({
        variantId,
        total,
        delivered,
        openRate: total > 0 ? (read / total) * 100 : 0,
        replyRate: total > 0 ? (replied / total) * 100 : 0,
        clickRate: total > 0 ? (clicked / total) * 100 : 0,
      });
    }
    return stats;
  }

  private selectWinner(stats: any[], criteria: string) {
    const metricMap: Record<string, string> = {
      open_rate: 'openRate',
      reply_rate: 'replyRate',
      click_rate: 'clickRate',
    };
    const metric = metricMap[criteria] || 'openRate';
    return stats.sort((a, b) => b[metric] - a[metric])[0];
  }
}
```

---

### Frontend Structure

```
apps/web/src/app/(dashboard)/campaigns/
├── page.tsx                            # Campaign list (draft/scheduled/active/completed)
├── new/
│   └── page.tsx                        # Campaign creation wizard
├── [id]/
│   └── page.tsx                        # Campaign detail + analytics
├── audiences/
│   ├── page.tsx                        # Audience list
│   └── new/
│       └── page.tsx                    # Audience builder
└── components/
    ├── campaign-wizard/
    │   ├── step-type.tsx               # Step 1: Select type (one-off / scheduled / drip)
    │   ├── step-audience.tsx           # Step 2: Select or create audience
    │   ├── step-compose.tsx            # Step 3: Channel-aware composer
    │   ├── step-schedule.tsx           # Step 4: Schedule + review + launch
    │   └── wizard-nav.tsx              # Step indicator breadcrumbs
    ├── audience-builder.tsx            # Visual rule groups (AND/OR)
    ├── audience-preview.tsx            # Contact count + sample
    ├── drip-timeline.tsx              # Vertical timeline: step cards + delay markers
    ├── ab-setup.tsx                    # Variant tabs, split slider, criteria
    ├── ab-results.tsx                  # Variant performance comparison
    ├── campaign-stats-card.tsx         # Sent/delivered/read/replied counters
    ├── delivery-funnel.tsx            # Funnel visualization (sent→delivered→read→replied)
    ├── recipient-table.tsx            # Per-contact delivery status
    └── channel-composer.tsx           # Adapts per channel (WA template picker, etc)
```

#### Campaign Wizard UI

```
┌────────────────────────────────────────────────────────────────────┐
│  📢 New Campaign                                                  │
│                                                                    │
│  ① Type  →  ② Audience  →  ③ Compose  →  ④ Schedule              │
│  ─────      ──────────     ──────────     ────────────             │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │  Step 2: Select Audience                                     │  │
│  │                                                              │  │
│  │  ╔═══════════════════════════════════════════════════╗       │  │
│  │  ║  Who should receive this campaign?                ║       │  │
│  │  ║                                                   ║       │  │
│  │  ║  ┌─ AND ────────────────────────────────────────┐ ║       │  │
│  │  ║  │  Tags         [contains]    [premium]     ✕  │ ║       │  │
│  │  ║  │  Contact Type [equals]      [Customer]    ✕  │ ║       │  │
│  │  ║  │  ┌─ OR ─────────────────────────────────┐    │ ║       │  │
│  │  ║  │  │  Channel   [subscribed]  [WhatsApp] ✕│    │ ║       │  │
│  │  ║  │  │  Channel   [subscribed]  [Email]    ✕│    │ ║       │  │
│  │  ║  │  │  [+ Add condition]                   │    │ ║       │  │
│  │  ║  │  └──────────────────────────────────────┘    │ ║       │  │
│  │  ║  │  [+ Add condition]    [+ Add group]          │ ║       │  │
│  │  ║  └──────────────────────────────────────────────┘ ║       │  │
│  │  ║                                                   ║       │  │
│  │  ║  📊 Preview: 1,247 contacts match                ║       │  │
│  │  ║  Sample: Amit Shah, Priya M, Rahul K, + 1244     ║       │  │
│  │  ╚═══════════════════════════════════════════════════╝       │  │
│  │                                                              │  │
│  │                            [← Back]  [Next: Compose →]      │  │
│  └──────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────┘
```

---

## 📦 Extraction Sources

| Task | Source Repo | What to Extract | License | Action |
|:--|:--|:--|:--|:--|
| Campaign model | Chatwoot | `Campaign` model (one-off + ongoing) | ✅ MIT | Port campaign concept + status workflow |
| Audience filters | Chatwoot | Campaign audience rules, contact filters | ✅ MIT | Port filter logic, extend with CRM fields |
| Condition evaluator | ApnaStack (Sprint 07) | ConditionEvaluator for AND/OR groups | ✅ Internal | Reuse segmentation logic |
| Message personalization | Krayin CRM | Template variable system | ✅ MIT | Port {{variable}} interpolation |
| WhatsApp campaigns | Whatomate | Broadcast sends, rate limiting | ⚠️ AGPL | **Study: throttling, template sends** |
| Campaign analytics | AiSensy | Broadcast analytics dashboard | 🔒 Commercial | **Study: funnel UX, metric layout** |

---

## ✅ Sprint 11 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | Audience builder produces correct count | Create rules → preview shows accurate contact match count |
| AC2 | Dynamic segment recalculates | Add new contact matching rules → count increases |
| AC3 | One-off broadcast sends to all recipients | Launch → all matching contacts receive message |
| AC4 | Scheduled broadcast fires at correct time | Schedule for 3pm → BullMQ triggers at 3pm → messages sent |
| AC5 | Drip sequence advances through steps | Step 1 → wait 3 days → Step 2 → wait 7 days → Step 3 |
| AC6 | Drip exit condition stops sequence | Recipient replies → marked as exited → no more steps sent |
| AC7 | A/B test splits correctly | 50/50 → roughly equal recipients per variant |
| AC8 | A/B winner auto-selected | After test window → winner determined → remaining get winner |
| AC9 | Opted-out contacts excluded | Contact opts out of WhatsApp → excluded from WA campaigns |
| AC10 | Personalization works | {{contact.firstName}} → replaced with actual name in message |
| AC11 | Campaign analytics accurate | Sent/delivered/read counts match actual delivery events |
| AC12 | Tenant isolation | Org A campaigns invisible to Org B |

---

## 🔗 Module Structure After Sprint 11

```
apps/api/src/modules/
├── (Phase 1 + Sprint 09–10 modules...)
├── campaign/
│   ├── campaign.module.ts
│   ├── campaign.controller.ts             # Campaign CRUD, launch, pause
│   ├── audience.controller.ts             # Audience CRUD, preview count
│   ├── services/
│   │   ├── campaign-engine.service.ts     # Launch, resolve audience, queue sends
│   │   ├── segmentation.service.ts        # Audience rule evaluation
│   │   ├── drip-engine.service.ts         # Drip step scheduler (cron)
│   │   ├── ab-test.service.ts             # A/B winner detection
│   │   ├── personalization.service.ts     # {{variable}} interpolation
│   │   └── campaign-analytics.service.ts  # Aggregate stats from recipients
│   ├── workers/
│   │   └── campaign-send.worker.ts        # BullMQ: throttled individual sends
│   └── dto/
│       ├── create-campaign.dto.ts
│       ├── create-audience.dto.ts
│       └── launch-campaign.dto.ts
```

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~200 (Chatwoot campaign + audience) | |
| Lines Written New | ~4000 | |
| MIT Lines | ~200 (Chatwoot campaign model) | |
| AGPL Lines | 0 (Whatomate campaign studied only) | |
| API Endpoints | ~16 (campaigns: 8, audiences: 6, analytics: 2) | |
| UI Pages | 5 (campaign list, wizard, detail, audience list, audience builder) | |

---

> **Next Sprint**: [Sprint_12_Social_Analytics.md](Sprint_12_Social_Analytics.md) — Social media analytics dashboard, engagement tracking, ROI metrics  
> **Phase 2 Status**: 3 of 4 sprints complete
