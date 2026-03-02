# Sprint 40: Campaign Orchestration — Polish, Testing & Launch

> **Phase**: 10 — Campaign Orchestration | **Duration**: 5–6 days  
> **Goal**: End-to-end testing, performance optimization, documentation, feature flag rollout, campaign journey onboarding tour, and production launch readiness  
> **Status**: `NOT_STARTED`  
> **Depends On**: Sprint 39 (AI Optimization & Templates — all campaign features complete)  
> **Source**: [26_Campaign_Orchestration_Feasibility.md](../../Planning/26_Campaign_Orchestration_Feasibility.md) — Section 10 (S40)

---

## Context

All campaign orchestration features are built (S36–S39). This sprint is purely about **quality, performance, and launch readiness**. No new features. Focus areas:

1. **E2E Testing** — full journey execution tests across all 4 channels
2. **Performance** — ensure system handles 50K+ enrollments, large journeys (50+ nodes)
3. **Feature Flag Rollout** — gradual rollout via feature flags, starting with internal → beta → GA
4. **Onboarding** — guided tour for new users discovering campaign journeys
5. **Documentation** — API docs, user guides, template documentation
6. **Launch Prep** — monitoring, alerting, runbooks, rollback procedures

### Quality Targets

| Metric | Target | Current (estimate) |
|--------|--------|-------------------|
| E2E test coverage | >85% of journey paths | 0% (this sprint) |
| Journey builder load time | <2s (50-node journey) | TBD |
| Canvas render (100 nodes) | <16ms frame time (60fps) | TBD |
| Enrollment processing latency | <500ms per node | TBD |
| BullMQ throughput | 500+ enrollments/min | TBD |
| Error rate | <0.5% of enrollments | TBD |
| API response time | <200ms for CRUD, <500ms for analytics | TBD |

### AI Model Assignment — Sprint 40

> **Reference**: [AI_Model_Usage_Guide.md](../AI_Model_Usage_Guide.md)  
> **Sprint Split**: 🔴 Opus 56% (13 tasks) | 🟢 Sonnet 44% (10 tasks)  
> **Note**: Sprint 40 is testing/performance-heavy, so Opus percentage is highest across Phase 10

| Task | Description | Model | Rationale |
|------|-------------|-------|----------|
| T1.1 | E2E: Welcome Series journey | 🔴 OPUS | Multi-branch E2E — trigger, channel dispatch, wait, split verification |
| T1.2 | E2E: Abandoned Cart Recovery | 🔴 OPUS | 2-branch test — 3 channels, fallback logic, reply detection |
| T1.3 | E2E: A/B Content auto-winner | 🔴 OPUS | Statistical test — 100 contacts, variant distribution, winner logic |
| T1.4 | E2E: Channel Fallback flow | 🔴 OPUS | Failure simulation — WA fail → Email → IG, exhaustion path |
| T1.5 | E2E: Goal Check exit | 🔴 OPUS | Event simulation — deal.won event triggering enrollment exit |
| T1.6 | E2E: Time Window scheduling | 🔴 OPUS | Timezone testing — off-hours → delayed to next window |
| T1.7 | E2E: Journey lifecycle | 🔴 OPUS | Full state machine — activate, pause, resume, archive verification |
| T1.8 | Unit tests for all services | 🟢 SNNT | Individual service mocks — well-defined inputs/outputs |
| T2.1 | Canvas performance profiling | 🔴 OPUS | React DevTools profiling, render optimization, viewport culling |
| T2.2 | Query optimization (EXPLAIN ANALYZE) | 🔴 OPUS | Index design, materialized views, query planning |
| T2.3 | BullMQ throughput testing | 🔴 OPUS | Concurrency tuning, idempotency verification |
| T2.4 | Memory leak testing | 🔴 OPUS | Heap analysis, connection pool monitoring |
| T2.5 | API response optimization (k6) | 🔴 OPUS | Load testing, caching strategy, p95 analysis |
| T3.1 | Feature flag implementation | 🟢 SNNT | Simple per-org toggle |
| T3.2 | Onboarding tour | 🟢 SNNT | driver.js tour steps |
| T3.3 | In-app tooltips | 🟢 SNNT | Tooltip text |
| T3.4 | UX polish pass | 🟢 SNNT | Confirm dialogs, warnings, shortcuts |
| T3.5 | Accessibility (WCAG AA) | 🟢 SNNT | ARIA labels, keyboard nav, contrast |
| T3.6 | Responsive design verification | 🟢 SNNT | CSS breakpoint adjustments |
| T4.1 | API documentation (OpenAPI) | 🟢 SNNT | Swagger spec writing |
| T4.2 | Internal developer documentation | 🔴 OPUS | Architecture overview, data flow diagrams, extension guides |
| T4.3 | KB articles (6 articles) | 🟢 SNNT | User-facing documentation |
| T4.4 | Monitoring + alerting setup | 🔴 OPUS | Prometheus metrics, Grafana dashboard, alert threshold design |
| T5.1 | Launch checklist | 🟢 SNNT | Checklist document |
| T5.2 | Rollback procedure | 🔴 OPUS | **Critical** — failure mode analysis, graceful degradation |
| T5.3 | Staging test plan | 🟢 SNNT | Test plan document |
| T5.4 | Tier-gating verification | 🟢 SNNT | Verification testing |
| T5.5 | Update master implementation plan | 🟢 SNNT | Document updates |
| T5.6 | Sprint retrospective template | 🟢 SNNT | Template document |

