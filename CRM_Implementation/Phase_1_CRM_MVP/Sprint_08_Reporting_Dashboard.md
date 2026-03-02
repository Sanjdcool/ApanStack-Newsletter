# Sprint 08: Reporting & Dashboard

> **Phase**: 1 — CRM MVP (FINAL SPRINT) | **Duration**: 2 weeks (Days 99–112)  
> **Goal**: CRM dashboard with KPI widgets, sales reports, activity analytics, chart visualizations, saved reports, and scheduled exports  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: Sprints 03–07 completed (contacts, deals, activities, emails, workflows operational)  
> **Key Extraction Sources**: Krayin CRM (MIT — DashboardController, Chart.js integration, 8 helper classes, DataGrid export), EspoCRM (AGPL — Report entity, grid/list reports, formula-based summaries — study only), Chatwoot (MIT — overview dashboard pattern, CSAT reports)

---

## 📋 Sprint Checklist

### Day 1–3: Dashboard Engine + KPI Widgets
- [ ] **T1.1** Create DashboardWidget model (position, size, config per user)
- [ ] **T1.2** Build Dashboard layout service (grid-based, drag-to-rearrange widgets)
- [ ] **T1.3** Widget: Total Revenue (won deals sum, period comparison with % change)
- [ ] **T1.4** Widget: Open Deals Count + Value (active pipeline value)
- [ ] **T1.5** Widget: New Contacts This Period (with period selector: today/week/month/quarter)
- [ ] **T1.6** Widget: Win Rate (won / (won + lost) × 100, trend sparkline)
- [ ] **T1.7** Widget: Average Deal Cycle (days from creation to close)
- [ ] **T1.8** Widget: Overdue Tasks Count (link to task list)
- [ ] **T1.9** Widget: Upcoming Activities (next 5 meetings/calls/tasks)
- [ ] **T1.10** Widget: Recent Activity Feed (last 10 timeline entries)

### Day 4–6: Sales Analytics Charts
- [ ] **T2.1** Chart: Revenue Over Time (line chart — monthly/quarterly, won deals)
- [ ] **T2.2** Chart: Pipeline Funnel (horizontal funnel — deal count + value per stage)
- [ ] **T2.3** Chart: Deal Source Breakdown (pie/donut — where deals come from)
- [ ] **T2.4** Chart: Deals Won vs Lost (bar chart — monthly comparison)
- [ ] **T2.5** Chart: Sales Rep Leaderboard (horizontal bars — revenue by owner)
- [ ] **T2.6** Chart: Revenue Forecast (stacked area — weighted vs committed vs closed)
- [ ] **T2.7** Chart: Activity Volume (stacked bar — calls/meetings/tasks per week)
- [ ] **T2.8** Chart: Contact Growth (area chart — new contacts over time)

### Day 7–8: Report Builder
- [ ] **T3.1** Create Report, SavedReport Prisma models
- [ ] **T3.2** Build report query engine (entity select → filters → group by → aggregations)
- [ ] **T3.3** Implement built-in report templates (Sales Summary, Pipeline Health, Activity Report, etc.)
- [ ] **T3.4** Create saved report CRUD (name, filters, columns, sort, sharing)
- [ ] **T3.5** Add report export (CSV, XLSX, PDF)
- [ ] **T3.6** Add scheduled report emails (daily/weekly/monthly digest → email)

### Day 9–11: Frontend — Dashboard + Reports Pages
- [ ] **T4.1** Create main dashboard page (responsive grid of widgets)
- [ ] **T4.2** Implement widget library panel (add/remove widgets, drag-to-rearrange)
- [ ] **T4.3** Create chart components using Recharts (responsive, themed, tooltip-rich)
- [ ] **T4.4** Create report builder page (entity → filter → columns → preview → save)
- [ ] **T4.5** Create report viewer page (data table + chart visualization toggle)
- [ ] **T4.6** Create scheduled reports settings page
- [ ] **T4.7** Add date range picker (global: today, this week, this month, this quarter, custom range)
- [ ] **T4.8** Add dashboard role-based visibility (admin sees org-wide, user sees personal)

### Day 12–14: Testing & Phase 1 Polish
- [ ] **T5.1** Write KPI widget query tests (revenue, win rate, cycle time)
- [ ] **T5.2** Write chart data aggregation tests (group by month, by stage, by owner)
- [ ] **T5.3** Write report builder query test (filter + group + aggregate → correct output)
- [ ] **T5.4** Write export test (CSV/XLSX output matches report data)
- [ ] **T5.5** Tenant isolation: reports and dashboard scoped by org
- [ ] **T5.6** Phase 1 integration smoke test (all 8 sprints working together)

---

## 🔧 Detailed Implementation Guide

### T1.1: Prisma Schema — Dashboard & Report Models

