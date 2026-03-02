# Sprint 04: Pipeline & Deal Management

> **Phase**: 1 — CRM MVP | **Duration**: 2 weeks (Days 43–56)  
> **Goal**: Multi-pipeline system, deal stages, Kanban board, deal CRUD, revenue forecasting, lead conversion  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: Sprint 03 completed (contacts, companies, tags, search working)  
> **Key Extraction Sources**: Krayin CRM (MIT — Pipeline/Stage/Lead models, rotten days, Kanban), EspoCRM (AGPL — Opportunity entity, probability mapping, Lead conversion service — study only), Chatwoot (MIT — conversation state machine pattern)

---

## 📋 Sprint Checklist

### Day 1–3: Pipeline & Deal Prisma Models + API
- [ ] **T1.1** Create Pipeline, PipelineStage, Deal, DealProduct Prisma models
- [ ] **T1.2** Create Pipeline CRUD service + controller (default pipeline on org creation)
- [ ] **T1.3** Create PipelineStage management (add/reorder/rename/remove stages per pipeline)
- [ ] **T1.4** Create Deal CRUD service + controller (full lifecycle)
- [ ] **T1.5** Create DealProduct model (products/services linked to a deal)
- [ ] **T1.6** Add Deal ↔ Contact, Deal ↔ Company relations
- [ ] **T1.7** Create DealSource + DealLossReason configurable lists
- [ ] **T1.8** Emit deal events for activity logging (reuse Sprint 03 ActivityLog)

### Day 4–5: Deal Stage Logic & Lead Conversion
- [ ] **T2.1** Implement stage transition logic (validate allowed transitions, track stageChangedAt)
- [ ] **T2.2** Implement rotten days calculation (Krayin pattern: days since last stage change vs threshold)
- [ ] **T2.3** Implement probability auto-mapping per stage (configurable)
- [ ] **T2.4** Implement weighted deal value (dealValue × probability = weighted value)
- [ ] **T2.5** Create lead-to-deal conversion service (Contact type LEAD → create Deal + change type to PROSPECT)
- [ ] **T2.6** Create won/lost deal closure flow (close date, loss reason, won value)

### Day 6–7: Pipeline Analytics & Forecasting
- [ ] **T3.1** Create pipeline summary endpoint (deals count + total value per stage)
- [ ] **T3.2** Create revenue forecast endpoint (weighted pipeline value by expected close date)
- [ ] **T3.3** Create deal velocity metrics (avg days per stage, avg time to close)
- [ ] **T3.4** Create win/loss ratio endpoint (by pipeline, by owner, by source, by time period)
- [ ] **T3.5** Create stage conversion funnel (% that progress from stage N → N+1)
- [ ] **T3.6** Add deal aging alerts (via event emitter — flag deals past rotten days threshold)

### Day 8–10: Kanban Board Frontend + Filters
- [ ] **T4.1** Create Kanban board component with drag-and-drop (react-beautiful-dnd or @dnd-kit)
- [ ] **T4.2** Create deal card component (name, value, contact, rotten badge, days-in-stage)
- [ ] **T4.3** Implement drag-to-move deal between stages (PATCH on drop)
- [ ] **T4.4** Create pipeline selector dropdown (switch between pipelines: Main Pipeline, Outbound, Partnership)
- [ ] **T4.5** Create view toggle pills (Kanban/List/Table) — NO Dark toggle here (theme is in App Shell)
- [ ] **T4.6** Add filter dropdowns with interactions:
  - [ ] **T4.6a** 👤 Owner filter: multi-select team member dropdown with checkboxes + Apply
  - [ ] **T4.6b** 📅 Create Date filter: date range picker (Today, Last 7d, Last 30d, Custom range)
  - [ ] **T4.6c** 🏷️ Tags filter: multi-select tag dropdown with checkboxes
  - [ ] **T4.6d** More Filters: expandable panel (Value range slider, Stage, Probability %, Close Date)
  - [ ] **T4.6e** Active filter pills: removable ✕ badges below filter row
- [ ] **T4.7** Create deal detail slide-over panel (full deal info without leaving Kanban)
- [ ] **T4.8** Add “+ New Deal” button → slide-over modal (right drawer): Deal Name, Company, Value, Pipeline, Stage, Owner, Close Date, Tags, Save/Cancel

