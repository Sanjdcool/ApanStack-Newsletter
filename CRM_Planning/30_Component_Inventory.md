# 30 — Frontend Component Inventory

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-16 | **Author**: Engineering  
> **Purpose**: Comprehensive catalog of all 194 frontend components with props, interfaces, and feature mapping  
> **Source**: `Frontend/src/app/components/` (31 root files + 24 subdirectories)  
> **Cross-References**: [06_Frontend_Architecture.md](./06_Frontend_Architecture.md), [29_API_Contract_Mapping.md](./29_API_Contract_Mapping.md)

---

## 1. Executive Summary

| Metric | Value |
|:--|:--:|
| Total `.tsx` files | **174** |
| Root-level view components | **31** |
| Sub-component directories | **24** |
| Total lines of code | **~24,500** |
| Total size | **~760 KB** |
| Unique exported components | **~165** |
| TypeScript interfaces/types | **~115** |
| Largest component | `DealsKanbanView.tsx` (1,135 lines) |
| Smallest component | `aspect-ratio.tsx` (8 lines) |

---

## 2. Component Catalog by Feature Module

### 2.1 Core CRM Views

| File | Lines | Size | Exports | Key Interfaces | API Mapped |
|:--|:--:|:--:|:--|:--|:--:|
| `ContactsView.tsx` | 452 | 19.3 KB | `ContactsView` | `Contact { id, name, initials, avatarColor, company, email, phone, tags[], owner, lastActivity, status, location, activities[] }` | ✅ |
| `ContactDetailView.tsx` | 383 | 21.5 KB | `ContactDetailView` | Same `Contact` (expanded) + `Deal`, `Activity` | ✅ |
| `DealsKanbanView.tsx` | 1,135 | 57.8 KB | `DealsKanbanView` | `Deal { id, company, value, owner, ownerAvatar, probability, daysInStage, stage }`, `Stage { id, name, color, count, value }` | ✅ |
| `DashboardView.tsx` | 214 | 10.9 KB | `DashboardView` | `PipelineData`, `RecentActivity`, `HotLead` (inline) | ✅ |

---

### 2.2 Communication & Inbox

| File | Lines | Size | Exports | Key Interfaces | API Mapped |
|:--|:--:|:--:|:--|:--|:--:|
| `UnifiedInboxView.tsx` | 337 | 17.7 KB | `UnifiedInboxView` | `Conversation { id, channel, contactName, company, username, preview, timestamp, unreadCount, avatar, lastActive, leadNumber, phone, tags[], leadScore, activities[], messages[] }`, `Message { id, type, content, timestamp, sender, status, subject, to, from }` | ✅ |
| `InboxView.tsx` | 35 | 1.3 KB | `InboxView` | — (router component) | ✅ |
| `EmailView.tsx` | 65 | 2.0 KB | `EmailView` | — (router) | ✅ |

#### `inbox/` Sub-components (9 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `ChatPanel.tsx` | 219 | `ChatPanel` | `Message` |
| `ContactDetails.tsx` | 269 | `ContactDetails` | `ContactDetailsProps`, `Activity` |
| `ConversationList.tsx` | 145 | `ConversationList` | `Conversation`, `ConversationListProps` |
| `ConversationHeaderMenu.tsx` | 291 | `ConversationHeaderMenu` | `ConversationHeaderMenuProps`, `Agent` |
| `CreateDealModal.tsx` | 362 | `CreateDealModal` | `CreateDealModalProps` |
| `ScheduleActivityModal.tsx` | 305 | `ScheduleActivityModal` | `ScheduleActivityModalProps`, `ActivityOption` |
| `AddNoteDrawer.tsx` | 291 | `AddNoteDrawer` | `AddNoteDrawerProps` |
| `AddNoteInline.tsx` | 101 | `AddNoteInline` | `AddNoteInlineProps` |
| `NotesList.tsx` | 75 | `NotesList` | `Note`, `NotesListProps` |