```prisma
// Add to packages/database/prisma/schema.prisma

model DashboardWidget {
  id         String @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId      String @map("org_id") @db.Uuid
  userId     String @map("user_id") @db.Uuid

  widgetType String @map("widget_type") @db.VarChar(50) // 'kpi_revenue', 'chart_funnel', 'feed_activities'
  title      String @db.VarChar(100)

  // Grid position (react-grid-layout)
  gridX      Int    @default(0) @map("grid_x")
  gridY      Int    @default(0) @map("grid_y")
  gridW      Int    @default(4) @map("grid_w")   // Width in columns (12-col grid)
  gridH      Int    @default(3) @map("grid_h")   // Height in rows

  // Widget-specific configuration
  config     Json?  @db.JsonB
  // KPI: { "metric": "total_revenue", "period": "this_month", "comparison": "last_month" }
  // Chart: { "chartType": "line", "entity": "deal", "groupBy": "month", "metric": "value" }

  isVisible  Boolean @default(true) @map("is_visible")
  sortOrder  Int    @default(0) @map("sort_order")

  createdAt  DateTime @default(now()) @map("created_at")
  updatedAt  DateTime @updatedAt @map("updated_at")

  organization Organization @relation(fields: [orgId], references: [id])
  user         User         @relation(fields: [userId], references: [id])

  @@index([orgId, userId])
  @@map("dashboard_widgets")
}

model SavedReport {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid

  name        String   @db.VarChar(100)
  description String?  @db.Text

  // Report definition
  entityType  String   @map("entity_type") @db.VarChar(50)  // 'deal', 'contact', 'activity'
  reportType  ReportType @map("report_type")                 // LIST, SUMMARY, MATRIX

  // Query config
  columns     Json     @db.JsonB    // ["title", "value", "stage.name", "owner.name", ...]
  filters     Json?    @db.JsonB    // Same ConditionGroup format as workflow conditions
  groupBy     String[] @default([]) @map("group_by")   // ["stage.name", "owner.name"]
  aggregations Json?   @db.JsonB    // [{ "field": "value", "fn": "sum" }, { "field": "id", "fn": "count" }]
  sortBy      Json?    @map("sort_by") @db.JsonB         // [{ "field": "value", "direction": "desc" }]

  // Visualization
  chartType   String?  @map("chart_type") @db.VarChar(20)  // 'bar', 'line', 'pie', 'funnel', null for table only
  chartConfig Json?    @map("chart_config") @db.JsonB

  // Sharing
  isShared    Boolean  @default(false) @map("is_shared")
  sharedWith  String[] @default([]) @map("shared_with")     // User IDs

  // Scheduled export
  schedule    Json?    @db.JsonB     // { "enabled": true, "frequency": "weekly", "day": "monday", "time": "09:00", "recipients": [...] }

  createdById String   @map("created_by_id") @db.Uuid
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  organization Organization @relation(fields: [orgId], references: [id])
  createdBy    User         @relation(fields: [createdById], references: [id])

  @@index([orgId, entityType])
  @@map("saved_reports")
}

enum ReportType {
  LIST       // Flat table of records
  SUMMARY    // Grouped with aggregations
  MATRIX     // Cross-tab (2D grouping)

  @@map("report_type")
}
```

---

### T1.2–T1.10: Dashboard Analytics Service