### Day 11–12: List View, Table View & Detail Page
- [ ] **T5.1** Create List View (stage-grouped sortable table): collapsible stage headers ("▼ Lead — 12 deals — ₹82.0L"), sortable columns, row checkboxes, inline ⋮ menu
- [ ] **T5.2** Create Table View (flat, compact): all columns visible, bulk actions bar (Move to Stage, Assign Owner, Delete), column visibility toggle (⚙), Export CSV button
- [ ] **T5.3** Create deal detail page (overview, products, activity timeline, linked contacts)
- [ ] **T5.4** Create deal form (create/edit with pipeline + stage selector, value, expected close)
- [ ] **T5.5** Create pipeline settings page (admin — add/edit pipelines, manage stages, rotten days)
- [ ] **T5.6** Create revenue forecast dashboard widget
- [ ] **T5.7** Create win/loss analysis chart

### Day 13–14: Testing & Polish
- [ ] **T6.1** Write deal CRUD E2E tests
- [ ] **T6.2** Write Kanban drag-and-drop E2E test (Playwright)
- [ ] **T6.3** Write pipeline analytics unit tests
- [ ] **T6.4** Write lead conversion integration test
- [ ] **T6.5** Write rotten days calculation tests
- [ ] **T6.6** Tenant isolation verification (Org A pipelines invisible to Org B)

---

## 🔧 Detailed Implementation Guide

### T1.1: Prisma Schema — Pipeline & Deal Models

```prisma
// Add to packages/database/prisma/schema.prisma

model Pipeline {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid
  name        String   @db.VarChar(100)          // e.g. "Sales Pipeline", "Enterprise Pipeline"
  isDefault   Boolean  @default(false) @map("is_default")
  rottenDays  Int      @default(30) @map("rotten_days")  // Krayin pattern: flag deals inactive > N days
  sortOrder   Int      @default(0) @map("sort_order")
  isActive    Boolean  @default(true) @map("is_active")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  organization Organization @relation(fields: [orgId], references: [id])
  stages       PipelineStage[]
  deals        Deal[]

  @@index([orgId])
  @@map("pipelines")
}

model PipelineStage {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  pipelineId  String   @map("pipeline_id") @db.Uuid
  name        String   @db.VarChar(100)          // e.g. "Qualification", "Proposal", "Negotiation"
  code        String   @db.VarChar(50)           // e.g. "qualification", "won", "lost"
  color       String   @default("#6B7280") @db.VarChar(7) // Hex for Kanban column header
  probability Int      @default(0)               // 0–100% auto-mapped from stage
  sortOrder   Int      @default(0) @map("sort_order")
  isClosedWon Boolean  @default(false) @map("is_closed_won")  // Terminal: deal won
  isClosedLost Boolean @default(false) @map("is_closed_lost") // Terminal: deal lost
  createdAt   DateTime @default(now()) @map("created_at")

  pipeline Pipeline @relation(fields: [pipelineId], references: [id], onDelete: Cascade)
  deals    Deal[]

  @@index([pipelineId, sortOrder])
  @@unique([pipelineId, code])
  @@map("pipeline_stages")
}

model Deal {
  id              String    @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId           String    @map("org_id") @db.Uuid

  // Core
  title           String    @db.VarChar(255)
  description     String?   @db.Text

  // Pipeline position
  pipelineId      String    @map("pipeline_id") @db.Uuid
  stageId         String    @map("stage_id") @db.Uuid
  lastStageId     String?   @map("last_stage_id") @db.Uuid    // EspoCRM pattern: track prev stage
  stageChangedAt  DateTime  @default(now()) @map("stage_changed_at")

  // Financial — Krayin pattern: lead_value + EspoCRM currency support
  value           Decimal   @default(0) @db.Decimal(15, 2)    // Deal value in base currency
  currency        String    @default("INR") @db.VarChar(3)    // ISO 4217
  weightedValue   Decimal?  @map("weighted_value") @db.Decimal(15, 2) // value × probability/100

  // Dates
  expectedCloseDate DateTime? @map("expected_close_date")
  closedAt          DateTime? @map("closed_at")

  // Status
  status          DealStatus @default(OPEN)
  lossReason      String?    @map("loss_reason") @db.VarChar(255)

  // Classification
  source          String?   @db.VarChar(50)        // web_form, referral, cold_call, social, import
  priority        DealPriority @default(MEDIUM)

  // Relationships
  contactId       String?   @map("contact_id") @db.Uuid       // Primary contact
  companyId       String?   @map("company_id") @db.Uuid
  ownerId         String?   @map("owner_id") @db.Uuid

  // Flexible
  customAttributes Json?    @map("custom_attributes") @db.JsonB

  // Timestamps
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")
  deletedAt       DateTime? @map("deleted_at")

  // Relations
  organization Organization  @relation(fields: [orgId], references: [id])
  pipeline     Pipeline      @relation(fields: [pipelineId], references: [id])
  stage        PipelineStage @relation(fields: [stageId], references: [id])
  contact      Contact?      @relation(fields: [contactId], references: [id])
  company      Company?      @relation(fields: [companyId], references: [id])
  owner        User?         @relation("DealOwner", fields: [ownerId], references: [id])
  products     DealProduct[]
  tags         TagsOnDeals[]
  activityLogs ActivityLog[] @relation("DealActivities")

  @@index([orgId, pipelineId, stageId])
  @@index([orgId, status])
  @@index([orgId, ownerId])
  @@index([orgId, expectedCloseDate])
  @@index([orgId, closedAt])
  @@index([orgId, stageChangedAt])
  @@map("deals")
}

model DealProduct {
  id        String  @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  dealId    String  @map("deal_id") @db.Uuid
  name      String  @db.VarChar(255)
  quantity  Int     @default(1)
  unitPrice Decimal @map("unit_price") @db.Decimal(15, 2)
  discount  Decimal @default(0) @db.Decimal(5, 2)   // Percentage
  total     Decimal @db.Decimal(15, 2)               // (unitPrice × quantity) × (1 - discount/100)

  deal Deal @relation(fields: [dealId], references: [id], onDelete: Cascade)

  @@index([dealId])
  @@map("deal_products")
}

model TagsOnDeals {
  dealId String @map("deal_id") @db.Uuid
  tagId  String @map("tag_id") @db.Uuid

  deal Deal @relation(fields: [dealId], references: [id], onDelete: Cascade)
  tag  Tag  @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([dealId, tagId])
  @@map("tags_on_deals")
}

// --- Enums ---

enum DealStatus {
  OPEN
  WON
  LOST

  @@map("deal_status")
}

enum DealPriority {
  LOW
  MEDIUM
  HIGH
  URGENT

  @@map("deal_priority")
}
```

