# Sprint 13: CRM-Social Bridge & Deep Integration

> **Phase**: 3 — CRM-Social Bridge (FIRST SPRINT) | **Duration**: 2 weeks (Days 169–182)  
> **Goal**: Deep bidirectional integration between CRM and social channels — unified 360° contact profile, cross-channel automation, social-triggered CRM workflows, omnichannel customer journey tracking, and smart lead scoring  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: Phase 1 (CRM) + Phase 2 (Social) fully operational  
> **Key Extraction Sources**: Chatwoot (MIT — contact merge, conversationable, macros), Krayin CRM (MIT — lead scoring, web-to-lead forms), EspoCRM (AGPL — formula engine, calculated fields — study only)

---

## 📋 Sprint Checklist

### Day 1–3: Unified 360° Contact Profile
- [ ] **T1.1** Create OmniProfile service (merge all CRM + social data into single contact view)
- [ ] **T1.2** Build contact identity resolver (link same person across phone, email, IG username, FB ID)
- [ ] **T1.3** Create unified timeline (CRM activities + WhatsApp messages + IG DMs + FB messages + emails + deal changes + workflow executions — single chronological feed)
- [ ] **T1.4** Build social presence card (all connected channels with last activity per channel)
- [ ] **T1.5** Create engagement score calculator (weighted: CRM activities + social interactions + email opens + campaign responses)
- [ ] **T1.6** Build contact enrichment pipeline (auto-fill from social profile data: IG bio, FB work/education, WA profile pic)
- [ ] **T1.7** Create "Customer Journey" visualization (touchpoints across all channels on a timeline)

### Day 4–6: Cross-Channel Automation Engine
- [ ] **T2.1** Extend workflow engine with social triggers (wa_message_received, ig_dm_received, fb_message_received, conversation_assigned, conversation_resolved, csat_submitted)
- [ ] **T2.2** Extend workflow actions with social actions (send_whatsapp, send_ig_dm, send_fb_message, assign_conversation, change_conversation_status, add_to_campaign)
- [ ] **T2.3** Build cross-channel escalation rules (e.g., "if WA message not replied in 1h → notify manager via email")
- [ ] **T2.4** Create lead qualification automations (social interaction → update lead score → if score > threshold → create deal → assign sales rep)
- [ ] **T2.5** Build re-engagement workflows (no activity in 30 days → send WhatsApp template OR email)
- [ ] **T2.6** Create social-to-CRM entity mapping (chatbot collects info → auto-update contact fields + create deal)
- [ ] **T2.7** Add webhook-based external triggers (Shopify order → send WhatsApp confirmation → log activity)

### Day 7–8: Lead Scoring Engine
- [ ] **T3.1** Create LeadScore model + scoring rules configuration
- [ ] **T3.2** Build scoring categories (demographic: company size, location; behavioral: email opens, site visits, social engagement; channel: multi-channel presence)
- [ ] **T3.3** Implement event-driven score updates (real-time: each CRM/social event → recalculate score)
- [ ] **T3.4** Create score decay (reduce score over time if no interaction — configurable half-life)
- [ ] **T3.5** Add lead grade assignment (A/B/C/D based on score thresholds)
- [ ] **T3.6** Build lead score widget on contact detail page (score, grade, breakdown by category, trend)
- [ ] **T3.7** Create "Hot Leads" dashboard widget (top contacts by score with recent activity)

### Day 9–10: Web-to-Lead & Forms
- [ ] **T4.1** Create WebForm model (embeddable lead capture forms)
- [ ] **T4.2** Build form builder (drag fields: name, email, phone, company, custom fields)
- [ ] **T4.3** Generate embeddable HTML/JS snippet (paste into any website)
- [ ] **T4.4** Create form submission endpoint (public API: create/update contact + trigger workflow)
- [ ] **T4.5** Add form submission → WhatsApp opt-in (auto-send welcome template if phone provided)
- [ ] **T4.6** Add UTM parameter tracking (source, medium, campaign → stored on contact)
- [ ] **T4.7** Build form analytics (submissions over time, conversion rate, top referrers)

### Day 11–12: Smart Notifications & Omnichannel Routing
- [ ] **T5.1** Create NotificationPreference model (per-user: channel preferences for alerts)
- [ ] **T5.2** Build notification router (route CRM/social alerts to preferred channel: in-app, email, WhatsApp, browser push)
- [ ] **T5.3** Create in-app notification center (bell icon with unread count, notification list)
- [ ] **T5.4** Add browser push notifications (service worker + FCM)
- [ ] **T5.5** Build smart routing for conversations (route to best agent based on: language, expertise tags, load, availability)
- [ ] **T5.6** Create escalation matrix (configurable: if unresolved after Xh → escalate to team lead → manager)