```typescript
// apps/api/src/modules/dashboard/dashboard-analytics.service.ts

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../core/database/prisma.service';

export interface DateRange {
  start: Date;
  end: Date;
}

export interface PeriodComparison {
  current: number;
  previous: number;
  changePercent: number;
  trend: 'up' | 'down' | 'flat';
}

@Injectable()
export class DashboardAnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  // --- KPI: Total Revenue ---
  async getTotalRevenue(orgId: string, range: DateRange, compareRange?: DateRange): Promise<PeriodComparison> {
    const current = await this.prisma.deal.aggregate({
      where: { orgId, status: 'WON', closedAt: { gte: range.start, lte: range.end }, deletedAt: null },
      _sum: { value: true },
    });

    let previous = 0;
    if (compareRange) {
      const prev = await this.prisma.deal.aggregate({
        where: { orgId, status: 'WON', closedAt: { gte: compareRange.start, lte: compareRange.end }, deletedAt: null },
        _sum: { value: true },
      });
      previous = prev._sum.value || 0;
    }

    const currentVal = current._sum.value || 0;
    return {
      current: currentVal,
      previous,
      changePercent: previous > 0 ? Math.round(((currentVal - previous) / previous) * 100) : 0,
      trend: currentVal > previous ? 'up' : currentVal < previous ? 'down' : 'flat',
    };
  }

  // --- KPI: Open Pipeline Value ---
  async getOpenPipeline(orgId: string): Promise<{ count: number; totalValue: number; weightedValue: number }> {
    const result = await this.prisma.deal.aggregate({
      where: { orgId, status: 'OPEN', deletedAt: null },
      _sum: { value: true, weightedValue: true },
      _count: true,
    });
    return {
      count: result._count || 0,
      totalValue: result._sum.value || 0,
      weightedValue: result._sum.weightedValue || 0,
    };
  }

  // --- KPI: Win Rate ---
  async getWinRate(orgId: string, range: DateRange): Promise<PeriodComparison & { won: number; lost: number }> {
    const [won, lost] = await Promise.all([
      this.prisma.deal.count({ where: { orgId, status: 'WON', closedAt: { gte: range.start, lte: range.end }, deletedAt: null } }),
      this.prisma.deal.count({ where: { orgId, status: 'LOST', closedAt: { gte: range.start, lte: range.end }, deletedAt: null } }),
    ]);
    const total = won + lost;
    const rate = total > 0 ? Math.round((won / total) * 100) : 0;

    return { current: rate, previous: 0, changePercent: 0, trend: 'flat', won, lost };
  }

  // --- KPI: Average Deal Cycle ---
  async getAverageDealCycle(orgId: string, range: DateRange): Promise<{ avgDays: number; fastest: number; slowest: number }> {
    const wonDeals = await this.prisma.deal.findMany({
      where: { orgId, status: 'WON', closedAt: { gte: range.start, lte: range.end }, deletedAt: null },
      select: { createdAt: true, closedAt: true },
    });

    if (!wonDeals.length) return { avgDays: 0, fastest: 0, slowest: 0 };

    const cycleDays = wonDeals.map((d) => {
      return Math.round((d.closedAt!.getTime() - d.createdAt.getTime()) / 86400000);
    });

    return {
      avgDays: Math.round(cycleDays.reduce((a, b) => a + b, 0) / cycleDays.length),
      fastest: Math.min(...cycleDays),
      slowest: Math.max(...cycleDays),
    };
  }

  // --- KPI: New Contacts ---
  async getNewContacts(orgId: string, range: DateRange): Promise<PeriodComparison> {
    const current = await this.prisma.contact.count({
      where: { orgId, createdAt: { gte: range.start, lte: range.end }, deletedAt: null },
    });
    return { current, previous: 0, changePercent: 0, trend: 'flat' };
  }

  // --- Chart: Revenue Over Time ---
  async getRevenueOverTime(orgId: string, range: DateRange, granularity: 'day' | 'week' | 'month' | 'quarter') {
    const truncFn = { day: 'day', week: 'week', month: 'month', quarter: 'quarter' }[granularity];

    const result: any[] = await this.prisma.$queryRaw`
      SELECT 
        date_trunc(${truncFn}, closed_at) as period,
        SUM(value) as revenue,
        COUNT(*) as deal_count
      FROM deals
      WHERE org_id = ${orgId}::uuid
        AND status = 'WON'
        AND closed_at >= ${range.start}
        AND closed_at <= ${range.end}
        AND deleted_at IS NULL
      GROUP BY date_trunc(${truncFn}, closed_at)
      ORDER BY period ASC
    `;

    return result.map((r) => ({
      period: r.period,
      revenue: Number(r.revenue),
      dealCount: Number(r.deal_count),
    }));
  }

  // --- Chart: Pipeline Funnel ---
  async getPipelineFunnel(orgId: string, pipelineId: string) {
    const stages = await this.prisma.pipelineStage.findMany({
      where: { pipelineId },
      orderBy: { sortOrder: 'asc' },
      include: {
        deals: {
          where: { orgId, status: 'OPEN', deletedAt: null },
          select: { value: true },
        },
      },
    });

    return stages.map((stage) => ({
      stageId: stage.id,
      stageName: stage.name,
      dealCount: stage.deals.length,
      totalValue: stage.deals.reduce((sum, d) => sum + (d.value || 0), 0),
      color: stage.color,
    }));
  }

  // --- Chart: Won vs Lost by Period ---
  async getWonVsLost(orgId: string, range: DateRange) {
    const result: any[] = await this.prisma.$queryRaw`
      SELECT 
        date_trunc('month', closed_at) as period,
        status,
        COUNT(*) as count,
        SUM(value) as total_value
      FROM deals
      WHERE org_id = ${orgId}::uuid
        AND status IN ('WON', 'LOST')
        AND closed_at >= ${range.start}
        AND closed_at <= ${range.end}
        AND deleted_at IS NULL
      GROUP BY date_trunc('month', closed_at), status
      ORDER BY period ASC
    `;

    // Transform to chart-ready format
    const periods = [...new Set(result.map((r) => r.period.toISOString()))];
    return periods.map((p) => ({
      period: p,
      won: Number(result.find((r) => r.period.toISOString() === p && r.status === 'WON')?.count || 0),
      lost: Number(result.find((r) => r.period.toISOString() === p && r.status === 'LOST')?.count || 0),
      wonValue: Number(result.find((r) => r.period.toISOString() === p && r.status === 'WON')?.total_value || 0),
      lostValue: Number(result.find((r) => r.period.toISOString() === p && r.status === 'LOST')?.total_value || 0),
    }));
  }

  // --- Chart: Sales Rep Leaderboard ---
  async getSalesLeaderboard(orgId: string, range: DateRange) {
    const result: any[] = await this.prisma.$queryRaw`
      SELECT 
        u.id as user_id,
        u.name as user_name,
        COUNT(d.id) as deals_won,
        COALESCE(SUM(d.value), 0) as total_revenue
      FROM deals d
      JOIN users u ON d.owner_id = u.id
      WHERE d.org_id = ${orgId}::uuid
        AND d.status = 'WON'
        AND d.closed_at >= ${range.start}
        AND d.closed_at <= ${range.end}
        AND d.deleted_at IS NULL
      GROUP BY u.id, u.name
      ORDER BY total_revenue DESC
      LIMIT 10
    `;

    return result.map((r, i) => ({
      rank: i + 1,
      userId: r.user_id,
      userName: r.user_name,
      dealsWon: Number(r.deals_won),
      totalRevenue: Number(r.total_revenue),
    }));
  }

  // --- Chart: Revenue Forecast ---
  async getRevenueForecast(orgId: string) {
    const now = new Date();
    const threeMonths = new Date(now.getTime() + 90 * 86400000);

    const result: any[] = await this.prisma.$queryRaw`
      SELECT 
        date_trunc('month', expected_close_date) as period,
        SUM(value) as total_value,
        SUM(weighted_value) as weighted_value,
        COUNT(*) as deal_count
      FROM deals
      WHERE org_id = ${orgId}::uuid
        AND status = 'OPEN'
        AND expected_close_date >= ${now}
        AND expected_close_date <= ${threeMonths}
        AND deleted_at IS NULL
      GROUP BY date_trunc('month', expected_close_date)
      ORDER BY period ASC
    `;

    // Also get already closed revenue for comparison
    const closed: any[] = await this.prisma.$queryRaw`
      SELECT 
        date_trunc('month', closed_at) as period,
        SUM(value) as closed_revenue
      FROM deals
      WHERE org_id = ${orgId}::uuid
        AND status = 'WON'
        AND closed_at >= date_trunc('month', NOW())
        AND closed_at <= ${threeMonths}
        AND deleted_at IS NULL
      GROUP BY date_trunc('month', closed_at)
      ORDER BY period ASC
    `;

    return result.map((r) => {
      const closedMatch = closed.find((c) => c.period.toISOString() === r.period.toISOString());
      return {
        period: r.period,
        pipeline: Number(r.total_value),
        weighted: Number(r.weighted_value),
        closed: Number(closedMatch?.closed_revenue || 0),
        dealCount: Number(r.deal_count),
      };
    });
  }

  // --- Chart: Activity Volume ---
  async getActivityVolume(orgId: string, range: DateRange) {
    const result: any[] = await this.prisma.$queryRaw`
      SELECT 
        date_trunc('week', created_at) as period,
        type,
        COUNT(*) as count
      FROM activities
      WHERE org_id = ${orgId}::uuid
        AND created_at >= ${range.start}
        AND created_at <= ${range.end}
        AND deleted_at IS NULL
      GROUP BY date_trunc('week', created_at), type
      ORDER BY period ASC
    `;

    const periods = [...new Set(result.map((r) => r.period.toISOString()))];
    return periods.map((p) => ({
      period: p,
      tasks: Number(result.find((r) => r.period.toISOString() === p && r.type === 'TASK')?.count || 0),
      calls: Number(result.find((r) => r.period.toISOString() === p && r.type === 'CALL')?.count || 0),
      meetings: Number(result.find((r) => r.period.toISOString() === p && r.type === 'MEETING')?.count || 0),
      emails: Number(result.find((r) => r.period.toISOString() === p && r.type === 'EMAIL')?.count || 0),
    }));
  }

  // --- Helper: Date range from period preset ---
  static getDateRange(period: string): DateRange {
    const now = new Date();
    const ranges: Record<string, () => DateRange> = {
      today: () => ({ start: startOfDay(now), end: now }),
      this_week: () => ({ start: startOfWeek(now), end: now }),
      this_month: () => ({ start: startOfMonth(now), end: now }),
      this_quarter: () => ({ start: startOfQuarter(now), end: now }),
      this_year: () => ({ start: startOfYear(now), end: now }),
      last_month: () => {
        const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return { start: lastMonth, end: new Date(now.getFullYear(), now.getMonth(), 0) };
      },
      last_quarter: () => {
        const q = Math.floor(now.getMonth() / 3);
        return { start: new Date(now.getFullYear(), (q - 1) * 3, 1), end: new Date(now.getFullYear(), q * 3, 0) };
      },
    };
    return (ranges[period] || ranges.this_month)();
  }
}

// Date helpers
function startOfDay(d: Date) { const r = new Date(d); r.setHours(0,0,0,0); return r; }
function startOfWeek(d: Date) { const r = new Date(d); r.setDate(r.getDate() - r.getDay()); r.setHours(0,0,0,0); return r; }
function startOfMonth(d: Date) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function startOfQuarter(d: Date) { const q = Math.floor(d.getMonth() / 3); return new Date(d.getFullYear(), q * 3, 1); }
function startOfYear(d: Date) { return new Date(d.getFullYear(), 0, 1); }
```

