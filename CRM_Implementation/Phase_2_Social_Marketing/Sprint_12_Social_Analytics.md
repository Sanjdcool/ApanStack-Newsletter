# Sprint 12: Social Analytics & Unified Dashboard

> **Phase**: 2 — Social Marketing (FINAL SPRINT) | **Duration**: 2 weeks (Days 155–168)  
> **Goal**: Social media analytics dashboard, channel performance metrics, campaign ROI tracking, conversation analytics, unified CRM + social reporting  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: Sprints 09–11 complete (WhatsApp, IG, FB channels, campaigns all operational)  
> **Key Extraction Sources**: Chatwoot (MIT — ConversationReportBuilder, AgentReportBuilder, CSAT), Postiz (AGPL — social analytics, engagement metrics — study only), AiSensy (commercial — broadcast analytics, conversation metrics — study only)

---

## 📋 Sprint Checklist

### Day 1–3: Conversation Analytics Engine
- [ ] **T1.1** Create ConversationMetric model (daily snapshots per channel per org)
- [ ] **T1.2** Build conversation metrics cron (daily aggregation: new, resolved, avg first response, avg resolution time)
- [ ] **T1.3** Implement agent performance metrics (conversations handled, avg response time, CSAT score per agent)
- [ ] **T1.4** Create CSAT survey system (post-resolution rating: 1–5 stars + comment)
- [ ] **T1.5** Build response time SLA tracking (first response SLA, resolution SLA, breach alerts)
- [ ] **T1.6** Create conversation volume chart (new vs resolved per day/week, by channel)
- [ ] **T1.7** Create channel distribution chart (pie: % of conversations per channel)

### Day 4–6: Social Media Performance Analytics
- [ ] **T2.1** Create SocialMetric model (daily snapshots per account: followers, reach, engagement)
- [ ] **T2.2** Build social metrics sync cron (fetch IG/FB insights daily via Graph APIs)
- [ ] **T2.3** Implement Instagram account insights (followers, reach, impressions, profile views, website clicks)
- [ ] **T2.4** Implement Facebook Page insights (page likes, reach, engagement, post performance)
- [ ] **T2.5** Implement WhatsApp account quality metrics (quality rating, messaging limits, template status)
- [ ] **T2.6** Create post performance analytics (per-post: likes, comments, shares, reach, engagement rate)
- [ ] **T2.7** Build best posting time analysis (engagement by hour/day heatmap)
- [ ] **T2.8** Create content performance comparison (which post types perform best)

### Day 7–8: Campaign ROI & Attribution
- [ ] **T3.1** Build campaign performance dashboard (delivery funnel, open rate, reply rate per campaign)
- [ ] **T3.2** Implement campaign comparison chart (side-by-side: campaign A vs B vs C metrics)
- [ ] **T3.3** Create deal attribution tracking (which campaigns influenced deal creation/close)
- [ ] **T3.4** Build ROI calculator (campaign cost vs attributed revenue from won deals)
- [ ] **T3.5** Add A/B test results visualization (variant comparison with confidence indicators)
- [ ] **T3.6** Create campaign trend chart (sends, engagement, conversions over time)

### Day 9–11: Unified Dashboard + Reporting
- [ ] **T4.1** Extend Sprint 08 dashboard with social widgets (social KPIs, channel health)
- [ ] **T4.2** Create Social Overview dashboard page (all channels at a glance)
- [ ] **T4.3** Add social-specific report types to Report Builder (social entity, campaign entity)
- [ ] **T4.4** Create exportable social reports (PDF with charts + tables for client/stakeholder sharing)
- [ ] **T4.5** Build scheduled social digest email (weekly summary: conversations, engagement, campaigns)
- [ ] **T4.6** Create executive summary page (CRM revenue + social engagement + campaign ROI combined)
- [ ] **T4.7** Add date range picker with comparison mode (this period vs last period)

### Day 12–14: Testing + Phase 2 Polish
- [ ] **T5.1** Write conversation metrics aggregation test
- [ ] **T5.2** Write social metrics sync test (IG/FB API → stored correctly)
- [ ] **T5.3** Write campaign ROI calculation test
- [ ] **T5.4** Write CSAT survey flow test
- [ ] **T5.5** Write SLA breach detection test
- [ ] **T5.6** Tenant isolation: all analytics scoped by org
- [ ] **T5.7** Phase 2 integration smoke test (all 4 social sprints working together)

