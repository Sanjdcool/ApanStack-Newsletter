# Sprint 26 — Lead & Support Pipelines

> **Phase**: 8 (AI Orchestration) | **Duration**: Days 365–378 (2 weeks)  
> **Dependencies**: Sprint 25 (Orchestration Engine), Sprint 19 (Support Agent), Sprint 20 (Sales Agent)  
> **Planning Doc**: [21_AI_Orchestration_Architecture](../../Planning/21_AI_Orchestration_Architecture.md)

---

## 🎯 Sprint Goal

Build the first two production-ready multi-agent pipelines: **Lead Qualification** (classify → score → qualify → assign → follow-up) and **Support Resolution** (sentiment → KB lookup → resolve → CSAT). Also build the pipeline tracing UI for observability and end-to-end pipeline monitoring.

---

## 📋 Task Breakdown

### 26.1 Lead Qualification Pipeline `[NEW]`

- [ ] **26.1.1** Create `lead-qualification.pipeline.ts` definition:
  - Trigger: `message.received` where `contact.isNew === true`
  - Trigger: `contact.created` where `source === "WHATSAPP"`
  - Config: maxDuration 5min, maxSteps 10, costBudget 5,000 tokens
- [ ] **26.1.2** Step 1 — Classify Intent (Agent: ROUTING):
  - Input: message content from trigger
  - Output: intent (SALES | SUPPORT | GENERAL | SPAM), confidence score
  - Timeout: 10s
- [ ] **26.1.3** Step 2 — Route by Intent (Condition):
  - Rule: `intent = "SALES"` → enrich step
  - Rule: `intent = "SUPPORT"` → delegate to Support Resolution Pipeline
  - Default: archive and exit
- [ ] **26.1.4** Step 3 — Extract Contact Info (Agent: DATA):
  - Input: original message content, phone number
  - Output: extracted fields (name, email, company, industry)
  - Timeout: 15s
- [ ] **26.1.5** Step 4 — Calculate Lead Score (Tool: `calculate_lead_score`):
  - Input: contactData, channel, intent
  - Output: score (0-100), scoring signals
  - No LLM call — deterministic scoring rules
- [ ] **26.1.6** Step 5 — Route by Score (Condition):
  - Rule: `score >= 80` → fast-track (Sales Agent FULL_AUTO)
  - Rule: `score >= 40` → normal-track (Sales Agent SEMI_AUTO)
  - Default: slow-track (24h delay → Follow-Up nudge)
- [ ] **26.1.7** Step 6a — Fast-Track Sales (Agent: SALES, FULL_AUTO):
  - Input: contactData, score, mode
  - Output: qualified (bool), meetingBooked (bool)
  - Timeout: 60s
- [ ] **26.1.8** Step 6b — Normal-Track Nurture (Agent: SALES, SEMI_AUTO):
  - Input: contactData, score, mode
  - Output: responseType
  - Timeout: 30s
- [ ] **26.1.9** Step 6c — Cold Lead Delay (Delay: 24 hours):
  - On complete → Follow-Up Agent sends nurture message
- [ ] **26.1.10** Step 7 — Assign to Best Rep (Tool: `assign_to_best_rep`):
  - Input: contactId, score
  - Output: assigned repId
  - Emit WebSocket notification to assigned rep
- [ ] **26.1.11** End-to-end smoke test: send WhatsApp message from unknown number → verify full pipeline execution

### 26.2 Support Resolution Pipeline `[NEW]`

- [ ] **26.2.1** Create `support-resolution.pipeline.ts` definition:
  - Trigger: `message.received` where `intent === "SUPPORT"` (from Routing Agent)
  - Trigger: manual trigger from agent UI ("Escalate to Support Pipeline")
  - Config: maxDuration 3min, maxSteps 8, costBudget 3,000 tokens
- [ ] **26.2.2** Step 1 — Analyze Sentiment (Tool: `analyze_sentiment`):
  - Input: message content, conversation history (last 5 messages)
  - Output: sentiment (POSITIVE | NEUTRAL | NEGATIVE | ANGRY), urgency (LOW | MEDIUM | HIGH | CRITICAL)
  - No LLM — rule-based + keyword detection
- [ ] **26.2.3** Step 2 — Route by Priority (Condition):
  - Rule: `urgency = "CRITICAL" OR sentiment = "ANGRY"` → set P1 priority + notify manager
  - Rule: `urgency = "HIGH"` → standard support with KB
  - Default: FAQ quick lookup
- [ ] **26.2.4** Step 3 — RAG Knowledge Base Search (Tool: `search_knowledge_base`):
  - Input: customer message, top_k: 5
  - Output: relevant KB articles (chunks + sources)
- [ ] **26.2.5** Step 4 — Draft Resolution (Agent: SUPPORT):
  - Input: customer message, KB context, sentiment, conversation history
  - Output: draftResponse, confidence score, suggestedActions[]
  - Timeout: 20s
- [ ] **26.2.6** Step 5 — Route by Confidence (Condition):
  - Rule: `confidence >= 70%` → auto-send response
  - Rule: `confidence < 70%` → queue for human review
- [ ] **26.2.7** Step 5a — Auto-send (Tool: `send_message`):
  - Input: draftResponse, conversationId
  - Output: messageId, sentAt
