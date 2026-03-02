# Sprint 20 — Sales Agent, Follow-Up Agent & Multi-Agent Routing

> **Phase**: 6 (AI Agents) | **Duration**: Days 281–294 (2 weeks)  
> **Dependencies**: Sprint 19 (Support/Reply Agents)  
> **Planning Doc**: [18_AI_Agent_Architecture](../../Planning/18_AI_Agent_Architecture.md)

---

## 🎯 Sprint Goal

Ship the **Sales Agent** (qualifies leads, answers product questions, books meetings), the **Follow-Up Agent** (autonomous timely nudges), and the **multi-agent routing system** that intelligently dispatches inbound messages to the right agent based on intent classification.

---

## 📋 Task Breakdown

### 20.1 Sales Agent `[NEW]`

- [ ] **20.1.1** Create Sales Agent config:
  - Model: GPT-4o (complex reasoning for sales conversations)
  - Autonomy: Level 2 (auto for info, semi for pricing/booking)
  - Tools: `search_knowledge_base`, `get_pricing`, `get_product_info`, `read_conversation`, `get_contact_details`, `update_contact`, `create_activity`, `book_meeting`, `send_message`
  - Max steps: 8 (sales conversations are longer)
  - System prompt: Consultative selling, understand needs first, never pushy
- [ ] **20.1.2** Implement lead qualification flow:
  1. Detect sales intent → Ask qualifying questions (budget, timeline, team size)
  2. Score lead based on responses (BANT framework)
  3. Update contact fields automatically (budget range, timeline, team size)
  4. If qualified → Offer meeting booking or send pricing
  5. If not qualified → Nurture sequence (schedule follow-up)
- [ ] **20.1.3** Build pricing tool integration:
  - Admin uploads pricing table (structured data)
  - Agent can look up and present pricing accurately
  - Never invents prices (guardrail: pricing from DB only)
- [ ] **20.1.4** Build meeting booking integration:
  - `check_availability` tool: check agent calendar
  - `book_meeting` tool: create calendar event + send confirmation
  - Requires human approval (Level 2 — agent proposes, human confirms)
- [ ] **20.1.5** Sales Agent handoff to human:
  - High-value deals (> ₹50K) → Auto-escalate with full context
  - Complex negotiations → Escalate after 3 back-and-forth on pricing
  - Customer requests human → Immediate handoff

### 20.2 Follow-Up Agent `[NEW]`

- [ ] **20.2.1** Create Follow-Up Agent config:
  - Model: GPT-4o-mini
  - Autonomy: Level 2 (auto for template-based, approval for custom messages)
  - Tools: `read_conversation`, `get_contact_details`, `send_template`, `create_activity`
  - Trigger: Scheduled (not real-time)
- [ ] **20.2.2** Build follow-up detection engine:
  - Scan conversations daily for follow-up opportunities:
    - Deal stalled > 3 days in same stage
    - Customer asked question but no response sent
    - Proposal sent, no reply after 2 days
    - Trial ending in 3 days
    - Payment failed
  - Create follow-up queue with priority + suggested message
- [ ] **20.2.3** Implement follow-up scheduling:
  - BullMQ delayed job per follow-up
  - Respect business hours (don't send at 11 PM)
  - Frequency cap: max 2 follow-ups per contact per week
  - Respect opt-out (check contact preference)
- [ ] **20.2.4** Build follow-up templates (agent personalizes them):
  - Deal stalled: "Hi {{name}}, just checking in on {{deal_title}}..."
  - No reply: "Hi {{name}}, wanted to follow up on your question about..."
  - Trial ending: "Hi {{name}}, your trial ends in {{days}}..."
- [ ] **20.2.5** Follow-up dashboard widget:
  - Pending follow-ups list
  - Approve/edit/skip per follow-up
  - Follow-up performance (sent vs replied)

### 20.3 Multi-Agent Routing System `[NEW]`

- [ ] **20.3.1** Build Routing Agent — central dispatcher for all inbound messages:
  - Intent classification using GPT-4o-mini:
    - `SALES_INQUIRY` → Sales Agent
    - `SUPPORT_REQUEST` → Support Agent
    - `FAQ_QUESTION` → Support Agent (KB lookup)
    - `FOLLOW_UP_RESPONSE` → Resume previous agent context
    - `GENERAL` → Human agent
    - `SPAM` → Auto-tag, no reply
  - Confidence threshold: only route if intent confidence > 70%
  - Below threshold → route to human agent
- [ ] **20.3.2** Build agent handoff protocol:
  - Transfer context summary between agents
  - Preserve conversation history
  - Log handoff reason and source/destination agent
- [ ] **20.3.3** Build conversation assignment logic:
  - If AI agent is handling → Mark conversation as "AI Active"
  - If human takes over → Mark as "Human Active", pause AI
  - Human can re-assign back to AI
  - Track who's currently active per conversation
- [ ] **20.3.4** Build agent switching UI:
  - In conversation header: "🤖 Sales Agent (active)" or "👤 Priya (active)"
  - Button to transfer between AI agents or to human
  - Transfer history timeline

### 20.4 Human-in-the-Loop Approval Queue `[NEW]`

- [ ] **20.4.1** Build approval queue page (`/inbox/ai-queue`):
  - List of pending agent actions needing approval
  - Each item shows: contact, conversation context, proposed action, agent confidence
  - Actions: Approve, Edit & Approve, Reject
  - Batch approve/reject for efficiency
- [ ] **20.4.2** Build notification system for pending approvals:
  - WebSocket push when new items enter queue
  - Badge count on inbox nav item
  - Daily digest email of unreviewed items
- [ ] **20.4.3** Implement approval timeout:
  - If not reviewed within 2 hours → Auto-escalate to human assignment
  - Configurable per org

### 20.5 Testing

- [ ] **20.5.1** Unit test: Lead qualification flow (BANT scoring, 8 test scenarios)
- [ ] **20.5.2** Unit test: Follow-up detection (5 scenarios: stalled deal, no reply, trial ending, etc.)
- [ ] **20.5.3** Unit test: Intent classification (20 sample messages)
- [ ] **20.5.4** Integration test: Sales Agent end-to-end (inquiry → qualify → pricing → book meeting)
- [ ] **20.5.5** Integration test: Multi-agent handoff (Support → Sales transfer with context)
- [ ] **20.5.6** Integration test: Follow-up scheduling (create → delay → send within business hours)
- [ ] **20.5.7** E2E test: Customer sends sales inquiry → routed to Sales Agent → qualifies → escalates high-value to human

---

## ✅ Sprint Acceptance Criteria

1. "What are your plans?" → Routing Agent classifies as SALES_INQUIRY → Sales Agent responds with pricing from DB
2. Sales Agent asks qualifying questions, updates contact fields, and escalates high-value deals
3. Follow-Up Agent detects stalled deal → creates pending follow-up → sends after human approval
4. Multi-agent routing handles intent changes mid-conversation (support → sales → human)
5. Human can view approval queue, approve/reject agent actions
6. All agent transitions are logged and visible in conversation timeline

---

## 📊 Sprint Metrics

| Metric | Target |
|:--|:--:|
| New API endpoints | ~12 |
| New UI pages/components | 3 (approval queue, follow-up dashboard, agent switcher) |
| Agent types shipped | 3 (Sales, Follow-Up, Routing) |
| Test cases | ~18 |
| Lines of code | ~3,500 |
