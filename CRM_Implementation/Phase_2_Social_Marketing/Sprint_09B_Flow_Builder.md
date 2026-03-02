# Sprint 09B: Visual Chatbot Flow Builder

> **Goal**: Build a production-grade visual chatbot flow builder with React Flow, AI generation, and template gallery — achieving AiSensy feature parity  
> **Duration**: 5 days (can run concurrently with or after Sprint 09)  
> **Approach**: Option C (Hybrid) — Port WorkflowBuilder patterns first, then enhance incrementally  
> **Key References**:  
> - `Analysis/aisensy_flow_builder_reference.md` (2033 lines — original deep analysis)  
> - `Analysis/aisensy_flow_builder_live_analysis_feb15.md` (live session — templates, catalog mgmt)

> **Key Extraction Sources**: WorkflowBuilderView.tsx (own codebase — React Flow patterns), AiSensy (commercial — node types, AI generation, inline editing UX — study only), Typebot (FSL — drag-drop flow concepts — study only)

---

## Gap Analysis Summary

> The current `FlowBuilderView.tsx` is a **static CSS mockup** (hardcoded 5 nodes, SVG lines, no React Flow).  
> The `WorkflowBuilderView.tsx` in the same codebase **already uses React Flow** with drag-drop, minimap, and config panels.  
> **Strategy**: Port the working React Flow patterns from workflow → flow builder, then layer AiSensy-level features.

---

## Sprint Checklist

### Phase 1: Port React Flow Canvas + Core Nodes (Day 1–2)

- [ ] **T1.1** Replace `FlowCanvas.tsx` static SVG → React Flow `<ReactFlow>` wrapper (port from `WorkflowBuilderView.tsx`)
  - Use `useNodesState()`, `useEdgesState()`, `addEdge()`, `onConnect`
  - Add `<Background>`, `<Controls>`, `<MiniMap>` from `@xyflow/react`
  - Wire `onNodeClick`, `onPaneClick`, `onNodesChange`, `onEdgesChange`
- [ ] **T1.2** Create FlowStartNode custom component (green accent, keyword triggers display)
  - Handle: source (right side)
  - Data: `{ keywords: string[], isRegexEnabled: boolean }`
  - Visual: Green header bar, trigger keyword chips
- [ ] **T1.3** Create MessageNode (text + buttons) custom component (blue accent)
  - Handle: target (left), source per button (right, one per button for branching)
  - Data: `{ text: string, buttons: { label: string, type: 'reply' | 'url' }[] }`
  - Visual: WhatsApp-style message bubble preview, button list
- [ ] **T1.4** Create AskQuestionNode (yellow accent)
  - Handle: target (left), source (right)
  - Data: `{ question: string, variableName: string, type: 'text' | 'address' | 'location' | 'media' }`
  - Visual: Question text preview, variable capture indicator
- [ ] **T1.5** Create ConditionNode (orange accent, diamond or card shape)
  - Handle: target (top/left), source `yes` (right), source `no` (bottom/left)
  - Data: `{ attribute: string, operator: string, value: string }`
  - Visual: YES/NO branch indicators
- [ ] **T1.6** Create InterventionNode (red/orange accent)
  - Handle: target (left)
  - Data: `{ team: string, message: string }`
  - Visual: "Transfer to human" indicator
- [ ] **T1.7** Create APIRequestNode (blue/gray accent)
  - Handle: target (left), source `success` (right top), source `error` (right bottom)
  - Data: `{ method: string, url: string, headers: Record<string, string>, body: string }`
  - Visual: Method + URL preview, success/error branching
- [ ] **T1.8** Wire drag-from-sidebar-to-canvas using `onDrop` + `onDragOver` handlers
  - Update `NodePalette.tsx` to set `dataTransfer` on `onDragStart`
  - `FlowCanvas` receives `onDrop` → creates new node at drop position
  - Register all custom node types in `nodeTypes` map
- [ ] **T1.9** Add node deletion (click node → show delete button) and edge deletion
- [ ] **T1.10** Create initial demo flow (FlowStart → Message with 3 buttons → 3 branch nodes)

### Phase 2: Toolbar Features + Backend Integration (Day 3–3.5)

