# Frontend Feature Delta Report

> **Version**: 1.0 | **Date**: 2026-02-16  
> **Purpose**: Audit all frontend components built vs `06_Frontend_Architecture.md` planned architecture  
> **Frontend Build**: `Frontend/src/app/` — React 19 + Vite  
> **Reference Plan**: [06_Frontend_Architecture.md](./06_Frontend_Architecture.md)

---

## Executive Summary

| Metric | Planned (Doc 06) | Built (Frontend/) | Delta |
|:--|:--:|:--:|:--:|
| Feature directories | 9 | 24 | **+15 new** |
| Component files | ~75 | **170+** | **+95 new** |
| UI base components (shadcn) | ~40 | **46** | +6 |
| View files | Implicit in pages | **38** (31 top-level + 7 automation) | N/A |
| Data/mock files | 0 | **4** | +4 |
| Utility files | ~6 (lib/) | **2** (utils/) | Restructured |
| Hooks | ~15 | **1** (useAutomationShortcuts) | ⚠️ Missing most |
| Stores (Zustand) | 5 | **0** | 🔴 Missing all |

> **Verdict**: Frontend build is **~2.3x larger** than planned, with 15 new feature areas. However, several planned foundational components (stores, hooks, shared components) are missing. The build prioritized feature breadth over architectural depth.

---

## 1. Feature Areas: Built But NOT in Doc 06 (New Additions)

These feature directories and views exist in the build but were **not planned** in `06_Frontend_Architecture.md`:

### 1.1 Entirely New Feature Modules

| # | Feature | Files | Total Size | Planned Sprint | In Doc 06? | Notes |
|:--|:--|:--:|:--:|:--:|:--:|:--|
| **N1** | `wa-pay/` | 7 files | ~47 KB | S09 | ❌ No | WA Pay payments dashboard, order messages, payment table, stats |
| **N2** | `seo/` | 7 files | ~70 KB | S22–S24 | ❌ No | SEO dashboard, site audit, keyword tracker, GEO, FAQ builder, content optimizer, schema manager |
| **N3** | `security/` | 3 files | ~42 KB | S17 | ❌ No | Audit log, security settings, session manager |
| **N4** | `mobile/` | 4 files | ~36 KB | S16 | ❌ No | Mobile contact list, dashboard, inbox, pipeline (PWA views) |
| **N5** | `flow-builder/` | 3 files | ~14 KB | S09B | ❌ No | FlowCanvas, FlowToolbar, NodePalette (separate from chatbot) |
| **N6** | `flow/` | 2 files | ~22 KB | S09B | ❌ No | FlowPreviewModal, FlowTemplateGallery |
| **N7** | `reports/` | 3 files | ~35 KB | S08 | ❌ No | ReportBuilder, ReportList, ReportViewer |
| **N8** | `widgets/` | 2 files | ~12 KB | S14+ | ❌ No | AIInsightsWidget, AskAIChatPanel |
| **N9** | `unified-inbox/` | 2 files | ~22 KB | S09 | ❌ No | UnifiedChatPanel, UnifiedContactDetails (separate from inbox/) |
| **N10** | `figma/` | 1 file | ~1 KB | — | ❌ No | ImageWithFallback utility |
| **N11** | `api/` | 4 files | — | S15 | ❌ No | API-related components |
| **N12** | `ai/` | 4 files | — | S18–S21 | ❌ No | AI-specific views |

### 1.2 New Top-Level Views (Not Planned)

| View File | Size | Planned Sprint | In Doc 06? | Description |
|:--|:--:|:--:|:--:|:--|
| `ProductsView.tsx` | 15.4 KB | S09C | ❌ | Product catalog management |
| `ManageCataloguesView.tsx` | 7.3 KB | S09C | ❌ | Catalogue connection/management |
| `ConnectCatalogueView.tsx` | 13.4 KB | S09C | ❌ | Catalogue setup flow |
| `CatalogMessageComposer.tsx` | 22.6 KB | S09C | ❌ | Compose messages with catalog items |
| `FlowBuilderLandingView.tsx` | 12.9 KB | S09B | ❌ | Flow builder landing/hub page |
| `WAPayView.tsx` | 4.9 KB | S09 | ❌ | WA Pay payments hub |
| `SEOView.tsx` | 4.3 KB | S22 | ❌ | SEO module hub |
| `SecurityView.tsx` | 2.1 KB | S17 | ❌ | Security module hub |
| `MobilePWAView.tsx` | 1.8 KB | S16 | ❌ | Mobile PWA hub |
| `DeveloperView.tsx` | 2.7 KB | S15 | ❌ | Developer/API settings |
| `AIAnalyticsView.tsx` | 1.7 KB | S21 | ❌ | AI analytics hub |

