# 29 — Frontend → Backend API Contract Mapping

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-16 | **Author**: Engineering  
> **Purpose**: Map every frontend component's mock data to its corresponding backend API endpoint  
> **Cross-References**: [05_API_Design.md](./05_API_Design.md), [06_Frontend_Architecture.md](./06_Frontend_Architecture.md), [28_Frontend_Feature_Delta_Report.md](./28_Frontend_Feature_Delta_Report.md)

---

## 1. Executive Summary

The frontend prototype contains **174 components** with hardcoded mock data across **15 feature areas**. This document maps each view's data requirements to the **120 backend API endpoints** defined in doc 05.

### Key Findings

| Metric | Count |
|:--|:--:|
| Frontend views with mock data | **30+** |
| API endpoints covered by frontend | **78 / 120** (65%) |
| API endpoints NOT consumed (backend-only) | **42** |
| Frontend data shapes with NO matching API | **18** |
| New API endpoints needed | **~24** |

---

## 2. Contract Mapping by Module

### 2.1 Dashboard (`DashboardView.tsx`)

| Frontend Data | Shape | API Endpoint (Doc 05) | Status |
|:--|:--|:--|:--:|
| KPI Cards (Revenue, Open Deals, New Contacts, Tasks Due) | `{ label, value, change, trend }` | `GET /dashboard/widgets` | ✅ Mapped |
| Pipeline Funnel Chart | `{ stage, value }[]` | `GET /dashboard/widgets` | ✅ Mapped |
| Recent Activities | `{ id, type, text, time, user }[]` | `GET /activities?sort=-createdAt&limit=5` | ✅ Mapped |
| Hot Leads | `{ id, name, contact, score, value, status }[]` | `GET /contacts?sort=-leadScore&limit=5` | ⚠️ Needs query param |
| Today's Agenda (`TodaysAgendaWidget`) | `{ time, title, type, location }[]` | `GET /activities/tasks/upcoming?date=today` | ✅ Mapped |

**Widget Layout**: `PUT /dashboard/layout` saves user's widget arrangement.

---

### 2.2 Contacts (`ContactsView.tsx`, `ContactDetailView.tsx`)

| Frontend Data | Shape | API Endpoint | Status |
|:--|:--|:--|:--:|
| Contact List | `Contact { id, name, initials, avatarColor, company, email, phone, tags[], owner, lastActivity, status, location }` | `GET /contacts` | ✅ Mapped |
| Contact Detail (right panel) | Same `Contact` with expanded activities | `GET /contacts/:id` | ✅ Mapped |
| Activity Timeline | `{ icon, title, description, time, dotColor }[]` | `GET /contacts/:id/timeline` | ✅ Mapped |
| Total Count ("2,847") | Pagination meta | `GET /contacts` → `meta.pagination.total` | ✅ Mapped |
| Filter: Status | Query param | `GET /contacts?status=active` | ✅ Mapped |
| Filter: Tags | Query param | `GET /contacts?tags=Lead,Customer` | ✅ Mapped |
| Filter: Owner | Query param | `GET /contacts?ownerId=<uuid>` | ✅ Mapped |
| Search | Query param | `GET /contacts?search=<query>` | ✅ Mapped |
| Bulk Select / Actions | Multi-select UI → batch operations | ❌ No batch endpoint | 🔴 Gap |
| CSV Import | File upload | `POST /contacts/import` | ✅ Mapped |
| Add Tags | Tag mutation | `POST /contacts/:id/tags` | ✅ Mapped |

**Gaps**: No batch endpoint for bulk delete/update of selected contacts.

---

### 2.3 Deals & Pipeline (`DealsKanbanView.tsx`)

