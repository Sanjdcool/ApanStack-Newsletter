# Sprint 37: Campaign-Specific Node Types

> **Phase**: 10 — Campaign Orchestration | **Duration**: 5–6 days  
> **Goal**: Build 9 campaign-specific node types for the journey builder — Channel Send, Wait-for-Event, Audience Split, A/B Content, Goal Check, Time Window, Channel Fallback, Personalization, Re-engage  
> **Status**: `NOT_STARTED`  
> **Depends On**: Sprint 36 (Campaign Orchestration Foundation — canvas, orchestrator, Prisma models)  
> **Source**: [26_Campaign_Orchestration_Feasibility.md](../../Planning/26_Campaign_Orchestration_Feasibility.md) — Section 5.2

---

## Context

Sprint 36 established the canvas and orchestrator shell. This sprint fills it with the **9 campaign-specific node types** that differentiate the Campaign Journey Builder from the generic Automations Builder (Sprint 32). Each node has:
1. A **React Flow visual component** (frontend)
2. A **config panel form** (frontend)
3. A **processNode handler** in `CampaignOrchestrator` (backend)

These nodes are purpose-built for multi-channel campaign journeys — they are NOT generic workflow nodes.

### Node Type Overview

| # | Node Type | Icon | What It Does | Extends |
|---|-----------|------|-------------|---------|
| 1 | **Channel Send** | 📱 | Send message via WA, IG, FB, Email, or SMS | New — wraps channel APIs |
| 2 | **Wait-for-Event** | ⏳ | Wait until recipient reads, clicks, replies, or timeout | Extends DelayNode |
| 3 | **Audience Split** | 🔀 | Split contacts by attribute, tag, engagement, or random % | Extends SplitNode |
| 4 | **A/B Content** | 🧪 | Test 2–4 content variants, auto-pick winner after threshold | Extends Sprint 11 A/B |
| 5 | **Goal Check** | 🏁 | Check if contact achieved goal (deal won, replied, purchased) | New |
| 6 | **Time Window** | 🕐 | Only execute during business hours or specific days | New |
| 7 | **Channel Fallback** | 🔄 | If channel X fails/no response, retry on channel Y | New |
| 8 | **Personalization** | ✨ | AI-personalize message content per recipient | New — wraps AI service |
| 9 | **Re-engage** | 🔁 | Auto-branch for non-responders after timeout | New |

### Extraction References

| Feature | Source Repo | Files | License | Action |
|---------|------------|-------|---------|--------|
| Campaign rule actions | Chatwoot | `app/models/automation_rule.rb` (JSONB actions: send_message, assign_agent) | 🟢 MIT | **Extend** — add channel_send, split, goal actions |
| A/B testing | Chatwoot | `app/services/campaigns/campaign_service.rb` | 🟢 MIT | **Study** — A/B logic for template variants |
| Campaign send queue | Whatomate | `internal/handlers/campaigns.go` (per-recipient tracking) | 🔴 AGPL | **Study pattern only** — per-recipient status tracking |
| INodeType pattern | postiz-n8n-main | `lib/nodes/Postiz/Postiz.node.ts` | 🟢 MIT | **Direct extraction** — node type interface pattern |

### AI Model Assignment — Sprint 37

> **Reference**: [AI_Model_Usage_Guide.md](../AI_Model_Usage_Guide.md)  
> **Sprint Split**: 🔴 Opus 29% (7 tasks) | 🟢 Sonnet 71% (17 tasks)