---

## 🔧 Detailed Implementation Guide

### T1.1 + T2.1: Prisma Schema — Analytics Models

```prisma
model ConversationMetric {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid

  date        DateTime @db.Date                          // One row per day
  channel     Channel?                                   // null = all channels combined

  // Volume
  newCount         Int @default(0) @map("new_count")
  resolvedCount    Int @default(0) @map("resolved_count")
  openCount        Int @default(0) @map("open_count")     // Snapshot at end of day

  // Response times (seconds)
  avgFirstResponse Int? @map("avg_first_response")        // Avg seconds to first agent reply
  avgResolutionTime Int? @map("avg_resolution_time")      // Avg seconds from open to resolved
  medianFirstResponse Int? @map("median_first_response")

  // Messages
  inboundMessages  Int @default(0) @map("inbound_messages")
  outboundMessages Int @default(0) @map("outbound_messages")
  botMessages      Int @default(0) @map("bot_messages")

  // CSAT
  csatTotal        Int @default(0) @map("csat_total")      // Number of ratings
  csatSum          Int @default(0) @map("csat_sum")         // Sum of ratings (1-5)
  // Avg = csatSum / csatTotal

  createdAt   DateTime @default(now()) @map("created_at")

  organization Organization @relation(fields: [orgId], references: [id])

  @@unique([orgId, date, channel])
  @@index([orgId, date])
  @@map("conversation_metrics")
}

model SocialMetric {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid

  date        DateTime @db.Date
  channel     Channel                                    // INSTAGRAM, FACEBOOK, WHATSAPP

  // Account-level metrics
  followers       Int?
  followersGrowth Int? @map("followers_growth")           // Delta from previous day
  reach           Int?
  impressions     Int?
  profileViews    Int? @map("profile_views")
  websiteClicks   Int? @map("website_clicks")

  // Engagement
  totalEngagements Int? @map("total_engagements")        // likes + comments + shares + saves
  engagementRate   Float? @map("engagement_rate")         // engagements / reach × 100
  
  // Posts
  postsPublished   Int? @map("posts_published")
  avgPostReach     Int? @map("avg_post_reach")
  avgPostEngagement Float? @map("avg_post_engagement")

  // WhatsApp-specific
  qualityRating   String? @map("quality_rating") @db.VarChar(20) // GREEN, YELLOW, RED
  messagingTier   String? @map("messaging_tier") @db.VarChar(20) // 1K, 10K, 100K, UNLIMITED

  // Raw API response (for future metrics)
  rawInsights     Json?   @map("raw_insights") @db.JsonB

  createdAt   DateTime @default(now()) @map("created_at")

  organization Organization @relation(fields: [orgId], references: [id])

  @@unique([orgId, date, channel])
  @@index([orgId, date])
  @@map("social_metrics")
}

model CSATRating {
  id              String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId           String   @map("org_id") @db.Uuid
  conversationId  String   @map("conversation_id") @db.Uuid

  rating          Int                       // 1–5
  comment         String?  @db.Text
  
  contactId       String?  @map("contact_id") @db.Uuid
  assigneeId      String?  @map("assignee_id") @db.Uuid  // Agent who handled

  createdAt       DateTime @default(now()) @map("created_at")

  organization Organization @relation(fields: [orgId], references: [id])
  conversation Conversation @relation(fields: [conversationId], references: [id])

  @@unique([conversationId])  // One rating per conversation
  @@index([orgId, createdAt])
  @@index([assigneeId])
  @@map("csat_ratings")
}

model DealAttribution {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid
  dealId      String   @map("deal_id") @db.Uuid
  campaignId  String   @map("campaign_id") @db.Uuid
  
  touchType   TouchType @map("touch_type")  // FIRST_TOUCH, LAST_TOUCH, INFLUENCED
  attributedRevenue Float? @map("attributed_revenue")

  createdAt   DateTime @default(now()) @map("created_at")

  organization Organization @relation(fields: [orgId], references: [id])
  deal         Deal         @relation(fields: [dealId], references: [id])
  campaign     Campaign     @relation(fields: [campaignId], references: [id])

  @@unique([dealId, campaignId, touchType])
  @@map("deal_attributions")
}

enum TouchType {
  FIRST_TOUCH    // First campaign contact interacted with
  LAST_TOUCH     // Last campaign before deal creation
  INFLUENCED     // Any campaign contact received

  @@map("touch_type")
}
```