**Total new additions: ~54 files, ~340+ KB of code**

---

## 2. Feature Areas: Planned AND Built (Matched)

These areas were planned in doc 06 and exist in the build:

| Feature Area | Planned Components | Built Components | Match Quality | Notes |
|:--|:--:|:--:|:--:|:--|
| `automations/` | 18 | **21** (+ 7 views) | ✅ ~Complete | Extra: AI suggestions, health score, NL builder, predictive analytics, versioning, marketplace, batch ops |
| `inbox/` | 8 | **9** | ✅ Matched | Extra: AddNoteDrawer, AddNoteInline, CreateDealModal, ScheduleActivityModal, ConversationHeaderMenu |
| `chatbot/` | Part of inbox | **14** | ✅ Expanded | Chatbot got its own directory with 14 dedicated components |
| `campaigns/` | 6 | **5** | ✅ Close | Missing: ab-variant-editor. Has: AudienceBuilder |
| `dashboard/` | 6 | **1** | ⚠️ Minimal | Only 1 DashboardView built; missing: widget-grid, kpi-card, pipeline-funnel, revenue-chart, activity-feed |
| `email/` | Part of inbox | **3** | ✅ Separate | EmailInboxView, EmailComposeView, EmailThreadView |
| `workflow/` + `workflow-builder/` | Part of automations | **7** | ✅ Expanded | Got 2 separate directories |
| `settings/` | Part of views | **2** | ⚠️ Minimal | AppearanceView, IntegrationsView built |

---

## 3. Planned But NOT Built (Missing from Frontend)

These components were specified in `06_Frontend_Architecture.md` but do **not exist** in the frontend build:

### 3.1 Missing Feature Directories

| Planned Directory | Planned Components | Impact | Sprint |
|:--|:--|:--:|:--:|
| `contacts/` | contact-list, contact-card, contact-detail, contact-form, contact-timeline, contact-import, contact-merge-dialog, contact-filters | 🔴 Critical | S03 |
| `deals/` | pipeline-board, pipeline-column, deal-card, deal-detail, deal-form, pipeline-settings | 🔴 Critical | S04 |
| `shared/` | data-table, empty-state, loading-skeleton, error-boundary, confirm-dialog, file-uploader, rich-text-editor, tag-input, date-range-picker, search-input, pagination, avatar-group | 🟡 High | S01 |
| `layout/` | app-shell, sidebar, topbar, mobile-nav, command-palette | 🟡 High | S01 |

> **Note**: The build has `ContactsView.tsx` (19.3 KB) and `ContactDetailView.tsx` (21.5 KB) as monolithic views instead of separate components. Same for `DealsKanbanView.tsx` (56.4 KB) — it's one massive 56KB file instead of the planned 6 separate components.

### 3.2 Missing Infrastructure

| Planned Item | Category | Impact | Notes |
|:--|:--|:--:|:--|
| **All Zustand stores** (5) | State Management | 🔴 Critical | auth-store, inbox-store, ui-store, notification-store, automations-store — none built |
| **All TanStack Query hooks** (10) | Data Fetching | 🔴 Critical | use-contacts, use-deals, etc. — none built |
| **All TanStack Mutation hooks** (8) | Data Mutation | 🔴 Critical | use-create-contact, use-update-deal, etc. — none built |
| **Utility hooks** (5) | Shared | 🟡 High | use-socket, use-debounce, use-media-query, use-local-storage — not built |
| **lib/ utilities** (6) | Core | 🟡 High | api-client, socket-client, query-client, validators, constants — not built |
| **PWA assets** | Mobile | 🟢 Medium | manifest.json, sw.js, icons — not built |
| **Zod validators** | Validation | 🟡 High | Shared validation schemas — not built |

---

## 4. Architecture Divergences

### 4.1 Structural Differences

| Aspect | Doc 06 Planned | Frontend Built | Impact |
|:--|:--|:--|:--:|
| **Framework** | Next.js 14 (App Router) | React 19 + Vite | 🔴 Major — completely different routing, SSR, file structure |
| **Routing** | Next.js App Router (`app/`) | React Router (in App.tsx) | 🔴 Major — all routes in one App.tsx file |
| **File structure** | Pages + Layouts + Components | Views + Components (flat) | 🟡 Medium — no nested layouts |
| **Component granularity** | Small, composable components | Large monolithic views (56KB DealsKanban) | 🟡 Medium — will need refactoring |
| **State management** | Zustand stores (5 planned) | Local React state only | 🔴 Major — no global state management |
| **Data layer** | TanStack Query + Axios | Mock data in components | 🟡 Expected — no backend yet |
| **Styling** | Tailwind + shadcn/ui | ✅ Same | ✅ Match |
| **Design system** | shadcn/ui components | ✅ 46 shadcn components installed | ✅ Match |