| Frontend Data | Shape | API Endpoint | Status |
|:--|:--|:--|:--:|
| Deal Card | `Deal { id, company, value, owner, ownerAvatar, probability, daysInStage, stage }` | `GET /deals` | ✅ Mapped |
| Stage Columns | `{ id, name, color, count, value }[]` | `GET /pipelines/:id` + computed | ✅ Mapped |
| Pipeline Selector ("Main Pipeline") | `pipelineOptions[]` | `GET /pipelines` | ✅ Mapped |
| Drag-drop stage change | `PUT` on stage | `PUT /deals/:id/stage` | ✅ Mapped |
| Mark Won/Lost | Action buttons | `PUT /deals/:id/won` / `PUT /deals/:id/lost` | ✅ Mapped |
| New Deal Modal | `{ dealName, company, value, stage, owner, probability, expectedCloseDate, tags, description }` | `POST /deals` | ✅ Mapped |
| Filter: Owner | Query param | `GET /deals?ownerId=<uuid>` | ✅ Mapped |
| Filter: Tags | Query param | `GET /deals?tags=Hot+Lead` | ✅ Mapped |
| Filter: Value Range | Query param | `GET /deals?valueMin=0&valueMax=50000000` | ⚠️ Not in doc 05 |
| Filter: Probability Range | Query param | `GET /deals?probMin=0&probMax=100` | ⚠️ Not in doc 05 |
| Pipeline Total Value | Computed client-side | — (frontend computation) | ✅ OK |
| Bulk Actions (table view) | Multi-select UI | ❌ No batch endpoint | 🔴 Gap |
| Reorder Stages | Drag pipeline stages | `PUT /pipelines/:id/stages/reorder` | ✅ Mapped |

**Gaps**: `valueMin/valueMax` and `probMin/probMax` filter params not defined in doc 05 — need to add to API Design.

---

### 2.4 Unified Inbox (`UnifiedInboxView.tsx`, `UnifiedChatPanel.tsx`, `UnifiedContactDetails.tsx`)

| Frontend Data | Shape | API Endpoint | Status |
|:--|:--|:--|:--:|
| Conversation List | `Conversation { id, channel, contactName, company, username, preview, timestamp, unreadCount, avatar, lastActive, leadNumber, phone, tags[], leadScore, activities[], messages[] }` | `GET /conversations` | ✅ Mapped |
| Messages | `Message { id, type, content, timestamp, sender, status, subject, to, from }` | `GET /conversations/:id/messages` | ✅ Mapped |
| Send Reply | Text input + send button | `POST /conversations/:id/messages` | ✅ Mapped |
| Channel Filter | Dropdown (whatsapp/email/instagram/facebook/all) | `GET /conversations?channel=whatsapp` | ✅ Mapped |
| Unread Count Badges | Count per conversation | `GET /conversations/unread-count` | ✅ Mapped |
| Lead Score | `{ value, stars }` | `GET /contacts/:id` → `leadScore` field | ⚠️ Derived |
| CRM Context Panel (activities) | Activity timeline in right panel | `GET /contacts/:id/timeline` | ✅ Mapped |
| Contact Details Card | Avatar, name, badge, phone, email, location | `GET /contacts/:id` | ✅ Mapped |
| Create Deal (modal) | `CreateDealModal` component | `POST /deals` | ✅ Mapped |
| Schedule Activity (modal) | `ScheduleActivityModal` component | `POST /activities` | ✅ Mapped |
| Assign Conversation | Assign to agent | `PUT /conversations/:id/assign` | ✅ Mapped |
| Resolve Conversation | Mark resolved | `PUT /conversations/:id/resolve` | ✅ Mapped |
| AI Smart Reply | Suggested replies | `POST /ai/smart-reply` | ✅ Mapped |
| AI Summarize | Conversation summary | `POST /ai/summarize` | ✅ Mapped |
| Canned Responses | Quick replies | `GET /canned-responses` | ✅ Mapped |
| WebSocket (real-time messages) | Socket events | WebSocket `/inbox` namespace | ✅ Mapped |

---

### 2.5 Campaigns (`CampaignsView.tsx`)

| Frontend Data | Shape | API Endpoint | Status |
|:--|:--|:--|:--:|
| Campaign List | `{ id, name, status, channel, recipientCount, sentCount, deliveredCount, readCount, createdAt }` | `GET /campaigns` | ✅ Mapped |
| Campaign Detail | Stats + content preview | `GET /campaigns/:id` | ✅ Mapped |
| Campaign Analytics | Delivery/read/click rates | `GET /campaigns/:id/analytics` | ✅ Mapped |
| Create Campaign | Multi-step wizard | `POST /campaigns` | ✅ Mapped |
| Schedule/Send Now | Action buttons | `POST /campaigns/:id/schedule` / `POST /campaigns/:id/send-now` | ✅ Mapped |
| Clone Campaign | Duplicate as draft | `POST /campaigns/:id/clone` | ✅ Mapped |
| Audience Segments | Segment selector | `GET /segments` | ✅ Mapped |