---

### T1.2–T1.5: Conversation Analytics Service

```typescript
// apps/api/src/modules/analytics/services/conversation-analytics.service.ts

@Injectable()
export class ConversationAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  // --- Cron: Aggregate daily metrics ---
  @Cron('05 0 * * *') // 12:05 AM daily
  async aggregateDailyMetrics() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const dayStart = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate());
    const dayEnd = new Date(dayStart.getTime() + 86400000);

    const orgs = await this.prisma.organization.findMany({ select: { id: true } });

    for (const org of orgs) {
      const channels: (Channel | null)[] = ['WHATSAPP', 'INSTAGRAM', 'FACEBOOK', null]; // null = combined

      for (const channel of channels) {
        const channelWhere = channel ? { channel } : {};

        const [newCount, resolvedCount, openCount, messages, csatData, responseTimes] = await Promise.all([
          this.prisma.conversation.count({ where: { orgId: org.id, ...channelWhere, createdAt: { gte: dayStart, lt: dayEnd } } }),
          this.prisma.conversation.count({ where: { orgId: org.id, ...channelWhere, status: 'RESOLVED', updatedAt: { gte: dayStart, lt: dayEnd } } }),
          this.prisma.conversation.count({ where: { orgId: org.id, ...channelWhere, status: 'OPEN' } }),
          this.getMessageCounts(org.id, channel, dayStart, dayEnd),
          this.getCSATStats(org.id, dayStart, dayEnd),
          this.getResponseTimes(org.id, channel, dayStart, dayEnd),
        ]);

        await this.prisma.conversationMetric.upsert({
          where: { orgId_date_channel: { orgId: org.id, date: dayStart, channel: channel as any } },
          create: {
            orgId: org.id, date: dayStart, channel: channel as any,
            newCount, resolvedCount, openCount,
            inboundMessages: messages.inbound, outboundMessages: messages.outbound, botMessages: messages.bot,
            avgFirstResponse: responseTimes.avgFirst, avgResolutionTime: responseTimes.avgResolution,
            medianFirstResponse: responseTimes.medianFirst,
            csatTotal: csatData.total, csatSum: csatData.sum,
          },
          update: { newCount, resolvedCount, openCount, inboundMessages: messages.inbound, outboundMessages: messages.outbound, botMessages: messages.bot,
            avgFirstResponse: responseTimes.avgFirst, avgResolutionTime: responseTimes.avgResolution, csatTotal: csatData.total, csatSum: csatData.sum },
        });
      }
    }
  }

  // --- Query: Conversation volume over time ---
  async getConversationVolume(orgId: string, startDate: Date, endDate: Date, channel?: string) {
    const where: any = { orgId, date: { gte: startDate, lte: endDate } };
    if (channel) where.channel = channel;
    else where.channel = null; // Combined metrics

    return this.prisma.conversationMetric.findMany({ where, orderBy: { date: 'asc' } });
  }

  // --- Query: Agent performance ---
  async getAgentPerformance(orgId: string, startDate: Date, endDate: Date) {
    const agents: any[] = await this.prisma.$queryRaw`
      SELECT 
        u.id, u.name,
        COUNT(DISTINCT c.id) as conversations_handled,
        COUNT(m.id) as messages_sent,
        AVG(EXTRACT(EPOCH FROM (
          (SELECT MIN(m2.created_at) FROM messages m2 
           WHERE m2.conversation_id = c.id AND m2.sender_type = 'AGENT')
          - c.created_at
        ))) as avg_first_response_sec
      FROM users u
      LEFT JOIN conversations c ON c.assignee_id = u.id AND c.org_id = ${orgId}
        AND c.created_at >= ${startDate} AND c.created_at <= ${endDate}
      LEFT JOIN messages m ON m.conversation_id = c.id AND m.sender_id = u.id
        AND m.created_at >= ${startDate} AND m.created_at <= ${endDate}
      WHERE u.org_id = ${orgId} AND u.is_active = true
      GROUP BY u.id, u.name
      ORDER BY conversations_handled DESC
    `;

    // Add CSAT per agent
    for (const agent of agents) {
      const csat = await this.prisma.cSATRating.aggregate({
        where: { orgId, assigneeId: agent.id, createdAt: { gte: startDate, lte: endDate } },
        _avg: { rating: true },
        _count: true,
      });
      agent.csatAvg = csat._avg.rating || 0;
      agent.csatCount = csat._count || 0;
    }

    return agents;
  }

  // --- CSAT Survey ---
  async submitCSAT(orgId: string, conversationId: string, rating: number, comment?: string) {
    const conversation = await this.prisma.conversation.findFirst({
      where: { id: conversationId, orgId },
    });
    if (!conversation) throw new Error('Conversation not found');

    return this.prisma.cSATRating.upsert({
      where: { conversationId },
      create: { orgId, conversationId, rating, comment, contactId: conversation.contactId, assigneeId: conversation.assigneeId },
      update: { rating, comment },
    });
  }

  // --- SLA Monitoring ---
  async getSLABreaches(orgId: string, firstResponseSLA: number, resolutionSLA: number) {
    const breaches: any[] = await this.prisma.$queryRaw`
      SELECT c.id, c.customer_phone, c.channel, c.created_at,
        EXTRACT(EPOCH FROM (
          COALESCE(
            (SELECT MIN(m.created_at) FROM messages m WHERE m.conversation_id = c.id AND m.sender_type = 'AGENT'),
            NOW()
          ) - c.created_at
        )) as first_response_sec,
        ${firstResponseSLA} as sla_target_sec
      FROM conversations c
      WHERE c.org_id = ${orgId}::uuid
        AND c.status = 'OPEN'
        AND EXTRACT(EPOCH FROM (NOW() - c.created_at)) > ${firstResponseSLA}
        AND NOT EXISTS (
          SELECT 1 FROM messages m WHERE m.conversation_id = c.id AND m.sender_type = 'AGENT'
        )
      ORDER BY c.created_at ASC
      LIMIT 50
    `;
    return breaches;
  }

  // Helpers
  private async getMessageCounts(orgId: string, channel: any, start: Date, end: Date) {
    const channelFilter = channel ? `AND c.channel = '${channel}'` : '';
    const result: any[] = await this.prisma.$queryRaw`
      SELECT m.sender_type, COUNT(*) as count
      FROM messages m JOIN conversations c ON m.conversation_id = c.id
      WHERE m.org_id = ${orgId}::uuid AND m.created_at >= ${start} AND m.created_at < ${end}
      ${channel ? this.prisma.$queryRaw`AND c.channel = ${channel}::channel` : this.prisma.$queryRaw``}
      GROUP BY m.sender_type
    `;
    return {
      inbound: Number(result.find(r => r.sender_type === 'CUSTOMER')?.count || 0),
      outbound: Number(result.find(r => r.sender_type === 'AGENT')?.count || 0),
      bot: Number(result.find(r => r.sender_type === 'BOT')?.count || 0),
    };
  }

  private async getResponseTimes(orgId: string, channel: any, start: Date, end: Date) {
    return { avgFirst: null, avgResolution: null, medianFirst: null }; // Computed via raw SQL in production
  }

  private async getCSATStats(orgId: string, start: Date, end: Date) {
    const result = await this.prisma.cSATRating.aggregate({
      where: { orgId, createdAt: { gte: start, lt: end } },
      _sum: { rating: true },
      _count: true,
    });
    return { total: result._count || 0, sum: result._sum.rating || 0 };
  }
}
```