**Recommended Execution Order**:
1. 🔴 Opus E2E block: T1.1 → T1.2 → T1.3 → T1.4 → T1.5 → T1.6 → T1.7 (all 7 E2E tests — deep focus session)
2. 🟢 Sonnet: T1.8 (unit tests — follow E2E patterns for individual service mocks)
3. 🔴 Opus perf block: T2.1 → T2.2 → T2.3 → T2.4 → T2.5 (all performance work together)
4. 🟢 Sonnet batch: T3.1–T3.6 (all UX polish, accessibility, responsive)
5. 🔴 Opus: T4.2 + T4.4 (architecture docs + monitoring)
6. 🟢 Sonnet batch: T4.1 + T4.3 + T5.1 + T5.3–T5.6 (API docs, KB, checklists)
7. 🔴 Opus: T5.2 (rollback procedure — needs careful failure analysis)

---

## Sprint Checklist

### Day 1–2: End-to-End Testing

- [ ] **T1.1** Create E2E test: **New Lead Welcome Series** journey
  - Full path: Trigger (contact created) → WA welcome → Wait 24h → Email intro → Wait 3d → WA preferences → Split by response
  - Verify: enrollment created, nodes visited in order, messages dispatched to correct channels
  - Mock: channel APIs (no real sends), BullMQ time advancement
  - Assert: enrollment status transitions (ACTIVE → COMPLETED), nodesVisited JSON, channelsSent JSON
- [ ] **T1.2** Create E2E test: **Abandoned Cart Recovery** journey
  - Full path: Trigger (cart_abandoned) → WA reminder → Wait 24h → Condition (replied?) → Yes: assign sales / No: Email discount → Wait 48h → IG DM last chance
  - Test both branches (replied vs not replied)
  - Assert: correct branch taken, 3 different channels used, fallback logic
- [ ] **T1.3** Create E2E test: **A/B Content** with auto-winner
  - Journey with A/B Content node (2 variants, 50/50)
  - Enroll 100 mock contacts → verify ~50 per variant (±10%)
  - Simulate engagement: variant A = 30% open, variant B = 60% open
  - After sample threshold → verify winner auto-applied
- [ ] **T1.4** Create E2E test: **Channel Fallback** flow
  - WA → Email → IG fallback chain
  - Simulate: WA delivery fails → verify Email attempted → Email delivered → journey continues
  - Simulate: all channels fail → verify enrollment moves to "exhausted" path
- [ ] **T1.5** Create E2E test: **Goal Check** exit
  - Journey with Goal Check (deal_won)
  - Enroll contact → simulate deal.won event → verify enrollment exits with GOAL_MET
  - Verify: goalReachedAt set, journey goalReached counter incremented
- [ ] **T1.6** Create E2E test: **Time Window** scheduling
  - Time Window: Mon–Fri, 10 AM – 6 PM IST
  - Test at 8 PM Saturday → verify BullMQ job scheduled for Monday 10 AM IST
  - Test at 2 PM Wednesday → verify immediate processing
- [ ] **T1.7** Create E2E test: **Journey lifecycle** (activate, pause, resume, archive)
  - Create DRAFT → add nodes → activate → verify trigger listening
  - Pause → verify no new enrollments, active ones continue
  - Resume → verify new enrollments accepted
  - Archive → verify removed from active list, data preserved
- [ ] **T1.8** Create unit tests for all backend services
  - `CampaignOrchestrator.processNode()` — test each of 9 node types
  - `ChannelRouterService.send()` — test each channel dispatch
  - `SmartTimingService.predictOptimalTime()` — test with mock engagement history
  - `NLCampaignParser.parseToJourney()` — test with 5 sample prompts
  - `JourneyHealthScoreService.calculate()` — test scoring formula
  - Target: >90% line coverage for campaign-journeys module