#### Default Pipeline Seeder

```typescript
// packages/database/prisma/seeders/default-pipeline.ts
// Created automatically when a new Organization is setup

export const defaultPipelineStages = [
  { name: 'Qualification',  code: 'qualification',  probability: 10,  color: '#94A3B8', sortOrder: 0 },
  { name: 'Needs Analysis', code: 'needs_analysis',  probability: 25,  color: '#60A5FA', sortOrder: 1 },
  { name: 'Proposal',       code: 'proposal',        probability: 50,  color: '#A78BFA', sortOrder: 2 },
  { name: 'Negotiation',    code: 'negotiation',      probability: 75,  color: '#FBBF24', sortOrder: 3 },
  { name: 'Closed Won',     code: 'won',             probability: 100, color: '#34D399', sortOrder: 4, isClosedWon: true },
  { name: 'Closed Lost',    code: 'lost',            probability: 0,   color: '#F87171', sortOrder: 5, isClosedLost: true },
];

export async function createDefaultPipeline(prisma: PrismaClient, orgId: string) {
  return prisma.pipeline.create({
    data: {
      orgId,
      name: 'Sales Pipeline',
      isDefault: true,
      rottenDays: 30,
      stages: {
        create: defaultPipelineStages,
      },
    },
    include: { stages: true },
  });
}
```

---

### T1.4 + T2.1–T2.6: Deal Service (Stage Logic, Rotten Days, Conversion)

