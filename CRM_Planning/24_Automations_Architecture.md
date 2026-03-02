# 24 — Automations Module Architecture

> **Layer**: Feature Architecture — Workflow Automations  
> **Status**: `PLANNING`  
> **Owner**: Full-Stack Engineering  
> **Sprint Coverage**: Phase 9 (Sprints 29–35)  
> **Source**: [AUTOMATIONS_IMPLEMENTATION_PLAN.md](../Frontend/docs/AUTOMATIONS_IMPLEMENTATION_PLAN.md)

---

## 1. Overview

The Automations Module transforms Sprint 07's basic workflow engine into a **Salesforce/HubSpot-class automation platform** with visual builder, templates gallery, analytics dashboard, AI-powered suggestions, and community marketplace. It is the single largest feature addition to ApnaStack, spanning **7 sprints (~25-30 days), 61 new files, and ~13,700 LOC**.

### 1.1 Business Justification

| Metric | Value |
|--------|-------|
| Automation market size | $5.2B (2024) → $12.6B (2028) |
| SMB adoption rate | 67% of SMBs plan to increase automation |
| Avg. time saved | 6 hours/week per automation user |
| Competitor gaps | No Indian CRM offers WhatsApp-native automations with AI |

### 1.2 Competitive Analysis

| Feature | Salesforce | HubSpot | ActiveCampaign | Make.com | **ApnaStack** |
|---------|-----------|---------|----------------|---------|---------------|
| Visual Builder | ✅ Complex | ✅ Good | ✅ Simple | ✅ Advanced | ✅ Balanced |
| Templates | 50+ | 30+ | 25+ | 1000+ | **15+ (v1)** |
| WhatsApp Native | ❌ | ❌ | ❌ | Via Twilio | ✅ **Native** |
| AI Suggestions | ✅ Einstein | ✅ Basic | ❌ | ❌ | ✅ **Built-in** |
| NL Builder | ❌ | ❌ | ❌ | ❌ | ✅ **Unique** |
| Indian Pricing | ❌ | ❌ | ❌ | ❌ | ✅ **₹ INR** |
| SMB Focus | ❌ Enterprise | ✅ | ✅ | ✅ | ✅ **Primary** |

**Key Differentiator**: WhatsApp-native automation + NL-to-workflow builder + India-first pricing.

---

## 2. Architecture Design

### 2.1 Module Structure

