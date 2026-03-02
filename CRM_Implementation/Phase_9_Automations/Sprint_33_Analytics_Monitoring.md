# Sprint 33: Analytics & Monitoring

> **Phase**: 9 — Automations | **Duration**: 3–4 days  
> **Goal**: Performance analytics dashboard, execution logs, charts, error analysis, and export  
> **Status**: `NOT_STARTED`  
> **Depends On**: Sprint 32 (Enhanced Builder)  
> **Source**: [AUTOMATIONS_IMPLEMENTATION_PLAN.md](../../Frontend/docs/AUTOMATIONS_IMPLEMENTATION_PLAN.md) — Sprint 5

---

## Sprint Checklist

### Day 1–2: Analytics Dashboard

- [ ] **T1.1** Create `AutomationsAnalyticsView.tsx`
  - Page title: "Automation Analytics"
  - Date range picker (top-right): Last 7 Days | Last 30 Days | Last 90 Days | Custom
  - Workflow filter: "All Workflows" dropdown or specific workflow
- [ ] **T1.2** Create `AnalyticsOverviewCards.tsx` — 6 stat cards (2 rows of 3)
  - Total Executions | Successful | Failed | Success Rate | Avg Duration | Actions Performed
  - Each card: large number, trend indicator (↑/↓ vs previous period), sparkline mini-chart
- [ ] **T1.3** Create `ExecutionChart.tsx` — main trend chart
  - Stacked area/bar chart: Successful (green) | Failed (red) per day
  - Hover tooltip: date + count + rate
  - Recharts or Chart.js, responsive
- [ ] **T1.4** Create `SuccessRateChart.tsx` — line chart
  - Shows success rate % over time
  - Target line at 95% (dashed, gray)
  - Alert indicators when below threshold
- [ ] **T1.5** Create `TopWorkflowsTable.tsx` — leaderboard
  - Columns: Rank | Workflow Name | Runs | Success % | Avg Duration | Actions/Run
  - Top 10, sorted by run count
  - Click row → navigate to workflow detail

### Day 2–3: Execution Logs

- [ ] **T2.1** Create `ExecutionLogs.tsx` — full-page log viewer
  - Sortable, filterable table
  - Columns: Workflow | Trigger | Status (badge) | Duration | Actions Run | Timestamp (relative)
  - Expandable row detail: entity context, condition results, action outputs, errors
- [ ] **T2.2** Create `LogFilters.tsx`
  - Filters: Status (All | Success | Failed | Running | Skipped), Workflow, Date Range, Duration Range
  - Quick filters: "Only Failures", "Slow Runs (>5s)"
- [ ] **T2.3** Create `LogDetailDrawer.tsx` — execution drill-down
  - Opens on row click
  - Timeline view showing each step: Trigger → Condition → Action 1 → Action 2 → Done
  - Each step: status icon, input/output data (collapsible JSON), duration
  - Error details: stack trace, retry count, failure reason

### Day 3–4: Error Analysis & Export

- [ ] **T3.1** Create `ErrorAnalysis.tsx` — error breakdown
  - Pie/donut chart: error categories (API timeout, invalid data, template error, permission denied)
  - Table: Error Type | Count | % | Most Affected Workflow | Last Occurrence
  - Click error type → filtered log view
- [ ] **T3.2** Create `ExportPanel.tsx` — data export
  - Export formats: CSV, JSON, PDF (summary report)
  - Options: Date range, specific workflows, include/exclude fields
  - "Generate Report" button → download or email
- [ ] **T3.3** Create `TimeDistributionChart.tsx` — execution timing
  - Heatmap or bar chart: executions by hour of day / day of week
  - Identify peak times and quiet periods
- [ ] **T3.4** Implement real-time refresh (30s polling or WebSocket)
  - "Auto-refresh" toggle in header
  - Last updated timestamp
  - New executions appear with highlight animation

---

## New Files (8)

| File | Purpose |
|------|---------|
| `src/app/views/automations/AutomationsAnalyticsView.tsx` | Analytics page |
| `src/app/components/automations/analytics/AnalyticsOverviewCards.tsx` | 6 stat cards |
| `src/app/components/automations/analytics/ExecutionChart.tsx` | Trend chart |
| `src/app/components/automations/analytics/SuccessRateChart.tsx` | Rate trend |
| `src/app/components/automations/analytics/ExecutionLogs.tsx` | Log table |
| `src/app/components/automations/analytics/ErrorAnalysis.tsx` | Error breakdown |
| `src/app/components/automations/analytics/ExportPanel.tsx` | Export options |
| `src/app/components/automations/analytics/LogDetailDrawer.tsx` | Execution drill-down |

---

## ✅ Sprint 33 Deliverables

1. ✅ Analytics dashboard with 6 stat cards and trend charts
2. ✅ Execution logs with filtering and sorting
3. ✅ Execution drill-down with step-by-step timeline
4. ✅ Error analysis with category breakdown
5. ✅ Export reports (CSV, JSON, PDF)
6. ✅ Time distribution heatmap
7. ✅ Real-time refresh for live monitoring
8. ✅ Top workflows leaderboard

---

**Estimated LOC**: ~1,800  
**Risk**: Medium — charting library integration, data aggregation
