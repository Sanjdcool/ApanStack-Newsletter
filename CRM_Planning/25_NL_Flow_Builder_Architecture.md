# 25 — Natural Language Flow Builder Architecture

> **Layer**: Feature Architecture — AI-Powered Flow Generation  
> **Status**: `PLANNING`  
> **Owner**: AI/ML Engineering + Frontend  
> **Sprint Coverage**: Sprint 09B (Flow Builder) + Sprint 35 (Automations AI)  
> **Source**: [natural-language-flow-builder.md](../Frontend/docs/natural-language-flow-builder.md)

---

## 1. Overview

The Natural Language (NL) Flow Builder enables users to describe chatbot flows and workflow automations in plain English (or Hindi/Hinglish), and have AI automatically generate the corresponding flow structure. The generated flow pre-populates the visual React Flow builder for review and editing.

### 1.1 User Journey

```
User types: "Create a product inquiry bot that shows the catalog,
             asks for the product they're interested in,
             and then hands off to a human agent."

     ↓ AI Parsing ↓

System generates:
  Node 1: FlowStart (trigger: keyword "product")
  Node 2: CatalogueMessage (show product catalog)
  Node 3: AskQuestion (which product?)
  Node 4: Intervention (handoff to agent)

     ↓ Visual Preview ↓

User sees flow diagram → clicks "Looks good! Create" → opens in builder
```

### 1.2 Two Integration Points

| Context | Component | Where |
|---------|-----------|-------|
| **Chatbot Flow Builder** | `NLFlowBuilder.tsx` in Flow Builder toolbar | Sprint 09B — AI generation bar |
| **Workflow Automations** | `NLWorkflowBuilder.tsx` in Automations AI | Sprint 35 — "Describe your workflow" |

---

## 2. API Contract

### 2.1 Parse Natural Language → Flow

```
POST /api/v1/flows/parse-natural-language
```

**Request:**

```json
{
  "input": "Create a product inquiry bot that shows the catalog, asks for the product they're interested in, and then hands off to a human agent.",
  "userId": "user_12345",
  "organizationId": "org_67890",
  "flowType": "chatbot",  // "chatbot" | "workflow"
  "context": {
    "existingFlows": ["flow_1", "flow_2"],
    "availableCatalogs": ["catalog_1"],
    "teamMembers": ["agent_1", "agent_2"]
  }
}
```

**Response (Success):**

```json
{
  "success": true,
  "data": {
    "flowName": "Product Inquiry Bot",
    "flowDescription": "A chatbot that shows product catalog, captures interest, and hands off to a human agent.",
    "nodes": [
      {
        "id": "node_1",
        "type": "flowStart",
        "position": { "x": 250, "y": 0 },
        "data": {
          "label": "Start",
          "keywords": ["product", "catalog", "inquiry"],
          "matchType": "contains"
        }
      },
      {
        "id": "node_2",
        "type": "catalogueMessage",
        "position": { "x": 250, "y": 150 },
        "data": {
          "label": "Show Product Catalog",
          "catalogId": "catalog_1",
          "headerText": "Browse our products",
          "bodyText": "Here's our latest collection. Tap to explore!"
        }
      },
      {
        "id": "node_3",
        "type": "askQuestion",
        "position": { "x": 250, "y": 300 },
        "data": {
          "label": "Which product?",
          "questionText": "Which product are you interested in?",
          "variableName": "selected_product",
          "responseType": "text"
        }
      },
      {
        "id": "node_4",
        "type": "intervention",
        "position": { "x": 250, "y": 450 },
        "data": {
          "label": "Transfer to Agent",
          "team": "Sales Team",
          "message": "Customer interested in {{selected_product}}",
          "priority": "medium"
        }
      }
    ],
    "edges": [
      { "id": "e1-2", "source": "node_1", "target": "node_2" },
      { "id": "e2-3", "source": "node_2", "target": "node_3" },
      { "id": "e3-4", "source": "node_3", "target": "node_4" }
    ],
    "confidence": {
      "overall": 0.87,
      "breakdown": {
        "clarity": 0.92,
        "keywords": 0.85,
        "complexity": 0.84
      }
    }
  }
}
```