- [ ] **26.2.8** Step 5b — Human Review (Human Approval):
  - Queue response for human agent review
  - Emit WebSocket notification with AI draft + confidence
  - Show KB sources used for the response
  - Timeout: 2 hours → auto-escalate to manager
- [ ] **26.2.9** Step 6 — CSAT Survey (Delay: 1 hour → Tool: `send_csat_survey`):
  - Send satisfaction survey after resolution
- [ ] **26.2.10** Step 7 — Summarize & Update (Agent: DATA):
  - Summarize conversation resolution
  - Update contact profile with issue category + resolution
- [ ] **26.2.11** End-to-end smoke test: support message → KB lookup → resolution → CSAT

### 26.3 Pipeline-to-Pipeline Delegation `[NEW]`

- [ ] **26.3.1** Implement pipeline chaining: Lead Pipeline can delegate to Support Pipeline when intent = SUPPORT
  - Create new pipeline run for the delegated pipeline
  - Pass accumulated context as trigger data
  - Original pipeline waits for delegated pipeline completion (optional) or marks as delegated
- [ ] **26.3.2** Implement `delegate_to_pipeline` as a built-in step type or tool

### 26.4 Pipeline Tracing UI `[NEW]`

- [ ] **26.4.1** Create `/settings/ai/orchestration` page — list all pipeline definitions
  - Show: name, trigger type, status (active/inactive), run count, success rate
  - Toggle pipeline active/inactive
- [ ] **26.4.2** Create `/settings/ai/orchestration/runs` page — pipeline run history
  - Table: run ID, pipeline name, status badge, trigger, duration, tokens, cost, timestamp
  - Filters: pipeline type, status, date range
  - Pagination with 25 runs per page
- [ ] **26.4.3** Create pipeline run detail view (`/settings/ai/orchestration/runs/:id`):
  - **Execution trace** — vertical timeline showing each step:
    - Step name + type icon (🤖 Agent, 🔧 Tool, 🔀 Condition, 👤 Human, ⏰ Delay)
    - Status badge (✅ Completed, ❌ Failed, ⏳ Running, ⏸️ Waiting)
    - Duration + tokens used
    - Expandable: input/output JSON, agent reasoning trace
  - **Pipeline context** — current accumulated context (JSON viewer)
  - **Summary bar** — total duration, total tokens, total cost, success/fail
- [ ] **26.4.4** Add real-time status updates via WebSocket for running pipelines
- [ ] **26.4.5** Add "Re-run Pipeline" button for failed runs (restart from first step)
- [ ] **26.4.6** Add "Cancel Pipeline" button for running/waiting pipelines

### 26.5 Scoring Service `[NEW]`

- [ ] **26.5.1** Implement `calculate_lead_score` tool (used by Lead Pipeline):
  - Scoring signals: channel (WA +15, IG +10, FB +5), intent confidence (+0-20), message length (+0-10), business hours (+10), reply speed (+0-15), contact completeness (+0-30)
  - Return: score (0-100), signals breakdown, tier (HOT | WARM | COLD)
- [ ] **26.5.2** Implement `analyze_sentiment` tool (used by Support Pipeline):
  - Keyword-based detection + basic NLP scoring
  - Return: sentiment, urgency, keywords matched

### 26.6 Testing

- [ ] **26.6.1** Integration test: Lead Qualification Pipeline end-to-end (mock agents, verify step execution order)
- [ ] **26.6.2** Integration test: Support Resolution Pipeline end-to-end
- [ ] **26.6.3** Integration test: Pipeline-to-pipeline delegation (lead → support handoff)
- [ ] **26.6.4** Integration test: Human approval step — pause, resume on approval, timeout escalation
- [ ] **26.6.5** Integration test: Delay step — schedule, fire, resume pipeline
- [ ] **26.6.6** Unit tests: Lead scoring rules (verify score calculation for various inputs)
- [ ] **26.6.7** Unit tests: Sentiment analysis (keyword detection, urgency classification)
- [ ] **26.6.8** E2E test: Pipeline tracing UI — verify run list, detail view, step timeline rendering

---

## ✅ Sprint Acceptance Criteria

1. Lead Qualification Pipeline: new WhatsApp message from unknown number triggers full pipeline → classified → scored → qualified → assigned to rep
2. Support Resolution Pipeline: support message → sentiment analysis → KB lookup → draft resolution → auto-send (high confidence) or human review (low confidence) → CSAT survey
3. Pipeline delegation: Lead Pipeline correctly hands off SUPPORT intents to Support Pipeline with context
4. Pipeline tracing UI shows run history, step-by-step execution trace, and real-time status for running pipelines
5. Pipeline runs can be cancelled or re-run from the UI
6. All pipeline runs visible only to the owning organization (RLS)
7. Both pipelines complete in < 15 seconds (excluding delay steps and human waits)

---

## 📊 Sprint Metrics

| Metric | Target |
|:--|:--:|
| New API endpoints | ~4 (scoring, sentiment, delegation) |
| Production pipelines | 2 (Lead Qualification, Support Resolution) |
| New UI pages | 3 (pipeline list, run history, run detail) |
| Pipeline steps total | ~20 (across both pipelines) |
| Test coverage | ≥ 80% (pipeline + scoring modules) |
| Lines of code | ~3,000 |
