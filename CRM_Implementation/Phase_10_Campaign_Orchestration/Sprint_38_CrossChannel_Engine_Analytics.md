# Sprint 38: Cross-Channel Engine & Journey Analytics

> **Phase**: 10 — Campaign Orchestration | **Duration**: 5–6 days  
> **Goal**: Build the cross-channel routing engine, journey funnel analytics dashboard, enrollment tracking, and unified campaign performance metrics  
> **Status**: `NOT_STARTED`  
> **Depends On**: Sprint 37 (Campaign-Specific Nodes — all 9 node types), Sprint 09–10 (Channel APIs), Sprint 33 (Analytics patterns)  
> **Source**: [26_Campaign_Orchestration_Feasibility.md](../../Planning/26_Campaign_Orchestration_Feasibility.md) — Sections 6 & 10

---

## Context

Sprint 36 built the foundation (models, orchestrator, canvas), Sprint 37 built all 9 node types. This sprint connects them to real channel APIs and provides the analytics needed to measure campaign journey performance.

**Two major deliverables:**
1. **Cross-Channel Routing Engine** — the service that dispatches messages to the correct channel API (WA/IG/FB/Email) based on flow node configuration, handles delivery webhooks, and manages per-recipient tracking
2. **Journey Analytics Dashboard** — visual funnel showing contact flow through each journey node, conversion rates at each step, channel performance comparison, and aggregate campaign metrics

### What We Reuse

| Component | From Sprint | How We Use It |
|-----------|-------------|---------------|
| WhatsApp template sends | Sprint 09 | ChannelRouter calls `waService.sendTemplate()` |
| WhatsApp delivery webhooks | Sprint 09 | Webhook handler updates enrollment status |
| Instagram DM sends | Sprint 10 | ChannelRouter calls `igService.sendDM()` |
| Facebook Messenger sends | Sprint 10 | ChannelRouter calls `fbService.sendMessage()` |
| Email sends (SMTP) | Sprint 06 | ChannelRouter calls `emailService.send()` |
| BullMQ rate limiting | Sprint 11 | Reuse existing queue + throttle config |
| Execution logs table | Sprint 33 | Extend pattern for journey execution logs |
| Trend charts | Sprint 33 | Reuse `ExecutionChart.tsx` pattern |

### Extraction References

| Feature | Source Repo | Files | License | Action |
|---------|------------|-------|---------|--------|
| Campaign delivery tracking | Chatwoot | `app/services/campaigns/campaign_delivery_service.rb` | 🟢 MIT | **Direct extraction** — delivery status updates per recipient |
| Channel message routing | Evolution API | `src/api/integrations/chatbot/base-chatbot.service.ts` | 🟢 Apache-2.0 | **Study pattern** — route to correct channel handler |
| Campaign analytics | EspoCRM | `application/Espo/Modules/Crm/Tools/Campaign/LogService.php` | 🔴 AGPL | **Study pattern only** — log record per send/open/click |
| Email tracking (open/click) | EspoCRM | `CampaignTrackingUrl.php` | 🔴 AGPL | **Study pattern only** — pixel tracking, click redirect |

### AI Model Assignment — Sprint 38

> **Reference**: [AI_Model_Usage_Guide.md](../AI_Model_Usage_Guide.md)  
> **Sprint Split**: 🔴 Opus 35% (9 tasks) | 🟢 Sonnet 65% (17 tasks)