**Response (Error):**

```json
{
  "success": false,
  "error": {
    "code": "PARSE_FAILED",
    "message": "Could not understand the flow description. Please be more specific about the steps.",
    "suggestions": [
      "Try: 'When a customer sends a message with keyword X, send them Y, then ask Z'",
      "Include specific actions like 'send message', 'ask question', 'transfer to agent'"
    ]
  }
}
```

### 2.2 Error Codes

| Code | Description | User Action |
|------|-------------|-------------|
| `PARSE_FAILED` | AI couldn't extract flow structure | Show suggestions for better prompts |
| `TOO_COMPLEX` | Flow exceeds 20 nodes | Suggest splitting into sub-flows |
| `UNSUPPORTED_ACTION` | Requested action not available | Show available node types |
| `RATE_LIMITED` | Too many requests | Show retry timer |
| `CONTEXT_MISSING` | Required context unavailable | Prompt for missing info |

---

## 3. NL Parsing Logic

### 3.1 Flow Type Detection

The parser first determines the type of flow from keywords:

| Flow Type | Detection Keywords |
|-----------|-------------------|
| **Chatbot** | "bot", "chatbot", "chat flow", "conversation", "WhatsApp" |
| **Workflow** | "workflow", "automation", "when…then", "trigger", "automate" |
| **Nurture** | "drip", "sequence", "series", "nurture", "follow-up" |
| **Support** | "support", "help desk", "FAQ", "ticket", "resolve" |

### 3.2 Node Type Extraction

| Pattern | Detected Node Type |
|---------|--------------------|
| "send message", "reply with", "tell them" | `message` |
| "ask", "question", "what is your", "collect" | `askQuestion` |
| "show catalog", "display products" | `catalogueMessage` |
| "transfer", "hand off", "connect to agent" | `intervention` |
| "check if", "based on", "condition" | `condition` |
| "wait", "delay", "after X hours/days" | `delay` |
| "call API", "webhook", "fetch data" | `apiRequest` |
| "set attribute", "update field" | `setAttribute` |
| "add tag", "label as" | `addTag` |
| "connect to flow", "go to flow" | `connectFlow` |
| "start", "begin", "keyword" | `flowStart` |

### 3.3 Variable Extraction

The parser identifies variables to create data flow between nodes:

```
Input: "Ask for their name, then send a welcome message using their name"

Detected variables:
  - "name" → askQuestion stores in {{customer_name}}
  - "welcome message using their name" → message references {{customer_name}}
```

### 3.4 Confidence Scoring

```
Overall Confidence = (
  Clarity × 0.60 +        // How clear/specific is the description
  Keywords × 0.25 +       // How many action keywords were detected
  Complexity × 0.15       // Inverse — simpler flows score higher
)

Thresholds:
  ≥ 0.85 → Auto-create flow, show preview
  0.60–0.84 → Create flow, warn "AI low confidence — please review carefully"
  < 0.60 → Show error with suggestions
```

---

## 4. Database Schema

### 4.1 NL Parse History (analytics + improvement)

```prisma
model NLParseRequest {
  id              String    @id @default(cuid())
  orgId           String    @map("org_id")
  userId          String    @map("user_id")
  inputText       String    @map("input_text") @db.Text
  flowType        String    @map("flow_type") @db.VarChar(20)  // chatbot, workflow
  parsedNodes     Json?     @map("parsed_nodes")
  parsedEdges     Json?     @map("parsed_edges")
  confidence      Float?
  status          String    @db.VarChar(20)  // success, failed, modified
  wasModified     Boolean   @default(false) @map("was_modified")
  finalFlowId     String?   @map("final_flow_id")
  errorCode       String?   @map("error_code") @db.VarChar(30)
  processingMs    Int?      @map("processing_ms")
  createdAt       DateTime  @default(now()) @map("created_at")

  @@index([orgId])
  @@index([status])
  @@map("nl_parse_requests")
}
```

