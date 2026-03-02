# Sprint 25 — Orchestration Engine & Schema

> **Phase**: 8 (AI Orchestration) | **Duration**: Days 351–364 (2 weeks)  
> **Dependencies**: Sprint 21 (Agent Analytics), Sprint 18 (Agent Framework)  
> **Planning Doc**: [21_AI_Orchestration_Architecture](../../Planning/21_AI_Orchestration_Architecture.md)

---

## 🎯 Sprint Goal

Build the core orchestration engine: pipeline definition schema, state machine for tracking pipeline execution, step executors for all 7 step types, cross-step context manager, and BullMQ integration. This sprint creates the foundational platform on which all multi-agent pipelines run.

---

## 📋 Task Breakdown

### 25.1 Pipeline Definition Schema `[NEW]`

- [ ] **25.1.1** Create `PipelineDefinition` TypeScript interface:
  - id, name, description, version
  - triggers: `PipelineTrigger[]` (EVENT, SCHEDULE, MANUAL)
  - config: { maxDuration, maxSteps, retryPolicy, costBudget, timeout }
  - steps: `PipelineStep[]` (the DAG)
  - output: { successMetric, notifyOnComplete, notifyOnFail }
- [ ] **25.1.2** Create `PipelineStep` union type with 7 step types:
  - `AgentStep` — invoke a Phase 6 agent (agentType, input mapping, output mapping, onSuccess, onFailure)
  - `ToolStep` — direct tool call without LLM (tool name, input, output)
  - `ConditionStep` — business rule evaluation (rules[], default nextStep)
  - `HumanStep` — wait for human approval (assignee, timeout, autoEscalate)
  - `DelayStep` — time-based wait (duration, onComplete)
  - `TransformStep` — data transformation (expression, output mapping)
  - `FanOutStep` — parallel execution (parallel[], joinStrategy: ALL|ANY|FIRST, onJoin)
- [ ] **25.1.3** Create Zod validation schemas for all pipeline and step types
- [ ] **25.1.4** Create `PipelineTrigger` type (type, event/cron/manual, condition expression)
- [ ] **25.1.5** Build `PipelineResolver` service — loads pipeline definition by ID, validates against Zod schema, caches in memory

### 25.2 Database Tables `[NEW]`

- [ ] **25.2.1** Create `pipeline_definitions` table:
  ```sql
  id UUID PK, org_id UUID FK, name TEXT, description TEXT,
  version INT, definition JSONB, is_active BOOLEAN, is_system BOOLEAN,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
  ```
- [ ] **25.2.2** Create `pipeline_runs` table:
  ```sql
  id UUID PK, pipeline_id UUID FK, org_id UUID FK,
  status TEXT (QUEUED|RUNNING|WAITING_HUMAN|WAITING_DELAY|COMPLETED|FAILED|TIMED_OUT|CANCELLED),
  trigger_type TEXT, trigger_data JSONB, context JSONB,
  current_step_id TEXT, total_tokens INT, total_cost DECIMAL,
  total_steps INT, error TEXT, started_at TIMESTAMPTZ, completed_at TIMESTAMPTZ
  ```
- [ ] **25.2.3** Create `pipeline_step_executions` table:
  ```sql
  id UUID PK, run_id UUID FK, step_id TEXT, step_type TEXT,
  step_name TEXT, status TEXT, input JSONB, output JSONB,
  agent_type TEXT, tool_name TEXT, tokens_used INT, latency_ms INT,
  error TEXT, started_at TIMESTAMPTZ, completed_at TIMESTAMPTZ
  ```
- [ ] **25.2.4** Add RLS policies for all 3 tables (org_id isolation)
- [ ] **25.2.5** Create performance indexes:
  - `idx_pipeline_runs_org` on (org_id, status)
  - `idx_pipeline_runs_pipeline` on (pipeline_id, started_at DESC)
  - `idx_pipeline_steps_run` on (run_id, started_at)
- [ ] **25.2.6** Prisma migration + seed 4 system pipeline definitions (Lead, Support, Campaign, Win-Back as `is_system: true`)