```typescript
// apps/api/src/modules/deal/deal.service.ts
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../core/database/prisma.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class DealService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventEmitter2,
  ) {}

  async create(orgId: string, userId: string, data: CreateDealDto) {
    const stage = await this.prisma.pipelineStage.findUnique({
      where: { id: data.stageId },
      include: { pipeline: true },
    });
    if (!stage || stage.pipeline.orgId !== orgId) throw new BadRequestException('Invalid stage');

    const weightedValue = new Decimal(data.value || 0)
      .mul(stage.probability)
      .div(100);

    const deal = await this.prisma.deal.create({
      data: {
        orgId,
        title: data.title,
        description: data.description,
        pipelineId: stage.pipeline.id,
        stageId: data.stageId,
        value: data.value || 0,
        currency: data.currency || 'INR',
        weightedValue,
        expectedCloseDate: data.expectedCloseDate ? new Date(data.expectedCloseDate) : undefined,
        contactId: data.contactId,
        companyId: data.companyId,
        ownerId: data.ownerId || userId,
        source: data.source,
        priority: data.priority || 'MEDIUM',
        customAttributes: data.customAttributes || {},
      },
      include: { stage: true, pipeline: true, contact: true, company: true, owner: true },
    });

    this.events.emit('deal.created', { deal, userId, orgId });
    return deal;
  }

  // --- Stage Transition (Kanban drag-and-drop) ---
  async moveToStage(orgId: string, dealId: string, newStageId: string, userId: string) {
    const deal = await this.prisma.deal.findFirst({
      where: { id: dealId, orgId, deletedAt: null },
      include: { stage: true },
    });
    if (!deal) throw new NotFoundException('Deal not found');

    const newStage = await this.prisma.pipelineStage.findFirst({
      where: { id: newStageId, pipelineId: deal.pipelineId },
    });
    if (!newStage) throw new BadRequestException('Stage not in same pipeline');

    const updates: any = {
      stageId: newStageId,
      lastStageId: deal.stageId,
      stageChangedAt: new Date(),
      weightedValue: new Decimal(deal.value).mul(newStage.probability).div(100),
    };

    // Handle terminal stages
    if (newStage.isClosedWon) {
      updates.status = 'WON';
      updates.closedAt = new Date();
    } else if (newStage.isClosedLost) {
      updates.status = 'LOST';
      updates.closedAt = new Date();
    } else if (deal.status !== 'OPEN') {
      // Reopen if moved back from closed stage
      updates.status = 'OPEN';
      updates.closedAt = null;
    }

    const updated = await this.prisma.deal.update({
      where: { id: dealId },
      data: updates,
      include: { stage: true, pipeline: true, contact: true },
    });

    this.events.emit('deal.stageChanged', {
      deal: updated,
      fromStage: deal.stage.name,
      toStage: newStage.name,
      userId,
      orgId,
    });

    return updated;
  }

  // --- Rotten Days (Krayin pattern) ---
  // Calculated as: daysInCurrentStage > pipeline.rottenDays
  async getRottenDeals(orgId: string, pipelineId?: string) {
    const pipelines = pipelineId
      ? [await this.prisma.pipeline.findFirst({ where: { id: pipelineId, orgId } })]
      : await this.prisma.pipeline.findMany({ where: { orgId, isActive: true } });

    const results = [];
    for (const pipeline of pipelines) {
      if (!pipeline) continue;
      const rottenDeals = await this.prisma.deal.findMany({
        where: {
          orgId,
          pipelineId: pipeline.id,
          status: 'OPEN',
          deletedAt: null,
          stageChangedAt: {
            lt: new Date(Date.now() - pipeline.rottenDays * 24 * 60 * 60 * 1000),
          },
        },
        include: { stage: true, contact: true, owner: true },
        orderBy: { stageChangedAt: 'asc' },
      });

      results.push(...rottenDeals.map((d) => ({
        ...d,
        daysInStage: Math.floor((Date.now() - d.stageChangedAt.getTime()) / (1000 * 60 * 60 * 24)),
        isRotten: true,
      })));
    }

    return results;
  }

  // --- Lead Conversion (EspoCRM pattern) ---
  async convertLeadToDeal(orgId: string, contactId: string, dealData: CreateDealDto, userId: string) {
    const contact = await this.prisma.contact.findFirst({
      where: { id: contactId, orgId, deletedAt: null },
    });
    if (!contact) throw new NotFoundException('Contact not found');

    const [deal] = await this.prisma.$transaction([
      // Create the deal linked to this contact
      this.prisma.deal.create({
        data: {
          orgId,
          title: dealData.title,
          pipelineId: dealData.pipelineId,
          stageId: dealData.stageId,
          value: dealData.value || 0,
          currency: dealData.currency || 'INR',
          contactId,
          companyId: contact.companyId,
          ownerId: dealData.ownerId || userId,
          source: contact.source,
        },
      }),
      // Upgrade contact type from LEAD to PROSPECT
      this.prisma.contact.update({
        where: { id: contactId },
        data: { contactType: 'PROSPECT' },
      }),
    ]);

    this.events.emit('lead.converted', { contactId, dealId: deal.id, userId, orgId });
    return deal;
  }

  // --- Close deal ---
  async closeDeal(orgId: string, dealId: string, outcome: 'WON' | 'LOST', userId: string, lossReason?: string) {
    const deal = await this.prisma.deal.findFirst({
      where: { id: dealId, orgId, deletedAt: null },
      include: { pipeline: { include: { stages: true } } },
    });
    if (!deal) throw new NotFoundException('Deal not found');

    const targetStage = deal.pipeline.stages.find(
      (s) => outcome === 'WON' ? s.isClosedWon : s.isClosedLost,
    );
    if (!targetStage) throw new BadRequestException(`No ${outcome.toLowerCase()} stage configured`);

    return this.moveToStage(orgId, dealId, targetStage.id, userId);
  }
}
```