- [ ] **T2.1** Build FallbackModal component
  - Default Message: type dropdown (TEXT/TEMPLATE) + textarea + character count
  - Order Message: type dropdown + textarea + character count  
  - "Unrecognized Input" section: radio buttons (fallback / retry N times / transfer to human)
  - Wire to FlowToolbar "Fallback & Intents" button
- [ ] **T2.2** Wire AI generation bar in FlowToolbar
  - Input: prompt text field (centered, sparkle icon)
  - "Generate" button → calls `POST /api/v1/flows/generate`
  - Loading state: spinner + "Generating..."
  - Success: render returned `{ nodes, edges }` on canvas with auto-layout
  - "Previous Prompts" dropdown: last 5 prompts with timestamps, "Reuse" links
- [ ] **T2.3** Wire Save/Load API
  - "Save Changes" → `PUT /api/v1/flows/:id` with `{ nodes, edges, triggers, fallback }`
  - Load flow → `GET /api/v1/flows/:id` → populate React Flow state
  - "Active/Inactive" toggle → `PATCH /api/v1/flows/:id/status`
- [ ] **T2.4** Add node validation indicators
  - Incomplete nodes: red border + warning icon
  - Disconnected nodes: dashed border
  - Valid flow: all nodes connected from start to at least one endpoint
- [ ] **T2.5** Add character count to MessageNode (e.g., "127/1024") 
- [ ] **T2.6** Add API Request usage counter (e.g., "API Request 3/5")

### Phase 3: Inline Editing + Template Gallery (Day 3.5–5)

- [ ] **T3.1** Migrate MessageNode from side-panel config → inline editing
  - Textarea inside the node card for message text
  - Inline button editors (label input + type dropdown + delete)
  - "+ Add Button" link inside node (max 3, grayed if at limit)
  - "Set Delay", "Set Timeout" toggle controls in node footer
- [ ] **T3.2** Migrate FlowStartNode to inline editing
  - Keyword tag input inside node (chip pills with × remove)
  - Regex toggle inside node
  - Template selector inside node (up to 5)
- [ ] **T3.3** Migrate AskQuestionNode to inline editing
  - Question text input + variable name input inside node
  - Question type selector (text/address/location/media) inside node
- [ ] **T3.4** Migrate ConditionNode to inline editing
  - Attribute dropdown + operator dropdown + value input inside node
  - YES/NO labels on output handles
- [ ] **T3.5** Build TemplateGallery modal
  - Search bar + category filter pills (16 industries)
  - 3-column grid of template cards (icon, name, description, node count, API badge)
  - "Use Template" → clone template nodes/edges to canvas
  - 21 templates from `aisensy_flow_builder_reference.md` §12
  - Footer: "Don't see what you need? Use AI to generate →"
- [ ] **T3.6** Add 6 additional node types
  - SetAttributeNode: `{ attribute: string, value: string }`
  - AddTagNode: `{ tags: string[] }`
  - ConnectFlowNode: `{ targetFlowId: string }`
  - CatalogueMessageNode: `{ catalogId: string, headerText: string }` ← NEW (live analysis)
  - SingleProductNode: `{ productId: string, catalogId: string }` ← NEW (live analysis)
  - MultiProductNode: `{ productIds: string[], catalogId: string, sectionHeaders: string[] }` ← NEW (live analysis)
- [ ] **T3.7** Build Flow Preview overlay (read-only React Flow canvas)
  - Opens when user clicks "Flow Preview" button on any template card
  - Full-screen overlay with header: "✕ Close" + template icon + name + "Use Template" teal button
  - Read-only React Flow canvas: nodes visible, color-coded by type (green=start, blue=message, yellow=logic, orange=handoff, purple=end)
  - Dashed teal connection lines (curved bezier) — indicates read-only mode
  - Minimap (150×100px) + zoom controls (+/−/fit) — bottom-right
  - Canvas is pannable/zoomable but nodes are NOT selectable/draggable
  - No left sidebar, no toolbar — clean preview-only layout
  - Template badges (Essential/Popular/API) and % metrics on the card before opening