### Day 13–14: Testing & Polish
- [ ] **T6.1** Write unified timeline test (CRM + social events in correct chronological order)
- [ ] **T6.2** Write identity resolver test (same person across WA + IG → merged)
- [ ] **T6.3** Write cross-channel workflow test (WA message → trigger → email action)
- [ ] **T6.4** Write lead score calculation test (events → correct score + grade)
- [ ] **T6.5** Write web form submission test (form submit → contact created → workflow triggered)
- [ ] **T6.6** Write escalation test (unresolved > SLA → escalation fires)
- [ ] **T6.7** Tenant isolation: all bridge features scoped by org

---

## 🔧 Detailed Implementation Guide

### T1.1–T1.2: OmniProfile & Identity Resolver

```prisma
// Add to Contact model
model Contact {
  // ... existing fields from Sprint 03 ...

  // Identity links (multi-channel identity resolution)
  identities     ContactIdentity[]

  // Lead scoring
  leadScore      Int       @default(0) @map("lead_score")
  leadGrade      String?   @map("lead_grade") @db.VarChar(2)   // A, B, C, D
  scoreUpdatedAt DateTime? @map("score_updated_at")
}

model ContactIdentity {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  contactId   String   @map("contact_id") @db.Uuid
  orgId       String   @map("org_id") @db.Uuid

  channel     Channel                          // WHATSAPP, INSTAGRAM, FACEBOOK, EMAIL, WEB_CHAT
  externalId  String   @map("external_id")     // Phone, IG user ID, FB user ID, email
  displayName String?  @map("display_name")
  profileUrl  String?  @map("profile_url") @db.VarChar(500)
  metadata    Json?    @db.JsonB               // Channel-specific data

  lastActiveAt DateTime? @map("last_active_at")
  createdAt    DateTime  @default(now()) @map("created_at")

  contact      Contact      @relation(fields: [contactId], references: [id], onDelete: Cascade)
  organization Organization @relation(fields: [orgId], references: [id])

  @@unique([orgId, channel, externalId])
  @@index([contactId])
  @@map("contact_identities")
}

model LeadScoringRule {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid

  name        String   @db.VarChar(100)
  category    ScoreCategory                   // DEMOGRAPHIC, BEHAVIORAL, CHANNEL
  
  // Trigger condition
  eventType   String   @map("event_type") @db.VarChar(50)  // 'email_opened', 'wa_replied', 'deal_created', 'form_submitted'
  condition   Json?    @db.JsonB                             // Optional: { "field": "deal.value", "op": "gte", "value": 10000 }
  
  // Score change
  points      Int                              // +10, -5, etc.
  maxPerContact Int?   @map("max_per_contact")  // Max times this rule can fire per contact

  isActive    Boolean  @default(true) @map("is_active")
  createdAt   DateTime @default(now()) @map("created_at")

  organization Organization @relation(fields: [orgId], references: [id])

  @@index([orgId, eventType])
  @@map("lead_scoring_rules")
}

model WebForm {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid

  name        String   @db.VarChar(100)
  description String?  @db.Text

  // Form config
  fields      Json     @db.JsonB
  // [{ "name": "firstName", "label": "First Name", "type": "text", "required": true },
  //  { "name": "email", "label": "Email", "type": "email", "required": true },
  //  { "name": "phone", "label": "Phone", "type": "tel", "required": false },
  //  { "name": "company", "label": "Company", "type": "text" },
  //  { "name": "interest", "label": "Interest", "type": "select", "options": ["CRM","Marketing","Both"] }]

  // Styling
  theme       Json?    @db.JsonB      // { "primaryColor": "#6366f1", "bgColor": "#fff", "font": "Inter" }

  // Actions on submission
  onSubmit    Json?    @map("on_submit") @db.JsonB
  // { "createContact": true, "assignTo": "userId", "addTags": ["web-lead"],
  //   "triggerWorkflow": "workflowId", "sendWAWelcome": true,
  //   "redirectUrl": "https://example.com/thank-you" }

  // Stats
  submissionCount Int  @default(0) @map("submission_count")
  isActive    Boolean  @default(true) @map("is_active")

  // Embed token (public identifier)
  embedToken  String   @unique @map("embed_token") @db.VarChar(32)

  createdById String   @map("created_by_id") @db.Uuid
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  organization Organization @relation(fields: [orgId], references: [id])
  createdBy    User         @relation(fields: [createdById], references: [id])

  @@index([orgId])
  @@map("web_forms")
}

enum ScoreCategory {
  DEMOGRAPHIC
  BEHAVIORAL
  CHANNEL

  @@map("score_category")
}
```