---

### 2.6 Products & Catalogues (`ProductsView.tsx`, `ManageCataloguesView.tsx`, `ConnectCatalogueView.tsx`, `CatalogMessageComposer.tsx`)

| Frontend Data | Shape | API Endpoint | Status |
|:--|:--|:--|:--:|
| Product List | `Product { id, name, image, status, price, createdAt, description, retailerId, category, link }` | `GET /products` | ✅ Mapped |
| Product Detail (drawer) | Same Product expanded | `GET /products/:id` | ✅ Mapped |
| Catalogue List | `Catalogue { id, name, productCount, status, lastSync }` | `GET /catalogues` | ✅ Mapped |
| Sync Products (Facebook) | External sync action | `POST /catalogues/:id/sync` | ✅ Mapped |
| Send Product via WhatsApp | Product → message | `POST /whatsapp/send` + `productId` payload | ✅ Mapped |
| Connect Catalogue (OAuth) | Facebook Commerce Manager | `POST /channels/facebook/connect` | ✅ Mapped (via existing channel OAuth) |

> **✅ Resolved**: Products & Catalogues now defined in Doc 05 §4.23 with 12 endpoints:
> `GET/POST/PUT/DELETE /products`, `GET/POST/PUT/DELETE /catalogues`, `POST /catalogues/:id/sync`, `POST/DELETE /catalogues/:id/products`

---

### 2.7 WA Pay (`WAPayView.tsx`, `PaymentTable.tsx`, `OrderPreview.tsx`, `OrderMessagesTab.tsx`, `PaymentActivitiesTab.tsx`)

| Frontend Data | Shape | API Endpoint | Status |
|:--|:--|:--|:--:|
| Payment List | `{ id, customer, amount, status, orderId, date, method }` | `GET /payments` | ✅ Mapped |
| Order Preview | Order + line items | `GET /orders/:id` | ✅ Mapped |
| Payment Activities | Payment event log | `GET /payments/:id` (gateway response) | ✅ Mapped |
| Order Message Templates | WhatsApp templates for orders | `POST /whatsapp/send` + `orderId` context | ✅ Mapped |
| Payment Status Updates | Status change events | `POST /webhooks/razorpay-commerce` | ✅ Mapped |

> **✅ Resolved**: WA Pay now defined in Doc 05 §4.24 with 10 endpoints:
> `GET/POST/PUT /orders`, `PUT /orders/:id/cancel`, `GET /payments`, `POST /payments/:id/refund`, `POST /orders/:id/payment-link`, `POST /webhooks/razorpay-commerce`

---

### 2.8 Automations & Workflows (`WorkflowBuilderView.tsx`, `automations/*`)

| Frontend Data | Shape | API Endpoint | Status |
|:--|:--|:--|:--:|
| Workflow List | `{ id, name, status, trigger, lastRun, executions }` | `GET /workflows` | ✅ Mapped |
| Workflow Detail (ReactFlow) | `{ nodes[], edges[], config }` | `GET /workflows/:id` | ✅ Mapped |
| Create/Update Workflow | Node/edge graph | `POST /workflows` / `PUT /workflows/:id` | ✅ Mapped |
| Activate/Deactivate | Toggle | `PUT /workflows/:id/activate` / `/deactivate` | ✅ Mapped |
| Execution History | `{ id, startedAt, status, steps[] }` | `GET /workflows/:id/executions` | ✅ Mapped |
| Templates ("Marketplace") | Pre-built workflows | `GET /workflows/templates` | ✅ Mapped |
| Install Template | Import template | `POST /workflows/templates/:id/install` | ✅ Mapped |
| AI Suggestions | `AISuggestion[]` (mockSuggestions) | `GET /workflows/:id/suggestions` | ✅ Mapped |
| Audit Logs | `AuditLogEntry[]` (mockAuditLogs) | `GET /audit-logs?entityType=workflow&entityId=:id` | ✅ Mapped |
| Workflow Versioning | `WorkflowVersion[]` (mockVersions) | `GET /workflows/:id/versions` | ✅ Mapped |
| Predictive Analytics | `PredictiveData` (mockPredictiveData) | `GET /workflows/:id/predictions` | ✅ Mapped |