| Task | Description | Model | Rationale |
|------|-------------|-------|----------|
| T1.1 | ChannelRouterService — central dispatcher | 🔴 OPUS | **Critical** — core routing architecture, multi-channel dispatch, error handling |
| T1.2 | DeliveryTrackerService + JourneyDelivery model | 🔴 OPUS | New Prisma model + tracking service with status transitions |
| T1.3 | DeliveryWebhookHandler | 🔴 OPUS | Complex webhook processing, event correlation with WaitForEvent nodes |
| T1.4 | ChannelValidationService | 🟢 SNNT | Simple validation per channel |
| T1.5 | Channel rate limiter integration | 🔴 OPUS | Per-channel BullMQ rate limiting, queue config |
| T2.1 | EnrollmentTrackerService | 🟢 SNNT | CRUD-style tracking with JSON updates |
| T2.2 | Per-node aggregate stats query | 🔴 OPUS | Complex JSON aggregation across enrollments |
| T2.3 | JourneySchedulerService | 🔴 OPUS | Cron scheduling, segment-entry triggers, deduplication |
| T2.4 | Enrollment API endpoints | 🟢 SNNT | Standard REST endpoints |
| T3.1 | JourneyAnalyticsDashboardView | 🟢 SNNT | Page layout composition |
| T3.2 | JourneyFunnelChart | 🔴 OPUS | Complex data visualization — conversion rates, drop-off, color coding |
| T3.3 | JourneyStatsCards (6 cards) | 🟢 SNNT | Simple stat card components |
| T3.4 | ChannelBreakdownChart | 🟢 SNNT | Recharts bar chart config |
| T3.5 | EnrollmentTable | 🟢 SNNT | Standard data table |
| T3.6 | EnrollmentTraceView | 🟢 SNNT | Timeline UI component |
| T4.1 | JourneyTrendChart | 🟢 SNNT | Recharts area chart |
| T4.2 | ABTestResultsPanel | 🔴 OPUS | Statistical confidence display, winner calculation logic |
| T4.3 | JourneyComparisonView | 🟢 SNNT | Side-by-side UI layout |
| T4.4 | Analytics API client | 🟢 SNNT | Fetch wrapper methods |
| T5.1 | Analytics button in builder | 🟢 SNNT | Small UI addition |
| T5.2 | Inline node stats overlay | 🔴 OPUS | React Flow overlay, hover interaction, real-time badge updates |
| T5.3 | JourneyExport | 🟢 SNNT | Export component (CSV/JSON/PDF) |
| T5.4 | Route registration | 🟢 SNNT | Router config |
| T5.5 | Loading skeletons | 🟢 SNNT | UI shimmer |
| T5.6 | Empty states | 🟢 SNNT | UI illustrations |

**Recommended Execution Order**:
1. 🔴 Opus block: T1.1 → T1.2 → T1.3 → T1.5 (channel engine core — do as one continuous session)
2. 🟢 Sonnet batch: T1.4 → T2.1 → T2.4 (validation + basic tracking + endpoints)
3. 🔴 Opus block: T2.2 → T2.3 (complex queries + scheduler)
4. 🟢 Sonnet batch: T3.1 + T3.3–T3.6 + T4.1 + T4.3–T4.4 (all standard UI components)
5. 🔴 Opus: T3.2 → T4.2 → T5.2 (complex chart + A/B results + node overlay)
6. 🟢 Sonnet batch: T5.1 + T5.3–T5.6 (polish)

---

## Sprint Checklist

### Day 1–2: Cross-Channel Routing Engine

- [ ] **T1.1** Create `ChannelRouterService` — central message dispatcher
  ```typescript
  // apps/api/src/modules/campaign-journeys/channel-router.service.ts
  @Injectable()
  export class ChannelRouterService {
    constructor(
      private waService: WhatsAppService,        // Sprint 09
      private igService: InstagramService,        // Sprint 10
      private fbService: FacebookService,         // Sprint 10
      private emailService: EmailService,         // Sprint 06
      private deliveryTracker: DeliveryTrackerService,
    ) {}

    async send(contact: Contact, channel: ChannelType, content: MessageContent): Promise<DeliveryResult> {
      // 1. Validate contact has channel identifier (phone for WA, email for Email, etc.)
      this.validateContactChannel(contact, channel);

      // 2. Personalize content with merge tags
      const personalized = this.applyMergeTags(content, contact);

      // 3. Dispatch to correct channel API
      const result = await this.dispatch(channel, contact, personalized);

      // 4. Track delivery
      await this.deliveryTracker.record(contact.id, channel, result);

      return result;
    }

    private async dispatch(channel: ChannelType, contact: Contact, content: MessageContent): Promise<DeliveryResult> {
      switch (channel) {
        case 'WHATSAPP':
          return this.waService.sendTemplate(contact.phone, content.templateId, content.variables);
        case 'EMAIL':
          return this.emailService.sendWithTracking(contact.email, content.subject, content.body);
        case 'INSTAGRAM':
          return this.igService.sendDM(contact.igUserId, content.text, content.media);
        case 'FACEBOOK':
          return this.fbService.sendMessage(contact.fbUserId, content.text, content.quickReplies);
        case 'SMS':
          return this.smsService.send(contact.phone, content.text);
      }
    }
  }
  ```