---

### T1.1–T1.3: Unified 360° Profile Service

```typescript
// apps/api/src/modules/bridge/services/omni-profile.service.ts

@Injectable()
export class OmniProfileService {
  constructor(private readonly prisma: PrismaService) {}

  // Get full 360° contact profile
  async getProfile(orgId: string, contactId: string) {
    const contact = await this.prisma.contact.findFirst({
      where: { id: contactId, orgId, deletedAt: null },
      include: {
        company: true,
        identities: true,
        tags: { include: { tag: true } },
        deals: { include: { stage: true, pipeline: true }, orderBy: { createdAt: 'desc' }, take: 5 },
        owner: { select: { id: true, name: true, email: true } },
      },
    });
    if (!contact) throw new Error('Contact not found');

    // Parallel: fetch all channel data
    const [timeline, channelPresence, engagementScore, campaignHistory] = await Promise.all([
      this.getUnifiedTimeline(orgId, contactId),
      this.getChannelPresence(orgId, contactId),
      this.getEngagementScore(orgId, contactId),
      this.getCampaignHistory(orgId, contactId),
    ]);

    return {
      contact,
      timeline,
      channelPresence,
      engagementScore,
      campaignHistory,
      leadScore: { score: contact.leadScore, grade: contact.leadGrade },
    };
  }

  // Unified timeline: all interactions across all channels
  async getUnifiedTimeline(orgId: string, contactId: string, limit = 50, offset = 0) {
    // Fetch from all sources in parallel
    const [activities, messages, emails, dealChanges, workflowLogs] = await Promise.all([
      // CRM Activities
      this.prisma.activity.findMany({
        where: { orgId, contactId, deletedAt: null },
        select: { id: true, type: true, title: true, description: true, createdAt: true, owner: { select: { name: true } } },
        orderBy: { createdAt: 'desc' }, take: limit,
      }),
      // Social messages (WhatsApp, IG, FB)
      this.prisma.message.findMany({
        where: { orgId, conversation: { contactId } },
        select: { id: true, direction: true, messageType: true, textBody: true, createdAt: true, conversation: { select: { channel: true, customerPhone: true } } },
        orderBy: { createdAt: 'desc' }, take: limit,
      }),
      // Emails
      this.prisma.email.findMany({
        where: { orgId, contactId },
        select: { id: true, subject: true, direction: true, createdAt: true },
        orderBy: { createdAt: 'desc' }, take: limit,
      }),
      // Deal stage changes
      this.prisma.auditLog.findMany({
        where: { orgId, entityType: 'Deal', entityId: { in: await this.getContactDealIds(orgId, contactId) } },
        select: { id: true, action: true, changes: true, createdAt: true, user: { select: { name: true } } },
        orderBy: { createdAt: 'desc' }, take: limit,
      }),
      // Workflow executions
      this.prisma.workflowLog.findMany({
        where: { orgId, entityType: 'Contact', entityId: contactId },
        select: { id: true, workflowName: true, actionType: true, status: true, createdAt: true },
        orderBy: { createdAt: 'desc' }, take: limit,
      }),
    ]);

    // Normalize into unified format
    const unified = [
      ...activities.map(a => ({ type: 'activity', subtype: a.type, title: a.title, description: a.description, timestamp: a.createdAt, actor: a.owner?.name, channel: 'CRM', raw: a })),
      ...messages.map(m => ({ type: 'message', subtype: m.direction, title: m.direction === 'INBOUND' ? 'Received message' : 'Sent message', description: m.textBody?.substring(0, 200), timestamp: m.createdAt, channel: m.conversation?.channel, raw: m })),
      ...emails.map(e => ({ type: 'email', subtype: e.direction, title: e.subject, timestamp: e.createdAt, channel: 'EMAIL', raw: e })),
      ...dealChanges.map(d => ({ type: 'deal_change', title: `Deal ${d.action}`, description: JSON.stringify(d.changes), timestamp: d.createdAt, actor: d.user?.name, channel: 'CRM', raw: d })),
      ...workflowLogs.map(w => ({ type: 'workflow', title: `Workflow: ${w.workflowName}`, description: `${w.actionType} — ${w.status}`, timestamp: w.createdAt, channel: 'AUTOMATION', raw: w })),
    ];

    // Sort by timestamp descending
    unified.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    return unified.slice(offset, offset + limit);
  }

  // Channel presence card
  async getChannelPresence(orgId: string, contactId: string) {
    const identities = await this.prisma.contactIdentity.findMany({
      where: { contactId, orgId },
    });

    const conversations = await this.prisma.conversation.findMany({
      where: { contactId, orgId },
      select: { channel: true, lastMessageAt: true, status: true, unreadCount: true },
    });

    const channels = ['WHATSAPP', 'INSTAGRAM', 'FACEBOOK', 'EMAIL'].map(ch => {
      const identity = identities.find(i => i.channel === ch);
      const conv = conversations.find(c => c.channel === ch);
      return {
        channel: ch,
        connected: !!identity,
        externalId: identity?.externalId || null,
        displayName: identity?.displayName || null,
        profileUrl: identity?.profileUrl || null,
        lastActive: identity?.lastActiveAt || conv?.lastMessageAt || null,
        hasOpenConversation: conv?.status === 'OPEN',
        unreadCount: conv?.unreadCount || 0,
      };
    });

    return channels;
  }

  private async getContactDealIds(orgId: string, contactId: string) {
    const deals = await this.prisma.deal.findMany({ where: { orgId, contactId }, select: { id: true } });
    return deals.map(d => d.id);
  }

  private async getEngagementScore(orgId: string, contactId: string) {
    // Weighted score = CRM (40%) + Social (30%) + Email (20%) + Campaign (10%)
    const [activityCount, messageCount, emailCount, campaignResponses] = await Promise.all([
      this.prisma.activity.count({ where: { orgId, contactId, deletedAt: null, createdAt: { gte: new Date(Date.now() - 90 * 86400000) } } }),
      this.prisma.message.count({ where: { orgId, conversation: { contactId }, createdAt: { gte: new Date(Date.now() - 90 * 86400000) } } }),
      this.prisma.email.count({ where: { orgId, contactId, createdAt: { gte: new Date(Date.now() - 90 * 86400000) } } }),
      this.prisma.campaignRecipient.count({ where: { contactId, repliedAt: { not: null } } }),
    ]);

    return {
      total: Math.min(100, activityCount * 5 + messageCount * 3 + emailCount * 2 + campaignResponses * 10),
      breakdown: {
        crm: Math.min(40, activityCount * 5),
        social: Math.min(30, messageCount * 3),
        email: Math.min(20, emailCount * 2),
        campaign: Math.min(10, campaignResponses * 10),
      },
      period: '90 days',
    };
  }

  private async getCampaignHistory(orgId: string, contactId: string) {
    return this.prisma.campaignRecipient.findMany({
      where: { contactId, campaign: { orgId } },
      include: { campaign: { select: { id: true, name: true, channel: true, status: true } } },
      orderBy: { sentAt: 'desc' },
      take: 10,
    });
  }
}
```