---

### T2.2–T2.5: Social Metrics Sync

```typescript
// apps/api/src/modules/analytics/services/social-metrics.service.ts

@Injectable()
export class SocialMetricsSyncService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly encryption: EncryptionService,
  ) {}

  // Cron: Sync social metrics daily at 2 AM
  @Cron('0 2 * * *')
  async syncAllMetrics() {
    await this.syncInstagramMetrics();
    await this.syncFacebookMetrics();
    await this.syncWhatsAppMetrics();
  }

  private async syncInstagramMetrics() {
    const accounts = await this.prisma.instagramAccount.findMany({ where: { isActive: true } });
    const today = new Date(); today.setHours(0, 0, 0, 0);

    for (const account of accounts) {
      const token = this.encryption.decrypt(account.accessToken);
      try {
        // Account insights (last 24h)
        const insights = await fetch(
          `https://graph.facebook.com/v21.0/${account.igUserId}/insights?metric=follower_count,reach,impressions,profile_views,website_clicks&period=day&access_token=${token}`
        ).then(r => r.json());

        const metrics = this.parseIGInsights(insights.data || []);

        await this.prisma.socialMetric.upsert({
          where: { orgId_date_channel: { orgId: account.orgId, date: today, channel: 'INSTAGRAM' } },
          create: {
            orgId: account.orgId, date: today, channel: 'INSTAGRAM',
            followers: metrics.followerCount, reach: metrics.reach,
            impressions: metrics.impressions, profileViews: metrics.profileViews,
            websiteClicks: metrics.websiteClicks, rawInsights: insights,
          },
          update: { followers: metrics.followerCount, reach: metrics.reach, impressions: metrics.impressions, rawInsights: insights },
        });
      } catch (err) {
        // Log but don't fail other accounts
      }
    }
  }

  private async syncFacebookMetrics() {
    const accounts = await this.prisma.facebookAccount.findMany({ where: { isActive: true } });
    const today = new Date(); today.setHours(0, 0, 0, 0);

    for (const account of accounts) {
      const token = this.encryption.decrypt(account.pageAccessToken);
      try {
        const insights = await fetch(
          `https://graph.facebook.com/v21.0/${account.pageId}/insights?metric=page_fans,page_impressions,page_engaged_users,page_post_engagements&period=day&access_token=${token}`
        ).then(r => r.json());

        const metrics = this.parseFBInsights(insights.data || []);

        await this.prisma.socialMetric.upsert({
          where: { orgId_date_channel: { orgId: account.orgId, date: today, channel: 'FACEBOOK' } },
          create: {
            orgId: account.orgId, date: today, channel: 'FACEBOOK',
            followers: metrics.pageFans, reach: metrics.impressions,
            totalEngagements: metrics.engagements, rawInsights: insights,
          },
          update: { followers: metrics.pageFans, reach: metrics.impressions, totalEngagements: metrics.engagements, rawInsights: insights },
        });
      } catch (err) {}
    }
  }

  private async syncWhatsAppMetrics() {
    const accounts = await this.prisma.whatsAppAccount.findMany({ where: { isActive: true } });
    const today = new Date(); today.setHours(0, 0, 0, 0);

    for (const account of accounts) {
      await this.prisma.socialMetric.upsert({
        where: { orgId_date_channel: { orgId: account.orgId, date: today, channel: 'WHATSAPP' } },
        create: {
          orgId: account.orgId, date: today, channel: 'WHATSAPP',
          qualityRating: account.qualityRating,
        },
        update: { qualityRating: account.qualityRating },
      });
    }
  }

  // --- Query: Social metrics over time ---
  async getSocialTrends(orgId: string, channel: string, startDate: Date, endDate: Date) {
    return this.prisma.socialMetric.findMany({
      where: { orgId, channel: channel as any, date: { gte: startDate, lte: endDate } },
      orderBy: { date: 'asc' },
    });
  }

  // --- Query: Best posting time heatmap ---
  async getBestPostingTimes(orgId: string) {
    const posts: any[] = await this.prisma.$queryRaw`
      SELECT 
        EXTRACT(DOW FROM published_at) as day_of_week,
        EXTRACT(HOUR FROM published_at) as hour_of_day,
        AVG((analytics->>'likes')::int + (analytics->>'comments')::int) as avg_engagement
      FROM social_posts
      WHERE org_id = ${orgId}::uuid
        AND status = 'PUBLISHED'
        AND analytics IS NOT NULL
      GROUP BY EXTRACT(DOW FROM published_at), EXTRACT(HOUR FROM published_at)
      ORDER BY avg_engagement DESC
    `;
    return posts.map(p => ({
      dayOfWeek: Number(p.day_of_week),
      hourOfDay: Number(p.hour_of_day),
      avgEngagement: Number(p.avg_engagement),
    }));
  }

  private parseIGInsights(data: any[]) {
    const get = (name: string) => data.find((d: any) => d.name === name)?.values?.[0]?.value || 0;
    return { followerCount: get('follower_count'), reach: get('reach'), impressions: get('impressions'), profileViews: get('profile_views'), websiteClicks: get('website_clicks') };
  }

  private parseFBInsights(data: any[]) {
    const get = (name: string) => data.find((d: any) => d.name === name)?.values?.[0]?.value || 0;
    return { pageFans: get('page_fans'), impressions: get('page_impressions'), engagements: get('page_post_engagements') };
  }
}
```

---

### T3.3–T3.4: Campaign Attribution & ROI

```typescript
// apps/api/src/modules/analytics/services/attribution.service.ts

