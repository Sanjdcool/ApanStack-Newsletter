# Sprint 28 — Pipeline Builder & Dashboard

> **Phase**: 8 (AI Orchestration) | **Duration**: Days 393–406 (2 weeks)  
> **Dependencies**: Sprint 27 (Advanced Pipelines), Sprint 26 (Tracing UI)  
> **Planning Doc**: [21_AI_Orchestration_Architecture](../../Planning/21_AI_Orchestration_Architecture.md)

---

## 🎯 Sprint Goal

Build the self-serve **custom pipeline builder UI** (drag-drop), create a **pipeline template marketplace** with 5 pre-built templates, build the **orchestration analytics dashboard** with real-time monitoring, and add **PDF report generation** for pipeline performance. This sprint makes AI orchestration accessible to non-technical SMB owners.

---

## 📋 Task Breakdown

### 28.1 Custom Pipeline Builder UI `[NEW]`

- [ ] **28.1.1** Create `/settings/ai/orchestration/builder` page — visual pipeline builder
- [ ] **28.1.2** Implement canvas with drag-drop nodes:
  - **Node types** (draggable from sidebar palette):
    - 🤖 Agent Step — select agent type (Sales, Support, Data, Follow-Up, Insights, Routing)
    - 🔧 Tool Step — select tool from catalog (17 available tools)
    - 🔀 Condition Step — define rules with form builder (field, operator, value)
    - 👤 Human Approval Step — assign to role/member, set timeout
    - ⏰ Delay Step — duration picker (minutes, hours, days)
    - 🔄 Transform Step — JSONata expression editor
    - ⚡ Fan-Out Step — add parallel branches
  - **Connections** — draw edges between nodes to define flow (onSuccess, onFailure)
  - **Properties panel** — click node to configure: inputs, outputs, timeout, retry policy
- [ ] **28.1.3** Implement trigger configuration panel:
  - Event trigger: select event type from dropdown + optional condition expression
  - Schedule trigger: cron expression builder (visual UI — every X hours/days)
  - Manual trigger: button on pipeline list
- [ ] **28.1.4** Implement pipeline config panel:
  - Name, description
  - Max duration (slider: 1-30 minutes)
  - Max steps (slider: 3-20)
  - Cost budget (token limit slider)
  - Retry policy (retries, backoff type)
- [ ] **28.1.5** Implement input/output variable mapping UI:
  - Each node shows available context variables from previous steps
  - Autocomplete for `{{context.variable}}` references
  - Type validation (string, number, boolean, object)
- [ ] **28.1.6** Implement pipeline validation:
  - Check: all nodes connected (no orphan nodes)
  - Check: no circular references
  - Check: condition steps have at least one rule + default
  - Check: fan-out steps have matching join node
  - Visual error indicators (red border on invalid nodes)
- [ ] **28.1.7** Implement save & publish workflow:
  - Save as draft (definition stored but not triggered)
  - Publish (activate triggers, new events will match)
  - Version bump on edit of published pipeline
- [ ] **28.1.8** Implement pipeline JSON import/export:
  - Export pipeline definition as JSON file
  - Import JSON to create new pipeline
  - Useful for sharing pipelines between organizations

### 28.2 Pipeline Template Marketplace `[NEW]`

- [ ] **28.2.1** Create `/settings/ai/orchestration/templates` page
- [ ] **28.2.2** Design 5 pre-built pipeline templates:

  | # | Template | Steps | Use Case |
  |:--|:--|:--:|:--|
  | 1 | Lead Qualification | 7 | Auto-classify, score, qualify, assign inbound leads |
  | 2 | Support Resolution | 7 | KB lookup, draft response, auto-send or human review |
  | 3 | Campaign Optimization | 9 | Analyze performance, fan-out 3 optimizations, human approval |
  | 4 | Win-Back | 6 | Score viability, personalized win-back, follow-up sequence |
  | 5 | New Customer Onboarding | 5 | Welcome message → product tour → KB tips → check-in → feedback |

- [ ] **28.2.3** Create template card UI:
  - Template name + description
  - Step count + estimated execution time
  - "Preview" button — shows pipeline DAG diagram (read-only canvas)
  - "Use Template" button — clones to org as editable pipeline
- [ ] **28.2.4** Implement template cloning:
  - Copy template definition to org's custom pipelines
  - Allow customization before publishing
  - Track "Created from template: X" metadata
- [ ] **28.2.5** Implement New Customer Onboarding pipeline template:
  - Trigger: `contact.created` where `lifecycle_stage = "CUSTOMER"`
  - Step 1: Send welcome message via original channel (Tool: send_message)
  - Step 2: Delay 1 day → Send product tour link
  - Step 3: Delay 3 days → Send relevant KB tips based on product/plan
  - Step 4: Delay 7 days → Agent: FOLLOWUP — check-in message
  - Step 5: Delay 14 days → Tool: send_csat_survey

### 28.3 Orchestration Analytics Dashboard `[NEW]`

- [ ] **28.3.1** Create `/dashboard/ai/orchestration` page — orchestration analytics
- [ ] **28.3.2** Implement summary cards row:
  - Total Pipeline Runs (today/week/month toggle)
  - Success Rate (% with trend arrow)
  - Average Duration (seconds with trend)
  - Total Cost (₹ with budget bar)
- [ ] **28.3.3** Implement pipeline-by-pipeline breakdown table:
  - Columns: pipeline name, runs, success rate, avg duration, avg tokens, avg cost
  - Sortable by any column
  - Sparkline charts for runs-over-time trend