### 25.3 State Machine `[NEW]`

- [ ] **25.3.1** Implement `PipelineStateMachine` class:
  - States: QUEUED → RUNNING → COMPLETED / FAILED / TIMED_OUT / CANCELLED
  - Sub-states: WAITING_HUMAN, WAITING_DELAY (pausable states)
  - Transitions: startPipeline(), completeStep(), failStep(), pauseForHuman(), pauseForDelay(), resumeFromPause(), cancelPipeline(), timeoutPipeline()
- [ ] **25.3.2** Implement state persistence in `pipeline_runs.status` column
- [ ] **25.3.3** Implement pipeline timeout watchdog: BullMQ delayed job checks if pipeline exceeds maxDuration
- [ ] **25.3.4** Implement pipeline cancellation: cancel running step → mark pipeline CANCELLED → emit event

### 25.4 Step Executors `[NEW]`

- [ ] **25.4.1** Create `src/modules/intelligence/orchestration/` module structure:
  ```
  orchestration/
  ├── orchestration.module.ts
  ├── orchestration.service.ts         # Main engine
  ├── engine/
  │   ├── pipeline-router.ts           # Event → pipeline matching
  │   ├── pipeline-resolver.ts         # Load & validate definitions
  │   ├── state-machine.ts             # Pipeline state tracking
  │   ├── step-executor.ts             # Step dispatch
  │   └── context-manager.ts           # Cross-step context
  ├── steps/
  │   ├── agent.step.ts                # Invoke Phase 6 agent
  │   ├── tool.step.ts                 # Direct tool call
  │   ├── condition.step.ts            # JSONata expression eval
  │   ├── human-approval.step.ts       # Queue for human review
  │   ├── delay.step.ts                # BullMQ delayed job
  │   ├── transform.step.ts            # Data mapping
  │   └── fan-out.step.ts              # Parallel dispatch
  ├── dto/
  │   ├── create-pipeline.dto.ts
  │   ├── pipeline-run.dto.ts
  │   └── step-result.dto.ts
  └── types/
      ├── pipeline.types.ts
      ├── step.types.ts
      └── context.types.ts
  ```
- [ ] **25.4.2** Implement `AgentStepExecutor`:
  - Resolve input variables from pipeline context
  - Get Phase 6 agent from registry by agentType
  - Call `agent.run()` with mapped input
  - Map agent output back to pipeline context variables
- [ ] **25.4.3** Implement `ToolStepExecutor`:
  - Resolve input from context
  - Call tool directly (no LLM invocation)
  - Return tool result to context
- [ ] **25.4.4** Implement `ConditionStepExecutor`:
  - Install `jsonata` package
  - Evaluate rules[] in order using JSONata expressions against context
  - Return first matching rule's nextStep, or default
- [ ] **25.4.5** Implement `HumanApprovalStepExecutor`:
  - Create approval request record
  - Emit WebSocket event to assigned human agents
  - Pause pipeline (set status to WAITING_HUMAN)
  - On approval/rejection → resume pipeline with human's decision in context
  - Auto-escalate after configurable timeout (default: 2 hours)
- [ ] **25.4.6** Implement `DelayStepExecutor`:
  - Create BullMQ delayed job with specified duration
  - Pause pipeline (set status to WAITING_DELAY)
  - On delay completion → resume pipeline
- [ ] **25.4.7** Implement `TransformStepExecutor`:
  - Evaluate JSONata transform expression against context
  - Map result to output variables
- [ ] **25.4.8** Implement `FanOutStepExecutor`:
  - Dispatch parallel[] steps simultaneously as separate BullMQ jobs
  - Track completion of parallel branches
  - Join strategy: ALL (wait for all), ANY (first success), FIRST (first to complete)
  - Merge parallel outputs into pipeline context on join

### 25.5 Orchestration Service (Main Engine) `[NEW]`

- [ ] **25.5.1** Implement `OrchestrationService.startPipeline()`:
  1. Load pipeline definition via PipelineResolver
  2. Create `pipeline_runs` record (status: QUEUED)
  3. Initialize empty pipeline context with trigger data
  4. Enqueue first step to BullMQ `orchestration` queue