```
src/app/
├── views/automations/
│   ├── AutomationsDashboardView.tsx     # Sprint 29 — landing page
│   ├── AutomationsWorkflowsView.tsx     # Sprint 30 — workflows list
│   ├── AutomationsTemplatesView.tsx     # Sprint 31 — templates gallery
│   ├── AutomationsBuilderView.tsx       # Sprint 32 — enhanced builder
│   ├── AutomationsAnalyticsView.tsx     # Sprint 33 — performance analytics
│   ├── AutomationsSettingsView.tsx      # Sprint 34 — global settings
│   └── WorkflowMarketplace.tsx          # Sprint 35 — community marketplace
├── components/automations/
│   ├── dashboard/
│   │   ├── StatsCards.tsx               # Active/paused/failed/total counts
│   │   ├── RecentExecutions.tsx         # Last 10 runs with status
│   │   ├── QuickActions.tsx             # Create, browse templates shortcuts
│   │   └── PerformanceChart.tsx         # 7/30/90-day trend chart
│   ├── workflows/
│   │   ├── WorkflowCard.tsx             # Grid card with toggle, stats
│   │   ├── WorkflowListItem.tsx         # Row variant for list view
│   │   ├── WorkflowFilters.tsx          # Status, category, owner filters
│   │   ├── WorkflowSearch.tsx           # Debounced search (300ms)
│   │   ├── CreateWorkflowModal.tsx      # Name, description, trigger select
│   │   └── BulkActionsBar.tsx           # Multi-select actions bar
│   ├── templates/
│   │   ├── TemplateCard.tsx             # Category icon, popularity, setup time
│   │   ├── TemplatePreview.tsx          # Full preview with node diagram
│   │   ├── TemplateFilters.tsx          # Category, complexity, team size
│   │   ├── TemplateDeployWizard.tsx     # Configure + activate flow
│   │   └── TemplateCategories.tsx       # Category sidebar/tabs
│   ├── builder/
│   │   ├── nodes/                       # 8+ node types (extends Sprint 07)
│   │   │   ├── TriggerNode.tsx          # Event trigger (CRM, schedule, webhook)
│   │   │   ├── ConditionNode.tsx        # If/else branching
│   │   │   ├── ActionNode.tsx           # Email, WhatsApp, update field, etc.
│   │   │   ├── DelayNode.tsx            # Wait X min/hours/days
│   │   │   ├── SplitNode.tsx            # A/B test split
│   │   │   ├── LoopNode.tsx             # Iterate over list
│   │   │   ├── WebhookNode.tsx          # HTTP call
│   │   │   └── SubflowNode.tsx          # Call another workflow
│   │   ├── BuilderCanvas.tsx            # React Flow canvas
│   │   ├── BuilderToolbar.tsx           # Node palette, zoom, undo/redo
│   │   ├── NodeConfigPanel.tsx          # Right-side config for selected node
│   │   └── TestRunPanel.tsx             # Simulated execution with mock data
│   ├── analytics/
│   │   ├── ExecutionChart.tsx           # Runs per day/week/month
│   │   ├── SuccessRateChart.tsx         # Pass/fail trend
│   │   ├── ExecutionLogs.tsx            # Sortable, filterable log table
│   │   ├── ExportPanel.tsx             # CSV/JSON/PDF export
│   │   └── ErrorAnalysis.tsx            # Most common failure categories
│   ├── settings/
│   │   ├── GlobalSettings.tsx           # Execution hours, limits, defaults
│   │   ├── TeamPermissions.tsx          # RBAC for workflow operations
│   │   ├── NotificationPreferences.tsx  # Per-user notification config
│   │   └── AuditLogs.tsx               # Change history
│   └── ai/
│       ├── AISuggestions.tsx            # Dashboard AI recommendation cards
│       ├── SmartTemplateRecommendations.tsx  # Personalized template picks
│       ├── OptimizationSuggestions.tsx  # Performance improvement tips
│       ├── AutoFixEngine.tsx            # One-click error resolution
│       ├── NLWorkflowBuilder.tsx        # Natural language → workflow
│       ├── PredictiveAnalytics.tsx      # 30-day forecast
│       ├── WorkflowHealthScore.tsx      # 0-100 health rating
│       └── ABTestResults.tsx            # Split node analysis
├── hooks/
│   ├── useAutomationShortcuts.ts        # Keyboard shortcuts
│   └── useWorkflowExecution.ts          # Execution polling + status
└── services/
    └── automations.api.ts               # API client for all endpoints
```

### 2.2 Routing

```typescript
// New routes under /automations
const routes = [
  { path: '/automations',              component: AutomationsDashboardView },
  { path: '/automations/workflows',    component: AutomationsWorkflowsView },
  { path: '/automations/templates',    component: AutomationsTemplatesView },
  { path: '/automations/builder/:id',  component: AutomationsBuilderView },
  { path: '/automations/analytics',    component: AutomationsAnalyticsView },
  { path: '/automations/settings',     component: AutomationsSettingsView },
  { path: '/automations/marketplace',  component: WorkflowMarketplace },
];
```

### 2.3 Sidebar Integration

The Automations module introduces a new expandable sidebar section under the **Flows** parent:

```
Flows (expandable)
├── Flow Builder        → /whatsapp/chatbot
├── Global Attributes   → /whatsapp/attributes
├── Manage Catalogues   → /whatsapp/catalogues
├── Products            → /whatsapp/products
├── Connect Catalogue   → /whatsapp/connect
└── ⚡ Automations      → /automations (NEW — expandable sub-section)
    ├── Dashboard       → /automations
    ├── Workflows       → /automations/workflows
    ├── Templates       → /automations/templates
    ├── Analytics       → /automations/analytics
    └── Settings        → /automations/settings
```

---

## 3. Data Model

### 3.1 Extended Workflow Schema

Extends Sprint 07's `Workflow` and `WorkflowExecution` models:

```prisma
model Workflow {
  // --- Existing fields from Sprint 07 ---
  id              String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId           String   @map("org_id") @db.Uuid
  name            String   @db.VarChar(100)
  description     String?  @db.Text
  entityType      String   @map("entity_type") @db.VarChar(20)
  triggerEvent    String   @map("trigger_event") @db.VarChar(50)
  conditions      Json?
  actions         Json
  isActive        Boolean  @default(true) @map("is_active")
  executionCount  Int      @default(0) @map("execution_count")
  lastExecutedAt  DateTime? @map("last_executed_at")
  createdById     String   @map("created_by_id") @db.Uuid
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")

  // --- NEW fields for Phase 9 ---
  category        String?  @db.VarChar(50)       // "lead_management", "deal_pipeline", etc.
  templateId      String?  @map("template_id") @db.Uuid
  tags            String[] @default([])
  priority        String   @default("medium") @db.VarChar(10)  // low, medium, high
  healthScore     Int?     @map("health_score")  // 0-100, computed
  version         Int      @default(1)
  schedule        Json?    // Cron-like schedule: { days: [], hours: { start, end } }
  maxExecutionsPerDay Int?  @map("max_executions_per_day")
  retryConfig     Json?    // { maxRetries: 3, backoffMs: 1000 }
  notifyOnFailure Boolean  @default(true) @map("notify_on_failure")
  
  // Visual builder data (React Flow JSON)
  nodesJson       Json?    @map("nodes_json")
  edgesJson       Json?    @map("edges_json")
  viewportJson    Json?    @map("viewport_json")

  // Relations
  organization    Organization       @relation(fields: [orgId], references: [id])
  createdBy       User               @relation(fields: [createdById], references: [id])
  executions      WorkflowExecution[]
  versions        WorkflowVersion[]
  template        WorkflowTemplate?  @relation(fields: [templateId], references: [id])

  @@index([orgId, entityType, triggerEvent])
  @@index([orgId, isActive])
  @@index([orgId, category])
  @@map("workflows")
}

model WorkflowTemplate {
  id              String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  name            String   @db.VarChar(100)
  description     String   @db.Text
  category        String   @db.VarChar(50)
  icon            String   @db.VarChar(10)        // Emoji icon
  complexity      String   @db.VarChar(10)         // beginner, intermediate, advanced
  setupTimeMinutes Int     @map("setup_time_minutes")
  popularity      Int      @default(0)
  usageCount      Int      @default(0) @map("usage_count")
  
  // Template definition
  triggerConfig   Json     @map("trigger_config")
  conditionsConfig Json?   @map("conditions_config")
  actionsConfig   Json     @map("actions_config")
  nodesJson       Json     @map("nodes_json")
  edgesJson       Json     @map("edges_json")
  configurableFields Json  @map("configurable_fields")  // Fields user must fill
  
  isPublished     Boolean  @default(false) @map("is_published")
  authorId        String?  @map("author_id") @db.Uuid   // For marketplace
  
  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")

  workflows       Workflow[]

  @@index([category])
  @@index([isPublished])
  @@map("workflow_templates")
}

model WorkflowVersion {
  id            String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  workflowId    String   @map("workflow_id") @db.Uuid
  version       Int
  nodesJson     Json     @map("nodes_json")
  edgesJson     Json     @map("edges_json")
  actionsConfig Json     @map("actions_config")
  changeNote    String?  @map("change_note") @db.Text
  createdById   String   @map("created_by_id") @db.Uuid
  createdAt     DateTime @default(now()) @map("created_at")

  workflow      Workflow @relation(fields: [workflowId], references: [id])
  createdBy     User     @relation(fields: [createdById], references: [id])

  @@unique([workflowId, version])
  @@map("workflow_versions")
}
```

---

## 4. API Design

### 4.1 Workflow Endpoints (extends Sprint 07)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/automations/dashboard` | Dashboard stats + recent executions | MEMBER+ |
| `GET` | `/api/v1/automations/workflows` | List workflows (paginated, filterable) | MEMBER+ |
| `POST` | `/api/v1/automations/workflows` | Create workflow | ADMIN+ |
| `GET` | `/api/v1/automations/workflows/:id` | Get workflow detail | MEMBER+ |
| `PUT` | `/api/v1/automations/workflows/:id` | Update workflow | ADMIN+ |
| `DELETE` | `/api/v1/automations/workflows/:id` | Delete workflow | ADMIN+ |
| `PATCH` | `/api/v1/automations/workflows/:id/toggle` | Activate/deactivate | ADMIN+ |
| `POST` | `/api/v1/automations/workflows/:id/test` | Test run with mock data | ADMIN+ |
| `POST` | `/api/v1/automations/workflows/:id/duplicate` | Clone workflow | ADMIN+ |
| `POST` | `/api/v1/automations/workflows/bulk` | Bulk operations | ADMIN+ |

