# 06 — Frontend Architecture

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.1 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Framework**: React 19 + Vite 6 (SPA) — *confirmed; Next.js evaluated and rejected (see §1.2)*  
> **Status**: Updated — aligned to implemented frontend stack  
> **Prerequisite**: [02_PRD](./02_PRD_Product_Requirements.md), [05_API_Design](./05_API_Design.md)

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Project Structure](#2-project-structure)
3. [Routing & Layouts](#3-routing--layouts)
4. [Component Architecture](#4-component-architecture)
5. [Design System](#5-design-system)
6. [State Management](#6-state-management)
7. [Data Fetching & Caching](#7-data-fetching--caching)
8. [Real-Time Updates](#8-real-time-updates)
9. [Form Handling & Validation](#9-form-handling--validation)
10. [Performance Optimization](#10-performance-optimization)
11. [PWA Architecture](#11-pwa-architecture)
12. [Accessibility & i18n](#12-accessibility--i18n)

---

## 1. Architecture Overview

### 1.1 Frontend Stack

```mermaid
graph TB
    subgraph UI["🖥️ UI Layer"]
        Pages["React Router v7<br/>(Views + Layouts)"]
        Components["React Components<br/>(Feature + Shared)"]
        DesignSystem["Design System<br/>(shadcn/ui + custom)"]
    end
    
    subgraph State["📦 State Layer"]
        ServerState["TanStack Query<br/>(Server State)"]
        ClientState["Zustand<br/>(Client State)"]
        FormState["React Hook Form<br/>(Form State)"]
        URLState["nuqs<br/>(URL State)"]
    end
    
    subgraph Data["🔌 Data Layer"]
        APIClient["Axios / Fetch<br/>(REST Client)"]
        WSClient["Socket.io Client<br/>(WebSocket)"]
        SWClient["Service Worker<br/>(Workbox PWA)"]
    end
    
    subgraph External["🌐 External"]
        API["NestJS API Server"]
        WS["WebSocket Server"]
        CDN["Static Assets CDN"]
    end
    
    Pages --> Components --> DesignSystem
    Components --> ServerState
    Components --> ClientState
    Components --> FormState
    Pages --> URLState
    
    ServerState --> APIClient
    ClientState --> WSClient
    SWClient --> CDN
    
    APIClient --> API
    WSClient --> WS
    
    style UI fill:#3b82f6,color:#fff
    style State fill:#8b5cf6,color:#fff
    style Data fill:#10b981,color:#fff
    style External fill:#6366f1,color:#fff
```

### 1.2 Key Decisions

| Decision | Choice | Why |
|:--|:--|:--|
| Rendering | **Vite SPA** (Client-only) | Pure client-side rendering; CRM is a logged-in app — SSR unnecessary. **Next.js was evaluated** but rejected: no public/SEO pages in the auth-gated CRM core, SSR complexity adds no user-facing value, and the Figma-exported prototype already runs on Vite. |
| Styling | **Tailwind CSS + shadcn/ui** | Utility-first, copy-paste components, full control |
| Server state | **TanStack Query v5** | Caching, refetching, optimistic updates, devtools |
| Client state | **Zustand** | Minimal API, no boilerplate, TypeScript-first |
| Forms | **React Hook Form + Zod** | Uncontrolled (performant), schema validation shared with API |
| URL state | **nuqs** | Type-safe URL search params (filters, pagination) |
| Icons | **Lucide React** | Consistent, lightweight, tree-shakable |
| Charts | **Recharts** | Composable, responsive, React-native |
| Tables | **TanStack Table v8** | Headless, sorting, filtering, virtualization |
| Drag & Drop | **@dnd-kit** | Accessible, keyboard support, Kanban & workflow builder |
| Real-time | **Socket.io Client** | Auto-reconnect, rooms, fallback to polling |
| Date handling | **date-fns** | Tree-shakable, immutable, locale support |
| Animations | **Framer Motion** | Declarative, gesture support, layout animations |

---

## 2. Project Structure

```
📁 apps/web/
├── src/app/                       ← React 19 SPA (Vite)
│   ├── (auth)/                    ← Auth group (no sidebar)
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   ├── forgot-password/page.tsx
│   │   └── invite/[token]/page.tsx
│   │
│   ├── (app)/                     ← Authenticated app group (with sidebar)
│   │   ├── layout.tsx             ← AppShell (sidebar + topbar)
│   │   ├── dashboard/page.tsx
│   │   ├── inbox/
│   │   │   ├── page.tsx           ← Conversation list
│   │   │   └── [id]/page.tsx      ← Chat view
│   │   ├── contacts/
│   │   │   ├── page.tsx           ← Contact list
│   │   │   ├── [id]/page.tsx      ← Contact detail
│   │   │   └── import/page.tsx    ← CSV import
│   │   ├── companies/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   ├── deals/
│   │   │   ├── page.tsx           ← Kanban board
│   │   │   └── [id]/page.tsx      ← Deal detail
│   │   ├── campaigns/
│   │   │   ├── page.tsx           ← Campaign list
│   │   │   ├── new/page.tsx       ← Campaign builder
│   │   │   └── [id]/page.tsx      ← Campaign detail + analytics
│   │   ├── automations/
│   │   │   ├── page.tsx           ← Automations dashboard (stats, charts, recent runs)
│   │   │   ├── workflows/
│   │   │   │   ├── page.tsx       ← Workflow list (grid + list toggle)
│   │   │   │   ├── [id]/page.tsx  ← Workflow detail
│   │   │   │   └── [id]/edit/page.tsx ← Enhanced visual workflow builder
│   │   │   ├── templates/
│   │   │   │   ├── page.tsx       ← Templates gallery (categories, preview)
│   │   │   │   └── [id]/deploy/page.tsx ← Template deployment wizard
│   │   │   ├── analytics/page.tsx ← Execution analytics (logs, charts, errors)
│   │   │   ├── settings/page.tsx  ← Automation settings (RBAC, globals, audit)
│   │   │   └── marketplace/page.tsx ← Community workflow marketplace
│   │   ├── analytics/page.tsx
│   │   ├── reports/
│   │   │   ├── page.tsx
│   │   │   └── [id]/page.tsx
│   │   └── settings/
│   │       ├── layout.tsx         ← Settings sidebar
│   │       ├── organization/page.tsx
│   │       ├── team/page.tsx
│   │       ├── channels/page.tsx
│   │       ├── pipelines/page.tsx
│   │       ├── custom-fields/page.tsx
│   │       ├── api-keys/page.tsx
│   │       ├── webhooks/page.tsx
│   │       ├── integrations/page.tsx
│   │       └── billing/page.tsx
│   │
│   ├── (onboarding)/
│   │   └── setup/page.tsx         ← Onboarding wizard
│   │
│   ├── layout.tsx                 ← Root layout (providers, fonts)
│   ├── not-found.tsx
│   ├── error.tsx
│   └── globals.css
│
├── components/                    ← React Components
│   ├── ui/                        ← shadcn/ui base components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── select.tsx
│   │   ├── table.tsx
│   │   ├── toast.tsx
│   │   ├── badge.tsx
│   │   ├── avatar.tsx
│   │   ├── card.tsx
│   │   ├── tabs.tsx
│   │   ├── skeleton.tsx
│   │   └── ... (40+ components)
│   │
│   ├── layout/                    ← Layout components
│   │   ├── app-shell.tsx          ← Main layout wrapper
│   │   ├── sidebar.tsx            ← Navigation sidebar
│   │   ├── topbar.tsx             ← Header with search + notifications
│   │   ├── mobile-nav.tsx         ← Bottom tabs (mobile)
│   │   └── command-palette.tsx    ← ⌘K search
│   │
│   ├── contacts/                  ← Feature: Contacts
│   │   ├── contact-list.tsx
│   │   ├── contact-card.tsx
│   │   ├── contact-detail.tsx
│   │   ├── contact-form.tsx
│   │   ├── contact-timeline.tsx
│   │   ├── contact-import.tsx
│   │   ├── contact-merge-dialog.tsx
│   │   └── contact-filters.tsx
│   │
│   ├── deals/                     ← Feature: Deals
│   │   ├── pipeline-board.tsx     ← Kanban container
│   │   ├── pipeline-column.tsx    ← Stage column
│   │   ├── deal-card.tsx          ← Draggable deal card
│   │   ├── deal-detail.tsx
│   │   ├── deal-form.tsx
│   │   └── pipeline-settings.tsx
│   │
│   ├── inbox/                     ← Feature: Conversations
│   │   ├── conversation-list.tsx
│   │   ├── conversation-item.tsx
│   │   ├── chat-view.tsx
│   │   ├── message-bubble.tsx
│   │   ├── message-input.tsx      ← Rich input (text, media, templates)
│   │   ├── contact-sidebar.tsx    ← Contact info panel
│   │   ├── canned-response-picker.tsx
│   │   └── smart-reply-suggestions.tsx
│   │
│   ├── campaigns/                 ← Feature: Campaigns
│   │   ├── campaign-list.tsx
│   │   ├── campaign-builder.tsx
│   │   ├── segment-builder.tsx
│   │   ├── template-selector.tsx
│   │   ├── ab-variant-editor.tsx
│   │   └── campaign-analytics.tsx
│   │
│   ├── automations/               ← Feature: Automations Platform (Phase 9)
│   │   ├── automations-dashboard.tsx ← Stats cards, chart grid, recent runs
│   │   ├── workflow-list.tsx      ← Grid/list view toggle, bulk actions
│   │   ├── workflow-card.tsx      ← Workflow card (status badge, last run)
│   │   ├── workflow-canvas.tsx    ← Visual node editor (ReactFlow)
│   │   ├── workflow-node.tsx      ← Custom node renderer (8+ types)
│   │   ├── node-config-panel.tsx  ← Side panel for node configuration
│   │   ├── trigger-selector.tsx   ← Trigger type picker + config
│   │   ├── action-selector.tsx    ← Action type picker + config
│   │   ├── node-palette.tsx       ← Drag-from toolbar (node types)
│   │   ├── template-gallery.tsx   ← 15+ templates in category tabs
│   │   ├── template-preview.tsx   ← Template preview overlay + deploy CTA
│   │   ├── deploy-wizard.tsx      ← 3-step template deployment wizard
│   │   ├── execution-log.tsx      ← Execution log table with drill-down
│   │   ├── analytics-charts.tsx   ← Success rate, timing, error trends
│   │   ├── test-run-panel.tsx     ← Test workflow with mock data
│   │   ├── automation-settings.tsx ← Global config, limits, notifications
│   │   ├── ai-suggestions.tsx     ← Smart workflow recommendations
│   │   └── nl-flow-builder.tsx    ← Natural language → flow generator
│   │
│   ├── dashboard/                 ← Feature: Dashboard
│   │   ├── widget-grid.tsx
│   │   ├── kpi-card.tsx
│   │   ├── pipeline-funnel.tsx
│   │   ├── revenue-chart.tsx
│   │   ├── activity-feed.tsx
│   │   └── channel-breakdown.tsx
│   │
│   └── shared/                    ← Shared components
│       ├── data-table.tsx         ← Reusable TanStack Table wrapper
│       ├── empty-state.tsx
│       ├── loading-skeleton.tsx
│       ├── error-boundary.tsx
│       ├── confirm-dialog.tsx
│       ├── file-uploader.tsx
│       ├── rich-text-editor.tsx
│       ├── tag-input.tsx
│       ├── date-range-picker.tsx
│       ├── search-input.tsx
│       ├── pagination.tsx
│       └── avatar-group.tsx
│
├── hooks/                         ← Custom React Hooks
│   ├── queries/                   ← TanStack Query hooks
│   │   ├── use-contacts.ts
│   │   ├── use-deals.ts
│   │   ├── use-conversations.ts
│   │   ├── use-campaigns.ts
│   │   ├── use-workflows.ts
│   │   ├── use-automations.ts     ← Automation dashboard + analytics queries
│   │   ├── use-templates.ts       ← Template gallery queries
│   │   ├── use-execution-logs.ts  ← Execution log pagination
│   │   ├── use-dashboard.ts
│   │   └── use-auth.ts
│   │
│   ├── mutations/                 ← TanStack Mutation hooks
│   │   ├── use-create-contact.ts
│   │   ├── use-update-deal.ts
│   │   ├── use-send-message.ts
│   │   ├── use-create-campaign.ts
│   │   ├── use-create-workflow.ts  ← Create/clone/deploy workflow
│   │   ├── use-toggle-workflow.ts  ← Activate/deactivate
│   │   ├── use-deploy-template.ts  ← Template → live workflow
│   │   └── use-test-workflow.ts    ← Test run with mock data
│   │
│   ├── use-socket.ts             ← WebSocket connection
│   ├── use-debounce.ts
│   ├── use-media-query.ts
│   ├── use-local-storage.ts
│   └── use-keyboard-shortcut.ts
│
├── lib/                           ← Utility libraries
│   ├── api-client.ts             ← Axios instance (auth, interceptors)
│   ├── socket-client.ts          ← Socket.io singleton
│   ├── query-client.ts           ← TanStack Query config
│   ├── utils.ts                  ← cn(), formatDate(), formatCurrency()
│   ├── validators.ts             ← Shared Zod schemas
│   └── constants.ts              ← Enums, route paths, config
│
├── stores/                        ← Zustand stores
│   ├── auth-store.ts             ← Current user, org, role
│   ├── inbox-store.ts            ← Active conversation, typing indicator
│   ├── ui-store.ts               ← Sidebar state, theme, command palette
│   ├── notification-store.ts     ← Toast queue, notification bell
│   └── automations-store.ts      ← Active workflow, canvas state, selected node, test run
│
├── styles/
│   └── globals.css               ← Tailwind + CSS variables
│
├── public/
│   ├── manifest.json             ← PWA manifest
│   ├── sw.js                     ← Service worker (Workbox)
│   ├── icons/                    ← PWA icons (192, 512)
│   └── fonts/                    ← Self-hosted Inter font
│
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
├── index.html                    ← Vite SPA entry point
└── components.json               ← shadcn/ui config
```

---

## 3. Routing & Layouts

### 3.1 Route Map

```mermaid
graph TD
    Root["/ (Root Layout)<br/>Providers, Fonts"] --> AuthGroup["(auth) Group<br/>No Sidebar"]
    Root --> AppGroup["(app) Group<br/>AppShell Layout"]
    Root --> OnboardGroup["(onboarding)<br/>Wizard Layout"]
    
    AuthGroup --> Login["/login"]
    AuthGroup --> Register["/register"]
    AuthGroup --> Forgot["/forgot-password"]
    AuthGroup --> Invite["/invite/[token]"]
    
    AppGroup --> Dashboard["/dashboard"]
    AppGroup --> Inbox["/inbox"]
    AppGroup --> Contacts["/contacts"]
    AppGroup --> Companies["/companies"]
    AppGroup --> Deals["/deals"]
    AppGroup --> Campaigns["/campaigns"]
    AppGroup --> Automations["/automations"]
    AppGroup --> Analytics["/analytics"]
    AppGroup --> Reports["/reports"]
    AppGroup --> Settings["/settings/*"]
    
    Inbox --> Chat["/inbox/[id]"]
    Contacts --> ContactDetail["/contacts/[id]"]
    Deals --> DealDetail["/deals/[id]"]
    Campaigns --> NewCampaign["/campaigns/new"]
    Campaigns --> CampaignDetail["/campaigns/[id]"]
    Automations --> AutoDash["/automations (dashboard)"]
    Automations --> WorkflowList["/automations/workflows"]
    Automations --> WorkflowEdit["/automations/workflows/[id]/edit"]
    Automations --> TemplateGallery["/automations/templates"]
    Automations --> AutoAnalytics["/automations/analytics"]
    Automations --> AutoSettings["/automations/settings"]
    Automations --> Marketplace["/automations/marketplace"]
    
    Settings --> SettingsOrg["/settings/organization"]
    Settings --> SettingsTeam["/settings/team"]
    Settings --> SettingsChannels["/settings/channels"]
    Settings --> SettingsBilling["/settings/billing"]
    
    style AuthGroup fill:#ef4444,color:#fff
    style AppGroup fill:#22c55e,color:#fff
    style OnboardGroup fill:#f59e0b,color:#fff
```

### 3.2 Layout Nesting

```typescript
// Root Layout: app/layout.tsx
// - Providers (QueryClient, ThemeProvider, SocketProvider)
// - Global fonts (Inter)
// - Global <head> metadata

// Auth Layout: app/(auth)/layout.tsx
// - Centered card layout
// - No navigation
// - Brand logo

// App Layout: app/(app)/layout.tsx
// - <AppShell>
//     <Sidebar />        ← Desktop: left sidebar, Mobile: hidden
//     <main>
//       <Topbar />       ← Search, notifications, profile
//       {children}       ← Page content
//     </main>
//     <MobileNav />      ← Mobile: bottom tabs
//   </AppShell>

// Settings Layout: app/(app)/settings/layout.tsx
// - Nested sidebar for settings navigation
// - Breadcrumb: Settings > [Section Name]
```

### 3.3 Protected Routes

```typescript
// AuthGuard.tsx — React Router protected route wrapper
function AuthGuard({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('access_token');
  const location = useLocation();
  const isAuthPage = location.pathname.startsWith('/login') ||
                     location.pathname.startsWith('/register');

  if (!token && !isAuthPage) {
    return <Navigate to="/login" replace />;
  }

  if (token && isAuthPage) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

// Usage in App.tsx routes:
// <Route element={<AuthGuard><AppShell /></AuthGuard>}>
};
```

---

## 4. Component Architecture

### 4.1 Component Categories

```mermaid
graph TB
    subgraph Atomic["🎨 Design System (shadcn/ui)"]
        Button["Button"]
        Input["Input"]
        Select["Select"]
        Dialog["Dialog"]
        Table["Table"]
        Badge["Badge"]
        Avatar["Avatar"]
        Toast["Toast"]
    end
    
    subgraph Shared["🔧 Shared Components"]
        DataTable["DataTable<br/>(TanStack wrapper)"]
        EmptyState["EmptyState"]
        FileUploader["FileUploader"]
        TagInput["TagInput"]
        SearchInput["SearchInput"]
        DatePicker["DateRangePicker"]
        ConfirmDialog["ConfirmDialog"]
    end
    
    subgraph Feature["📦 Feature Components"]
        ContactList["ContactList"]
        PipelineBoard["PipelineBoard"]
        ChatView["ChatView"]
        CampaignBuilder["CampaignBuilder"]
        WorkflowCanvas["WorkflowCanvas"]
        DashboardGrid["DashboardGrid"]
    end
    
    subgraph Page["📄 Page Components"]
        ContactsPage["ContactsPage"]
        DealsPage["DealsPage"]
        InboxPage["InboxPage"]
        CampaignsPage["CampaignsPage"]
    end
    
    Page --> Feature --> Shared --> Atomic
    
    style Atomic fill:#3b82f6,color:#fff
    style Shared fill:#8b5cf6,color:#fff
    style Feature fill:#10b981,color:#fff
    style Page fill:#f59e0b,color:#fff
```

### 4.2 Component Design Rules

| Rule | Description | Example |
|:--|:--|:--|
| **Single responsibility** | Each component does ONE thing | `DealCard` only renders a deal card. `PipelineColumn` handles the column logic. |
| **Composition over inheritance** | Build complex UIs by composing simple components | `<DataTable columns={cols} data={data} toolbar={<Filters />} />` |
| **Container/presentational** | Separate data logic from rendering | `useContacts()` hook fetches data → `ContactList` receives `contacts[]` as prop |
| **Colocation** | Keep tests, stories, and styles near the component | `contacts/contact-card.tsx` + `contacts/contact-card.test.tsx` |
| **Lazy loading by default** | Use `React.lazy()` + `Suspense` for route-level code splitting | Each view module loads only when navigated to — keeps initial bundle < 200KB |
| **Props interface first** | Define TypeScript interface before implementing | `interface ContactCardProps { contact: Contact; onEdit: () => void; }` |

### 4.3 Smart vs Presentational Component Decision

> **Note**: This is a Vite SPA — all components are client-side React. The distinction here is between **smart (container) components** that own data/state and **presentational components** that only render props.

```mermaid
flowchart TD
    Start[New Component] --> Data{Fetches data or<br/>owns business logic?}
    Data -->|Yes| Smart["🧠 Smart Component<br/>(uses hooks, queries, stores)"]
    Data -->|No| Props{Receives all data<br/>via props only?}
    Props -->|Yes| Presentational["🎨 Presentational Component<br/>(pure, easily testable)"]
    Props -->|No| Hybrid["⚡ Hybrid Component<br/>(local UI state only — e.g. isOpen, activeTab)"]
    
    style Smart fill:#8b5cf6,color:#fff
    style Presentational fill:#22c55e,color:#fff
    style Hybrid fill:#f59e0b,color:#fff
```

| Component | Type | Reason |
|:--|:--|:--|
| `Sidebar` | Hybrid | Reads auth store for role-based nav; local collapse state |
| `Topbar` | Smart | Reads notification store, triggers command palette |
| `ContactList` | Smart | Owns TanStack Query fetch, filter state (URL state via nuqs) |
| `ContactCard` | Presentational | Renders contact data from props, fires `onEdit` callback |
| `DealCard` | Presentational | Draggable via @dnd-kit, all data from props |
| `ChatView` | Smart | Owns WebSocket subscription, real-time message state |
| `DashboardGrid` | Smart | Owns widget layout via Zustand, drag-drop state |
| `CampaignAnalytics` | Smart | Fetches analytics data; renders Recharts + date range picker |

---

## 5. Design System

### 5.1 Design Tokens

```css
/* globals.css — CSS Custom Properties */
:root {
  /* Colors — HSL for easy manipulation */
  --primary: 239 84% 67%;      /* #6366f1 (Indigo) */
  --primary-foreground: 0 0% 100%;
  --secondary: 240 4.8% 95.9%;
  --accent: 240 4.8% 95.9%;
  --destructive: 0 84.2% 60.2%;
  --success: 142 76% 36%;
  --warning: 38 92% 50%;
  
  /* Semantic Colors */
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: 0 0% 100%;
  --muted: 240 4.8% 95.9%;
  --border: 240 5.9% 90%;
  
  /* Status Colors (Domain-Specific) */
  --status-lead: 38 92% 50%;        /* Amber */
  --status-qualified: 217 91% 60%;  /* Blue */
  --status-customer: 142 76% 36%;   /* Green */
  --status-churned: 0 84% 60%;      /* Red */
  
  /* Channel Colors */
  --channel-whatsapp: 142 70% 49%;  /* #25d366 */
  --channel-instagram: 326 78% 56%; /* #e1306c */
  --channel-facebook: 220 46% 48%;  /* #1877f2 */
  --channel-email: 38 92% 50%;      /* Amber */
  
  /* Spacing Scale */
  --space-1: 0.25rem;  /* 4px */
  --space-2: 0.5rem;   /* 8px */
  --space-3: 0.75rem;  /* 12px */
  --space-4: 1rem;     /* 16px */
  --space-6: 1.5rem;   /* 24px */
  --space-8: 2rem;     /* 32px */
  
  /* Typography */
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
  
  /* Border Radius */
  --radius: 0.5rem;
  --radius-sm: 0.25rem;
  --radius-lg: 0.75rem;
  --radius-full: 9999px;
  
  /* Sidebar */
  --sidebar-width: 256px;
  --sidebar-collapsed: 64px;
  --topbar-height: 56px;
}

/* Dark Mode */
.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --card: 222.2 84% 4.9%;
  --border: 217.2 32.6% 17.5%;
  --muted: 217.2 32.6% 17.5%;
}
```

### 5.2 Component Library (shadcn/ui + Custom)

| Category | Components | Count |
|:--|:--|:--:|
| **Inputs** | Button, Input, Textarea, Select, Checkbox, Radio, Switch, Slider, DatePicker | 9 |
| **Display** | Badge, Avatar, Card, Table, Skeleton, Progress, Tooltip, Separator | 8 |
| **Feedback** | Toast, Alert, Dialog, AlertDialog, Popover, HoverCard | 6 |
| **Navigation** | Tabs, Breadcrumb, Dropdown, Command, ContextMenu, NavigationMenu | 6 |
| **Layout** | Sheet, ScrollArea, Collapsible, Accordion, ResizablePanel | 5 |
| **Overlay** | Dialog, Sheet, Popover, Tooltip, ContextMenu | 5 |
| **Custom** | DataTable, KanbanBoard, ChatBubble, TimelineItem, WorkflowNode, KPICard, TagInput, FileUploader, RichTextEditor, SearchInput | 10 |
| **Total** | | **~49** |

### 5.3 Responsive Breakpoints

| Breakpoint | Width | Target | Layout Change |
|:--|:--|:--|:--|
| `sm` | 640px | Phone (landscape) | Single column, bottom nav |
| `md` | 768px | Tablet | Sidebar collapsible, 2-col inbox |
| `lg` | 1024px | Laptop | Full sidebar, 3-panel inbox |
| `xl` | 1280px | Desktop | Max-width content, wider panels |
| `2xl` | 1536px | Large desktop | Extra sidebar space |

### 5.4 Key Page Layouts

```
┌─────────────────────────────────────────────────────┐
│ Desktop: Inbox (3-panel)                             │
│                                                      │
│ ┌────┬──────────────┬──────────────┬────────────┐   │
│ │Side│ Conversation │  Chat View   │  Contact   │   │
│ │bar │ List         │              │  Sidebar   │   │
│ │    │              │              │            │   │
│ │ 64 │     280px    │   flex: 1    │   320px    │   │
│ │ px │              │              │            │   │
│ └────┴──────────────┴──────────────┴────────────┘   │
│                                                      │
│ Mobile: Inbox (stacked)                              │
│ ┌──────────────┐  ┌──────────────┐                   │
│ │ Conversation │→ │  Chat View   │ (push navigation)│
│ │ List (full)  │  │  (full)      │                   │
│ └──────────────┘  └──────────────┘                   │
│ ┌──────────────┐                                     │
│ │ Bottom Tabs  │                                     │
│ └──────────────┘                                     │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│ Desktop: Deals Pipeline (Kanban)                     │
│ ┌────┬──────────────────────────────────────────┐   │
│ │Side│  Pipeline selector  │  Filter  │  + Deal │   │
│ │bar │──────────────────────────────────────────│   │
│ │    │ New     │ Contacted│ Proposal │ Won │Lost│   │
│ │    │ ┌─────┐│ ┌─────┐  │ ┌─────┐  │     │    │   │
│ │    │ │Deal1││ │Deal3│  │ │Deal5│  │     │    │   │
│ │    │ └─────┘│ └─────┘  │ └─────┘  │     │    │   │
│ │    │ ┌─────┐│          │          │     │    │   │
│ │    │ │Deal2││          │          │     │    │   │
│ │    │ └─────┘│          │          │     │    │   │
│ │    │ ₹5.2L  │ ₹3.1L   │ ₹8.0L   │₹12L │    │   │
│ └────┴──────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

---

## 6. State Management

### 6.1 State Categories

```mermaid
graph TB
    subgraph Server["📡 Server State (TanStack Query)"]
        Contacts["contacts list"]
        Deals["deals / pipeline"]
        Conversations["conversations"]
        Campaigns["campaigns"]
        Dashboard["dashboard data"]
    end
    
    subgraph Client["💾 Client State (Zustand)"]
        Auth["auth (user, org, role)"]
        UI["ui (sidebar, theme, modals)"]
        InboxUI["inbox (active conv, typing)"]
        Notifications["notifications (toasts, bell)"]
    end
    
    subgraph URL["🔗 URL State (nuqs)"]
        Filters["filters (status, tags, search)"]
        Pagination["pagination (cursor, limit)"]
        Sort["sort (-createdAt)"]
        Tab["active tab"]
    end
    
    subgraph Form["📝 Form State (React Hook Form)"]
        ContactForm["contact form"]
        DealForm["deal form"]
        CampaignForm["campaign builder"]
        WorkflowForm["workflow config"]
    end
    
    style Server fill:#22c55e,color:#fff
    style Client fill:#6366f1,color:#fff
    style URL fill:#f59e0b,color:#fff
    style Form fill:#ef4444,color:#fff
```

### 6.2 TanStack Query Patterns

```typescript
// hooks/queries/use-contacts.ts
export function useContacts(filters: ContactFilters) {
  return useInfiniteQuery({
    queryKey: ['contacts', filters],
    queryFn: ({ pageParam }) => 
      apiClient.get('/contacts', { 
        params: { ...filters, cursor: pageParam } 
      }),
    getNextPageParam: (lastPage) => 
      lastPage.meta.pagination.hasMore 
        ? lastPage.meta.pagination.cursor 
        : undefined,
    staleTime: 2 * 60 * 1000,      // 2 min — contacts don't change often
    gcTime: 10 * 60 * 1000,         // 10 min garbage collection
  });
}

// hooks/mutations/use-create-contact.ts
export function useCreateContact() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateContactRequest) => 
      apiClient.post('/contacts', data),
    onSuccess: () => {
      // Invalidate contacts list to refetch
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      toast.success('Contact created');
    },
    onError: (error: ApiError) => {
      toast.error(error.message);
    },
  });
}
```

### 6.3 Zustand Store Example

```typescript
// stores/inbox-store.ts
interface InboxStore {
  activeConversationId: string | null;
  typingUsers: Record<string, string[]>;  // conversationId → userIds
  draftMessages: Record<string, string>;  // conversationId → draft text
  
  setActiveConversation: (id: string | null) => void;
  setTyping: (conversationId: string, userId: string, isTyping: boolean) => void;
  setDraft: (conversationId: string, text: string) => void;
}

export const useInboxStore = create<InboxStore>((set) => ({
  activeConversationId: null,
  typingUsers: {},
  draftMessages: {},
  
  setActiveConversation: (id) => set({ activeConversationId: id }),
  
  setTyping: (conversationId, userId, isTyping) =>
    set((state) => ({
      typingUsers: {
        ...state.typingUsers,
        [conversationId]: isTyping
          ? [...(state.typingUsers[conversationId] || []), userId]
          : (state.typingUsers[conversationId] || []).filter(id => id !== userId),
      },
    })),
    
  setDraft: (conversationId, text) =>
    set((state) => ({
      draftMessages: { ...state.draftMessages, [conversationId]: text },
    })),
}));
```

### 6.4 URL State with nuqs

```typescript
// Using nuqs for type-safe URL params
import { useQueryState, parseAsString, parseAsInteger } from 'nuqs';

function ContactsPage() {
  const [search, setSearch] = useQueryState('search', parseAsString);
  const [status, setStatus] = useQueryState('status', parseAsString);
  const [sort, setSort] = useQueryState('sort', parseAsString.withDefault('-createdAt'));
  const [limit, setLimit] = useQueryState('limit', parseAsInteger.withDefault(25));
  
  // URL: /contacts?search=amit&status=LEAD&sort=-createdAt&limit=25
  // Shareable, bookmarkable, back-button friendly
}
```

---

## 7. Data Fetching & Caching

### 7.1 Stale Time Configuration

| Data Type | Stale Time | GC Time | Rationale |
|:--|:--|:--|:--|
| Contact list | 2 min | 10 min | Changes infrequently |
| Contact detail | 1 min | 5 min | May change from other tabs |
| Deal pipeline | 30 sec | 5 min | Real-time team collaboration |
| Conversations | 0 (always stale) | 5 min | Messages arrive constantly |
| Dashboard | 5 min | 15 min | Aggregated, refreshed on focus |
| Campaign analytics | 5 min | 15 min | Not real-time critical |
| Settings | 15 min | 30 min | Rarely changes |
| Current user | 30 min | Infinity | Only changes on login |

### 7.2 Optimistic Updates

```typescript
// Optimistic update: Move deal on Kanban
function useMoveDeal() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ dealId, stageId }: MoveDealInput) =>
      apiClient.put(`/deals/${dealId}/stage`, { stageId }),
      
    // Optimistically update the UI before server responds
    onMutate: async ({ dealId, stageId }) => {
      await queryClient.cancelQueries({ queryKey: ['deals'] });
      
      const previousDeals = queryClient.getQueryData(['deals']);
      
      queryClient.setQueryData(['deals'], (old: Deal[]) =>
        old.map(deal => 
          deal.id === dealId ? { ...deal, stageId } : deal
        )
      );
      
      return { previousDeals };  // For rollback
    },
    
    // Rollback on error
    onError: (err, variables, context) => {
      queryClient.setQueryData(['deals'], context?.previousDeals);
      toast.error('Failed to move deal');
    },
    
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
    },
  });
}
```

---

## 8. Real-Time Updates

### 8.1 Socket Integration

```typescript
// hooks/use-socket.ts
export function useSocket() {
  const { accessToken } = useAuthStore();
  const queryClient = useQueryClient();
  const inboxStore = useInboxStore();
  
  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_WS_URL!, {
      auth: { token: accessToken },
    });
    
    // New message → update conversation list + chat
    socket.on('message:new', (data) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      
      if (data.conversationId === inboxStore.activeConversationId) {
        queryClient.setQueryData(
          ['messages', data.conversationId],
          (old: Message[]) => [...old, data.message]
        );
      }
      
      // Show notification if not active conversation
      if (data.conversationId !== inboxStore.activeConversationId) {
        toast.info(`New message from ${data.contactName}`);
      }
    });
    
    // Typing indicator
    socket.on('typing:update', ({ conversationId, userId, isTyping }) => {
      inboxStore.setTyping(conversationId, userId, isTyping);
    });
    
    // Deal moved → refresh pipeline
    socket.on('deal:moved', () => {
      queryClient.invalidateQueries({ queryKey: ['deals'] });
    });
    
    return () => { socket.disconnect(); };
  }, [accessToken]);
}
```

### 8.2 Notification System

```mermaid
graph LR
    WS[WebSocket Event] --> Handler{Event Type}
    Handler -->|"message:new"| Badge["Update<br/>Unread Badge"]
    Handler -->|"notification"| Bell["Notification<br/>Bell (dropdown)"]
    Handler -->|"deal:moved"| Toast["Toast<br/>Notification"]
    Handler -->|"conversation:assigned"| Both["Badge +<br/>Toast"]
    
    Bell --> Click{User clicks} --> Detail["Link to<br/>relevant page"]
    
    style WS fill:#3b82f6,color:#fff
    style Badge fill:#ef4444,color:#fff
    style Bell fill:#f59e0b,color:#fff
    style Toast fill:#22c55e,color:#fff