#### `unified-inbox/` Sub-components (2 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `UnifiedChatPanel.tsx` | 282 | `UnifiedChatPanel` | `Message`, `UnifiedChatPanelProps` |
| `UnifiedContactDetails.tsx` | 262 | `UnifiedContactDetails` | `UnifiedContactDetailsProps`, `Note` |

#### `email/` Sub-components (3 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `EmailComposeView.tsx` | 357 | `EmailComposeView` | `EmailComposeViewProps` |
| `EmailInboxView.tsx` | 376 | `EmailInboxView` | `EmailInboxViewProps` |
| `EmailThreadView.tsx` | 350 | `EmailThreadView` | `EmailThreadViewProps` |

---

### 2.3 Campaigns & Marketing

| File | Lines | Size | Exports | Key Interfaces | API Mapped |
|:--|:--:|:--:|:--|:--|:--:|
| `CampaignsView.tsx` | 76 | 3.1 KB | `CampaignsView` | — (router) | ✅ |

#### `campaigns/` Sub-components (5 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `CampaignListView.tsx` | 259 | `CampaignListView` | `CampaignListViewProps` |
| `CampaignBuilderView.tsx` | 234 | `CampaignBuilderView` | `CampaignBuilderViewProps` |
| `AudienceBuilderView.tsx` | 342 | `AudienceBuilderView` | `Rule`, `RuleGroup`, `AudienceBuilderViewProps` |
| `ActivitiesView.tsx` | 180 | `ActivitiesView` | — |
| `CalendarView.tsx` | 259 | `CalendarView` | — |

---

### 2.4 Products & Catalogues (WhatsApp Commerce)

| File | Lines | Size | Exports | Key Interfaces | API Mapped |
|:--|:--:|:--:|:--|:--|:--:|
| `ProductsView.tsx` | 364 | 15.7 KB | `ProductsView` | `Product { id, name, image, status, price, createdAt, description, retailerId, category, link }` | 🔴 Gap |
| `ManageCataloguesView.tsx` | 200 | 7.5 KB | `ManageCataloguesView` | — (inline) | 🔴 Gap |
| `ConnectCatalogueView.tsx` | 267 | 13.4 KB | `ConnectCatalogueView` | — (inline) | 🔴 Gap |
| `CatalogMessageComposer.tsx` | 480 | 22.6 KB | `CatalogMessageComposer` | — (inline) | 🔴 Gap |

---

### 2.5 WA Pay (Payments & Orders)

| File | Lines | Size | Exports | Key Interfaces | API Mapped |
|:--|:--:|:--:|:--|:--|:--:|
| `WAPayView.tsx` | 120 | 5.1 KB | `WAPayView` | — (router) | 🔴 Gap |

#### `wa-pay/` Sub-components (7 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `PaymentTable.tsx` | 245 | `PaymentTable` | `PaymentOrder { id, name, amount, phone, date, status, orderId, paymentMode }`, `PaymentTableProps` |
| `PaymentActivitiesTab.tsx` | 200 | `PaymentActivitiesTab` | — |
| `OrderPreview.tsx` | 148 | `OrderPreview` | `OrderPreviewProps` |
| `OrderMessagesTab.tsx` | 153 | `OrderMessagesTab` | `OrderTemplate`, `OrderMessagesTabProps` |
| `OrderMessageForm.tsx` | 277 | `OrderMessageForm` | `OrderMessageFormProps` |
| `PaymentStats.tsx` | 80 | `PaymentStats` | `StatCard` |
| `SetupMessagesView.tsx` | 68 | `SetupMessagesView` | — |

---

### 2.6 Chatbot & Flow Builder

| File | Lines | Size | Exports | Key Interfaces | API Mapped |
|:--|:--:|:--:|:--|:--|:--:|
| `ChatbotFlowBuilderView.tsx` | 551 | 20.0 KB | `ChatbotFlowBuilderView` | — (complex inline) | ✅ |
| `FlowBuilderView.tsx` | 31 | 1.0 KB | `FlowBuilderView` | — (router) | ✅ |
| `FlowBuilderLandingView.tsx` | 315 | 13.2 KB | `FlowBuilderLandingView` | — | ✅ |