| Task | Description | Model | Rationale |
|------|-------------|-------|----------|
| T1.1 | ChannelSendNode.tsx — UI component | 🟢 SNNT | UI component with config panel form |
| T1.2 | ChannelSendNode backend handler | 🔴 OPUS | Multi-channel routing logic, personalization, switch dispatch |
| T1.3 | WaitForEventNode.tsx — UI component | 🟢 SNNT | UI component |
| T1.4 | WaitForEventNode backend handler | 🔴 OPUS | BullMQ delayed job + webhook listener + race condition (event vs timeout) |
| T2.1 | AudienceSplitNode.tsx — UI component | 🟢 SNNT | UI with branch config form |
| T2.2 | AudienceSplitNode backend handler | 🔴 OPUS | Complex branching — attribute/engagement/segment/random evaluation |
| T2.3 | ABContentNode.tsx — UI component | 🟢 SNNT | UI with variant config |
| T2.4 | ABContentNode backend handler | 🔴 OPUS | Consistent hashing, statistical significance (chi-squared), auto-winner |
| T3.1 | GoalCheckNode.tsx — UI component | 🟢 SNNT | UI component |
| T3.2 | GoalCheckNode backend handler | 🟢 SNNT | Simple condition evaluation |
| T3.3 | TimeWindowNode.tsx — UI component | 🟢 SNNT | UI component |
| T3.4 | TimeWindowNode backend handler | 🔴 OPUS | Timezone-aware scheduling, next-window calculation, BullMQ delayed jobs |
| T3.5 | ChannelFallbackNode.tsx — UI component | 🟢 SNNT | UI component |
| T3.6 | ChannelFallbackNode backend handler | 🔴 OPUS | Retry chain orchestration, delivery check scheduling, attempt tracking |
| T4.1 | PersonalizationNode.tsx — UI component | 🟢 SNNT | UI component |
| T4.2 | PersonalizationNode backend handler | 🔴 OPUS | AI integration, prompt engineering, metadata passing between nodes |
| T4.3 | ReengageNode.tsx — UI component | 🟢 SNNT | UI component |
| T4.4 | ReengageNode backend handler | 🟢 SNNT | Simple timeout + delivery status check |
| T5.1 | Register all 9 nodes in toolbar | 🟢 SNNT | Config update |
| T5.2 | Update config panel switch | 🟢 SNNT | Switch statement |
| T5.3 | Update processNode() with all handlers | 🟢 SNNT | Switch statement wiring |
| T5.4 | Edge labels and conditional styling | 🟢 SNNT | UI styling |
| T5.5 | Node validation rules | 🟢 SNNT | Simple validation logic |
| T5.6 | Node thumbnails/previews | 🟢 SNNT | UI mini previews |

**Recommended Execution Order**:
1. 🟢 Sonnet batch: T1.1 + T1.3 + T2.1 + T2.3 (all 4 frontend node shells at once)
2. 🔴 Opus block: T1.2 → T1.4 → T2.2 → T2.4 (complex backend handlers)
3. 🟢 Sonnet batch: T3.1 + T3.3 + T3.5 + T4.1 + T4.3 (remaining frontend shells)
4. 🔴 Opus block: T3.4 → T3.6 → T4.2 (complex backend handlers)
5. 🟢 Sonnet batch: T3.2 + T4.4 + T5.1–T5.6 (simple handlers + integration)

**Pattern**: Build all UI shells with Sonnet first, then implement complex backend logic with Opus. This lets Opus focus purely on business logic without UI noise.

---

## Sprint Checklist

### Day 1–2: Channel Send & Wait-for-Event Nodes

- [ ] **T1.1** Create `ChannelSendNode.tsx` — multi-channel message send
  - Config panel:
    - Channel selector: WhatsApp | Email | Instagram | Facebook | SMS (radio buttons with icons)
    - Per-channel config:
      - **WhatsApp**: template picker (from Sprint 09 approved templates) + variable mapping
      - **Email**: subject + body (rich text) + from name OR email template picker
      - **Instagram**: message text (max 1000 chars) + optional media attachment
      - **Facebook**: message text + optional quick reply buttons
      - **SMS**: message text (160 chars) + sender ID
    - Personalization tokens: `{{contact.name}}`, `{{deal.value}}`, `{{company.name}}` etc.
    - Send timing: "Immediately" or "Delay by X before sending" (quick delay)
  - Visual style: channel-colored left border (green=WA, blue=Email, pink=IG, indigo=FB, gray=SMS)
  - Icon: channel-specific (WhatsApp icon for WA, etc.)
  - Label: "Send via [Channel]" with preview of first line
  - One output handle (right) → moves to next node after send