### Day 2–3: Performance Optimization

- [ ] **T2.1** Canvas performance: test with 50, 100, and 200 nodes
  - Profile React Flow render time using React DevTools Profiler
  - If >16ms frame time at 50 nodes:
    - Enable `nodesDraggable={false}` for non-selected nodes
    - Use `useCallback`/`useMemo` for node components
    - Implement viewport culling (only render nodes in view)
  - Target: <16ms at 100 nodes (smooth 60fps scrolling/panning)
- [ ] **T2.2** Query optimization for analytics dashboard
  - Profile analytics queries with `EXPLAIN ANALYZE`
  - Add missing indexes:
    - `journey_deliveries(enrollment_id, status)` composite index
    - `journey_enrollments(journey_id, current_node_id)` for per-node stats
  - Consider materialized view for journey funnel stats (refresh every 5min)
  - Target: <200ms for stats cards, <500ms for funnel chart
- [ ] **T2.3** BullMQ throughput testing
  - Simulate bulk enrollment: 1,000 contacts entering journey simultaneously
  - Measure: time to process all through first node, queue depth, memory usage
  - Tune concurrency: start at 10, increase to 25 if Redis handles it
  - Verify: no duplicate processing (idempotency check on enrollmentId + nodeId)
  - Target: 500+ enrollments/min throughput
- [ ] **T2.4** Memory leak testing for long-running journeys
  - Simulate journey running for 30 days with 10,000 enrollments
  - Monitor: Node.js heap size, PostgreSQL connection pool, Redis memory
  - Verify: completed/exited enrollments properly cleaned from active processing
  - Verify: JourneyDelivery records don't bloat (archive after 90 days)
- [ ] **T2.5** API response time optimization
  - Profile all campaign-journey API endpoints under load (k6 load test)
  - Scenarios: 10 concurrent users, 100 journeys, 10K enrollments
  - Add Redis caching for:
    - Journey stats (TTL: 60s)
    - Node stats (TTL: 300s)
    - Template gallery (TTL: 3600s)
  - Target: p95 <200ms for CRUD, p95 <500ms for analytics

### Day 3–4: Feature Flags, Onboarding & UX Polish

- [ ] **T3.1** Implement feature flag: `campaign_journeys_enabled`
  - Feature flag in org settings (per-org toggle)
  - Rollout plan:
    1. **Internal** (Day 1): enable for ApnaStack org only
    2. **Beta** (Week 1): enable for 10 selected beta orgs
    3. **GA** (Week 3): enable for all orgs on Growth+ tier
  - If flag OFF: hide "Campaign Journeys" from sidebar, return 403 for API endpoints
  - Admin dashboard: toggle feature flags per org
- [ ] **T3.2** Create onboarding tour for Campaign Journeys
  - Triggered: first time user visits `/campaigns/journeys`
  - Tour steps (using `driver.js` or similar):
    1. "Welcome to Campaign Journeys!" — overview of what visual journeys can do
    2. Point to "+ New Journey" button — "Create your first campaign"
    3. Point to templates gallery — "Or start with a pre-built template"
    4. Mini builder walkthrough: "Drag nodes from here → drop on canvas → connect them"
    5. "Activate when ready — contacts will flow through automatically"
  - "Skip tour" option, "Don't show again" checkbox
  - Re-accessible from Help menu: "Tour: Campaign Journeys"
- [ ] **T3.3** Create in-app tooltips for campaign-specific features
  - Smart Timing toggle: "AI will predict the best time to send for each contact"
  - Personalization node: "AI adapts your message per contact — supports Hindi, Hinglish, English"
  - Channel Fallback: "If WhatsApp fails, automatically try Email, then Instagram"
  - Goal Check: "Journey ends early when contact achieves your goal (e.g., deal won)"
  - A/B Content: "Test multiple message variants — AI picks the winner"
- [ ] **T3.4** UX polish pass — consistency and edge cases
  - Builder:
    - [ ] Confirm dialog before deleting a node with downstream connections
    - [ ] "Unsaved changes" warning when navigating away from builder
    - [ ] Keyboard shortcut help overlay (? key)
    - [ ] Right-click context menu on nodes (Edit, Duplicate, Delete, Disable)
  - List view:
    - [ ] Bulk actions: select multiple → Pause All / Archive All / Export
    - [ ] Journey status filter shows counts (e.g., "Active (5)")
  - Analytics:
    - [ ] Date range picker remembers last selection
    - [ ] Auto-refresh toggle (every 30s) for active journeys
    - [ ] Export includes date range in filename