### 4.2 Key Takeaway

The frontend was built as a **standalone Vite + React 19 prototype** rather than the planned **Next.js 14 App Router** application. This is a significant architectural divergence that affects:

1. **No SSR/SSG** — All client-side rendering (planned: server components for static shells)
2. **No App Router** — Single `App.tsx` with React Router instead of file-based routing
3. **No API layer** — Mock data in components instead of TanStack Query hooks
4. **No Zustand** — Local component state instead of global stores

---

## 5. Component Size Analysis

### 5.1 Largest Components (Potential Refactoring Candidates)

| Component | Size | Issue |
|:--|:--:|:--|
| `DealsKanbanView.tsx` | **56.4 KB** | Monolithic — should be split into pipeline-board, pipeline-column, deal-card, deal-detail, deal-form, pipeline-settings |
| `CatalogMessageComposer.tsx` | **22.6 KB** | Complex — may need decomposition |
| `ContactDetailView.tsx` | **21.5 KB** | Monolithic — should be split into contact-detail, contact-timeline, contact-form |
| `ContactsView.tsx` | **19.3 KB** | Monolithic — should have separate contact-list, contact-card, contact-filters |
| `ChatbotFlowBuilderView.tsx` | **20.0 KB** | Large reactor flow canvas |
| `FlowTemplateGallery.tsx` | **17.5 KB** | Template gallery — could be split |
| `UnifiedInboxView.tsx` | **17.3 KB** | Already split into sub-components ✅ |
| `App.tsx` | **16.3 KB** | Root app — contains all routing |

---

## 6. Planning Document Updates Needed

### 6.1 Doc 06 Updates Required

| Section | Update Needed | Priority |
|:--|:--|:--:|
| **§2 File Structure** | Add 15 new feature directories, remove Next.js structure, add actual Vite structure | 🔴 Critical |
| **§3 Routing** | Update from App Router to React Router actual routes | 🔴 Critical |
| **Component list** | Add 95+ new components across wa-pay, seo, security, mobile, flow-builder, etc. | 🔴 Critical |
| **§4 State Management** | Document that Zustand stores are NOT built yet — mark as Sprint 01 Day 1 | 🟡 High |
| **§5 Data Fetching** | Document that TanStack Query hooks are NOT built yet — all mock data | 🟡 High |

### 6.2 New Sprint Tasks Implied

| Sprint | Additional Work Discovered | Effort |
|:--|:--|:--:|
| **S01** | Need to migrate Vite→Next.js OR update all docs to reflect Vite architecture | 🔴 Large |
| **S01** | Need to add Zustand stores, TanStack Query setup, API client | 🟡 Medium |
| **S03** | Refactor monolithic ContactsView (19KB) into 8 separate components | 🟡 Medium |
| **S04** | Refactor monolithic DealsKanbanView (56KB) into 6 separate components | 🟡 Medium |
| **S09** | WA Pay (7 components, 47KB) already built — sprint scope reduced | 🟢 Savings |
| **S09B** | Flow Builder Landing + Canvas already built — sprint scope reduced | 🟢 Savings |
| **S09C** | Catalog views (3 views, 43KB) already built — sprint scope reduced | 🟢 Savings |
| **S16** | Mobile PWA views (4 components, 36KB) already built — sprint scope reduced | 🟢 Savings |
| **S17** | Security views (3 components, 42KB) already built — sprint scope reduced | 🟢 Savings |
| **S22–S24** | SEO views (7 components, 70KB) already built — sprint scope reduced | 🟢 Savings |

### 6.3 Other Planning Docs Affected

| Document | Update Needed |
|:--|:--|
| **05_API_Design.md** | Add WA Pay endpoints (not currently listed), catalog endpoints |
| **04_Database_Design.md** | Add `payments`, `orders`, `product_catalog` tables for WA Pay |
| **23_UI_UX_Figma_Prompts.md** | Add screens for ProductsView, ManageCatalogues, ConnectCatalogue, CatalogMessageComposer |
| **Sprint specs** (S09, S09B, S09C) | Mark frontend components as already built, adjust day estimates |
| **Sprint specs** (S16, S17, S22-S24) | Mark frontend views as already built, adjust scope |

