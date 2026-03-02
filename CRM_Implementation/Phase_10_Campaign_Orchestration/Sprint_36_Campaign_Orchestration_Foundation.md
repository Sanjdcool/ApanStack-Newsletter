# Sprint 36: Campaign Orchestration Foundation

> **Phase**: 10 — Campaign Orchestration | **Duration**: 5–6 days  
> **Goal**: Establish campaign journey infrastructure — Prisma data models, orchestrator service, basic React Flow canvas, journey CRUD, sidebar/routing integration  
> **Status**: `NOT_STARTED`  
> **Depends On**: Sprint 35 (AI & Advanced — Phase 9 complete), Sprint 07 (Workflow Engine), Sprint 11 (Campaign Engine), Sprint 32 (Enhanced Builder)  
> **Source**: [26_Campaign_Orchestration_Feasibility.md](../../Planning/26_Campaign_Orchestration_Feasibility.md) — Section 6 & 10

---

## Context

This sprint creates the **foundation layer** for the n8n-style Campaign Orchestration engine. It merges the Workflow Engine (Sprint 07) and Campaign Engine (Sprint 11) into a new `CampaignOrchestrator` service, introduces the `CampaignJourney` and `JourneyEnrollment` Prisma models, and scaffolds the visual campaign builder canvas (extending Sprint 32's React Flow builder).

### What We Reuse (70%+ from existing sprints)

| Component | From Sprint | Reusability |
|-----------|-------------|-------------|
| Workflow execution engine | Sprint 07 | ✅ 100% — processNode(), condition evaluator |
| Campaign send queue (BullMQ) | Sprint 11 | ✅ 100% — throttled message dispatch |
| Audience segmentation | Sprint 11 | ✅ 100% — dynamic/static segments, AND/OR rules |
| React Flow canvas + DnD | Sprint 32 | ✅ 85% — BuilderCanvas, BuilderToolbar pattern |
| Node config panel | Sprint 32 | ✅ 80% — NodeConfigPanel, form pattern |
| WhatsApp API layer | Sprint 09 | ✅ 100% — template sends, delivery webhooks |
| Instagram/FB API layer | Sprint 10 | ✅ 100% — Meta Graph API send |

### Extraction References

| Feature | Source Repo | Files | License | Action |
|---------|------------|-------|---------|--------|
| Campaign model patterns | Chatwoot | `app/models/campaign.rb`, `app/services/campaigns/` | 🟢 MIT | **Direct extraction** — campaign lifecycle, audience targeting |
| Campaign lifecycle (draft→processing) | Whatomate | `internal/models/bulk.go`, `internal/handlers/campaigns.go` | 🔴 AGPL | **Study pattern only** — state machine flow |
| Automation rules engine | Chatwoot | `app/models/automation_rule.rb` | 🟢 MIT | **Extend extraction** from Sprint 07 — add campaign triggers |
| Chatbot orchestrator pattern | Evolution API | `src/api/integrations/chatbot/base-chatbot.service.ts` | 🟢 Apache-2.0 | **Study pattern** — trigger/session/fallback routing |

### AI Model Assignment — Sprint 36

> **Reference**: [AI_Model_Usage_Guide.md](../AI_Model_Usage_Guide.md)  
> **Sprint Split**: 🔴 Opus 25% (7 tasks) | 🟢 Sonnet 75% (21 tasks)

| Task | Description | Model | Rationale |
|------|-------------|-------|----------|
| T1.1 | Prisma CampaignJourney schema | 🔴 OPUS | Complex schema — relationships, indexes, JSON fields, denormalized stats |
| T1.2 | Prisma JourneyEnrollment schema | 🔴 OPUS | Related schema — unique constraints, JSON tracking fields |
| T1.3 | Run Prisma migration | 🟢 SNNT | Simple CLI command |
| T1.4 | Seed data (3 sample journeys) | 🟢 SNNT | Mock data creation |
| T1.5 | Update Database_Schema_Evolution.md | 🟢 SNNT | Documentation |
| T2.1 | CampaignOrchestrator service | 🔴 OPUS | **Critical** — core engine integrating 3+ services, processNode switch |
| T2.2 | JourneyProcessorWorker (BullMQ) | 🔴 OPUS | Concurrency, retry, DLQ, job types — complex async processing |
| T2.3 | JourneyTriggerListener | 🔴 OPUS | Event-driven architecture, deduplication, multi-event routing |
| T2.4 | JourneyCrudService | 🟢 SNNT | Standard CRUD with validation |
| T2.5 | REST API endpoints | 🟢 SNNT | Standard NestJS controller |
| T3.1 | CampaignJourneyBuilderView | 🟢 SNNT | Page layout composition |
| T3.2 | CampaignBuilderCanvas (React Flow) | 🔴 OPUS | Complex state — useNodesState, onConnect, DnD, mini-map, snap-to-grid |
| T3.3 | CampaignBuilderToolbar | 🟢 SNNT | Draggable card list UI |
| T3.4 | CampaignNodeConfigPanel | 🟢 SNNT | Form rendering by node type |
| T3.5 | CampaignTriggerNodeComponent | 🟢 SNNT | Single node component — 3 mode form |
| T3.6 | DelayNodeComponent | 🟢 SNNT | Reuse from Sprint 32 |
| T4.1 | CampaignJourneysListView | 🟢 SNNT | Standard list page |
| T4.2 | JourneyCard | 🟢 SNNT | Card component |
| T4.3 | JourneyFilters | 🟢 SNNT | Filter bar component |
| T4.4 | CreateJourneyModal | 🟢 SNNT | Modal form |
| T4.5 | Sidebar integration | 🟢 SNNT | Nav item config |
| T4.6 | Route registration | 🟢 SNNT | Router config |
| T5.1 | API client service | 🟢 SNNT | Fetch wrappers |
| T5.2 | useCampaignJourney hook | 🟢 SNNT | useQuery/useMutation wrapper |
| T5.3 | useCampaignBuilder hook | 🔴 OPUS | Complex state — auto-save debounce, React Flow sync, save indicator |
| T5.4 | Loading skeletons | 🟢 SNNT | UI shimmer components |
| T5.5 | Empty states | 🟢 SNNT | UI illustrations |
| T5.6 | Type definitions | 🟢 SNNT | TypeScript interfaces |

**Recommended Execution Order**:
1. 🔴 Opus block: T1.1 → T1.2 → T2.1 → T2.2 → T2.3 (schemas + core engine)
2. 🟢 Sonnet batch: T1.3 → T1.4 → T1.5 → T2.4 → T2.5 (migration + CRUD + API)
3. 🔴 Opus: T3.2 (canvas) → T5.3 (builder hook)
4. 🟢 Sonnet batch: T3.1 → T3.3–T3.6 → T4.1–T4.6 → T5.1–T5.2 → T5.4–T5.6 (all UI)

---

## Sprint Checklist

### Day 1: Database Models & Migrations

- [ ] **T1.1** Create Prisma schema for `CampaignJourney`
  ```prisma
  model CampaignJourney {
    id              String   @id @default(uuid())
    orgId           String   @map("org_id")
    name            String   @db.VarChar(150)
    description     String?  @db.Text
    
    // Journey configuration
    triggerConfig   Json     @map("trigger_config")    // Event, schedule, segment-entry
    nodesJson       Json     @map("nodes_json")        // React Flow nodes
    edgesJson       Json     @map("edges_json")        // React Flow edges
    viewportJson    Json?    @map("viewport_json")
    
    // Settings
    goalCondition   Json?    @map("goal_condition")     // What counts as "success"
    exitConditions  Json?    @map("exit_conditions")    // When to remove from journey
    schedule        Json?    // Active hours, days, timezone
    channels        String[] @default([])               // ["WHATSAPP","EMAIL","INSTAGRAM","FACEBOOK"]
    
    // Status
    status          JourneyStatus @default(DRAFT)
    isEnabled       Boolean  @default(false) @map("is_enabled")
    
    // Stats (denormalized for dashboard performance)
    totalEnrolled   Int      @default(0) @map("total_enrolled")
    activeContacts  Int      @default(0) @map("active_contacts")
    goalReached     Int      @default(0) @map("goal_reached")
    
    // Audit
    createdById     String   @map("created_by_id")
    createdAt       DateTime @default(now()) @map("created_at")
    updatedAt       DateTime @updatedAt @map("updated_at")

    organization    Organization @relation(fields: [orgId], references: [id])
    enrollments     JourneyEnrollment[]

    @@index([orgId, status])
    @@map("campaign_journeys")
  }

  enum JourneyStatus {
    DRAFT
    ACTIVE
    PAUSED
    COMPLETED
    ARCHIVED
  }
  ```
- [ ] **T1.2** Create Prisma schema for `JourneyEnrollment`
  ```prisma
  model JourneyEnrollment {
    id              String   @id @default(uuid())
    journeyId       String   @map("journey_id")
    contactId       String   @map("contact_id")
    
    // Progress
    currentNodeId   String?  @map("current_node_id")    // Which node they're at
    status          EnrollmentStatus @default(ACTIVE)
    nextActionAt    DateTime? @map("next_action_at")     // When to process next node
    
    // Tracking
    nodesVisited    Json     @default("[]") @map("nodes_visited")  // [{nodeId, at, outcome}]
    channelsSent    Json     @default("{}") @map("channels_sent")  // {whatsapp: 2, email: 1}
    goalReachedAt   DateTime? @map("goal_reached_at")
    exitedAt        DateTime? @map("exited_at")
    exitReason      String?  @map("exit_reason")
    
    createdAt       DateTime @default(now()) @map("created_at")
    updatedAt       DateTime @updatedAt @map("updated_at")

    journey         CampaignJourney @relation(fields: [journeyId], references: [id])
    contact         Contact         @relation(fields: [contactId], references: [id])

    @@unique([journeyId, contactId])
    @@index([journeyId, status])
    @@index([nextActionAt])
    @@map("journey_enrollments")
  }

  enum EnrollmentStatus {
    ACTIVE       // Currently in journey
    COMPLETED    // Reached end node
    GOAL_MET     // Hit goal condition
    EXITED       // Removed (opted out, manual, condition)
    FAILED       // Error in processing
  }
  ```
- [ ] **T1.3** Run Prisma migration
  ```bash
  npx prisma migrate dev --name add_campaign_journeys
  ```
- [ ] **T1.4** Create seed data — 3 sample journeys (draft, active, completed) with mock enrollments
- [ ] **T1.5** Update `Database_Schema_Evolution.md` with Sprint 36 entries

### Day 2: Campaign Orchestrator Service (Backend)

- [ ] **T2.1** Create `CampaignOrchestrator` NestJS service — core engine
  ```typescript
  // apps/api/src/modules/campaign-journeys/campaign-orchestrator.service.ts
  @Injectable()
  export class CampaignOrchestrator {
    constructor(
      private prisma: PrismaService,
      private workflowEngine: WorkflowEngineService,    // Sprint 07
      private campaignEngine: CampaignEngineService,      // Sprint 11
      private channelRouter: ChannelRouterService,        // New — Sprint 37
      private bullQueue: InjectQueue('journey-processor'),
    ) {}

    // Enroll a contact into a journey
    async enrollContact(journeyId: string, contactId: string): Promise<JourneyEnrollment> {}

    // Process the current node for an enrollment
    async processNode(enrollment: JourneyEnrollment, node: FlowNode): Promise<void> {
      switch (node.type) {
        case 'campaign_trigger': return this.handleTrigger(enrollment, node.data);
        case 'channel_send':    return this.sendViaChannel(enrollment, node.data);
        case 'wait_for_event':  return this.scheduleWait(enrollment, node.data);
        case 'audience_split':  return this.evaluateSplit(enrollment, node.data);
        case 'ab_content':      return this.assignVariant(enrollment, node.data);
        case 'goal_check':      return this.checkGoal(enrollment, node.data);
        case 'time_window':     return this.enforceTimeWindow(enrollment, node.data);
        case 'channel_fallback':return this.sendWithFallback(enrollment, node.data);
        case 'delay':           return this.scheduleDelay(enrollment, node.data);
      }
    }

    // Move enrollment to next node following edges
    async moveToNext(enrollment: JourneyEnrollment, edgeLabel?: string): Promise<void> {}

    // Complete enrollment (goal met, reached end, or exit)
    async completeEnrollment(enrollment: JourneyEnrollment, reason: EnrollmentStatus): Promise<void> {}
  }
  ```
- [ ] **T2.2** Create `JourneyProcessorWorker` — BullMQ worker for async node execution
  - Reuses Sprint 11's BullMQ setup (same Redis, new queue: `journey-processor`)
  - Job types: `process_node`, `check_wait_event`, `check_time_window`, `enrollment_timeout`
  - Concurrency: 10 jobs, 3 retries with exponential backoff
  - Dead-letter queue for failed enrollments
- [ ] **T2.3** Create `JourneyTriggerListener` — event listener for auto-enrollment
  - Listens for domain events: `contact.created`, `deal.stage_changed`, `tag.added`, `segment.entered`
  - For each active journey with matching trigger config → auto-enroll contact
  - Deduplication: check `@@unique([journeyId, contactId])` before enrolling
  - Reuses Sprint 07's event bus
- [ ] **T2.4** Create `JourneyCrudService` — CRUD operations
  - `create(dto)` — validate nodesJson/edgesJson, set DRAFT status
  - `update(id, dto)` — only when DRAFT or PAUSED
  - `activate(id)` — validate all nodes configured, flip to ACTIVE, start trigger listener
  - `pause(id)` — stop processing new enrollments, in-progress continue
  - `archive(id)` — soft delete, remove from active list
  - `duplicate(id)` — deep clone with "Copy of [name]" and DRAFT status
  - `getStats(id)` — enrolled, active, completed, goal-met, failed counts
- [ ] **T2.5** Create REST API endpoints
  ```
  POST   /api/v1/campaign-journeys              → create
  GET    /api/v1/campaign-journeys              → list (paginated, filterable)
  GET    /api/v1/campaign-journeys/:id          → get with stats
  PATCH  /api/v1/campaign-journeys/:id          → update
  DELETE /api/v1/campaign-journeys/:id          → archive
  POST   /api/v1/campaign-journeys/:id/activate → activate
  POST   /api/v1/campaign-journeys/:id/pause    → pause
  POST   /api/v1/campaign-journeys/:id/duplicate → duplicate
  GET    /api/v1/campaign-journeys/:id/enrollments → list enrollments
  POST   /api/v1/campaign-journeys/:id/enroll   → manual enroll contact(s)
  ```

### Day 3–4: Campaign Journey Builder Canvas (Frontend)

- [ ] **T3.1** Create `CampaignJourneyBuilderView.tsx` — main builder page
  - Route: `/campaigns/journeys/builder/:id`
  - Page header: journey name (inline editable) + status badge + "Save" / "Activate" / "Pause" buttons
  - Back button → `/campaigns/journeys`
  - Full-width layout with left toolbar + center canvas + right config panel
  - Reuses Sprint 32's `AutomationsBuilderView.tsx` pattern
- [ ] **T3.2** Create `CampaignBuilderCanvas.tsx` — React Flow canvas wrapper
  - Extends Sprint 32's `BuilderCanvas.tsx` with campaign-specific defaults
  - `useNodesState()`, `useEdgesState()`, `onConnect`, `onDrop`, `onDragOver`
  - Mini-map, zoom controls, grid background with snap-to-grid
  - Animated edges (dashed line flow)
  - Canvas starts with a default Campaign Trigger node placed at center
- [ ] **T3.3** Create `CampaignBuilderToolbar.tsx` — left palette for campaign nodes
  - Draggable node cards by category:
    - **Triggers**: Campaign Trigger (event/schedule/segment entry)
    - **Channels**: Channel Send (WA/IG/FB/Email), Channel Fallback
    - **Logic**: Audience Split, A/B Content, Goal Check
    - **Timing**: Delay/Wait, Wait-for-Event, Time Window
    - **Advanced**: Personalization (placeholder — Sprint 39)
  - Search filter for node types
  - Each card: icon + name + short description + drag handle
  - `onDragStart` sets `event.dataTransfer.setData('application/reactflow', nodeType)`
- [ ] **T3.4** Create `CampaignNodeConfigPanel.tsx` — right sidebar config
  - Opens when a node is selected on canvas
  - Node-type-specific configuration form
  - Header: node type icon + name + "Delete Node" (red)
  - For MVP Sprint 36: only `CampaignTriggerNode` and `DelayNode` are fully interactive
  - Other nodes show placeholder config (filled in Sprint 37)
- [ ] **T3.5** Create `CampaignTriggerNodeComponent.tsx` — first node type
  - 3 trigger modes:
    - **Event**: entity type (Contact/Deal) + event (Created/Updated/Tag Added/Segment Entered)
    - **Schedule**: date/time picker + optional recurring (daily/weekly/monthly)
    - **Segment Entry**: audience picker (reuses Sprint 11 segmentation)
  - Style: gradient green header, target icon (🎯), "Journey starts when…" label
  - Single output handle (right)
- [ ] **T3.6** Create `DelayNodeComponent.tsx` — wait/pause node (reuse from Sprint 32)
  - Duration: number + unit (minutes, hours, days)
  - Optional: "Wait until" (specific day/time/next business day)
  - Style: amber border, clock icon (⏳)

### Day 4–5: Journey List & Sidebar Integration

- [ ] **T4.1** Create `CampaignJourneysListView.tsx` — journey management page
  - Route: `/campaigns/journeys`
  - Page title: "Campaign Journeys" + "+ New Journey" button (top-right)
  - Grid/list view toggle (reuses Sprint 30 pattern)
  - Stats banner: Total Journeys | Active | Contacts in Journeys | Goal Rate
- [ ] **T4.2** Create `JourneyCard.tsx` — card for each journey
  - Name, status badge (Draft/Active/Paused/Completed), channels used (icons)
  - Stats row: enrolled count, active, goal reached
  - Actions: Edit (builder), Duplicate, Pause/Activate, Archive
  - Click → opens builder for draft, analytics for active
- [ ] **T4.3** Create `JourneyFilters.tsx` — filter bar
  - Filter by: status (multi-select), channels (multi-select), date range
  - Sort: name, created date, enrolled count, goal rate
  - Search: debounced (300ms) name search
- [ ] **T4.4** Create `CreateJourneyModal.tsx` — new journey wizard
  - Step 1: Name + description + channels (checkbox: WA, Email, IG, FB)
  - Step 2: Trigger type selection (event/schedule/segment) with quick config
  - "→ Open in Builder" button (creates DRAFT journey, navigates to builder)
- [ ] **T4.5** Integrate into sidebar navigation
  - Add "🚀 Campaign Journeys" under Campaigns section in sidebar
  - Position: after "Campaigns" (broadcast), before "Analytics"
  - Sub-items: All Journeys → `/campaigns/journeys`, Templates → `/campaigns/journeys/templates` (placeholder)
- [ ] **T4.6** Register routes in `router.tsx`
  ```typescript
  { path: '/campaigns/journeys',            component: CampaignJourneysListView },
  { path: '/campaigns/journeys/builder/:id', component: CampaignJourneyBuilderView },
  ```

### Day 5–6: API Integration & Polish

- [ ] **T5.1** Create `campaignJourneys.api.ts` — API client service
  - CRUD methods matching T2.5 endpoints
  - TypeScript interfaces: `CampaignJourney`, `JourneyEnrollment`, `CreateJourneyDto`, `UpdateJourneyDto`
  - Error handling, loading states, optimistic updates
- [ ] **T5.2** Create `useCampaignJourney` hook — journey state management
  - `useQuery` for listing/fetching journeys
  - `useMutation` for create/update/activate/pause/archive
  - Auto-refetch on mutation success
- [ ] **T5.3** Create `useCampaignBuilder` hook — builder state management
  - Manages React Flow nodes/edges state
  - Auto-save (debounced 3s) → PATCH journey with nodesJson/edgesJson
  - Save indicator: "Saving..." → "All changes saved ✓"
- [ ] **T5.4** Create loading skeletons for JourneyCard, builder canvas, stats banner
- [ ] **T5.5** Create empty states
  - No journeys yet: illustration + "Create your first campaign journey" CTA
  - Empty canvas: "Drag nodes from the left panel to build your journey"
- [ ] **T5.6** Add journey types to `campaignJourneys.types.ts`
  ```typescript
  interface CampaignJourney {
    id: string;
    orgId: string;
    name: string;
    description?: string;
    triggerConfig: TriggerConfig;
    nodesJson: ReactFlowNode[];
    edgesJson: ReactFlowEdge[];
    goalCondition?: GoalCondition;
    exitConditions?: ExitCondition[];
    schedule?: JourneySchedule;
    channels: ChannelType[];
    status: JourneyStatus;
    isEnabled: boolean;
    totalEnrolled: number;
    activeContacts: number;
    goalReached: number;
    createdAt: string;
    updatedAt: string;
  }

  type ChannelType = 'WHATSAPP' | 'EMAIL' | 'INSTAGRAM' | 'FACEBOOK' | 'SMS';
  type JourneyStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'COMPLETED' | 'ARCHIVED';

  interface TriggerConfig {
    type: 'event' | 'schedule' | 'segment_entry';
    event?: { entity: string; action: string; conditions?: FilterGroup };
    schedule?: { startAt: string; recurring?: RecurringConfig };
    segmentId?: string;
  }
  ```

---

## New Files (16)

| File | Purpose |
|------|---------|
| **Backend** | |
| `apps/api/src/modules/campaign-journeys/campaign-journeys.module.ts` | NestJS module |
| `apps/api/src/modules/campaign-journeys/campaign-journeys.controller.ts` | REST endpoints |
| `apps/api/src/modules/campaign-journeys/campaign-journeys.service.ts` | CRUD operations |
| `apps/api/src/modules/campaign-journeys/campaign-orchestrator.service.ts` | Core orchestration engine |
| `apps/api/src/modules/campaign-journeys/journey-processor.worker.ts` | BullMQ worker |
| `apps/api/src/modules/campaign-journeys/journey-trigger.listener.ts` | Event-driven enrollment |
| `apps/api/src/modules/campaign-journeys/dto/` | CreateJourneyDto, UpdateJourneyDto |
| **Frontend** | |
| `src/app/views/campaigns/CampaignJourneysListView.tsx` | Journey list page |
| `src/app/views/campaigns/CampaignJourneyBuilderView.tsx` | Builder page |
| `src/app/components/campaigns/journeys/CampaignBuilderCanvas.tsx` | React Flow canvas |
| `src/app/components/campaigns/journeys/CampaignBuilderToolbar.tsx` | Node palette sidebar |
| `src/app/components/campaigns/journeys/CampaignNodeConfigPanel.tsx` | Config sidebar |
| `src/app/components/campaigns/journeys/JourneyCard.tsx` | Grid card component |
| `src/app/components/campaigns/journeys/nodes/CampaignTriggerNode.tsx` | Trigger node |
| `src/app/services/campaignJourneys.api.ts` | API client |
| `src/app/types/campaignJourneys.types.ts` | TypeScript interfaces |

## Modified Files (5)

| File | Changes |
|------|---------|
| `prisma/schema.prisma` | Add CampaignJourney, JourneyEnrollment models + enums |
| `src/app/router.tsx` | Add `/campaigns/journeys/*` routes |
| `src/app/components/layout/SidebarWithSubmenu.tsx` | Add "Campaign Journeys" nav item |
| `Shared/Database_Schema_Evolution.md` | Add Sprint 36 migration entries |
| `src/app/components/layout/navItems.ts` | Add journey submenu items |

---

## ✅ Sprint 36 Deliverables

**Backend:**
1. ✅ `CampaignJourney` + `JourneyEnrollment` Prisma models with migration
2. ✅ Journey CRUD API (create, read, update, archive, duplicate)
3. ✅ Campaign Orchestrator service with `processNode()` switch for all node types
4. ✅ BullMQ journey-processor worker with retry/dead-letter
5. ✅ Event-driven auto-enrollment via trigger listener

**Frontend:**
6. ✅ Campaign Journeys list view (grid/list, filters, search)
7. ✅ Journey builder canvas (React Flow, DnD from toolbar)
8. ✅ Campaign Trigger node fully functional (event/schedule/segment)
9. ✅ Delay node reused from Sprint 32
10. ✅ Node config panel with type-specific forms
11. ✅ Create journey modal (name, channels, trigger type)
12. ✅ Auto-save in builder + loading skeletons + empty states
13. ✅ Sidebar integration under Campaigns section

---

**Estimated LOC**: ~3,500 (1,800 backend + 1,700 frontend)  
**Risk**: Medium — Merging workflow + campaign engines requires careful interface design  
**Key Decision**: Campaign Orchestrator wraps (not replaces) existing engines — backward compatible