> **✅ Resolved**: All workflow features now mapped. Core CRUD + advanced (suggestions, versioning, predictions, audit logs).

---

### 2.9 Reports & Analytics (`ReportsView.tsx`, `reports/ReportBuilderView.tsx`, `analytics/*`)

| Frontend Data | Shape | API Endpoint | Status |
|:--|:--|:--|:--:|
| Report List | Saved reports | `GET /reports` | ✅ Mapped |
| Report Builder | Custom report config | `POST /reports` | ✅ Mapped |
| Report Data | Chart/table data | `GET /reports/:id` | ✅ Mapped |
| Export Report | CSV/PDF download | `POST /reports/:id/export` | ✅ Mapped |
| Executive Summary | Aggregate KPIs | `GET /dashboard/kpis` | ✅ Mapped |
| Campaign Analytics | Channel performance | `GET /campaigns/:id/analytics` | ✅ Mapped |
| Conversation Analytics | Response times, volume | `GET /analytics/conversations` | ✅ Mapped |
| CSAT Analytics | Satisfaction scores | `GET /analytics/csat` | ✅ Mapped |
| Social Analytics | Social channel metrics | `GET /analytics/social` | ✅ Mapped |
| AI Agent Analytics | AI performance metrics | `GET /analytics/ai` | ✅ Mapped |
| AI Cost View | Token usage, costs | `GET /analytics/ai/costs` | ✅ Mapped |

---

### 2.10 SEO Module (`SEOView.tsx`, `seo/*`)

| Frontend Data | Shape | API Endpoint | Status |
|:--|:--|:--|:--:|
| SEO Dashboard | Domain scores, rankings | ❌ No SEO endpoints | 🔴 **NEW API** |
| Keyword Tracker | Keyword rankings over time | ❌ No SEO endpoints | 🔴 **NEW API** |
| Page Audit | On-page SEO analysis | ❌ No SEO endpoints | 🔴 **NEW API** |
| Content Optimizer | AI content suggestions | ❌ No SEO endpoints | 🔴 **NEW API** |

> **🔴 Full Gap**: SEO is a new module not in doc 05 — defer to Phase 5 or separate microservice.

---

### 2.11 Security & Settings (`SecurityView.tsx`, `SettingsView.tsx`, `DeveloperView.tsx`)

| Frontend Data | Shape | API Endpoint | Status |
|:--|:--|:--|:--:|
| Org Settings | Organization profile | `GET /organization` / `PUT /organization` | ✅ Mapped |
| Team Members | Member list + roles | `GET /organization/members` | ✅ Mapped |
| Invite Member | Email invitation | `POST /organization/members/invite` | ✅ Mapped |
| API Keys | Key management | `GET /api-keys` / `POST /api-keys` | ✅ Mapped |
| Webhooks | Endpoint management | `GET /webhooks` / `POST /webhooks` | ✅ Mapped |
| Billing | Subscription info | `GET /billing/subscription` | ✅ Mapped |
| Security Dashboard | 2FA, sessions, audit | ❌ No security dashboard endpoint | 🔴 **NEW API** |
| Usage Stats | Plan usage metrics | `GET /organization/usage` | ✅ Mapped |

---

### 2.12 Auth Pages (`auth/*`)

| Frontend Data | Shape | API Endpoint | Status |
|:--|:--|:--|:--:|
| Login | `{ email, password }` | `POST /auth/login` | ✅ Mapped |
| Register | `{ name, email, password, orgName }` | `POST /auth/register` | ✅ Mapped |
| Verify Email | `{ token }` | ❌ No verify email endpoint | ⚠️ Gap |
| Organization Setup | Onboarding wizard | `PUT /organization` (partial) | ⚠️ Needs setup flow |

---

### 2.13 AI Features (`AIView.tsx`, `ai/*`)