---

## 7. Summary: Impact on Sprints

### 7.1 Sprint Scope Changes

| Sprint | Original Scope | Adjustment | Net Impact |
|:--|:--|:--|:--:|
| S01 | Monorepo + design system | **Decision: Vite or Next.js migration** | 🔴 +2 days |
| S03 | Contacts CRUD | Refactor 19KB monolith → 8 components + add stores/hooks | 🟡 Neutral |
| S04 | Pipeline + Deals | Refactor 56KB monolith → 6 components + add stores/hooks | 🟡 Neutral |
| S08 | Reports + Dashboard | 3 report views already built (35KB) | 🟢 -2 days |
| S09 | WhatsApp Integration | WA Pay + Unified Inbox already built | 🟢 -3 days |
| S09B | Flow Builder | FlowCanvas + FlowToolbar + NodePalette built | 🟢 -2 days |
| S09C | WA Catalog | Products + Catalog + Composer built (58KB) | 🟢 -3 days |
| S16 | Mobile PWA | 4 mobile views already built (36KB) | 🟢 -3 days |
| S17 | Scale + Security | 3 security views already built (42KB) | 🟢 -2 days |
| S22–S24 | SEO/AEO/GEO | 7 SEO views already built (70KB) | 🟢 -5 days |
| **Net** | | | **🟢 ~18 days saved** |

### 7.2 Decision Required

> [!IMPORTANT]
> **Critical Decision**: The frontend was built with **React 19 + Vite** but planning docs specify **Next.js 14 (App Router)**. 
>
> **Option A**: Migrate existing frontend to Next.js (restructure files, add SSR, App Router). Effort: ~3-5 days.  
> **Option B**: Keep Vite + React, update all planning docs to reflect Vite architecture. Effort: ~1-2 days for doc updates.
>
> This decision affects every sprint going forward and must be made before Sprint 01 starts.

---

## Appendix: Complete File Inventory

### A. Feature Component Count by Directory

| Directory | File Count | Total Size | Planned in Doc 06? |
|:--|:--:|:--:|:--:|
| `ui/` (shadcn base) | 46 | ~varies | ✅ Yes |
| `automations/` | 21 | ~varies | ✅ Yes (expanded) |
| `chatbot/` | 14 | ~varies | ⚠️ Partially |
| `inbox/` | 9 | ~varies | ✅ Yes (expanded) |
| `wa-pay/` | 7 | ~47 KB | ❌ New |
| `seo/` | 7 | ~70 KB | ❌ New |
| `workflow-builder/` | 5 | ~18 KB | ⚠️ Partially |
| `campaigns/` | 5 | ~varies | ✅ Yes |
| `mobile/` | 4 | ~36 KB | ❌ New |
| `ai/` | 4 | ~varies | ❌ New |
| `api/` | 4 | ~varies | ❌ New |
| `email/` | 3 | ~46 KB | ⚠️ Partially |
| `flow-builder/` | 3 | ~14 KB | ❌ New |
| `reports/` | 3 | ~35 KB | ❌ New |
| `security/` | 3 | ~42 KB | ❌ New |
| `analytics/` | 7 | ~varies | ❌ New |
| `flow/` | 2 | ~22 KB | ❌ New |
| `unified-inbox/` | 2 | ~22 KB | ❌ New |
| `widgets/` | 2 | ~12 KB | ❌ New |
| `workflow/` | 2 | ~16 KB | ⚠️ Partially |
| `settings/` | 2 | ~29 KB | ⚠️ Partially |
| `auth/` | 4 | ~varies | ✅ Yes |
| `dashboard/` | 1 | ~varies | ⚠️ Minimal |
| `figma/` | 1 | ~1 KB | ❌ New |
| **Top-level views** | **31** | **~300 KB** | ⚠️ Mixed |
| **TOTAL** | **~194+** | **~800+ KB** | |

---

> **Cross-References**:
> - Frontend Architecture (planned): [06_Frontend_Architecture.md](./06_Frontend_Architecture.md)
> - UI/UX Figma Prompts: [23_UI_UX_Figma_Prompts.md](./23_UI_UX_Figma_Prompts.md)
> - Sprint Specs: [00_MASTER_IMPLEMENTATION_PLAN.md](../Implementation/00_MASTER_IMPLEMENTATION_PLAN.md)
> - Frontend Build: `Frontend/src/app/`
> - Change Log: `Frontend/RECENT_CHANGES.md`