#### `chatbot/` Sub-components (8 files, excl. `nodes/`)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `AIFlowGenerationBar.tsx` | 365 | `AIFlowGenerationBar` | `PreviousPrompt`, `AIFlowGenerationBarProps` |
| `FallbackIntentsModal.tsx` | 236 | `FallbackIntentsModal` | `FallbackIntentsModalProps` |
| `FlowNodeCard.tsx` | 16 | `FlowNodeCard` | `FlowNodeCardProps` |
| `FlowPreviewOverlay.tsx` | — | `FlowPreviewOverlay` | `Template`, `FlowPreviewOverlayProps` |
| `MessageTypesSidebar.tsx` | — | `MessageTypesSidebar` | `NodeCard` |
| `NLFlowBuilder.tsx` | — | `NLFlowBuilder` | `ParsedFlow`, `FlowNode` |
| `NodeTooltip.tsx` | — | `NodeTooltip` | `NodeTooltipProps` |
| `SuccessToast.tsx` | 57 | `SuccessToast` | `SuccessToastProps` |

#### `chatbot/nodes/` (6 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `FlowStartNode.tsx` | 141 | `FlowStartNode` | — |
| `MessageNode.tsx` | 190 | `MessageNode` | `Button` |
| `AskQuestionNode.tsx` | 39 | `AskQuestionNode` | `AskQuestionNodeProps` |
| `HumanHandoffNode.tsx` | 44 | `HumanHandoffNode` | `HumanHandoffNodeProps` |
| `ProductCatalogNode.tsx` | 42 | `ProductCatalogNode` | `ProductCatalogNodeProps` |
| `WelcomeMessageNode.tsx` | 51 | `WelcomeMessageNode` | `WelcomeMessageNodeProps` |

#### `flow/` Sub-components (2 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `FlowPreviewModal.tsx` | 140 | `FlowPreviewModal` | `Template`, `FlowPreviewModalProps` |
| `FlowTemplateGallery.tsx` | 584 | `FlowTemplateGallery` | `Template` |

#### `flow-builder/` Sub-components (3 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `FlowCanvas.tsx` | 256 | `FlowCanvas` | `FlowNode` |
| `FlowToolbar.tsx` | 75 | `FlowToolbar` | `FlowToolbarProps` |
| `NodePalette.tsx` | 80 | `NodePalette` | `NodeType` |

---

### 2.7 Automations & Workflows

| File | Lines | Size | Exports | Key Interfaces | API Mapped |
|:--|:--:|:--:|:--|:--|:--:|
| `WorkflowBuilderView.tsx` | 234 | 8.2 KB | `WorkflowBuilderView` | — | ✅ |

#### `automations/` Sub-components (21 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `AutomationLandingView.tsx` | 290 | `AutomationLandingView` | — |
| `AutomationTemplateGallery.tsx` | 430 | `AutomationTemplateGallery` | `Template` |
| `AuditLogPanel.tsx` | 350 | `AuditLogPanel` | `AuditLogEntry`, `AuditLogPanelProps` |
| `CollaborationPanel.tsx` | 310 | `CollaborationPanel` | `Collaborator`, `Comment`, `CollaborationPanelProps` |
| `ErrorRecoveryModal.tsx` | 250 | `ErrorRecoveryModal` | `ErrorRecoveryModalProps` |
| `FilterPanel.tsx` | 140 | `FilterPanel` | `WorkflowFilters`, `FilterPanelProps` |
| `HelpPanel.tsx` | — | `HelpPanel` | `HelpPanelProps` |
| `NLWorkflowBuilder.tsx` | 270 | `NLWorkflowBuilder` | `ParsedWorkflow` |
| `PredictiveAnalytics.tsx` | 263 | `PredictiveAnalytics`, `PredictiveAnalyticsCard` | `PredictiveData` |
| `QuickActionCard.tsx` | 26 | `QuickActionCard` | `QuickActionCardProps` |
| `StatsCard.tsx` | 42 | `StatsCard` | `StatsCardProps` |
| `TemplateCard.tsx` | 119 | `TemplateCard` | `TemplateCardProps` |
| `TemplatePreviewModal.tsx` | 173 | `TemplatePreviewModal` | `TemplatePreviewModalProps` |
| `WorkflowAnalyticsModal.tsx` | 211 | `WorkflowAnalyticsModal` | `WorkflowAnalyticsModalProps` |
| `WorkflowCard.tsx` | 187 | `WorkflowCard` | `WorkflowCardProps` |
| `WorkflowHealthScore.tsx` | 191 | `WorkflowHealthScore`, `HealthScoreBadge` | `HealthMetric`, `HealthScoreProps` |
| `WorkflowVersioning.tsx` | 290 | `WorkflowVersioning`, `VersionBadge`, `VersionComparison` | `WorkflowVersion`, `WorkflowVersioningProps` |

