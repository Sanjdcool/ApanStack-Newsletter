# Sprint 19 — Support Agent & Reply Assistant

> **Phase**: 6 (AI Agents) | **Duration**: Days 267–280 (2 weeks)  
> **Dependencies**: Sprint 18 (AI Foundation)  
> **Planning Doc**: [18_AI_Agent_Architecture](../../Planning/18_AI_Agent_Architecture.md)

---

## 🎯 Sprint Goal

Ship the first two production agents: a **Support Agent** that autonomously handles FAQ queries via WhatsApp/social channels, and a **Reply Assistant** that drafts context-aware replies for human agents in the inbox. This sprint also adds conversation auto-summarization and the Data Extraction Agent.

---

## 📋 Task Breakdown

### 19.1 Support Agent (FAQ Bot) `[NEW]`

- [ ] **19.1.1** Create Support Agent config:
  - Model: GPT-4o-mini (cost-efficient)
  - Autonomy: Level 2 (auto-send FAQ matches, escalate everything else)
  - Tools: `search_knowledge_base`, `read_conversation`, `get_contact_details`, `send_message`
  - Max steps: 5
  - System prompt: Business-aware, friendly, concise, escalate-when-unsure
- [ ] **19.1.2** Build intent classifier — determine if inbound message is:
  - FAQ question → Support Agent handles
  - Sales inquiry → Route to Sales Agent (Sprint 20)
  - General conversation → Route to human
  - Spam / irrelevant → Auto-tag, no reply
- [ ] **19.1.3** Wire Support Agent to inbound message webhook:
  - New message arrives → Check if conversation has assigned agent
  - If no human agent assigned → Run intent classifier → Route to Support Agent
  - If human agent assigned → Skip AI (human is handling)
- [ ] **19.1.4** Implement FAQ answer flow:
  1. Search KB with user's question (vector similarity)
  2. If top result similarity > 0.8 → Draft confident answer from KB content
  3. If similarity 0.6–0.8 → Draft answer + add disclaimer
  4. If similarity < 0.6 → Escalate to human
- [ ] **19.1.5** Build "confidence badge" UI: show agent confidence (High/Medium/Low) in conversation view
- [ ] **19.1.6** Add "AI handled" indicator in conversation list (bot icon)

### 19.2 Reply Assistant `[NEW]`

- [ ] **19.2.1** Build Reply Assistant — generates 3 draft reply suggestions for human agents:
  - Model: GPT-4o-mini
  - Input: last 10 messages + contact profile + KB context
  - Output: 3 reply chips (short/medium/detailed)
  - Autonomy: Level 1 (suggestion only — human picks and sends)
- [ ] **19.2.2** Create `/api/v1/agents/reply-suggestions` endpoint:
  - Input: conversationId
  - Output: { suggestions: [{ text, tone, confidence }] }
  - Cache suggestions for 2 min (Redis, keyed by conversationId + lastMessageId)
- [ ] **19.2.3** Build UI: Reply suggestion chips above message composer
  - 3 chips with tone labels (Friendly, Professional, Brief)
  - Click to insert into composer (editable before sending)
  - "Regenerate" button for new suggestions
  - Loading shimmer while generating
- [ ] **19.2.4** Add tone controls: dropdown to set preferred tone (Friendly, Professional, Casual, Formal)
- [ ] **19.2.5** Track suggestion usage analytics: accepted/rejected/edited per agent

### 19.3 Data Extraction Agent `[NEW]`

- [ ] **19.3.1** Build Data Agent — auto-extracts structured data from conversations:
  - Extract: name, email, phone, company, intent, preferences
  - Model: GPT-4o-mini with structured output (JSON mode)
  - Autonomy: Level 2 (auto-update low-risk fields, queue high-risk for review)
- [ ] **19.3.2** Run after every inbound message:
  - Parse message for contact information
  - Compare with existing contact fields
  - If new info found → Update contact (or queue for review if field already has value)
- [ ] **19.3.3** Build "AI Extracted" badge on contact fields (show which fields were auto-filled)
- [ ] **19.3.4** Build review queue: `/settings/ai/review` — list of pending field updates for human approval

### 19.4 Conversation Summarization `[NEW]`

- [ ] **19.4.1** Build auto-summarization service:
  - Trigger: conversation inactive for 24h
  - Model: GPT-4o-mini (200 tokens max)
  - Output: 2-3 sentence summary + extracted entities + sentiment
  - Store on contact's metadata.lastConvoSummary
- [ ] **19.4.2** Show summary in contact detail sidebar: "Last conversation: [summary]"
- [ ] **19.4.3** Feed summaries into agent context (long-term memory)
- [ ] **19.4.4** BullMQ job: scheduled sweep every hour for conversations that went inactive

### 19.5 Agent Settings UI `[NEW]`

- [ ] **19.5.1** Build `/settings/ai` page:
  - Toggle: Enable/disable AI agents for org
  - Autonomy level slider (1–4 with descriptions)
  - Daily budget input (₹/day, default ₹50)
  - Brand voice textarea (guidelines for agent tone)
  - Language preference (English, Hindi, Hinglish)
- [ ] **19.5.2** Build `/settings/ai/agents` page:
  - List of available agents (Support, Reply, Data)
  - Per-agent enable/disable toggle
  - Per-agent config (model, temperature, system prompt override)
- [ ] **19.5.3** Usage dashboard widget:
  - Today's token usage / daily budget
  - Conversations handled (AI vs human)
  - Cost breakdown by agent type

### 19.6 Testing

- [ ] **19.6.1** Unit test: Intent classifier (classify 20 sample messages into correct categories)
- [ ] **19.6.2** Unit test: Data extraction (extract name/email/phone from 10 conversation samples)
- [ ] **19.6.3** Integration test: Support Agent end-to-end (inbound message → KB search → reply)
- [ ] **19.6.4** Integration test: Reply Assistant (generate 3 suggestions, cache, regenerate)
- [ ] **19.6.5** Integration test: Conversation summarization (summarize 5-message conversation)
- [ ] **19.6.6** E2E test: Admin enables AI → customer sends FAQ → AI replies automatically

---

## ✅ Sprint Acceptance Criteria

1. Customer sends "What are your prices?" → Support Agent searches KB → sends accurate answer automatically
2. Support Agent escalates "I have a complaint" to human (confidence too low for complaints)
3. Human agent sees 3 reply suggestions above composer, clicks one to insert
4. Data Agent extracts "My email is abc@example.com" and updates contact field
5. Inactive conversations get auto-summarized and summary appears on contact profile
6. Admin can enable/disable agents, set budget, and configure brand voice

---

## 📊 Sprint Metrics

| Metric | Target |
|:--|:--:|
| New API endpoints | ~10 |
| New UI pages/components | 4 (settings, reply chips, review queue, KB search) |
| Agent types shipped | 3 (Support, Reply Assistant, Data) |
| Test cases | ~15 |
| Lines of code | ~3,000 |