- [ ] **T1.2** Create `ChannelSendNode` backend handler in `CampaignOrchestrator`
  ```typescript
  async handleChannelSend(enrollment: JourneyEnrollment, config: ChannelSendConfig): Promise<void> {
    const contact = await this.prisma.contact.findUnique({ where: { id: enrollment.contactId }});
    const personalizedContent = this.personalizeContent(config.content, contact);

    switch (config.channel) {
      case 'WHATSAPP':
        await this.waService.sendTemplate(contact.phone, config.templateId, personalizedContent);
        break;
      case 'EMAIL':
        await this.emailService.send(contact.email, config.subject, personalizedContent);
        break;
      case 'INSTAGRAM':
        await this.igService.sendDM(contact.igUserId, personalizedContent);
        break;
      case 'FACEBOOK':
        await this.fbService.sendMessage(contact.fbUserId, personalizedContent);
        break;
    }
    // Track in channelsSent JSON
    await this.updateChannelsSent(enrollment, config.channel);
    await this.moveToNext(enrollment);
  }
  ```
- [ ] **T1.3** Create `WaitForEventNode.tsx` — wait until contact action
  - Config panel:
    - Wait type: "Message Read" | "Link Clicked" | "Replied" | "Form Submitted" | "Custom Event"
    - Timeout: number + unit (hours/days) + fallback edge label
    - Channel context: which channel's event to listen for
  - Visual style: amber border, hourglass icon (⏳)
  - Label: "Wait for [event] or timeout after [duration]"
  - Two output handles: "Event received" (right/green) and "Timeout" (bottom/red)
- [ ] **T1.4** Create `WaitForEventNode` backend handler
  - Creates a BullMQ delayed job at `enrollment.nextActionAt` (timeout)
  - Registers a webhook listener for the specific event (message_read, link_clicked, reply)
  - If event fires before timeout → cancel delayed job, move to "event received" edge
  - If timeout fires → move to "timeout" edge
  - Reuses Sprint 09/10 delivery webhook infrastructure

### Day 2–3: Audience Split & A/B Content Nodes

- [ ] **T2.1** Create `AudienceSplitNode.tsx` — conditional branching for campaigns
  - Config panel:
    - Split type:
      - **By Attribute**: field picker (city, tag, source, deal stage, custom field) + operator + value
      - **By Engagement**: opened last email? clicked link? replied to WA? active in last N days?
      - **By Segment**: existing segment picker (from Sprint 11)
      - **Random %**: percentage slider (e.g., 60/40, 33/33/34)
    - 2–5 output branches (configurable), each with name + condition
  - Visual style: purple border, fork icon (🔀)
  - Label: "Split by [type]"
  - Multiple output handles (one per branch, labeled)
- [ ] **T2.2** Create `AudienceSplitNode` backend handler
  ```typescript
  async handleAudienceSplit(enrollment: JourneyEnrollment, config: SplitConfig): Promise<void> {
    const contact = await this.getContactWithDetails(enrollment.contactId);

    let branchIndex: number;
    switch (config.splitType) {
      case 'attribute':
        branchIndex = this.evaluateAttributeConditions(contact, config.branches);
        break;
      case 'engagement':
        branchIndex = await this.evaluateEngagement(contact, config.branches);
        break;
      case 'segment':
        branchIndex = await this.evaluateSegmentMembership(contact, config.branches);
        break;
      case 'random':
        branchIndex = this.randomSplit(config.percentages);
        break;
    }
    // Move to the matching branch's edge
    await this.moveToBranch(enrollment, config.branches[branchIndex].edgeId);
  }
  ```
- [ ] **T2.3** Create `ABContentNode.tsx` — A/B test content variants
  - Config panel:
    - Variant count: 2 (default), 3, or 4
    - Per variant: content (channel-specific template/message), percentage allocation
    - Winner criteria: "Highest open rate" | "Highest click rate" | "Highest reply rate"
    - Sample size: number or % of audience before declaring winner
    - Auto-apply winner: toggle (after sample size reached, route remaining to winner)
  - Visual style: teal border, flask icon (🧪)
  - Label: "A/B Test: [variant count] variants"
  - Output handles: one per variant + one "Winner" output