#### `analytics/` (Automation Analytics — 7 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `AIAgentAnalyticsView.tsx` | — | `AIAgentAnalyticsView` | — |
| `AICostView.tsx` | — | `AICostView` | — |
| `CSATAnalytics.tsx` | — | `CSATAnalytics` | — |
| `CampaignAnalytics.tsx` | — | `CampaignAnalytics` | — |
| `ConversationAnalytics.tsx` | — | `ConversationAnalytics` | — |
| `ExecutiveSummary.tsx` | — | `ExecutiveSummary` | — |
| `SocialAnalytics.tsx` | — | `SocialAnalytics` | — |
| `ErrorAnalysis.tsx` | — | `ErrorAnalysis` | — |
| `PerformanceCharts.tsx` | — | Multiple chart exports | `PerformanceChartsProps`, `NodePerformanceData`, `ExecutionTimeData`, `HeatmapData` |

#### `workflow/` and `workflow-builder/` (7 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `workflow/NodeConfigPanel.tsx` | 213 | `NodeConfigPanel` | `NodeConfigPanelProps` |
| `workflow/WorkflowNodes.tsx` | 173 | `TriggerNode`, `ActionNode`, `ConditionNode`, `DelayNode` | `TriggerNodeProps`, `ActionNodeProps`, `ConditionNodeProps`, `DelayNodeProps` |
| `workflow-builder/ActionNode.tsx` | 86 | `ActionNode` | `ActionNodeProps` |
| `workflow-builder/ActionsPalette.tsx` | 103 | `ActionsPalette` | `ActionsPaletteProps` |
| `workflow-builder/DecisionNode.tsx` | 100 | `DecisionNode` | `DecisionNodeProps` |
| `workflow-builder/NodeConfigPanel.tsx` | 171 | `NodeConfigPanel` | `NodeConfigPanelProps` |
| `workflow-builder/TriggerNode.tsx` | 61 | `TriggerNode` | `TriggerNodeProps` |

---

### 2.8 AI Features

| File | Lines | Size | Exports | Key Interfaces | API Mapped |
|:--|:--:|:--:|:--|:--|:--:|
| `AIView.tsx` | 66 | 2.8 KB | `AIView` | — (router) | 🔴 Gap |
| `AIAnalyticsView.tsx` | 42 | 1.7 KB | `AIAnalyticsView` | — (router) | 🔴 Gap |

#### `ai/` Sub-components (4 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `AIReviewQueueView.tsx` | — | `AIReviewQueueView` | — |
| `AISettingsView.tsx` | — | `AISettingsView` | — |
| `ApprovalQueueView.tsx` | — | `ApprovalQueueView` | — |
| `FollowUpDashboardView.tsx` | — | `FollowUpDashboardView` | — |

#### `widgets/` (2 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `AIInsightsWidget.tsx` | 95 | `AIInsightsWidget` | — |
| `AskAIChatPanel.tsx` | 201 | `AskAIChatPanel` | `Message`, `AskAIChatPanelProps` |

---

### 2.9 Reports

| File | Lines | Size | Exports | Key Interfaces | API Mapped |
|:--|:--:|:--:|:--|:--|:--:|
| `ReportsView.tsx` | 39 | 1.2 KB | `ReportsView` | — (router) | ✅ |