---

### T3.2: Report Query Engine

```typescript
// apps/api/src/modules/report/report-engine.service.ts

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../core/database/prisma.service';
import { ConditionEvaluator } from '../workflow/services/condition-evaluator.service';

@Injectable()
export class ReportEngineService {
  constructor(private readonly prisma: PrismaService) {}

  async executeReport(orgId: string, config: ReportConfig): Promise<ReportResult> {
    const model = this.getModel(config.entityType);
    const where = this.buildWhere(orgId, config.filters);
    const select = this.buildSelect(config.columns);
    const orderBy = this.buildOrderBy(config.sortBy);

    if (config.reportType === 'LIST') {
      return this.executeListReport(model, where, select, orderBy, config);
    } else if (config.reportType === 'SUMMARY') {
      return this.executeSummaryReport(config.entityType, orgId, config);
    }

    throw new Error(`Unsupported report type: ${config.reportType}`);
  }

  private async executeListReport(model: string, where: any, select: any, orderBy: any, config: ReportConfig) {
    const [data, total] = await Promise.all([
      (this.prisma as any)[model].findMany({
        where,
        select,
        orderBy,
        take: config.limit || 100,
        skip: config.offset || 0,
        include: this.getIncludes(config.entityType, config.columns),
      }),
      (this.prisma as any)[model].count({ where }),
    ]);

    return {
      type: 'LIST' as const,
      columns: config.columns,
      data,
      total,
      page: Math.floor((config.offset || 0) / (config.limit || 100)) + 1,
      pageSize: config.limit || 100,
    };
  }

  private async executeSummaryReport(entityType: string, orgId: string, config: ReportConfig) {
    // Use raw SQL for GROUP BY with aggregations
    const table = this.getTable(entityType);
    const groupCols = (config.groupBy || []).map((g) => this.toSnakeCase(g));
    const aggFns = (config.aggregations || []).map((a) => `${a.fn}(${this.toSnakeCase(a.field)}) as ${a.fn}_${this.toSnakeCase(a.field)}`);

    const selectCols = [...groupCols, ...aggFns].join(', ');
    const groupByClause = groupCols.length ? `GROUP BY ${groupCols.join(', ')}` : '';

    const result = await this.prisma.$queryRawUnsafe(`
      SELECT ${selectCols}
      FROM ${table}
      WHERE org_id = '${orgId}'
        AND deleted_at IS NULL
      ${groupByClause}
      ORDER BY ${groupCols[0] || '1'} ASC
      LIMIT ${config.limit || 100}
    `);

    return {
      type: 'SUMMARY' as const,
      groupBy: config.groupBy,
      aggregations: config.aggregations,
      data: result,
      total: (result as any[]).length,
    };
  }

  // --- Export ---
  async exportReport(orgId: string, config: ReportConfig, format: 'csv' | 'xlsx') {
    const result = await this.executeReport(orgId, { ...config, limit: 10000 });

    if (format === 'csv') {
      return this.toCSV(result.data as any[], config.columns);
    }
    // XLSX via exceljs
    return this.toXLSX(result.data as any[], config.columns);
  }

  private toCSV(data: any[], columns: string[]): string {
    const headers = columns.join(',');
    const rows = data.map((row) =>
      columns.map((col) => {
        const val = col.split('.').reduce((obj, key) => obj?.[key], row);
        return typeof val === 'string' && val.includes(',') ? `"${val}"` : val ?? '';
      }).join(',')
    );
    return [headers, ...rows].join('\n');
  }

  private async toXLSX(data: any[], columns: string[]): Promise<Buffer> {
    const ExcelJS = await import('exceljs');
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('Report');
    ws.addRow(columns);
    data.forEach((row) => ws.addRow(columns.map((c) => c.split('.').reduce((o, k) => o?.[k], row))));
    return Buffer.from(await wb.xlsx.writeBuffer());
  }

  // Helpers
  private buildWhere(orgId: string, filters: any): any {
    const where: any = { orgId, deletedAt: null };
    // Reuse workflow condition format if provided
    // For simple filters: { field: value }
    if (filters) Object.assign(where, filters);
    return where;
  }

  private buildSelect(columns: string[]) { return undefined; } // Use include instead
  private buildOrderBy(sortBy: any) { return sortBy || { createdAt: 'desc' }; }
  private getModel(type: string) { return { deal: 'deal', contact: 'contact', activity: 'activity', company: 'company' }[type] || 'deal'; }
  private getTable(type: string) { return { deal: 'deals', contact: 'contacts', activity: 'activities', company: 'companies' }[type] || 'deals'; }
  private toSnakeCase(s: string) { return s.replace(/[A-Z]/g, (l) => `_${l.toLowerCase()}`); }
  private getIncludes(entityType: string, columns: string[]) {
    const includes: Record<string, any> = {
      deal: { stage: true, pipeline: true, contact: true, owner: { select: { id: true, name: true } } },
      contact: { company: true, owner: { select: { id: true, name: true } } },
      activity: { owner: { select: { id: true, name: true } } },
    };
    return includes[entityType] || {};
  }
}

interface ReportConfig {
  entityType: string;
  reportType: 'LIST' | 'SUMMARY' | 'MATRIX';
  columns: string[];
  filters?: any;
  groupBy?: string[];
  aggregations?: { field: string; fn: 'sum' | 'count' | 'avg' | 'min' | 'max' }[];
  sortBy?: any;
  limit?: number;
  offset?: number;
}

interface ReportResult {
  type: string;
  data: any;
  total: number;
  columns?: string[];
}
```