- [ ] **T3.5** Accessibility (WCAG AA) pass for all campaign journey pages
  - Keyboard navigation for builder canvas (Tab through nodes, Enter to select)
  - ARIA labels for all node types, toolbar buttons, config panels
  - Color contrast: all status badges ≥ 4.5:1 contrast ratio
  - Screen reader: node descriptions read aloud when focused
  - Focus trap in modals (Create Journey, Template Preview)
- [ ] **T3.6** Responsive design verification
  - Builder: minimum 1024px (shows warning on smaller screens)
  - Journey list: fully responsive (card layout on mobile)
  - Analytics: stacks vertically on tablet, funnel chart scrollable
  - Template gallery: 4 → 2 → 1 column at desktop → tablet → mobile breakpoints

### Day 4–5: Documentation & Monitoring

- [ ] **T4.1** Create API documentation for all campaign journey endpoints
  - OpenAPI/Swagger spec for 15+ endpoints
  - Request/response examples for each endpoint
  - Error codes and handling guide
  - Rate limiting documentation
  - Add to existing API docs at `/api/docs`
- [ ] **T4.2** Create internal developer documentation
  - Architecture overview: how CampaignOrchestrator wraps WorkflowEngine + CampaignEngine
  - Data flow diagram: trigger → enroll → processNode → channel send → webhook → next node
  - Node type development guide: how to add a new node type (frontend + backend)
  - BullMQ job types and retry behavior
  - Known limitations and workarounds
- [ ] **T4.3** Create user-facing knowledge base articles (for KB/help center)
  - "Getting Started with Campaign Journeys" — quick start guide
  - "Understanding Campaign Node Types" — reference for each of 9 nodes
  - "Using AI Features in Campaigns" — smart timing, personalization, NL builder
  - "Campaign Journey Templates Guide" — how to use and customize templates
  - "Campaign Analytics Explained" — how to read funnel, channel breakdown, A/B results
  - "Troubleshooting Campaign Journeys" — common issues + fixes
- [ ] **T4.4** Set up monitoring and alerting
  - **Metrics** (Prometheus/application metrics):
    - `journey_enrollments_total` (counter) — total enrollments
    - `journey_node_processing_duration` (histogram) — per-node latency
    - `journey_delivery_status` (counter, labels: channel, status) — delivery outcomes
    - `journey_error_total` (counter) — processing errors
    - `journey_queue_depth` (gauge) — BullMQ queue depth
  - **Alerts**:
    - Error rate >5% in 5min → Slack alert
    - Queue depth >1000 → Slack alert
    - Node processing p95 >2s → Slack alert
    - Journey stuck (enrollment at same node >24h) → daily digest
  - **Dashboard** (Grafana or built-in):
    - Real-time: active journeys, enrollments in flight, messages per minute
    - Health: error rates, queue depth, processing latency

### Day 5–6: Launch Readiness & Rollback

- [ ] **T5.1** Create launch checklist
  ```
  Campaign Orchestration Launch Checklist:
  ─────────────────────────────────────────
  [ ] All E2E tests passing
  [ ] Performance targets met (canvas <16ms, API <200ms, throughput 500+/min)
  [ ] Feature flag working (internal → beta → GA rollout)
  [ ] Onboarding tour tested
  [ ] 5 MVP templates verified (T1, T4, T7, T12, T17)
  [ ] All 4 channels tested with real sends (staging env)
  [ ] Monitoring dashboards live
  [ ] Alerts configured and tested (send test alert)
  [ ] API documentation published
  [ ] KB articles published
  [ ] Rollback procedure documented and tested
  [ ] Database migration tested on staging
  [ ] Load test passed (1K concurrent enrollments)
  [ ] Security review (tenant isolation for journeys)
  [ ] TRAI DND compliance verified for WA sends
  ```
- [ ] **T5.2** Create rollback procedure
  ```
  Rollback Steps (if critical issues found):
  ──────────────────────────────────────────
  1. Set feature flag `campaign_journeys_enabled` = false for all orgs
     → Immediately hides UI and blocks API access
     → Active journeys continue processing (graceful)

  2. If BullMQ issues: pause `journey-processor` queue
     → No new node processing
     → In-flight jobs complete or fail gracefully

  3. If database issues: no migration rollback needed
     → New tables are additive (campaign_journeys, journey_enrollments, journey_deliveries)
     → Existing tables untouched

  4. If channel routing issues: disable ChannelRouterService
     → Falls back to direct channel service calls
     → Existing Sprint 09-11 campaign system unaffected

  5. Communication: in-app banner "Campaign Journeys temporarily unavailable"
  ```