@Injectable()
export class AttributionService {
  constructor(private readonly prisma: PrismaService) {}

  // Run attribution when a deal is created or won
  async attributeDeal(orgId: string, dealId: string) {
    const deal = await this.prisma.deal.findUnique({
      where: { id: dealId },
      include: { contact: true },
    });
    if (!deal?.contactId) return;

    // Find all campaigns this contact received
    const recipients = await this.prisma.campaignRecipient.findMany({
      where: { contactId: deal.contactId, campaign: { orgId } },
      include: { campaign: true },
      orderBy: { sentAt: 'asc' },
    });

    if (!recipients.length) return;

    const attributions = [];

    // First touch: earliest campaign
    attributions.push({
      orgId, dealId, campaignId: recipients[0].campaignId,
      touchType: 'FIRST_TOUCH' as const,
      attributedRevenue: deal.value,
    });

    // Last touch: most recent campaign before deal creation
    const beforeDeal = recipients.filter(r => r.sentAt && r.sentAt < deal.createdAt);
    if (beforeDeal.length) {
      const last = beforeDeal[beforeDeal.length - 1];
      if (last.campaignId !== recipients[0].campaignId) {
        attributions.push({
          orgId, dealId, campaignId: last.campaignId,
          touchType: 'LAST_TOUCH' as const,
          attributedRevenue: deal.value,
        });
      }
    }

    // Influenced: all campaigns (with fractional attribution)
    const fraction = deal.value ? deal.value / recipients.length : 0;
    for (const r of recipients) {
      attributions.push({
        orgId, dealId, campaignId: r.campaignId,
        touchType: 'INFLUENCED' as const,
        attributedRevenue: fraction,
      });
    }

    // Upsert all
    for (const attr of attributions) {
      await this.prisma.dealAttribution.upsert({
        where: { dealId_campaignId_touchType: { dealId: attr.dealId, campaignId: attr.campaignId, touchType: attr.touchType } },
        create: attr,
        update: { attributedRevenue: attr.attributedRevenue },
      });
    }
  }