- [ ] **T3.7b** Build "Use Template" → Editor interaction flow
  - From template card "Use this Template" button OR Flow Preview overlay "Use Template" button:
    1. Clone template via `POST /api/v1/flows/templates/:id/clone` → creates new flow with template nodes
    2. Navigate to Flow Editor (`/flows/:newFlowId/edit`) with template nodes pre-loaded on canvas
    3. Flow name auto-set to "Template Name (Copy)" with blinking cursor for renaming
    4. Show success toast (green, auto-dismiss 4s): "✅ Template loaded successfully! 8 nodes loaded."
    5. Show optional onboarding tooltip on Flow Start node: "👋 Start here!" (dismissable)
  - Connections become solid teal lines (editable mode vs dashed in preview)
  - Canvas auto-fits to show all pre-loaded nodes with comfortable padding
- [ ] **T3.8** Add Catalog Management sidebar (Manage Catalogues + Products + Connect Catalogue)
  - Connect Catalogue wizard: Meta Commerce Manager / Shopify connector
  - Products browser: shows individual items from connected catalogs
  - Wire catalog data into CatalogueMessage/SingleProduct/MultiProduct nodes
- [ ] **T3.9** Add flow quota display ("Total Quota: N Flows" + "Purchase more flows" upsell)
- [ ] **T3.10** Add undo/redo (Ctrl+Z / Ctrl+Shift+Z) using React Flow history
- [ ] **T3.11** Add keyboard shortcuts: Delete (remove selected), Ctrl+S (save), Ctrl+A (select all)
- [ ] **T3.12** Add flow export/import (JSON download/upload)

### Phase 4: Testing & Verification (Day 5)

- [ ] **T4.1** Write unit tests for all 8+ custom node components (render, handle positions, data display)
- [ ] **T4.2** Write integration test: drag node from sidebar → verify it appears on canvas
- [ ] **T4.3** Write integration test: connect two nodes → verify edge created
- [ ] **T4.4** Write integration test: save flow → reload → verify identical state  
- [ ] **T4.5** Write E2E test: complete flow creation (start → message → question → handoff)
- [ ] **T4.6** Verify all node types render correctly at different zoom levels
- [ ] **T4.7** Verify fallback modal saves and loads correctly
- [ ] **T4.8** Cross-browser test: Chrome, Firefox, Edge

---

### Phase 5: Drag-and-Drop Fix + NL Flow Builder (Day 5+)

> **Source**: `Frontend/docs/drag-drop-flow-builder-fix.md` + `Planning/25_NL_Flow_Builder_Architecture.md`

- [ ] **T5.1** Apply drag-and-drop fix to FlowCanvas.tsx
  - Add `reactFlowWrapper` ref and `reactFlowInstance` state
  - Implement `onDrop` handler with `reactFlowInstance.screenToFlowPosition()` for correct node placement
  - Implement `onDragOver` with `event.preventDefault()` and `dropEffect = 'move'`
  - Wire `onInit` to set `reactFlowInstance`
  - Add `getNodeTypeFromDragData()` helper for type mapping
  - See: `Frontend/docs/drag-drop-flow-builder-fix.md` for exact implementation
- [ ] **T5.2** Test DnD fix — verify nodes drop at cursor position (not top-left corner)
- [ ] **T5.3** Create `NLFlowBuilder.tsx` — natural language input panel
  - Large text area with placeholder examples
  - [Generate Flow] button → `POST /api/v1/flows/parse-natural-language` (flowType: "chatbot")
  - Confidence badge display (high/medium/low with color coding)
  - Preview generated flow before applying to canvas
- [ ] **T5.4** Create `NLFlowHistory.tsx` — prompt history sidebar
  - Shows last 10 NL prompts with timestamps
  - "Reuse" link on each to re-generate
  - "Clear History" action
- [ ] **T5.5** Handle NL generation edge cases
  - Low confidence (<70%): show warning banner "AI low confidence — please review carefully"
  - Partial success: show generated flow + list of unresolved intents
  - Error: show suggestions for better prompts
- [ ] **T5.6** Add NL parse analytics tracking
  - Track: prompt text, confidence score, user accepted/rejected, edit distance after acceptance
  - Store in `nl_parse_history` table (see Planning/25_NL_Flow_Builder_Architecture.md §5)
- [ ] **T5.7** Add Hindi/Hinglish language support for NL input
  - Detect language automatically
  - Show translated prompt preview for non-English inputs
  - Display generated node labels in user's language preference

---

## Technical Architecture