### 4.2 Template Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/automations/templates` | List templates (by category) | MEMBER+ |
| `GET` | `/api/v1/automations/templates/:id` | Template detail + preview | MEMBER+ |
| `POST` | `/api/v1/automations/templates/:id/deploy` | Deploy template as workflow | ADMIN+ |
| `GET` | `/api/v1/automations/templates/recommended` | AI-recommended templates | MEMBER+ |

### 4.3 Analytics Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/automations/analytics/overview` | Aggregate stats | MEMBER+ |
| `GET` | `/api/v1/automations/analytics/executions` | Execution logs (paginated) | MEMBER+ |
| `GET` | `/api/v1/automations/analytics/trends` | Time-series data | MEMBER+ |
| `GET` | `/api/v1/automations/analytics/errors` | Error breakdown | MEMBER+ |
| `POST` | `/api/v1/automations/analytics/export` | Export report (CSV/JSON) | ADMIN+ |

### 4.4 AI Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/v1/automations/ai/suggestions` | AI-powered workflow suggestions | MEMBER+ |
| `POST` | `/api/v1/automations/ai/optimize/:id` | Auto-optimize workflow | ADMIN+ |
| `POST` | `/api/v1/automations/ai/auto-fix` | Auto-fix execution errors | ADMIN+ |
| `GET` | `/api/v1/automations/ai/predictions` | Predictive analytics (30-day) | MEMBER+ |
| `GET` | `/api/v1/automations/ai/health/:id` | Workflow health score | MEMBER+ |

**Total new endpoints: ~25**

---

## 5. Template Engine

### 5.1 Built-in Templates (15+)

| Category | Templates | Complexity |
|----------|-----------|------------|
| **Lead Management** | Lead Auto-Assignment, Lead Scoring Update, Cold Lead Re-engagement | Beginner–Intermediate |
| **Deal Pipeline** | Deal Stage Notifications, Deal Rotten Alert, Won Deal Celebration | Beginner |
| **Contact Management** | Welcome Series, Birthday/Anniversary, Contact Enrichment | Beginner |
| **WhatsApp** | Welcome Message, Cart Abandonment Follow-up, Order Status Update | Beginner |
| **Task Automation** | Follow-up Task Creation, Meeting Reminder, Activity Escalation | Intermediate |
| **Advanced** | Multi-channel Nurture, Webhook Integration, Custom API Pipeline | Advanced |

### 5.2 Template Deployment Flow

```mermaid
sequenceDiagram
    User->>Gallery: Browse templates
    User->>Preview: Click "Preview"
    Preview->>User: Show node diagram + description
    User->>Wizard: Click "Use Template"
    Wizard->>User: Show configurable fields
    User->>Wizard: Fill required fields
    Wizard->>API: POST /templates/:id/deploy
    API->>DB: Create Workflow from template
    API->>User: Redirect to builder (review mode)
    User->>Builder: Review, modify if needed
    User->>Builder: Click "Activate"
    Builder->>API: PATCH toggle → active
```

---

## 6. AI Features Architecture

### 6.1 AI Suggestion Engine

Analyzes CRM data patterns to recommend automations:

- **Input signals**: Contact activity, deal pipeline metrics, manual action frequency, template usage
- **Output**: Ranked list of suggestions with impact estimate and setup time
- **Frequency**: Nightly batch + on-demand refresh

### 6.2 Health Score Algorithm

```
Health Score = (
  Success Rate Weight (20%) +
  Performance Weight (20%) +
  Maintenance Weight (20%) +
  Coverage Weight (20%) +
  Error Handling Weight (20%)
)

Where:
  Success Rate = (successful_runs / total_runs) × 20
  Performance = 20 - (avg_duration_ms / 1000) (min 0)
  Maintenance = 20 - (days_since_last_edit / 30) × 20 (min 0)
  Coverage = (runs_last_30_days / 30 > 0) ? 20 : 10
  Error Handling = has_retry_logic ? 20 : (has_error_notification ? 10 : 0)
```

### 6.3 Predictive Analytics

