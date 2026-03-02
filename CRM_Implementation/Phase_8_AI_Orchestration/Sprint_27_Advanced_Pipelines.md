# Sprint 27 — Advanced Pipelines & Patterns

> **Phase**: 8 (AI Orchestration) | **Duration**: Days 379–392 (2 weeks)  
> **Dependencies**: Sprint 26 (Lead & Support Pipelines), Sprint 21 (Insights Agent)  
> **Planning Doc**: [21_AI_Orchestration_Architecture](../../Planning/21_AI_Orchestration_Architecture.md)

---

## 🎯 Sprint Goal

Build two advanced pipelines (**Campaign Optimization** and **Win-Back**) that showcase complex orchestration patterns: fan-out/fan-in parallelism, evaluator-optimizer loops, and saga compensation for rollback. Also implement retry policies, error recovery, and pipeline versioning.

---

## 📋 Task Breakdown

### 27.1 Campaign Optimization Pipeline `[NEW]`

- [ ] **27.1.1** Create `campaign-optimization.pipeline.ts` definition:
  - Trigger: `campaign.completed` event (all messages sent)
  - Trigger: manual trigger ("Optimize this campaign")
  - Config: maxDuration 10min, maxSteps 15, costBudget 8,000 tokens
- [ ] **27.1.2** Step 1 — Analyze Campaign Performance (Agent: INSIGHTS):
  - Input: campaignId, metrics (open rate, click rate, reply rate, unsubscribe rate)
  - Output: performanceSummary, isUnderperforming (bool), targetMetric comparison
  - Timeout: 20s
- [ ] **27.1.3** Step 2 — Route by Performance (Condition):
  - Rule: `isUnderperforming === true` (e.g., open rate < 15%) → diagnose
  - Rule: `isUnderperforming === false` → generate report only
- [ ] **27.1.4** Step 3 — Diagnose Failure Reasons (Agent: INSIGHTS):
  - Input: campaign metrics, audience demographics, send time, content analysis
  - Output: failureReasons[] (timing, content, audience, channel), recommendations[]
  - Timeout: 25s
- [ ] **27.1.5** Step 4 — Fan-Out Optimizations (FanOut, joinStrategy: ALL):
  - Parallel branch A: **Content Rewrite** (Agent: INSIGHTS) — generate 3 copy variants for A/B test
  - Parallel branch B: **Audience Refinement** (Tool: `refine_segment`) — suggest tighter segment criteria
  - Parallel branch C: **Timing Optimizer** (Tool: `suggest_optimal_send_time`) — analyze past engagement patterns
- [ ] **27.1.6** Step 5 — Merge Optimization Results (Transform):
  - Combine outputs from all 3 parallel branches into a unified optimization plan
  - Structure: { contentVariants[], audienceRefinement, optimalSendTime }
- [ ] **27.1.7** Step 6 — Human Approval (Human Approval):
  - Present optimization plan to marketing team
  - Allow: Approve all, approve partial, modify, reject
  - Timeout: 4 hours → auto-escalate to admin
- [ ] **27.1.8** Step 7 — Execute Optimizations (Condition + Tools):
  - If approved: apply selected optimizations (create A/B campaign, update segment, schedule resend)
  - If rejected: skip to report
- [ ] **27.1.9** Step 8 — Generate Report (Agent: INSIGHTS):
  - Create summary report: original metrics, diagnosis, applied optimizations, expected improvement
  - Store report in pipeline context for dashboard display

### 27.2 Win-Back Pipeline `[NEW]`

- [ ] **27.2.1** Create `win-back.pipeline.ts` definition:
  - Trigger: `deal.stage_changed` where `newStage === "LOST"`
  - Trigger: scheduled daily scan for deals lost in last 7 days with no win-back attempt
  - Config: maxDuration 5min, maxSteps 10, costBudget 5,000 tokens
- [ ] **27.2.2** Step 1 — Analyze Lost Deal (Agent: INSIGHTS):
  - Input: dealId, deal history, loss reason, competitor info
  - Output: winBackViability (0-100), suggestedApproach, similarWonDeals[]
  - Timeout: 20s
- [ ] **27.2.3** Step 2 — Route by Viability (Condition):
  - Rule: `winBackViability >= 60` → active win-back
  - Rule: `winBackViability >= 30` → passive nurture
  - Default: archive (low probability)
- [ ] **27.2.4** Step 3a — Active Win-Back (Agent: SALES):
  - Input: contact info, deal history, suggested approach, similar won deals for context
  - Output: personalizedMessage, offerDetails (discount, extended trial, etc.)
  - Timeout: 30s
- [ ] **27.2.5** Step 3b — Passive Nurture (Agent: FOLLOWUP):
  - Input: contact info, nurture template
  - Output: nurture sequence scheduled (3 messages over 2 weeks)
- [ ] **27.2.6** Step 4 — Send Win-Back Message (Tool: `send_message`):
  - Send personalized win-back via original channel (WA/IG/FB)
- [ ] **27.2.7** Step 5 — Schedule Follow-Up (Delay: 3 days → Agent: FOLLOWUP):
  - If no reply after 3 days → send follow-up nudge
  - If reply received → cancel delay → route to Sales Agent
- [ ] **27.2.8** Step 6 — Update Deal & Report (Tools):
  - Update deal notes with win-back attempt
  - If re-engaged → move deal back to pipeline
  - Record win-back outcome in analytics

### 27.3 Evaluator-Optimizer Loop Pattern `[NEW]`