### Prisma Schema Extensions (adds to Sprint 09 ChatbotFlow)

```prisma
model ChatbotFlow {
  id            String    @id @default(cuid())
  orgId         String
  name          String
  description   String?
  isActive      Boolean   @default(false)
  
  // Visual builder data (NEW — Sprint 09B)
  nodes         Json      // FlowNode[] — React Flow node array
  edges         Json      // FlowEdge[] — React Flow edge array
  triggers      Json      // { keywords: string[], regex: string[], templates: string[], campaigns: string[] }
  fallback      Json?     // { defaultMessage: { type: string, content: string }, orderMessage: { type: string, content: string }, unrecognizedBehavior: string, maxRetries: number }
  
  // Metadata
  version       Int       @default(1)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  createdBy     String
  
  // Relations
  organization  Organization @relation(fields: [orgId], references: [id])
  sessions      FlowSession[]
  analytics     FlowAnalytics[]
  
  @@index([orgId])
  @@map("chatbot_flows")
}

model FlowSession {
  id                String    @id @default(cuid())
  flowId            String
  contactId         String
  currentNodeId     String
  state             Json      @default("{}")  // Variables collected: { name: "John", email: "..." }
  status            String    @default("active")  // active | completed | abandoned | transferred
  startedAt         DateTime  @default(now())
  lastInteractionAt DateTime  @updatedAt
  completedAt       DateTime?
  
  flow    ChatbotFlow @relation(fields: [flowId], references: [id], onDelete: Cascade)
  
  @@index([flowId])
  @@index([contactId])
  @@map("flow_sessions")
}

model FlowAnalytics {
  id             String   @id @default(cuid())
  flowId         String
  nodeId         String
  totalReached   Int      @default(0)
  totalCompleted Int      @default(0)
  dropOffRate    Float    @default(0)
  avgTimeSpent   Float?   // seconds
  date           DateTime @db.Date
  
  flow    ChatbotFlow @relation(fields: [flowId], references: [id], onDelete: Cascade)
  
  @@unique([flowId, nodeId, date])
  @@index([flowId])
  @@map("flow_analytics")
}
```

### TypeScript Interfaces

```typescript
// Node type definitions for React Flow
type FlowNodeType = 
  | 'flowStart' 
  | 'message' 
  | 'askQuestion' 
  | 'condition' 
  | 'intervention' 
  | 'apiRequest'
  | 'setAttribute' 
  | 'addTag' 
  | 'connectFlow'
  | 'catalogueMessage'  // NEW — from live analysis
  | 'singleProduct'     // NEW — from live analysis
  | 'multiProduct';     // NEW — from live analysis

interface FlowStartData {
  keywords: string[];
  regexEnabled: boolean;
  regexPattern: string;
  templateTriggers: string[];
  campaignTriggers: string[];
}

interface MessageData {
  text: string;
  buttons: Array<{ id: string; label: string; type: 'reply' | 'url'; url?: string }>;
  delay?: number;        // seconds
  timeout?: number;      // seconds
  hasTimeout: boolean;
}

interface AskQuestionData {
  question: string;
  variableName: string;  // e.g., "$customer_name"
  inputType: 'text' | 'address' | 'location' | 'media' | 'number' | 'email';
  validation?: string;   // regex pattern
}

interface ConditionData {
  attribute: string;     // e.g., "$budget"
  operator: 'equals' | 'notEquals' | 'greaterThan' | 'lessThan' | 'contains' | 'startsWith' | 'endsWith' | 'exists';
  value: string;
}

interface APIRequestData {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  url: string;
  headers: Record<string, string>;
  body: string;
  responseMapping: Array<{ jsonPath: string; variable: string }>;
}

interface InterventionData {
  team: string;          // e.g., "Sales Team"
  message: string;       // Message to agent
  priority: 'low' | 'medium' | 'high';
}

interface SetAttributeData {
  attribute: string;     // CRM field name
  value: string;         // Static or $variable
}

interface AddTagData {
  tags: string[];
}

interface ConnectFlowData {
  targetFlowId: string;
  targetFlowName: string;
}
```

### API Endpoints (14 new)