Uses 90-day historical data to forecast:
- Projected execution volume (next 30 days)
- Peak usage days
- Capacity warnings (approaching daily limits)
- Cost projection (WhatsApp message costs)

---

## 7. Permissions Model (RBAC)

| Permission | Viewer | Member | Admin | Owner |
|-----------|--------|--------|-------|-------|
| View workflows | ✅ | ✅ | ✅ | ✅ |
| View analytics | ✅ | ✅ | ✅ | ✅ |
| Create workflow | ❌ | ✅ | ✅ | ✅ |
| Edit workflow | ❌ | Own only | ✅ | ✅ |
| Activate/deactivate | ❌ | ❌ | ✅ | ✅ |
| Delete workflow | ❌ | ❌ | ✅ | ✅ |
| Manage settings | ❌ | ❌ | ✅ | ✅ |
| View audit logs | ❌ | ❌ | ✅ | ✅ |
| Publish to marketplace | ❌ | ❌ | ❌ | ✅ |

---

## 8. Performance Considerations

| Concern | Strategy |
|---------|----------|
| Long workflow lists (100+) | Virtual scrolling with `react-window` |
| Real-time execution status | WebSocket or polling (5s interval) |
| Large template gallery | Lazy loading with pagination |
| Builder canvas performance | React Flow viewport optimization, memoized nodes |
| Analytics data | Pre-aggregated daily rollups, cached queries |
| Search | Debounced (300ms), server-side full-text search |

---

## 9. Integration Points

| Module | Integration |
|--------|------------|
| **Sprint 07 Workflow Engine** | Reuses backend engine; Automations is the enhanced frontend |
| **Sprint 09 Unified Inbox** | WhatsApp automation actions send via Inbox's message API |
| **Sprint 09B Flow Builder** | Shared React Flow patterns (node rendering, canvas, DnD) |
| **Sprint 11 Campaigns** | Campaign triggers can invoke workflows |
| **Sprint 14 AI** | AI suggestions engine shares knowledge base context |
| **Sprint 13 Lead Scoring** | Lead score changes can trigger automations |

---

## 10. Sprint Breakdown Summary

| Sprint | Name | Key Deliverables | Files | LOC |
|--------|------|-----------------|-------|-----|
| 29 | Foundation & Navigation | Dashboard, routing, sidebar, shared components | 7 new, 2 modified | ~1,200 |
| 30 | Workflows Management | CRUD, search/filter, bulk actions, create modal | 6 new, 1 modified | ~1,500 |
| 31 | Templates Gallery | 15+ templates, preview, deploy wizard, categories | 7 new | ~2,000 |
| 32 | Enhanced Builder | 8+ node types, config panels, test run, canvas | 12 new, 2 modified | ~3,500 |
| 33 | Analytics & Monitoring | Dashboard, execution logs, charts, error analysis | 8 new | ~1,800 |
| 34 | Settings & Polish | Global config, RBAC, audit logs, onboarding, polish | 9 new, all modified | ~1,200 |
| 35 | AI & Advanced | AI suggestions, NL builder, marketplace, versioning | 12 new | ~2,500 |
| **Total** | | | **61 new, ~20 modified** | **~13,700** |

---

## 11. Cross-References

| Document | Relevance |
|----------|-----------|
| [03_System_Architecture.md](./03_System_Architecture.md) | Event-driven architecture for workflow triggers |
| [04_Database_Design.md](./04_Database_Design.md) | Extended schema for templates + versions |
| [05_API_Design.md](./05_API_Design.md) | ~25 new Automations API endpoints |
| [06_Frontend_Architecture.md](./06_Frontend_Architecture.md) | New module in component tree |
| [07_Workflow_Automation.md](../../Implementation/Phase_1_CRM_MVP/Sprint_07_Workflow_Automation.md) | Backend engine this module extends |
| [13_Technical_Flow_Diagrams.md](./13_Technical_Flow_Diagrams.md) | Workflow execution flow |
| [23_UI_UX_Figma_Prompts.md](./23_UI_UX_Figma_Prompts.md) | ~12 new Automations screens |
| [25_NL_Flow_Builder_Architecture.md](./25_NL_Flow_Builder_Architecture.md) | NL builder used in Sprint 35 |

---

**Document Version**: 1.0  
**Created**: February 16, 2026  
**Status**: Planning Complete — Ready for Implementation 🚀