#### `reports/` Sub-components (3 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `ReportBuilderView.tsx` | 337 | `ReportBuilderView` | `MetricItemProps`, `ReportBuilderViewProps` |
| `ReportListView.tsx` | 228 | `ReportListView` | `ReportListViewProps` |
| `ReportViewerView.tsx` | 244 | `ReportViewerView` | `ReportViewerViewProps` |

---

### 2.10 SEO / AEO / GEO

| File | Lines | Size | Exports | Key Interfaces | API Mapped |
|:--|:--:|:--:|:--|:--|:--:|
| `SEOView.tsx` | 102 | 4.4 KB | `SEOView` | — (router) | 🔴 Gap |

#### `seo/` Sub-components (7 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `SEODashboardView.tsx` | 317 | `SEODashboardView` | — |
| `KeywordTrackerView.tsx` | 260 | `KeywordTrackerView` | — |
| `SiteAuditView.tsx` | 253 | `SiteAuditView` | — |
| `ContentOptimizerView.tsx` | 238 | `ContentOptimizerView` | — |
| `GEODashboardView.tsx` | 317 | `GEODashboardView` | — |
| `SchemaManagerView.tsx` | 212 | `SchemaManagerView` | — |
| `FAQBuilderView.tsx` | 185 | `FAQBuilderView` | — |

---

### 2.11 Security & Settings

| File | Lines | Size | Exports | Key Interfaces | API Mapped |
|:--|:--:|:--:|:--|:--|:--:|
| `SecurityView.tsx` | 53 | 2.2 KB | `SecurityView` | — (router) | ⚠️ Partial |
| `SettingsView.tsx` | 168 | 7.5 KB | `SettingsView` | — | ✅ |
| `DeveloperView.tsx` | 66 | 2.8 KB | `DeveloperView` | — (router) | ✅ |

#### `security/` Sub-components (3 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `AuditLogView.tsx` | 414 | `AuditLogView` | — |
| `SecuritySettingsView.tsx` | 361 | `SecuritySettingsView` | — |
| `SessionManagerView.tsx` | 265 | `SessionManagerView` | — |

#### `settings/` Sub-components (2 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `AppearanceView.tsx` | 305 | `AppearanceView` | — |
| `IntegrationsView.tsx` | 225 | `IntegrationsView` | — |

#### `api/` Sub-components (4 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `APIDocsView.tsx` | — | `APIDocsView` | — |
| `APIKeysView.tsx` | — | `APIKeysView` | — |
| `MarketplaceView.tsx` | — | `MarketplaceView` | — |
| `WebhooksView.tsx` | — | `WebhooksView` | — |

---

### 2.12 Auth Pages

| File | Lines | Size | Exports | Key Interfaces | API Mapped |
|:--|:--:|:--:|:--|:--|:--:|
| `AuthPagesView.tsx` | 48 | 2.2 KB | `AuthPagesView` | — (router) | ✅ |

#### `auth/` Sub-components (4 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `LoginPage.tsx` | — | `LoginPage` | — |
| `RegisterPage.tsx` | — | `RegisterPage` | — |
| `VerifyEmailPage.tsx` | — | `VerifyEmailPage` | — |
| `OrganizationSetupPage.tsx` | — | `OrganizationSetupPage` | — |

---

### 2.13 Mobile / PWA

| File | Lines | Size | Exports | Key Interfaces | API Mapped |
|:--|:--:|:--:|:--|:--|:--:|
| `MobilePWAView.tsx` | 48 | 1.8 KB | `MobilePWAView` | — (router) | ✅ |

#### `mobile/` Sub-components (4 files)

| File | Lines | Exports | Key Interfaces |
|:--|:--:|:--|:--|
| `MobileDashboard.tsx` | 163 | `MobileDashboard` | — |
| `MobileInbox.tsx` | 230 | `MobileInbox` | — |
| `MobileContactList.tsx` | 130 | `MobileContactList` | — |
| `MobilePipeline.tsx` | 190 | `MobilePipeline` | — |

---

### 2.14 Analytics Dashboard Views