---

### T1.2: Identity Resolver

```typescript
// apps/api/src/modules/bridge/services/identity-resolver.service.ts

@Injectable()
export class IdentityResolverService {
  constructor(private readonly prisma: PrismaService) {}

  // Resolve: given an external ID on a channel, find or create the CRM contact
  async resolve(orgId: string, channel: string, externalId: string, profileData?: any): Promise<string> {
    // 1. Check existing identity
    const existing = await this.prisma.contactIdentity.findUnique({
      where: { orgId_channel_externalId: { orgId, channel: channel as any, externalId } },
    });
    if (existing) return existing.contactId;

    // 2. Try to match by known identifiers
    let contact: any = null;

    if (channel === 'WHATSAPP') {
      // Match by phone
      contact = await this.prisma.contact.findFirst({ where: { orgId, phone: externalId, deletedAt: null } });
    } else if (channel === 'EMAIL') {
      contact = await this.prisma.contact.findFirst({ where: { orgId, email: externalId, deletedAt: null } });
    } else if (channel === 'INSTAGRAM' || channel === 'FACEBOOK') {
      // Try name match (fuzzy) if profile data available
      if (profileData?.name) {
        const nameParts = profileData.name.split(' ');
        contact = await this.prisma.contact.findFirst({
          where: { orgId, firstName: { equals: nameParts[0], mode: 'insensitive' }, lastName: nameParts.length > 1 ? { equals: nameParts.slice(1).join(' '), mode: 'insensitive' } : undefined, deletedAt: null },
        });
      }
    }

    // 3. Create contact if not found
    if (!contact) {
      contact = await this.prisma.contact.create({
        data: {
          orgId,
          firstName: profileData?.name?.split(' ')[0] || externalId,
          lastName: profileData?.name?.split(' ').slice(1).join(' ') || null,
          phone: channel === 'WHATSAPP' ? externalId : null,
          email: channel === 'EMAIL' ? externalId : null,
          source: channel,
          contactType: 'LEAD',
        },
      });
    }

    // 4. Create identity link
    await this.prisma.contactIdentity.create({
      data: {
        contactId: contact.id, orgId, channel: channel as any, externalId,
        displayName: profileData?.name, profileUrl: profileData?.profileUrl,
        metadata: profileData, lastActiveAt: new Date(),
      },
    });

    return contact.id;
  }

  // Merge: combine two contacts who are the same person
  async mergeIdentities(orgId: string, keepContactId: string, mergeContactId: string) {
    // Move all identities from merge → keep
    await this.prisma.contactIdentity.updateMany({
      where: { contactId: mergeContactId, orgId },
      data: { contactId: keepContactId },
    });

    // Move conversations, activities, deals, campaign recipients
    await Promise.all([
      this.prisma.conversation.updateMany({ where: { contactId: mergeContactId, orgId }, data: { contactId: keepContactId } }),
      this.prisma.activity.updateMany({ where: { contactId: mergeContactId, orgId }, data: { contactId: keepContactId } }),
      this.prisma.deal.updateMany({ where: { contactId: mergeContactId, orgId }, data: { contactId: keepContactId } }),
      this.prisma.campaignRecipient.updateMany({ where: { contactId: mergeContactId }, data: { contactId: keepContactId } }),
    ]);

    // Soft delete merged contact
    await this.prisma.contact.update({ where: { id: mergeContactId }, data: { deletedAt: new Date() } });
  }
}
```