- [ ] **27.3.1** Implement loop step type — allows a sequence of steps to repeat until a condition is met:
  ```typescript
  interface LoopStep {
    type: 'LOOP';
    id: string;
    steps: string[];           // Step IDs to repeat
    exitCondition: string;     // JSONata expression to evaluate
    maxIterations: number;     // Safety limit (default: 3)
    onMaxReached: string;      // Next step if max iterations hit
  }
  ```
- [ ] **27.3.2** Implement `LoopStepExecutor`:
  - Execute steps[] in sequence → evaluate exitCondition → repeat or exit
  - Track iteration count in pipeline context
  - Enforce maxIterations limit
- [ ] **27.3.3** Apply to Campaign Pipeline: generate content → evaluate quality score → loop until score ≥ 80 or 3 iterations

### 27.4 Saga Compensation (Rollback) `[NEW]`

- [ ] **27.4.1** Add `compensate` field to step definitions:
  ```typescript
  interface PipelineStep {
    // ... existing fields
    compensate?: {
      tool: string;
      input: Record<string, string>;
    };
  }
  ```
- [ ] **27.4.2** Implement compensation runner in `OrchestrationService`:
  - When a step fails, walk backwards through completed steps
  - Execute each step's `compensate` action in reverse order
  - Record compensation actions in `pipeline_step_executions`
- [ ] **27.4.3** Apply to Win-Back Pipeline:
  - If send_message fails after deal stage was changed → undo stage change
  - If follow-up scheduling fails → clean up scheduled jobs

### 27.5 Retry Policies `[NEW]`

- [ ] **27.5.1** Implement per-step retry policy:
  ```typescript
  interface StepRetryPolicy {
    maxRetries: number;        // Default: 2
    backoff: 'fixed' | 'exponential';  // Delay between retries
    backoffMs: number;         // Base delay (e.g., 1000ms)
    retryOn: string[];         // Error types to retry on (e.g., ['TIMEOUT', 'RATE_LIMIT'])
  }
  ```
- [ ] **27.5.2** Implement retry logic in step executor:
  - On step failure, check retry policy
  - If retries remaining → re-enqueue with backoff delay
  - If exhausted → execute fallback step or fail pipeline
- [ ] **27.5.3** Track retry count per step in `pipeline_step_executions` (add `retry_count` column)

### 27.6 Pipeline Versioning `[NEW]`

- [ ] **27.6.1** Implement pipeline version management:
  - Every update to a pipeline definition increments version
  - Running pipelines continue using the version they started with
  - New runs use the latest active version
- [ ] **27.6.2** Add `pipeline_version` column to `pipeline_runs` table
- [ ] **27.6.3** Version history API: `GET /api/v1/orchestration/pipelines/:id/versions` — list all versions

### 27.7 Pipeline Tools `[NEW]`

- [ ] **27.7.1** Implement `refine_segment` tool — suggest refined audience criteria based on engagement data
- [ ] **27.7.2** Implement `suggest_optimal_send_time` tool — analyze engagement patterns to recommend send time
- [ ] **27.7.3** Implement `send_csat_survey` tool — send post-resolution satisfaction survey (1-5 star rating)
- [ ] **27.7.4** Register all new tools in the ToolRegistry

### 27.8 Testing

- [ ] **27.8.1** Integration test: Campaign Optimization Pipeline end-to-end (with mocked fan-out branches)
- [ ] **27.8.2** Integration test: Win-Back Pipeline end-to-end (mock deal loss, verify win-back flow)
- [ ] **27.8.3** Unit test: LoopStepExecutor — correct iteration count, exit condition, max iterations
- [ ] **27.8.4** Unit test: Saga compensation — 3-step pipeline where step 3 fails → steps 2 and 1 compensated in reverse
- [ ] **27.8.5** Unit test: Retry policy — retry on timeout, exponential backoff, max retries exhausted
- [ ] **27.8.6** Integration test: Fan-out ALL strategy (all 3 branches complete before join)
- [ ] **27.8.7** Integration test: Fan-out ANY strategy (first success triggers join)
- [ ] **27.8.8** Integration test: Pipeline versioning — update definition mid-run, verify running pipeline uses old version

---

## ✅ Sprint Acceptance Criteria

1. Campaign Optimization Pipeline: campaign completes → performance analyzed → if underperforming → fan-out 3 optimization branches in parallel → merge → human approval → execute
2. Win-Back Pipeline: deal lost → viability scored → personalized win-back message → follow-up scheduled → deal updated
3. Fan-out step executes 3 branches in parallel and correctly waits for ALL to complete before joining
4. Evaluator-optimizer loop iterates until quality threshold met or max iterations reached
5. Saga compensation: when step 3 fails → steps 2 and 1 are compensated in reverse order
6. Step retry: failed steps are retried with exponential backoff up to max retries
7. Pipeline versioning: running pipelines use the version they started with, new runs use latest

---

## 📊 Sprint Metrics

| Metric | Target |
|:--|:--:|
| New API endpoints | ~3 (version history, new tools) |
| Production pipelines | +2 (Campaign Optimization, Win-Back) — total: 4 |
| New orchestration patterns | 3 (fan-out/fan-in, evaluator-optimizer, saga) |
| New pipeline tools | 3 (refine_segment, suggest_send_time, send_csat) |
| New step types | 1 (LOOP) |
| Test coverage | ≥ 80% (pipeline + patterns) |
| Lines of code | ~2,800 |