---

### T3.3: Built-in Report Templates

```typescript
// apps/api/src/modules/report/report-templates.ts

export const BUILT_IN_REPORTS = [
  {
    name: 'Sales Summary',
    description: 'Revenue and deal counts grouped by month',
    entityType: 'deal',
    reportType: 'SUMMARY',
    columns: ['closedAt', 'value', 'title'],
    groupBy: ['closedAt'],
    aggregations: [
      { field: 'value', fn: 'sum' },
      { field: 'id', fn: 'count' },
      { field: 'value', fn: 'avg' },
    ],
    filters: { status: 'WON' },
    chartType: 'bar',
  },
  {
    name: 'Pipeline Health',
    description: 'Open deals by stage with total value',
    entityType: 'deal',
    reportType: 'SUMMARY',
    columns: ['stage.name', 'value', 'title'],
    groupBy: ['stage.name'],
    aggregations: [
      { field: 'value', fn: 'sum' },
      { field: 'id', fn: 'count' },
    ],
    filters: { status: 'OPEN' },
    chartType: 'funnel',
  },
  {
    name: 'Activity Report',
    description: 'Activity counts by type and owner',
    entityType: 'activity',
    reportType: 'SUMMARY',
    columns: ['type', 'owner.name', 'status'],
    groupBy: ['type', 'owner.name'],
    aggregations: [{ field: 'id', fn: 'count' }],
    chartType: 'bar',
  },
  {
    name: 'Contact Acquisition',
    description: 'New contacts by source over time',
    entityType: 'contact',
    reportType: 'SUMMARY',
    columns: ['source', 'createdAt'],
    groupBy: ['source'],
    aggregations: [{ field: 'id', fn: 'count' }],
    chartType: 'pie',
  },
  {
    name: 'Sales Rep Performance',
    description: 'Revenue and win rate per sales rep',
    entityType: 'deal',
    reportType: 'SUMMARY',
    columns: ['owner.name', 'status', 'value'],
    groupBy: ['owner.name'],
    aggregations: [
      { field: 'value', fn: 'sum' },
      { field: 'id', fn: 'count' },
    ],
    filters: { status: { in: ['WON', 'LOST'] } },
    chartType: 'bar',
  },
  {
    name: 'Email Engagement',
    description: 'Emails sent and received, open rates',
    entityType: 'email',
    reportType: 'SUMMARY',
    columns: ['direction', 'isRead'],
    groupBy: ['direction'],
    aggregations: [
      { field: 'id', fn: 'count' },
      { field: 'openCount', fn: 'sum' },
    ],
    chartType: 'bar',
  },
];
```