---

### T3.1–T3.5: Lead Scoring Engine

```typescript
// apps/api/src/modules/bridge/services/lead-scoring.service.ts

@Injectable()
export class LeadScoringService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventEmitter2,
  ) {}

  // Called by event listeners whenever a scored event occurs
  async processEvent(orgId: string, contactId: string, eventType: string, eventData?: any) {
    // 1. Find matching scoring rules
    const rules = await this.prisma.leadScoringRule.findMany({
      where: { orgId, eventType, isActive: true },
    });

    let totalDelta = 0;

    for (const rule of rules) {
      // Check condition (if any)
      if (rule.condition && !this.evaluateCondition(rule.condition as any, eventData)) continue;

      // Check max per contact
      if (rule.maxPerContact) {
        const count = await this.getEventCount(contactId, rule.id);
        if (count >= rule.maxPerContact) continue;
      }

      totalDelta += rule.points;
    }

    if (totalDelta === 0) return;

    // 2. Update contact score
    const contact = await this.prisma.contact.findUnique({ where: { id: contactId }, select: { leadScore: true } });
    const newScore = Math.max(0, (contact?.leadScore || 0) + totalDelta);
    const grade = this.calculateGrade(newScore);

    await this.prisma.contact.update({
      where: { id: contactId },
      data: { leadScore: newScore, leadGrade: grade, scoreUpdatedAt: new Date() },
    });

    // 3. Emit for workflow triggers
    this.events.emit('contact.score_changed', {
      orgId, contactId, oldScore: contact?.leadScore || 0, newScore, grade, eventType,
    });
  }

  // Decay scores periodically (reduces cold leads)
  @Cron('0 3 * * *') // 3 AM daily
  async decayScores() {
    // Reduce scores by 2% daily for contacts with no activity in 14+ days
    await this.prisma.$executeRaw`
      UPDATE contacts SET 
        lead_score = GREATEST(0, lead_score - CEIL(lead_score * 0.02)),
        lead_grade = CASE 
          WHEN GREATEST(0, lead_score - CEIL(lead_score * 0.02)) >= 80 THEN 'A'
          WHEN GREATEST(0, lead_score - CEIL(lead_score * 0.02)) >= 50 THEN 'B'
          WHEN GREATEST(0, lead_score - CEIL(lead_score * 0.02)) >= 20 THEN 'C'
          ELSE 'D'
        END,
        score_updated_at = NOW()
      WHERE lead_score > 0
        AND score_updated_at < NOW() - INTERVAL '14 days'
        AND deleted_at IS NULL
    `;
  }

  private calculateGrade(score: number): string {
    if (score >= 80) return 'A';
    if (score >= 50) return 'B';
    if (score >= 20) return 'C';
    return 'D';
  }

  private evaluateCondition(condition: any, data: any): boolean {
    if (!data) return true;
    const value = data[condition.field];
    switch (condition.op) {
      case 'eq': return value === condition.value;
      case 'gte': return value >= condition.value;
      case 'contains': return String(value).includes(condition.value);
      default: return true;
    }
  }

  private async getEventCount(contactId: string, ruleId: string): Promise<number> {
    // Track via score history (simplified: count audit logs)
    return 0;
  }
}

// --- Default scoring rules seed ---
export const DEFAULT_SCORING_RULES = [
  { name: 'Email opened',         eventType: 'email_opened',           category: 'BEHAVIORAL', points: 3,  maxPerContact: 20 },
  { name: 'Email replied',        eventType: 'email_replied',          category: 'BEHAVIORAL', points: 10, maxPerContact: 10 },
  { name: 'WhatsApp replied',     eventType: 'wa_message_received',    category: 'BEHAVIORAL', points: 15, maxPerContact: null },
  { name: 'IG DM received',       eventType: 'ig_dm_received',         category: 'BEHAVIORAL', points: 12, maxPerContact: null },
  { name: 'Form submitted',       eventType: 'form_submitted',         category: 'BEHAVIORAL', points: 25, maxPerContact: 5 },
  { name: 'Deal created',         eventType: 'deal_created',           category: 'BEHAVIORAL', points: 30, maxPerContact: 5 },
  { name: 'Meeting scheduled',    eventType: 'activity_meeting_created', category: 'BEHAVIORAL', points: 20, maxPerContact: 10 },
  { name: 'Campaign replied',     eventType: 'campaign_replied',       category: 'BEHAVIORAL', points: 15, maxPerContact: 10 },
  { name: 'Multi-channel presence', eventType: 'identity_linked',      category: 'CHANNEL',    points: 10, maxPerContact: 4 },
  { name: 'Website visit',        eventType: 'web_visit',              category: 'BEHAVIORAL', points: 5,  maxPerContact: 50 },
];
```

