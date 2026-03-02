# 31 — Monolithic Component Refactoring Plan

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-16 | **Author**: Engineering  
> **Purpose**: Actionable refactoring roadmap for oversized frontend components  
> **Cross-References**: [30_Component_Inventory.md](./30_Component_Inventory.md), [06_Frontend_Architecture.md](./06_Frontend_Architecture.md)

---

## 1. Overview

**Target**: 300 lines per component (React best practice). Any file exceeding this threshold is a refactoring candidate.

| Category | Count |
|:--|:--:|
| Components **> 300 lines** | **30** |
| Components **> 500 lines** | **4** |
| Components **> 400 lines** | **7** |
| Total lines in oversized files | **~11,200** |
| Estimated lines after refactoring | **~3,500** (in parent files) |

> [!NOTE]
> This is a **future optimization** — these components work correctly today. Refactoring should happen when the corresponding feature sprint begins production development, NOT during the prototype phase.

---

## 2. Priority Tiers

### 🔴 Tier 1 — Critical (> 500 lines) — Refactor First

These files are the hardest to maintain and should be split at the earliest opportunity.

---

#### R1. `DealsKanbanView.tsx` — 1,135 lines / 57.8 KB

**Why it's large**: Contains three view modes (Kanban, List, Table), mock data for 20+ deals, stage definitions, filter logic, drag-drop handling, and new deal modal — all in one file.

**Sprint**: S04 (Deals & Pipeline)

**Split Strategy**:

| New File | Responsibility | Est. Lines |
|:--|:--|:--:|
| `deals/DealsKanbanBoard.tsx` | Kanban column layout + drag-drop stage change | ~200 |
| `deals/DealsListView.tsx` | List/table view with sorting | ~150 |
| `deals/DealsTableView.tsx` | Data grid view with inline editing | ~150 |
| `deals/DealCard.tsx` | Individual deal card (company, value, owner, probability) | ~80 |
| `deals/StageColumn.tsx` | Single pipeline column with header stats | ~60 |
| `deals/DealsFilterPanel.tsx` | Owner, tags, value range, probability filters | ~100 |
| `deals/CreateDealModal.tsx` | New deal form modal | ~120 |
| `deals/deals.types.ts` | `Deal`, `Stage`, filter interfaces | ~30 |
| `DealsKanbanView.tsx` | **Router only** — view mode toggle | ~40 |

**After**: 9 files, ~40 lines in parent, all sub-files under 200 lines.

---

#### R2. `ui/sidebar.tsx` — 672 lines / 21.7 KB

**Why it's large**: This is a **shadcn/ui** primitive with many sub-components (`SidebarProvider`, `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton`, etc.) all co-located in one file.

**Sprint**: S01 (Foundation)

**Split Strategy**:

| New File | Responsibility | Est. Lines |
|:--|:--|:--:|
| `ui/sidebar/SidebarProvider.tsx` | Context provider + state management | ~80 |
| `ui/sidebar/SidebarMenu.tsx` | Menu + MenuItem + MenuButton + MenuAction | ~150 |
| `ui/sidebar/SidebarGroup.tsx` | Group + GroupLabel + GroupAction + GroupContent | ~100 |
| `ui/sidebar/SidebarLayout.tsx` | Sidebar + SidebarContent + SidebarFooter + SidebarHeader | ~120 |
| `ui/sidebar/SidebarRail.tsx` | Rail + Trigger + Inset | ~60 |
| `ui/sidebar/index.ts` | **Re-export barrel** | ~20 |

**After**: 6 files, all under 150 lines. Barrel file preserves existing import paths.

> [!TIP]
> Since this is a shadcn/ui component, an alternative approach is to keep it as-is (shadcn recommends single-file components) and only refactor if the team extends it significantly.

---

#### R3. `flow/FlowTemplateGallery.tsx` — 584 lines / 17.9 KB

**Why it's large**: Template gallery with category tabs, search/filter, preview cards, and template data — all inline.

**Sprint**: S07 (Automations)

**Split Strategy**:

| New File | Responsibility | Est. Lines |
|:--|:--|:--:|
| `flow/TemplateCard.tsx` | Individual template card with preview button | ~80 |
| `flow/TemplateCategoryTabs.tsx` | Category tab bar + filter logic | ~60 |
| `flow/TemplateSearchBar.tsx` | Search input with debounce | ~40 |
| `flow/templates.data.ts` | Template mock data (categories, templates array) | ~200 |
| `flow/FlowTemplateGallery.tsx` | **Layout shell** — composes sub-components | ~80 |

