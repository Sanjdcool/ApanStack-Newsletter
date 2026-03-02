# 18 — AI Agent Architecture (Future Roadmap)

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Phase**: Post-MVP Enhancement (Phase 3+)  
> **Status**: Vision Document  
> **Prerequisite**: [03_System_Architecture](./03_System_Architecture.md), [09_Integration_Architecture](./09_Integration_Architecture.md)

---

## Table of Contents

1. [Vision & Strategy](#1-vision--strategy)
2. [Agent Types & Capabilities](#2-agent-types--capabilities)
3. [Agent Architecture](#3-agent-architecture)
4. [LLM Orchestration Framework](#4-llm-orchestration-framework)
5. [Tool System (Function Calling)](#5-tool-system-function-calling)
6. [Memory & Context System](#6-memory--context-system)
7. [RAG Pipeline (Enhanced)](#7-rag-pipeline-enhanced)
8. [Multi-Agent Coordination](#8-multi-agent-coordination)
9. [Conversation Handoff (Agent ↔ Human)](#9-conversation-handoff)
10. [Safety & Guardrails](#10-safety--guardrails)
11. [Agent Analytics & Observability](#11-agent-analytics--observability)
12. [Integration with Existing Modules](#12-integration-with-existing-modules)
13. [Phased Rollout Plan](#13-phased-rollout-plan)
14. [Cost Model & Unit Economics](#14-cost-model)

---

## 1. Vision & Strategy

### 1.1 The AI Agent Opportunity

```mermaid
graph LR
    subgraph Today["Today (MVP)"]
        T1["AI-Assisted<br/>Smart replies<br/>Lead scoring<br/>Summaries"]
    end
    
    subgraph Phase2["Phase 2"]
        P2["AI-Augmented<br/>Auto-draft replies<br/>Auto-categorize<br/>Workflow suggestions"]
    end
    
    subgraph Phase3["Phase 3 (This Doc)"]
        P3["AI Agents<br/>Autonomous actions<br/>Multi-step tasks<br/>Human-in-the-loop"]
    end
    
    subgraph Phase4["Phase 4"]
        P4["Multi-Agent System<br/>Agent teams<br/>Specialized roles<br/>Self-improving"]
    end
    
    Today --> Phase2 --> Phase3 --> Phase4
    
    style Today fill:#6b7280,color:#fff
    style Phase2 fill:#3b82f6,color:#fff
    style Phase3 fill:#8b5cf6,color:#fff
    style Phase4 fill:#f59e0b,color:#fff
```

### 1.2 Why AI Agents in a CRM?

| Pain Point (SMB Owner) | Current Solution | AI Agent Solution |
|:--|:--|:--|
| "I miss leads when I'm busy" | Manual reply or auto-reply template | **Sales Agent** qualifies leads, books meetings, answers FAQs autonomously |
| "Following up is exhausting" | Manual task tracking | **Follow-up Agent** sends timely follow-ups based on conversation context |
| "I don't know which leads are hot" | Lead score badge (static) | **Scoring Agent** continuously re-evaluates leads based on real-time signals |
| "Customer support is 24/7" | Limited to business hours | **Support Agent** handles FAQs, tracks issues, escalates complex ones |
| "Campaign performance is hard to analyze" | Dashboard with metrics | **Analytics Agent** proactively surfaces insights and recommends actions |
| "Data entry is tedious" | Manual forms | **Data Agent** extracts contact info from conversations automatically |

### 1.3 Design Principles for AI Agents

| Principle | Meaning |
|:--|:--|
| **Human-in-the-loop by default** | Agents suggest, humans approve. Escalate when uncertain. |
| **Transparency** | Every agent action is logged, explained, and auditable |
| **Progressively autonomous** | Start with suggestions → auto-draft → auto-send (user controls the dial) |
| **Contextually aware** | Agents understand org context, previous conversations, deal stage |
| **Cost-conscious** | Budget caps per org, model routing, caching to control spend |
| **Fail gracefully** | When unsure, say "Let me connect you with a team member" |

---

## 2. Agent Types & Capabilities

### 2.1 Agent Catalog

```mermaid
graph TB
    subgraph CustomerFacing["Customer-Facing Agents"]
        Sales["🤝 Sales Agent<br/>Lead qualification<br/>FAQ answers<br/>Meeting booking"]
        Support["🎧 Support Agent<br/>Issue resolution<br/>Status updates<br/>Knowledge base"]
        Onboarding["🎓 Onboarding Agent<br/>Welcome flow<br/>Product setup<br/>Feature guidance"]
    end
    
    subgraph InternalAgents["Internal (Agent-Facing) Agents"]
        Assistant["✍️ Reply Assistant<br/>Draft responses<br/>Translate<br/>Tone adjustment"]
        DataEntry["📋 Data Agent<br/>Extract contacts<br/>Update fields<br/>Detect duplicates"]
        Analytics["📊 Insights Agent<br/>Trend spotting<br/>Campaign suggestions<br/>Anomaly alerts"]
    end
    
    subgraph Autonomous["Autonomous Agents"]
        FollowUp["⏰ Follow-Up Agent<br/>Timely nudges<br/>Re-engagement<br/>Drip sequences"]
        Routing["🔀 Routing Agent<br/>Intent classification<br/>Agent assignment<br/>Priority routing"]
    end
    
    style CustomerFacing fill:#22c55e,color:#fff
    style InternalAgents fill:#3b82f6,color:#fff
    style Autonomous fill:#8b5cf6,color:#fff
```

### 2.2 Agent Capability Matrix

| Agent | Reads | Writes | Channels | Autonomy Level | LLM Model |
|:--|:--|:--|:--|:--|:--|
| **Sales Agent** | Contacts, Deals, KB, Conversations | Messages, Activities, Deal updates | WhatsApp, IG, FB | Semi-autonomous (approval for pricing) | GPT-4o |
| **Support Agent** | KB, Conversations, Contacts, FAQs | Messages, Support tickets | WhatsApp, IG, FB | Autonomous (FAQ), Semi (issues) | GPT-4o-mini |
| **Onboarding Agent** | Product docs, User settings | Messages, Guided tours | In-app chat | Autonomous | GPT-4o-mini |
| **Reply Assistant** | Conversations, Contact context | Draft messages (human sends) | All channels | Suggestion only | GPT-4o-mini |
| **Data Agent** | Conversations, Messages | Contact fields, Company data | Internal | Autonomous (low confidence → review queue) | GPT-4o-mini |
| **Insights Agent** | Analytics, Campaigns, Deals | Notifications, Reports | In-app | Suggestion only | GPT-4o |
| **Follow-Up Agent** | Conversations, Deals, Activities | Messages (template-based) | WhatsApp | Semi-autonomous (approval for first contact) | GPT-4o-mini |
| **Routing Agent** | Inbound messages, Agent availability | Conversation assignments | All channels | Autonomous | GPT-4o-mini |

---

## 3. Agent Architecture

### 3.1 High-Level Architecture

```mermaid
graph TB
    subgraph Trigger["Trigger Layer"]
        Webhook["Inbound message<br/>(WhatsApp/IG/FB)"]
        Event["Domain event<br/>(deal.stage_changed)"]
        Schedule["Scheduled trigger<br/>(follow-up timer)"]
        Manual["Manual trigger<br/>(agent requests help)"]
    end
    
    subgraph Orchestrator["Agent Orchestrator"]
        Router["Intent Router<br/>Which agent handles this?"]
        Planner["Task Planner<br/>Break into steps"]
        Executor["Step Executor<br/>Run tools + LLM"]
        Memory["Memory Manager<br/>Short + Long term"]
    end
    
    subgraph Tools["Tool Layer"]
        CRM_Tools["CRM Tools<br/>search_contacts<br/>update_deal<br/>create_activity"]
        Comm_Tools["Communication Tools<br/>send_message<br/>read_conversation<br/>get_templates"]
        KB_Tools["Knowledge Tools<br/>search_knowledge_base<br/>get_product_info<br/>get_pricing"]
        Analytics_Tools["Analytics Tools<br/>get_deal_stats<br/>get_campaign_metrics"]
    end
    
    subgraph LLM["LLM Layer"]
        GPT4o["GPT-4o<br/>(complex reasoning)"]
        GPT4omini["GPT-4o-mini<br/>(fast, cheap)"]
        Embed["Embeddings<br/>(RAG retrieval)"]
    end
    
    subgraph Safety["Safety Layer"]
        Guard["Guardrails<br/>PII filter<br/>Hallucination check<br/>Budget check"]
        Approval["Human Approval<br/>Queue for review"]
        Audit["Audit Log<br/>Every action recorded"]
    end
    
    Trigger --> Orchestrator
    Orchestrator --> Tools
    Orchestrator --> LLM
    Orchestrator --> Safety
    
    style Trigger fill:#f59e0b,color:#fff
    style Orchestrator fill:#3b82f6,color:#fff
    style Tools fill:#22c55e,color:#fff
    style LLM fill:#8b5cf6,color:#fff
    style Safety fill:#ef4444,color:#fff
```

### 3.2 Agent Execution Model

```mermaid
sequenceDiagram
    participant Trigger as Trigger Event
    participant Router as Intent Router
    participant Agent as Agent Instance
    participant Planner as Task Planner
    participant LLM as LLM API
    participant Tools as Tool Layer
    participant Guard as Guardrails
    participant Human as Human Agent
    participant DB as Database
    
    Trigger->>Router: New WhatsApp message from lead
    Router->>Router: Classify intent (sales inquiry? support? general?)
    Router->>Agent: Route to Sales Agent
    
    Agent->>Planner: Plan: "Respond to product inquiry"
    Planner->>Planner: Steps: 1) load context, 2) search KB, 3) draft reply, 4) check guardrails
    
    loop For each step (ReAct pattern)
    	Planner->>LLM: "Given context, what tool should I use next?"
        LLM-->>Planner: Use tool: search_knowledge_base("gym membership plans")
        Planner->>Tools: search_knowledge_base("gym membership plans")
        Tools-->>Planner: [{ title: "Plans", content: "Basic ₹999, Pro ₹1999..." }]
        
        Planner->>LLM: "Now draft a reply using this information"
        LLM-->>Planner: "Hi Amit! We offer 3 plans: Basic (₹999/mo)..."
    end
    
    Agent->>Guard: Check: PII exposure? Hallucination? On-brand?
    Guard-->>Agent: ✅ Safe
    
    alt Autonomy: AUTO
        Agent->>Tools: send_message("Hi Amit! We offer...")
        Agent->>DB: Log agent action
    else Autonomy: SEMI
        Agent->>Human: 📋 Draft message for review
        Human->>Tools: approve_and_send() or edit_and_send()
    end
```

---

## 4. LLM Orchestration Framework

### 4.1 Framework Selection

| Framework | Pros | Cons | Our Choice |
|:--|:--|:--|:--:|
| **LangChain** | Huge ecosystem, many integrations | Heavy, over-abstracted, fast-moving API | ❌ |
| **LlamaIndex** | Great for RAG, data-focused | Limited agent capabilities | ❌ |
| **Vercel AI SDK** | Streaming, React hooks, edge | Limited tool orchestration | Partial ✅ |
| **Custom (NestJS-native)** | Full control, TypeScript, testable | Build effort | ✅ Main |

> **Decision**: Build a lightweight custom agent framework in NestJS, using Vercel AI SDK for streaming. Avoids heavy LangChain dependency while remaining fully testable.

### 4.2 Custom Agent Framework Design

```typescript
// Agent framework core types
interface AgentConfig {
  id: string;
  name: string;
  description: string;
  model: 'gpt-4o' | 'gpt-4o-mini';
  systemPrompt: string;
  tools: Tool[];
  autonomyLevel: 'SUGGESTION' | 'SEMI_AUTO' | 'FULL_AUTO';
  maxSteps: number;        // Max ReAct loop iterations
  maxTokens: number;       // Budget per invocation
  temperature: number;
  guardrails: Guardrail[];
}

interface Tool {
  name: string;
  description: string;     // LLM reads this to decide when to use
  parameters: ZodSchema;   // Input validation
  execute: (params: any, context: AgentContext) => Promise<ToolResult>;
  requiresApproval?: boolean;  // Human must approve before execution
}

interface AgentContext {
  orgId: string;
  conversationId?: string;
  contactId?: string;
  memberId?: string;        // Human agent who triggered
  shortTermMemory: Message[];
  longTermMemory: string;   // Retrieved from vector store
}

interface AgentAction {
  id: string;
  agentId: string;
  type: 'TOOL_CALL' | 'MESSAGE' | 'THOUGHT';
  tool?: string;
  input?: Record<string, any>;
  output?: Record<string, any>;
  status: 'PENDING' | 'APPROVED' | 'EXECUTED' | 'REJECTED';
  approvedBy?: string;      // memberId if human-approved
  timestamp: Date;
}
```

### 4.3 ReAct (Reasoning + Acting) Loop

```mermaid
graph TD
    Start["Receive task<br/>+ context"] --> Think["🧠 Think<br/>LLM reasons about<br/>what to do next"]
    
    Think --> Decide{Decision?}
    
    Decide -->|"Use a tool"| Act["🔧 Act<br/>Execute tool<br/>(search_kb, update_deal...)"]
    Act --> Observe["👁️ Observe<br/>Parse tool result"]
    Observe --> Think
    
    Decide -->|"Respond to user"| Guard["🛡️ Guardrail Check"]
    Guard -->|"Safe"| Respond["💬 Respond<br/>Send message"]
    Guard -->|"Unsafe"| Escalate["👤 Escalate<br/>Human review"]
    
    Decide -->|"Max steps reached"| Fallback["⚠️ Fallback<br/>Admit limitation<br/>+ escalate"]
    
    style Think fill:#8b5cf6,color:#fff
    style Act fill:#3b82f6,color:#fff
    style Observe fill:#22c55e,color:#fff
    style Respond fill:#22c55e,color:#fff
    style Escalate fill:#f59e0b,color:#fff
    style Fallback fill:#ef4444,color:#fff
```

---

## 5. Tool System (Function Calling)

### 5.1 Tool Catalog

| Category | Tool | Description | Side Effect? | Approval? |
|:--|:--|:--|:--:|:--:|
| **CRM** | `search_contacts` | Search contacts by name, phone, tags | No | No |
| | `get_contact_details` | Get full contact profile | No | No |
| | `update_contact` | Update contact fields | Yes | Semi |
| | `create_activity` | Log a note or activity | Yes | No |
| **Deals** | `get_deal_pipeline` | Get deals in pipeline | No | No |
| | `update_deal_stage` | Move deal to new stage | Yes | Yes |
| | `update_deal_value` | Change deal value | Yes | Yes |
| **Communication** | `read_conversation` | Get recent messages | No | No |
| | `send_message` | Send WhatsApp/IG message | Yes | Configurable |
| | `send_template` | Send approved template message | Yes | Semi |
| | `get_templates` | List available templates | No | No |
| **Knowledge** | `search_knowledge_base` | Search org's KB (RAG) | No | No |
| | `get_product_info` | Get product/service details | No | No |
| | `get_pricing` | Get pricing information | No | No |
| **Calendar** | `check_availability` | Check agent's calendar | No | No |
| | `book_meeting` | Schedule a meeting | Yes | Yes |
| **Analytics** | `get_dashboard_stats` | Get KPI metrics | No | No |
| | `get_campaign_performance` | Get campaign results | No | No |

### 5.2 Tool Implementation Example

```typescript
// tools/search-knowledge-base.tool.ts
export const searchKnowledgeBaseTool: Tool = {
  name: 'search_knowledge_base',
  description: `Search the organization's knowledge base for relevant information. 
Use this when you need to answer questions about the business's products, 
services, policies, or any factual information. Returns the most relevant 
documents ranked by similarity.`,
  parameters: z.object({
    query: z.string().describe('The search query in natural language'),
    maxResults: z.number().default(5).describe('Number of results to return'),
  }),
  requiresApproval: false,

  async execute(params, context): Promise<ToolResult> {
    // 1. Embed the query
    const queryVector = await embeddingService.embed(params.query);
    
    // 2. Vector similarity search (pgvector)
    const results = await prisma.$queryRaw`
      SELECT id, title, content, 
             1 - (embedding <=> ${queryVector}::vector) as similarity
      FROM knowledge_base_chunks
      WHERE org_id = ${context.orgId}
        AND (1 - (embedding <=> ${queryVector}::vector)) > 0.7
      ORDER BY similarity DESC
      LIMIT ${params.maxResults}
    `;
    
    return {
      success: true,
      data: results.map(r => ({
        title: r.title,
        content: r.content,
        relevance: Math.round(r.similarity * 100) + '%',
      })),
    };
  },
};
```

---

## 6. Memory & Context System

### 6.1 Memory Architecture

```mermaid
graph TB
    subgraph ShortTerm["Short-Term Memory (per conversation)"]
        ST1["Last 20 messages<br/>(conversation history)"]
        ST2["Current session context<br/>(user intent, entities)"]
        ST3["Tool call results<br/>(within this turn)"]
    end
    
    subgraph LongTerm["Long-Term Memory (per contact)"]
        LT1["Contact profile<br/>(name, preferences, history)"]
        LT2["Previous conversation summaries<br/>(auto-generated)"]
        LT3["Deal history<br/>(stages, values, outcomes)"]
    end
    
    subgraph Org["Organizational Memory"]
        O1["Knowledge base<br/>(pgvector RAG)"]
        O2["Product catalog<br/>(structured data)"]
        O3["FAQ library<br/>(common Q&A pairs)"]
        O4["Brand voice guidelines<br/>(tone, do's & don'ts)"]
    end
    
    ShortTerm --> ContextWindow["LLM Context Window<br/>(~128K tokens)"]
    LongTerm --> ContextWindow
    Org --> ContextWindow
    
    style ShortTerm fill:#3b82f6,color:#fff
    style LongTerm fill:#8b5cf6,color:#fff
    style Org fill:#22c55e,color:#fff
    style ContextWindow fill:#f59e0b,color:#fff
```

### 6.2 Context Assembly Strategy

```typescript
// How we build the LLM prompt context
function assembleAgentContext(
  agent: AgentConfig,
  conversation: Conversation,
  contact: Contact,
  org: Organization,
): PromptContext {
  return {
    // System prompt (agent personality + rules)
    system: agent.systemPrompt,
    
    // Organizational context (injected once)
    orgContext: {
      businessName: org.name,
      industry: org.settings.industry,
      brandVoice: org.settings.agentBrandVoice,
      workingHours: org.settings.workingHours,
      supportedLanguages: org.settings.languages,
    },
    
    // Contact context (long-term memory)
    contactContext: {
      name: contact.firstName,
      status: contact.status,  // LEAD, CUSTOMER, etc.
      leadScore: contact.leadScore,
      tags: contact.tags,
      previousConversationSummary: contact.metadata.lastConvoSummary,
      dealHistory: contact.deals?.map(d => ({
        title: d.title,
        value: d.value,
        stage: d.stage.name,
      })),
    },
    
    // Conversation context (short-term memory)
    messages: conversation.messages.slice(-20).map(m => ({
      role: m.direction === 'INBOUND' ? 'user' : 'assistant',
      content: m.content,
      timestamp: m.createdAt,
    })),
    
    // Available tools (for function calling)
    tools: agent.tools.map(t => ({
      type: 'function',
      function: {
        name: t.name,
        description: t.description,
        parameters: zodToJsonSchema(t.parameters),
      },
    })),
  };
}
```

### 6.3 Conversation Summary (Auto-Generated)

```typescript
// After each conversation ends (24h+ inactivity), auto-summarize
async function summarizeConversation(conversationId: string) {
  const messages = await getConversationMessages(conversationId);
  
  const summary = await llm.complete({
    model: 'gpt-4o-mini',
    messages: [{
      role: 'system',
      content: `Summarize this conversation in 2-3 sentences. Include:
        - Customer's main question/need
        - Resolution or outcome
        - Any follow-up items
        - Customer sentiment (positive/neutral/negative)`,
    }, {
      role: 'user',
      content: messages.map(m => `${m.direction}: ${m.content}`).join('\n'),
    }],
    max_tokens: 200,
  });
  
  // Store as long-term memory on the contact
  await prisma.contact.update({
    where: { id: conversation.contactId },
    data: {
      metadata: {
        lastConvoSummary: summary,
        lastConvoSentiment: parseSentiment(summary),
      },
    },
  });
}
```

---

## 7. RAG Pipeline (Enhanced)

### 7.1 Knowledge Base Architecture

```mermaid
graph LR
    subgraph Ingest["Knowledge Ingestion"]
        Upload["Admin uploads<br/>PDF / Docs / CSV"]
        Crawl["Website crawler<br/>(product pages)"]
        FAQ["FAQ editor<br/>(Q&A pairs)"]
    end
    
    subgraph Process["Processing Pipeline"]
        Chunk["Chunking<br/>(500 tokens<br/>100 overlap)"]
        Embed["Embedding<br/>(text-embedding-3-small<br/>1536 dims)"]
        Index["pgvector Index<br/>(IVFFlat)"]
    end
    
    subgraph Retrieve["Retrieval"]
        Query["User query"]
        Vector["Vector search<br/>(cosine similarity)"]
        Rerank["Re-rank<br/>(cross-encoder)"]
        Context["Top 5 chunks<br/>→ LLM context"]
    end
    
    Ingest --> Process --> Retrieve
    
    style Ingest fill:#3b82f6,color:#fff
    style Process fill:#f59e0b,color:#fff
    style Retrieve fill:#22c55e,color:#fff
```

### 7.2 Knowledge Base Schema

```sql
-- Knowledge base tables
CREATE TABLE knowledge_base_documents (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id        UUID NOT NULL REFERENCES organizations(id),
  title         TEXT NOT NULL,
  source_type   TEXT NOT NULL,  -- 'PDF', 'URL', 'FAQ', 'MANUAL'
  source_url    TEXT,
  content       TEXT NOT NULL,
  status        TEXT DEFAULT 'PROCESSING',  -- PROCESSING, ACTIVE, ARCHIVED
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE knowledge_base_chunks (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id   UUID NOT NULL REFERENCES knowledge_base_documents(id),
  org_id        UUID NOT NULL REFERENCES organizations(id),
  content       TEXT NOT NULL,
  embedding     VECTOR(1536) NOT NULL,  -- pgvector
  chunk_index   INT NOT NULL,
  metadata      JSONB DEFAULT '{}',  -- { page, section, keywords }
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- Fast vector similarity search
CREATE INDEX idx_kb_chunks_embedding 
  ON knowledge_base_chunks 
  USING ivfflat (embedding vector_cosine_ops) 
  WITH (lists = 100);

-- RLS: each org can only access their own KB
ALTER TABLE knowledge_base_chunks ENABLE ROW LEVEL SECURITY;
CREATE POLICY kb_chunks_org_isolation ON knowledge_base_chunks
  USING (org_id = current_setting('app.current_org_id')::UUID);
```

---

## 8. Multi-Agent Coordination

### 8.1 Agent Routing (Intent Classification)

```mermaid
graph TD
    Msg["Inbound message<br/>'I want to know about<br/>your gym plans'"]
    
    Msg --> Classify["🧠 Intent Classifier<br/>(GPT-4o-mini)"]
    
    Classify --> Sales{"Sales inquiry?"}
    Classify --> Support{"Support request?"}
    Classify --> General{"General question?"}
    
    Sales -->|"Yes"| SalesAgent["🤝 Sales Agent"]
    Support -->|"Yes"| SupportAgent["🎧 Support Agent"]
    General -->|"Yes"| FAQ["📚 FAQ/KB Lookup"]
    
    SalesAgent -->|"Needs pricing"| PriceTool["🔧 get_pricing()"]
    SalesAgent -->|"Needs details"| KBTool["🔧 search_kb()"]
    SalesAgent -->|"Wants to buy"| BookTool["🔧 book_meeting()"]
    
    PriceTool & KBTool & BookTool --> Response["💬 Personalized response"]
    
    style Classify fill:#8b5cf6,color:#fff
    style SalesAgent fill:#22c55e,color:#fff
    style SupportAgent fill:#3b82f6,color:#fff
```

### 8.2 Multi-Agent Handoff

```mermaid
sequenceDiagram
    participant Customer
    participant Router as Routing Agent
    participant Sales as Sales Agent
    participant Support as Support Agent
    participant Human as Human Agent
    
    Customer->>Router: "What are your plans?"
    Router->>Sales: Intent: SALES_INQUIRY
    Sales->>Customer: "We have 3 plans: Basic ₹999..."
    
    Customer->>Router: "I signed up but can't login"
    Router->>Router: Intent changed: SUPPORT
    Router->>Support: Handoff with context summary
    Note over Support: Has full conversation history
    Support->>Customer: "Let me help! What email did you use?"
    
    Customer->>Router: "I want a custom enterprise plan"
    Router->>Router: Intent: SALES + HIGH_VALUE
    Router->>Human: 🚨 Escalate to human agent
    Note over Human: Agent sees full AI conversation<br/>+ AI draft suggestion
    Human->>Customer: "Hi! I'm Priya. Let me create a custom plan for you..."
```

---

## 9. Conversation Handoff (Agent ↔ Human)

### 9.1 Escalation Triggers

| Trigger | Condition | Action |
|:--|:--|:--|
| **Confidence too low** | Agent confidence < 60% | Escalate with draft |
| **Sensitive topic** | Pricing negotiation, complaints, refunds | Escalate immediately |
| **Customer requests human** | "I want to talk to a real person" | Instant handoff |
| **Max turns exceeded** | > 5 back-and-forth without resolution | Escalate |
| **Negative sentiment** | Detected frustration / anger | Escalate with alert |
| **High-value deal** | Deal value > ₹50,000 | Notify + escalate |
| **Unknown intent** | Cannot classify intent after 2 attempts | Escalate |

### 9.2 Handoff Flow

```mermaid
sequenceDiagram
    participant AI as AI Agent
    participant Queue as Handoff Queue
    participant WS as WebSocket
    participant Human as Human Agent
    participant Customer as Customer
    
    AI->>AI: Confidence < 60% → Trigger escalation
    AI->>Customer: "Let me connect you with a team member who can help better!"
    
    AI->>Queue: Create handoff request
    Note over Queue: { conversationId, reason, context,<br/>aiSummary, suggestedReply, priority }
    
    Queue->>WS: Notify available agents
    WS->>Human: 🔔 "AI escalation: Pricing query from Amit (Score: 72)"
    
    Human->>Queue: Accept handoff
    Queue->>Queue: Mark AI agent as inactive on this conversation
    
    Note over Human: Human sees:<br/>1. Full conversation history<br/>2. AI summary of issue<br/>3. AI draft reply suggestion<br/>4. Contact profile + lead score
    
    Human->>Customer: "Hi Amit! I'm Priya from the team..."
```

---

## 10. Safety & Guardrails

### 10.1 Guardrail Framework

```mermaid
graph TB
    subgraph Input["Input Guardrails"]
        PII["PII Detection<br/>Don't expose SSN, Aadhaar,<br/>bank details in prompts"]
        Inject["Prompt Injection<br/>Detect attempts to<br/>override system prompt"]
        Length["Input Length<br/>Cap at 4000 tokens"]
    end
    
    subgraph Output["Output Guardrails"]
        Hallucinate["Hallucination Check<br/>Facts only from KB,<br/>never invent pricing"]
        Brand["Brand Voice<br/>On-tone, no profanity,<br/>no competitors"]
        Confidence["Confidence Score<br/>< 60% → escalate"]
    end
    
    subgraph Action["Action Guardrails"]
        Budget["Cost Budget<br/>Max tokens/day per org"]
        Rate["Rate Limit<br/>Max 30 agent calls/min"]
        Scope["Scope Limit<br/>Can't delete data,<br/>can't change plans"]
    end
    
    style Input fill:#ef4444,color:#fff
    style Output fill:#f59e0b,color:#fff
    style Action fill:#22c55e,color:#fff
```

### 10.2 Guardrail Implementation

```typescript
// guardrails/output-guardrails.ts
export class OutputGuardrails {
  
  async check(response: string, context: AgentContext): Promise<GuardrailResult> {
    const checks = await Promise.all([
      this.checkHallucination(response, context),
      this.checkPIIExposure(response),
      this.checkBrandVoice(response, context.org),
      this.checkConfidence(response),
      this.checkProhibitedContent(response),
    ]);
    
    const failures = checks.filter(c => !c.passed);
    
    if (failures.length > 0) {
      return {
        passed: false,
        action: failures.some(f => f.severity === 'BLOCK') 
          ? 'BLOCK' 
          : 'ESCALATE',
        reasons: failures.map(f => f.reason),
      };
    }
    
    return { passed: true };
  }
  
  private async checkHallucination(response: string, context: AgentContext) {
    // Use LLM to verify claims against KB context
    const verification = await this.llm.complete({
      model: 'gpt-4o-mini',
      messages: [{
        role: 'system',
        content: `Check if the following response contains any claims NOT 
          supported by the provided context. Return JSON: 
          { "hallucinated": boolean, "unsupported_claims": string[] }`,
      }, {
        role: 'user',
        content: `Context: ${context.longTermMemory}\n\nResponse: ${response}`,
      }],
    });
    
    const result = JSON.parse(verification);
    return {
      passed: !result.hallucinated,
      severity: 'BLOCK' as const,
      reason: result.unsupported_claims?.join(', '),
    };
  }
}
```

### 10.3 Autonomy Dial (Per Org Configuration)

```mermaid
graph LR
    L1["Level 1<br/>🔒 Suggestion Only<br/>Agent drafts, human sends"]
    L2["Level 2<br/>🔓 Semi-Auto<br/>Auto-send FAQ answers<br/>Human approves rest"]
    L3["Level 3<br/>🔓 Auto with Review<br/>Auto-send all<br/>Human reviews log daily"]
    L4["Level 4<br/>🔓 Full Auto<br/>Fully autonomous<br/>Escalates only when stuck"]
    
    L1 --> L2 --> L3 --> L4
    
    style L1 fill:#22c55e,color:#fff
    style L2 fill:#3b82f6,color:#fff
    style L3 fill:#f59e0b,color:#fff
    style L4 fill:#ef4444,color:#fff
```

> **Default**: Level 1 (Suggestion Only). SMB owner upgrades the autonomy level as trust builds.

---

## 11. Agent Analytics & Observability

### 11.1 Agent Performance Metrics

| Metric | Description | Target |
|:--|:--|:--:|
| **Resolution rate** | % of conversations resolved without human | > 60% |
| **CSAT (post-agent)** | Customer satisfaction after AI interaction | > 4.0/5 |
| **Escalation rate** | % of conversations escalated to human | < 30% |
| **Avg. response time** | Time from message received to reply sent | < 5s |
| **Avg. tokens per conversation** | LLM cost efficiency | < 2,000 |
| **Hallucination rate** | % of responses flagged by guardrails | < 2% |
| **Tool success rate** | % of tool calls that return valid results | > 95% |
| **Human override rate** | % of agent actions modified by humans | < 10% |

### 11.2 Agent Dashboard

```
┌─────────────────────────────────────────────────┐
│  🤖 AI Agent Dashboard               Today ▼   │
├─────────────────────────────────────────────────┤
│                                                 │
│  Conversations Handled    Resolution Rate       │
│  ████████ 47             ████████ 68%          │
│                                                 │
│  Escalated to Human      Avg Response Time      │
│  ████ 14 (30%)           ██ 3.2s               │
│                                                 │
│  ─────────────────────────────────────────────  │
│  Agent Breakdown:                               │
│  🤝 Sales Agent:    22 convos | 72% resolved   │
│  🎧 Support Agent:  18 convos | 61% resolved   │
│  ⏰ Follow-Up Agent:  7 sends  | 3 replies     │
│                                                 │
│  ─────────────────────────────────────────────  │
│  Cost Today: ₹23.40 (1,247 API calls)          │
│  Budget Remaining: ₹176.60 / ₹200              │
└─────────────────────────────────────────────────┘
```

---

## 12. Integration with Existing Modules

### 12.1 How Agents Connect to Each Module

```mermaid
graph TB
    AI["🤖 Agent System"]
    
    AI -->|"Reads contacts<br/>Updates fields"| CRM["📊 CRM Module"]
    AI -->|"Sends messages<br/>Reads conversations"| Comms["💬 Communication"]
    AI -->|"Searches KB<br/>RAG retrieval"| KB["📚 Knowledge Base"]
    AI -->|"Triggers workflows<br/>Follow-up sequences"| Auto["⚙️ Automation"]
    AI -->|"Updates deal stage<br/>Reads pipeline"| Deals["🤝 Deal Module"]
    AI -->|"Reads metrics<br/>Generates insights"| Analytics["📊 Analytics"]
    AI -->|"Checks plan limits<br/>AI usage quota"| Billing["💳 Billing"]
    
    style AI fill:#8b5cf6,color:#fff
```

### 12.2 Database Additions for Agent System

```sql
-- New tables for AI Agent system

CREATE TABLE ai_agents (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES organizations(id),
  type            TEXT NOT NULL,  -- 'SALES', 'SUPPORT', 'FOLLOWUP', etc.
  name            TEXT NOT NULL,
  system_prompt   TEXT NOT NULL,
  model           TEXT DEFAULT 'gpt-4o-mini',
  autonomy_level  INT DEFAULT 1,  -- 1=Suggestion, 2=Semi, 3=Auto+Review, 4=Full
  is_active       BOOLEAN DEFAULT true,
  config          JSONB DEFAULT '{}',  -- { temperature, maxSteps, tools[] }
  created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE agent_conversations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id        UUID NOT NULL REFERENCES ai_agents(id),
  conversation_id UUID NOT NULL REFERENCES conversations(id),
  status          TEXT DEFAULT 'ACTIVE',  -- ACTIVE, ESCALATED, RESOLVED
  started_at      TIMESTAMPTZ DEFAULT now(),
  ended_at        TIMESTAMPTZ,
  resolution      TEXT,  -- 'RESOLVED', 'ESCALATED', 'ABANDONED'
  confidence_avg  FLOAT,
  tokens_used     INT DEFAULT 0,
  cost            DECIMAL(10,4) DEFAULT 0,
  metadata        JSONB DEFAULT '{}'
);

CREATE TABLE agent_actions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_conv_id   UUID NOT NULL REFERENCES agent_conversations(id),
  type            TEXT NOT NULL,  -- 'THOUGHT', 'TOOL_CALL', 'MESSAGE', 'ESCALATION'
  tool_name       TEXT,
  input           JSONB,
  output          JSONB,
  status          TEXT DEFAULT 'EXECUTED',  -- PENDING, APPROVED, EXECUTED, REJECTED
  approved_by     UUID REFERENCES members(id),
  tokens_used     INT DEFAULT 0,
  latency_ms      INT,
  created_at      TIMESTAMPTZ DEFAULT now()
);
```

---

## 13. Phased Rollout Plan

### 13.1 Implementation Phases

```mermaid
gantt
    title AI Agent Rollout Phases
    dateFormat YYYY-MM
    axisFormat %b %Y
    
    section Phase 1 - Foundation
    Enhanced RAG pipeline     :p1a, 2026-07, 1M
    Knowledge Base UI         :p1b, 2026-07, 1M
    Agent framework core      :p1c, 2026-08, 1M
    
    section Phase 2 - First Agents
    Support Agent (FAQ bot)   :p2a, 2026-09, 1M
    Reply Assistant            :p2b, 2026-09, 1M
    Data Extraction Agent      :p2c, 2026-10, 1M
    
    section Phase 3 - Advanced
    Sales Agent               :p3a, 2026-11, 2M
    Follow-Up Agent           :p3b, 2026-11, 1M
    Multi-agent routing       :p3c, 2026-12, 1M
    
    section Phase 4 - Intelligence
    Insights Agent            :p4a, 2027-01, 1M
    Agent analytics dashboard :p4b, 2027-01, 1M
    Self-improving prompts    :p4c, 2027-02, 2M
```

### 13.2 Phase Details

| Phase | When | What | Success Criteria |
|:--|:--|:--|:--|
| **Phase 1: Foundation** | Month 7-8 | Enhanced RAG (KB upload, chunking, embedding), agent framework (ReAct loop, tool system, guardrails) | KB search returns relevant results > 80% of the time |
| **Phase 2: First Agents** | Month 9-10 | Support Agent (FAQ answering), Reply Assistant (draft suggestions), Data Agent (extract contact info) | 50% FAQ auto-resolution, agents use Reply Assistant 3x/day |
| **Phase 3: Advanced** | Month 11-12 | Sales Agent (qualify, quote, book), Follow-Up Agent (timely nudges), multi-agent routing | 30% leads auto-qualified, follow-up response rate > 15% |
| **Phase 4: Intelligence** | Month 13-14 | Insights Agent (proactive alerts), analytics dashboard, prompt self-optimization | 5+ actionable insights/week per org |

---

## 14. Cost Model

### 14.1 AI Agent Cost per Conversation

| Component | Cost | Notes |
|:--|:--:|:--|
| Intent classification | ₹0.005 | GPT-4o-mini, ~100 tokens |
| Context assembly | ₹0 | Local computation |
| RAG retrieval | ₹0.002 | Embedding + pgvector query |
| Agent reasoning (3 steps avg) | ₹0.15 | GPT-4o-mini, ~1500 tokens per step |
| Guardrail checks | ₹0.02 | GPT-4o-mini, ~300 tokens |
| **Total per conversation** | **₹0.18** | ~2,000 tokens total |

### 14.2 Cost Projections

| Scale | Agent Conversations/Month | Monthly AI Agent Cost | Per-Org Cost |
|:--|:--:|:--:|:--:|
| **Phase 2 (50 orgs)** | 5,000 | ₹900 | ₹18 |
| **Phase 3 (200 orgs)** | 30,000 | ₹5,400 | ₹27 |
| **Phase 4 (500 orgs)** | 100,000 | ₹18,000 | ₹36 |

### 14.3 Pricing for AI Agent Feature

| Plan | AI Agent Access | Included Conversations | Extra Cost |
|:--|:--|:--:|:--:|
| **Free** | ❌ No agents | — | — |
| **Starter** | Reply Assistant only | 100/month | — |
| **Growth** | Support + Reply + Data Agent | 500/month | ₹0.50/extra |
| **Pro** | All agents | 2,000/month | ₹0.30/extra |
| **Enterprise** | All agents + custom prompts | Unlimited | Custom |

---

## 15. "Ask AI" CRM Assistant — Industry-Benchmarked Enhancements

> **Source**: [31_AI_Bot_Orchestration_Analysis](./31_AI_Bot_Orchestration_Analysis.md) — Benchmark against Salesforce Agentforce, Zoho Zia, HubSpot Breeze  
> **Sprint**: 21 (Task 21.1.4) — These extend the existing "Ask AI" chat interface

### 15.1 Current vs Enhanced Scope

| Capability | Current Sprint 21 | Enhanced (Industry Parity) | Reference |
|:--|:--|:--|:--|
| **Accessibility** | Dashboard button only | ✨ FAB on **every page** (global App Shell component) | Salesforce Copilot, HubSpot Breeze |
| **Capability** | Read-only data queries | **Execute CRM actions** (create deal, send message, update contact) | Zoho Zia, Salesforce Agentforce |
| **Context** | No page awareness | **Detects current page** → auto-loads relevant entity context | HubSpot Breeze Copilot |
| **Summarization** | Auto-summary on conversation close only | **On-demand** — "Summarize my last chat with Rahul" | Zoho Ask Zia |
| **Coaching** | Daily insight push notifications | **On-demand deal coaching** — "What should I do next for this deal?" | Salesforce Einstein Copilot |

### 15.2 New Tools Required

| Tool | Description | Side Effect? | Approval? |
|:--|:--|:--:|:--:|
| `summarize_conversation` | Summarize recent conversation with a contact on demand | No | No |
| `analyze_deal` | Analyze deal health — stage duration, activity gaps, risk signals, next-best-action | No | No |
| `get_page_context` | Detect current page/entity for context-aware responses | No | No |

> **Note**: Action execution (create deal, send message, update contact) uses **existing tools** from §5.1 — no new tools needed. The enhancement is connecting "Ask AI" to the **full 17-tool catalog** instead of just the 4 analytics tools.

### 15.3 Enhanced "Ask AI" Examples

```
USER (on /contacts/123):
  "Tell me about this contact"
→ Agent detects page context → get_contact_details(123) → returns profile summary

USER (on /deals/456):
  "What should I do next for this deal?"
→ analyze_deal(456) → "This deal has been in 'Proposal' for 8 days with no activity.
   Recommended: Send a follow-up. Draft: 'Hi Amit, checking in on the proposal...'"

USER (anywhere):
  "Create a deal for Priya at ₹5L in the Sales pipeline"
→ create_deal({ contact: "Priya", value: 500000, pipeline: "Sales" })
→ ⚠️ Requires human approval (write action → Level 2 autonomy)

USER (in /inbox):
  "Summarize my last conversation with Rahul"
→ summarize_conversation("Rahul") → "Rahul asked about enterprise pricing on Feb 14.
   You shared the ₹8L/yr plan. He said he needs to check with his co-founder. No follow-up yet."
```

### 15.4 Effort Estimate

| Enhancement | Additional Effort | Sprint |
|:--|:--|:--|
| Global FAB (all pages) | ~2 hours (move FAB to App Shell layout) | Sprint 21 |
| Connect to full tool catalog | ~4 hours (permission check + approval flow) | Sprint 21 |
| `summarize_conversation` tool | ~3 hours | Sprint 21 |
| `analyze_deal` tool | ~4 hours | Sprint 21 |
| **Total additional** | **~13 hours** | All within Sprint 21 |

---

## 📎 Appendix

### A. Summary Statistics

| Metric | Count |
|:--|:--|
| Agent types | **8** |
| Tools (function calling) | **17** (+3 new: summarize_conversation, analyze_deal, get_page_context = **20 total**) |
| Guardrail checks | **8** (PII, injection, hallucination, brand, confidence, budget, rate, scope) |
| New database tables | **3** (ai_agents, agent_conversations, agent_actions) |
| Autonomy levels | **4** (suggestion → full auto) |
| Escalation triggers | **7** |
| Rollout phases | **4** (8 months total) |

### B. Technology Choices

| Component | Choice | Alternative |
|:--|:--|:--|
| LLM Orchestration | Custom NestJS framework | LangChain (rejected: too heavy) |
| Streaming | Vercel AI SDK | SSE manually (rejected: more work) |
| Vector DB | pgvector (PostgreSQL) | Pinecone (rejected: extra service) |
| Embeddings | text-embedding-3-small | Cohere (alternative) |
| Reasoning Model | GPT-4o / GPT-4o-mini | Claude 3.5 Sonnet (alternative) |
| Guardrails | Custom + LLM-based | Guardrails AI library (alternative) |

### C. Cross-Reference

| This Document | Referenced By |
|:--|:--|
| Agent architecture → | System Architecture (new module) |
| RAG pipeline → | Database Design (new tables) |
| Tool catalog → | API Design (new internal endpoints) |
| Cost model → | Cost Estimation (AI agent tier) |
| Guardrails → | Security Architecture (AI safety) |
| Ask AI enhancements → | [31_AI_Bot_Orchestration_Analysis](./31_AI_Bot_Orchestration_Analysis.md) |

---

> **Document Status**: Vision Document v1.1  
> **Interview Focal Points**: ReAct pattern, tool/function calling, RAG architecture, human-in-the-loop design, guardrail framework, escalation triggers, autonomy levels, **Ask AI global assistant (industry-parity with Salesforce/Zoho/HubSpot)**  
> **Key Talking Points**: "We designed the agent system with progressive autonomy — starting as a suggestion engine and graduating to semi-autonomous. The guardrail framework ensures the agent never hallucinates pricing or exposes PII. The ReAct loop with a tool catalog makes the system extensible — adding a new capability is just adding a new tool. Our 'Ask AI' assistant is accessible from every page, can execute CRM actions with human approval, and provides on-demand deal coaching — matching Salesforce Agentforce and Zoho Zia capabilities at a fraction of the price."