```

---

## 9. Form Handling & Validation

### 9.1 Shared Zod Schemas

```typescript
// lib/validators.ts — Shared between frontend and API
import { z } from 'zod';

export const contactSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().max(100).optional(),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string()
    .regex(/^\+[1-9]\d{6,14}$/, 'Must be E.164 format (e.g., +919876543210)')
    .optional()
    .or(z.literal('')),
  status: z.enum(['LEAD', 'QUALIFIED', 'CUSTOMER', 'CHURNED', 'ARCHIVED']).optional(),
  companyId: z.string().uuid().optional(),
  assignedTo: z.string().uuid().optional(),
  tags: z.array(z.string().uuid()).optional(),
  customFields: z.record(z.any()).optional(),
});

export type CreateContactInput = z.infer<typeof contactSchema>;
```

### 9.2 Form Component Pattern

```typescript
// components/contacts/contact-form.tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

export function ContactForm({ 
  defaultValues, 
  onSubmit 
}: ContactFormProps) {
  const form = useForm<CreateContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: defaultValues ?? { status: 'LEAD' },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField name="firstName" control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>First Name *</FormLabel>
              <FormControl><Input {...field} /></FormControl>
              <FormMessage />           {/* Auto-shows Zod error */}
            </FormItem>
          )}
        />
        {/* ...other fields */}
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? 'Saving...' : 'Save Contact'}
        </Button>
      </form>
    </Form>
  );
}
```

---

## 10. Performance Optimization

### 10.1 Bundle Strategy

| Technique | Implementation | Impact |
|:--|:--|:--|
| **Code splitting** | Vite dynamic `import()` + React.lazy per route | Only load code for current page |
| **Dynamic imports** | `React.lazy(() => import('./workflow-canvas'))` | Heavy components loaded on demand |
| **Tree shaking** | ES modules + named imports from Lucide, date-fns | Remove unused code |
| **Image optimization** | `<img loading="lazy">` + vite-imagetools (WebP, responsive) | Responsive sizes, lazy loading |
| **Font optimization** | `@fontsource/inter` self-hosted, display: swap | No flash of unstyled text |
| **Virtualized lists** | `@tanstack/react-virtual` for 1000+ item lists | DOM nodes limited to viewport |
| **Debounced search** | `useDebounce(search, 300)` | Reduce API calls while typing |
| **Prefetching** | React Router `loader` + TanStack Query prefetch | Data ready before navigation |

### 10.2 Performance Targets (Web Vitals)

| Metric | Target | Measurement |
|:--|:--|:--|
| **LCP** (Largest Contentful Paint) | < 2.5s | Lighthouse |
| **FID** (First Input Delay) | < 100ms | Web Vitals |
| **CLS** (Cumulative Layout Shift) | < 0.1 | Lighthouse |
| **FCP** (First Contentful Paint) | < 1.5s | Lighthouse |
| **TTI** (Time to Interactive) | < 3s | Lighthouse |
| **JS bundle (initial)** | < 200KB (gzipped) | Webpack analyzer |
| **Lighthouse score** | ≥ 90 (Performance) | CI check |

### 10.3 Rendering Strategy per Page

| Page | Rendering | Why |
|:--|:--|:--|
| `/login`, `/register` | CSR (Client) | Vite SPA — all routes are client-rendered; no SSG/SSR |
| `/dashboard` | CSR (Client) | User-specific, real-time widgets |
| `/contacts` | CSR + URL State | Filters, pagination, sorting |
| `/contacts/[id]` | CSR | Detail with timeline (interactive) |
| `/inbox` | CSR | WebSocket, real-time messages |
| `/deals` | CSR | Kanban with drag-drop |
| `/campaigns/[id]` | CSR | Charts, analytics |
| `/settings/*` | CSR | Forms, user-specific |

---

## 11. PWA Architecture

### 11.1 PWA Configuration

```json
// public/manifest.json
{
  "name": "ApnaStack",
  "short_name": "ApnaStack",
  "description": "CRM + Social Marketing Platform",
  "start_url": "/dashboard",
  "display": "standalone",
  "background_color": "#0f172a",
  "theme_color": "#6366f1",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

### 11.2 Service Worker Strategy

| Resource | Strategy | Rationale |
|:--|:--|:--|
| App shell (HTML) | Network-first | Always show latest version |
| Static assets (JS, CSS) | Cache-first | Immutable hashed filenames |
| Fonts | Cache-first | Rarely change |
| Images | Stale-while-revalidate | Show cached, update in background |
| API responses | Network-only | Must be fresh, auth-protected |

### 11.3 Offline Capabilities

| Feature | Offline Behavior |
|:--|:--|
| View cached contacts | ✅ Show last-fetched list (read-only) |
| View cached conversations | ✅ Show last messages |
| Compose message | ✅ Queue in local storage → send when online |
| Create contact | ✅ Queue locally → sync when online |
| Search | ❌ Requires API (fails gracefully) |
| Dashboard | ⚠️ Shows stale cached data with "Offline" badge |

---

## 12. Accessibility & i18n

### 12.1 Accessibility Standards (WCAG 2.1 AA)

| Requirement | Implementation |
|:--|:--|
| **Keyboard navigation** | All interactive elements focusable, skip links, focus traps in modals |
| **Screen reader** | Semantic HTML5, ARIA labels on icons, live regions for notifications |
| **Color contrast** | 4.5:1 for text, 3:1 for large text (checked with axe-core) |
| **Focus indicators** | Visible focus ring (2px solid, offset) on all interactive elements |
| **Reduced motion** | `prefers-reduced-motion` media query disables animations |
| **Form accessibility** | Labels linked to inputs, error messages with `aria-describedby`, required fields marked |

### 12.2 Keyboard Shortcuts

| Shortcut | Action | Scope |
|:--|:--|:--|
| `⌘K` / `Ctrl+K` | Open command palette (global search) | Global |
| `⌘/` / `Ctrl+/` | Open keyboard shortcuts help | Global |
| `N` | New (contact/deal/campaign depending on page) | Page |
| `E` | Edit current record | Detail page |
| `⌘Enter` | Submit form / Send message | Forms / Chat |
| `Esc` | Close modal / Deselect | Global |
| `J` / `K` | Navigate up/down in lists | List pages |
| `←` / `→` | Navigate pipeline stages | Deals page |

### 12.3 i18n Architecture

```typescript
// Currently English-only with i18n-ready structure
// Using next-intl (preparation for Hindi, Gujarati, Marathi)

// messages/en.json
{
  "contacts": {
    "title": "Contacts",
    "create": "New Contact",
    "empty": "No contacts yet. Import or create your first contact.",
    "status": {
      "LEAD": "Lead",
      "QUALIFIED": "Qualified",
      "CUSTOMER": "Customer"
    }
  }
}

// Future: messages/hi.json (Hindi)
{
  "contacts": {
    "title": "संपर्क",
    "create": "नया संपर्क",
    "empty": "अभी तक कोई संपर्क नहीं। अपना पहला संपर्क इम्पोर्ट करें या बनाएं।"
  }
}
```

---

## 📎 Appendix

### A. Frontend Statistics

| Metric | Count |
|:--|:--|
| Pages (routes) | **41** (+5 campaign journeys) |
| Components (estimated) | **127+** (+7 campaign journey components) |
| shadcn/ui base components | ~40 |
| Custom shared components | ~12 |
| Feature components | ~57 |
| TanStack Query hooks | 10 (+2 campaign journey hooks) |
| Zustand stores | 5 (+1 journey builder store) |
| Keyboard shortcuts | 8 |

### A.1 Campaign Journey Pages (Phase 10) 🆕

> **Source**: [26_Campaign_Orchestration_Feasibility.md](./26_Campaign_Orchestration_Feasibility.md)

| Route | Page | Description |
|:--|:--|:--|
| `/campaigns/journeys` | Journey List | Grid/list view of all campaign journeys, status badges |
| `/campaigns/journeys/new` | Create Journey | Visual flow canvas (extends workflow builder) |
| `/campaigns/journeys/:id` | Journey Detail | Stats, enrollment progress, per-node funnel |
| `/campaigns/journeys/:id/edit` | Journey Builder | React Flow canvas with campaign-specific nodes |
| `/campaigns/journeys/templates` | Journey Templates | Pre-built template gallery (23 Indian SMB templates) |

### A.2 Campaign Journey Components 🆕

| Component | Purpose |
|:--|:--|
| `journey-list.tsx` | Journey list with grid/list toggle, status filter |
| `journey-builder.tsx` | React Flow canvas with campaign-specific node palette |
| `journey-node-palette.tsx` | Draggable node palette (9 campaign node types) |
| `channel-send-node.tsx` | WA/IG/FB/Email send node with template picker |
| `journey-analytics.tsx` | Per-node funnel chart, enrollment stats |
| `journey-enrollment-table.tsx` | Enrollment list with current node, status |
| `journey-template-card.tsx` | Template preview card with one-click deploy |

### A.3 Campaign Journey Hooks & Stores 🆕

| Hook/Store | Type | Purpose |
|:--|:--|:--|
| `use-journeys.ts` | TanStack Query | CRUD, list, activate, pause, analytics |
| `use-journey-templates.ts` | TanStack Query | Template list, deploy |
| `journey-builder-store.ts` | Zustand | Canvas state, selected node, zoom, undo/redo |

### B. Cross-Reference

| This Document | Referenced By |
|:--|:--|
| Component hierarchy → | Sprint files (UI implementation) |
| Design tokens → | All UI work |
| State management → | API Design (data fetching patterns) |
| Routing → | PRD (page inventory) |
| PWA config → | Infrastructure Design (service worker hosting) |
| Accessibility → | Testing Strategy (a11y testing) |
| Campaign Journey UI → | 26_Campaign_Orchestration_Feasibility.md 🆕 |

---

> **Document Status**: Draft v1.0  
> **Interview Focal Points**: Component architecture decisions, state management strategy (4 categories), optimistic updates, rendering strategy selection, PWA trade-offs  
> **Feeds Into**: Sprint implementation files, Testing Strategy, Infrastructure Design
