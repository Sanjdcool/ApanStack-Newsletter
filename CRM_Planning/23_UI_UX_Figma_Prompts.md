# ApnaStack UI/UX — Figma AI Prompts & Reference Mockups

> **Purpose**: Ready-to-paste prompts for Figma's AI design feature to generate all key screens  
> **Design System**: Light theme primary (with dark mode toggle), Inter font, blue accents (#3b82f6)  
> **UI Reference**: `WA CRM frontend/` — working React 19 app with WhatsApp-style CRM components  
> **Aesthetic**: Clean, professional SaaS (Sell.Do / AiSensy inspired), light/airy with premium feel  
> **Total Planned Screens**: **95 unique pages** across 28 sprints

---

## Design Tokens (Set Up in Figma First)

```
Font: Inter (Google Fonts)

— Light Mode (Primary) —
Background: #ffffff (primary), #f9fafb (secondary), #f3f4f6 (tertiary)
Text: #111827 (primary), #6b7280 (secondary)
Border: #e5e7eb
Card Shadow: 0 1px 3px rgba(0,0,0,0.1)

— Dark Mode (Toggle) —
Background: #0a0a1a (primary), #111827 (secondary), #1f2937 (tertiary)
Text: #f9fafb (primary), #9ca3af (secondary)
Border: #374151

— Shared —
Primary Blue: #3b82f6
Success: #10b981, Warning: #f59e0b, Danger: #ef4444, Info: #6366f1
WhatsApp Green: #25D366
WhatsApp Sent Bubble: #dcf8c6 (light), #005c4b (dark)
WhatsApp Received Bubble: #f0f0f0 (light), #202c33 (dark)
Instagram Purple: #E1306C, Facebook Blue: #1877F2
Radius: 8px (cards), 6px (buttons), 4px (inputs)

— Layout —
Sidebar: 60px collapsed (icon-only, dark navy #0a0a1a)
Top Header: 56px height, full-width
Content: flex, responsive
```

---

## UI Reference: WA CRM Frontend

> The `WA CRM frontend/` folder contains a fully working React 19 + Vite app — the **primary UI reference** for WhatsApp CRM screens.

| Pattern | Implementation | Use In |
|---------|---------------|--------|
| Chat bubbles | Green sent (#dcf8c6), gray received (#f0f0f0) | Inbox, WhatsApp |
| Conversation list | Avatar + name + lead ID + preview + status icons | Inbox |
| Broadcast drawer | Template picker + CSV upload + preview | Campaigns |
| Message status | ✓ sent, ✓✓ delivered, ✓✓ blue read, ❗failed | Inbox |
| Header | Search bar + status toggle + notification bell | App Shell |
| Tour guide | Step-by-step UI walkthrough overlay | Onboarding |
| Welcome modal | First-time user experience | Onboarding |
| Trial activation | Subscription/trial flow modal | Billing |

---

## Complete Screen Inventory by Sprint — ALL 95 Pages

### Phase 0: Foundation (Sprint 01–02) — 9 pages

| # | Screen | Sprint | Route | Priority |
|---|--------|--------|-------|----------|
| 1 | App Shell (sidebar + topbar) | 01 | `/(dashboard)/layout` | 🔴 Must |
| 2 | Design System Preview | 01 | `/dev/design-system` | 🟡 Dev only |
| 3 | **Theme/Appearance Settings** | 01 | `/settings/appearance` | 🔴 Must |
| 4 | Login Page | 02 | `/login` | 🔴 Must |
| 5 | Signup / Register | 02 | `/register` | 🔴 Must |
| 6 | **Verify Email** | 02 | `/verify-email` | 🔴 Must |
| 7 | Forgot Password | 02 | `/forgot-password` | 🟡 Nice |
| 8 | **Reset Password** | 02 | `/reset-password` | 🟡 Nice |
| 9 | Organization Setup (onboarding) | 02 | `/onboarding` | 🔴 Must |
| 10 | Invite Members Page | 02 | `/settings/members` | 🟡 Nice |

### Phase 1: CRM MVP (Sprint 03–08) — 27 pages

| # | Screen | Sprint | Route | Priority |
|---|--------|--------|-------|----------|
| 11 | Contact List (table + filters) | 03 | `/contacts` | 🔴 Must |
| 12 | Contact Detail (360° profile) | 03 | `/contacts/:id` | 🔴 Must |
| 13 | Company List | 03 | `/companies` | 🔴 Must |
| 14 | Company Detail | 03 | `/companies/:id` | 🟡 Nice |
| 15 | Import Contacts (CSV wizard) | 03 | `/contacts/import` | 🟡 Nice |
| 16 | **Deal Pipeline Kanban** (default view) | 04 | `/deals` | 🔴 Must |
| 17 | Deal List (table view toggle) | 04 | `/deals?view=list` | 🔴 Must |
| 18 | Deal Detail Page | 04 | `/deals/:id` | 🔴 Must |
| 19 | Pipeline Settings | 04 | `/settings/pipeline` | 🟡 Nice |
| | _⚠️ No separate "Pipeline" sidebar item — Kanban is the default /deals view with toggle pills_ | | | |
| ~~20~~ | ~~Calendar View~~ | ~~05~~ | ~~`/calendar`~~ | _→ Moved to Campaign Hub "Calendar" tab (Sprint 11)_ |
| ~~21~~ | ~~Activity List~~ | ~~05~~ | ~~`/activities`~~ | _→ Moved to Campaign Hub "Activities" tab (Sprint 11)_ |
| 22 | **Today's Agenda Widget** | 05 | Dashboard widget | 🟡 Nice |
| 23 | **Timeline Component** | 05 | Reusable component | 🟡 Nice |
| ~~24~~ | ~~Email Inbox (threaded)~~ | ~~06~~ | ~~`/email`~~ | _→ Merged into Unified Inbox "Email" channel (Sprint 09)_ |
| 25 | Email Compose / Reply | 06 | `/inbox/compose` | 🔴 Must |
| 26 | **Email Thread View** | 06 | `/inbox/:threadId` | 🔴 Must |
| 27 | Email Account Settings | 06 | `/settings/email` | 🔴 Must |
| 28 | Email Templates | 06 | `/email/templates` | 🟡 Nice |
| 29 | **Workflow Automation List** | 07 | `/workflows` | 🔴 Must |
| 30 | **Visual Workflow Builder** | 07 | `/workflows/:id/edit` | 🔴 Must |
| 31 | **Workflow Execution Log** | 07 | `/workflows/:id/logs` | 🟡 Nice |
| 32 | **Dashboard (main)** | 08 | `/dashboard` | 🔴 Must |
| 33 | **Report List** | 08 | `/reports` | 🟡 Nice |
| 34 | **Report Builder** (drag-drop) | 08 | `/reports/new` | 🟡 Nice |
| 35 | **Report Viewer** | 08 | `/reports/:id` | 🟡 Nice |

### Phase 2: Social & Marketing (Sprint 09–12) — 22 pages

| # | Screen | Sprint | Route | Priority |
|---|--------|--------|-------|----------|
| 36 | **Unified Inbox** (3-panel, all channels) | 09 | `/inbox` | 🔴 Must |
| 37 | Conversation View (adapts per channel) | 09 | `/inbox/:id` | 🔴 Must |
| 38 | WhatsApp Template Manager | 09 | `/whatsapp/templates` | 🔴 Must |
| 39 | **Chatbot Flow Builder** (reactflow) | 09 | `/whatsapp/chatbot/:id` | 🔴 Must |
| 40 | WhatsApp Account Settings | 09 | `/settings/whatsapp` | 🔴 Must |
| 41 | **WA Pay — Payments Dashboard** | 09 | `/whatsapp/wa-pay` | 🔴 Must |
| 42 | **WA Pay — Order Message Setup** | 09 | `/whatsapp/wa-pay/setup` | 🔴 Must |
| 43 | **WA Pay — Gateway Settings** | 09 | `/whatsapp/wa-pay/settings` | 🔴 Must |
| ~~44~~ | ~~Unified Inbox Update (multi-channel)~~ | ~~10~~ | ~~`/inbox`~~ | _→ Already unified from Sprint 09_ |
| 45 | **Social Post Composer** | 10 | `/social/compose` | 🔴 Must |
| 46 | **Post Calendar** (schedule view) | 10 | `/social/calendar` | 🟡 Nice |
| 47 | **Media Library** | 10 | `/social/media` | 🟡 Nice |
| 48 | Social Platform Settings | 10 | `/settings/social` | 🔴 Must |
| 49 | **Campaign Hub** (tabs: Campaigns \| Calendar \| Activities) | 11 | `/campaigns` | 🔴 Must |
| 50 | **Campaign Builder Wizard** | 11 | `/campaigns/new` | 🔴 Must |
| 51 | **Campaign Detail / Analytics** | 11 | `/campaigns/:id` | 🔴 Must |
| 52 | **Audience List** | 11 | `/audiences` | 🟡 Nice |
| 53 | **Audience Builder** (segments) | 11 | `/audiences/new` | 🟡 Nice |
| 54 | **Conversation Analytics** | 12 | `/analytics/conversations` | 🔴 Must |
| 55 | **Social Media Analytics** | 12 | `/analytics/social` | 🔴 Must |
| 56 | **Campaign Analytics** | 12 | `/analytics/campaigns` | 🔴 Must |
| 57 | **Executive Summary Dashboard** | 12 | `/analytics/summary` | 🟡 Nice |
| 58 | **CSAT Score Dashboard** | 12 | `/analytics/csat` | 🟡 Nice |

### Phase 3: CRM + Social Bridge (Sprint 13–14) — 12 pages

| # | Screen | Sprint | Route | Priority |
|---|--------|--------|-------|----------|
| 59 | Unified Contact 360° (all channels) | 13 | `/contacts/:id` (enriched) | 🔴 Must |
| 60 | Lead Scoring Settings | 13 | `/settings/lead-scoring` | 🟡 Nice |
| 61 | **Web-to-Lead Form Builder** | 13 | `/forms/builder` | 🔴 Must |
| 62 | **Form List** | 13 | `/forms` | 🟡 Nice |
| 63 | **Notification Settings** | 13 | `/settings/notifications` | 🟡 Nice |
| 64 | **Hot Leads Widget** | 13 | Dashboard widget | 🟡 Nice |
| 65 | **AI Settings & Config** | 14 | `/settings/ai` | 🔴 Must |
| 66 | **AI Usage Dashboard** | 14 | `/settings/ai/usage` | 🟡 Nice |
| 67 | **Knowledge Base Editor** | 14 | `/settings/ai/knowledge` | 🟡 Nice |
| 68 | **Automation Template Marketplace** | 14 | `/workflows/templates` | 🟡 Nice |
| 69 | **Chatbot Analytics** | 14 | `/analytics/chatbot` | 🟡 Nice |
| 70 | Smart Reply Settings | 14 | `/settings/ai/smart-replies` | 🟡 Nice |

### Phase 4: Scale & Polish (Sprint 15–17) — 14 pages

| # | Screen | Sprint | Route | Priority |
|---|--------|--------|-------|----------|
| 71 | **API Keys List** | 15 | `/settings/api` | 🟡 Nice |
| 72 | **API Key Detail** | 15 | `/settings/api/:id` | 🟡 Nice |
| 73 | **API Documentation Viewer** | 15 | `/settings/api/docs` | 🟡 Nice |
| 74 | **Webhook List** | 15 | `/settings/webhooks` | 🟡 Nice |
| 75 | **Webhook Detail/Config** | 15 | `/settings/webhooks/:id` | 🟡 Nice |
| 76 | **App Marketplace** | 15 | `/marketplace` | 🟡 Nice |
| 77 | **App Detail Page** | 15 | `/marketplace/:id` | 🟡 Nice |
| 78 | **Installed Apps** | 15 | `/marketplace/installed` | 🟡 Nice |
| 79 | Billing / Subscription | 15 | `/settings/billing` | 🔴 Must |
| 80 | **Mobile PWA Layouts** (all key screens) | 16 | Responsive variants | 🔴 Must |
| 81 | **Mobile Bottom Navigation** | 16 | PWA shell | 🔴 Must |
| 82 | **Audit Log** | 17 | `/settings/audit-log` | 🟡 Nice |
| 83 | Security Settings (2FA, sessions) | 17 | `/settings/security` | 🟡 Nice |
| 84 | **Session Manager** | 17 | `/settings/security/sessions` | 🟡 Nice |

### Phase 6: AI Agents (Sprint 18–21) — 13 pages

| # | Screen | Sprint | Route | Priority |
|---|--------|--------|-------|----------|
| 85 | Knowledge Base Manager | 18 | `/settings/ai/knowledge` | 🔴 Must |
| 86 | AI Agent Config (support) | 19 | `/settings/ai/agents` | 🟡 Nice |
| 87 | **AI Reply Chips** (inline suggest) | 19 | Component in `/inbox` | 🟡 Nice |
| 88 | **AI Review Queue** | 19 | `/ai/review-queue` | 🟡 Nice |
| 89 | **KB Search Widget** | 19 | Component in sidebar | 🟡 Nice |
| 90 | **AI Approval Queue** | 20 | `/ai/approvals` | 🟡 Nice |
| 91 | **Follow-up Dashboard** | 20 | `/ai/follow-ups` | 🟡 Nice |
| 92 | **Agent Switcher** | 20 | Component in header | 🟡 Nice |
| 93 | **AI Agent Analytics Dashboard** | 21 | `/analytics/ai` | 🟡 Nice |
| 94 | **AI Cost View** | 21 | `/analytics/ai/costs` | 🟡 Nice |
| 95 | **AI Insights Widget** | 21 | Dashboard widget | 🟡 Nice |
| 96 | **Ask AI — Global CRM Assistant** ✨ | 21 | Global FAB + slide-in panel (every page) | 🔴 Must |
| 97 | **AI Onboarding Chat** | 21 | Onboarding modal | 🟡 Nice |

### Phase 7: SEO/AEO/GEO (Sprint 22–24) — 10 pages

| # | Screen | Sprint | Route | Priority |
|---|--------|--------|-------|----------|
| 98 | **SEO Dashboard** | 22 | `/seo/dashboard` | 🟡 Nice |
| 99 | **SEO Site Audit** | 22 | `/seo/audit` | 🟡 Nice |
| 100 | **Keyword Tracker** | 22 | `/seo/keywords` | 🟡 Nice |
| 101 | **Content Optimizer** | 22 | `/seo/content` | 🟡 Nice |
| 102 | **Schema Manager** (structured data) | 23 | `/seo/schemas` | 🟡 Nice |
| 103 | **FAQ Builder** (from chat data) | 23 | `/seo/faq` | 🟡 Nice |
| 104 | **Local SEO / Google Business** | 23 | `/seo/local` | 🟡 Nice |
| 105 | **GEO Engine Dashboard** | 24 | `/seo/geo` | 🟡 Nice |
| 106 | **AI Citation Monitor** | 24 | `/seo/geo/citations` | 🟡 Nice |
| 107 | **Unified SEO/AEO/GEO Dashboard** | 24 | `/seo/unified` | 🟡 Nice |

### Phase 8: AI Orchestration (Sprint 25–28) — 8 pages

| # | Screen | Sprint | Route | Priority |
|---|--------|--------|-------|----------|
| 108 | **Pipeline Definition List** | 26 | `/settings/ai/orchestration` | 🟡 Nice |
| 109 | **Pipeline Run History** | 26 | `/settings/ai/orchestration/runs` | 🟡 Nice |
| 110 | **Pipeline Run Detail** (step trace) | 26 | `/settings/ai/orchestration/runs/:id` | 🟡 Nice |
| 111 | **Visual Pipeline Builder** (drag-drop) | 28 | `/settings/ai/orchestration/builder` | 🟡 Nice |
| 112 | **Pipeline Template Marketplace** | 28 | `/settings/ai/orchestration/templates` | 🟡 Nice |
| 113 | **Orchestration Analytics Dashboard** | 28 | `/dashboard/ai/orchestration` | 🟡 Nice |
| 114 | **Orchestration Reports Config** | 28 | `/settings/ai/orchestration/reports` | 🟡 Nice |
| 115 | **Orchestration Settings** | 28 | `/settings/ai/orchestration/config` | 🟡 Nice |

### Phase 9: Automations Platform (Sprint 29–35) — 12 pages 🆕

| # | Screen | Sprint | Route | Priority |
|---|--------|--------|-------|----------|
| 116 | **Automations Dashboard** | 29 | `/automations` | 🔴 Must |
| 117 | **Workflows List** (grid + list) | 30 | `/automations/workflows` | 🔴 Must |
| 118 | **Create Workflow Modal** | 30 | Modal on `/automations/workflows` | 🔴 Must |
| 119 | **Templates Gallery** (category tabs) | 31 | `/automations/templates` | 🔴 Must |
| 120 | **Template Preview Overlay** | 31 | Modal on `/automations/templates` | 🟡 Nice |
| 121 | **Template Deploy Wizard** (3-step) | 31 | `/automations/templates/:id/deploy` | 🟡 Nice |
| 122 | **Enhanced Workflow Builder** (8+ nodes) | 32 | `/automations/workflows/:id/edit` | 🔴 Must |
| 123 | **Test Run Panel** | 32 | Panel in builder | 🟡 Nice |
| 124 | **Execution Analytics Dashboard** | 33 | `/automations/analytics` | 🟡 Nice |
| 125 | **Execution Logs** (drill-down) | 33 | `/automations/analytics/logs` | 🟡 Nice |
| 126 | **Automation Settings** (RBAC, globals) | 34 | `/automations/settings` | 🟡 Nice |
| 127 | **NL Workflow Builder** (AI beta) | 35 | Modal/panel in builder | 🟡 Nice |

### Phase 10: Campaign Journey Orchestration (Sprint 36–40) — 8 pages 🆕

> **Source**: [26_Campaign_Orchestration_Feasibility.md](./26_Campaign_Orchestration_Feasibility.md)

| # | Screen | Sprint | Route | Priority |
|---|--------|--------|-------|----------|
| 128 | **Journey List** (grid + filters) | 36 | `/campaigns/journeys` | 🔴 Must |
| 129 | **Journey Builder** (visual flow canvas) | 36 | `/campaigns/journeys/:id/edit` | 🔴 Must |
| 130 | **Journey Detail / Stats** | 36 | `/campaigns/journeys/:id` | 🔴 Must |
| 131 | **Channel Send Node Config** (WA+IG+FB+Email) | 37 | Panel in builder | 🔴 Must |
| 132 | **Journey Templates Gallery** (Indian SMB) | 39 | `/campaigns/journeys/templates` | 🔴 Must |
| 133 | **Journey Funnel Analytics** (per-node) | 38 | `/campaigns/journeys/:id/analytics` | 🟡 Nice |
| 134 | **Journey Enrollment Table** | 38 | Panel in journey detail | 🟡 Nice |
| 135 | **AI Smart Timing Config** | 39 | Panel in builder settings | 🟡 Nice |

---

## Summary

| Category | Screens | Must-Have | Nice-to-Have |
|----------|---------|-----------|-------------|
| Foundation & Auth (S01–02) | 10 | 5 | 5 |
| CRM MVP (S03–08) | 22 | 12 | 10 |
| Social & Marketing (S09–12) | 21 | 13 | 8 |
| CRM-Social Bridge (S13–14) | 12 | 3 | 9 |
| Scale & Polish (S15–17) | 14 | 3 | 11 |
| AI Agents (S18–21) | 13 | 1 | 12 |
| SEO/AEO/GEO (S22–24) | 10 | 0 | 10 |
| AI Orchestration (S25–28) | 8 | 0 | 8 |
| Automations Platform (S29–35) | 12 | 5 | 7 |
| Campaign Orchestration (S36–40) 🆕 | 8 | 5 | 3 |
| **TOTAL** | **130** | **47 Must** | **83 Nice** |

> Note: Some entries are reusable components/widgets (14 items), not full pages — bringing unique full pages to ~98.
> Calendar View & Activity List were consolidated into the **Campaign Hub** as tabs (Sprint 11) to reduce sidebar clutter.

---

## ApnaStack App Shell (All Screens)

> **Every screen** uses this shell. Generate this FIRST in Figma and reuse as a component.

### Figma AI Prompt:

```
Create a SaaS CRM app shell layout. LIGHT THEME (white background #ffffff, blue accent #3b82f6, Inter font).

TOP HEADER BAR (56px, full width):
- Left: "ApnaStack" logo with blue "A" icon
- Center: Global search bar with placeholder "Search anything..."
- Right: notification bell icon (with red dot), sun/moon theme toggle icon, user avatar dropdown

LEFT SIDEBAR (60px collapsed → 220px expanded, dark navy #0a0a1a, full height):
- Top: Blue "A" logo circle
- Icon navigation vertically stacked:
  - Dashboard (grid icon)
  - Contacts (people icon)
  - Deals (kanban columns icon)
  - Inbox (chat bubble icon) — unified: WhatsApp, Email, Instagram, Facebook
  - Campaigns (megaphone icon)
  - Flows (flow/bot icon) ← EXPANDABLE SECTION. When expanded (220px sidebar), shows sub-items:
    - 📐 Flow Builder (landing page with flow list + templates tab)
    - 📊 Global Attributes
    - 📦 Manage Catalogues
    - 🛒 Products
    - 🔗 Connect Catalogue
    - ⚡ Automations (CRM workflow automations)
  - Analytics (bar chart icon)
  - Settings (gear icon, pushed to bottom)
- Active item: white icon with blue left border indicator
- Inactive: gray (#9ca3af) icons, tooltip on hover
- Expandable section: clicking "Flows" expands sidebar to 220px showing sub-items with teal highlight on active sub-item

CONTENT AREA (remaining space, white background):
- Breadcrumb at top: "Dashboard / Overview"

Style: Clean white content, dark navy sidebar contrast, professional SaaS.
```

---

## Deal Pipeline Kanban (Sprint 04)

> **Ref**: Screenshot reference — 5-column Kanban with deal cards, drag-drop, INR values

### Figma AI Prompt:

```
Create a deal pipeline Kanban board for a SaaS CRM. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

APP SHELL: ApnaStack header + dark navy sidebar (60px), "Deals" active (kanban icon, white with blue left border). NO separate "Pipeline" sidebar item.

BREADCRUMB: "Deals > Sales Pipeline" (breadcrumb at top of content area)

TOP BAR:
- Left: "Sales Pipeline" title (bold, 24px)
- Right: "₹4.8Cr" total value (large, blue), "Total Value (30 Deals)" subtitle
- Row below:
  - "Main Pipeline ▾" dropdown (selects pipeline: Main Pipeline, Outbound, Partnership)
  - View toggle pills: "Kanban" (active/filled blue), "List" (outline/ghost), "Table" (outline/ghost) — NO "Dark" toggle here (theme is in App Shell top bar)
- Filters row (same line, right-aligned):
  - "👤 Owner ▾" — dropdown: shows team member list with checkboxes, multi-select, "Apply" button
  - "📅 Create Date ▾" — dropdown: date range picker (Today, Last 7 days, Last 30 days, Custom range with calendar)
  - "🏷 Tags ▾" — dropdown: tag list with checkboxes (Hot Lead, Enterprise, SMB, Partner), multi-select
  - "More Filters" — expands filter panel: Deal Value range (₹ min–max slider), Stage dropdown, Probability % range, Close Date range
  - Active filters show as removable pills below the filter row with "✕" to clear each

DEFAULT VIEW — KANBAN BOARD (5 columns, horizontal scroll on overflow):

Column 1 — "Lead":
- Header: "Lead" title, "(12 deals)" count, blue top border
- Stage value: "₹82.0L" bold
- 5-6 deal cards stacked vertically

Column 2 — "Qualified":
- Header: "Qualified", "(6 deals)", blue top border
- Stage value: "₹1.2Cr"
- 4 deal cards

Column 3 — "Proposal":
- Header: "Proposal", "(5 deals)", blue top border
- Stage value: "₹1.5Cr"
- 3-4 deal cards

Column 4 — "Negotiation":
- Header: "Negotiation", "(3 deals)", blue top border
- Stage value: "₹85.0L"
- 3 deal cards

Column 5 — "Won":
- Header: "Won", "(4 deals)", green top border
- Stage value: "₹40.0L"
- 3 deal cards

DEAL CARD (each, ~220px wide):
- Company name (bold, 14px): e.g. "Acme Corp"
- Deal value: "₹12,50,000" (16px, semi-bold)
- Bottom row: small avatar circle (28px) + owner name "Rahul Sharma", probability "40%" right-aligned
- Badge bottom-right: days in stage "3 days" (muted pill, small text)
- Card style: white card, 8px radius, subtle border, hover shadow

DRAG INTERACTION (show one card mid-drag):
- One card ("TechGlobal Solutions ₹5,20,000") shown tilted ~5° between Qualified and Proposal columns
- Blue glow/shadow underneath, semi-transparent drop zone highlight on target column

LIST VIEW (when "List" toggle selected):
- Same top bar, filters, and pipeline selector
- Content replaces Kanban with a sortable table:
  - Columns: Deal Name, Company, Value (₹), Stage (colored badge), Owner (avatar + name), Probability %, Close Date, Days in Stage
  - Rows grouped by stage with collapsible stage headers (e.g. "▼ Lead — 12 deals — ₹82.0L")
  - Each row: checkbox (left), deal name as link, inline "⋮" menu on hover (Edit, Move to Stage, Delete)
  - Sortable column headers (click to sort ↑↓)
  - Pagination: "Showing 1–20 of 30 deals", page numbers

TABLE VIEW (when "Table" toggle selected):
- Flat table (no stage grouping), compact rows
  - Columns: Checkbox, Deal Name, Company, Value (₹), Stage (pill badge), Owner, Probability, Close Date, Created Date, Tags, Actions (⋮)
  - Bulk actions bar (appears when checkboxes selected): "3 selected — Move to Stage ▾, Assign Owner ▾, Delete" 
  - Column visibility toggle (⚙ icon, right): checkboxes to show/hide columns
  - Export button: "↓ Export CSV"

BOTTOM LEFT:
- Blue pill button: "+ New Deal"
- Click opens slide-over modal (right drawer): Deal Name, Company (search/select), Value (₹), Pipeline, Stage, Owner, Close Date, Tags, Save/Cancel

Style: Clean white columns with subtle gray backgrounds (#f9fafb), blue top borders on column headers, cards have hover lift effect. Column totals in bold. Filter dropdowns have subtle shadow and border. Professional CRM feel with INR ₹ currency formatting.
```

### Dark Theme Variant:

```
Same Deal Pipeline Kanban. DARK THEME (background #0a0a1a, cards #1f2937, blue accent #3b82f6, Inter font).

Changes from light:
- Background: #0a0a1a, column bg: #111827, card bg: #1f2937
- Text: white primary, #9ca3af secondary
- Blue accents same, borders: #374151
- Drag card: blue glow (#3b82f6 at 30% opacity) shadow
- "Won" column header: green top border (#10b981)
- "New Deal" button: blue pill, white text, bottom-left

Everything else identical to light theme layout.
```

---

## Contact List + Detail Sidebar (Sprint 03)

> **Ref**: Generated mockup — data table with right-side preview panel  
> **Key Patterns**: Colored tag badges, avatar initials, inline preview sidebar, Indian contact data  
> **Design Decision**: Contact list uses a split layout — table on left (~70%), contact preview sidebar on right (~30%) that shows when a row is selected

### Prompt 1: Contact List with Preview Sidebar

```
Create a CRM contact list page with a right-side detail sidebar. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

APP SHELL: ApnaStack header + dark navy sidebar (60px), "Contacts" active (people icon, white with blue left border).

PAGE HEADER (flex between):
- Left: "Contacts (2,847)" title (bold, 24px), count in parentheses
- Right: Blue "+ Add Contact" button (filled, white text, 40px height)

FILTER ROW (below header, gray bg strip, 40px):
- Dropdown filters (outlined, 120px each): "Status ▾" | "Tags ▾" | "Owner ▾" | "Date Created ▾"
- Right: Search input "🔍 Search contacts..." (260px, gray border)

SPLIT LAYOUT:

LEFT PANEL (~70% width) — Data Table:
- Checkbox column (select all in header)
- Header row (light gray bg #f1f5f9, 12px uppercase labels):
  Name | Company | Email | Phone | Tags | Owner | Last Activity | Status
- 8 data rows with hover highlight (light blue bg):
  Row 1 (SELECTED, light blue bg):
    [AN avatar, blue bg] "Aarav Sharma" (bold) | TechNova India Pvt Ltd | aarav.sharma@technova.in | +91 98765 43210 | 🔵 Lead • 🔴 Important | [JS avatar] | 10 minutes ago | ● Active (green)
  Row 2:
    [PA avatar, purple bg] "Priya Agarwal" | Innovate Solutions | priya.agarwal@inn... | +91 99887... | 🟢 Customer • 🟣 Partner | [RM avatar] | Yesterday, 4:30 PM | ● Active
  Row 3:
    [KR avatar, amber bg] "Karan Reddy" | CloudNine Systems | karan.reddy@cloud... | +91 98123... | 🟡 Prospect | [AK avatar] | 3 days ago | ● Pending (amber)
  Row 4:
    [NP avatar, teal bg] "Neha Patel" | GlobalTech Ventures | neha.patel@global... | +91 97654... | ⚫ Inactive | [JS avatar] | 1 week ago | ● Inactive (gray)
  Row 5:
    [VK avatar, blue bg] "Vikram Khanna" | Sunrise Enterprises | vikram.khanna@sun... | +91 95432... | 🔵 Lead | [RM avatar] | 2 hours ago | ● Active
  Row 6:
    [SJ avatar, purple bg] "Sanya Jain" | DigitalEdge Solutions | sanya.jain@digit... | +91 81234... | 🟢 Customer | [AK avatar] | Yesterday, 10:00 AM | ● Active
  Row 7:
    [AR avatar, amber bg] "Amit Roy" | FutureTech Hub | amit.roy@futuretech... | +91 90876... | 🟡 Prospect • 🔴 Important | [JS avatar] | 4 days ago | ● Pending
  Row 8:
    [DS avatar, teal bg] "Divya Singh" | SmartData Analytics | divya.singh@smart... | +91 83210... | 🟣 Partner | [RM avatar] | 2 weeks ago | ● Active

TAG BADGES (colored pills, 24px height, 12px font):
  🔵 Lead = blue bg (#dbeafe), blue text (#1d4ed8)
  🟢 Customer = teal bg (#d1fae5), teal text (#065f46)
  🟣 Partner = purple bg (#ede9fe), purple text (#5b21b6)
  🟡 Prospect = amber bg (#fef3c7), amber text (#92400e)
  🔴 Important = red bg (#fee2e2), red text (#991b1b)
  ⚫ Inactive = gray bg (#f3f4f6), gray text (#4b5563)

OWNER AVATARS: Two-letter initials in colored circles (24px), tooltip with full name on hover.

PAGINATION (bottom of table):
- Left: "1–25 of 2,847" text (gray, 14px)
- Right: page buttons [1] (active/blue fill) [2] [3] [...] [114] [›] — rounded corners, 32px

RIGHT PANEL (~30% width, white bg, border-left, padding 24px) — Contact Preview:
- AVATAR: Large photo (80px circle) or initials avatar, centered
- Name: "Aarav Sharma" (20px bold, centered)
- Company: "TechNova India Pvt Ltd" (14px, gray, centered)
- Divider line
- CONTACT INFO (icon + label, 4 rows):
  ✉️ aarav.sharma@technova.in (blue link)
  📱 +91 98765 43210 (blue link)
  📍 Mumbai, India (gray text)
  🏷️ Lead, Important (colored tag pills)
- "Edit Contact" button (full width, blue outlined, 36px height)
- Divider line
- "Recent Activities" heading (bold, 14px)
  - ✉️ "Email Sent" — "Product Demo Follow-up" — Today, 10:45 AM (blue timeline dot)
  - 📞 "Call Logged" — "Discussed requirements" — Yesterday, 3:30 PM (green timeline dot)
  - 📅 "Meeting Scheduled" — "Quarterly Review" — Tomorrow, 11:00 AM (amber timeline dot)
  Timeline: vertical line connecting dots (2px, #e5e7eb)

Style: Clean data table. Indian names and contact data. Colored tag badges. AiSensy-style split preview panel. Professional CRM layout.
```

### Prompt 2: Contact Detail — Full 360° Profile Page

```
Create a full contact detail profile page for a CRM. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

APP SHELL: ApnaStack header + dark navy sidebar, "Contacts" active.

BREADCRUMB: "Contacts > Aarav Sharma" at top.

PROFILE HEADER (white card, full width, padding 24px):
- Left: Large avatar photo (96px circle), "● Active" green dot overlay
- Center:
  - Name: "Aarav Sharma" (24px bold) + 🔥 "Hot Lead" orange badge (if lead score > 80)
  - Company: "TechNova India Pvt Ltd — CTO" (16px, gray)
  - Tags: 🔵 Lead, 🔴 Important (colored pills)
  - Lead Score: ★★★★☆ (4/5 stars, orange) + "Score: 84/100" text
- Right: Action buttons row:
  - "📧 Send Email" (outlined blue)
  - "💬 WhatsApp" (outlined green)
  - "📞 Call" (outlined gray)
  - "✏️ Edit" (outlined blue)
  - "⋮ More" dropdown (outlined gray)

TWO-COLUMN LAYOUT below header:

LEFT COLUMN (60%):

CARD 1 — "Contact Information" (white card, border, 8px radius):
- 2-column grid inside:
  - Email: aarav.sharma@technova.in (blue link, copy icon)
  - Phone: +91 98765 43210 (blue link, copy icon, WhatsApp icon)
  - Mobile: +91 87654 32109 (blue link)
  - Location: Mumbai, Maharashtra, India
  - Source: "Website Form" (gray badge)
  - Created: "Feb 10, 2026" (gray)
  - Owner: [JS avatar] "Jatin Singh"
  - Last Contacted: "10 minutes ago"

CARD 2 — "Associated Deals" (white card, border):
- Table: Deal Name | Stage | Value | Close Date | Probability
  - "TechNova Enterprise License" | Negotiation (amber) | ₹8,50,000 | Mar 15, 2026 | 75%
  - "Annual Support Contract" | Proposal (blue) | ₹2,40,000 | Apr 01, 2026 | 50%
- Bottom: "+ Associate Deal" teal link

CARD 3 — "Custom Fields" (white card, border):
- 2-column grid: Industry: IT Services | Company Size: 50-200 | Revenue: ₹5Cr+ | Decision Maker: Yes ✅

RIGHT COLUMN (40%):

CARD 4 — "Activity Timeline" (white card, border, scrollable):
- Filter pills: All (active), Emails, Calls, Meetings, Notes, WhatsApp
- Vertical timeline (left border, colored dots):
  🟢 Today, 10:45 AM — "Email Sent: Product Demo Follow-up" — body preview snippet, "View →" link
  🔵 Yesterday, 3:30 PM — "Call Logged: Discussed requirements" — 12 min duration, "Call Notes →" link
  🟡 Tomorrow, 11:00 AM — "Meeting Scheduled: Quarterly Review" — Google Meet link, 2 attendees
  🟢 Feb 12, 2:00 PM — "WhatsApp: Sent pricing PDF" — attachment icon, "View Chat →"
  🔴 Feb 10, 9:30 AM — "Note Added: Interested in enterprise plan, needs custom integration"
  📩 Feb 08, 4:15 PM — "Email Received: RE: Product Inquiry" — from aarav.sharma@...

CARD 5 — "Notes" (white card, border):
- Rich text input: "Add a note..." (placeholder, expandable textarea)
- 2 previous notes with timestamp, author avatar, text content

Style: 360° contact profile. Indian pricing format. Clean card-based layout. Activity timeline with colored dots per channel. Professional CRM.
```

### Contact List — Dark Theme Variant

```
Same contact list + sidebar layout. DARK THEME (bg #0f172a, card bg #1e293b, border #334155, Inter font):

- Table: dark card bg (#1e293b), header row #0f172a, text #f1f5f9, secondary #94a3b8
- Tag badges: darker tones — Lead: bg #1e3a5f, text #60a5fa | Customer: bg #064e3b, text #34d399 | Prospect: bg #78350f, text #fbbf24 | Important: bg #7f1d1d, text #fca5a5 | Inactive: bg #374151, text #9ca3af | Partner: bg #4c1d95, text #a78bfa
- Selected row: bg #1e3b5f (darker blue)
- Right sidebar: bg #1e293b, avatar same, text white/gray
- Active status dots: same green (#10b981), amber (#f59e0b), gray (#6b7280)
- Pagination: active page btn blue fill, others outlined #374151

Everything else identical to light theme layout.
```

## Unified Inbox — Multi-Channel 3-Panel (Sprint 09)

> **Design Decision**: ONE Inbox for ALL channels — no separate Email or WhatsApp views.
> Messages from WhatsApp, Email, Instagram, and Facebook appear in a single conversation list.
> The chat panel adapts its styling based on the active channel.

> **Ref**: `WA CRM frontend/` — ChatWindow.tsx, ConversationList.tsx

### Figma AI Prompt:

```
Create a unified multi-channel CRM inbox. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

APP SHELL:
- Top: "ApnaStack" logo, global search, bell, theme toggle, avatar
- Left sidebar (60px, dark navy): Dashboard, Contacts, Deals, Inbox (ACTIVE), Campaigns, Flows, Analytics, Settings

THREE-PANEL LAYOUT:

LEFT (260px) — Conversation List:
- Top row: "Inbox" title (bold, 18px), "⋮" menu icon right
- Row 2: Search bar "Search conversations..." (full width, 36px height)
- Row 3 (inline controls): Channel dropdown + action buttons on same row:
  - Left: Dropdown selector (140px, 32px height): "📱 All Channels ▾" — default shows all. Dropdown options: "All Channels", "💬 WhatsApp", "✉️ Email", "📸 Instagram", "📘 Facebook". Selected channel shows its icon + name.
  - Right: blue "+" icon button (New Chat) + green "📡" icon button (Broadcast) — both 32px square, compact
- Conversation list (starts immediately below, maximum vertical space):
  - Item 1: small channel icon (16px, green WA circle) + avatar (36px) + "Rahul Verma" bold + "(ABC Corp)" muted + "Can we schedule the demo..." preview + "10:45 AM" timestamp + unread badge (2, blue circle)
  - Item 2: small channel icon (16px, blue email) + avatar + "Priya Patel" + "(TechSolutions)" + "Re: Product Pricing..." + "Yesterday" + unread (1)
  - Item 3: small channel icon (16px, pink IG) + avatar + "@design_studio_india" + "Love the new features!..." + "2 days ago"
  - Item 4: small channel icon (WA) + avatar + "Amit Singh" + "(Global Exports)" + "Sounds good, send over..." + "Oct 25"
  - Item 5: small channel icon (Email) + avatar + "Rajesh Kumar" + "(Finance Group)" + "Invoice 84321 Payment..." + "Oct 24"
  - Active conversation: blue left border (3px) highlight + light blue background tint
- Each item: 64px height, channel icon (left edge), avatar, name + company, one-line preview, timestamp right-aligned
- Bottom: logged-in agent avatar + name "Aditi Sharma" + green online dot

MIDDLE (flex) — Conversation Panel:
- Header: avatar + "Rahul Dixit" bold + "Lead #9941" blue badge pill + "+91 98765 43210" subtitle + green "● Active" status dot, right: 📞 call icon button + "⋮" menu
- Chat area (adapts per channel):
  FOR WHATSAPP conversations:
  - Received messages: gray bubbles (#f0f0f0) left-aligned with name + timestamp
  - Sent messages: green bubbles (#dcf8c6) right-aligned with agent name + timestamp + status ✓✓
  - Template cards, images, document attachments supported
  FOR EMAIL conversations:
  - Threaded email view: each email as expandable card with From, To, Subject, body
  - Reply/Forward/Reply All buttons
  FOR INSTAGRAM conversations:
  - DM-style bubbles with Instagram styling (blue sent, white received)
- Typing indicator: "Rahul Dixit is typing..."
- Input area: 📎 attachment, 😊 emoji, 📋 template picker, text field "Type a message...", blue "Send ➤" button
- Input adapts per channel: WhatsApp shows template button, Email shows subject field + rich text toolbar, Instagram shows media button

RIGHT (280px) — CRM Context Panel:
- CRM Quick Actions (3 prominent buttons, full width, stacked vertically):
  - "₹ Create Deal" — orange/amber filled button (#f59e0b), white text, bold, 40px height
  - "📅 Schedule Activity" — white outline button with calendar icon, 36px height
  - "📝 Add Note" — white outline button with note icon, 36px height

- Tags section:
  - Row of pill badges: "Interested" (blue outline pill), "Mumbai" (blue outline pill)
  - Extra tag: "Budget: High" (blue outline pill)

- Lead Score section:
  - Label: "Lead Score" (bold, 14px), right-aligned: 4 orange stars + 1 gray star (★★★★☆)
  - Score bar: orange/amber gradient progress bar at 80%, "80/100 - High Priority" text below

- Activity Timeline section:
  - Label: "Activity Timeline" (bold, 14px)
  - Item 1: 💬 green WhatsApp icon + "Sent product catalog via WhatsApp" + "2 hours ago" (muted)
  - Item 2: 📞 blue phone icon + "Outbound call - 5 mins" + "Yesterday" (muted)
  - Item 3: 📋 orange deal icon + "Interested in Enterprise plan, budget ₹8L/yr" + "2 days ago" (muted)
  - Each item: left icon (channel-colored), description text, timestamp right-aligned
  - Vertical timeline line connecting the icons

- Contact Details Card (after Activity Timeline):
  - White card with border (#e5e7eb), 8px radius, 16px padding
  - Centered: large avatar circle (64px) with initials "RD" on colored background (#3b82f6)
  - Name: "Rahul Dixit" (bold, 16px, centered)
  - Lead number: "Lead #9941" (gray, 12px, centered)
  - 🔥 "Hot Lead" badge (red-50 background #fef2f2, red text #ef4444, small pill) — only shows when lead score ≥ 80
  - Border-top separator (#e5e7eb)
  - Contact info (left-aligned, icon + text, 12px gap):
    - 📞 gray phone icon + "+91 98765 43210"
    - ✉️ gray email icon + "rahul.dixit@email.com"
    - 📍 gray location icon + "Mumbai"

- Bottom-right corner: Blue floating action button (FAB) with sparkle ✨ icon (AI assistant trigger)

Style: Clean white panels, channel-colored icons in conversation list (green=WhatsApp, blue=Email, pink=Instagram). Active conversation has blue left border. CRM context panel has subtle gray background (#f9fafb). Lead score uses orange/amber accent. Contact card uses white bg on gray panel for visual separation. Professional general CRM feel with Indian business demo data.
```

---

## CRM Context Panel — Inbox Right Sidebar (Sprint 09)

> **Design Decision**: When a conversation is selected in the Unified Inbox, the right panel shows
> CRM actions, lead scoring, tags, and activity timeline — so agents never leave the inbox to update CRM.
>
> **Ref**: Uploaded WhatsApp CRM screenshot — `uploaded_media_1771133675644.png`

### Figma AI Prompt:

```
Create a CRM context panel (right sidebar of a messaging inbox). LIGHT THEME (white bg #f9fafb, blue accent #3b82f6, Inter font). Panel width: 280px, full height, subtle left border (#e5e7eb).

TOP SECTION — CRM Quick Actions (stacked vertically, 12px gap):
- "₹ Create Deal" — ORANGE filled button (#f59e0b), white bold text, full width, 42px height, 8px radius, hover: darker orange
- "📅 Schedule Activity" — white outlined button, gray border, calendar icon left, 38px height
- "📝 Add Note" — white outlined button, gray border, note icon left, 38px height

DIVIDER: thin gray line (#e5e7eb), 16px vertical margin

TAGS SECTION:
- Label: "Tags" (12px, semibold, #6b7280)
- Row of pill badges (horizontal wrap): "Interested" (blue outline, #3b82f6 border, blue text), "Mumbai" (blue outline), "Budget: High" (blue outline)

DIVIDER

LEAD SCORE SECTION:
- Row: "Lead Score" label (14px, bold, #111827) + right-aligned: 4 filled orange stars ★★★★ + 1 gray star ☆ (#f59e0b for filled, #d1d5db for empty)
- Below stars: progress bar (full width, 8px height, rounded, background #e5e7eb, fill #f59e0b at 80%)
- Below bar: "80/100 - High Priority" text (12px, #6b7280)

DIVIDER

ACTIVITY TIMELINE SECTION:
- Label: "Activity Timeline" (14px, bold, #111827)
- Vertical timeline (2px gray line connecting icons on the left):
  - Item 1: Green circle (💬 WhatsApp icon) + "Sent product catalog via WhatsApp" (13px, #374151) + "2 hours ago" right-aligned (#9ca3af, 11px)
  - Item 2: Blue circle (📞 phone icon) + "Outbound call - 5 mins" + "Yesterday"
  - Item 3: Orange circle (📋 deal icon) + "Interested in Enterprise plan, budget ₹8L/yr" + "2 days ago"
  - Each item: 32px icon circle on left, text + timestamp on right, 16px vertical gap between items

DIVIDER

CONTACT DETAILS CARD (white card on gray panel bg):
- Card: white background (#ffffff), 1px border (#e5e7eb), 8px radius, 16px padding
- Centered avatar: 64px circle, colored background (#3b82f6), white initials "RD" (24px, bold)
- Below avatar: "Rahul Dixit" (bold, 16px, #111827, centered)
- Below name: "Lead #9941" (12px, #6b7280, centered)
- Conditional badge: 🔥 "Hot Lead" pill (background #fef2f2, text #ef4444, 11px, centered) — only visible when lead score ≥ 80
- Border-top separator (1px, #e5e7eb, 12px vertical margin)
- Contact info rows (left-aligned, 8px vertical gap):
  - 📞 gray icon (#9ca3af) + 12px gap + "+91 98765 43210" (13px, #374151)
  - ✉️ gray icon + 12px gap + "rahul.dixit@email.com"
  - 📍 gray icon + 12px gap + "Mumbai"

BOTTOM-RIGHT CORNER:
- Blue floating action button (48px circle, #3b82f6, white sparkle ✨ icon inside), positioned fixed at bottom-right with 16px margin, subtle shadow

Style: Light gray panel background (#f9fafb), clean sections with dividers. Orange/amber accent for Lead Score and Create Deal. Activity timeline uses channel-colored circles. Contact card is white on gray panel for contrast. Professional general CRM demo data (industry-agnostic).
```

### Dark Theme Variant:

```
Same CRM Context Panel. DARK THEME (background #111827, card sections #1f2937, borders #374151).

Changes from light:
- Panel bg: #111827, section bg: transparent
- Text: white primary (#f9fafb), gray secondary (#9ca3af)
- "₹ Create Deal" button: same orange (#f59e0b), white text
- Outline buttons: border #4b5563, text #d1d5db
- Tag pills: blue border on dark, blue text
- Lead Score stars: same orange, empty star: #4b5563
- Progress bar bg: #374151, fill: #f59e0b
- Timeline line: #374151, timeline circles: same channel colors
- Contact card: bg #1f2937, border #374151, avatar same blue, text white/gray
- "Hot Lead" badge: bg #7f1d1d (dark red), text #fca5a5 (light red)
- FAB: same blue #3b82f6, white sparkle

Everything else identical to light theme layout.
```

---

## WhatsApp Catalog Management (Sprint 09C)

> **Ref**: `Analysis/aisensy_flow_builder_live_analysis_feb15.md` + AiSensy catalog screenshots  
> **Industry Data**: 40M monthly catalog interactions, 45-60% WA Commerce conversion in India  
> **AiSensy Key Patterns**: Quick Guide at top, data tables, Sync button (teal), Facebook OAuth connect wizard

### Prompt 1: Manage Catalogues Page

```
Create a "Manage Catalogues" page for a WhatsApp CRM platform. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

APP SHELL: ApnaStack dark navy sidebar (Flows section expanded: Flow Builder, Global Attributes, "Manage Catalogues" (ACTIVE, highlighted teal), Products, Connect Catalogue, Automations), top header bar.

PAGE HEADER: "Manage Catalogues" title (20px bold, left aligned).

QUICK GUIDE SECTION (white card, subtle border, 16px padding, at top):
- Title: "Quick Guide" (16px bold)
- Subtitle: "You can connect with Facebook to fetch catalogue and manage it from our platform. Here we show only those catalogues which have more than one product."
- Two help links side by side:
  - 📘 "How to create a catalogue in Commerce Manager?" (teal link)
  - 📘 "How to manage your Meta catalogue with Shopify?" (teal link)

SEARCH + SYNC ROW (below Quick Guide, flex between):
- Left: Search input "Search by catalogue name" (360px, gray border, search icon)
- Right: Teal "🔄 Sync" button (filled, white text, 36px height)

DATA TABLE (full width, white bg, subtle header):
- Header row (light gray bg #f9fafb): Name | Catalogue Id | Type | Product Count | Status
- 3 example rows:
  - Row 1: "Summer Collection 2026" | "1234567890" | "Product" | 48 | ✅ SYNCED (green badge)
  - Row 2: "Electronics Store" | "0987654321" | "Product" | 156 | ✅ SYNCED (green badge)
  - Row 3: "Festive Offers" | "5678901234" | "Product" | 22 | 🔄 SYNCING (amber badge)
- Each row hoverable (light blue bg on hover)

EMPTY STATE VARIANT: If no catalogs, show centered text: "Connect and Setup Meta Catalogue Account to continue! →" (teal text, clickable link, arrow icon). Icon above: 📦 large (64px, gray).

Style: Clean data management page. Minimal, professional. AiSensy-inspired layout.
```

### Prompt 2: Products Browsing Page

```
Create a "Products" page for a WhatsApp CRM catalog manager. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

APP SHELL: Same sidebar as Manage Catalogues, but "Products" is active (highlighted teal).

PAGE HEADER: "Products" title (20px bold).

QUICK GUIDE SECTION (same design as Manage Catalogues page — white card, help links).

SEARCH + SYNC ROW:
- Left: Search input "Search by product name" (360px)
- Right: Teal "🔄 Sync" button

DATA TABLE (full width):
- Header: Product | Status | Price | Created At | Action
- 6 example rows with product images (40×40px thumbnails, rounded 4px):
  - Row 1: [📱 iPhone 15 image] "iPhone 15 Pro Max" | ✅ Active (green) | ₹1,34,900 | Feb 10, 2026 | [👁️ View] [📤 Send]
  - Row 2: [👔 Shirt image] "Premium Cotton Shirt" | ✅ Active (green) | ₹1,299 | Feb 08, 2026 | [👁️ View] [📤 Send]
  - Row 3: [🎧 Headphones image] "Wireless ANC Earbuds" | ⏳ Pending (amber) | ₹4,999 | Feb 05, 2026 | [👁️ View] [📤 Send]
  - Row 4: [🍫 Chocolate image] "Artisan Chocolate Box" | ✅ Active (green) | ₹899 | Jan 28, 2026 | [👁️ View] [📤 Send]
  - Row 5: [👟 Shoes image] "Running Shoes Pro" | ❌ Rejected (red) | ₹6,499 | Jan 25, 2026 | [👁️ View] [📤 Send]
  - Row 6: [🧴 Skincare image] "Vitamin C Serum" | ✅ Active (green) | ₹549 | Jan 20, 2026 | [👁️ View] [📤 Send]
- Pagination: "Showing 1-6 of 48 products" + page controls (« 1 2 3 4 ... 8 »)

PRODUCT DETAIL DRAWER (right side, 400px, show as open overlay for Row 1):
- Product image (large, 360×240px)
- Name: "iPhone 15 Pro Max" (18px bold)
- Price: "₹1,34,900" (24px, teal bold)
- Status: "✅ Active" green badge
- Description: "Natural Titanium, 256GB, A17 Pro chip..." (14px gray)
- Retailer ID: "SKU-IP15PM-256"
- Category: "Electronics > Smartphones"
- Link: "https://store.example.com/iphone-15" (teal, truncated)
- Bottom: Blue "📤 Send as Single Product" full-width button

Style: Clean product browsing. Indian pricing format (₹ with comma separators). Professional data table.
```

### Prompt 3: Connect Catalogue Wizard

```
Create a "Connect Catalogue" page for a WhatsApp CRM platform. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

APP SHELL: Same sidebar, "Connect Catalogue" active (highlighted teal).

PAGE HEADER: "Connect Catalogue" title (20px bold).

QUICK GUIDE SECTION (same reusable component — white card with help links).

WIZARD CONTENT (white card, centered, 680px max-width, subtle shadow):

STEP 1 — Connect Facebook:
- Left label: "Connect your facebook account" (16px, dark)
- Subtitle: "Allow ApnaStack to fetch catalogues and products from Facebook." (14px gray)
- Right side: Status badge "PENDING" (amber text, caps, 16px bold) when not connected
  OR "CONNECTED" (green text, caps, 16px bold) + ✅ icon when connected
- Below status: Outlined button "Connect" (teal border, teal text, 36px height)
  OR "Disconnect" (red border, red text) when connected

STEP 2 — Choose Catalogue (disabled/gray if Step 1 not complete):
- Left label: "Choose your facebook catalogue" (16px)
- Right: Dropdown select "Choose your catalogue ▼" (280px, gray border)
  When expanded: shows 3 options: "Summer Collection (48 products)", "Electronics Store (156 products)", "Festive Offers (22 products)"

STEP 3 — Display Settings (disabled/gray if Step 2 not complete):
- Left label: "Display catalogue on Business profile" (16px bold)
- Subtitle: "Enable to showcase the product catalogue on the business profile to end users." (14px gray)
- Right: Toggle switch (36px, teal when on)
- Below: WhatsApp Business Profile preview mockup (200×360px, simulated phone):
  - Time "12:25" at top
  - "Your Brand Name ✅" with green verified badge
  - Business profile icons (📞 call, 🛒 shop, ⋮ more)
  - Show catalog icon highlighted in teal

BOTTOM: Full-width teal "Save & Continue" button (disabled until all steps complete).

Style: Step-by-step wizard. Clean, professional. Progressive disclosure — later steps grayed out until prerequisites met. AiSensy-inspired layout.
```

### Prompt 4: Catalog Message Composer (Inbox)

```
Create a catalog message composer modal for a WhatsApp Inbox. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

MODAL (640px wide, white bg, 12px radius, shadow-xl, centered overlay on dark backdrop):

HEADER: "📦 Send Catalog Message" title (18px bold) + ✕ close button (top right)

TAB BAR (3 tabs, full width, border-bottom):
- Tab 1: "📦 Single Product" (ACTIVE — teal border-bottom, teal text)
- Tab 2: "📦📦 Multi Product"
- Tab 3: "📋 Full Catalog"

TAB 1 CONTENT — Single Product:
- PRODUCT PICKER:
  - Search: "Search products..." input (full width, search icon)
  - Grid of product cards (2 columns, 4 visible):
    Card layout: [40px image] + product name + "₹price" + radio button
    Selected card: Blue border, checkmark
    Example cards: iPhone 15 (₹1,34,900) ✅ selected, Cotton Shirt (₹1,299), Earbuds (₹4,999), Chocolate Box (₹899)
- MESSAGE FIELDS:
  - "Body text" textarea: "Check out this product! 🛒" (120px height)
  - "Footer text" input: "Powered by ApnaStack" (optional, lighter)

TAB 2 CONTENT — Multi Product (show as alternative):
- SECTION BUILDER:
  - Section 1: "🔥 Best Sellers" (editable title) — 3 product chips (draggable)
  - Section 2: "🆕 New Arrivals" (editable title) — 2 product chips
  - "+ Add Section" link (teal)
  - Each product chip: [mini image] + name + ₹price + ✕ remove
- HEADER: "Browse our collection" text input
- BODY: "Find your perfect product!" textarea

TAB 3 — Full Catalog:
- Simple form: Body text + Footer text
- "Featured product" dropdown to select thumbnail product
- Preview shows WhatsApp catalog card

PREVIEW PANEL (right side, 280px, WhatsApp-style):
- Simulated WhatsApp message bubble (green, outgoing):
  - Product image (200px height)
  - Product name bold
  - "₹1,34,900" price
  - "View" CTA button (teal)
  - Body text below
  - Footer in lighter gray

BOTTOM: "Cancel" ghost button + "📤 Send" teal filled button.

Style: Clean modal, WhatsApp-accurate preview. Product picker with visual cards. Indian pricing.
```

---

## Chatbot Flow Builder (Sprint 09B)

> **Ref**: `Analysis/aisensy_flow_builder_reference.md` + Live AiSensy analysis (Feb 2026)  
> **Gap Analysis**: Static CSS mockup → full React Flow canvas (Option C Hybrid approach)  
> **AiSensy Key Patterns**: Inline node editing, 2-column sidebar grid, AI prompt bar (center toolbar), teal/green accent  
> **Page Hierarchy**: Flows sidebar → Flow Builder (landing page) → Click a flow → Flow Editor (canvas)

### Prompt 0: Flow Builder Landing Page (Flow List + Templates Tab)

```
Create a Flow Builder landing page for a WhatsApp CRM. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

APP SHELL: ApnaStack dark navy sidebar (Flows section expanded: "Flow Builder" ACTIVE with teal highlight, Global Attributes, Manage Catalogues, Products, Connect Catalogue, Automations), top header bar.

PAGE HEADER: "Flow Builder" title (20px bold).

PROMO BANNER (full width, gradient orange-amber bg, 72px height, 8px radius):
- Left: 📈 icon (white circle bg) + "Launch your Ad campaign today" (white, bold) + "₹500 Free Ad Credits" (yellow badge)
- Subtitle: "Quick setup • Smart targeting • AI optimisation" (white, 13px)
- Right: "Create Ad Now →" button (orange filled, white text, 36px height)

QUICK GUIDE SECTION (white card, subtle border, padding 16px):
- Title: "Quick Guide" (16px bold)
- Subtitle: "You can connect with Facebook to fetch catalogue and manage it from our platform."
- Help links: 📘 "How to create a catalogue in Commerce Manager?" | 📘 "How to manage your Meta catalogue with Shopify?"

QUOTA BAR (amber/gold bg #fef3c7, 56px, 8px radius, full width, padding 16px):
- Left: "Total Quota" label (bold) + large "5" (24px bold) + "Flows" (14px)
- Right: "Purchase more flows" button (outlined, dark text, 36px)

SEARCH + ACTION ROW (flex between):
- Left: Search input "Search by flow name" (360px, gray border)
- Right: Teal "+ Create Flow" button (filled, white text, 40px height)

TAB BAR (2 tabs, border-bottom):
- Tab 1: "○ Your Flows" (ACTIVE — teal text, teal border-bottom, bold)
- Tab 2: "○ Templates" + green "NEW" badge pill

FLOW DATA TABLE ("Your Flows" tab active):
- Header row (light gray bg): Flow Name | Created By | Status | Actions
- 5 data rows:
  Row 1: "🤖 Product Inquiry Bot" | [JS avatar] Jatin Singh | ● Active (green toggle) | [✏️ Edit] [📋 Duplicate] [🗑️ Delete]
  Row 2: "📞 Support Triage" | [RM avatar] Riya Mehta | ○ Inactive (gray toggle) | [✏️ Edit] [📋 Duplicate] [🗑️ Delete]
  Row 3: "📦 Order Tracking API" | [JS avatar] Jatin Singh | ● Active (green toggle) | [✏️ Edit] [📋 Duplicate] [🗑️ Delete]
  Row 4: "👨‍⚕️ Doctor Appointment" | [AK avatar] Ankit Kumar | ○ Inactive (gray toggle) | [✏️ Edit] [📋 Duplicate] [🗑️ Delete]
  Row 5: "🏪 Kirana Order Bot" | [RM avatar] Riya Mehta | ● Active (green toggle) | [✏️ Edit] [📋 Duplicate] [🗑️ Delete]
- Status toggle: green = active, gray = inactive (can toggle inline)
- Actions: icon buttons with tooltip on hover

PAGINATION: "1-5 of 5" + page controls (left-aligned)

TEMPLATES TAB (show as secondary state / separate frame):
- When "Templates" tab is selected, show the template gallery INLINE (not as modal):
  - Category filter chips (horizontal scroll): ALL | Ecommerce | Healthcare | HR | Food & Bev | etc.
  - 3-column template card grid (same design as Template Gallery Prompt 5 with badges, metrics, Flow Preview/Live Demo buttons)
  - All 21 templates visible with scrolling
  - Footer: "21 templates available • 8 with API integration"

Style: Clean landing page. AiSensy-inspired layout with Quick Guide, quota bar, and tabbed flow list. Professional CRM.
```

### Prompt 1: Flow Builder Canvas — Editor View (Opened from Landing Page)

```
Create a visual chatbot flow builder canvas. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

APP SHELL: ApnaStack dark navy sidebar (Flows section expanded, Flow Builder active — this is the EDITOR view, opened by clicking a flow from the Flow Builder landing page), top header bar.

TOOLBAR (full width, white bg, border-bottom, 56px height):
- Left: "←" back arrow + "Product Inquiry Bot" editable flow name (bold, 16px) + ✏️ edit icon
- Center: ✨ sparkle icon + text input "Describe your chatbot flow..." (400px wide, gray bg, 36px) + green "Generate flow with AI" button
- Right: "📜 Previous Prompts" link, "⚠️ Fallback & Intents" button (ghost), toggle "Inactive" ↔ "Active" (green when active), blue "Save Changes" button

LEFT SIDEBAR (240px, white bg, border-right):
- Title: "Message types" (bold, 14px), collapse ">" arrow
- 2-COLUMN GRID of node cards (each ~100px, white bg, border, icon + label):
  Row 1: 💬 Text Buttons, 🖼️ Media Buttons
  Row 2: 📋 List, 📝 WhatsApp Forms
  Row 3: 🛍️ Catalogue Message, 📦 Single Product
  Row 4: 📦📦 Multi Product, 📄 Template
- SECTION "Actions" (separate heading):
  Row 1: 🙋 Request Intervention, 📊 Meta Conversions API
  Row 2: ⚡ Condition, 🔗 Connect Flow
  Row 3: 📍 Ask Address, 📍 Ask Location
  Row 4: ❓ Ask Question, 📎 Ask Media
  Row 5: ✏️ Set Attribute, 🏷️ Add Tag
  Row 6: 🌐 API Request 5/5
- SECTION "Integrations" (bottom):
  📊 EasyInsights

CANVAS (remaining space, light gray bg #fafafa, dot grid pattern 20px spacing):
- Green "🟢 Flow Start" node (position left) → connected to
- Blue "💬 Welcome Message" node (shows: "Hey! 👋 Welcome to our store!" text, 3 buttons: "🛒 Shop", "📞 Support", "ℹ️ About") → branches to:
  - Blue "💬 Product Catalog" node (top branch)
  - Yellow "❓ Ask Question" node (middle: "What issue are you facing?")
  - Orange "🙋 Human Handoff" node (bottom)
- Connection lines: smooth bezier curves, gray-green #38b2ac, animated dash on hover
- Each node: 280px wide, white bg, 8px radius, subtle shadow, colored left border (4px)

BOTTOM-RIGHT: Minimap (120×80px, semi-transparent), zoom controls (+/−/fit)
TOP-RIGHT: "Inactive ○ Active" toggle switch

Style: Clean infinite canvas feel. AiSensy-inspired 2-column sidebar grid. Teal/green accent for connections.
```

### Prompt 2: Flow Start Node (Expanded Config)

```
Create an expanded Flow Start node for a chatbot flow builder. LIGHT THEME (white bg, Inter font).

NODE (320px wide, white bg, green left border 4px #22c55e, 8px radius, shadow-md):

HEADER: Green bar (40px) with ⚙️ icon + "Flow Start" label (white text, bold)

BODY (padding 16px):
KEYWORDS SECTION:
- Label: "Enter keywords" (12px, #6b7280)
- Tag input: chips ["hi", "hello", "menu"] (green pills with × remove) + input "Type, press enter..."

REGEX SECTION:
- Toggle row: "Case sensitive" switch (off)
- Input: "Enter Regex" (text input with regex icon)

TEMPLATE TRIGGER:
- Text: "Add up to 5 templates to begin flow."
- "Choose Template" ghost button (blue text)
- 2 selected templates as chips: "welcome_msg", "promo_offer"

QR CAMPAIGN:
- Text: "Add up to 1 Campaign to begin flow."
- "Choose QR Campaign" ghost button

FACEBOOK AD:
- Text: "Add up to 20 Meta Ads to begin flow."
- "Choose Facebook Ad" ghost button

OUTPUT HANDLE: Green circle (12px) on right edge, center-aligned

Style: Expandable accordion sections. Clean form layout inside the node. Green accent.
```

### Prompt 3: Message Node (Inline Editing)

```
Create a Message node with inline editing for a chatbot flow builder. LIGHT THEME (white bg, Inter font).

NODE (300px wide, white bg, blue left border 4px #3b82f6, 8px radius, shadow-md):

HEADER: Blue bar (36px) with 💬 icon + "Message" label (white text, bold)

BODY (padding 12px):
- Textarea (120px): "Hey! 👋 Welcome to our store.\n\nCheck out our latest collection. How can we help you today?"
- Character count: "127/1024" (right-aligned, gray, turns red near limit)

BUTTONS SECTION:
- Button 1: [📝 "🛒 Browse Products"] + [Reply ▼] + [🗑️]
- Button 2: [📝 "📞 Talk to Agent"] + [Reply ▼] + [🗑️]
- Button 3: [📝 "ℹ️ Store Info"] + [Reply ▼] + [🗑️]
- "+ Add Button" link (blue, grayed out when 3 exist)

FOOTER:
- "Set Delay" + number input "seconds..."
- "Set Timeout" + toggle switch
- "+ Add Content" ghost button
- "🔗 Connect Component" ghost button

HANDLES:
- Input: Blue circle on left edge
- Output: 3 blue circles on right edge (one per button)

Style: WhatsApp-like bubble preview. Inline editable fields. Compact footer controls.
```

### Prompt 4: AI Flow Generation (3 States)

```
Create the AI Flow Generation bar in 3 states. LIGHT THEME (white bg, Inter font).

3 STATES vertically stacked:

STATE 1 — IDLE:
- "TRY AI" green badge + ✨ sparkle icon + text input (400px, gray bg): "What should AI create? Write here!"
- Green "Generate flow with AI" button
- "📜 Previous Prompts" link

STATE 2 — GENERATING:
- ✨ sparkle (rotating) + text: "Create a product inquiry bot with catalog browsing and order placement"
- Button → spinner + "Generating..."
- Below: "🤖 AI is building your flow... (4 nodes created)"

STATE 3 — GENERATED:
- ✨ green check + prompt text (faded)
- "✓ Generated 8 nodes" green badge
- "🔄 Regenerate" + "✏️ Edit Prompt" + "✕ Clear" ghost buttons
- Canvas below shows 8 auto-positioned nodes

PREVIOUS PROMPTS DROPDOWN:
- 5 prompts with timestamps and "Reuse" links

Style: AI bar is toolbar centerpiece. Smooth state transitions. Green accent.
```

### Prompt 5: Template Gallery (Inline Tab on Landing Page)

> **Note**: This is the template gallery shown as an INLINE TAB on the Flow Builder Landing Page (Prompt 0),
> NOT as a standalone modal. When the user clicks the "Templates" tab on the landing page, this content appears.

```
Create a chatbot flow template gallery modal. LIGHT THEME (white bg, Inter font).

OVERLAY: Semi-transparent dark backdrop.
MODAL (960×700px, white bg, 12px radius, shadow-2xl):

HEADER: 
- Left: "📋 Flow Templates" title (bold, 20px), subtitle "Choose a pre-built template to get started"
- Right: "✕" close button

FILTER BAR:
- Search: "🔍 Search flow template..." (full width, 40px, gray bg)
- Category filter chips (horizontal scroll, pill buttons, 32px height):
  ALL (selected, teal fill, white text) | Ecommerce | Education | Automotive | IT Services | Real Estate | Healthcare | HR | Food & Bev | Fitness | SaaS/Apps | Professional | Banking | Events | + More

TEMPLATE GRID (3 columns, scrollable, gap 16px):

Each template card (white bg, border, 8px radius, hover: teal border, shadow on hover):
┌─────────────────────────────────┐
│  Template Name         [Badge]  │  ← Badge: colored pill (Essential=green, API=teal, Popular=purple)
│  Short description (gray, 13px) │
│                                 │
│  45% ↗ Key metric description   │  ← Teal bold % + metric text
│                                 │
│  Tag1   Tag2   Tag3             │  ← Gray pills for industry tags
│                                 │
│  🖼️     🖼️     🖼️     🖼️       │  ← 4 small feature icons with labels
│  Step1  Step2  Step3  Step4     │
│                                 │
│  [Flow Preview]  [Live Demo]    │  ← Two outlined buttons side by side
│  ┌─────────────────────────┐    │
│  │    Use this Template    │    │  ← Teal filled button, full width
│  └─────────────────────────┘    │
└─────────────────────────────────┘

VISIBLE CARDS (first 6, rest scroll):

ROW 1:
1. 🖥️ "Tech Support Assistant" [Essential]
   "L1 tech support triage" | 30% ↗ Faster resolution
   Tags: IT Services, Support | 9 nodes
   
2. 🏠 "Real Estate Helper" [Popular]
   "Property inquiry & site visit" | 40% ↗ Lead capture
   Tags: Real Estate, Property | 11 nodes
   
3. 👔 "Recruitment Bot API" [API]
   "Automated job applications" | 45% ↗ Faster screening
   Tags: HR, Recruitment, API | 8 nodes, ✅ API

ROW 2:
4. 🏥 "Doctor's Appointment API" [API]
   "Appointment booking with slots" | 40% ↗ Easy scheduling
   Tags: Healthcare, API | 11 nodes, ✅ API

5. 🛒 "Grocery Subscription" [Essential]
   "Weekly grocery delivery plans" | 35% ↗ Subscription rate
   Tags: Ecommerce, D2C | 8 nodes

6. 📦 "Order Tracking API" [API]
   "Real-time order status lookup" | 50% ↗ Support reduction
   Tags: Ecommerce, API | 8 nodes, ✅ API

SCROLLABLE REMAINING (15 more):
7. 🍽️ Restaurant Reservation — 8 nodes | Food & Bev
8. 💪 Gym Membership — 9 nodes | Fitness
9. 🍱 Tiffin Scheduler Bot — 13 nodes | Food & Bev
10. 🏪 Kirana Order Bot — 11 nodes | Ecommerce
11. 💼 Freelancer Portfolio — 9 nodes | Professional
12. 👔 Recruitment Bot — 9 nodes | HR
13. 🏥 Doctor's Appointment — 9 nodes | Healthcare
14. 🏢 Society Waste Management — [Essential] | SaaS/Apps
15. 🏢 Society Waste Management API — [API] | SaaS/Apps
16. ⚡ Flash Sale Bot — Ecommerce
17. 🎤 Influencer Chat — Marketing
18. 🔧 Home Appliance AMC — [Care] | Services
19. 🎁 Trial Pack Bot — [Try] | Ecommerce
20. 📊 Distributor Enquiry — [Stock] | B2B
21. 🏠 Real Estate Virtual Tour — [Useful] | Real Estate

FOOTER: 
- Left: "21 templates available • 8 with API integration"
- Right: "Don't see what you need? ✨ Use AI to generate →" (teal link)

BUTTON INTERACTIONS (document for Figma prototype linking):
- "Use this Template" button → Opens the Flow Editor (Prompt 1) with template nodes pre-loaded (see Prompt 8 below)
- "Flow Preview" button → Opens the Flow Preview overlay (see Prompt 7 below)  
- "Live Demo" button → Opens WhatsApp Web in new tab with demo number (external link)

Style: Rich gallery cards with visual hierarchy. Category pills scrollable. 
Badges add color (green Essential, teal API, purple Popular). 
AiSensy-inspired card design with % metrics for social proof.
```

### Prompt 7: Flow Preview Overlay (Read-Only Canvas)

> **Trigger**: User clicks "Flow Preview" button on any template card in the gallery.  
> **This shows the full flow on a read-only canvas so the user can evaluate before committing.**

```
Create a Flow Preview overlay for a chatbot template. LIGHT THEME (white bg, Inter font).

OVERLAY: Full-screen white background (replaces the template gallery view).

HEADER BAR (56px, white bg, border-bottom):
- Left: "✕" close button (returns to template gallery) + 🖥️ template icon + "Tech Support Assistant" (bold, 18px)
- Right: "Use Template" teal filled button (#14b8a6, white text, 40px height, 12px padding horizontal)

CANVAS (full remaining height, light dot grid background #fafafa):
- READ-ONLY React Flow canvas — no editing, no sidebar, just the flow visualization
- 8 nodes connected by dashed teal lines (curved bezier connections):

  Node 1: "🟢 Flow Start" (green bg #d1fae5, green border, rounded pill shape, 120×48px)
    → connects to →
  Node 2: "💬 Welcome Message" (light blue bg #dbeafe, blue border, rounded rect, 140×56px)
    → branches to 2 paths →
  Node 3a: "📋 Collect Info" (yellow bg #fef3c7, amber border, rounded rect, 130×48px)
    → connects to →
  Node 4a: "✅ Confirm Booking" (green bg #d1fae5, green border, rounded rect, 150×48px)
  
  Node 3b: "🔍 Check Availability" (yellow bg #fef3c7, amber border, rounded rect, 150×48px)
    → connects to →
  Node 4b: "📞 Human Handoff" (orange bg #ffedd5, orange border, rounded rect, 140×48px)
  
  Both paths merge → 
  Node 5: "📨 Send Confirmation" (light blue bg #dbeafe, blue border, rounded rect, 160×48px)
    → connects to →
  Node 6: "🎉 End Flow" (purple bg #ede9fe, purple border, rounded pill shape, 120×48px)

- Connections: dashed lines (#14b8a6 at 40% opacity), curved bezier style
- Nodes are arranged left-to-right with proper spacing (~200px between columns)
- Nodes are NOT selectable, NOT draggable (read-only mode)
- Canvas is pannable and zoomable but nodes show no selection handles

BOTTOM-RIGHT CONTROLS:
- Minimap (150×100px, shows full flow overview, current viewport highlighted)
- Zoom controls: [+] [−] [⛶ fit-to-screen] buttons (vertical stack, white bg, border, 32px each)

NO LEFT SIDEBAR, NO TOOLBAR (clean preview-only view).

Style: Clean read-only canvas. Nodes color-coded by type (green=start/end, blue=message, yellow=logic, orange=handoff, purple=end). Dashed teal connections. AiSensy-inspired preview layout.
```

### Prompt 8: Template → Editor Transition (Use Template Flow)

> **Trigger**: User clicks "Use this Template" button (either from template card OR from Flow Preview overlay).  
> **Result**: Flow Editor (Prompt 1) opens with the template's nodes pre-loaded on the canvas.

```
Create a Flow Editor page showing a JUST-LOADED TEMPLATE state. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

APP SHELL: ApnaStack dark navy sidebar (Flows > Flow Builder active), top header bar.

TOOLBAR (56px, white bg, border-bottom):
- Left: "←" back arrow (returns to Flow Builder landing page) + "Tech Support Assistant (Copy)" editable flow name (bold, 16px, blinking cursor) + ✏️ edit icon
- Center: AI prompt bar "✨ Describe changes or ask AI to modify this flow..."
- Right: "💾 Save" (blue filled) + "▶ Test" (outlined)

SUCCESS TOAST (top-right, 320px, green bg #d1fae5, 8px radius, auto-dismiss 4s):
- ✅ "Template loaded successfully!"
- "Tech Support Assistant template with 8 nodes has been loaded. You can now edit and customize."
- Subtle slide-in animation from right

CANVAS (pre-loaded with template nodes — same 8 nodes from Flow Preview, but NOW EDITABLE):
- All 8 nodes from the template visible on canvas
- Nodes are selectable, draggable, editable (full editor mode)
- One node has a subtle blue glow/pulse animation to guide the user to start editing
- Connections are solid teal lines (not dashed — indicating live/editable mode)
- Canvas auto-fitted to show all nodes with comfortable padding

LEFT SIDEBAR (240px, white bg, border-right):
- "Nodes" section header
- 2-column grid of draggable node types (same as Prompt 1)
- User can drag new nodes to add to the template

BOTTOM-RIGHT: Minimap + zoom controls + undo/redo

OPTIONAL TOOLTIP (pointing to Flow Start node, auto-dismiss):
- "👋 Start here! Click any node to customize its content."
- Arrow pointing to the Flow Start node
- Small "Got it" dismiss link

Style: Same as Flow Editor (Prompt 1) but with pre-loaded content. Success toast confirms template load. Editable mode active. Tooltip guides first-time users.
```

### Prompt 6: Fallback & Intents Modal

```
Create a "Fallback & Intents" modal for a chatbot flow builder. LIGHT THEME (white bg, Inter font).

OVERLAY: Semi-transparent backdrop.
MODAL (480px wide, white bg, 12px radius, shadow-xl):

HEADER: "Fallback and Intents" title (bold, 18px), close "✕"

SECTION 1 — "Default Message":
- Subtitle: "This message will trigger when the user not respond as per the flow" (gray, 12px)
- Active/inactive toggle (right side)
- Dropdown: "TEXT" selected (options: TEXT, TEMPLATE)
- Input: "Type message..." placeholder

SECTION 2 — "Order Message":
- Subtitle: "This message will trigger when the user place order with checkout link" (gray, 12px)
- Active/inactive toggle (right side)
- Dropdown: "TEXT" selected
- Input: "Type message..." placeholder

SECTION 3 — "Unrecognized Input" (ApnaStack enhancement):
- Radio: Send fallback message (default)
- Radio: Retry last question (up to 3 times)
- Radio: Transfer to human agent
- Max retries: number input "3"

FOOTER: Green "Done" button (right-aligned)

Style: Simple form modal. Sections separated by subtle dividers. Matches AiSensy layout exactly.
```

---

## WA Pay — Payments Dashboard (Sprint 09)

> **Ref**: `Analysis/aisensy_wa_pay_reference.md`

### Figma AI Prompt:

```
Create a WhatsApp Pay dashboard. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

APP SHELL: ApnaStack sidebar, WhatsApp > WA Pay active

PAGE:
- Title: "WhatsApp Pay", Tabs: Payments (active), Setup Messages, Settings
- 4 stat cards: Total Orders 156, Successful ₹2,34,500, Pending 12, Failed 3
- Filters: All/Campaigns/Flows/Inbox tabs, search, status dropdown, Broadcast button
- Table (8 rows): Order ID, Amount ₹, Status badges (green/yellow/red), User Number, Source, Created/Updated timestamps
- Pagination: 1-10 of 156
- Right preview: order detail + WhatsApp order message card (items, subtotal, tax, total, "Review and Pay")

Style: Color-coded status badges, financial dashboard feel.
```

---

## WA Pay — Order Message Setup (Sprint 09)

### Figma AI Prompt:

```
Create a WA Pay order message setup page. LIGHT THEME (white bg, blue accent, Inter font).

APP SHELL: Same as WA Pay (sidebar WA Pay active)

PAGE: Tabs: Payments, "Setup Messages" (active), Settings
- Sub-tabs: Order Messages (active), Payment Activities
- Table: Name, Created By, Goods Type, Created At, Tax, Discount, Action
- "+ New Order Message" button

FORM (expanded below):
- Left: Template body textarea ({{1}} vars), Payment Expiration, Tax Rate toggle + %, Shipping ₹, Discount ₹, Submit
- Right: Live WhatsApp order message preview (items, subtotal, total, "Continue" button)

PAYMENT ACTIVITIES sub-tab: Success/Failure message configs with Inactive/Active toggles.
```

---

## Theme / Appearance Settings (Sprint 01)

### Figma AI Prompt:

```
Create settings/appearance page. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

APP SHELL: sidebar Settings active, sub-tabs: General, Appearance (active), Members, Billing, Integrations, API

Content:
1. Theme: Light (selected ✓ blue border), Dark, System — 3 cards
2. Accent Color: 8 circles (Blue selected ✓, Purple, Green, Orange, Pink, Red, Teal, Indigo)
3. Sidebar: "Compact" toggle, "Show labels" toggle
4. Density: Comfortable (selected), Compact, Dense radios
5. Language: "English (India)" dropdown
6. Date: "DD/MM/YYYY", Time Zone: "Asia/Kolkata (IST)"
7. Blue "Save Changes", ghost "Reset to Defaults"
```

---

## Automations (Sprint 07) — Under Flows Section

> **Design Decision**: Automations (CRM workflow automations) now live under the "Flows" sidebar section,
> NOT as a separate "Workflows" sidebar item. They are accessed at Flows > Automations.

### Prompt 1: Automations Landing Page

```
Create an Automations landing page for a CRM. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

APP SHELL: ApnaStack dark navy sidebar (Flows section expanded: Flow Builder, Global Attributes, Manage Catalogues, Products, Connect Catalogue, "Automations" ACTIVE with teal highlight), top header bar.

PAGE HEADER (flex between):
- Left: "⚡ Automations" title (20px bold)
- Right: Blue "+ Create Automation" button (filled, white text, 40px height)

STATS ROW (3 cards, equal width, white bg, border, flex):
- Card 1: "⚡ Active Automations" — "8" (32px bold, blue) + "of 12 total"
- Card 2: "🔄 Executions Today" — "147" (32px bold, green)
- Card 3: "⚠️ Failed Today" — "2" (32px bold, red)

TAB BAR (2 tabs):
- Tab 1: "Your Automations" (ACTIVE)
- Tab 2: "Pre-built Templates"

SEARCH + FILTERS:
- Search: "Search automations..." (360px)
- Filter: "Status ▾" (Active/Inactive/All) | "Trigger ▾" (Deal, Contact, Email, etc.)

AUTOMATION TABLE:
- Header: Name | Trigger | Actions | Last Run | Status | Controls
- 6 rows:
  Row 1: "🌟 New Deal Follow-Up" | 🟢 Deal Created | 3 actions (email, task, tag) | 2 hours ago | ● Active (green toggle) | [Edit] [Logs] [⋮]
  Row 2: "👋 Welcome Sequence" | 🟣 Contact Created | 2 actions (WA msg, email) | 30 min ago | ● Active | [Edit] [Logs] [⋮]
  Row 3: "💰 High-Value Alert" | 🟡 Deal > ₹10L | 1 action (notify manager) | Yesterday | ● Active | [Edit] [Logs] [⋮]
  Row 4: "📧 Abandoned Cart" | 🟠 Cart Timeout 1h | 2 actions (WA reminder, email) | 4 hours ago | ○ Inactive | [Edit] [Logs] [⋮]
  Row 5: "📊 Lead Scoring Update" | 🔵 Activity Logged | 1 action (update score) | 15 min ago | ● Active | [Edit] [Logs] [⋮]
  Row 6: "📅 Meeting Reminder" | 🟤 24h Before Meeting | 1 action (WA msg) | Today, 9 AM | ● Active | [Edit] [Logs] [⋮]

Trigger badges: colored circles matching trigger type.
Actions column: shows count + mini icons for each action type.
"Logs" button opens execution log drawer.

Style: Clean automation management. Matches Flow Builder landing page design pattern. Professional CRM.
```

### Prompt 2: Automation Builder (Visual Editor)

```
Create workflow automation builder. LIGHT THEME (white bg, blue accent, Inter font).

APP SHELL: sidebar Flows > Automations active
TOOLBAR: "Edit Workflow: New Deal Follow-Up", Active/Inactive toggle, Save, Test Run

CANVAS (white dot grid, reactflow style):
- Green trigger: "Deal Stage Changed to Qualified"
- → Yellow condition diamond: "Deal Value > ₹1,00,000?"
  - YES → Blue action: "Send WhatsApp: premium_welcome" → Delay "Wait 2h" → "Create Follow-up Task"
  - NO → Blue: "Send Email: standard_welcome" → "Add Tag: nurture-sequence"

RIGHT (300px): Selected node config form, action type dropdown, template selector, "Delete Step"
Controls: zoom, fit, minimap. Colored borders (green=trigger, blue=action, yellow=condition).
```

---

## Social Platform Connect (Sprint 10)

### Figma AI Prompt:

```
Create social integrations settings. LIGHT THEME (white bg, blue accent, Inter font).

APP SHELL: sidebar Settings > Integrations active

Channel cards grid (2 columns):
- WhatsApp (Connected ✅): green icon, phone, Manage/Disconnect
- Instagram (Connected ✅): gradient icon, @handle, followers
- Facebook (Not Connected): blue icon, "Connect with Facebook" button
- Email (2 accounts): sales@, support@, "+ Add Account"
- Google Business (Coming Soon): grayed

Bottom: Telegram, Twitter/X, LinkedIn — "Coming Soon" badges.
```

---

## Analytics Dashboard Suite (Sprint 12)

### Figma AI Prompt:

```
Create an analytics dashboard with 5 tab views. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

APP SHELL: sidebar Analytics active

TOP TABS: Conversations, Social, Campaigns, Executive Summary, CSAT (each is a sub-page)

CONVERSATION ANALYTICS tab (active):
- Stats row: Total Conversations, Avg Response Time, Resolution Rate, Active Agents
- Line chart: Conversations over time (by channel: WhatsApp/Email/Instagram stacked)
- Table: agent performance (Name, Conversations, Avg Response Time, CSAT, Active)
- Filters: date range, channel, agent dropdown

SOCIAL ANALYTICS tab:
- Platform cards: Instagram (followers, engagement), Facebook (reach, clicks), WhatsApp (messages sent/received)
- Charts: post performance, engagement rate, follower growth

CAMPAIGN ANALYTICS tab:
- Campaign performance table: name, sent, delivered, opened, clicked, converted, revenue
- Funnel chart: sent → delivered → opened → clicked → converted

EXECUTIVE SUMMARY tab:
- 6 KPI cards: Revenue, Deals, Contacts, Conversations, Campaigns, CSAT
- Trends: MoM comparison arrows (green up/red down)
- Pipeline funnel, revenue chart

CSAT tab:
- Score gauge (1-5 stars), NPS score, response rate
- Timeline: CSAT over weeks, breakdown by channel
- Recent reviews list with star ratings

Style: Cards with subtle shadows, chart colors matching brand palette.
```

---

## Campaign Builder & List (Sprint 11)

### Figma AI Prompt:

```
Create campaign management pages. LIGHT THEME (white bg, blue accent, Inter font).

PAGE 1 — Campaign List (/campaigns):
- Table: Campaign Name, Channel (badge: WA/Email/SMS), Status (Draft/Scheduled/Running/Completed), Sent, Delivered %, Opened %, Created date
- Filters: channel, status, date range
- Blue "+ New Campaign" button
- Quick stats row: Total Campaigns, Active, Scheduled, Completion Rate

PAGE 2 — Campaign Builder Wizard (/campaigns/new):
- 4-step wizard: 1. Details, 2. Audience, 3. Content, 4. Schedule
- Step 2 (active): Audience selection
  - "Select Audience" dropdown or "Build New Segment"
  - Segment preview: "Contacts in Mumbai where Lead Score > 50" = 342 contacts
  - "Import CSV" option

PAGE 3 — Audience Builder (/audiences/new):
- Rule builder UI with AND/OR groups
- Rule row: Field dropdown (City/Tag/Score/Last Active) + Operator (is/contains/greater than) + Value
- "+" Add Rule, "Add Group (OR)" buttons
- Preview: "Matching contacts: 342" with sample list

Style: Wizard with step indicator, segment builder with colored rule groups.
```

---

## API & Marketplace (Sprint 15)

### Figma AI Prompt:

```
Create API management and marketplace pages. LIGHT THEME (white bg, blue accent, Inter font).

PAGE 1 — API Keys (/settings/api):
- Table: Key Name, Prefix (sk_live_...), Created, Last Used, Status (Active/Revoked)
- Blue "+ Create API Key" button
- Modal on create: name input, permissions checkboxes, "Generate Key" → show key once with copy button

PAGE 2 — Webhooks (/settings/webhooks):
- Table: URL, Events (contact.created, deal.updated...), Status (Active/Failing), Last Triggered
- "+ Add Webhook" button
- Config form: URL input, event multi-select checkboxes, secret key, test button

PAGE 3 — API Documentation (/settings/api/docs):
- Left sidebar: endpoint categories (Contacts, Deals, Campaigns, Workflows, WhatsApp)
- Main: endpoint detail with method badge (GET/POST/PUT/DELETE), URL, description
- Request/response JSON examples with syntax highlighting
- "Try it" button

PAGE 4 — App Marketplace (/marketplace):
- Grid of app cards: icon, name, category badge, short description, "Install" button
- Categories sidebar: CRM, Marketing, Analytics, Communication, Developer Tools
- Featured apps banner at top
- Search bar

Style: Developer-focused, monospace for code, clean card grid for marketplace.
```

---

## AI Agent Settings & Review (Sprint 19–20)

### Figma AI Prompt:

```
Create AI agent management pages. LIGHT THEME (white bg, blue accent, Inter font).

PAGE 1 — AI Settings (/settings/ai/agents):
- Agent cards: "Support Reply Agent" (active, green dot), "Sales Follow-up Agent" (active), "Lead Qualifier" (inactive)
- Each card: name, description, model (GPT-4), active toggle, "Configure" button
- Global settings: AI model dropdown, temperature slider, max tokens, monthly budget limit ₹
- Knowledge base selector

PAGE 2 — AI Review Queue (/ai/review-queue):
- Table: Customer Message, AI Suggested Reply, Confidence %, Status (Pending/Approved/Rejected), Agent
- Quick actions: Approve (green ✓), Reject (red ✕), Edit (pencil)
- Filters: confidence threshold slider, date range, agent
- Bulk actions: Approve All High Confidence (>90%)

PAGE 3 — Approval Queue (/ai/approvals):
- Cards for pending AI actions: "Send follow-up to Rahul Dixit", "Schedule call with Priya Sharma"
- Each card: action description, contact name, AI confidence, suggested time
- Approve/Reject/Edit buttons, "Approve All" batch action

PAGE 4 — Follow-up Dashboard (/ai/follow-ups):
- Kanban columns: Pending, Scheduled, Sent, Replied, No Response
- Cards: contact name, last interaction, follow-up type (WhatsApp/Email), AI score
- Quick filters: channel, priority, date

Style: AI confidence as colored progress bars (green >80%, yellow 50-80%, red <50%).
```

---

## AI Analytics & Cost (Sprint 21)

> **⚠️ ENHANCEMENT PROMPTS** — the base screens already exist in our Figma file from an earlier design pass. These prompts tell Figma what to KEEP unchanged and what to ADD/CHANGE.

### Prompt 1: AI Agent Analytics Dashboard — Enhancement (#93–94)

```
MODIFICATION to existing screen. I already have an AI Analytics dashboard with basic KPI cards, a chart, and a table. Keep the existing layout and enhance it as follows.

KEEP (already designed):
- Page layout with sidebar Analytics active
- KPI cards showing AI interactions, auto-resolved %, confidence, cost
- AI vs Human resolution chart (stacked area)
- Agent breakdown table

ENHANCE — PAGE 1 (/analytics/ai):

APP SHELL: sidebar Analytics active

PAGE 1 — AI Agent Analytics (/analytics/ai):
- KPI ROW: Add trend indicators to each existing card:
  - "🤖 AI Interactions" → ADD "+12% vs last week" in small green text below the number
  - "💰 Cost This Month" → ADD progress bar below showing "₹8,450 / ₹10,000 budget" (84% fill, yellow when >80%)
- CHARTS: Split into 2-column grid:
  - Left: KEEP the existing AI vs Human stacked area chart
  - Right: ADD new "Conversations by Agent" donut chart (Sales=blue 40%, Support=green 35%, Follow-up=purple 15%, Other=gray 10%)
- TABLE: ADD "Confidence" column with colored progress bars (green >80%, yellow 50-80%, red <50%)
- ADD BOTTOM: CSAT comparison — side-by-side bar chart "AI-handled: 4.2/5" vs "Human-handled: 4.5/5" with star icons

ENHANCE — PAGE 2 (/analytics/ai/costs):
- TOP: CHANGE basic budget text to a wide progress bar — "₹8,450 / ₹10,000 monthly limit" (84% fill, yellow)
  - ADD: "Projected: ₹9,800" estimate in orange text when projected to exceed budget
  - ADD: "Set Budget Alert" blue link text
- TABLE: ADD "Model" column (GPT-4o / GPT-4o-mini) to existing cost table
- ADD: Breakdown tabs below table — "By Model" (pie), "By Agent" (pie), "By Feature" (pie)
- ADD: "Download CSV" export button (top-right, outlined style)

Style: Keep existing theme. Add yellow/red budget alerts. Confidence bars match brand palette.
```

### Prompt 2: Ask AI — UPGRADE from Basic Chat to Global Assistant (#96)

> **Context**: The old design had a simple "Ask AI chat panel: slide-in from right, conversation-style with AI assistant". This prompt UPGRADES it with 4 new capabilities.

```
MAJOR UPGRADE to the existing "Ask AI" chat panel. I already have a basic slide-in chat panel from the right side that answers CRM questions in a conversation style. Keep the existing chat UI style but make these 4 specific changes:

KEEP UNCHANGED from existing design:
- Slide-in panel (~420px wide, right side, full viewport height)
- Chat bubble style (user messages = blue right-aligned, AI messages = gray left-aligned)
- Text input bar at bottom with send button
- "✕" close button in header

═══════════════════════════════════
CHANGE 1: MAKE IT GLOBALLY ACCESSIBLE
═══════════════════════════════════

CURRENTLY: The Ask AI button only appears on the dashboard.
CHANGE TO: Add a floating ✨ FAB button on EVERY page.

ADD — Global FAB Button:
- Position: fixed, bottom-right corner (24px from edges)
- Size: 48px circle, blue (#3b82f6), white sparkle ✨ icon (center)
- Shadow: shadow-lg, subtle blue glow on hover (0 0 20px rgba(59,130,246,0.3))
- Hover: scale 1.1, tooltip "Ask AI"
- Click: opens slide-in panel from right
- Shows on EVERY page (dashboard, contacts, deals, inbox, settings, analytics); this is the ONLY way to open Ask AI now
- When panel is open: FAB rotates 45° and becomes "✕" close button

ADD — Context Badge in Panel Header:
  - On dashboard: blue pill badge "📊 Dashboard"
  - On /contacts/123: green pill badge "👤 Amit Sharma"  
  - On /deals/456: purple pill badge "💰 TechNova License"
  - On /inbox: teal pill badge "💬 Inbox"
- Right: ADD "New Chat" icon button (refresh icon) next to existing "✕" close

ADD — Welcome State (when chat history is empty):
- REPLACE the empty panel with:
  - ✨ large sparkle icon (48px, blue, centered)
  - "Hi! I'm your AI assistant." (18px, bold)
  - "Ask me anything about your CRM data." (14px, gray)
  - 4 suggestion chips (rounded pills, outline blue, gap-2):
    - "📊 How many deals this month?"
    - "👤 Summarize contact Rahul"
    - "💰 Which deals are at risk?"
    - "📝 Create a follow-up task"

- KEEP existing message bubble style
- ADD to AI messages: small ✨ icon before "AI Assistant" name label
- ADD typing indicator: 3 bouncing dots (gray) in AI bubble shape

═══════════════════════════════════
CHANGE 2: ADD ACTION APPROVAL CARDS
═══════════════════════════════════

CURRENTLY: AI only answers read-only questions.
CHANGE TO: AI can now suggest write actions (create deals, send messages). These appear as approval cards INLINE in the chat.

ADD — Action Approval Card (inline in chat):
- When AI suggests a write action, show this card instead of plain text:
  - Card: white bg, blue-left border (3px), rounded-lg, shadow-sm
  - Icon: 🔵 action type icon (deal=💰, message=💬, contact=👤)
  - Title: "Create Deal" (14px, bold)
  - Details: "TechNova License • ₹5,00,000 • Sales Pipeline • Stage: Qualification"
  - 3 buttons row: [✅ Approve] (green bg) [✏️ Edit] (outline) [❌ Cancel] (red text, no bg)
  - After user clicks Approve: card collapses to single line "✅ Deal created successfully" (green checkmark)
- SHOW THIS SCENARIO in the mockup: User types "Create a deal for Priya at ₹5L", AI shows the approval card

═══════════════════════════════════
CHANGE 3: ADD CONVERSATION SUMMARY RESPONSES
═══════════════════════════════════

CURRENTLY: AI shows plain text responses only.
CHANGE TO: For conversation summaries, show structured card responses.

ADD — Summary Card (appears as an AI response in chat):
- When user asks "Summarize my chat with Rahul", show:
  - Section header: "💬 Conversation with Rahul Dixit" (bold)
  - "Last active: Feb 14, 2026 via WhatsApp"
  - Bullet points: "• Asked about enterprise pricing (₹8L/yr plan shared)"
  - "• Needs to check with co-founder before deciding"
  - "• No follow-up sent yet"
  - Action chip at bottom: [📤 Send Follow-up] (blue outline pill)
- SHOW THIS SCENARIO in the mockup alongside the approval card example

═══════════════════════════════════
CHANGE 4: ADD DEAL COACHING RESPONSES
═══════════════════════════════════

CURRENTLY: No deal-specific intelligence.
CHANGE TO: When user asks about a deal, show a coaching card with health meter.

ADD — Deal Coaching Card (appears as an AI response in chat):
- When user asks "What should I do next for this deal?", show:
  - Deal name: "TechNova License" (bold) + stage badge "Proposal" (yellow pill)
  - Health meter: horizontal bar with 3 zones (green/yellow/red), needle at yellow
  - "⚠️ At Risk — stale for 8 days (avg: 4 days)"
  - Risk signals: "• No activity in 5 days" "• Competitor evaluation likely"
  - Recommendation: "📌 Recommended: Send follow-up email"
  - Draft preview: gray italic text showing suggested message
  - Action buttons: [📤 Send Draft] (blue filled) [✏️ Edit Draft] (outlined) [📅 Schedule Call] (outlined)
- SHOW THIS SCENARIO: User is on /deals/456 page, types question, AI shows coaching card

═══════════════════════════════════

ADD to input area: small disclaimer text below — "AI may make mistakes. Verify important information." (10px, gray italic)

Style: Keep existing chat panel style. New cards (approval, summary, coaching) should feel like rich inline embeds within the chat flow, not separate modals.
```

### Prompt 3: AI Insights Widget & Onboarding Chat — NEW Components (#95, #97)

> **Context**: These are completely NEW components — they don't exist yet in the Figma file.

```
Create 2 NEW AI components that don't exist yet. Match the existing app theme (LIGHT THEME, white bg, blue accent #3b82f6, Inter font).

NEW COMPONENT 1 — AI Insights Widget (to ADD to the existing Dashboard page):
This is a new card to place on the dashboard alongside existing KPI cards. It does NOT replace anything.
- Card: white bg, rounded-lg, shadow-sm, blue-top border (3px gradient blue→purple)
- Header: "✨ AI Insights" (16px, semibold) + "Today" pill badge (blue, small)
- 3-5 insight rows, each with:
  - Left: icon (🔥📈⚠️🚨💡)
  - Content: "Lead velocity increased 23% this week — 5 new leads from Instagram" (14px)
  - Right: action button → "View" or "Follow up" (text link, blue)
- Each insight: 👍/👎 feedback icons (small, gray, far right)
- Bottom: "View all insights →" link + timestamp "Updated 5 min ago"

WIDGET 2 — AI Onboarding Chat (NEW — first-time users only):\r
This is a NEW modal that appears ONLY on first login. It is separate from the Ask AI panel.
- Full-screen overlay with semi-transparent dark backdrop
- Centered card: 600px wide, 500px tall, white bg, rounded-xl, shadow-2xl
- Header: ✨ "Welcome to ApnaStack!" (24px, bold) + "Your AI assistant will help you get started" (14px, gray)
- Chat interface (same style as Ask AI panel):
  - AI message: "Hi! 👋 I'm your setup assistant. What type of business do you run?"
  - Quick reply chips: "🛍️ E-commerce" "🏢 Services" "📚 Education" "🏥 Healthcare" "Other"
  - After selection: "Great! For a services business, I recommend setting up: 1) Your pipeline 2) WhatsApp 3) Your first campaign"
  - Step-by-step cards showing progress: "Step 1/3: Import Contacts ✅" "Step 2/3: Connect WhatsApp 🔄" "Step 3/3: Create Campaign ⬜"
  - Celebrate: "🎉 You're all set! Your first campaign was sent!" with confetti animation
- Bottom: "Skip setup" text link (gray) + "I need help →" (blue link)
- Dismiss: "Don't show again" checkbox + "✕" close

Style: Onboarding feels warm and encouraging. Insights widget feels smart and data-driven.
```

---

## SEO Dashboard Suite (Sprint 22–24)

### Figma AI Prompt:

```
Create SEO management pages. LIGHT THEME (white bg, blue accent, Inter font).

PAGE 1 — SEO Dashboard (/seo/dashboard):
- Score card: "SEO Health: 72/100" with circular gauge
- Issues: Critical (3 red), Warning (8 yellow), Good (45 green) — expandable list
- Top pages table: URL, Traffic, Keywords, Position changes
- Chart: organic traffic over 6 months

PAGE 2 — Site Audit (/seo/audit):
- Crawl results table: URL, Status (200/301/404), Title, Meta Description, Issues
- Issue categories: Missing Titles, Duplicate Meta, Broken Links, Slow Pages
- "Run New Audit" button, last audit timestamp

PAGE 3 — Keyword Tracker (/seo/keywords):
- Table: Keyword, Position, Change (↑↓), Volume, Difficulty, URL
- "+" Add Keyword button, import CSV
- Chart: position tracking over time for selected keywords

PAGE 4 — Content Optimizer (/seo/content):
- Left: text editor with content
- Right: SEO score panel — keyword density, readability score, meta preview
- Suggestions list: "Add H2 heading", "Include keyword in first paragraph"

PAGE 5 — Schema Manager (/seo/schemas):
- Table: Page, Schema Type (FAQ/Product/LocalBusiness), Status (Valid/Errors), Last Updated
- Schema preview (JSON-LD formatted), "Generate Schema" button
- Validation results with green ✓ / red ✕

PAGE 6 — FAQ Builder (/seo/faq):
- Left: extracted questions from conversations (with frequency count)
- Right: answer editor, "Approve & Publish" button
- Preview: FAQ page with expandable Q&A accordion

PAGE 7 — GEO Dashboard (/seo/geo):
- "AI Citation Score: 45%" card
- Monitored platforms: ChatGPT, Perplexity, Google AI Overview
- Table: query, cited? (yes/no), sentiment (positive/neutral/negative), excerpt
- Chart: citation rate over time

Style: SEO scores as color-coded gauges, clean data tables.
```

---

## Campaign Hub — Tabbed Layout (Sprint 11)

> **Design Decision**: Calendar & Activity views are NOT standalone sidebar items.
> They are integrated as tabs within the Campaign Hub to reduce sidebar clutter
> and keep scheduling-related features contextual for SMB users.

### Figma AI Prompt:

```
Create a Campaign Hub page with TABBED layout. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

Route: /campaigns
Layout: Left sidebar with navigation ("Campaigns" active). Top bar with search + notifications.
Below top bar: 3 horizontal tabs — "Campaigns" (active), "Calendar", "Activities"

TAB 1 — Campaigns (default, /campaigns):
- 4 KPI stat cards row: Total Campaigns (count), Active (green count), Scheduled (blue count), Completion Rate (% with progress)
- Table of all campaigns below stat cards
- Columns: Campaign Name, Channel (WhatsApp/Email/SMS badge), Status badge (Draft/Active/Completed/Paused/Scheduled), Sent count, Delivered %, Opened %, Created date
- Filters bar: Search input, "All Channels" dropdown, "All Status" dropdown, "Last 30 days" date range, "↓ Export" button
- Blue "+ New Campaign" button top-right
- Each row clickable → /campaigns/:id

TAB 2 — Calendar (/campaigns?tab=calendar):
- Monthly calendar grid with color-coded event dots
- Event types: Campaigns (blue), Calls (green), Tasks (orange), Follow-ups (purple), Broadcasts (red)
- Click on day → right side panel (320px) showing day's scheduled items:
  - Each item: time, type icon, title, status badge, contact/audience name
  - Quick actions: Edit, Reschedule, Cancel
- View toggle: Month / Week / Day (pill buttons top-right)
- "+ Schedule Event" button
- Filters: type checkboxes to show/hide event categories

TAB 3 — Activities (/campaigns?tab=activities):
- Infinite scroll list grouped by date headers ("Today", "Yesterday", "Feb 13, 2026")
- Each activity row: type icon (📞 call, 📧 email, 💬 chat, ✅ task, 📣 campaign), description text, contact name link, timestamp right-aligned
- Activity colors: calls=green, emails=blue, chats=purple, tasks=orange, campaigns=red
- Filters bar: Activity type dropdown, Contact search, Date range picker
- Quick actions on hover: mark complete (✓), snooze (⏰), reschedule (📅)
- Empty state: "No activities yet" illustration

Style: Clean tabbed interface, active tab has blue underline indicator. Calendar has subtle colored dots (not overwhelming). Activity list uses left-border color accent per type. Cards have 8px radius, subtle shadow on hover.
```

### Today's Agenda Widget (Dashboard)

```
Create a dashboard widget card. LIGHT THEME (white bg, blue accent, Inter font).

Widget: "Today's Agenda" card (fits dashboard grid, ~400px wide):
- Card header: "Today's Agenda" title, calendar icon, "View All" blue text link → /campaigns?tab=calendar
- List of next 5 upcoming items:
  - Each row: time (e.g. "10:30 AM"), type icon (📞/📧/📣/✅), title text, contact name in gray
  - Alternating subtle row background
- If no items: "All clear for today! 🎉" centered message
- Card footer: "+ Quick Add" ghost button

Style: Compact card, 8px radius, subtle border, fits alongside other dashboard widgets.
```

---

## Reporting & Dashboards (Sprint 08)

### Figma AI Prompt:

```
Create reporting pages. LIGHT THEME (white bg, blue accent, Inter font).

PAGE 1 — Dashboard (/dashboard):
- Welcome "Good morning, Sanjay" message
- 4 KPI cards: Revenue ₹12.4L (+8%), Open Deals 23, New Contacts 156, Tasks Due 8
- Pipeline funnel chart (5 stages with values)
- Recent activity timeline (5 items)
- Hot Leads widget (top 3 leads with scores)
- Today's Agenda widget (next 3 events)

PAGE 2 — Report List (/reports):
- Table: Report Name, Type (Pipeline/Revenue/Activity), Created By, Last Run, Schedule
- Filters: type, created by
- Blue "+ Create Report" button
- Pre-built templates: "Sales Pipeline", "Monthly Revenue", "Team Activity", "Lead Sources"

PAGE 3 — Report Builder (/reports/new):
- Left sidebar: available metrics (drag-and-drop)
  - Metrics: Revenue, Deals, Contacts, Activities, Emails, Conversations
- Center canvas: chart type selector (bar/line/pie/table/funnel)
- Right: filters panel — date range, pipeline, owner, tags
- Preview area showing live chart
- "Save Report" + "Schedule" buttons

PAGE 4 — Report Viewer (/reports/:id):
- Full-screen chart/table view
- Toolbar: date range picker, export (PDF/CSV/PNG), share, schedule, edit
- Data table below chart with sortable columns

Style: Dashboard with card grid layout, reports with drag-drop builder feel.
```

---

## Email Management (Sprint 06)

### Figma AI Prompt:

```
Create email pages. LIGHT THEME (white bg, blue accent, Inter font).

PAGE 1 — Email Inbox (/email):
- Left panel: folder list (Inbox 23, Sent, Drafts 2, Templates, Archived)
- Center: email list (From, Subject, Preview, Date, Star, Attachment icon)
- Right: email preview panel (full message with reply/forward buttons)
- Toolbar: compose, search, filter (read/unread/starred), bulk actions

PAGE 2 — Email Thread View (/email/:threadId):
- Full thread with collapsed/expanded messages
- Each message: sender avatar, name, timestamp, expand/collapse
- Reply/Forward buttons at bottom
- Right sidebar: CRM context (contact card, recent deals, notes)

PAGE 3 — Email Compose:
- To/CC/BCC fields with contact autocomplete
- Subject line
- Rich text editor (bold, italic, links, images, attach)
- Template picker dropdown
- Variable merge: {{first_name}}, {{company}}, {{deal_name}}
- Send / Schedule / Save Draft buttons

Style: Gmail-inspired clean email UI, thread stacking.
```

---

## Security & Audit (Sprint 17)

### Figma AI Prompt:

```
Create security pages. LIGHT THEME (white bg, blue accent, Inter font).

PAGE 1 — Security Settings (/settings/security):
- Two-Factor Authentication: toggle on/off, QR code setup, backup codes
- Password policy: minimum length, require numbers, require special chars
- Session timeout: dropdown (15min/30min/1hr/4hr/8hr)
- Login notifications: email toggle

PAGE 2 — Session Manager (/settings/security/sessions):
- Active sessions table: Device, Browser, IP, Location, Last Active, "Revoke" button
- Current session highlighted in green
- "Revoke All Other Sessions" red button

PAGE 3 — Audit Log (/settings/audit-log):
- Table: Timestamp, User, Action ("Contact Created", "Deal Updated"), Resource, IP
- Filters: user, action type, date range, resource type
- Export CSV button
- Color-coded actions: green (create), blue (update), red (delete), gray (view)

Style: Security-focused with lock icons, clean data tables.
```

---

## Auth Pages (Sprint 02)

### Figma AI Prompt:

```
Create authentication pages. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

4 pages side by side:

PAGE 1 — Login:
- Centered card (440px): ApnaStack logo, "Welcome back"
- Email input, password input (show/hide toggle)
- "Remember me" checkbox, "Forgot password?" link
- Blue "Sign In" button (full width)
- Divider "or continue with" + Google/Microsoft OAuth buttons
- "Don't have an account? Sign up" link

PAGE 2 — Register:
- Card: "Create your account"
- Full Name, Work Email, Password, Confirm Password inputs
- Password strength meter (weak/medium/strong)
- "I agree to Terms" checkbox
- Blue "Create Account" button
- "Already have an account? Sign in" link

PAGE 3 — Verify Email:
- Card: email icon, "Check your email"
- "We've sent a verification link to sanjay@techcorp.in"
- "Resend email" link, "Use a different email" link

PAGE 4 — Organization Setup:
- Multi-step: 1. Company Info, 2. Team Size, 3. Use Case
- Step 1: Company Name, Industry dropdown, Team Size radio (1-5/5-20/20-100/100+), WhatsApp number
- Step 2: Invite team members by email (3 rows)
- Progress bar at top

Style: Clean centered cards, subtle background pattern, professional onboarding.
```

---

## Mobile PWA Layouts (Sprint 16)

### Figma AI Prompt:

```
Create 4 mobile PWA screens (375px wide). LIGHT THEME (white bg, blue accent, Inter font). Side by side:

Screen 1 — Mobile Dashboard:
- Top: hamburger, "ApnaStack" logo, bell
- 2x2 stat cards, pipeline chart, activity list
- Bottom tab nav: Dashboard (active), Contacts, Pipeline, Inbox, More

Screen 2 — Mobile Contact List:
- Search + filter, contact cards (avatar, name, company, phone)
- Blue "+" FAB, bottom nav

Screen 3 — Mobile Pipeline:
- Horizontal swipe columns, stage dots, deal cards
- Bottom nav

Screen 4 — Mobile Inbox:
- Conversation list with avatars, status icons, unread badges
- Bottom nav

Touch-friendly 44px targets, bottom tab bar with 5 icons.
```

---

## Inbox Action Features — Modals & Menus (Sprint 09)

> **Design Decision**: These are the CRM Context Panel actions and conversation header menu
> that enable agents to take CRM actions without leaving the Unified Inbox.
> All naming is **industry-agnostic** (no property/real-estate-specific terms).

### Create Deal Modal — Figma AI Prompt:

```
Create a "Create Deal" slide-over modal for a CRM inbox. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

OVERLAY: Semi-transparent black backdrop (50% opacity).
MODAL: Right-side drawer (480px wide, full height), white bg, slide-in from right.

HEADER: "₹ Create Deal" title (bold, 18px, #111827), close "✕" button (right).

FORM (vertical stack, 16px gap):
- "Deal Name" — text input (required, red asterisk), placeholder "e.g. Enterprise License Deal"
- "Deal Value" — currency input with "₹" prefix, placeholder "1,00,000"
- "Pipeline" — dropdown: Main Pipeline (selected), Outbound, Partnership
- "Stage" — dropdown: Lead, Qualified, Proposal, Negotiation, Won
- "Expected Close Date" — date picker with calendar icon
- "Assign Owner" — dropdown with avatar + name, default "Aditi Sharma (You)"
- "Tags" — multi-select tag input with pills: type to search/create, "Hot Lead", "Enterprise"
- "Notes" — textarea (3 rows), placeholder "Add deal context..."

PRE-FILLED SECTION (gray bg card, 8px radius):
- "Linked Contact" — avatar (32px) + "Rahul Dixit" + "Lead #9941" + "+91 98765 43210" (auto-filled from conversation, non-editable but has "Change" link)

FOOTER (border-top):
- "Cancel" — ghost button (left)
- "Create Deal" — orange filled button (#f59e0b, white text, right), hover: darker orange

Style: Clean form layout, orange CTA matching Create Deal button. Professional CRM feel with ₹ Indian currency formatting.
```

---

### Schedule Activity Modal — Figma AI Prompt:

```
Create a "Schedule Activity" modal for a CRM inbox. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

OVERLAY: Semi-transparent black backdrop.
MODAL: Centered modal (520px wide, auto-height), white bg, 12px radius, shadow-xl.

HEADER: "📅 Schedule Activity" title (bold, 18px), close "✕" button.

FORM (vertical stack, 16px gap):
- "Activity Type" — visual selector (6 option cards in 3x2 grid, each 100px):
  - 📞 Call (blue highlight when selected)
  - 🤝 Meeting
  - ✅ Task
  - 📧 Follow-up
  - 📋 Demo
  - 🔔 Reminder
  Each card: icon (24px) + label (12px), border, selected = blue border + light blue bg
- "Title" — text input (required), auto-suggested: "Follow-up call with Rahul Dixit"
- "Date & Time" — side-by-side: date picker (left, 60%) + time picker (right, 40%)
- "Duration" — pill selector: 15m, 30m, 45m, 1h (selected, blue fill), 2h
- "Assign To" — dropdown with avatar + name, default "Aditi Sharma (You)"
- "Reminder" — dropdown: "30 minutes before" (default), At time, 15 min, 1 hour, 1 day
- "Notes" — textarea (2 rows), placeholder "Add activity details..."

LINKED CONTACT (compact row):
- Avatar (28px) + "Rahul Dixit" + "Lead #9941" — auto-filled, gray text

FOOTER:
- "Cancel" — ghost button
- "Schedule" — blue filled button (#3b82f6, white text)

Style: Activity type cards are the hero element — visual, easy to tap. Clean modern modal. Date picker shows Indian date format DD/MM/YYYY.
```

---

### Add Note — Inline & Drawer — Figma AI Prompt:

```
Create an "Add Note" inline panel + drawer for a CRM inbox. LIGHT THEME (white bg, blue accent #3b82f6, Inter font).

SHOW TWO STATES:

STATE 1 — INLINE (inside CRM Context Panel, 280px width):
- After clicking "📝 Add Note" button, it expands into an inline note form:
  - Textarea (100px height, full width): placeholder "Type a quick note..."
  - Bottom row: 📎 attach icon, 📌 pin toggle, visibility toggle "🔒 Private / 👥 Team"
  - "Save" small blue button (right-aligned), "Cancel" text link
  - Subtle blue left border on the expanded area

STATE 2 — RICH NOTE DRAWER (right side, 420px):
- Opens when user clicks "Expand" icon (↗) from inline note
- HEADER: "📝 Add Note" title, close "✕"
- "Title" — text input, placeholder "Note title (optional)"
- Rich text toolbar: Bold, Italic, Underline, Bullet list, Numbered list, Link, Code
- Content area (200px min height): rich text editor
- "Attachments" — drag-drop zone: "Drop files here or click to upload", file chips show below
- Bottom row: 📌 Pin toggle, 👥 Team / 🔒 Private toggle, @mention button
- FOOTER: "Cancel" ghost, "Save Note" blue filled button

PREVIOUS NOTES (below form in CRM panel):
- List of 2-3 existing notes:
  - Note 1: 📝 + "Client prefers morning meetings, budget confirmed ₹50L" + "Aditi Sharma" + "2 hours ago" + 📌 pinned icon
  - Note 2: 📝 + "Needs GST invoice before payment" + "Rajesh Kumar" + "Yesterday"
  - Each note: text preview (2 lines max), author avatar + name, timestamp, pin icon if pinned

Style: Inline form is compact and contextual. Rich drawer for detailed notes. Notes in timeline use blue accent.
```

---

### Three-Dot Menu Dropdown (Conversation Header) — Figma AI Prompt:

```
Create a conversation header dropdown menu for a CRM inbox. LIGHT THEME (white bg, Inter font).

CONTEXT: In the conversation panel header, after clicking the "⋮" three-dot icon button.

DROPDOWN MENU (200px wide, white bg, 8px radius, shadow-lg, border #e5e7eb):
- Positioned below the ⋮ button, right-aligned

MENU ITEMS (each 40px height, full width, hover: light blue bg #eff6ff):
- 📋 Copy Phone Number
- ──── separator line ────
- 👤 View Contact Profile
- 🏷️ Manage Tags
- 👥 Assign to Agent → (shows "▸" arrow indicating submenu)
- ──── separator line ────
- 📌 Mark as Priority (toggle — if already priority: "✓ Priority" with check)
- 🔇 Mute Notifications (toggle)
- ──── separator line ────
- ✅ Resolve Conversation (green text)
- 🗑️ Close & Archive (gray text)
- 🚫 Block Contact (red text, #ef4444)

SUBMENU — "Assign to Agent" (appears on hover, 180px):
- Search input "Search agent..."
- Agent list: avatar (24px) + name, green dot for online
  - "Aditi Sharma (You)" — currently assigned ✓
  - "Rajesh Kumar" — online
  - "Priya Patel" — away (yellow dot)
  - "Unassign" — remove assignment

Style: Clean dropdown with subtle shadows. Destructive actions (block) in red. Toggles show current state. Separator lines between action groups.
```

---

### CRM Context Panel — Industry-Agnostic Update — Figma AI Prompt:

```
Create a CRM context panel (right sidebar of a messaging inbox) updated for GENERAL-PURPOSE CRM (not property-specific). LIGHT THEME (white bg #f9fafb, blue accent #3b82f6, Inter font). Panel width: 280px.

TOP — CRM Quick Actions (stacked, 12px gap):
- "₹ Create Deal" — ORANGE filled button (#f59e0b), white bold text, full width, 42px
- "📅 Schedule Activity" — white outlined button, gray border, calendar icon (NOT "Schedule Visit")
- "📝 Add Note" — white outlined button, gray border, note icon

TAGS: "Interested", "Mumbai", "Budget: High" pill badges

LEAD SCORE: 4 orange stars + 1 gray, orange progress bar at 80%, "80/100 - High Priority"

ACTIVITY TIMELINE (generic, not property-specific):
- Item 1: 💬 green WA icon + "Sent product catalog via WhatsApp" + "2 hours ago"
- Item 2: 📞 blue phone icon + "Outbound call - 5 mins" + "Yesterday"
- Item 3: 📋 orange deal icon + "Interested in Enterprise plan, budget ₹8L/yr" + "2 days ago"
- Item 4: 📝 blue note icon + "Client prefers email communication" + "3 days ago"

CONTACT DETAILS CARD: avatar "RD", "Rahul Dixit", "Lead #9941", 🔥 "Hot Lead" badge, phone/email/location

Style: Industry-agnostic sample data (no "3BHK" or "property" references). Activity timeline shows diverse activity types.
```

---

## Generated Reference Mockups

> Upload alongside prompts in Figma for AI reference.

### Core CRM Screens

#### 1. Dashboard
![Dashboard — stat cards, pipeline funnel, activity timeline](C:/Users/San/.gemini/antigravity/brain/55b2fd43-7b56-4428-a404-bacea086d816/dashboard_mockup_1771093392693.png)

#### 2. Contact List
![Contact List — data table with filters, preview panel](C:/Users/San/.gemini/antigravity/brain/55b2fd43-7b56-4428-a404-bacea086d816/contacts_list_mockup_1771093422877.png)

#### 3. Deal Pipeline Kanban
![Pipeline — 5 columns, deal cards, drag effect](C:/Users/San/.gemini/antigravity/brain/55b2fd43-7b56-4428-a404-bacea086d816/pipeline_kanban_mockup_1771093449619.png)

#### 4. Campaign Builder
![Campaign — template editor, audience selector, schedule](C:/Users/San/.gemini/antigravity/brain/55b2fd43-7b56-4428-a404-bacea086d816/campaign_builder_mockup_1771093508469.png)

### WhatsApp & Social Screens (Light Theme)

#### 5. WhatsApp Inbox (with ApnaStack sidebar)
![WhatsApp Inbox — 3-panel with ApnaStack sidebar](C:/Users/San/.gemini/antigravity/brain/55b2fd43-7b56-4428-a404-bacea086d816/wa_inbox_apnastack_1771095188786.png)

#### 6. Chatbot Flow Builder
![Flow Builder — AiSensy-style node canvas, AI generation bar](C:/Users/San/.gemini/antigravity/brain/55b2fd43-7b56-4428-a404-bacea086d816/flow_builder_mockup_1771094823574.png)

#### 7. WA Pay Dashboard
![WA Pay — transaction table, order message preview](C:/Users/San/.gemini/antigravity/brain/55b2fd43-7b56-4428-a404-bacea086d816/wa_pay_dashboard_mockup_1771094851382.png)

---

## Figma Workflow

1. **Generate App Shell first** — sidebar + header as reusable Figma component
2. **Create light + dark variants** — duplicate shell, switch color tokens
3. **Start with Must-Have screens** (39 screens) — generate these first
4. **Use prompts above** — paste into Figma AI, upload reference mockups alongside
5. **Iterate** — adjust colors, spacing, add real Indian business content
6. **Convert to components** — sidebar, topbar, data tables, cards, modals
7. **Add interactions** — link screens for clickable prototype
8. **Generate mobile variants** (Sprint 16) — duplicate and resize to 375px
9. **Export design tokens** — match `tokens.css` in codebase

### Recommended Figma AI Generation Order

| Order | Screen | Why First |
|-------|--------|-----------|
| 1 | App Shell (light + dark) — with expandable Flows sidebar | Reusable in ALL screens |
| 2 | Login / Signup / Verify | First user touchpoint |
| 3 | Theme/Appearance Settings | Validates light/dark toggle |
| 4 | Dashboard + Widgets | Core landing page |
| 5 | Contact List + Detail | Most-used CRM screen |
| 6 | Pipeline Kanban + Deal Detail | Core CRM feature |
| 7 | Email Inbox + Thread + Compose | Core communication |
| 8 | Calendar + Activity List | Time management |
| 9 | **WhatsApp Inbox** | Differentiator — WA CRM frontend ref |
| 10 | **Flow Builder (Landing + Editor)** | Flows section — AiSensy ref |
| 11 | **WhatsApp Catalog Mgmt** | Flows section — catalog sync, products |
| 12 | **WA Pay Dashboard + Setup** | Commerce — AiSensy WA Pay ref |
| 13 | **Automations (under Flows)** | Flows section — CRM workflow automations |
| 14 | Campaign Builder + List | Key marketing feature |
| 15 | Audience Builder | Segment targeting |
| 16 | Analytics Suite (5 views) | Data visualization |
| 17 | Report Builder + Viewer | Custom analytics |
| 18 | Social Connect Settings | Integration flow |
| 19 | API Keys + Webhooks + Marketplace | Developer tools |
| 20 | AI Agent Settings + Review Queue | AI management |
| 21 | AI Analytics + Cost View | AI monitoring |
| 22 | Security + Audit Log | Admin tools |
| 23 | SEO Dashboard + Tools (7 pages) | SEO suite |
| 24 | Orchestration Builder + Dashboard | AI orchestration |
| 25 | Mobile PWA variants | Responsive validation |