---

### T4.1–T4.6: Web Form System

```typescript
// apps/api/src/modules/bridge/web-form.controller.ts

@Controller('forms')
export class WebFormController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly identityResolver: IdentityResolverService,
    private readonly scoringService: LeadScoringService,
    private readonly events: EventEmitter2,
  ) {}

  // Public submission endpoint (no auth required)
  @Post(':token/submit')
  async submitForm(@Param('token') token: string, @Body() data: any, @Req() req: any) {
    const form = await this.prisma.webForm.findUnique({ where: { embedToken: token } });
    if (!form || !form.isActive) throw new Error('Form not found');

    const orgId = form.orgId;
    const onSubmit = form.onSubmit as any || {};

    // 1. Create/update contact
    let contactId: string;
    if (data.email) {
      contactId = await this.identityResolver.resolve(orgId, 'EMAIL', data.email, { name: `${data.firstName || ''} ${data.lastName || ''}`.trim() });
    } else if (data.phone) {
      contactId = await this.identityResolver.resolve(orgId, 'WHATSAPP', data.phone, { name: `${data.firstName || ''} ${data.lastName || ''}`.trim() });
    } else {
      const contact = await this.prisma.contact.create({
        data: { orgId, firstName: data.firstName || 'Unknown', lastName: data.lastName, source: 'WEB_FORM', contactType: 'LEAD' },
      });
      contactId = contact.id;
    }

    // 2. Update contact fields
    const updateData: any = {};
    if (data.firstName) updateData.firstName = data.firstName;
    if (data.lastName) updateData.lastName = data.lastName;
    if (data.email) updateData.email = data.email;
    if (data.phone) updateData.phone = data.phone;
    if (data.company) updateData.companyName = data.company;

    // UTM tracking
    const utmData: any = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(u => { if (data[u]) utmData[u] = data[u]; });
    if (Object.keys(utmData).length) updateData.customAttributes = { ...utmData };

    await this.prisma.contact.update({ where: { id: contactId }, data: updateData });

    // 3. Apply tags
    if (onSubmit.addTags) {
      for (const tagName of onSubmit.addTags) {
        // Reuse tag service
      }
    }

    // 4. Assign owner
    if (onSubmit.assignTo) {
      await this.prisma.contact.update({ where: { id: contactId }, data: { ownerId: onSubmit.assignTo } });
    }

    // 5. Score the event
    await this.scoringService.processEvent(orgId, contactId, 'form_submitted', data);

    // 6. Trigger workflow
    this.events.emit('contact.form_submitted', { orgId, contactId, formId: form.id, data });

    // 7. Increment form stats
    await this.prisma.webForm.update({ where: { id: form.id }, data: { submissionCount: { increment: 1 } } });

    return { success: true, redirectUrl: onSubmit.redirectUrl };
  }

  // Generate embeddable snippet
  @Get(':id/embed')
  async getEmbedCode(@Param('id') id: string) {
    const form = await this.prisma.webForm.findUnique({ where: { id } });
    if (!form) throw new Error('Form not found');

    const apiUrl = process.env.API_BASE_URL;
    const fields = form.fields as any[];
    const theme = (form.theme as any) || {};

    return {
      html: this.generateFormHTML(fields, form.embedToken, apiUrl, theme),
      scriptTag: `<script src="${apiUrl}/forms/embed.js" data-form="${form.embedToken}"></script>`,
    };
  }

  private generateFormHTML(fields: any[], token: string, apiUrl: string, theme: any): string {
    const fieldHTML = fields.map(f => `
      <div class="apna-field">
        <label for="${f.name}">${f.label}${f.required ? ' *' : ''}</label>
        <input type="${f.type}" name="${f.name}" id="${f.name}" ${f.required ? 'required' : ''} />
      </div>
    `).join('');

    return `<form class="apna-form" action="${apiUrl}/forms/${token}/submit" method="POST">
  ${fieldHTML}
  <button type="submit" style="background:${theme.primaryColor || '#6366f1'}">Submit</button>