  // Campaign ROI
  async getCampaignROI(orgId: string, campaignId: string) {
    const campaign = await this.prisma.campaign.findFirst({ where: { id: campaignId, orgId } });
    if (!campaign) return null;

    const attributions = await this.prisma.dealAttribution.findMany({
      where: { campaignId, orgId },
      include: { deal: { select: { id: true, title: true, value: true, status: true } } },
    });

    const firstTouchRevenue = attributions.filter(a => a.touchType === 'FIRST_TOUCH').reduce((s, a) => s + (a.attributedRevenue || 0), 0);
    const lastTouchRevenue = attributions.filter(a => a.touchType === 'LAST_TOUCH').reduce((s, a) => s + (a.attributedRevenue || 0), 0);
    const influencedRevenue = attributions.filter(a => a.touchType === 'INFLUENCED').reduce((s, a) => s + (a.attributedRevenue || 0), 0);
    const dealsInfluenced = new Set(attributions.map(a => a.dealId)).size;

    return {
      campaignId,
      campaignName: campaign.name,
      totalRecipients: campaign.totalRecipients,
      sentCount: campaign.sentCount,
      deliveryRate: campaign.sentCount > 0 ? (campaign.deliveredCount / campaign.sentCount * 100).toFixed(1) : '0',
      openRate: campaign.sentCount > 0 ? (campaign.readCount / campaign.sentCount * 100).toFixed(1) : '0',
      replyRate: campaign.sentCount > 0 ? (campaign.repliedCount / campaign.sentCount * 100).toFixed(1) : '0',
      dealsInfluenced,
      firstTouchRevenue,
      lastTouchRevenue,
      influencedRevenue,
    };
  }
}
```

---

### Frontend Structure

```
apps/web/src/app/(dashboard)/analytics/
├── page.tsx                              # Analytics overview (redirects to conversations)
├── conversations/
│   ├── page.tsx                          # Conversation analytics dashboard
│   └── components/
│       ├── conversation-volume-chart.tsx  # Line: new vs resolved per day
│       ├── channel-distribution.tsx      # Donut: % per channel
│       ├── response-time-chart.tsx       # Bar: avg first response by channel
│       ├── agent-performance-table.tsx   # Table: conversations, response time, CSAT per agent
│       ├── sla-breaches-list.tsx         # List of SLA-breaching conversations
│       └── csat-summary.tsx             # Star rating distribution + trend
├── social/
│   ├── page.tsx                          # Social media analytics
│   └── components/
│       ├── follower-growth-chart.tsx     # Line: followers over time per channel
│       ├── reach-impressions-chart.tsx   # Area: reach + impressions
│       ├── engagement-chart.tsx          # Bar: engagement by type (likes, comments, shares)
│       ├── posting-heatmap.tsx           # Grid heatmap: hour × day → engagement
│       ├── post-performance-table.tsx    # Table: each post's metrics
│       └── channel-health-cards.tsx      # Status cards per channel (IG, FB, WA quality)
├── campaigns/
│   ├── page.tsx                          # Campaign analytics
│   └── components/
│       ├── campaign-comparison.tsx       # Side-by-side bar charts
│       ├── delivery-funnel-chart.tsx     # Funnel: sent→delivered→read→replied
│       ├── roi-calculator.tsx            # Revenue attributed vs cost
│       ├── attribution-table.tsx         # Deals influenced per campaign
│       └── ab-results-chart.tsx          # Variant comparison bars
├── executive/
│   └── page.tsx                          # Executive summary (CRM + Social combined)
└── components/
    ├── metric-card.tsx                   # Reusable KPI card with trend
    ├── period-comparison.tsx             # This vs last period toggle
    └── export-report-button.tsx          # PDF export