- [ ] **T2.4** Create `ABContentNode` backend handler
  - Assigns variant to enrollment using consistent hashing (same contact → same variant)
  - Tracks per-variant metrics: sent, delivered, opened, clicked, replied
  - After sample threshold → calculates winner (chi-squared significance)
  - If auto-apply ON → routes subsequent enrollments to winner variant
  - Reuses Sprint 11's `ABTestService` for statistical calculations

### Day 3–4: Goal Check, Time Window & Channel Fallback Nodes

- [ ] **T3.1** Create `GoalCheckNode.tsx` — goal condition evaluator
  - Config panel:
    - Goal type:
      - **Deal Won**: deal associated with contact reaches "Won" stage
      - **Replied**: contact replied to any message in this journey
      - **Purchased**: order/payment event linked to contact
      - **Tag Added**: contact receives specific tag
      - **Custom**: field + operator + value (any contact/deal field)
    - Action on goal: "Exit journey" (default) or "Continue to next node"
  - Visual style: green border, flag icon (🏁)
  - Label: "Goal: [condition]"
  - Two output handles: "Goal met" (right/green) and "Not yet" (bottom/gray)
- [ ] **T3.2** Create `GoalCheckNode` backend handler
  ```typescript
  async handleGoalCheck(enrollment: JourneyEnrollment, config: GoalConfig): Promise<void> {
    const goalMet = await this.evaluateGoal(enrollment.contactId, config);

    if (goalMet) {
      if (config.exitOnGoal) {
        await this.completeEnrollment(enrollment, 'GOAL_MET');
      } else {
        await this.moveToEdge(enrollment, 'goal_met');
      }
    } else {
      await this.moveToEdge(enrollment, 'not_yet');
    }
  }
  ```
- [ ] **T3.3** Create `TimeWindowNode.tsx` — business hours / day-of-week gate
  - Config panel:
    - Mode: "Business hours only" (quick preset) or "Custom schedule"
    - Business hours: start time (9:00 AM default) + end time (6:00 PM default) + timezone (IST default)
    - Allowed days: checkboxes Mon–Sun (Mon–Sat default for India)
    - If outside window: "Hold until next window" (default) or "Skip node entirely"
  - Visual style: blue-gray border, clock icon (🕐)
  - Label: "Send between [start]–[end] on [days]"
  - Single output handle (right) — acts as gate, not splitter
- [ ] **T3.4** Create `TimeWindowNode` backend handler
  - If current time IS within window → immediately move to next node
  - If outside window → calculate next valid window start → schedule BullMQ delayed job
  - Timezone-aware using `Intl.DateTimeFormat` (IST primary, configurable)
- [ ] **T3.5** Create `ChannelFallbackNode.tsx` — cross-channel retry
  - Config panel:
    - Primary channel: WhatsApp (default) — shows message config
    - Fallback sequence: ordered list of fallback channels (drag-reorder)
      - e.g., WA → Email → IG DM → SMS
    - Fallback trigger: "Not delivered" | "Not read after Xh" | "No reply after Xh"
    - Wait between fallbacks: number + unit
    - Max fallback attempts: 1–4
  - Visual style: orange border, refresh icon (🔄)
  - Label: "Send via [primary] → fallback to [secondary]"
  - Single output handle (right) — after all attempts exhausted or success
- [ ] **T3.6** Create `ChannelFallbackNode` backend handler
  ```typescript
  async handleChannelFallback(enrollment: JourneyEnrollment, config: FallbackConfig): Promise<void> {
    const sequence = [config.primaryChannel, ...config.fallbackChannels];
    const currentAttempt = this.getCurrentFallbackAttempt(enrollment, config.nodeId);

    if (currentAttempt >= sequence.length) {
      // All channels exhausted — move to next node with "all_failed" flag
      await this.moveToNext(enrollment, { fallbackResult: 'exhausted' });
      return;
    }

    const channel = sequence[currentAttempt];
    await this.handleChannelSend(enrollment, { ...config.messages[channel], channel });

    // Schedule check: did it work?
    await this.scheduleDeliveryCheck(enrollment, config.nodeId, config.waitBetween);
  }
  ```

### Day 4–5: Personalization & Re-engage Nodes