</form>`;
  }
}
```

---

### Frontend Structure

```
apps/web/src/app/(dashboard)/
├── contacts/
│   └── [id]/
│       └── components/
│           ├── omni-profile.tsx           # Full 360° view (replaces basic detail)
│           ├── unified-timeline.tsx       # All channels in one feed
│           ├── channel-presence-card.tsx   # Connected channels with status
│           ├── engagement-score.tsx        # Radar chart: CRM/Social/Email/Campaign
│           ├── lead-score-widget.tsx       # Score + grade + breakdown + trend
│           └── customer-journey.tsx        # Horizontal timeline visualization
├── settings/
│   ├── lead-scoring/
│   │   └── page.tsx                       # Scoring rules configuration
│   ├── web-forms/
│   │   ├── page.tsx                       # Form list
│   │   ├── new/
│   │   │   └── page.tsx                   # Form builder (drag fields)
│   │   └── [id]/
│   │       └── page.tsx                   # Form detail + embed code + analytics
│   └── notifications/
│       └── page.tsx                       # Notification preferences
├── dashboard/
│   └── components/widgets/
│       └── hot-leads-widget.tsx           # Top contacts by lead score
```

#### 360° Contact Profile Layout

```
┌────────────────────────────────────────────────────────────────────────┐
│  👤 Amit Shah                    Lead Score: ██████████ 85 (A)       │
│  🏢 Acme Corp  •  📞 +91 98765  •  ✉️ amit@acme.in                  │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  ┌─ Channel Presence ───────────────────────────────────────────────┐  │
│  │  💬 WhatsApp ✅ Active 2h ago  │  📸 Instagram ✅ @amit_s       │  │
│  │  📘 Facebook ✅ Active 1d ago  │  ✉️ Email ✅ 3 threads         │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                        │
│  ┌─ Engagement Score ──────┐  ┌─ Deals ─────────────────────────────┐ │
│  │  CRM     ████████ 35/40 │  │  💼 Q1 Proposal    Negotiation ₹5L │ │
│  │  Social  ██████░░ 22/30 │  │  💼 Support Plan   Qualified  ₹1.2L│ │
│  │  Email   █████░░░ 18/20 │  └──────────────────────────────────────┘ │
│  │  Campaign████░░░░ 10/10 │                                          │
│  │  Total:  85/100         │                                          │
│  └─────────────────────────┘                                          │
│                                                                        │
│  ── Unified Timeline ──────────────────────────────────────────────── │
│  📸 10:45 AM  Instagram DM: "Hi, interested in your product"         │
│  💬 10:23 AM  WhatsApp reply sent: "Thanks! Let me share details"    │
│  📧 Yesterday  Email opened: "Q1 Proposal — Acme Corp"              │
│  📞 2 days ago  Call logged: "Discussed pricing" — Priya M           │
│  📢 3 days ago  Campaign: "Winter Offer" — Template delivered ✓✓     │
│  ⚙️ 5 days ago  Workflow: "Lead Qualification" — Score updated +15   │
│  💼 1 week ago  Deal created: "Q1 Proposal" — Pipeline: Sales       │
│  📝 1 week ago  Form submitted: "Contact Us" — Source: Google Ads    │
│                                                                        │
│  [Load more...]                                                        │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 📦 Extraction Sources

| Task | Source Repo | What to Extract | License | Action |
|:--|:--|:--|:--|:--|
| Contact merge | Chatwoot | Contact merge logic, identity resolution | ✅ MIT | Port merge + identity concept |
| Macros/automations | Chatwoot | Macro model, conversation automations | ✅ MIT | Adapt for cross-channel workflows |
| Lead scoring | Krayin CRM | Lead scoring attributes, web form concept | ✅ MIT | Port scoring pattern to event-driven |
| Web-to-lead forms | Krayin CRM | WebForm model, embed snippet | ✅ MIT | Port form builder concept |
| Formula engine | EspoCRM | Calculated fields, formula expressions | ⚠️ AGPL | **Study: score formula patterns** |
| Notification system | Chatwoot | Multi-channel notification delivery | ✅ MIT | Port router pattern |

---

## ✅ Sprint 13 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | 360° profile shows all channels | Contact with WA + IG → profile shows both with last activity |
| AC2 | Unified timeline is chronologically correct | CRM + social events → single feed in order |
| AC3 | Identity resolver merges correctly | Same phone on WA + contact record → linked automatically |
| AC4 | Social triggers fire workflows | IG DM received → workflow triggered → email sent |
| AC5 | Lead score updates on events | Email opened → score +3, form submitted → score +25 |
| AC6 | Score decay reduces stale leads | No activity for 14d → score decreases daily |
| AC7 | Lead grade reflects score | Score 85 → Grade A, Score 45 → Grade C |
| AC8 | Web form creates contact | Submit form → contact created + tags added + workflow triggered |
| AC9 | UTM tracking stored | Form with utm_source=google → stored in contact attributes |
| AC10 | Embed snippet works | Paste HTML on external page → form renders + submits correctly |
| AC11 | Escalation fires | Conversation unresolved > 2h → manager notified |
| AC12 | Tenant isolation | Org A forms/scores invisible to Org B |

---

## 🔗 Module Structure After Sprint 13

```
apps/api/src/modules/
├── (Phase 1 + Phase 2 modules...)
├── bridge/
│   ├── bridge.module.ts
│   ├── services/
│   │   ├── omni-profile.service.ts         # 360° contact profile
│   │   ├── identity-resolver.service.ts    # Cross-channel identity matching
│   │   ├── lead-scoring.service.ts         # Event-driven scoring + decay
│   │   ├── escalation.service.ts           # SLA-based escalation rules
│   │   └── notification-router.service.ts  # Multi-channel alert routing
│   ├── web-form.controller.ts              # Form CRUD + public submission
│   ├── lead-score.controller.ts            # Score rules config + hot leads
│   ├── notification.controller.ts          # Preferences + in-app center
│   └── dto/
│       ├── merge-contacts.dto.ts
│       ├── scoring-rule.dto.ts
│       └── create-form.dto.ts
```

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~280 (Chatwoot merge + macros, Krayin web forms) | |
| Lines Written New | ~4500 | |
| MIT Lines | ~280 (Chatwoot + Krayin) | |
| AGPL Lines | 0 (EspoCRM formula studied only) | |
| API Endpoints | ~22 (profile: 4, scoring: 4, forms: 6, notifications: 4, identity: 4) | |
| UI Pages | 6 (360° profile, scoring config, form builder, form list, notifications, hot leads widget) | |

---

> **Next Sprint**: [Sprint_14_Advanced_Automation.md](Sprint_14_Advanced_Automation.md) — Advanced automation, AI suggestions, predictive features  
> **Phase 3 Status**: 1 of 2 sprints complete
