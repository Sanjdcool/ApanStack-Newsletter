# Sprint 29: Automations Foundation & Navigation

> **Phase**: 9 — Automations | **Duration**: 2–3 days  
> **Goal**: Establish Automations module foundation — sidebar restructure, dashboard view, routing, shared components  
> **Status**: `NOT_STARTED`  
> **Depends On**: Sprint 07 (Workflow Engine backend)  
> **Source**: [AUTOMATIONS_IMPLEMENTATION_PLAN.md](../../Frontend/docs/AUTOMATIONS_IMPLEMENTATION_PLAN.md) — Sprint 1

---

## Sprint Checklist

### Day 1: Sidebar & Routing Setup

- [ ] **T1.1** Add "⚡ Automations" as sub-item under Flows section in sidebar
  - Position: last item in Flows expandable section
  - Icon: lightning bolt (⚡) or automation gear
  - Active state: teal highlight, white text
  - Expandable sub-items: Dashboard, Workflows, Templates, Analytics, Settings
- [ ] **T1.2** Create route configuration for all Automations views
  ```typescript
  /automations              → AutomationsDashboardView
  /automations/workflows    → AutomationsWorkflowsView
  /automations/templates    → AutomationsTemplatesView
  /automations/builder/:id  → AutomationsBuilderView
  /automations/analytics    → AutomationsAnalyticsView
  /automations/settings     → AutomationsSettingsView
  ```
- [ ] **T1.3** Create shared layout wrapper `AutomationsLayout.tsx`
  - Breadcrumb: "Flows > Automations > [Current Page]"
  - Tab navigation: Dashboard | Workflows | Templates | Analytics | Settings
  - Consistent padding, max-width, responsive breakpoints
- [ ] **T1.4** Set up API service file `automations.api.ts`
  - Axios/fetch wrapper for all Automations endpoints
  - Error handling, loading states, response types

### Day 2: Dashboard View

- [ ] **T2.1** Create `AutomationsDashboardView.tsx`
  - Page title: "Automations Dashboard"
  - Top-right: "+ Create Workflow" button (blue, filled)
- [ ] **T2.2** Create `StatsCards.tsx` — 4 stat cards in a row
  - Card 1: "Active Workflows" — count + green badge + ↑12% trend
  - Card 2: "Total Executions (30d)" — count + blue badge
  - Card 3: "Success Rate" — percentage + green/red trend indicator
  - Card 4: "Time Saved" — hours estimate + purple badge
  - Each card: white bg, subtle border, 8px radius, icon left, value right
- [ ] **T2.3** Create `RecentExecutions.tsx` — table of last 10 runs
  - Columns: Workflow Name, Trigger, Status (badge), Duration, Time
  - Status badges: ✅ Success (green), ❌ Failed (red), ⏳ Running (amber)
  - "View All" link → navigates to Analytics tab
- [ ] **T2.4** Create `QuickActions.tsx` — shortcut cards
  - "Create from Scratch" → /automations/builder/new
  - "Browse Templates" → /automations/templates
  - "View Analytics" → /automations/analytics
  - Card style: outlined, icon + title + description, hover shadow

### Day 3: Shared Components & Mock Data

- [ ] **T3.1** Create `PerformanceChart.tsx` — executions trend chart
  - Line/area chart showing daily execution counts
  - Toggle: 7 days | 30 days | 90 days
  - Uses Recharts or Chart.js
  - Two series: Total Executions (blue) + Failed (red)
- [ ] **T3.2** Set up mock data for all dashboard widgets
  - Mock workflows (5-10 with varied statuses)
  - Mock execution history (30 days)
  - Mock stats (matching dashboard cards)
- [ ] **T3.3** Create shared types in `automations.types.ts`
  ```typescript
  interface Workflow { id, name, description, category, isActive, ... }
  interface WorkflowExecution { id, workflowId, status, duration, ... }
  interface DashboardStats { active, total, successRate, timeSaved }
  ```
- [ ] **T3.4** Create loading skeletons for StatsCards, RecentExecutions, PerformanceChart
- [ ] **T3.5** Create empty states for each dashboard section (no workflows yet)

---

## New Files (7)

| File | Purpose |
|------|---------|
| `src/app/views/automations/AutomationsDashboardView.tsx` | Dashboard page |
| `src/app/components/automations/dashboard/StatsCards.tsx` | 4 metric cards |
| `src/app/components/automations/dashboard/RecentExecutions.tsx` | Last 10 runs table |
| `src/app/components/automations/dashboard/QuickActions.tsx` | Shortcut cards |
| `src/app/components/automations/dashboard/PerformanceChart.tsx` | Trend chart |
| `src/app/services/automations.api.ts` | API client |
| `src/app/types/automations.types.ts` | TypeScript interfaces |

## Modified Files (2)

| File | Changes |
|------|---------|
| `src/app/components/layout/Sidebar.tsx` | Add Automations sub-section |
| `src/app/routes/index.tsx` | Add /automations/* routes |

---

## ✅ Sprint 29 Deliverables

1. ✅ "Automations" appears in sidebar under Flows section
2. ✅ Clicking navigates to Automations Dashboard
3. ✅ Dashboard shows 4 stat cards with metrics
4. ✅ Recent executions table with status badges
5. ✅ Performance chart with 7/30/90-day toggle
6. ✅ Quick action shortcuts to create/browse/analyze
7. ✅ All routes registered and navigable
8. ✅ Loading skeletons and empty states

---

**Estimated LOC**: ~1,200  
**Risk**: Low — foundational UI work, no backend changes needed