- [ ] **T4.1** Create `PersonalizationNode.tsx` — AI content personalization
  - Config panel:
    - Base content: template text with merge tags
    - AI instructions: free-text prompt for AI ("Make it casual for young audiences, formal for enterprise")
    - Personalization fields: select which contact data to use (name, company, industry, purchase history)
    - Tone: dropdown (Friendly, Professional, Casual, Urgent, Celebratory)
    - Language: Auto-detect | English | Hindi | Hinglish
    - Preview: "Generate Preview" button → shows AI-personalized version for a sample contact
  - Visual style: gradient purple border, sparkle icon (✨)
  - Label: "AI Personalize: [tone] for [language]"
  - Single output handle
- [ ] **T4.2** Create `PersonalizationNode` backend handler
  ```typescript
  async handlePersonalization(enrollment: JourneyEnrollment, config: PersonalizationConfig): Promise<void> {
    const contact = await this.getContactWithDetails(enrollment.contactId);
    const context = this.buildPersonalizationContext(contact, config.fields);

    const personalizedContent = await this.aiService.personalizeContent({
      baseContent: config.baseContent,
      instructions: config.aiInstructions,
      context,
      tone: config.tone,
      language: config.language,
    });

    // Store personalized content in enrollment metadata for next Channel Send node
    await this.setEnrollmentVariable(enrollment, 'personalizedContent', personalizedContent);
    await this.moveToNext(enrollment);
  }
  ```
- [ ] **T4.3** Create `ReengageNode.tsx` — non-responder re-engagement
  - Config panel:
    - Wait period: time since last send (default: 48 hours)
    - Check: "No reply" | "No open" | "No click"
    - Re-engage action:
      - Send different message on same channel
      - Switch to different channel
      - Send with different timing (morning vs evening)
    - Max re-engage attempts: 1–3
    - If all attempts fail: "Exit journey" or "Move to [specific node]"
  - Visual style: cyan border, refresh icon (🔁)
  - Label: "Re-engage non-responders after [period]"
  - Two output handles: "Responded" (right/green) and "Still silent" (bottom/red)
- [ ] **T4.4** Create `ReengageNode` backend handler
  - Schedule check at `lastSendTime + waitPeriod`
  - Query delivery/read status from channel webhook data
  - If responded → move to "Responded" edge
  - If not → execute re-engage action (increment attempt counter)
  - If max attempts reached → move to "Still silent" edge

### Day 5–6: Node Integration & Polish

- [ ] **T5.1** Register all 9 node types in `CampaignBuilderToolbar.tsx`
  - Update node palette categories with all new nodes
  - Each with correct icon, name, description, color coding
  - Drag-and-drop creates correct node type on canvas
- [ ] **T5.2** Update `CampaignNodeConfigPanel.tsx` to render correct config form per node type
  - Switch on `selectedNode.type` → render corresponding config component
  - All config changes auto-save to parent journey via `useCampaignBuilder` hook
- [ ] **T5.3** Update `CampaignOrchestrator.processNode()` with all 9 handlers
  - Ensure switch statement covers all node types
  - Add error handling per node type (graceful failure → dead-letter)
- [ ] **T5.4** Create edge labels and conditional styling
  - Wait-for-Event edges: "Event ✓" (green) / "Timeout" (red)
  - Split edges: branch names or percentages
  - Goal edges: "Met 🏁" (green) / "Not yet" (gray)
  - Fallback edges: "Delivered ✓" / "Failed →"
  - Animated dashed lines for active edges
- [ ] **T5.5** Add node validation rules
  - Channel Send: channel required, template/content required
  - Wait-for-Event: event type required, timeout required
  - Split: at least 2 branches, conditions non-empty
  - A/B Content: at least 2 variants, percentages sum to 100%
  - Goal Check: condition required
  - Time Window: at least 1 day + valid time range
  - Fallback: primary channel + at least 1 fallback
  - Red outline + error tooltip on invalid nodes
- [ ] **T5.6** Create node thumbnails/previews for the builder toolbar
  - Each node type has a mini visual preview showing sample configuration
  - Tooltip on hover with node description and "Drag to canvas"

---

## New Files (20)