---

### T3.1–T3.5: Pipeline Analytics Service

```typescript
// apps/api/src/modules/deal/services/pipeline-analytics.service.ts

@Injectable()
export class PipelineAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  // Pipeline summary: deals count + total value per stage
  async getPipelineSummary(orgId: string, pipelineId: string) {
    const stages = await this.prisma.pipelineStage.findMany({
      where: { pipelineId },
      orderBy: { sortOrder: 'asc' },
    });

    const stageStats = await this.prisma.deal.groupBy({
      by: ['stageId'],
      where: { orgId, pipelineId, status: 'OPEN', deletedAt: null },
      _count: { id: true },
      _sum: { value: true, weightedValue: true },
    });

    const statsMap = new Map(stageStats.map((s) => [s.stageId, s]));

    return stages.map((stage) => {
      const stat = statsMap.get(stage.id);
      return {
        stageId: stage.id,
        stageName: stage.name,
        stageColor: stage.color,
        probability: stage.probability,
        dealCount: stat?._count?.id || 0,
        totalValue: stat?._sum?.value || 0,
        weightedValue: stat?._sum?.weightedValue || 0,
      };
    });
  }

  // Revenue forecast: grouped by month, using expected close date
  async getRevenueForecast(orgId: string, months: number = 6) {
    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + months);

    const deals = await this.prisma.deal.findMany({
      where: {
        orgId,
        status: 'OPEN',
        deletedAt: null,
        expectedCloseDate: { gte: startDate, lte: endDate },
      },
      include: { stage: true },
    });

    // Group by month
    const forecast: Record<string, { totalValue: number; weightedValue: number; dealCount: number }> = {};
    for (const deal of deals) {
      const monthKey = deal.expectedCloseDate!.toISOString().slice(0, 7); // "2026-03"
      if (!forecast[monthKey]) forecast[monthKey] = { totalValue: 0, weightedValue: 0, dealCount: 0 };
      forecast[monthKey].totalValue += Number(deal.value);
      forecast[monthKey].weightedValue += Number(deal.weightedValue || 0);
      forecast[monthKey].dealCount++;
    }

    return Object.entries(forecast)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, data]) => ({ month, ...data }));
  }

  // Win/Loss ratio
  async getWinLossRatio(orgId: string, filters?: { ownerId?: string; pipelineId?: string; startDate?: string; endDate?: string }) {
    const where: any = { orgId, deletedAt: null, status: { in: ['WON', 'LOST'] } };
    if (filters?.ownerId) where.ownerId = filters.ownerId;
    if (filters?.pipelineId) where.pipelineId = filters.pipelineId;
    if (filters?.startDate) where.closedAt = { gte: new Date(filters.startDate) };
    if (filters?.endDate) where.closedAt = { ...where.closedAt, lte: new Date(filters.endDate) };

    const results = await this.prisma.deal.groupBy({
      by: ['status'],
      where,
      _count: { id: true },
      _sum: { value: true },
    });

    const won = results.find((r) => r.status === 'WON');
    const lost = results.find((r) => r.status === 'LOST');
    const totalClosed = (won?._count?.id || 0) + (lost?._count?.id || 0);

    return {
      won: { count: won?._count?.id || 0, totalValue: won?._sum?.value || 0 },
      lost: { count: lost?._count?.id || 0, totalValue: lost?._sum?.value || 0 },
      winRate: totalClosed > 0 ? ((won?._count?.id || 0) / totalClosed * 100).toFixed(1) : '0',
      totalClosed,
    };
  }

  // Deal velocity: average days per stage + average time to close
  async getDealVelocity(orgId: string, pipelineId: string) {
    // Avg time to close for won deals
    const wonDeals = await this.prisma.deal.findMany({
      where: { orgId, pipelineId, status: 'WON', deletedAt: null },
      select: { createdAt: true, closedAt: true },
    });

    const avgDaysToClose = wonDeals.length > 0
      ? wonDeals.reduce((sum, d) => sum + Math.floor((d.closedAt!.getTime() - d.createdAt.getTime()) / (1000 * 60 * 60 * 24)), 0) / wonDeals.length
      : 0;

    // Avg value of won deals
    const avgDealValue = await this.prisma.deal.aggregate({
      where: { orgId, pipelineId, status: 'WON', deletedAt: null },
      _avg: { value: true },
    });

    return {
      avgDaysToClose: Math.round(avgDaysToClose),
      avgDealValue: Number(avgDealValue._avg?.value || 0),
      totalWonDeals: wonDeals.length,
    };
  }

  // Stage conversion funnel: % progressing from each stage
  async getStageFunnel(orgId: string, pipelineId: string, startDate?: string, endDate?: string) {
    const where: any = { orgId, pipelineId, deletedAt: null };
    if (startDate) where.createdAt = { gte: new Date(startDate) };
    if (endDate) where.createdAt = { ...where.createdAt, lte: new Date(endDate) };

    const stages = await this.prisma.pipelineStage.findMany({
      where: { pipelineId },
      orderBy: { sortOrder: 'asc' },
    });

    // Count deals that have been in each stage (including those that passed through)
    // Uses stageId for current + activity_logs for historical stages
    const currentCounts = await this.prisma.deal.groupBy({
      by: ['stageId'],
      where,
      _count: { id: true },
    });

    const countsMap = new Map(currentCounts.map((c) => [c.stageId, c._count.id]));
    const totalDeals = await this.prisma.deal.count({ where });

    return stages
      .filter((s) => !s.isClosedWon && !s.isClosedLost)
      .map((stage) => ({
        stageName: stage.name,
        stageColor: stage.color,
        dealCount: countsMap.get(stage.id) || 0,
        percentage: totalDeals > 0 ? ((countsMap.get(stage.id) || 0) / totalDeals * 100).toFixed(1) : '0',
      }));
  }
}
```