| Method | Endpoint | Purpose | Auth |
|--------|----------|---------|------|
| `GET` | `/api/v1/flows` | List flows (paginated, org-scoped) | RBAC: MEMBER+ |
| `POST` | `/api/v1/flows` | Create new flow | RBAC: ADMIN+ |
| `GET` | `/api/v1/flows/:id` | Get flow (nodes + edges + triggers + fallback) | RBAC: MEMBER+ |
| `PUT` | `/api/v1/flows/:id` | Save flow changes | RBAC: ADMIN+ |
| `DELETE` | `/api/v1/flows/:id` | Delete flow | RBAC: ADMIN+ |
| `PATCH` | `/api/v1/flows/:id/status` | Toggle active/inactive | RBAC: ADMIN+ |
| `POST` | `/api/v1/flows/generate` | AI generate flow from prompt | RBAC: ADMIN+ |
| `GET` | `/api/v1/flows/templates` | List template gallery | RBAC: MEMBER+ |
| `POST` | `/api/v1/flows/templates/:id/clone` | Clone template as new flow | RBAC: ADMIN+ |
| `GET` | `/api/v1/flows/:id/analytics` | Flow performance metrics | RBAC: MEMBER+ |
| `GET` | `/api/v1/catalogs` | List connected catalogs | RBAC: MEMBER+ |
| `POST` | `/api/v1/catalogs/connect` | Connect Meta/Shopify catalog | RBAC: ADMIN+ |
| `GET` | `/api/v1/catalogs/:id/products` | List products from catalog | RBAC: MEMBER+ |
| `GET` | `/api/v1/flows/quota` | Get flow quota for current plan | RBAC: MEMBER+ |

### Frontend File Structure

```
src/app/components/flow-builder/
├── FlowBuilderView.tsx          # Main view (REWRITE from scratch)
├── FlowCanvas.tsx               # React Flow wrapper (REWRITE — port from WorkflowBuilder)
├── FlowToolbar.tsx              # Toolbar (KEEP — enhance with working handlers)
├── NodePalette.tsx              # Sidebar (ENHANCE — add drag handlers + 3rd section)  
├── FallbackModal.tsx            # NEW — Fallback & Intents config modal
├── AIGenerationBar.tsx          # NEW — extracted from toolbar for complexity
├── TemplateGallery.tsx          # NEW — template browser modal
├── TemplatePreview.tsx          # NEW — read-only Flow Preview modal
├── CatalogManager.tsx           # NEW — Manage Catalogues + Products sidebar
├── FlowQuotaBanner.tsx          # NEW — quota display + upsell
├── nodes/
│   ├── FlowStartNode.tsx        # NEW
│   ├── MessageNode.tsx          # NEW
│   ├── AskQuestionNode.tsx      # NEW
│   ├── ConditionNode.tsx        # NEW (adapt from workflow/WorkflowNodes.tsx)
│   ├── InterventionNode.tsx     # NEW
│   ├── APIRequestNode.tsx       # NEW
│   ├── SetAttributeNode.tsx     # NEW
│   ├── AddTagNode.tsx           # NEW
│   ├── ConnectFlowNode.tsx      # NEW
│   ├── CatalogueMessageNode.tsx # NEW — from live analysis
│   ├── SingleProductNode.tsx    # NEW — from live analysis
│   └── MultiProductNode.tsx     # NEW — from live analysis
├── edges/
│   └── AnimatedEdge.tsx         # NEW — bezier with animation
└── hooks/
    ├── useFlowState.ts          # NEW — Zustand store for flow state
    ├── useDragAndDrop.ts        # NEW — sidebar-to-canvas drag handlers
    ├── useFlowValidation.ts     # NEW — validate connections, required fields
    └── useUndoRedo.ts           # NEW — undo/redo stack
```

### AI Flow Generation System Prompt

```typescript
const FLOW_GENERATION_SYSTEM_PROMPT = `You are an expert WhatsApp chatbot flow designer.
Generate a valid JSON flow definition based on the user's description.

Available node types:
- flowStart: Entry point with keyword triggers
- message: Text message with up to 3 reply buttons  
- askQuestion: Collect user input (text, address, location, media)
- condition: Branch based on variable value (operators: equals, greaterThan, lessThan, contains)
- apiRequest: Call external API (GET/POST)
- setAttribute: Save value to CRM field
- addTag: Tag the contact for segmentation
- intervention: Transfer to human agent