| Frontend Data | Shape | API Endpoint | Status |
|:--|:--|:--|:--:|
| AI Settings | Model config, prompts | ❌ No AI settings endpoint | 🔴 **NEW API** |
| AI Review Queue | AI-generated replies for approval | ❌ No review queue endpoint | 🔴 **NEW API** |
| Approval Queue | Pending AI actions | ❌ No approval endpoint | 🔴 **NEW API** |
| Follow-up Dashboard | AI-suggested follow-ups | ❌ No follow-up endpoint | 🔴 **NEW API** |
| Ask AI Chat Panel (`widgets/AskAIChatPanel`) | Conversational AI | `POST /ai/chatbot/query` | ✅ Mapped |

---

### 2.14 Mobile / PWA (`MobilePWAView.tsx`, `mobile/*`)

| Frontend Data | Shape | API Endpoint | Status |
|:--|:--|:--|:--:|
| Mobile Inbox | Same data as Unified Inbox | `GET /conversations` | ✅ Mapped |
| Quick Actions (swipe) | Same mutations | Existing endpoints | ✅ Mapped |
| Push Notifications | Subscription management | ❌ No push notification endpoint | 🔴 **NEW API** |
| Offline Queue | Queued actions when offline | — (client-side only) | ✅ OK |

---

## 3. Gap Summary

### 3.1 New API Modules Needed (not in doc 05)

| Module | Estimated Endpoints | Priority | Sprint |
|:--|:--:|:--:|:--:|
| **Products & Catalogues** | ~12 | ✅ Resolved | S09 |
| **WA Pay / Payments** | ~10 | ✅ Resolved | S10 |
| **Analytics (Conversation, CSAT, Social, AI)** | ~17 | ✅ Resolved | S08/S14 |
| **SEO** | ~14 | ✅ Resolved | Phase 7 |
| **AI Administration** | ~4 | ✅ Resolved | S13 |
| **Security Dashboard** | ~3 | ✅ Resolved | S17 |
| **Push Notifications** | ~2 | ✅ Resolved | S16 |
| **Total New Endpoints** | **~62** | | |

### 3.2 Existing Endpoints Needing Enhancement

| Endpoint | Enhancement | Why |
|:--|:--|:--|
| `GET /deals` | Add `valueMin`, `valueMax`, `probMin`, `probMax` query params | DealsKanbanView "More Filters" panel |
| `GET /contacts` | Add `leadScore` sort + filter | DashboardView "Hot Leads" widget |
| `POST /whatsapp/send` | Accept `productId` or `productPayload` | Product catalog send-via-WhatsApp |
| `GET /contacts` | Add batch operations endpoint (`POST /contacts/batch`) | ContactsView bulk select/actions |
| `POST /auth/verify-email` | New endpoint for email verification | Auth `VerifyEmailPage.tsx` |
| `POST /auth/setup-org` | New onboarding setup endpoint | Auth `OrganizationSetupPage.tsx` |

### 3.3 Frontend Data Shapes Not Matching API Response

| Component | Frontend Field | Expected API Field | Action |
|:--|:--|:--|:--|
| `ContactsView` | `initials`, `avatarColor` | Not stored in DB | Compute client-side from `name` |
| `ContactsView` | `owner.initials`, `owner.color` | `ownerId` → join `users` | Return nested `owner` object |
| `DealsKanbanView` | `ownerAvatar` | `ownerId` → join `users` | Return nested `owner` object |
| `UnifiedInboxView` | `leadScore.stars` | `leadScore` (0-100) | Compute stars client-side |
| `DashboardView` | `hotLeads[].contact` | Contact name from relation | Return nested contact object |
| `ProductsView` | `image` (URL) | File storage URL | MinIO presigned URL |

---

## 4. WebSocket Events Mapping

| Frontend Event | Direction | Payload | Use Case |
|:--|:--:|:--|:--|
| `message:new` | Server → Client | `{ conversationId, message }` | Real-time inbox messages |
| `message:status` | Server → Client | `{ messageId, status }` | Delivery/read receipts |
| `conversation:update` | Server → Client | `{ conversationId, changes }` | Assignment, resolution |
| `typing:start` / `typing:stop` | Bidirectional | `{ conversationId, userId }` | Typing indicators |
| `notification:new` | Server → Client | `{ type, title, body }` | Toast notifications |
| `deal:moved` | Server → Client | `{ dealId, fromStage, toStage }` | Real-time Kanban updates |
| `contact:updated` | Server → Client | `{ contactId, changes }` | Contact list live updates |