---

### T4.1–T4.7: Kanban Board Frontend

#### Component Structure

```
apps/web/src/app/(dashboard)/deals/
├── page.tsx                        # Kanban view (default) + list view toggle
├── list/
│   └── page.tsx                    # DataTable list view
├── [id]/
│   └── page.tsx                    # Deal detail page
├── components/
│   ├── kanban/
│   │   ├── kanban-board.tsx        # Main board with DnD context
│   │   ├── kanban-column.tsx       # Stage column (droppable)
│   │   ├── kanban-card.tsx         # Deal card (draggable)
│   │   ├── kanban-filters.tsx      # Owner, value, source, rotten filter bar
│   │   └── kanban-header.tsx       # Pipeline selector + view toggle + add deal
│   ├── deal-form.tsx               # Create/edit deal drawer
│   ├── deal-detail-panel.tsx       # Slide-over panel from Kanban
│   ├── deal-products.tsx           # Products/services table within deal
│   ├── deal-timeline.tsx           # Activity log for this deal
│   ├── pipeline-settings.tsx       # Admin: manage stages
│   ├── revenue-forecast-chart.tsx  # Line chart: forecast by month
│   ├── win-loss-chart.tsx          # Pie/bar chart: win vs loss
│   └── funnel-chart.tsx            # Funnel: stage conversion rates
└── hooks/
    ├── use-deals.ts                # React Query: deals by pipeline
    ├── use-pipeline.ts             # Pipeline + stages
    ├── use-deal-move.ts            # Mutation: move deal to stage
    └── use-analytics.ts            # Pipeline analytics queries
```

#### Kanban Board Component

