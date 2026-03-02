# Sprint 32: Enhanced Workflow Builder

> **Phase**: 9 — Automations | **Duration**: 5–6 days  
> **Goal**: Advanced visual workflow builder with 8+ node types, configuration panels, test run, and canvas improvements  
> **Status**: `NOT_STARTED`  
> **Depends On**: Sprint 31 (Templates Gallery) + Sprint 07 (Backend Engine)  
> **Source**: [AUTOMATIONS_IMPLEMENTATION_PLAN.md](../../Frontend/docs/AUTOMATIONS_IMPLEMENTATION_PLAN.md) — Sprint 4

---

## Sprint Checklist

### Day 1–2: Node Types

- [ ] **T1.1** Create `TriggerNode.tsx` — entry point node
  - 3 trigger categories: Entity Event, Schedule, Webhook
  - Entity Event: entity type (Contact/Deal/Activity) + event (Created/Updated/Deleted/Stage Changed)
  - Schedule: cron expression builder (every X hours/days, specific time)
  - Webhook: URL + method + sample payload display
  - Style: green left border, lightning icon, "When..." label
- [ ] **T1.2** Create `ConditionNode.tsx` — if/else branching
  - Multiple conditions with AND/OR groups
  - Field picker: entity attributes (name, email, stage, value, etc.)
  - Operator picker: equals, contains, greater than, is empty, etc.
  - Two output handles: "Yes" (right/green) and "No" (bottom/red)
  - Add condition button, remove condition, nest groups
- [ ] **T1.3** Create `ActionNode.tsx` — action execution
  - Action types: Send Email, Send WhatsApp, Update Field, Create Activity, Assign Owner, Add Tag, Remove Tag
  - Each action type shows relevant config (email template picker, WhatsApp template, field + value, etc.)
  - Style: blue left border, action-specific icon
- [ ] **T1.4** Create `DelayNode.tsx` — wait/pause
  - Duration input: number + unit (minutes, hours, days)
  - Optional: "Wait until" (specific day/time)
  - Style: gray/amber, clock icon
- [ ] **T1.5** Create `SplitNode.tsx` — A/B test
  - Percentage split: two configurable paths (e.g., 50/50, 70/30)
  - Named variants: "Path A" / "Path B"
  - Two output handles with percentage labels
- [ ] **T1.6** Create `LoopNode.tsx` — iterate over list
  - Input: array field selector (e.g., "contact.tags", "deal.products")
  - Body: sub-flow for each iteration
  - Max iterations safety limit
- [ ] **T1.7** Create `WebhookNode.tsx` — HTTP call
  - Method: GET/POST/PUT/DELETE
  - URL, headers, body (JSON editor)
  - Response mapping: JSONPath → variable
  - Timeout and retry config
- [ ] **T1.8** Create `SubflowNode.tsx` — call another workflow
  - Workflow picker dropdown (shows active workflows)
  - Data passing: input variables mapping
  - Wait for completion toggle

### Day 3–4: Builder Canvas & Toolbar

- [ ] **T2.1** Create `AutomationsBuilderView.tsx`
  - Full-width React Flow canvas
  - Page header: workflow name (editable inline) + status badge + "Save" + "Activate" buttons
  - Back button → /automations/workflows
- [ ] **T2.2** Create `BuilderCanvas.tsx` — React Flow wrapper
  - `useNodesState()`, `useEdgesState()`, `onConnect`
  - Drag-and-drop from toolbar palette (uses reactflow DnD pattern)
  - `onDrop`, `onDragOver`, `onInit` handlers (ref: drag-drop-flow-builder-fix.md)
  - Mini-map (bottom-right), zoom controls (+/-/fit)
  - Grid background with snap-to-grid
  - Canvas context menu (right-click): Add Node, Paste, Select All
- [ ] **T2.3** Create `BuilderToolbar.tsx` — left sidebar palette
  - Draggable node cards by category:
    - Triggers: Entity Event, Schedule, Webhook
    - Logic: Condition, Delay, Split, Loop
    - Actions: Email, WhatsApp, Update Field, Create Activity, Assign, Tag
    - Advanced: Webhook, Subflow
  - Search filter for node types
  - Each card: icon + name + drag handle
  - `onDragStart` sets `event.dataTransfer.setData('application/reactflow', nodeType)`