- [ ] **T1.2** Create `DeliveryTrackerService` — per-message delivery status tracking
  - Prisma model: `JourneyDelivery`
    ```prisma
    model JourneyDelivery {
      id             String   @id @default(uuid())
      enrollmentId   String   @map("enrollment_id")
      nodeId         String   @map("node_id")        // Which node triggered the send
      channel        ChannelType
      status         DeliveryStatus @default(QUEUED)  // QUEUED → SENT → DELIVERED → READ → FAILED
      externalId     String?  @map("external_id")     // WhatsApp message ID, email message-id
      sentAt         DateTime? @map("sent_at")
      deliveredAt    DateTime? @map("delivered_at")
      readAt         DateTime? @map("read_at")
      clickedAt      DateTime? @map("clicked_at")
      repliedAt      DateTime? @map("replied_at")
      failReason     String?  @map("fail_reason")
      metadata       Json?    // Channel-specific metadata
      createdAt      DateTime @default(now()) @map("created_at")

      enrollment     JourneyEnrollment @relation(fields: [enrollmentId], references: [id])

      @@index([enrollmentId])
      @@index([channel, status])
      @@index([sentAt])
      @@map("journey_deliveries")
    }

    enum DeliveryStatus {
      QUEUED
      SENT
      DELIVERED
      READ
      CLICKED
      REPLIED
      BOUNCED
      FAILED
    }
    ```
- [ ] **T1.3** Create `DeliveryWebhookHandler` — processes channel delivery callbacks
  - **WhatsApp**: status callback (`sent`, `delivered`, `read`, `failed`) → update JourneyDelivery
  - **Email**: open pixel tracked, click redirect → update JourneyDelivery
  - **Instagram/Facebook**: delivery receipt from Meta webhook → update JourneyDelivery
  - On status change → check if any WaitForEventNode is waiting on this delivery → trigger node advancement
  - Reuses Sprint 09's webhook endpoint, extends with journey delivery correlation
- [ ] **T1.4** Create `ChannelValidationService` — pre-send validation
  - Check WhatsApp: contact has valid phone number with country code
  - Check Email: contact has valid email, not bounced, not unsubscribed
  - Check Instagram: contact has linked IG user ID
  - Check Facebook: contact has linked FB user ID
  - Return: `{ valid: boolean, channel: ChannelType, reason?: string }`
  - Used by ChannelSendNode and ChannelFallbackNode before attempting send
- [ ] **T1.5** Create channel rate limiter integration
  - WhatsApp: 50 messages/sec/org (Meta Cloud API limit)
  - Email: configurable per-org (default 100/min to avoid spam flags)
  - Instagram: 200 messages/day per IG account
  - Facebook: follows Meta platform rate limits
  - Uses existing BullMQ rate limiter from Sprint 11 with per-channel queue names
  - On rate limit hit → re-queue with delay, don't fail

### Day 2–3: Enrollment Tracking & Journey Execution Engine

- [ ] **T2.1** Create `EnrollmentTrackerService` — tracks contact progress through journey
  ```typescript
  @Injectable()
  export class EnrollmentTrackerService {
    // Record that enrollment visited a node
    async recordNodeVisit(enrollment: JourneyEnrollment, nodeId: string, outcome: string): Promise<void> {
      const visited = [...(enrollment.nodesVisited as any[]), {
        nodeId,
        at: new Date().toISOString(),
        outcome,
      }];
      await this.prisma.journeyEnrollment.update({
        where: { id: enrollment.id },
        data: { nodesVisited: visited, currentNodeId: nodeId, updatedAt: new Date() },
      });
    }

    // Get enrollment journey trace (for debugging/analytics)
    async getTrace(enrollmentId: string): Promise<NodeVisit[]> {}

    // Bulk stats for a journey
    async getJourneyStats(journeyId: string): Promise<JourneyStats> {
      return {
        totalEnrolled: await this.prisma.journeyEnrollment.count({ where: { journeyId } }),
        active: await this.prisma.journeyEnrollment.count({ where: { journeyId, status: 'ACTIVE' } }),
        completed: await this.prisma.journeyEnrollment.count({ where: { journeyId, status: 'COMPLETED' } }),
        goalMet: await this.prisma.journeyEnrollment.count({ where: { journeyId, status: 'GOAL_MET' } }),
        failed: await this.prisma.journeyEnrollment.count({ where: { journeyId, status: 'FAILED' } }),
        exited: await this.prisma.journeyEnrollment.count({ where: { journeyId, status: 'EXITED' } }),
      };
    }
  }
  ```