- [ ] **T5.3** Create staging environment test plan
  - Deploy to staging with real channel connections (Meta sandbox for WA, Mailtrap for email)
  - Execute 5 MVP templates end-to-end with real message sends
  - Verify: messages received on test devices (WA, email, IG DM)
  - Verify: delivery webhooks update enrollment status
  - Verify: analytics populate with real delivery data
- [ ] **T5.4** Tier-gating final verification
  - Free tier: verify 1 journey limit enforced, 100 enrollment/month cap
  - Starter tier: verify 3 journey limit, 1,000 enrollment/month cap
  - Growth tier: verify 10 journey limit, AI smart timing accessible
  - Pro tier: verify unlimited, all AI features accessible
  - Enterprise: verify API access for external integrations
- [ ] **T5.5** Update master implementation plan
  - Add Phase 10 to Sprint Progress Tracker table
  - Update cumulative metrics (sprints: +5, LOC: +16,200, endpoints: +15, pages: +6, models: +3)
  - Add Milestone M9: Campaign Orchestration
  - Update Quick Start section with Phase 10 status
- [ ] **T5.6** Create sprint retrospective template
  - What went well in Phase 10
  - What could improve
  - Technical debt accumulated
  - Items for Phase 5 compliance queue (check for new LICENSE-DEBT entries)

---

## New Files (8)

| File | Purpose |
|------|---------|
| **Tests** | |
| `apps/api/test/e2e/campaign-journeys/welcome-series.e2e.spec.ts` | Welcome series E2E |
| `apps/api/test/e2e/campaign-journeys/abandoned-cart.e2e.spec.ts` | Abandoned cart E2E |
| `apps/api/test/e2e/campaign-journeys/ab-test.e2e.spec.ts` | A/B test E2E |
| `apps/api/test/e2e/campaign-journeys/channel-fallback.e2e.spec.ts` | Fallback E2E |
| `apps/api/test/e2e/campaign-journeys/journey-lifecycle.e2e.spec.ts` | CRUD lifecycle E2E |
| **Documentation** | |
| `docs/api/campaign-journeys.yaml` | OpenAPI spec |
| `docs/guides/campaign-journeys-developer.md` | Internal dev guide |
| `docs/guides/campaign-journeys-launch-checklist.md` | Launch checklist |

## Modified Files (4)

| File | Changes |
|------|---------|
| `prisma/schema.prisma` | Add performance indexes for analytics queries |
| `Implementation/00_MASTER_IMPLEMENTATION_PLAN.md` | Add Phase 10 to sprint tracker, metrics, milestone M9 |
| `Implementation/Shared/Database_Schema_Evolution.md` | Add Sprint 36–40 migration entries |
| `src/app/components/layout/SidebarWithSubmenu.tsx` | Feature flag check for campaign journeys visibility |

---

## ✅ Sprint 40 Deliverables

**Testing:**
1. ✅ 7 comprehensive E2E tests covering all major journey patterns
2. ✅ Unit tests for all backend services (>90% coverage for campaign-journeys module)
3. ✅ Performance benchmarks met (canvas, API, throughput targets)

**Performance:**
4. ✅ Canvas renders 100 nodes at 60fps
5. ✅ API response times: CRUD <200ms, analytics <500ms
6. ✅ BullMQ throughput: 500+ enrollments/min
7. ✅ No memory leaks in long-running simulations

**Launch Readiness:**
8. ✅ Feature flag rollout: internal → beta (10 orgs) → GA (Growth+ tier)
9. ✅ Onboarding tour for new users
10. ✅ Tier-gating verified (Free → Starter → Growth → Pro)
11. ✅ Rollback procedure documented and tested
12. ✅ Monitoring dashboard + 4 alerts configured

**Documentation:**
13. ✅ OpenAPI spec for all 15+ endpoints
14. ✅ Developer docs (architecture, data flow, extension guide)
15. ✅ 6 user-facing KB articles
16. ✅ Launch checklist completed

**Polish:**
17. ✅ WCAG AA accessibility pass
18. ✅ Responsive design verified (1024px+ for builder, full responsive for list/analytics)
19. ✅ UX polish: confirm dialogs, unsaved changes warning, keyboard shortcuts
20. ✅ Master implementation plan updated with Phase 10

---

**Estimated LOC**: ~2,000 (primarily tests + docs — no new features)  
**Risk**: Low — this is pure quality and launch prep  
**Sprint Success Criteria**: All items in launch checklist ✅, feature flag GA rollout approved