```

#### Social Analytics Dashboard Layout

```
┌────────────────────────────────────────────────────────────────────────┐
│  📊 Social Analytics     [This Month ▼] vs [Last Month]  [📄 Export] │
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐  │
│  │ 📸 Instagram  │ │ 📘 Facebook   │ │ 💬 WhatsApp   │ │ 📊 Overall   │  │
│  │  12.4K follow│ │  8.2K likes   │ │  🟢 Quality   │ │  94% deliver │  │
│  │  ▲ +320 /mo  │ │  ▲ +180 /mo  │ │  10K tier     │ │  3.2m avg RT │  │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘  │
│                                                                        │
│  ┌──────────────────────────────────┐ ┌────────────────────────────┐  │
│  │  📈 Followers & Reach            │ │  🔥 Best Posting Times     │  │
│  │                                  │ │                            │  │
│  │  15K ┤              ╱──          │ │     Mon Tue Wed Thu Fri    │  │
│  │  12K ┤        ╱──╱──             │ │  8am  ·   ·   ·   ·  ·   │  │
│  │   9K ┤  ╱──╱──                   │ │  10am ●   ·   ●   ·  ·   │  │
│  │   6K ┤╱──                        │ │  12pm ·   ●   ·   ●  ·   │  │
│  │      └────────────────           │ │  2pm  ·   ·   ○   ·  ●   │  │
│  │       Jan  Feb  Mar  Apr         │ │  6pm  ●   ·   ·   ·  ·   │  │
│  │   ── IG Followers  ── FB Likes   │ │  ● High  ○ Medium  · Low │  │
│  └──────────────────────────────────┘ └────────────────────────────┘  │
│                                                                        │
│  ┌──────────────────────────────────┐ ┌────────────────────────────┐  │
│  │  📢 Campaign Performance         │ │  ⭐ CSAT & Agent Stats     │  │
│  │                                  │ │                            │  │
│  │  Campaign A  ████████░░ 82% del  │ │  ⭐⭐⭐⭐☆  4.2 avg         │  │
│  │  Campaign B  ██████░░░░ 61% del  │ │                            │  │
│  │  Campaign C  █████████░ 91% del  │ │  Agent      Convs   CSAT  │  │
│  │                                  │ │  Priya M      42    4.5   │  │
│  │  Total Attributed Revenue: ₹12L  │ │  Rahul K      38    4.1   │  │
│  │  Deals Influenced: 23            │ │  Sneha P      35    4.3   │  │
│  └──────────────────────────────────┘ └────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 📦 Extraction Sources