| File | Lines | Size | Exports | Key Interfaces | API Mapped |
|:--|:--:|:--:|:--|:--|:--:|
| `AnalyticsView.tsx` | 102 | 4.5 KB | `AnalyticsView` | — (router) | ⚠️ Partial |

Sub-views are listed under §2.7 (`analytics/` directory, shared with Automations analytics).

---

### 2.15 Shell Components (Layout / Navigation)

| File | Lines | Size | Exports | Key Interfaces |
|:--|:--:|:--:|:--|:--|
| `Header.tsx` | 83 | 3.6 KB | `Header` | — |
| `Sidebar.tsx` | 137 | 4.4 KB | `Sidebar` | — |
| `SidebarWithSubmenu.tsx` | 267 | 9.2 KB | `SidebarWithSubmenu` | — |
| `Breadcrumb.tsx` | 26 | 0.8 KB | `Breadcrumb` | — |

---

### 2.16 Dashboard Widgets

| File | Lines | Size | Exports | Key Interfaces |
|:--|:--:|:--:|:--|:--|
| `dashboard/TodaysAgendaWidget.tsx` | 101 | 4.3 KB | `TodaysAgendaWidget` | `TodaysAgendaWidgetProps` |

---

### 2.17 Shared UI Primitives (`ui/` — 48 files)

These are **shadcn/ui** primitives. All are headless component wrappers.

| Component | Lines | Component | Lines | Component | Lines |
|:--|:--:|:--|:--:|:--|:--:|
| `accordion.tsx` | 59 | `hover-card.tsx` | 38 | `scroll-area.tsx` | 53 |
| `alert.tsx` | 60 | `input.tsx` | 18 | `select.tsx` | 176 |
| `alert-dialog.tsx` | 143 | `input-otp.tsx` | 69 | `separator.tsx` | 24 |
| `aspect-ratio.tsx` | 8 | `label.tsx` | 20 | `sheet.tsx` | 126 |
| `avatar.tsx` | 47 | `menubar.tsx` | 257 | `sidebar.tsx` | 672 |
| `badge.tsx` | 41 | `navigation-menu.tsx` | 157 | `skeleton.tsx` | 11 |
| `breadcrumb.tsx` | 99 | `pagination.tsx` | 117 | `slider.tsx` | 58 |
| `button.tsx` | 53 | `popover.tsx` | 41 | `sonner.tsx` | 21 |
| `calendar.tsx` | 71 | `progress.tsx` | 27 | `switch.tsx` | 27 |
| `card.tsx` | 83 | `radio-group.tsx` | 40 | `table.tsx` | 105 |
| `carousel.tsx` | 214 | `resizable.tsx` | 50 | `tabs.tsx` | 59 |
| `chart.tsx` | 317 | `checkbox.tsx` | 28 | `textarea.tsx` | 15 |
| `collapsible.tsx` | 28 | `command.tsx` | 165 | `toggle.tsx` | 42 |
| `context-menu.tsx` | 234 | `dialog.tsx` | 122 | `toggle-group.tsx` | 66 |
| `drawer.tsx` | 119 | `dropdown-menu.tsx` | 239 | `tooltip.tsx` | 54 |
| `form.tsx` | 144 | | | | |

---

### 2.18 Utility Components

| File | Lines | Exports | Purpose |
|:--|:--:|:--|:--|
| `figma/ImageWithFallback.tsx` | 22 | `ImageWithFallback` | Image loading with fallback |

---

## 3. Component Size Distribution

```
Lines Range     Count   Examples
─────────────   ────    ────────────────────────────────
1–50            55      UI primitives, routers
51–100          22      StatsCard, PaymentStats
101–200         30      ChatPanel, ConversationList, FlowToolbar
201–300         32      NLWorkflowBuilder, EmailComposeView, WorkflowVersioning
301–400         18      ContactsView, AuditLogView, EmailInboxView
401–600         10      CampaignBuilderView, ContactsView, FlowTemplateGallery
601–1135         2      sidebar.tsx (672), DealsKanbanView (1,135)
```

