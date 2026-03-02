# 21 — AI Orchestration Architecture (Phase 8)

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Phase**: Phase 8 — Post AI Agent Foundation  
> **Status**: Vision Document  
> **Prerequisite**: [18_AI_Agent_Architecture](./18_AI_Agent_Architecture.md) (Phase 6 complete), [03_System_Architecture](./03_System_Architecture.md)

---

## Table of Contents

1. [What is AI Orchestration & Why It Matters](#1-what-is-ai-orchestration--why-it-matters)
2. [Agent Building vs. Orchestration in ApnaStack](#2-agent-building-vs-orchestration-in-apnastack)
3. [Orchestration Architecture](#3-orchestration-architecture)
4. [Pipeline Definitions](#4-pipeline-definitions)
5. [Orchestrator Engine Design](#5-orchestrator-engine-design)
6. [State Machine & Execution Model](#6-state-machine--execution-model)
7. [Cross-Agent Communication](#7-cross-agent-communication)
8. [Orchestration Patterns](#8-orchestration-patterns)
9. [Observability & Tracing](#9-observability--tracing)
10. [Error Handling & Recovery](#10-error-handling--recovery)
11. [Database Design](#11-database-design)
12. [Integration with Phase 6 Agents](#12-integration-with-phase-6-agents)
13. [Staged Rollout Plan](#13-staged-rollout-plan)
14. [Cost & Performance Projections](#14-cost--performance-projections)

---

## 1. What is AI Orchestration & Why It Matters

### 1.1 The Evolution Beyond Individual Agents

Phase 6 gives us **independent AI agents** — each one skilled at a single task. AI Orchestration (Phase 8) connects them into **coordinated multi-agent pipelines** that solve complex, multi-step business problems autonomously.

```mermaid
graph LR
    subgraph Phase6["Phase 6: AI Agent Building"]
        A1["🤝 Sales Agent"]
        A2["🎧 Support Agent"]
        A3["📋 Data Agent"]
        A4["⏰ Follow-Up Agent"]
        A5["🔀 Routing Agent"]
        A6["📊 Insights Agent"]
    end
    
    subgraph Phase8["Phase 8: AI Orchestration"]
        O1["🎼 Lead Pipeline\n(Routing → Scoring →\nSales → Follow-Up)"]
        O2["🎼 Support Pipeline\n(Classify → Support →\nEscalate → Summarize)"]
        O3["🎼 Campaign Pipeline\n(Insights → Content →\nOptimize → Send)"]
    end
    
    Phase6 -->|"Orchestrated into"| Phase8
    
    style Phase6 fill:#3b82f6,color:#fff
    style Phase8 fill:#8b5cf6,color:#fff
```

### 1.2 Analogy: Musicians vs Orchestra

| Aspect | Phase 6 (Agent Building) | Phase 8 (Orchestration) |
|:--|:--|:--|
| **Analogy** | Training individual musicians | Conducting the full orchestra |
| **Focus** | What can each agent do? | How do agents work together? |
| **Scope** | Single-agent tasks | Multi-agent pipelines |
| **Example** | Sales Agent responds to pricing inquiry | Lead Pipeline: classify → score → qualify → assign → follow-up |
| **Complexity** | Agent-level logic (ReAct loop) | System-level coordination (state machines, DAGs) |
| **Output** | One capable agent | Coordinated workflows solving business problems |

### 1.3 Why SMBs Need This

| Pain Point | Phase 6 (Single Agent) | Phase 8 (Orchestration) |
|:--|:--|:--|
| "Lead came in at 2 AM" | Routing Agent assigns it | **Lead Pipeline** auto-classifies → scores → qualifies → assigns to best rep → sends personalized welcome → schedules follow-up |
| "Customer complained on WhatsApp" | Support Agent tries to help | **Support Pipeline** detects negative sentiment → pulls order history → drafts resolution → escalates if needed → triggers retention campaign |
| "Campaign didn't work" | Insights Agent shows metrics | **Campaign Pipeline** analyzes failures → identifies winning segments → rewrites copy → A/B tests → auto-optimizes |
| "We lost a deal" | Follow-Up Agent sends nudge | **Win-Back Pipeline** analyzes deal history → identifies similar won deals → adapts approach → re-engages contact → alerts sales rep |

---

## 2. Agent Building vs. Orchestration in ApnaStack

### 2.1 What Phase 6 Already Gives Us (Foundation)

| Component | Status | Document |
|:--|:--|:--|
| 8 individual agents (Sales, Support, Data, etc.) | ✅ Designed | [18_AI_Agent_Architecture](./18_AI_Agent_Architecture.md) |
| ReAct execution loop | ✅ Designed | Section 4.3 |
| 17-tool function calling catalog | ✅ Designed | Section 5.1 |
| Memory system (short + long term) | ✅ Designed | Section 6 |
| RAG pipeline (pgvector) | ✅ Designed | Section 7 |
| Guardrails framework (8 checks) | ✅ Designed | Section 10 |
| Basic multi-agent routing | ✅ Designed | Section 8 |
| Intent classifier → agent handoff | ✅ Designed | Section 8.1 |

### 2.2 What Phase 8 Adds (The Gap)

| New Capability | Why Phase 6 Doesn't Cover It |
|:--|:--|
| **Pipeline Engine** | Phase 6 routes to ONE agent. Phase 8 chains MULTIPLE agents in sequence/parallel |
| **State Machine** | Phase 6 has stateless routing. Phase 8 manages pipeline state across steps, retries, and delays |
| **DAG Execution** | Phase 6 is linear (event → agent). Phase 8 supports branching, merging, fan-out/fan-in |
| **Cross-Agent Context** | Phase 6 agents share conversation history. Phase 8 shares pipeline-level accumulated context |
| **Pipeline Observability** | Phase 6 logs individual agent actions. Phase 8 traces end-to-end pipeline execution |
| **Conditional Branching** | Phase 6 has simple intent classification. Phase 8 supports complex business rules (if score > 80 AND channel = WA → fast track) |
| **Pipeline Templates** | Phase 6 has agent configs. Phase 8 has reusable pipeline definitions that SMBs can customize |

---

## 3. Orchestration Architecture

### 3.1 High-Level Architecture

```mermaid
graph TB
    subgraph Triggers["🎯 Trigger Layer"]
        T1["Inbound Message\n(WhatsApp/IG/FB)"]
        T2["Domain Event\n(deal.stage_changed)"]
        T3["Scheduled\n(cron / delay)"]
        T4["Manual\n(agent click)"]
        T5["Pipeline Output\n(chained pipelines)"]
    end
    
    subgraph Orchestrator["🎼 Orchestration Engine"]
        Router["Pipeline Router\nWhich pipeline handles this?"]
        Resolver["Pipeline Resolver\nLoad pipeline definition"]
        SM["State Machine\nTrack current step"]
        Scheduler["Step Scheduler\nSchedule next step\n(immediate/delayed/parallel)"]
    end
    
    subgraph Execution["⚙️ Execution Layer"]
        AgentStep["Agent Step\nInvoke a Phase 6 agent"]
        ToolStep["Tool Step\nDirect tool call\n(no LLM needed)"]
        ConditionStep["Condition Step\nEvaluate business rules"]
        HumanStep["Human Step\nWait for approval"]
        DelayStep["Delay Step\nWait N minutes/hours"]
    end
    
    subgraph Agents["🤖 Phase 6 Agents"]
        Sales["Sales Agent"]
        Support["Support Agent"]
        Data["Data Agent"]
        FollowUp["Follow-Up Agent"]
        Insights["Insights Agent"]
        Routing["Routing Agent"]
    end
    
    subgraph Infra["💾 Infrastructure"]
        BullMQ["BullMQ\nJob scheduling"]
        Redis["Redis\nPipeline state cache"]
        PG["PostgreSQL\nPipeline runs + audit"]
    end
    
    Triggers --> Router
    Router --> Resolver --> SM --> Scheduler
    Scheduler --> Execution
    AgentStep --> Agents
    Execution --> Infra
    
    style Triggers fill:#f59e0b,color:#fff
    style Orchestrator fill:#8b5cf6,color:#fff
    style Execution fill:#3b82f6,color:#fff
    style Agents fill:#22c55e,color:#fff
    style Infra fill:#ef4444,color:#fff
```

### 3.2 Module Structure (Within NestJS Monolith)

```
📁 apps/api/src/modules/intelligence/
├── agents/                    ← Phase 6 (existing)
│   ├── sales.agent.ts
│   ├── support.agent.ts
│   ├── data.agent.ts
│   ├── follow-up.agent.ts
│   ├── insights.agent.ts
│   └── routing.agent.ts
│
├── orchestration/             ← Phase 8 (NEW)
│   ├── orchestration.module.ts
│   ├── orchestration.service.ts       ← Main orchestrator engine
│   │
│   ├── engine/
│   │   ├── pipeline-router.ts         ← Routes triggers to pipelines
│   │   ├── pipeline-resolver.ts       ← Loads & validates pipeline defs
│   │   ├── state-machine.ts           ← Manages pipeline execution state
│   │   ├── step-executor.ts           ← Executes individual steps
│   │   └── context-manager.ts         ← Accumulates cross-step context
│   │
│   ├── steps/                         ← Step type implementations
│   │   ├── agent.step.ts              ← Invoke a Phase 6 agent
│   │   ├── tool.step.ts               ← Direct tool call (no LLM)
│   │   ├── condition.step.ts          ← Business rule evaluation
│   │   ├── human-approval.step.ts     ← Wait for human input
│   │   ├── delay.step.ts              ← Time-based wait
│   │   ├── transform.step.ts          ← Data transformation
│   │   └── fan-out.step.ts            ← Parallel execution
│   │
│   ├── pipelines/                     ← Pipeline definitions (JSON/code)
│   │   ├── lead-qualification.pipeline.ts
│   │   ├── support-resolution.pipeline.ts
│   │   ├── campaign-optimization.pipeline.ts
│   │   ├── win-back.pipeline.ts
│   │   └── onboarding.pipeline.ts
│   │
│   ├── dto/
│   │   ├── create-pipeline.dto.ts
│   │   ├── pipeline-run.dto.ts
│   │   └── step-result.dto.ts
│   │
│   └── tracing/
│       ├── pipeline-tracer.ts         ← End-to-end execution tracing
│       └── span-logger.ts             ← Per-step timing & metrics
│
├── tools/                     ← Phase 6 (existing, shared)
├── memory/                    ← Phase 6 (existing, shared)
├── guardrails/                ← Phase 6 (existing, shared)
└── rag/                       ← Phase 6 (existing, shared)
```

---

## 4. Pipeline Definitions

### 4.1 Pipeline Definition Schema

```typescript
// orchestration/types/pipeline.types.ts

interface PipelineDefinition {
  id: string;
  name: string;
  description: string;
  version: number;
  
  // What triggers this pipeline
  triggers: PipelineTrigger[];
  
  // Pipeline-level configuration
  config: {
    maxDuration: number;        // Max total execution time (ms)
    maxSteps: number;           // Max steps to prevent infinite loops
    retryPolicy: RetryPolicy;   // Pipeline-level retry
    costBudget: number;         // Max LLM tokens for entire pipeline
    timeout: number;            // Overall timeout (ms)
  };
  
  // The DAG of steps
  steps: PipelineStep[];
  
  // Output definition
  output: {
    successMetric: string;      // How to measure success
    notifyOnComplete: boolean;
    notifyOnFail: boolean;
  };
}

type PipelineStep = 
  | AgentStep        // Invoke a Phase 6 agent
  | ToolStep         // Direct tool call
  | ConditionStep    // Branch based on data
  | HumanStep        // Wait for human approval
  | DelayStep        // Time-based wait
  | TransformStep    // Data transformation
  | FanOutStep;      // Parallel execution

interface AgentStep {
  type: 'AGENT';
  id: string;
  name: string;
  agentType: 'SALES' | 'SUPPORT' | 'DATA' | 'FOLLOWUP' | 'INSIGHTS' | 'ROUTING';
  input: Record<string, string>;    // Maps pipeline context → agent input
  output: Record<string, string>;   // Maps agent output → pipeline context
  onSuccess: string;                // Next step ID
  onFailure: string;                // Fallback step ID
  timeout: number;                  // Step timeout (ms)
}

interface ConditionStep {
  type: 'CONDITION';
  id: string;
  name: string;
  rules: ConditionRule[];           // Evaluated in order
  default: string;                  // Default next step if no rules match
}

interface ConditionRule {
  expression: string;               // JSONata expression evaluated against context
  nextStep: string;                 // Step ID to go to if true
}

interface FanOutStep {
  type: 'FAN_OUT';
  id: string;
  name: string;
  parallel: string[];               // Step IDs to execute in parallel
  joinStrategy: 'ALL' | 'ANY' | 'FIRST';  // Wait for all, any, or first
  onJoin: string;                   // Step ID after join
}
```

### 4.2 Example: Lead Qualification Pipeline

```mermaid
graph TD
    Start["🎯 Trigger:\nNew WhatsApp message\nfrom unknown number"] --> Classify

    Classify["🔀 Routing Agent\nClassify intent"] --> Check{Intent?}
    
    Check -->|"Sales Inquiry"| Enrich
    Check -->|"Support Request"| SupportPipe["→ Support Pipeline"]
    Check -->|"Spam/Irrelevant"| Archive["Archive & Exit"]
    
    Enrich["📋 Data Agent\nExtract contact info\nfrom message"] --> Score
    
    Score["📊 Tool: lead_score()\nCalculate lead score\nbased on signals"] --> Route{Score?}
    
    Route -->|"Score ≥ 80\nHot Lead 🔥"| FastTrack
    Route -->|"40-79\nWarm Lead"| NormalTrack
    Route -->|"< 40\nCold Lead"| SlowTrack
    
    FastTrack["🤝 Sales Agent\n(Full auto mode)\nQualify + Quote +\nBook meeting"] --> Assign
    
    NormalTrack["🤝 Sales Agent\n(Semi-auto mode)\nAnswer questions +\nNurture"] --> FollowUp
    
    SlowTrack["⏰ Delay: 24 hours"] --> Nudge["⏰ Follow-Up Agent\nSend nurture message"]
    
    Assign["🔧 Tool: assign_deal()\nAssign to best\navailable rep"] --> Notify["🔔 Notify rep\nvia WebSocket"]
    
    FollowUp["⏰ Follow-Up Agent\nSchedule 3-day\nfollow-up"] --> End["✅ Pipeline Complete"]
    Nudge --> End
    Notify --> End
    
    style Start fill:#f59e0b,color:#fff
    style Classify fill:#8b5cf6,color:#fff
    style Enrich fill:#3b82f6,color:#fff
    style Score fill:#22c55e,color:#fff
    style FastTrack fill:#ef4444,color:#fff
    style NormalTrack fill:#f97316,color:#fff
    style SlowTrack fill:#6b7280,color:#fff
```

```typescript
// pipelines/lead-qualification.pipeline.ts
export const leadQualificationPipeline: PipelineDefinition = {
  id: 'lead-qualification',
  name: 'Lead Qualification Pipeline',
  description: 'Classifies, scores, qualifies, and routes inbound leads automatically',
  version: 1,
  
  triggers: [
    { type: 'EVENT', event: 'message.received', condition: 'contact.isNew === true' },
    { type: 'EVENT', event: 'contact.created', condition: 'contact.source === "WHATSAPP"' },
  ],
  
  config: {
    maxDuration: 300_000,   // 5 min max
    maxSteps: 10,
    retryPolicy: { maxRetries: 2, backoff: 'exponential' },
    costBudget: 5000,       // tokens
    timeout: 300_000,
  },
  
  steps: [
    {
      type: 'AGENT', id: 'classify', name: 'Classify Intent',
      agentType: 'ROUTING',
      input: { message: '{{trigger.message.content}}' },
      output: { intent: '{{result.intent}}', confidence: '{{result.confidence}}' },
      onSuccess: 'check-intent', onFailure: 'fallback-human',
      timeout: 10_000,
    },
    {
      type: 'CONDITION', id: 'check-intent', name: 'Route by Intent',
      rules: [
        { expression: 'context.intent = "SALES"', nextStep: 'enrich' },
        { expression: 'context.intent = "SUPPORT"', nextStep: 'route-support' },
      ],
      default: 'archive',
    },
    {
      type: 'AGENT', id: 'enrich', name: 'Extract Contact Info',
      agentType: 'DATA',
      input: { message: '{{trigger.message.content}}', phone: '{{trigger.contact.phone}}' },
      output: { contactData: '{{result.extractedFields}}' },
      onSuccess: 'score', onFailure: 'score',
      timeout: 15_000,
    },
    {
      type: 'TOOL', id: 'score', name: 'Calculate Lead Score',
      tool: 'calculate_lead_score',
      input: { contactData: '{{context.contactData}}', channel: 'WHATSAPP', intent: '{{context.intent}}' },
      output: { score: '{{result.score}}', signals: '{{result.signals}}' },
      onSuccess: 'route-by-score', onFailure: 'fallback-human',
      timeout: 5_000,
    },
    {
      type: 'CONDITION', id: 'route-by-score', name: 'Route by Lead Score',
      rules: [
        { expression: 'context.score >= 80', nextStep: 'fast-track' },
        { expression: 'context.score >= 40', nextStep: 'normal-track' },
      ],
      default: 'slow-track',
    },
    {
      type: 'AGENT', id: 'fast-track', name: 'Fast-Track Sales',
      agentType: 'SALES',
      input: { contact: '{{context.contactData}}', score: '{{context.score}}', mode: 'FULL_AUTO' },
      output: { qualified: '{{result.qualified}}', meeting: '{{result.meetingBooked}}' },
      onSuccess: 'assign-rep', onFailure: 'fallback-human',
      timeout: 60_000,
    },
    {
      type: 'AGENT', id: 'normal-track', name: 'Nurture Sales',
      agentType: 'SALES',
      input: { contact: '{{context.contactData}}', score: '{{context.score}}', mode: 'SEMI_AUTO' },
      output: { responseType: '{{result.type}}' },
      onSuccess: 'schedule-followup', onFailure: 'fallback-human',
      timeout: 30_000,
    },
    {
      type: 'DELAY', id: 'slow-track', name: 'Wait 24 Hours',
      duration: 86_400_000,
      onComplete: 'cold-nudge',
    },
    {
      type: 'AGENT', id: 'cold-nudge', name: 'Send Nurture Message',
      agentType: 'FOLLOWUP',
      input: { contact: '{{context.contactData}}', template: 'cold-lead-nurture' },
      output: {},
      onSuccess: 'end', onFailure: 'end',
      timeout: 15_000,
    },
    {
      type: 'TOOL', id: 'assign-rep', name: 'Assign to Sales Rep',
      tool: 'assign_to_best_rep',
      input: { contactId: '{{context.contactData.id}}', score: '{{context.score}}' },
      output: { assignedTo: '{{result.repId}}' },
      onSuccess: 'end', onFailure: 'fallback-human',
      timeout: 5_000,
    },
  ],
  
  output: {
    successMetric: 'lead_qualified_or_nurtured',
    notifyOnComplete: true,
    notifyOnFail: true,
  },
};
```

### 4.3 Example: Support Resolution Pipeline

```mermaid
graph TD
    Start["🎯 Trigger:\nSupport message detected"] --> Sentiment
    
    Sentiment["🔧 Tool: analyze_sentiment()\nDetect urgency + emotion"] --> Urgency{Priority?}
    
    Urgency -->|"🔴 Critical\n(angry + order issue)"| Priority["Set P1 Priority\nNotify manager"]
    Urgency -->|"🟡 Normal"| KB
    Urgency -->|"🟢 Low\n(general question)"| FAQ
    
    Priority --> KB["📚 RAG Search\nFind relevant KB articles"]
    FAQ --> KB
    
    KB --> Support["🎧 Support Agent\nDraft resolution with\nKB context"]
    
    Support --> Confidence{Confidence?}
    
    Confidence -->|"≥ 70%"| AutoSend["✅ Auto-send response"]
    Confidence -->|"< 70%"| HumanReview["👤 Queue for\nhuman review"]
    
    AutoSend --> CSAT["⏰ Delay 1 hour\nSend CSAT survey"]
    HumanReview --> HumanSend["👤 Human edits & sends"]
    HumanSend --> CSAT
    
    CSAT --> Summarize["📋 Data Agent\nSummarize conversation\nUpdate contact profile"]
    Summarize --> End["✅ Complete"]
    
    style Start fill:#f59e0b,color:#fff
    style Priority fill:#ef4444,color:#fff
    style Support fill:#3b82f6,color:#fff
    style AutoSend fill:#22c55e,color:#fff
    style HumanReview fill:#f97316,color:#fff
```

### 4.4 Example: Campaign Optimization Pipeline

```mermaid
graph TD
    Start["🎯 Trigger:\nCampaign completed\n(all messages sent)"] --> Analyze
    
    Analyze["📊 Insights Agent\nAnalyze campaign performance\n(open rate, click rate, replies)"] --> Eval{Performance?}
    
    Eval -->|"Below target\n(< 15% open rate)"| Diagnose
    Eval -->|"Meets target"| Report
    
    Diagnose["📊 Insights Agent\nIdentify failure reasons\n(time, content, audience?)"] --> Recommend
    
    Recommend["📊 Insights Agent\nGenerate 3 recommendations"] --> Branch["🔀 Fan-Out"]
    
    Branch --> Rewrite["✍️ Content: Rewrite copy\nfor A/B test"]
    Branch --> Segment["🎯 Audience: Refine\nsegment criteria"]
    Branch --> Schedule["⏰ Timing: Suggest\noptimal send time"]
    
    Rewrite & Segment & Schedule --> Merge["Join Results"]
    
    Merge --> Approval["👤 Human Approval\nReview recommendations"]
    
    Approval -->|"Approved"| Execute["Execute optimizations"]
    Approval -->|"Modified"| Execute
    Approval -->|"Rejected"| Report
    
    Execute --> Report["📊 Generate Report\nSend to dashboard"]
    
    Report --> End["✅ Complete"]
    
    style Start fill:#f59e0b,color:#fff
    style Branch fill:#8b5cf6,color:#fff
    style Diagnose fill:#ef4444,color:#fff
    style Approval fill:#f97316,color:#fff
```

---

## 5. Orchestrator Engine Design

### 5.1 Core Engine (BullMQ-Based)

```typescript
// orchestration/orchestration.service.ts
@Injectable()
export class OrchestrationService {
  
  async startPipeline(
    pipelineId: string, 
    trigger: PipelineTrigger, 
    orgId: string,
  ): Promise<PipelineRun> {
    // 1. Load pipeline definition
    const pipeline = this.pipelineResolver.resolve(pipelineId);
    
    // 2. Create pipeline run record
    const run = await this.prisma.pipelineRun.create({
      data: {
        pipelineId: pipeline.id,
        orgId,
        status: 'RUNNING',
        triggerData: trigger,
        context: {},          // Accumulated context
        currentStepId: pipeline.steps[0].id,
        startedAt: new Date(),
      },
    });
    
    // 3. Start tracing span
    const span = this.tracer.startPipeline(run.id, pipeline.name);
    
    // 4. Enqueue first step to BullMQ
    await this.orchestrationQueue.add('execute-step', {
      runId: run.id,
      stepId: pipeline.steps[0].id,
      context: { trigger: trigger.data },
    }, {
      jobId: `${run.id}:${pipeline.steps[0].id}`,
      attempts: pipeline.config.retryPolicy.maxRetries,
    });
    
    return run;
  }
  
  // BullMQ worker processes each step
  @Processor('orchestration')
  async processStep(job: Job<StepExecutionPayload>) {
    const { runId, stepId, context } = job.data;
    
    // 1. Load pipeline run + step definition
    const run = await this.loadRun(runId);
    const step = this.findStep(run.pipelineId, stepId);
    
    // 2. Check budget & timeout
    this.checkBudget(run, step);
    
    // 3. Execute step based on type
    const stepSpan = this.tracer.startStep(runId, step.name);
    let result: StepResult;
    
    switch (step.type) {
      case 'AGENT':
        result = await this.agentStepExecutor.execute(step, context, run.orgId);
        break;
      case 'TOOL':
        result = await this.toolStepExecutor.execute(step, context, run.orgId);
        break;
      case 'CONDITION':
        result = await this.conditionStepExecutor.evaluate(step, context);
        break;
      case 'HUMAN':
        result = await this.humanStepExecutor.queueForApproval(step, context, run);
        return; // Pauses pipeline until human responds
      case 'DELAY':
        result = await this.delayStepExecutor.schedule(step, run);
        return; // Pauses pipeline until delay completes
      case 'FAN_OUT':
        result = await this.fanOutExecutor.execute(step, context, run);
        return; // Enqueues parallel steps
    }
    
    // 4. Update context with step output
    const updatedContext = this.contextManager.merge(context, result.output);
    
    // 5. Record step execution
    await this.recordStepExecution(run, step, result, stepSpan);
    
    // 6. Determine next step
    const nextStepId = result.success ? step.onSuccess : step.onFailure;
    
    if (nextStepId === 'end' || !nextStepId) {
      await this.completePipeline(run, updatedContext);
    } else {
      // Enqueue next step
      await this.orchestrationQueue.add('execute-step', {
        runId, stepId: nextStepId, context: updatedContext,
      });
    }
  }
}
```

### 5.2 Step Executors

```typescript
// steps/agent.step.ts — Invokes a Phase 6 agent within a pipeline
@Injectable()
export class AgentStepExecutor {
  
  async execute(
    step: AgentStep, 
    pipelineContext: Record<string, any>,
    orgId: string,
  ): Promise<StepResult> {
    // 1. Resolve input variables from pipeline context
    const input = this.resolveVariables(step.input, pipelineContext);
    
    // 2. Get the Phase 6 agent
    const agent = this.agentRegistry.get(step.agentType);
    
    // 3. Execute the agent (uses existing ReAct loop from Phase 6)
    const agentResult = await agent.run({
      orgId,
      input,
      maxSteps: step.maxSteps || 5,
      timeout: step.timeout,
    });
    
    // 4. Map agent output to pipeline context variables
    const output = this.resolveVariables(step.output, { result: agentResult });
    
    return {
      success: agentResult.status === 'COMPLETED',
      output,
      tokensUsed: agentResult.tokensUsed,
      latencyMs: agentResult.latencyMs,
    };
  }
}

// steps/condition.step.ts — Evaluates business rules
@Injectable()
export class ConditionStepExecutor {
  
  async evaluate(
    step: ConditionStep, 
    context: Record<string, any>,
  ): Promise<StepResult> {
    // Evaluate rules in order using JSONata expressions
    for (const rule of step.rules) {
      const expression = jsonata(rule.expression);
      const result = await expression.evaluate(context);
      
      if (result === true) {
        return {
          success: true,
          output: { matchedRule: rule.expression },
          nextStep: rule.nextStep,    // Override the default next step
          tokensUsed: 0,
          latencyMs: 0,
        };
      }
    }
    
    // No rule matched — use default
    return {
      success: true,
      output: { matchedRule: 'DEFAULT' },
      nextStep: step.default,
      tokensUsed: 0,
      latencyMs: 0,
    };
  }
}
```

---

## 6. State Machine & Execution Model

### 6.1 Pipeline Run Lifecycle

```mermaid
stateDiagram-v2
    [*] --> QUEUED: Trigger received
    QUEUED --> RUNNING: First step starts
    RUNNING --> RUNNING: Step completes,\nnext step begins
    RUNNING --> WAITING_HUMAN: Human approval needed
    WAITING_HUMAN --> RUNNING: Human approves/rejects
    RUNNING --> WAITING_DELAY: Delay step active
    WAITING_DELAY --> RUNNING: Delay expires
    RUNNING --> COMPLETED: Final step succeeds
    RUNNING --> FAILED: Step fails after retries
    RUNNING --> TIMED_OUT: Pipeline timeout exceeded
    RUNNING --> CANCELLED: User cancels
    WAITING_HUMAN --> CANCELLED: User cancels
    WAITING_DELAY --> CANCELLED: User cancels
    FAILED --> RETRY: Manual retry triggered
    RETRY --> RUNNING: Resume from failed step
```

### 6.2 Pipeline Context (Accumulated State)

```typescript
// Each pipeline run maintains accumulated context
interface PipelineRunContext {
  // Immutable trigger data
  trigger: {
    type: string;
    data: Record<string, any>;
    timestamp: Date;
  };
  
  // Accumulated from each step's output
  steps: Record<string, {           // Keyed by step ID
    output: Record<string, any>;
    executedAt: Date;
    tokensUsed: number;
    latencyMs: number;
  }>;
  
  // Flattened context (for easy access in expressions)
  // e.g., context.intent, context.score, context.contactData
  [key: string]: any;
}
```

---

## 7. Cross-Agent Communication

### 7.1 Communication Patterns

```mermaid
graph TB
    subgraph Sequential["Sequential (Pipeline)"]
        S1["Agent A"] -->|"Output → Input"| S2["Agent B"]
        S2 -->|"Output → Input"| S3["Agent C"]
    end
    
    subgraph Parallel["Fan-Out / Fan-In"]
        P0["Start"] -->|"Same context"| P1["Agent A"]
        P0 -->|"Same context"| P2["Agent B"]
        P0 -->|"Same context"| P3["Agent C"]
        P1 & P2 & P3 -->|"Merge outputs"| PJ["Join"]
    end
    
    subgraph Event["Event-Driven (Pub/Sub)"]
        E1["Agent A\nemits event"] -->|"EventBus"| E2["Agent B\nsubscribes"]
        E1 -->|"EventBus"| E3["Agent C\nsubscribes"]
    end
    
    subgraph Supervisor["Supervisor Pattern"]
        SUP["Supervisor Agent\n(decides next agent)"] -->|"Delegates"| W1["Worker Agent 1"]
        SUP -->|"Delegates"| W2["Worker Agent 2"]
        W1 -->|"Reports back"| SUP
        W2 -->|"Reports back"| SUP
    end
    
    style Sequential fill:#3b82f6,color:#fff
    style Parallel fill:#22c55e,color:#fff
    style Event fill:#f59e0b,color:#fff
    style Supervisor fill:#8b5cf6,color:#fff
```

### 7.2 Pattern Selection Guide

| Pattern | When to Use | Example | Implemented Via |
|:--|:--|:--|:--|
| **Sequential** | Steps depend on previous output | Classify → Score → Qualify | Pipeline `onSuccess` chain |
| **Fan-Out/In** | Independent tasks that can run in parallel | Rewrite copy + Refine segment + Optimize timing | `FAN_OUT` step type |
| **Conditional** | Different paths based on data | Hot lead → fast track vs cold lead → nurture | `CONDITION` step type |
| **Event-Driven** | Loose coupling, one agent triggers another | Deal won → trigger celebration campaign | NestJS EventEmitter |
| **Supervisor** | Dynamic delegation decisions | Routing Agent decides which specialist handles case | `AGENT` step with Routing Agent |

---

## 8. Orchestration Patterns

### 8.1 The Five Core Patterns

```mermaid
graph TB
    subgraph P1["1. Chain of Responsibility"]
        C1["Step 1"] --> C2["Step 2"] --> C3["Step 3"]
    end
    
    subgraph P2["2. Router"]
        R0["Router"] --> R1["Path A"]
        R0 --> R2["Path B"]
        R0 --> R3["Path C"]
    end
    
    subgraph P3["3. Evaluator-Optimizer"]
        EO1["Generate"] --> EO2["Evaluate"]
        EO2 -->|"Not good enough"| EO1
        EO2 -->|"Approved"| EO3["Output"]
    end
    
    subgraph P4["4. Scatter-Gather"]
        SG0["Start"] --> SG1["Agent A"]
        SG0 --> SG2["Agent B"]
        SG0 --> SG3["Agent C"]
        SG1 & SG2 & SG3 --> SG4["Gather\n+ Merge"]
    end
    
    subgraph P5["5. Saga (Long-Running)"]
        SA1["Step 1 ✅"] --> SA2["Step 2 ✅"]
        SA2 --> SA3["Step 3 ❌"]
        SA3 -->|"Compensate"| SA2C["Undo Step 2"]
        SA2C -->|"Compensate"| SA1C["Undo Step 1"]
    end
    
    style P1 fill:#3b82f6,color:#fff
    style P2 fill:#22c55e,color:#fff
    style P3 fill:#f59e0b,color:#fff
    style P4 fill:#8b5cf6,color:#fff
    style P5 fill:#ef4444,color:#fff
```

### 8.2 Pattern Usage in ApnaStack

| Pattern | Pipeline | How It's Used |
|:--|:--|:--|
| **Chain** | Lead Qualification | Classify → Enrich → Score → Qualify → Assign |
| **Router** | All pipelines | Condition steps route based on intent, score, sentiment |
| **Evaluator-Optimizer** | Campaign Optimization | Generate rewrite → Evaluate quality → Loop until approved |
| **Scatter-Gather** | Campaign Optimization | Parallel: rewrite copy + refine segment + optimize timing → merge |
| **Saga** | Deal Pipeline | If booking fails → undo deal stage change → notify human |

---

## 9. Observability & Tracing

### 9.1 End-to-End Pipeline Tracing

```
Pipeline Run: lead-qualification-abc123
├─ [00:00.000] 🎯 Trigger: message.received (WhatsApp, +91-98xxx)
├─ [00:00.050] 🔀 Step: classify (Routing Agent)
│  ├─ Tokens: 320 | Latency: 1.2s | Result: SALES (confidence: 92%)
│  └─ ✅ Success → next: enrich
├─ [00:01.300] 📋 Step: enrich (Data Agent)
│  ├─ Tokens: 510 | Latency: 2.1s | Extracted: { name, email, company }
│  └─ ✅ Success → next: score
├─ [00:03.450] 📊 Step: score (Tool: calculate_lead_score)
│  ├─ Tokens: 0 | Latency: 45ms | Score: 85 (Hot Lead 🔥)
│  └─ ✅ Success → next: route-by-score
├─ [00:03.500] 🔀 Step: route-by-score (Condition)
│  ├─ Rule matched: score >= 80 → fast-track
│  └─ ✅ Route: fast-track
├─ [00:03.550] 🤝 Step: fast-track (Sales Agent, FULL_AUTO)
│  ├─ Tokens: 1,840 | Latency: 4.5s | Qualified: ✅ | Meeting: ✅
│  └─ ✅ Success → next: assign-rep
├─ [00:08.100] 🔧 Step: assign-rep (Tool: assign_to_best_rep)
│  ├─ Tokens: 0 | Latency: 120ms | Assigned to: Priya (Sales Rep)
│  └─ ✅ Success → next: end
└─ [00:08.250] ✅ Pipeline COMPLETED
   ├─ Total Duration: 8.25s
   ├─ Total Tokens: 2,670
   ├─ Total Cost: ₹0.27
   └─ Steps: 7/7 succeeded
```

### 9.2 Pipeline Dashboard

```
┌─────────────────────────────────────────────────────────────┐
│  🎼 AI Orchestration Dashboard                   Today ▼    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Pipelines Executed     Success Rate       Avg Duration     │
│  ████████ 127          ████████ 94%       ██ 6.3s          │
│                                                             │
│  ─────────────────────────────────────────────────────────  │
│  Pipeline Breakdown:                                        │
│  🎯 Lead Qualification:  68 runs | 96% success | 8.2s avg  │
│  🎧 Support Resolution:  42 runs | 91% success | 5.1s avg  │
│  📢 Campaign Optimizer:   12 runs | 92% success | 12.4s avg │
│  🔄 Win-Back:              5 runs | 80% success | 15.7s avg │
│                                                             │
│  ─────────────────────────────────────────────────────────  │
│  Most Used Agents (across all pipelines):                   │
│  🔀 Routing Agent: 127 calls (every pipeline)              │
│  🤝 Sales Agent: 68 calls                                  │
│  🎧 Support Agent: 42 calls                                │
│  📋 Data Agent: 110 calls                                  │
│                                                             │
│  ─────────────────────────────────────────────────────────  │
│  Cost Today: ₹34.20 (12,450 tokens across all pipelines)   │
│  Budget Remaining: ₹265.80 / ₹300                          │
│                                                             │
│  ⚠️ 8 pipeline runs failed today:                          │
│     5x timeout (Sales Agent slow) — fix: increase timeout   │
│     2x human approval not given — escalated                 │
│     1x budget exceeded — org_id: abc (₹300 limit hit)      │
└─────────────────────────────────────────────────────────────┘
```

---

## 10. Error Handling & Recovery

### 10.1 Error Handling Strategy

| Error Type | Handling | Example |
|:--|:--|:--|
| **Agent step fails** | Retry → fallback step → human escalation | Sales Agent times out → retry once → escalate to human |
| **Tool step fails** | Retry with backoff → skip (if optional) | `assign_rep` fails → retry → manual assignment |
| **Budget exceeded** | Pause pipeline → notify admin | Pipeline used 5,000 tokens → pause → "Budget exceeded for org X" |
| **Timeout** | Cancel running step → log → notify | Pipeline running > 5 min → cancel → alert |
| **Human never responds** | Auto-escalate after 2h → auto-resolve after 24h | Human approval pending > 2h → escalate to manager |
| **Condition no match** | Use default path → log warning | No condition matched → default path → log for review |

### 10.2 Compensation (Saga Pattern)

```typescript
// When a pipeline step fails after previous steps have already made changes,
// compensating actions undo the damage
interface PipelineStep {
  // ... existing fields
  compensate?: {
    tool: string;
    input: Record<string, string>;
  };
}

// Example: if booking fails, undo the deal stage change
{
  type: 'TOOL', id: 'move-deal', name: 'Move Deal to Qualified',
  tool: 'update_deal_stage',
  input: { dealId: '{{context.dealId}}', stage: 'QUALIFIED' },
  compensate: {
    tool: 'update_deal_stage',
    input: { dealId: '{{context.dealId}}', stage: '{{context.previousStage}}' },
  },
}
```

---

## 11. Database Design

### 11.1 New Tables for Orchestration

```sql
-- Pipeline definitions (admin-configured)
CREATE TABLE pipeline_definitions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES organizations(id),
  name            TEXT NOT NULL,
  description     TEXT,
  version         INT DEFAULT 1,
  definition      JSONB NOT NULL,      -- Full pipeline definition (steps, triggers, config)
  is_active       BOOLEAN DEFAULT true,
  is_system       BOOLEAN DEFAULT false,  -- Built-in vs custom
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now()
);

-- Pipeline execution runs
CREATE TABLE pipeline_runs (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pipeline_id     UUID NOT NULL REFERENCES pipeline_definitions(id),
  org_id          UUID NOT NULL REFERENCES organizations(id),
  status          TEXT NOT NULL DEFAULT 'QUEUED',
                  -- QUEUED, RUNNING, WAITING_HUMAN, WAITING_DELAY,
                  -- COMPLETED, FAILED, TIMED_OUT, CANCELLED
  trigger_type    TEXT NOT NULL,        -- EVENT, SCHEDULE, MANUAL
  trigger_data    JSONB NOT NULL,       -- Original trigger payload
  context         JSONB DEFAULT '{}',   -- Accumulated pipeline context
  current_step_id TEXT,                 -- Current step being executed
  total_tokens    INT DEFAULT 0,
  total_cost      DECIMAL(10,4) DEFAULT 0,
  total_steps     INT DEFAULT 0,
  error           TEXT,
  started_at      TIMESTAMPTZ DEFAULT now(),
  completed_at    TIMESTAMPTZ
);

-- Individual step executions within a pipeline run
CREATE TABLE pipeline_step_executions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  run_id          UUID NOT NULL REFERENCES pipeline_runs(id),
  step_id         TEXT NOT NULL,        -- Step ID from pipeline definition
  step_type       TEXT NOT NULL,        -- AGENT, TOOL, CONDITION, HUMAN, DELAY, FAN_OUT
  step_name       TEXT NOT NULL,
  status          TEXT NOT NULL DEFAULT 'RUNNING',
                  -- RUNNING, COMPLETED, FAILED, SKIPPED, WAITING
  input           JSONB,               -- Resolved input for this step
  output          JSONB,               -- Step output / result
  agent_type      TEXT,                -- If AGENT step: which agent was invoked
  tool_name       TEXT,                -- If TOOL step: which tool was called
  tokens_used     INT DEFAULT 0,
  latency_ms      INT,
  error           TEXT,
  started_at      TIMESTAMPTZ DEFAULT now(),
  completed_at    TIMESTAMPTZ
);

-- RLS policies
ALTER TABLE pipeline_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE pipeline_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE pipeline_step_executions ENABLE ROW LEVEL SECURITY;

CREATE POLICY pipeline_defs_org ON pipeline_definitions
  USING (org_id = current_setting('app.current_org_id')::UUID);

CREATE POLICY pipeline_runs_org ON pipeline_runs
  USING (org_id = current_setting('app.current_org_id')::UUID);

CREATE POLICY pipeline_steps_org ON pipeline_step_executions
  USING (run_id IN (SELECT id FROM pipeline_runs WHERE org_id = current_setting('app.current_org_id')::UUID));

-- Indexes for performance
CREATE INDEX idx_pipeline_runs_org ON pipeline_runs(org_id, status);
CREATE INDEX idx_pipeline_runs_pipeline ON pipeline_runs(pipeline_id, started_at DESC);
CREATE INDEX idx_pipeline_steps_run ON pipeline_step_executions(run_id, started_at);
```

---

## 12. Integration with Phase 6 Agents

### 12.1 How Orchestration Wraps Phase 6

```mermaid
graph TB
    subgraph Phase8["Phase 8: Orchestration Layer"]
        Pipeline["Pipeline Engine\n(state machine,\nstep scheduling,\ncontext management)"]
    end
    
    subgraph Phase6["Phase 6: Agent Layer (Unchanged)"]
        Agent["Agent Framework\n(ReAct loop,\ntool calling,\nguardrails)"]
        Tools["Tool Catalog\n(17 tools)"]
        Memory["Memory System\n(short + long term)"]
        RAG["RAG Pipeline\n(pgvector)"]
        Guards["Guardrails\n(8 checks)"]
    end
    
    Pipeline -->|"Invokes via\nAgentStepExecutor"| Agent
    Agent --> Tools
    Agent --> Memory
    Agent --> RAG
    Agent --> Guards
    
    style Phase8 fill:#8b5cf6,color:#fff
    style Phase6 fill:#3b82f6,color:#fff
```

> **Key principle**: Phase 8 does NOT replace Phase 6. It wraps it. Individual agents still work standalone (e.g., Reply Assistant from Phase 6 continues to work without any pipeline). Orchestration adds the ability to chain agents together.

### 12.2 Backward Compatibility

| Feature | Phase 6 Only | Phase 6 + Phase 8 |
|:--|:--|:--|
| Single agent call from UI | ✅ Works | ✅ Still works (unchanged) |
| Intent → agent routing | ✅ Works | ✅ Upgraded: can also trigger pipeline |
| Agent tools | ✅ 17 tools | ✅ Same 17 tools + pipeline-specific tools |
| Guardrails | ✅ Per-agent | ✅ Per-agent + per-pipeline budget |
| Analytics | ✅ Per-agent metrics | ✅ Per-agent + per-pipeline metrics |

---

## 13. Staged Rollout Plan

### 13.1 Phase 8 Stages Overview

```mermaid
gantt
    title Phase 8: AI Orchestration — Staged Rollout
    dateFormat YYYY-MM
    axisFormat %b %Y
    
    section Stage 1 - Engine
    Orchestration engine core       :s1a, 2027-03, 1M
    Pipeline definition schema      :s1b, 2027-03, 1M
    State machine + BullMQ          :s1c, 2027-03, 1M
    
    section Stage 2 - First Pipelines
    Lead Qualification Pipeline     :s2a, 2027-04, 1M
    Support Resolution Pipeline     :s2b, 2027-04, 1M
    Pipeline tracing UI             :s2c, 2027-04, 1M
    
    section Stage 3 - Advanced
    Campaign Optimization Pipeline  :s3a, 2027-05, 1M
    Win-Back Pipeline               :s3b, 2027-05, 1M
    Fan-out / parallel execution    :s3c, 2027-05, 1M
    
    section Stage 4 - Polish
    Pipeline template marketplace   :s4a, 2027-06, 1M
    Custom pipeline builder UI      :s4b, 2027-06, 1M
    Orchestration dashboard         :s4c, 2027-06, 1M
```

### 13.2 Stage Details

| Stage | Duration | Focus | Key Deliverables | Success Criteria |
|:--|:--:|:--|:--|:--|
| **Stage 1: Engine** | 1 month | Build the orchestration engine | Pipeline resolver, state machine, step executors (agent, tool, condition, human, delay), context manager, BullMQ integration, 3 new DB tables | Engine can execute a hardcoded 3-step pipeline |
| **Stage 2: First Pipelines** | 1 month | Build 2 production pipelines | Lead Qualification Pipeline, Support Resolution Pipeline, pipeline tracing (logs + span viewer), basic metrics | 50+ pipeline runs/day with > 90% success rate |
| **Stage 3: Advanced** | 1 month | Complex pipelines + patterns | Campaign Optimization Pipeline, Win-Back Pipeline, fan-out/fan-in execution, evaluator-optimizer loop, saga compensation | All 4 orchestration patterns working, fan-out tested |
| **Stage 4: Polish** | 1 month | Self-serve + observability | Pipeline template marketplace (5 built-in templates), custom pipeline builder UI (drag-drop), orchestration dashboard, PDF reports | SMB owners can create custom pipelines without code |

### 13.3 Sprint Mapping (Tentative)

| Sprint | Stage | Name | Days |
|:--:|:--:|:--|:--:|
| S25 | 1 | Orchestration Engine & Schema | 309–322 |
| S26 | 2 | Lead & Support Pipelines | 323–336 |
| S27 | 3 | Advanced Pipelines & Patterns | 337–350 |
| S28 | 4 | Pipeline Builder & Dashboard | 351–364 |

---

## 14. Cost & Performance Projections

### 14.1 Cost Per Pipeline Execution

| Pipeline | Avg Steps | Avg Tokens | Avg Cost | Avg Duration |
|:--|:--:|:--:|:--:|:--:|
| Lead Qualification | 5-7 | 2,600 | ₹0.27 | 8s |
| Support Resolution | 4-6 | 1,800 | ₹0.20 | 5s |
| Campaign Optimization | 6-9 | 4,200 | ₹0.45 | 15s |
| Win-Back | 5-8 | 3,100 | ₹0.33 | 12s |
| **Weighted Average** | **~6** | **~2,500** | **₹0.28** | **~8s** |

### 14.2 Scale Projections

| Scale | Pipeline Runs/Month | Monthly Orchestration Cost | Per-Org Cost |
|:--|:--:|:--:|:--:|
| **Stage 2 (100 orgs)** | 10,000 | ₹2,800 | ₹28 |
| **Stage 3 (300 orgs)** | 45,000 | ₹12,600 | ₹42 |
| **Stage 4 (500 orgs)** | 100,000 | ₹28,000 | ₹56 |

> **Note**: Orchestration cost is ADDITIONAL to the Phase 6 agent cost. Total AI cost per org at scale: ~₹36 (agents) + ~₹56 (orchestration) = **₹92/month**.

### 14.3 Pricing for AI Orchestration Add-On

| Plan | AI Orchestration Access | Included Pipeline Runs | Extra |
|:--|:--|:--:|:--:|
| **Free** | ❌ | — | — |
| **Starter** | ❌ | — | — |
| **Growth** | Lead + Support pipelines only | 200/month | ₹1/extra |
| **Pro** | All pipelines + custom builder | 1,000/month | ₹0.50/extra |
| **Enterprise** | All + custom pipeline dev | Unlimited | Custom |

---

## 📎 Appendix

### A. Summary Statistics

| Metric | Count |
|:--|:--|
| Orchestration patterns | **5** (Chain, Router, Evaluator-Optimizer, Scatter-Gather, Saga) |
| Step types | **7** (Agent, Tool, Condition, Human, Delay, Transform, FanOut) |
| Built-in pipelines | **4** (Lead, Support, Campaign, Win-Back) |
| New database tables | **3** (pipeline_definitions, pipeline_runs, pipeline_step_executions) |
| Rollout stages | **4** (4 months total) |
| Communication patterns | **5** (Sequential, Parallel, Conditional, Event-Driven, Supervisor) |

### B. Key Differences: Phase 6 vs Phase 8

| Dimension | Phase 6: Agent Building | Phase 8: AI Orchestration |
|:--|:--|:--|
| **Document** | `18_AI_Agent_Architecture.md` | This document (`21_AI_Orchestration_Architecture.md`) |
| **What it builds** | Individual agents | Multi-agent pipelines |
| **Execution model** | ReAct loop (single agent) | State machine (pipeline of agents) |
| **State** | Per-conversation | Per-pipeline-run |
| **Scheduling** | BullMQ `ai-tasks` queue | BullMQ `orchestration` queue |
| **Tracing** | Per-agent action log | End-to-end pipeline trace |
| **Error handling** | Agent-level retry + escalate | Pipeline-level retry + compensate + fallback |
| **User-facing** | "AI responded to my customer" | "AI qualified, scored, assigned, and followed up on my lead" |

### C. Cross-Reference

| This Document | Referenced By |
|:--|:--|
| Orchestration architecture → | System Architecture (new sub-module in Intelligence) |
| Pipeline definitions → | API Design (pipeline CRUD endpoints) |
| Database tables → | Database Design (3 new tables) |
| Cost projections → | Cost Estimation (AI orchestration tier) |
| Staged rollout → | Master Implementation Plan (Phase 8 sprints) |

### D. Technology Choices

| Component | Choice | Alternative |
|:--|:--|:--|
| Pipeline execution | BullMQ (already in stack) | Temporal.io (overkill for our scale) |
| State machine | Custom (TypeScript) | XState (considered — heavier dependency) |
| Condition evaluation | JSONata | JMESPath, jq |
| Pipeline definition | TypeScript code + JSON | YAML, BPMN (too verbose) |
| Tracing | Custom span logging | OpenTelemetry (add later at scale) |

---

> **Document Status**: Vision Document v1.0  
> **Builds On**: [18_AI_Agent_Architecture.md](./18_AI_Agent_Architecture.md) — Phase 6 must be complete before Phase 8 begins  
> **Interview Focal Points**: Multi-agent orchestration patterns, state machine design, pipeline DAG execution, cross-agent context passing, saga pattern for compensation, BullMQ as lightweight orchestrator  
> **Key Talking Points**: "We designed orchestration as a separate layer that wraps — not replaces — individual agents. Phase 6 agents work standalone. Phase 8 chains them into business-level pipelines. The state machine tracks pipeline progress, handles retries and compensation, and the whole thing runs on the same BullMQ we already use for job processing."