| Task | Source Repo | What to Extract | License | Action |
|:--|:--|:--|:--|:--|
| Conversation metrics | Chatwoot | `ConversationReportBuilder`, daily aggregation | ✅ MIT | Port aggregation pattern to Prisma cron |
| Agent performance | Chatwoot | `AgentReportBuilder`, response time calc | ✅ MIT | Port query patterns |
| CSAT system | Chatwoot | CSAT model, survey trigger, rating UI | ✅ MIT | Port survey concept + rating model |
| Social analytics | Postiz | Engagement metrics, analytics dashboard | ⚠️ AGPL | **Study: metric types, chart layouts** |
| Campaign analytics | AiSensy | Broadcast report, delivery funnel | 🔒 Commercial | **Study: funnel UX, metric display** |
| IG/FB Insights API | Meta | Official Graph API insights endpoints | N/A | Direct API integration |

---

## ✅ Sprint 12 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | Conversation volume chart renders | View analytics → daily new/resolved line chart correct |
| AC2 | Agent performance accurate | Each agent shows correct conversations handled + avg response time |
| AC3 | CSAT survey submits and aggregates | Resolve conversation → CSAT prompt → submit → avg reflected |
| AC4 | SLA breach alerts work | Conversation open > SLA threshold → appears in breach list |
| AC5 | IG follower trend chart renders | Instagram connected → follower growth line chart over time |
| AC6 | FB insights sync correctly | Facebook page connected → reach/engagement metrics daily |
| AC7 | Best posting time heatmap renders | Published posts with analytics → heatmap shows engagement patterns |
| AC8 | Campaign ROI calculated | Campaign with attributed deals → revenue displayed correctly |
| AC9 | Deal attribution tracks touchpoints | Contact receives campaign → creates deal → attribution recorded |
| AC10 | Executive summary combines CRM + social | Single page with revenue + pipeline + social + campaigns |
| AC11 | PDF export generates correctly | Export social report → PDF downloads with charts and tables |
| AC12 | Tenant isolation | Org A analytics invisible to Org B |

---

## 🔗 Module Structure After Sprint 12 (Phase 2 Complete!)

```
apps/api/src/modules/
├── (Phase 1: auth, contact, company, deal, activity, email, workflow, dashboard, report)
├── (Phase 2: whatsapp, social, campaign)
├── analytics/
│   ├── analytics.module.ts
│   ├── analytics.controller.ts               # Query endpoints for all analytics
│   ├── services/
│   │   ├── conversation-analytics.service.ts  # Conversation metrics + CSAT + SLA
│   │   ├── social-metrics.service.ts          # IG/FB/WA daily sync + trends
│   │   ├── attribution.service.ts             # Campaign → deal attribution + ROI
│   │   └── analytics-export.service.ts        # PDF/CSV report generation
│   ├── cron/
│   │   ├── daily-metrics.cron.ts              # 12:05 AM: aggregate conversation metrics
│   │   └── social-sync.cron.ts                # 2:00 AM: sync IG/FB/WA insights
│   └── dto/
│       ├── analytics-query.dto.ts
│       └── csat-submit.dto.ts
```

---

## 🎓 Phase 2 Completion Summary

| Sprint | Module | Status |
|:--|:--|:--|
| 09 | WhatsApp Business Integration | ✅ |
| 10 | Instagram & Facebook Integration | ✅ |
| 11 | Campaigns & Broadcast Messaging | ✅ |
| 12 | Social Analytics & Unified Dashboard | ✅ |

> **Phase 2 delivers**: Multi-channel social marketing with WhatsApp Cloud API, Instagram DM/posting, Facebook Messenger/posting, unified inbox, chatbot flows, campaign broadcasts with A/B testing and drip sequences, and comprehensive analytics with CSAT, SLA tracking, and campaign ROI attribution.

> **Next Phase**: Phase 3 — CRM-Social Bridge (Sprint 13: Deep Integration + Automation)

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~250 (Chatwoot ConversationReportBuilder, CSAT) | |
| Lines Written New | ~3500 | |
| MIT Lines | ~250 (Chatwoot analytics + CSAT) | |
| AGPL Lines | 0 (Postiz analytics studied only) | |
| API Endpoints | ~18 (conversation: 6, social: 5, campaigns: 4, export: 3) | |
| UI Pages | 5 (conversation analytics, social analytics, campaign analytics, executive summary, CSAT) | |
| Cron Jobs | 2 (daily conversation metrics, daily social sync) | |

---

> **Next Sprint**: [Sprint_13_CRM_Social_Bridge.md](../Phase_3_Integration/Sprint_13_CRM_Social_Bridge.md) — Deep CRM-social integration, cross-channel automation  
> **Phase 3 begins**: Bridging CRM + Social!
