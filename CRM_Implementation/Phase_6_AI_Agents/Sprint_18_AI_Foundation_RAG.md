# Sprint 18 — AI Foundation & Enhanced RAG Pipeline

> **Phase**: 6 (AI Agents) | **Duration**: Days 253–266 (2 weeks)  
> **Dependencies**: Sprint 14 (Basic AI), Sprint 17 (Infrastructure)  
> **Planning Doc**: [18_AI_Agent_Architecture](../../Planning/18_AI_Agent_Architecture.md)

---

## 🎯 Sprint Goal

Build the foundational AI infrastructure: enhanced RAG pipeline with knowledge base management, the core agent framework with ReAct loop, tool system, and guardrail framework. This sprint creates the platform on which all future AI agents are built.

---

## 📋 Task Breakdown

### 18.1 Knowledge Base Module `[NEW]`

- [ ] **18.1.1** Create `knowledge_base_documents` table (id, org_id, title, source_type, source_url, content, status, created_at)
- [ ] **18.1.2** Create `knowledge_base_chunks` table (id, document_id, org_id, content, embedding VECTOR(1536), chunk_index, metadata JSONB)
- [ ] **18.1.3** Add RLS policies for KB tables (org_id isolation)
- [ ] **18.1.4** Create IVFFlat index on `embedding` column for cosine similarity
- [ ] **18.1.5** Build chunking service: split documents into 500-token chunks with 100-token overlap
- [ ] **18.1.6** Build embedding service: OpenAI `text-embedding-3-small` with batch API (up to 100 chunks/call)
- [ ] **18.1.7** Build KB ingestion pipeline: Upload → Parse → Chunk → Embed → Store
- [ ] **18.1.8** Supported formats: PDF (pdf-parse), plain text, CSV (auto-chunk rows), URL (crawl + extract)
- [ ] **18.1.9** Build KB API endpoints:
  - `POST /api/v1/knowledge-base/documents` — upload document
  - `GET /api/v1/knowledge-base/documents` — list documents
  - `DELETE /api/v1/knowledge-base/documents/:id` — delete + cascade chunks
  - `GET /api/v1/knowledge-base/search?q=` — vector similarity search (top 5)
- [ ] **18.1.10** Build KB management UI page:
  - Upload area (drag-drop + file picker)
  - Document list with status (Processing → Active → Error)
  - Search preview (test queries against KB)
  - Document detail with chunk viewer

### 18.2 Agent Framework Core `[NEW]`

- [ ] **18.2.1** Create `src/modules/agents/` module structure:
  ```
  agents/
  ├── agents.module.ts
  ├── framework/
  │   ├── agent-orchestrator.service.ts    # Main ReAct loop
  │   ├── agent-planner.service.ts         # Task planning
  │   ├── tool-registry.service.ts         # Tool catalog management
  │   ├── memory-manager.service.ts        # Context assembly
  │   └── guardrail.service.ts             # Safety checks
  ├── tools/
  │   ├── crm-tools.ts                     # search_contacts, get_contact_details, update_contact
  │   ├── communication-tools.ts           # read_conversation, send_message, get_templates
  │   ├── knowledge-tools.ts               # search_knowledge_base, get_product_info
  │   └── tool.interface.ts                # Tool type definitions
  ├── types/
  │   ├── agent-config.type.ts             # AgentConfig, AgentContext
  │   ├── tool.type.ts                     # Tool, ToolResult
  │   └── action.type.ts                   # AgentAction
  └── dto/
      ├── create-agent.dto.ts
      └── agent-response.dto.ts
  ```
- [ ] **18.2.2** Implement `AgentConfig` interface (id, name, model, systemPrompt, tools[], autonomyLevel, maxSteps, maxTokens, temperature, guardrails[])
- [ ] **18.2.3** Implement `Tool` interface (name, description, parameters: ZodSchema, execute(), requiresApproval)
- [ ] **18.2.4** Implement `AgentContext` interface (orgId, conversationId, contactId, memberId, shortTermMemory, longTermMemory)
- [ ] **18.2.5** Implement `AgentOrchestrator` — ReAct loop:
  1. Receive task + context
  2. Call LLM with tools (function calling)
  3. If LLM returns tool call → execute tool → feed result back → loop
  4. If LLM returns final response → run guardrails → return
  5. If maxSteps reached → fallback message
- [ ] **18.2.6** Implement `ToolRegistry` — register, lookup, validate tools
- [ ] **18.2.7** Implement `MemoryManager` — assemble context: system prompt + org context + contact memory + conversation messages + available tools

### 18.3 Guardrail Framework `[NEW]`

- [ ] **18.3.1** Implement guardrail pipeline (runs after every agent response):
  - Input guardrails: PII detection (regex for Aadhaar, PAN, phone), prompt injection detection, input length cap
  - Output guardrails: Hallucination check (verify against KB context), brand voice check, confidence scoring
  - Action guardrails: Budget check (token spend per org/day), rate limit (calls per minute), scope limit (blocked actions)
- [ ] **18.3.2** Create `GuardrailResult` type: { passed, action: 'ALLOW' | 'BLOCK' | 'ESCALATE', reasons[] }
- [ ] **18.3.3** Hallucination check implementation using LLM cross-verification
- [ ] **18.3.4** PII filter using regex patterns (Indian formats: Aadhaar, PAN, bank account, phone)
- [ ] **18.3.5** Cost tracking: per-org daily token counter in Redis, alert at 80% budget

### 18.4 Database & Config `[NEW]`

- [ ] **18.4.1** Create `ai_agents` table (id, org_id, type, name, system_prompt, model, autonomy_level, is_active, config JSONB)
- [ ] **18.4.2** Create `agent_conversations` table (id, agent_id, conversation_id, status, started_at, ended_at, resolution, confidence_avg, tokens_used, cost)
- [ ] **18.4.3** Create `agent_actions` table (id, agent_conv_id, type, tool_name, input JSONB, output JSONB, status, approved_by, tokens_used, latency_ms)
- [ ] **18.4.4** Add agent settings to org configuration: { agentEnabled, autonomyLevel, dailyBudget, brandVoice }
- [ ] **18.4.5** Prisma migration for all new tables + seed default agent configs

### 18.5 Testing

- [ ] **18.5.1** Unit tests: Chunking service (split accuracy, overlap handling, edge cases)
- [ ] **18.5.2** Unit tests: Guardrail pipeline (PII detection, hallucination mock, budget check)
- [ ] **18.5.3** Integration test: KB ingestion pipeline (upload → chunk → embed → search)
- [ ] **18.5.4** Integration test: ReAct loop with mocked LLM (tool selection, max steps, fallback)
- [ ] **18.5.5** Integration test: Multi-tenant isolation (Org A's KB not accessible by Org B)

---

## ✅ Sprint Acceptance Criteria

1. Admin can upload a PDF → system chunks, embeds, and makes it searchable
2. Vector search returns relevant results with >70% cosine similarity
3. Agent framework executes a 3-step ReAct loop (tool call → observe → respond)
4. Guardrails block responses containing PII or unsupported claims
5. All agent actions are logged in `agent_actions` table
6. Org A's knowledge base is not accessible by Org B (RLS verified)

---

## 📊 Sprint Metrics

| Metric | Target |
|:--|:--:|
| New API endpoints | ~8 |
| New DB tables | 5 (3 agent + 2 KB) |
| New UI pages | 1 (KB management) |
| Test coverage | ≥ 80% (agent module) |
| Lines of code | ~2,500 |