- [ ] **28.3.4** Implement pipeline execution timeline chart:
  - Line chart: pipeline runs per hour/day over selected date range
  - Stacked by pipeline type (Lead, Support, Campaign, Win-Back, Custom)
  - Hover tooltip with exact counts
- [ ] **28.3.5** Implement agent utilization chart:
  - Bar chart: how many times each agent was invoked across all pipelines
  - Shows: Routing Agent, Sales Agent, Support Agent, Data Agent, etc.
  - Helps identify most-used and under-used agents
- [ ] **28.3.6** Implement failure analysis section:
  - Table: failed pipeline runs grouped by failure reason
  - Categories: timeout, agent error, budget exceeded, human not responded, tool failure
  - Action button: "View Run" → opens run detail trace
- [ ] **28.3.7** Implement cost tracking widget:
  - Daily cost bar chart (last 30 days)
  - Budget usage gauge (current month vs limit)
  - Per-pipeline cost breakdown (pie chart)
  - Alert indicator when approaching 80% of budget
- [ ] **28.3.8** Implement real-time active pipelines panel:
  - Show currently running/waiting pipelines
  - Status: 🟢 Running, 🟡 Waiting Human, 🔵 Waiting Delay
  - "Cancel" button for each active pipeline
  - Auto-refresh every 5s via WebSocket

### 28.4 PDF Report Generation `[NEW]`

- [ ] **28.4.1** Implement orchestration PDF report generator:
  - Section 1: Executive Summary — total runs, success rate, cost, ROI estimate
  - Section 2: Pipeline Performance — breakdown per pipeline type
  - Section 3: Agent Utilization — which agents are most/least used
  - Section 4: Failure Analysis — top failure reasons with recommendations
  - Section 5: Cost Analysis — daily trend, per-pipeline breakdown, budget forecast
- [ ] **28.4.2** Add "Download Report" button on dashboard (PDF + CSV export)
- [ ] **28.4.3** Implement scheduled reports:
  - Weekly orchestration summary email to admin
  - Monthly AI cost report to billing admin
  - Configure via `/settings/ai/orchestration/reports`

### 28.5 Pipeline Settings & Configurations `[NEW]`

- [ ] **28.5.1** Add orchestration settings to org AI configuration page:
  - Enable/disable AI orchestration toggle
  - Monthly pipeline budget (₹ limit)
  - Default retry policy (retries, backoff)
  - Default human approval timeout
  - Notification preferences (Slack, email, in-app for pipeline events)
- [ ] **28.5.2** Implement per-pipeline toggles:
  - Each pipeline can be independently enabled/disabled
  - Schedule-based activation (e.g., only during business hours)
- [ ] **28.5.3** Add orchestration permissions to RBAC:
  - `orchestration:view` — view pipeline runs and dashboard
  - `orchestration:manage` — create/edit/delete pipelines
  - `orchestration:approve` — approve human approval steps
  - `orchestration:admin` — manage orchestration settings and budget

### 28.6 Pipeline Notifications `[NEW]`

- [ ] **28.6.1** Implement pipeline event notifications:
  - Pipeline completed successfully → in-app notification
  - Pipeline failed → in-app + optional email alert
  - Human approval needed → in-app + WebSocket push + optional Slack
  - Budget threshold reached (80%) → email to admin
  - Budget exceeded → email + in-app + pause all pipelines
- [ ] **28.6.2** Add notification preferences per pipeline (configurable in pipeline settings)
- [ ] **28.6.3** Integrate with existing NotificationService (reuse push notification infrastructure)

### 28.7 Testing

- [ ] **28.7.1** E2E test: Pipeline builder — create pipeline via drag-drop → save → publish → verify trigger works
- [ ] **28.7.2** E2E test: Template marketplace — browse templates → preview → clone → customize → publish
- [ ] **28.7.3** E2E test: Dashboard — verify all widgets render with mock data, date range filters work
- [ ] **28.7.4** Unit test: Pipeline validation — orphan nodes, circular references, missing conditions
- [ ] **28.7.5** Unit test: PDF report generation — verify sections, data accuracy, formatting
- [ ] **28.7.6** Integration test: Scheduled reports — verify email delivery with correct content
- [ ] **28.7.7** Integration test: RBAC — verify permission checks for pipeline CRUD and approval
- [ ] **28.7.8** Integration test: Budget enforcement — pipeline pauses when budget exceeded

---

## ✅ Sprint Acceptance Criteria

1. SMB owner can visually build a custom pipeline using drag-drop builder (no code required)
2. Pipeline validation catches orphan nodes, circular references, and missing configurations
3. Template marketplace shows 5 pre-built templates with preview and one-click clone
4. Orchestration dashboard shows real-time metrics: run count, success rate, duration, cost
5. Pipeline cost tracking shows daily/monthly spend with budget alerts at 80%
6. PDF report generates with executive summary, pipeline performance, and cost analysis
7. Weekly scheduled report emails are sent to admin automatically
8. RBAC correctly restricts orchestration access by permission level
9. Pipeline notifications fire correctly for completion, failure, and human approval requests

---

## 📊 Sprint Metrics

| Metric | Target |
|:--|:--:|
| New API endpoints | ~8 (reports, settings, templates, notifications) |
| New UI pages | 5 (builder, templates, dashboard, reports config, settings) |
| Pre-built templates | 5 |
| Dashboard widgets | 8 (summary cards, timeline, agent util, failures, cost, active pipelines) |
| RBAC permissions | 4 (view, manage, approve, admin) |
| Test coverage | ≥ 80% (builder + dashboard + reports) |
| Lines of code | ~3,200 |