> ⚠️ **Refactoring Candidates**: `DealsKanbanView.tsx` (1,135 lines) and `ui/sidebar.tsx` (672 lines) should be split into smaller, focused components.

---

## 4. Feature-to-Component Mapping Matrix

| Feature Area | Route | View Component | Sub-Components | Total Files |
|:--|:--|:--|:--:|:--:|
| Dashboard | `/` | `DashboardView` | 1 (widget) | **2** |
| Contacts | `/contacts` | `ContactsView` + `ContactDetailView` | 0 | **2** |
| Deals | `/deals` | `DealsKanbanView` | 0 | **1** |
| Inbox | `/inbox` | `UnifiedInboxView` | 11 (inbox/ + unified-inbox/) | **12** |
| Email | `/email` | `EmailView` | 3 | **4** |
| Campaigns | `/campaigns` | `CampaignsView` | 5 | **6** |
| Products | `/products` | `ProductsView` + 3 catalogue views | 0 | **4** |
| WA Pay | `/wa-pay` | `WAPayView` | 7 | **8** |
| Chatbot | `/chatbot` | `ChatbotFlowBuilderView` | 14 (chatbot/ + nodes/) | **15** |
| Flows | `/flows` | `FlowBuilderLandingView` | 5 (flow/ + flow-builder/) | **6** |
| Workflows | `/workflows` | `WorkflowBuilderView` | 28 (automations/ + workflow/ + workflow-builder/) | **29** |
| AI | `/ai` | `AIView` | 4 + 2 widgets | **7** |
| Analytics | `/analytics` | `AnalyticsView` | 9 | **10** |
| Reports | `/reports` | `ReportsView` | 3 | **4** |
| SEO | `/seo` | `SEOView` | 7 | **8** |
| Security | `/security` | `SecurityView` | 3 | **4** |
| Settings | `/settings` | `SettingsView` | 2 | **3** |
| Developer | `/developer` | `DeveloperView` | 4 (api/) | **5** |
| Auth | `/auth` | `AuthPagesView` | 4 | **5** |
| Mobile | `/mobile` | `MobilePWAView` | 4 | **5** |
| Shell | — | `Header` + `Sidebar` + `SidebarWithSubmenu` + `Breadcrumb` | 0 | **4** |
| UI Primitives | — | — | 48 | **48** |
| Utilities | — | — | 1 | **1** |
| **Total** | | | | **174** |

---

## 5. Interface Quick Reference

All custom TypeScript interfaces defined across components (excluding UI primitives):

| Interface | Defined In | Key Fields |
|:--|:--|:--|
| `Contact` | `ContactsView` | `id, name, company, email, phone, tags[], owner, status, location, activities[]` |
| `Deal` | `DealsKanbanView` | `id, company, value, owner, probability, daysInStage, stage` |
| `Stage` | `DealsKanbanView` | `id, name, color, count, value` |
| `Conversation` | `UnifiedInboxView` | `id, channel, contactName, preview, unreadCount, leadScore, messages[]` |
| `Message` | `UnifiedInboxView` | `id, type, content, timestamp, sender, status, subject` |
| `Product` | `ProductsView` | `id, name, image, status, price, description, retailerId, category` |
| `PaymentOrder` | `wa-pay/PaymentTable` | `id, name, amount, phone, date, status, orderId, paymentMode` |
| `Template` | `flow/FlowTemplateGallery` | `id, name, description, category, nodes[]` |
| `FlowNode` | `flow-builder/FlowCanvas` | `id, type, position, data` |
| `AuditLogEntry` | `automations/AuditLogPanel` | `id, action, user, timestamp, details` |
| `WorkflowVersion` | `automations/WorkflowVersioning` | `id, version, createdAt, changes[]` |
| `PredictiveData` | `automations/PredictiveAnalytics` | Predictive analytics metrics |
| `Rule`, `RuleGroup` | `campaigns/AudienceBuilder` | Audience segmentation rules |
| `Note` | `inbox/NotesList` | `id, content, createdAt, author` |
| `Agent` | `inbox/ConversationHeaderMenu` | `id, name, avatar, status` |