```tsx
// apps/web/src/app/(dashboard)/deals/components/kanban/kanban-board.tsx
'use client';

import { DndContext, DragEndEvent, DragOverlay, closestCorners } from '@dnd-kit/core';
import { useState } from 'react';
import { KanbanColumn } from './kanban-column';
import { KanbanCard } from './kanban-card';
import { usePipeline } from '../../hooks/use-pipeline';
import { useDeals } from '../../hooks/use-deals';
import { useDealMove } from '../../hooks/use-deal-move';

export function KanbanBoard({ pipelineId }: { pipelineId: string }) {
  const { data: pipeline } = usePipeline(pipelineId);
  const { data: deals } = useDeals(pipelineId);
  const moveDeal = useDealMove();
  const [activeDeal, setActiveDeal] = useState<any>(null);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const dealId = active.id as string;
    const newStageId = over.id as string;

    // Only update if stage actually changed
    const deal = deals?.find((d: any) => d.id === dealId);
    if (deal && deal.stageId !== newStageId) {
      moveDeal.mutate({ dealId, stageId: newStageId });
    }
    setActiveDeal(null);
  };

  if (!pipeline || !deals) return <KanbanSkeleton />;

  // Group deals by stage
  const dealsByStage = pipeline.stages.reduce((acc: any, stage: any) => {
    acc[stage.id] = deals.filter((d: any) => d.stageId === stage.id);
    return acc;
  }, {});

  return (
    <DndContext
      collisionDetection={closestCorners}
      onDragStart={(e) => setActiveDeal(deals.find((d: any) => d.id === e.active.id))}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 px-2" style={{ minHeight: 'calc(100vh - 180px)' }}>
        {pipeline.stages
          .sort((a: any, b: any) => a.sortOrder - b.sortOrder)
          .map((stage: any) => (
            <KanbanColumn
              key={stage.id}
              stage={stage}
              deals={dealsByStage[stage.id] || []}
              rottenDays={pipeline.rottenDays}
            />
          ))}
      </div>

      <DragOverlay>
        {activeDeal && <KanbanCard deal={activeDeal} isOverlay />}
      </DragOverlay>
    </DndContext>
  );
}
```

#### Kanban Card Design

```tsx
// apps/web/src/app/(dashboard)/deals/components/kanban/kanban-card.tsx
// Premium dark design with rotten indicator

export function KanbanCard({ deal, isOverlay, rottenDays }: Props) {
  const daysInStage = Math.floor((Date.now() - new Date(deal.stageChangedAt).getTime()) / (1000 * 60 * 60 * 24));
  const isRotten = daysInStage > rottenDays;

  return (
    <div
      className={`rounded-lg border p-3 cursor-grab active:cursor-grabbing transition-all
        ${isOverlay ? 'shadow-2xl scale-105 rotate-2' : 'hover:border-blue-500/50'}
        ${isRotten ? 'border-red-500/40' : ''}`}
      style={{
        background: 'var(--color-bg-secondary)',
        borderColor: isRotten ? 'rgba(239,68,68,0.4)' : 'var(--color-border)',
      }}
    >
      {/* Title + Value */}
      <div className="flex justify-between items-start mb-2">
        <h4 className="text-sm font-medium truncate" style={{ color: 'var(--color-text-primary)' }}>
          {deal.title}
        </h4>
        <span className="text-xs font-semibold whitespace-nowrap ml-2" style={{ color: 'var(--color-accent)' }}>
          ₹{formatCurrency(deal.value)}
        </span>
      </div>

      {/* Contact + Company */}
      {deal.contact && (
        <p className="text-xs truncate mb-2" style={{ color: 'var(--color-text-secondary)' }}>
          {deal.contact.firstName} {deal.contact.lastName}
          {deal.company && ` · ${deal.company.name}`}
        </p>
      )}

      {/* Footer: owner avatar, days, rotten badge */}
      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-1">
          <div className="w-5 h-5 rounded-full bg-blue-500/20 flex items-center justify-center">
            <span className="text-[10px] text-blue-400">{deal.owner?.name?.[0]}</span>
          </div>
          <span className="text-[11px]" style={{ color: 'var(--color-text-muted)' }}>
            {daysInStage}d
          </span>
        </div>
        {isRotten && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 font-medium">
            ⏰ Stale
          </span>
        )}
        {deal.priority === 'HIGH' && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-400">
            🔥 High
          </span>
        )}
      </div>
    </div>
  );
}
```

---

## 📦 Extraction Sources for This Sprint