**After**: 5 files, parent under 80 lines.

---

#### R4. `ChatbotFlowBuilderView.tsx` — 551 lines / 20.0 KB

**Why it's large**: ReactFlow canvas, node palette, toolbar, AI generation bar, and flow state management — all in one file.

**Sprint**: S07 (Automations)

**Split Strategy**:

| New File | Responsibility | Est. Lines |
|:--|:--|:--:|
| `chatbot/ChatbotCanvas.tsx` | ReactFlow canvas + node rendering | ~150 |
| `chatbot/ChatbotToolbar.tsx` | Toolbar with save/publish/test buttons | ~60 |
| `chatbot/ChatbotNodePalette.tsx` | Draggable node type sidebar | ~80 |
| `chatbot/useChatbotFlow.ts` | Custom hook: flow state (nodes, edges, selection) | ~100 |
| `ChatbotFlowBuilderView.tsx` | **Layout shell** — composes sub-components | ~60 |

**After**: 5 files, parent under 60 lines.

---

### 🟡 Tier 2 — Medium (400–500 lines) — Refactor During Sprint

---

#### R5. `CatalogMessageComposer.tsx` — 480 lines / 22.6 KB

**Sprint**: S09 (Catalogues)

| New File | Responsibility | Est. Lines |
|:--|:--|:--:|
| `catalogue/ProductSelector.tsx` | Product search + multi-select grid | ~120 |
| `catalogue/MessagePreview.tsx` | WhatsApp message preview panel | ~100 |
| `catalogue/ComposerForm.tsx` | Header, body, footer text inputs | ~80 |
| `catalogue/CatalogMessageComposer.tsx` | **Shell** — composes sub-components | ~60 |

---

#### R6. `ContactsView.tsx` — 452 lines / 19.3 KB

**Sprint**: S03 (Contacts)

| New File | Responsibility | Est. Lines |
|:--|:--|:--:|
| `contacts/ContactTable.tsx` | Table rows with selection, sorting | ~120 |
| `contacts/ContactFilterBar.tsx` | Status, tags, owner filters | ~80 |
| `contacts/ContactPreviewPanel.tsx` | Right-side detail preview | ~100 |
| `contacts/contacts.types.ts` | `Contact` interface + filter types | ~30 |
| `ContactsView.tsx` | **Shell** — layout + state | ~60 |

---

#### R7. `security/AuditLogView.tsx` — 414 lines

**Sprint**: S17 (Security)

| New File | Responsibility | Est. Lines |
|:--|:--|:--:|
| `security/AuditLogTable.tsx` | Log entries table + pagination | ~120 |
| `security/AuditLogFilters.tsx` | Date range, user, action type filters | ~80 |
| `security/AuditLogDetail.tsx` | Expanded log entry detail drawer | ~80 |
| `security/AuditLogView.tsx` | **Shell** | ~50 |

---

### 🟢 Tier 3 — Low (300–400 lines) — Refactor If Time Permits

These files are borderline. Refactor only if the team is actively working on them.