---

## 5. Security & Rate Limiting

| Control | Implementation |
|---------|----------------|
| **Rate limiting** | 10 requests/minute per user, 100/hour per org |
| **Input validation** | Max 500 characters, strip HTML/script tags |
| **PII detection** | Warn if input contains phone numbers, emails, addresses |
| **Prompt injection** | Sanitize against LLM prompt injection patterns |
| **Audit logging** | Log all parse requests for review |

---

## 6. Multi-Language Support

| Language | Status | Example |
|----------|--------|---------|
| **English** | ✅ Full support | "Create a lead follow-up bot..." |
| **Hindi** | 🟡 Phase 2 | "एक लीड फॉलो-अप बॉट बनाएं..." |
| **Hinglish** | 🟡 Phase 2 | "Ek bot banao jo customer ko welcome kare..." |

---

## 7. Frontend Components

### 7.1 Chatbot Flow Builder Integration (Sprint 09B)

```typescript
// In FlowToolbar.tsx — AI generation bar
<div className="ai-bar">
  <SparkleIcon />
  <input
    placeholder="Describe your chatbot flow in plain English..."
    value={nlInput}
    onChange={(e) => setNlInput(e.target.value)}
  />
  <Button onClick={handleGenerate} loading={isParsing}>
    Generate
  </Button>
</div>

// Loading state: progress bar + "Generating your flow..."
// Success: animate nodes appearing on canvas
// Error: toast with suggestions
```

### 7.2 Automations NL Builder (Sprint 35)

```typescript
// Standalone modal/panel
<NLWorkflowBuilder>
  <TextArea
    placeholder="When a deal value exceeds ₹50,000, send a WhatsApp
    message to the sales manager and create a follow-up task
    for 3 days later."
    rows={4}
  />
  <Button>Generate Workflow</Button>

  {/* Preview section */}
  <FlowPreview nodes={parsedNodes} edges={parsedEdges} />
  <ConfidenceBadge score={confidence} />

  <ButtonGroup>
    <Button variant="primary">Looks good! Create</Button>
    <Button variant="outline">Modify</Button>
  </ButtonGroup>
</NLWorkflowBuilder>
```

---

## 8. Analytics & Improvement

### 8.1 Tracked Metrics

| Metric | Purpose |
|--------|---------|
| Parse success rate | Model quality indicator |
| User modification rate | How often users edit AI-generated flows |
| Avg. nodes per generated flow | Complexity distribution |
| Most common node types | Feature usage |
| Failure patterns | Areas for prompt improvement |
| Language distribution | Multi-language adoption |

### 8.2 Feedback Loop

```
User generates flow → modifies it → saves final version
                           ↓
              NLParseRequest.wasModified = true
              Store diff between AI output and final version
                           ↓
              Use diffs to improve parsing rules (monthly review)
```

---

## 9. Cross-References

| Document | Relevance |
|----------|-----------|
| [Sprint_09B_Flow_Builder.md](../Implementation/Phase_2_Social_Marketing/Sprint_09B_Flow_Builder.md) | AI generation bar integration |
| [24_Automations_Architecture.md](./24_Automations_Architecture.md) | NL Workflow Builder in Sprint 35 |
| [05_API_Design.md](./05_API_Design.md) | NL parse endpoint |
| [04_Database_Design.md](./04_Database_Design.md) | NLParseRequest table |
| [drag-drop-flow-builder-fix.md](../Frontend/docs/drag-drop-flow-builder-fix.md) | Node creation from NL ties into DnD system |

---

**Document Version**: 1.0  
**Created**: February 16, 2026  
**Status**: Planning Complete — Ready for Implementation 🚀