- [ ] **T2.4** Create `NodeConfigPanel.tsx` — right sidebar
  - Opens when a node is selected on canvas
  - Shows node-type-specific configuration form
  - Title, description, icon matching selected node type
  - "Delete Node" button at bottom (red)
  - Close button (×) or deselect to hide

### Day 4–5: Test Run & Canvas Features

- [ ] **T3.1** Create `TestRunPanel.tsx` — bottom panel
  - "Test Run" button in toolbar
  - Mock data input — auto-generated or user-defined test entity
  - Execution simulation: highlight nodes as they execute (green glow → next)
  - Step-by-step trace: show condition results, action outputs
  - Final result: ✅ Success / ❌ Failed with details
- [ ] **T3.2** Implement undo/redo (Ctrl+Z / Ctrl+Shift+Z)
  - Track node/edge state history (max 50 steps)
  - Undo/redo buttons in toolbar
- [ ] **T3.3** Implement keyboard shortcuts
  - Delete: remove selected node(s)
  - Ctrl+S: save workflow
  - Ctrl+A: select all
  - Ctrl+D: duplicate selected node
  - Escape: deselect / close panel
- [ ] **T3.4** Implement auto-save (debounced 3s after last change)
  - Visual indicator: "Saving..." → "All changes saved ✓"
- [ ] **T3.5** Implement node validation
  - Red outline on invalid nodes (missing required fields)
  - Validation errors shown in config panel
  - "Validate" button → checks all nodes before activation

### Day 5–6: Polish

- [ ] **T4.1** Implement edge labels and styles
  - Condition edges: "Yes" (green) / "No" (red) labels
  - Split edges: percentage labels
  - Animated flow: dashed line animation for active edges
- [ ] **T4.2** Implement node grouping / commenting
  - Select multiple nodes → group
  - Add comment boxes (yellow sticky notes on canvas)
- [ ] **T4.3** Implement copy/paste nodes (Ctrl+C/V)
  - Paste creates offset copies
  - Works across workflows (via clipboard)
- [ ] **T4.4** Responsive builder for tablets (1024px+)
  - Collapsible toolbar and config panels on smaller screens

---

## New Files (12)

| File | Purpose |
|------|---------|
| `src/app/views/automations/AutomationsBuilderView.tsx` | Builder page |
| `src/app/components/automations/builder/BuilderCanvas.tsx` | React Flow canvas |
| `src/app/components/automations/builder/BuilderToolbar.tsx` | Node palette |
| `src/app/components/automations/builder/NodeConfigPanel.tsx` | Config sidebar |
| `src/app/components/automations/builder/TestRunPanel.tsx` | Test execution panel |
| `src/app/components/automations/builder/nodes/TriggerNode.tsx` | Trigger node |
| `src/app/components/automations/builder/nodes/ConditionNode.tsx` | Condition node |
| `src/app/components/automations/builder/nodes/ActionNode.tsx` | Action node |
| `src/app/components/automations/builder/nodes/DelayNode.tsx` | Delay node |
| `src/app/components/automations/builder/nodes/SplitNode.tsx` | Split node |
| `src/app/components/automations/builder/nodes/WebhookNode.tsx` | Webhook node |
| `src/app/components/automations/builder/nodes/SubflowNode.tsx` | Subflow node |

## Modified Files (2)

| File | Changes |
|------|---------|
| `src/app/services/automations.api.ts` | Builder save/load, test run endpoints |
| `src/app/types/automations.types.ts` | Node type definitions, builder state types |

---

## ✅ Sprint 32 Deliverables

1. ✅ 8+ node types with full configuration
2. ✅ Drag-and-drop from toolbar palette to canvas
3. ✅ Right-side config panel for selected node
4. ✅ Test run with mock data and visual trace
5. ✅ Undo/redo, keyboard shortcuts, auto-save
6. ✅ Node validation before activation
7. ✅ Edge labels (Yes/No, percentages)
8. ✅ Mini-map and zoom controls
9. ✅ Copy/paste, node grouping, comments

---

**Estimated LOC**: ~3,500  
**Risk**: High — most complex sprint (visual builder, DnD, state management)