- [ ] **25.5.2** Implement BullMQ processor `processStep()`:
  1. Load pipeline run + step definition
  2. Check budget (total_tokens vs costBudget) and timeout
  3. Execute step via appropriate StepExecutor
  4. Merge step output into pipeline context via ContextManager
  5. Record step execution in `pipeline_step_executions`
  6. Determine next step ID (success or failure path)
  7. Enqueue next step or mark pipeline COMPLETED
- [ ] **25.5.3** Implement `ContextManager`:
  - `merge(existingContext, stepOutput)` — deep merge with conflict resolution
  - `resolveVariables(template, context)` — replace `{{context.xyz}}` with values
  - Store flattened context in `pipeline_runs.context` JSONB
- [ ] **25.5.4** Implement `PipelineRouter`:
  - Subscribe to domain events (message.received, contact.created, deal.stage_changed)
  - Match events against active pipeline triggers
  - Call `startPipeline()` for matching pipelines

### 25.6 Pipeline CRUD API `[NEW]`

- [ ] **25.6.1** `POST /api/v1/orchestration/pipelines` — create custom pipeline definition
- [ ] **25.6.2** `GET /api/v1/orchestration/pipelines` — list org pipelines (system + custom)
- [ ] **25.6.3** `GET /api/v1/orchestration/pipelines/:id` — get pipeline definition
- [ ] **25.6.4** `PUT /api/v1/orchestration/pipelines/:id` — update pipeline (increments version)
- [ ] **25.6.5** `DELETE /api/v1/orchestration/pipelines/:id` — soft-delete (deactivate)
- [ ] **25.6.6** `POST /api/v1/orchestration/pipelines/:id/run` — manually trigger a pipeline
- [ ] **25.6.7** `GET /api/v1/orchestration/runs` — list pipeline runs (with filters: status, pipeline, date range)
- [ ] **25.6.8** `GET /api/v1/orchestration/runs/:id` — get run details + step executions
- [ ] **25.6.9** `POST /api/v1/orchestration/runs/:id/cancel` — cancel a running pipeline

### 25.7 Testing

- [ ] **25.7.1** Unit tests: PipelineResolver — validates correct definitions, rejects invalid ones
- [ ] **25.7.2** Unit tests: StateMachine — all state transitions, invalid transition rejection
- [ ] **25.7.3** Unit tests: ConditionStepExecutor — JSONata expression evaluation, rule matching, default fallback
- [ ] **25.7.4** Unit tests: ContextManager — variable resolution, deep merge, conflict handling
- [ ] **25.7.5** Integration test: Execute a 3-step sequential pipeline (Agent → Condition → Tool)
- [ ] **25.7.6** Integration test: Pipeline timeout and cancellation
- [ ] **25.7.7** Integration test: Multi-tenant isolation (Org A's pipelines not visible to Org B)
- [ ] **25.7.8** Integration test: FanOutStepExecutor — parallel dispatch + join ALL/ANY/FIRST

---

## ✅ Sprint Acceptance Criteria

1. A 3-step sequential pipeline can be defined, stored, triggered by event, and executed end-to-end
2. All 7 step types execute correctly (agent, tool, condition, human, delay, transform, fan-out)
3. Pipeline state machine tracks status correctly (QUEUED → RUNNING → COMPLETED/FAILED)
4. Pipeline context accumulates across steps (step B can access step A's output)
5. Condition steps correctly evaluate JSONata expressions and route to the right branch
6. Human approval step pauses the pipeline and resumes on approval
7. All pipeline runs and step executions are persisted and queryable via API
8. Org A's pipeline definitions and runs are isolated from Org B (RLS verified)

---

## 📊 Sprint Metrics

| Metric | Target |
|:--|:--:|
| New API endpoints | ~9 |
| New DB tables | 3 (pipeline_definitions, pipeline_runs, pipeline_step_executions) |
| New UI pages | 0 (engine only — UI in S28) |
| Step executor types | 7 |
| Test coverage | ≥ 80% (orchestration module) |
| Lines of code | ~3,000 |