- [ ] **T2.2** Create per-node aggregate stats query
  - For each node in a journey: how many contacts passed through, avg. time at node, outcomes distribution
  - Query: aggregate `nodesVisited` JSON across all enrollments
  - Result: `{ [nodeId]: { total: N, outcomes: { sent: X, timeout: Y }, avgDuration: Z } }`
  - Used for journey funnel visualization (T3.2)
- [ ] **T2.3** Create `JourneySchedulerService` — handles scheduled journeys
  - For schedule-triggered journeys: cron-like scheduling via BullMQ repeatable jobs
  - On schedule fire → query segment → enroll all matching contacts not already enrolled
  - For segment-entry triggers: listen for segment membership changes → auto-enroll new members
  - Deduplication: skip contacts already enrolled (active or completed within last 30 days)
- [ ] **T2.4** Create API endpoints for enrollment management
  ```
  GET    /api/v1/campaign-journeys/:id/enrollments         → list enrollments (paginated)
  GET    /api/v1/campaign-journeys/:id/enrollments/:eid     → enrollment detail with trace
  POST   /api/v1/campaign-journeys/:id/enroll               → manual enroll contact(s)
  POST   /api/v1/campaign-journeys/:id/enrollments/:eid/exit → manually exit enrollment
  GET    /api/v1/campaign-journeys/:id/stats                → aggregate journey stats
  GET    /api/v1/campaign-journeys/:id/node-stats           → per-node aggregate stats
  GET    /api/v1/campaign-journeys/:id/deliveries           → delivery log (paginated)
  ```

### Day 3–4: Journey Analytics Dashboard (Frontend)

- [ ] **T3.1** Create `JourneyAnalyticsDashboardView.tsx` — main analytics page
  - Route: `/campaigns/journeys/:id/analytics`
  - Accessible from journey list (click active/completed journey) or builder top bar "Analytics" button
  - Page header: journey name + status badge + date range picker (7d / 30d / 90d / All time)
  - Layout: stats row → funnel → channel breakdown → enrollment table
- [ ] **T3.2** Create `JourneyFunnelChart.tsx` — visual flow funnel
  - Shows the journey as a simplified funnel diagram
  - Each node displayed as a funnel step with:
    - Node name + type icon
    - Contact count at this step
    - Conversion rate (vs. previous step)
    - Drop-off count + percentage
  - Color coding: green (high conversion) → yellow → red (high drop-off)
  - Click on step → drill-down to node-specific analytics
  - Built with Recharts `FunnelChart` or custom SVG
- [ ] **T3.3** Create `JourneyStatsCards.tsx` — top-level metrics
  - Card 1: **Total Enrolled** — count + trend (↑↓ vs. previous period)
  - Card 2: **Active Now** — contacts currently in journey
  - Card 3: **Goal Conversion Rate** — goal_met / total_enrolled × 100%
  - Card 4: **Avg. Journey Duration** — avg time from enrollment to completion/goal
  - Card 5: **Channel Sends** — total messages sent across all channels
  - Card 6: **Best Performing Channel** — channel with highest engagement rate
  - Style: same as Sprint 29 StatsCards pattern (white bg, subtle border, icon + value)
- [ ] **T3.4** Create `ChannelBreakdownChart.tsx` — per-channel performance
  - Grouped bar chart or stacked chart showing per channel:
    - Messages sent
    - Delivery rate (%)
    - Open/read rate (%)
    - Click rate (%)
    - Reply rate (%)
  - Channels: WhatsApp (green), Email (blue), Instagram (pink), Facebook (indigo)
  - Toggle: absolute numbers vs. percentage mode
  - Uses Recharts BarChart
- [ ] **T3.5** Create `EnrollmentTable.tsx` — sortable enrollment list
  - Columns: Contact Name, Phone/Email, Status (badge), Current Node, Enrolled At, Last Activity, Channels Used
  - Status badges: 🟢 Active | ✅ Completed | 🏁 Goal Met | 🔴 Failed | ⬛ Exited
  - Row click → opens enrollment trace (T3.6)
  - Filters: status (multi-select), date range, channel
  - Search: contact name or phone
  - Pagination: 25/50/100 per page
  - Export: CSV download button