---

### T4.1–T4.3: Frontend — Dashboard Page

```
apps/web/src/app/(dashboard)/
├── page.tsx                             # Main dashboard (redirects to /dashboard)
├── dashboard/
│   ├── page.tsx                         # Dashboard grid
│   ├── components/
│   │   ├── dashboard-grid.tsx           # react-grid-layout with drag/resize
│   │   ├── widget-library.tsx           # Sidebar: available widgets to add
│   │   ├── date-range-picker.tsx        # Period selector: today/week/month/quarter/custom
│   │   ├── widgets/
│   │   │   ├── kpi-card.tsx             # Number + trend arrow + sparkline
│   │   │   ├── chart-widget.tsx         # Recharts wrapper (line/bar/pie/funnel)
│   │   │   ├── activity-feed.tsx        # Recent activities list
│   │   │   ├── upcoming-widget.tsx      # Next 5 activities
│   │   │   ├── leaderboard-widget.tsx   # Ranked sales reps
│   │   │   └── funnel-widget.tsx        # Pipeline funnel visualization
│   │   └── chart-components/
│   │       ├── revenue-chart.tsx
│   │       ├── funnel-chart.tsx
│   │       ├── won-lost-chart.tsx
│   │       ├── forecast-chart.tsx
│   │       ├── activity-volume-chart.tsx
│   │       └── contact-growth-chart.tsx
│   └── hooks/
│       ├── use-dashboard-widgets.ts
│       ├── use-kpi.ts
│       └── use-chart-data.ts
├── reports/
│   ├── page.tsx                         # Report list (saved + built-in)
│   ├── [id]/
│   │   └── page.tsx                     # Report viewer
│   ├── new/
│   │   └── page.tsx                     # Report builder
│   └── components/
│       ├── report-builder.tsx           # Entity → Filters → Columns → Preview
│       ├── report-viewer.tsx            # Table view + chart toggle
│       ├── filter-builder.tsx           # Reuse condition-builder from workflows
│       ├── column-selector.tsx          # Drag-to-reorder columns
│       └── export-button.tsx            # CSV/XLSX/PDF export
```