| File | Purpose |
|------|---------|
| **Frontend — Node Components** | |
| `src/app/components/campaigns/journeys/nodes/ChannelSendNode.tsx` | Multi-channel send |
| `src/app/components/campaigns/journeys/nodes/WaitForEventNode.tsx` | Event wait + timeout |
| `src/app/components/campaigns/journeys/nodes/AudienceSplitNode.tsx` | Conditional split |
| `src/app/components/campaigns/journeys/nodes/ABContentNode.tsx` | A/B test variants |
| `src/app/components/campaigns/journeys/nodes/GoalCheckNode.tsx` | Goal evaluator |
| `src/app/components/campaigns/journeys/nodes/TimeWindowNode.tsx` | Business hours gate |
| `src/app/components/campaigns/journeys/nodes/ChannelFallbackNode.tsx` | Cross-channel retry |
| `src/app/components/campaigns/journeys/nodes/PersonalizationNode.tsx` | AI personalize |
| `src/app/components/campaigns/journeys/nodes/ReengageNode.tsx` | Non-responder retry |
| **Frontend — Config Panels** | |
| `src/app/components/campaigns/journeys/config/ChannelSendConfig.tsx` | Channel send form |
| `src/app/components/campaigns/journeys/config/WaitForEventConfig.tsx` | Wait config form |
| `src/app/components/campaigns/journeys/config/AudienceSplitConfig.tsx` | Split config form |
| `src/app/components/campaigns/journeys/config/ABContentConfig.tsx` | A/B test config form |
| `src/app/components/campaigns/journeys/config/GoalCheckConfig.tsx` | Goal config form |
| `src/app/components/campaigns/journeys/config/TimeWindowConfig.tsx` | Time window config |
| `src/app/components/campaigns/journeys/config/ChannelFallbackConfig.tsx` | Fallback config |
| `src/app/components/campaigns/journeys/config/PersonalizationConfig.tsx` | AI personalize config |
| `src/app/components/campaigns/journeys/config/ReengageConfig.tsx` | Re-engage config |
| **Backend** | |
| `apps/api/src/modules/campaign-journeys/handlers/` | 9 node handler files |
| `apps/api/src/modules/campaign-journeys/dto/node-configs.dto.ts` | Node config validation DTOs |

## Modified Files (4)

| File | Changes |
|------|---------|
| `apps/api/src/modules/campaign-journeys/campaign-orchestrator.service.ts` | Add all 9 processNode handlers |
| `src/app/components/campaigns/journeys/CampaignBuilderToolbar.tsx` | Register all 9 node types |
| `src/app/components/campaigns/journeys/CampaignNodeConfigPanel.tsx` | Switch for 9 config forms |
| `src/app/types/campaignJourneys.types.ts` | Add node config interfaces |

---

## ✅ Sprint 37 Deliverables

**Channel Nodes:**
1. ✅ Channel Send node — WA, Email, IG, FB, SMS with template/content config
2. ✅ Channel Fallback node — primary → fallback chain with delivery checks
3. ✅ Personalization node — AI-powered content adaptation (tone, language, context)

**Logic Nodes:**
4. ✅ Audience Split — by attribute, engagement, segment, or random %
5. ✅ A/B Content — 2–4 variants with auto-winner selection
6. ✅ Goal Check — deal won, replied, purchased, tag, custom condition

**Timing Nodes:**
7. ✅ Wait-for-Event — message read, link clicked, replied, with timeout fallback
8. ✅ Time Window — business hours / day-of-week gate
9. ✅ Re-engage — auto-retry for non-responders after timeout

**Integration:**
10. ✅ All nodes draggable from toolbar palette onto canvas
11. ✅ Config panel renders correct form per node type
12. ✅ Edge labels with conditional styling (green/red/labeled)
13. ✅ Node validation with error indicators
14. ✅ All backend handlers integrated into CampaignOrchestrator

---

**Estimated LOC**: ~4,200 (1,500 backend handlers + 2,700 frontend nodes/configs)  
**Risk**: Medium — 9 node types is a lot; prioritize Channel Send + Split + Goal for day 1 if time-constrained  
**Fallback**: If behind schedule, defer Personalization node to Sprint 39 (AI sprint)