- [ ] **T3.6** Create `EnrollmentTraceView.tsx` — individual enrollment journey trace
  - Shows step-by-step path a specific contact took through the journey
  - Timeline format: each node visited with timestamp, outcome, duration at node
  - For Channel Send nodes: shows delivery status (sent → delivered → read)
  - For Split nodes: shows which branch was taken and why
  - For Goal nodes: shows whether goal was met
  - Visual: vertical timeline with colored dots (green=success, red=fail, yellow=waiting)

### Day 4–5: Journey Performance & Comparison Views

- [ ] **T4.1** Create `JourneyTrendChart.tsx` — enrollments over time
  - Line/area chart: daily new enrollments + daily completions + daily goal-mets
  - Toggle: 7d / 30d / 90d
  - Two series: Enrolled (blue line) + Goal Met (green line)
  - Uses Recharts AreaChart with tooltip
- [ ] **T4.2** Create `ABTestResultsPanel.tsx` — A/B test results within journey
  - Shows for journeys with A/B Content nodes
  - Per A/B node: variant comparison table
    - Columns: Variant Name | Sent | Delivered % | Open % | Click % | Reply %
    - Winner badge: ⭐ with confidence level percentage
    - Statistical note: "Winner determined with 95% confidence" or "Need X more sends for significance"
  - Button: [Apply Winner] → converts A/B node to single Channel Send with winning variant
- [ ] **T4.3** Create `JourneyComparisonView.tsx` — compare two journeys
  - Side-by-side comparison of 2 journeys
  - Metrics: enrolled, goal rate, avg duration, channel mix, cost
  - Visual: dual bar chart with color-coded journeys
  - Accessible from journey list: checkbox 2 journeys → "Compare" button
- [ ] **T4.4** Create journey analytics API client in `campaignJourneys.api.ts`
  - `getJourneyStats(journeyId, dateRange)` — aggregate stats
  - `getNodeStats(journeyId)` — per-node aggregates
  - `getEnrollments(journeyId, filters, pagination)` — enrollment list
  - `getEnrollmentTrace(enrollmentId)` — single enrollment path
  - `getDeliveries(journeyId, filters, pagination)` — delivery log
  - `getChannelBreakdown(journeyId, dateRange)` — per-channel metrics
  - `getABTestResults(journeyId, nodeId)` — A/B test stats

### Day 5–6: Integration & Polish

- [ ] **T5.1** Add "Analytics" tab/button to journey builder view
  - In `CampaignJourneyBuilderView.tsx`: toolbar button "📊 Analytics" → navigates to analytics page
  - Disabled when journey is DRAFT (no data yet)
- [ ] **T5.2** Add inline node stats overlay on builder canvas
  - When journey is ACTIVE: hovering over a node shows mini tooltip with:
    - Contacts at this node: N
    - Passed through: N
    - Avg time: Xh Ym
  - Small badge on each node: contact count (e.g., "423")
  - Toggle: "Show/Hide Stats" button in toolbar
- [ ] **T5.3** Create `JourneyExport.tsx` — export analytics
  - Export formats: CSV (enrollment data), JSON (full analytics), PDF (summary report)
  - PDF includes: stats summary, funnel chart, channel breakdown, top 10 contacts
  - Uses same export pattern from Sprint 33
- [ ] **T5.4** Add journey analytics route to router
  ```typescript
  { path: '/campaigns/journeys/:id/analytics', component: JourneyAnalyticsDashboardView }
  ```
- [ ] **T5.5** Loading skeletons for all analytics components
  - FunnelChart skeleton: animated gray blocks in funnel shape
  - StatsCards skeleton: 6 shimmer cards
  - Table skeleton: 10 shimmer rows
- [ ] **T5.6** Empty states for analytics
  - Journey DRAFT: "Activate this journey to see analytics"
  - Journey ACTIVE but no enrollments yet: "Waiting for first contact to enter the journey..."
  - No deliveries: "No messages sent yet"

---

## New Files (18)