| File | Lines | Sprint | Quick Split |
|:--|:--:|:--:|:--|
| `ContactDetailView.tsx` | 383 | S03 | Extract `ContactInfoCard`, `ContactActivityTimeline`, `ContactDealsTab` |
| `email/EmailInboxView.tsx` | 376 | S05 | Extract `EmailRow`, `EmailFilters`, `EmailPreviewPane` |
| `chatbot/NLFlowBuilder.tsx` | 369 | S07 | Extract `NLPromptInput`, `ParsedFlowPreview` |
| `chatbot/AIFlowGenerationBar.tsx` | 365 | S07 | Extract `PromptHistory`, `GenerationProgress` |
| `ProductsView.tsx` | 364 | S09 | Extract `ProductTable`, `ProductDetailDrawer` |
| `inbox/CreateDealModal.tsx` | 362 | S05 | Extract `DealForm`, `DealFormSteps` |
| `analytics/AICostView.tsx` | 362 | S14 | Extract `CostChart`, `TokenUsageTable` |
| `security/SecuritySettingsView.tsx` | 361 | S17 | Extract `TwoFactorSection`, `PasswordSection` |
| `chatbot/FlowPreviewOverlay.tsx` | 357 | S07 | Extract `FlowPreviewCanvas`, `FlowPreviewHeader` |
| `email/EmailComposeView.tsx` | 357 | S05 | Extract `ComposeToolbar`, `RecipientInput`, `AttachmentList` |
| `email/EmailThreadView.tsx` | 350 | S05 | Extract `EmailMessage`, `ThreadActions` |
| `api/APIDocsView.tsx` | 342 | S17 | Extract `EndpointCard`, `APIDocsSidebar` |
| `campaigns/AudienceBuilderView.tsx` | 342 | S08 | Extract `RuleRow`, `RuleGroupCard`, `AudiencePreview` |
| `reports/ReportBuilderView.tsx` | 337 | S14 | Extract `MetricSelector`, `ChartConfig`, `ReportPreview` |
| `UnifiedInboxView.tsx` | 337 | S05 | Already split — conversations data → API hook |
| `analytics/AIAgentAnalyticsView.tsx` | 319 | S14 | Extract `AgentPerformanceTable`, `AgentMetricsCharts` |
| `seo/GEODashboardView.tsx` | 317 | Phase 5 | Extract `GEOMap`, `GEOMetricsCards` |
| `ui/chart.tsx` | 317 | — | Keep as-is (Recharts wrapper, shadcn pattern) |
| `seo/SEODashboardView.tsx` | 317 | Phase 5 | Extract `SEOScoreCard`, `RankingChart` |
| `FlowBuilderLandingView.tsx` | 315 | S07 | Extract `FlowCard`, `FlowStatsRow` |
| `api/MarketplaceView.tsx` | 313 | S17 | Extract `IntegrationCard`, `MarketplaceFilters` |
| `inbox/ScheduleActivityModal.tsx` | 305 | S05 | Extract `ActivityTypeSelector`, `ScheduleForm` |
| `settings/AppearanceView.tsx` | 305 | S02 | Extract `ThemeSelector`, `ColorPicker`, `FontSelector` |

---

## 3. Refactoring Checklist Template

When refactoring any component from this list, follow this checklist:

```markdown
## Refactoring: [ComponentName]

- [ ] Create subdirectory `feature/` if it doesn't exist
- [ ] Extract TypeScript interfaces to `feature.types.ts`
- [ ] Move mock data to `feature.mock.ts` (will be removed when API hooks are connected)
- [ ] Extract each visual section into its own component
- [ ] Create custom hook `useFeature.ts` for shared state/logic
- [ ] Parent component should only:
  - Import sub-components
  - Manage top-level layout
  - Handle view mode switching (if applicable)
  - Be under 100 lines
- [ ] Verify all imports are updated in routing
- [ ] Run `npm run build` to check for broken imports
- [ ] Visually verify: before/after screenshots match
```

---

## 4. Naming Conventions

When creating new files during refactoring:

| Pattern | Example | Purpose |
|:--|:--|:--|
| `FeatureView.tsx` | `DealsKanbanView.tsx` | Parent route component |
| `feature/SubComponent.tsx` | `deals/DealCard.tsx` | Visual sub-component |
| `feature/useFeature.ts` | `deals/useDeals.ts` | Custom hook |
| `feature/feature.types.ts` | `deals/deals.types.ts` | TypeScript interfaces |
| `feature/feature.mock.ts` | `deals/deals.mock.ts` | Mock data (temporary) |
| `feature/FeatureFilterBar.tsx` | `deals/DealsFilterBar.tsx` | Filter/search bar |
| `feature/FeatureTable.tsx` | `deals/DealsTable.tsx` | Table/list view |

---

## 5. Sprint-Aligned Schedule

| Sprint | Components to Refactor | Total Savings |
|:--|:--|:--:|
| **S01** | `ui/sidebar.tsx` | ~670 → ~150 per file |
| **S03** | `ContactsView`, `ContactDetailView` | ~835 → ~120 per file |
| **S04** | `DealsKanbanView` | ~1,135 → ~40 parent |
| **S05** | `UnifiedInboxView`, `CreateDealModal`, Email views (3), `ScheduleActivityModal` | ~2,100 → ~60 per parent |
| **S07** | `ChatbotFlowBuilderView`, `FlowTemplateGallery`, NL/AI chatbot (3), `FlowBuilderLandingView` | ~2,500 → ~80 per parent |
| **S08** | `AudienceBuilderView` | ~342 → ~60 |
| **S09** | `CatalogMessageComposer`, `ProductsView` | ~844 → ~60 per parent |
| **S14** | Report + Analytics views (4) | ~1,350 → ~60 per parent |
| **S17** | Security + API views (4) | ~1,400 → ~60 per parent |

> [!IMPORTANT]
> Refactoring should happen at the **start** of each sprint, before connecting API hooks, so the team works with clean, focused files from day one.