#### Dashboard Layout

```
┌───────────────────────────────────────────────────────────────────────┐
│  📊 Dashboard            [This Month ▼]  [+ Add Widget]  [⚙ Edit]  │
├───────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐    │
│  │  💰 Revenue  │ │ 📈 Open Pipe│ │ 🏆 Win Rate │ │ ⏱️ Avg Cycle│    │
│  │  ₹24.5L      │ │  ₹85L       │ │   42%       │ │  18 days    │    │
│  │  ▲ +12%      │ │  32 deals   │ │  ▲ +5%      │ │  ▼ -3 days  │    │
│  │  ▁▂▃▅▇ ████ │ │  ▁▂▄▅▃▆▇   │ │  ▃▄▅▅▆▇▇   │ │  ▇▆▅▄▃▃▂   │    │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘    │
│                                                                       │
│  ┌──────────────────────────────┐ ┌──────────────────────────────┐    │
│  │  Revenue Over Time           │ │  Pipeline Funnel              │    │
│  │                              │ │                                │    │
│  │  ₹30L ┤                  ╱   │ │  Qualification    ████████ 15│    │
│  │  ₹20L ┤        ╱╲     ╱     │ │  Proposal         ██████ 10  │    │
│  │  ₹10L ┤  ╱╲  ╱    ╲╱       │ │  Negotiation      ████ 6     │    │
│  │     0 ┤╱    ╲╱               │ │  Closed Won       ██ 3       │    │
│  │       └──────────────────    │ │                                │    │
│  │        Jan Feb Mar Apr May   │ │  Total: ₹85L pipeline value  │    │
│  └──────────────────────────────┘ └──────────────────────────────┘    │
│                                                                       │
│  ┌──────────────────────────────┐ ┌──────────────────────────────┐    │
│  │  🏅 Sales Leaderboard        │ │  📋 Upcoming Activities       │    │
│  │                              │ │                                │    │
│  │  1. Priya M     ₹8.2L  12W  │ │  🤝 Meeting: Q1 Review  10am│    │
│  │  2. Rahul K     ₹6.1L   9W  │ │  📞 Call: Amit Shah    11am  │    │
│  │  3. Sneha P     ₹5.4L   8W  │ │  ☑️ Task: Send proposal  2pm │    │
│  │  4. Vikram S    ₹4.8L   7W  │ │  📞 Call: New lead      4pm  │    │
│  └──────────────────────────────┘ └──────────────────────────────┘    │
│                                                                       │
└───────────────────────────────────────────────────────────────────────┘
```

---

## 📦 Extraction Sources for This Sprint

| Task | Source Repo | What to Extract | License | Action |
|:--|:--|:--|:--|:--|
| Dashboard controller | Krayin CRM | `DashboardController.php` + widget config | ✅ MIT | Port dashboard layout + widget concept |
| Chart.js integration | Krayin CRM | Chart setup, data formatting patterns | ✅ MIT | Replace with Recharts for React |
| Dashboard helpers | Krayin CRM | 8 helper classes (revenue, pipeline, stats) | ✅ MIT | Port query patterns to Prisma |
| DataGrid export | Krayin CRM | CSV/XLSX export methods in DataGrid | ✅ MIT | Port to report export service |
| Report entity (study) | EspoCRM | Report grid/list/matrix types, formula engine | ⚠️ AGPL | **Study: report types + architecture** |
| Dashboard pattern | Chatwoot | Overview dashboard, agent stats, CSAT | ✅ MIT | Adapt KPI card design concept |

