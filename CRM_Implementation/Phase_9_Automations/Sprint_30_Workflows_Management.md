# Sprint 30: Workflows List & Management

> **Phase**: 9 — Automations | **Duration**: 3–4 days  
> **Goal**: Full CRUD for workflows with search, filter, bulk actions, and create workflow modal  
> **Status**: `NOT_STARTED`  
> **Depends On**: Sprint 29 (Foundation)  
> **Source**: [AUTOMATIONS_IMPLEMENTATION_PLAN.md](../../Frontend/docs/AUTOMATIONS_IMPLEMENTATION_PLAN.md) — Sprint 2

---

## Sprint Checklist

### Day 1–2: Workflows List View

- [ ] **T1.1** Create `AutomationsWorkflowsView.tsx`
  - Page title: "My Workflows" + count badge "(24 workflows)"
  - Top-right: "+ Create Workflow" button (blue, filled)
  - View toggle: Grid (default) | List — pills, right of title
- [ ] **T1.2** Create `WorkflowCard.tsx` — grid card (280×200px)
  - Top: Category icon + name (bold) + "⋮" menu
  - Status toggle: Active/Paused switch (green/gray)
  - Stats row: "245 runs" | "98.5% success" | "Last run: 2h ago"
  - Bottom: Category badge ("Lead Management" — blue pill) + owner avatar
  - Hover: subtle shadow lift, show "Edit" overlay
  - Menu items: Edit, Duplicate, View Logs, Export, Delete
- [ ] **T1.3** Create `WorkflowListItem.tsx` — row variant
  - Columns: Name | Status (toggle) | Category | Runs | Success % | Last Run | Owner | Actions
  - Compact 48px row height, checkbox left for bulk select
- [ ] **T1.4** Create `WorkflowFilters.tsx`
  - Filter dropdowns (inline, horizontal):
    - Status: All | Active | Paused | Failed
    - Category: All | Lead Management | Deal Pipeline | Contact | WhatsApp | Task | Advanced
    - Owner: All team members (multi-select)
    - Sort: Newest | Oldest | Most Runs | Name A-Z
  - Active filters show as removable pills below filter row
- [ ] **T1.5** Create `WorkflowSearch.tsx`
  - Debounced search (300ms) with search icon
  - Searches name and description fields
  - Placeholder: "Search workflows..."

### Day 2–3: Create & Manage Workflows

- [ ] **T2.1** Create `CreateWorkflowModal.tsx` — centered modal
  - Title: "Create New Workflow"
  - Form fields:
    - Name (required, 100 char max)
    - Description (optional, textarea)
    - Category (dropdown: Lead, Deal, Contact, WhatsApp, Task, Custom)
    - Trigger Type (dropdown: Entity Event, Schedule, Webhook, Manual)
    - Entity Type (conditional: Contact, Deal, Activity, etc.)
    - Trigger Event (conditional: Created, Updated, Deleted, Stage Changed)
  - Buttons: "Cancel" (outline) | "Create & Open Builder" (blue filled)
  - After create → redirect to `/automations/builder/:newId`
- [ ] **T2.2** Implement Edit workflow (inline rename + modal for full edit)
- [ ] **T2.3** Implement Duplicate workflow (POST /workflows/:id/duplicate)
  - Auto-name: "Copy of [Original Name]"
  - New workflow starts in Paused state
- [ ] **T2.4** Implement Delete workflow (confirmation modal)
  - Warning: "This will permanently delete 'Lead Assignment' and all its execution logs."
  - "Delete" button red, requires confirmation
- [ ] **T2.5** Implement activate/deactivate toggle (PATCH /toggle)
  - Toggle switch on card — instant update with optimistic UI
  - Toast: "Workflow activated" / "Workflow paused"

### Day 3–4: Bulk Actions & Polish

- [ ] **T3.1** Create `BulkActionsBar.tsx` — appears when 2+ workflows selected
  - "3 selected" count + actions: Activate All | Pause All | Export | Delete
  - Fixed bottom bar or sticky header
  - Multi-select: checkbox on each card/row + "Select All" header checkbox
- [ ] **T3.2** Implement pagination (20 per page)
  - "Showing 1–20 of 24 workflows"
  - Page navigation: [1] [2] [>]
- [ ] **T3.3** Implement export workflow (JSON download)
  - Single: from card menu "Export" → downloads workflow.json
  - Bulk: exports selected as zip
- [ ] **T3.4** Add empty state for no workflows
  - Illustration + "No workflows yet"
  - "Create your first workflow in minutes"
  - [Create Workflow] [Browse Templates] buttons
- [ ] **T3.5** Add loading skeletons for grid and list views

---

## New Files (6)

| File | Purpose |
|------|---------|
| `src/app/views/automations/AutomationsWorkflowsView.tsx` | Workflows list page |
| `src/app/components/automations/workflows/WorkflowCard.tsx` | Grid card |
| `src/app/components/automations/workflows/WorkflowListItem.tsx` | List row |
| `src/app/components/automations/workflows/WorkflowFilters.tsx` | Filters |
| `src/app/components/automations/workflows/WorkflowSearch.tsx` | Search |
| `src/app/components/automations/workflows/CreateWorkflowModal.tsx` | Create modal |

## Modified Files (1)

| File | Changes |
|------|---------|
| `src/app/services/automations.api.ts` | Add CRUD + bulk endpoints |

---

## ✅ Sprint 30 Deliverables

1. ✅ View all workflows in grid or list layout
2. ✅ Filter by status, category, owner
3. ✅ Search workflows by name
4. ✅ Create new workflow with trigger configuration
5. ✅ Edit, duplicate, delete workflows
6. ✅ Toggle active/paused state
7. ✅ Bulk operations (activate, pause, export, delete)
8. ✅ Pagination for large lists
9. ✅ Empty states and loading skeletons

---

**Estimated LOC**: ~1,500  
**Risk**: Low–Medium — standard CRUD UI