---

## 5. Data Flow Architecture

```mermaid
graph TB
    subgraph Frontend["React 19 + Vite (SPA)"]
        Views[View Components]
        Hooks[TanStack Query Hooks]
        Store[Zustand Stores]
        WS[WebSocket Client]
    end

    subgraph Backend["NestJS API"]
        REST[REST Controllers]
        WSGateway[WebSocket Gateway]
        Services[Service Layer]
    end

    Views --> Hooks
    Views --> Store
    Views --> WS

    Hooks -->|HTTP GET/POST/PUT/DELETE| REST
    WS -->|Socket.IO| WSGateway
    Store -->|Local state only| Store

    REST --> Services
    WSGateway --> Services
```

**Data Fetching Pattern** (to be implemented in Sprint 01):

```typescript
// TanStack Query hook for contacts
export function useContacts(filters: ContactFilters) {
  return useQuery({
    queryKey: ['contacts', filters],
    queryFn: () => apiClient.get('/contacts', { params: filters }),
    staleTime: 30_000,
  });
}

// Zustand store for UI state only (not server data)
export const useInboxStore = create((set) => ({
  selectedChannel: 'all' as Channel,
  setSelectedChannel: (channel: Channel) => set({ selectedChannel: channel }),
}));
```

---

## 6. Implementation Priority

### Sprint 01 (Foundation) — API Client Setup

| Task | Effort |
|:--|:--:|
| Create `apiClient.ts` (Axios + interceptors + auth headers) | 2h |
| Create TanStack Query provider + queryClient config | 1h |
| Create base hooks: `useContacts`, `useDeals`, `useConversations` | 4h |
| Create Zustand stores for UI state: `useInboxStore`, `useDealStore` | 2h |
| Replace hardcoded data in `DashboardView` with `useQuery` | 2h |
| Replace hardcoded data in `ContactsView` with `useQuery` | 2h |
| **Total** | **13h** |

### Sprint 03–08 (CRM MVP) — Connect Remaining Views

| View | Sprint | Endpoints Used | Effort |
|:--|:--:|:--|:--:|
| `DealsKanbanView` | S04 | 14 deal/pipeline endpoints | 4h |
| `UnifiedInboxView` | S05 | 10 conversation endpoints + WebSocket | 8h |
| `CampaignsView` | S08 | 10 campaign endpoints | 4h |
| `WorkflowBuilderView` | S07 | 10 workflow endpoints | 4h |
| Auth pages | S02 | 7 auth endpoints | 3h |
| Settings/Admin | S02 | 14 platform endpoints | 4h |
| **Total** | | | **27h** |

### Sprint 09+ (Social) — New API Modules

| Module | Sprint | New Endpoints | Effort |
|:--|:--:|:--:|:--:|
| Products & Catalogues | S09 | ~9 | 12h |
| WA Pay / Payments | S10 | ~6 | 10h |
| Analytics Suite | S14 | ~5 | 8h |
| AI Administration | S13 | ~4 | 6h |
| Security Dashboard | S17 | ~3 | 4h |
| **Total** | | **~27** | **40h** |

---

## 7. Endpoint Count Revision

| Category | Doc 05 (Original) | New (This Doc) | Total |
|:--|:--:|:--:|:--:|
| Core CRM | 71 | 0 | 71 |
| Communication | 15 | 0 | 15 |
| Marketing | 23 | 0 | 23 |
| AI | 4 | 4 | 8 |
| Platform | 14 | 3 | 17 |
| **Products & Catalogues** | 0 | 12 | 12 |
| **WA Pay** | 0 | 10 | 10 |
| **SEO/AEO/GEO** | 0 | 14 | 14 |
| **Analytics & Reporting** | 0 | 17 | 17 |
| **AI Administration** | 0 | 4 | 4 |
| **Security Dashboard** | 0 | 3 | 3 |
| **Push Notifications** | 0 | 2 | 2 |
| **Total** | **120** | **~66** | **~207** |

> **✅ All gaps resolved.** All 7 infrastructure gaps have been filled across Doc 05 §4.23–§4.29.