---

## ✅ Sprint 08 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | Dashboard renders with default KPI widgets | Login → dashboard shows revenue, pipeline, win rate, cycle time |
| AC2 | KPI period comparison correct | Switch to "This Month" → revenue shows vs last month with % change |
| AC3 | Revenue chart renders with real data | Won deals exist → line chart shows monthly revenue correctly |
| AC4 | Pipeline funnel shows accurate stage counts | Open deals across stages → funnel shows correct count + value |
| AC5 | Leaderboard ranks by revenue | Multiple reps with deals → leaderboard ordered by won revenue |
| AC6 | Forecast chart shows weighted pipeline | Open deals with expected close → forecast shows weighted values |
| AC7 | Report builder produces correct results | Select entity, add filters, group by, aggregate → preview matches expected |
| AC8 | Saved report persists and re-runs | Save report → reload → same output reproduced |
| AC9 | Export generates valid CSV/XLSX | Export report → file downloads, opens correctly in Excel |
| AC10 | Dashboard widgets drag-to-rearrange | Drag widget to new position → layout persists on reload |
| AC11 | Role-based visibility | Admin sees org-wide stats, regular user sees personal metrics |
| AC12 | Tenant isolation | Org A dashboard shows only Org A data |

---

## 🔗 Module Structure After Sprint 08 (Phase 1 Complete!)

```
apps/api/src/modules/
├── auth/          (Sprint 02)
├── organization/  (Sprint 02)
├── contact/       (Sprint 03)
├── company/       (Sprint 03)
├── tag/           (Sprint 03)
├── deal/          (Sprint 04)
├── activity/      (Sprint 05)
├── email/         (Sprint 06)
├── workflow/      (Sprint 07)
├── dashboard/
│   ├── dashboard.module.ts
│   ├── dashboard.controller.ts        # Widget CRUD, layout save
│   ├── dashboard-analytics.service.ts # KPI + chart data queries
│   ├── dto/
│   │   ├── widget.dto.ts
│   │   └── analytics-query.dto.ts
│   └── defaults/
│       └── default-widgets.ts         # Seed default widget config
├── report/
│   ├── report.module.ts
│   ├── report.controller.ts           # CRUD, execute, export
│   ├── report-engine.service.ts       # Query builder engine
│   ├── report-templates.ts            # Built-in templates
│   ├── export.service.ts              # CSV/XLSX/PDF generation
│   ├── cron/
│   │   └── scheduled-report.cron.ts   # Send scheduled reports via email
│   └── dto/
│       ├── create-report.dto.ts
│       └── execute-report.dto.ts
├── shared/        (Sprint 01–03)
├── core/          (Sprint 01)
└── health/        (Sprint 01)
```

---

## 🎓 Phase 1 Completion Summary

| Sprint | Module | Status |
|:--|:--|:--|
| 01 | Project Setup + Scaffolding | ✅ |
| 02 | Auth, Multi-Tenancy, RBAC | ✅ |
| 03 | Contacts & Companies | ✅ |
| 04 | Pipeline & Deals | ✅ |
| 05 | Activities & Calendar | ✅ |
| 06 | Email Integration | ✅ |
| 07 | Workflow Automation | ✅ |
| 08 | Reporting & Dashboard | ✅ |

> **Phase 1 delivers**: A fully functional CRM MVP with contact/company management, sales pipelines, Kanban board, activities/calendar, email integration, workflow automation, and analytics dashboard.

> **Next Phase**: Phase 2 — Social Marketing (Sprint 09: WhatsApp Integration)

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~180 (Krayin dashboard helpers + export patterns) | |
| Lines Written New | ~3200 | |
| Extraction Ratio | ~5% | |
| MIT Lines | ~180 (Krayin dashboard, Chart.js, DataGrid export) | |
| AGPL Lines | 0 (EspoCRM report entity studied only) | |
| DB Migrations | 1 (DashboardWidget, SavedReport) | |
| API Endpoints | ~14 (dashboard: 6, reports: 5, export: 2, scheduled: 1) | |
| UI Pages | 4 (dashboard, report list, report builder, report viewer) | |
| Tests Written | ~12 (KPIs, charts, report engine, export, isolation) | |

---

> **Next Sprint**: [Sprint_09_WhatsApp_Integration.md](../Phase_2_Social_Marketing/Sprint_09_WhatsApp_Integration.md) — WhatsApp Business API, message templates, chatbot flows  
> **Phase 2 begins**: Social Marketing integration!