| Task | Source Repo | What to Extract | License | Action |
|:--|:--|:--|:--|:--|
| Pipeline/Stage schema | Krayin CRM | `lead_pipelines`, `lead_pipeline_stages` tables | ✅ MIT | Port schema to Prisma |
| Rotten days logic | Krayin CRM | `getRottenDaysAttribute()` on Lead model | ✅ MIT | Adapt to `stageChangedAt` comparison |
| Multi-pipeline support | Krayin CRM | Pipeline CRUD + `is_default` flag | ✅ MIT | Direct pattern adoption |
| Kanban board concept | Krayin CRM | Vue.js Draggable Kanban | ✅ MIT | Rebuild with @dnd-kit (React) |
| Stage probability | EspoCRM | Opportunity entity probability + lastStage | ⚠️ AGPL | **Study pattern, rewrite** |
| Lead conversion flow | EspoCRM | `ConvertService.php` (617 lines) | ⚠️ AGPL | **Study pattern, rewrite** |
| Deal products | Krayin CRM | `lead_products` (product × quantity × price) | ✅ MIT | Port schema |
| State machine pattern | Chatwoot | Conversation status transitions | ✅ MIT | Adapt for deal status |

---

## ✅ Sprint 04 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | Pipeline with 6 default stages created on org setup | New org → pipeline with Qualification→Won/Lost stages |
| AC2 | Deal CRUD with all fields + validation | POST/GET/PATCH/DELETE `/deals` works with value, stage, contact |
| AC3 | Kanban drag-and-drop moves deal to new stage | Drag deal card between columns → stage updates, stageChangedAt refreshes |
| AC4 | Weighted value auto-calculates | Deal ₹1L in Proposal (50%) → weightedValue = ₹50K |
| AC5 | Rotten deals flagged correctly | Deal in same stage > 30 days → appears in rotten deals API |
| AC6 | Lead-to-deal conversion works | Convert contact (LEAD) → creates Deal + contact type becomes PROSPECT |
| AC7 | Won/Lost closure updates status + closedAt | Move to "Closed Won" → status=WON, closedAt set |
| AC8 | Revenue forecast returns monthly projections | GET `/analytics/forecast` → monthly breakdown with weighted values |
| AC9 | Win/loss ratio calculates correctly | 3 won + 1 lost → winRate = 75% |
| AC10 | Pipeline settings: admin can add/reorder stages | POST/PATCH stages → Kanban reflects new columns |
| AC11 | Tenant isolation: Org A deals invisible to Org B | Cross-org query returns empty |
| AC12 | Kanban loads < 2s with 100 deals | Performance test: 100 deals render within 2 seconds |

---

## 🔗 Module Structure After Sprint 04

```
apps/api/src/modules/
├── auth/          (Sprint 02)
├── organization/  (Sprint 02)
├── user/          (Sprint 02)
├── team/          (Sprint 02)
├── contact/       (Sprint 03)
├── company/       (Sprint 03)
├── tag/           (Sprint 03)
├── deal/
│   ├── deal.module.ts
│   ├── deal.controller.ts
│   ├── deal.service.ts
│   ├── pipeline.controller.ts
│   ├── pipeline.service.ts
│   ├── services/
│   │   ├── pipeline-analytics.service.ts
│   │   ├── deal-product.service.ts
│   │   └── lead-conversion.service.ts
│   ├── dto/
│   │   ├── create-deal.dto.ts
│   │   ├── update-deal.dto.ts
│   │   ├── move-deal.dto.ts
│   │   ├── create-pipeline.dto.ts
│   │   └── analytics-query.dto.ts
│   └── listeners/
│       └── deal-activity.listener.ts
├── shared/        (Sprint 01–03)
├── core/          (Sprint 01)
└── health/        (Sprint 01)
```

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~200 (schema patterns, rotten days logic) | |
| Lines Written New | ~3500 | |
| Extraction Ratio | ~6% (pipeline is mostly new build) | |
| MIT Lines | ~200 (Krayin pipeline schema + rotten days) | |
| AGPL Lines | 0 (studied EspoCRM patterns, rewritten) | |
| DB Migrations | 1 (Pipeline, PipelineStage, Deal, DealProduct, TagsOnDeals) | |
| API Endpoints | ~18 (deals: 6, pipelines: 4, stages: 3, analytics: 5) | |
| UI Pages | 4 (Kanban, deal list, deal detail, pipeline settings) | |
| Tests Written | ~18 (CRUD, Kanban, analytics, conversion, rotten days) | |

---

> **Next Sprint**: [Sprint_05_Activities_Timeline.md](Sprint_05_Activities_Timeline.md) — Activities (calls, meetings, tasks), calendar view, reminders, activity timeline on all entities