| File | Purpose |
|------|---------|
| **Backend** | |
| `apps/api/src/modules/campaign-journeys/channel-router.service.ts` | Cross-channel message dispatcher |
| `apps/api/src/modules/campaign-journeys/delivery-tracker.service.ts` | Per-message delivery tracking |
| `apps/api/src/modules/campaign-journeys/delivery-webhook.handler.ts` | Channel delivery callbacks |
| `apps/api/src/modules/campaign-journeys/channel-validation.service.ts` | Pre-send validation |
| `apps/api/src/modules/campaign-journeys/enrollment-tracker.service.ts` | Enrollment progress tracking |
| `apps/api/src/modules/campaign-journeys/journey-scheduler.service.ts` | Schedule/segment trigger scheduling |
| **Frontend — Analytics** | |
| `src/app/views/campaigns/JourneyAnalyticsDashboardView.tsx` | Analytics main page |
| `src/app/components/campaigns/journeys/analytics/JourneyFunnelChart.tsx` | Visual funnel diagram |
| `src/app/components/campaigns/journeys/analytics/JourneyStatsCards.tsx` | 6 metric cards |
| `src/app/components/campaigns/journeys/analytics/ChannelBreakdownChart.tsx` | Per-channel performance |
| `src/app/components/campaigns/journeys/analytics/EnrollmentTable.tsx` | Sortable enrollment list |
| `src/app/components/campaigns/journeys/analytics/EnrollmentTraceView.tsx` | Individual enrollment path |
| `src/app/components/campaigns/journeys/analytics/JourneyTrendChart.tsx` | Enrollments over time |
| `src/app/components/campaigns/journeys/analytics/ABTestResultsPanel.tsx` | A/B variant comparison |
| `src/app/components/campaigns/journeys/analytics/JourneyComparisonView.tsx` | Side-by-side compare |
| `src/app/components/campaigns/journeys/analytics/JourneyExport.tsx` | CSV/JSON/PDF export |
| **Shared** | |
| `src/app/types/journeyAnalytics.types.ts` | Analytics TypeScript interfaces |
| `src/app/hooks/useJourneyAnalytics.ts` | Analytics data fetching hooks |

## Modified Files (6)

| File | Changes |
|------|---------|
| `prisma/schema.prisma` | Add JourneyDelivery model + DeliveryStatus enum |
| `apps/api/src/modules/campaign-journeys/campaign-orchestrator.service.ts` | Inject ChannelRouterService, use for all sends |
| `apps/api/src/modules/campaign-journeys/campaign-journeys.controller.ts` | Add analytics + enrollment endpoints |
| `src/app/views/campaigns/CampaignJourneyBuilderView.tsx` | Add "Analytics" button, inline node stats |
| `src/app/services/campaignJourneys.api.ts` | Add analytics API methods |
| `src/app/router.tsx` | Add analytics route |

---

## ✅ Sprint 38 Deliverables

**Cross-Channel Engine:**
1. ✅ ChannelRouterService dispatches to WA/Email/IG/FB/SMS APIs
2. ✅ DeliveryTrackerService with JourneyDelivery model (QUEUED→SENT→DELIVERED→READ)
3. ✅ Delivery webhook handler updates statuses from channel callbacks
4. ✅ Channel validation (contact has required identifiers per channel)
5. ✅ Per-channel rate limiting via BullMQ queues

**Enrollment & Scheduling:**
6. ✅ Enrollment tracking with per-node visit recording
7. ✅ Per-node aggregate stats (count, outcomes, avg duration)
8. ✅ Journey scheduler for cron/segment-entry triggers
9. ✅ Enrollment management APIs (list, detail, manual enroll/exit)

**Journey Analytics Dashboard:**
10. ✅ Journey funnel chart showing conversion at each node
11. ✅ 6 stats cards (enrolled, active, goal rate, avg duration, sends, best channel)
12. ✅ Channel breakdown chart (sent, delivered, open, click, reply per channel)
13. ✅ Enrollment table with filters, search, pagination, CSV export
14. ✅ Individual enrollment trace (step-by-step timeline)
15. ✅ Trend chart (enrollments + goals over time)
16. ✅ A/B test results panel with statistical significance
17. ✅ Journey comparison view (side-by-side)
18. ✅ Inline node stats overlay on builder canvas

---

**Estimated LOC**: ~4,500 (2,200 backend + 2,300 frontend)  
**Risk**: Medium — Channel webhook integration requires careful testing with Meta APIs  
**Key Dependency**: Sprint 09/10 channel services must have clean interfaces for ChannelRouter to wrap