Rules:
1. Every flow MUST start with exactly one flowStart node
2. Every message node can have 0-3 buttons, each creating a branch
3. Variables captured by askQuestion use $ prefix (e.g., $customer_name)
4. Condition nodes must have exactly 2 outputs: "yes" and "no"
5. Position nodes in a readable left-to-right layout
6. Avoid orphan nodes (every node must be connected)

Output format:
{
  "nodes": [{ "id": string, "type": FlowNodeType, "position": { "x": number, "y": number }, "data": NodeData }],
  "edges": [{ "id": string, "source": string, "target": string, "sourceHandle"?: string, "label"?: string }],
  "triggers": { "keywords": string[] }
}`;
```

---

## Acceptance Criteria

| # | Criteria | Test Method |
|:-:|---------|-------------|
| AC1 | User can drag nodes from sidebar to canvas | E2E test |
| AC2 | User can connect nodes by dragging between handles | E2E test |
| AC3 | All 9 node types render with correct styling and handles | Unit test |
| AC4 | Inline editing works for Message, FlowStart, Question, Condition nodes | E2E test |
| AC5 | AI prompt generates a valid flow and renders it on canvas | Integration test |
| AC6 | Fallback & Intents modal saves/loads correctly | Integration test |
| AC7 | Template gallery shows 21 templates, clone creates new flow | Integration test |
| AC8 | Save/Load preserves exact node positions, data, and connections | Integration test |
| AC9 | Active/Inactive toggle changes flow status | API test |
| AC10 | Flow validation catches disconnected nodes, missing required fields | Unit test |

---

## Sprint Metrics

| Metric | Value |
|--------|-------|
| Duration | 6–7 days (5 original + 1–2 for DnD fix + NL builder) |
| New files | ~27 (24 original + NLFlowBuilder, NLFlowHistory, DnD fix) |
| Modified files | 3 (FlowBuilderView.tsx, FlowToolbar.tsx, NodePalette.tsx) |
| New DB tables | 4 (FlowSession, FlowAnalytics, nl_parse_history, nl_feedback) |
| New API endpoints | 15 (14 original + NL parse endpoint) |
| New UI components | 12 node types + 5 modals/panels + 4 hooks + NL builder panel |
| Lines estimated | ~4,200 |
| Tests | ~14 (unit + integration + E2E) |

---

## Cross-References

- **Sprint 09** T4.1–T4.4, T4.6: Backend chatbot engine, Prisma models, CRM integration
- **Sprint 09** T4.5: ~~Build visual flow builder UI~~ → **This sprint (09B)**
- **Analysis (original)**: `Analysis/aisensy_flow_builder_reference.md` — 21 templates, node specs, AI generation
- **Analysis (live)**: `Analysis/aisensy_flow_builder_live_analysis_feb15.md` — 8 new templates, catalog mgmt, template UX
- **Figma Prompts**: `Planning/23_UI_UX_Figma_Prompts.md` — 6 flow builder prompts (Sprint 09B section)
- **DnD Fix**: `Frontend/docs/drag-drop-flow-builder-fix.md` — onDrop/onDragOver/onInit handler implementation
- **NL Flow Builder**: `Planning/25_NL_Flow_Builder_Architecture.md` — API contract, parsing logic, confidence scoring
- **Phase 9 Automations**: `Implementation/Phase_9_Automations/Sprint_32_Enhanced_Builder.md` — shares builder patterns

---

## Extraction Source Map

| Feature | Source | License | Extraction Level |
|---------|--------|---------|-----------------|
| React Flow canvas patterns | Own codebase (`WorkflowBuilderView.tsx`) | N/A | Direct port |
| Custom node patterns | Own codebase (`WorkflowNodes.tsx`) | N/A | Adapt pattern |
| Node type taxonomy | AiSensy (commercial) | Study only | Design reference |
| AI generation concept | AiSensy (commercial) | Study only | Original implementation |
| Template gallery | AiSensy reference doc | Study only | Original designs |
| Inline editing UX | AiSensy (commercial) | Study only | Original implementation |
| Drag-drop patterns | React Flow docs (MIT) | MIT | Library usage |

> **AGPL/FSL Code**: None used. Typebot (FSL) was studied for concepts only — all code is original or MIT-licensed.
