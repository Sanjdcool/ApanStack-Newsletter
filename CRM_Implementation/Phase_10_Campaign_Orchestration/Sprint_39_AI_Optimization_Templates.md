# Sprint 39: AI Optimization & Campaign Journey Templates

> **Phase**: 10 — Campaign Orchestration | **Duration**: 5–6 days  
> **Goal**: AI-powered campaign intelligence — smart send timing, auto-optimization, content personalization engine, 20+ India-first journey templates, and NL campaign builder  
> **Status**: `NOT_STARTED`  
> **Depends On**: Sprint 38 (Cross-Channel Engine & Analytics), Sprint 35 (AI & Advanced — NL builder foundation)  
> **Source**: [26_Campaign_Orchestration_Feasibility.md](../../Planning/26_Campaign_Orchestration_Feasibility.md) — Sections 10 & 13

---

## Context

With the orchestration engine (S36), 9 node types (S37), cross-channel routing + analytics (S38) in place, this sprint adds the **intelligence layer** that makes ApnaStack's campaign journeys smarter than manual campaign tools. Plus 20+ pre-built templates so Indian SMBs can launch effective campaigns in minutes.

### AI Features Overview

| Feature | What It Does | Why It Matters |
|---------|-------------|----------------|
| **Smart Send Timing** | AI predicts optimal send time per contact per channel | >20% higher open rates (ActiveCampaign data) |
| **Auto-Optimization** | Analyzes running journey, suggests/applies improvements | Continuous improvement without manual tuning |
| **Content Personalization Engine** | Powers the Personalization node (S37) with real AI | Personalized messages convert 2–3x better |
| **NL Campaign Builder** | "Create a Diwali follow-up campaign" → full journey | Zero-friction creation for non-technical users |
| **Journey Health Score** | 0–100 score per journey with improvement suggestions | Proactive issue detection |

### Template Categories (India-First)

| Category | Count | Primary Use Case |
|----------|-------|------------------|
| E-Commerce | 6 | Abandoned cart, order updates, flash sales |
| Festival & Seasonal | 5 | Diwali, Navratri, Republic Day, Rakhi |
| Lead Nurturing | 5 | Welcome series, demo drip, cold re-engagement |
| Local Business | 4 | Appointments, invoices, reviews, birthdays |
| AI-Powered | 3 | Smart newsletter, re-targeting, lead scoring nurture |

### AI Model Assignment — Sprint 39

> **Reference**: [AI_Model_Usage_Guide.md](../AI_Model_Usage_Guide.md)  
> **Sprint Split**: 🔴 Opus 36% (9 tasks) | 🟢 Sonnet 64% (16 tasks)

| Task | Description | Model | Rationale |
|------|-------------|-------|----------|
| T1.1 | SmartTimingService | 🔴 OPUS | Complex AI service — engagement analysis, per-contact prediction, India defaults |
| T1.2 | Smart timing integration into nodes | 🔴 OPUS | Scheduling logic — integrate AI prediction with BullMQ delayed jobs |
| T1.3 | JourneyAutoOptimizer | 🔴 OPUS | Complex analysis engine — drop-off detection, suggestion generation |
| T1.4 | JourneyHealthScoreService | 🔴 OPUS | Scoring algorithm — 5-category breakdown, trend, weighted formula |
| T1.5 | AI feature frontend components | 🟢 SNNT | Toggle, panel, badge UI components |
| T2.1 | ContentPersonalizationEngine | 🔴 OPUS | AI prompt engineering — system/user prompts, batch processing, cost tracking |
| T2.2 | PersonalizationPreview component | 🟢 SNNT | UI preview with side-by-side comparison |
| T2.3 | Hinglish/Hindi language support | 🔴 OPUS | Language detection logic, multilingual prompt design |
| T2.4 | Per-org AI cost tracking | 🟢 SNNT | Simple counter + budget limit check |
| T3.1 | NLCampaignBuilder UI | 🟢 SNNT | Modal/slide-over with text area |
| T3.2 | NLCampaignParser backend service | 🔴 OPUS | **Critical** — complex prompt engineering for structured JSON output |
| T3.3 | NL journey preview + editing flow | 🟢 SNNT | UI preview with mini React Flow |
| T3.4 | NL parse API endpoint | 🟢 SNNT | Standard REST endpoint |
| T4.1 | JourneyTemplateGallery page | 🟢 SNNT | Gallery grid layout |
| T4.2 | JourneyTemplateCard component | 🟢 SNNT | Card component |
| T4.3 | JourneyTemplatePreview overlay | 🟢 SNNT | Preview modal |
| T4.4 | JourneyTemplateDeployWizard | 🟢 SNNT | 3-step wizard UI (reuses Sprint 31 pattern) |
| T4.5 | Template data files (23 templates) | 🔴 OPUS | Complex node/edge JSON — use Opus for first 5, then Sonnet follows pattern |
| T4.6 | Template sidebar nav + route | 🟢 SNNT | Config |
| T5.1 | SmartTimingInsights heatmap | 🟢 SNNT | Chart component |
| T5.2 | Tier-gating logic | 🟢 SNNT | Simple conditional gating |
| T5.3 | Wire NL to Sprint 35 infra | 🟢 SNNT | Integration wiring |
| T5.4 | AI badge on journey cards | 🟢 SNNT | Small UI badge |
| T5.5 | Batch AI calls for bulk enrollment | 🔴 OPUS | Rate limiting, batch orchestration, OpenAI throttling |
| T5.6 | Mock data for templates gallery | 🟢 SNNT | Social proof data |

**Recommended Execution Order**:
1. 🔴 Opus deep session: T1.1 → T1.2 → T1.3 → T1.4 (all AI services — do as one block)
2. 🟢 Sonnet batch: T1.5 + T3.1 + T3.3 (AI-related UI shells)
3. 🔴 Opus: T2.1 → T2.3 (personalization engine + language support)
4. 🟢 Sonnet batch: T2.2 + T2.4 + T3.4 (preview, cost tracking, endpoint)
5. 🔴 Opus: T3.2 (NL parser — needs full concentration for prompt engineering)
6. 🟢 Sonnet batch: T4.1–T4.4 + T4.6 (all template UI components)
7. 🔴 Opus: T4.5 (first 5 templates) → 🟢 Sonnet (remaining 18 templates following pattern)
8. 🔴 Opus: T5.5 (batch processing) → 🟢 Sonnet: T5.1–T5.4 + T5.6 (polish)

**Note on T4.5**: Use Opus to craft the first 5 complex templates (T1: Abandoned Cart, T7: Diwali Series, T12: Welcome Series, T17: Appointment Reminder, T21: AI Newsletter) with full node/edge JSON. Then switch to Sonnet to replicate the pattern for the remaining 18 templates.

---

## Sprint Checklist

### Day 1–2: Smart Send Timing & Auto-Optimization

- [ ] **T1.1** Create `SmartTimingService` — AI-based optimal send time prediction
  ```typescript
  // apps/api/src/modules/campaign-journeys/ai/smart-timing.service.ts
  @Injectable()
  export class SmartTimingService {
    constructor(
      private prisma: PrismaService,
      private aiService: AIService,  // Wraps OpenAI
    ) {}

    // Predict best send time for a contact on a specific channel
    async predictOptimalTime(contactId: string, channel: ChannelType): Promise<OptimalTimeResult> {
      // 1. Gather historical engagement data for this contact
      const history = await this.getEngagementHistory(contactId, channel);

      // 2. If enough data (>10 interactions), use per-contact model
      if (history.length >= 10) {
        return this.perContactPrediction(history, channel);
      }

      // 3. Otherwise, use org-level aggregates + India demographic defaults
      const orgStats = await this.getOrgEngagementPatterns(channel);
      return this.orgLevelPrediction(orgStats, channel);
    }

    // Per-contact: analyze when they open/read/click
    private perContactPrediction(history: EngagementEvent[], channel: ChannelType): OptimalTimeResult {
      // Group by hour-of-day and day-of-week
      // Find peak engagement windows
      // Return top 3 windows sorted by engagement rate
      // Default: IST business hours (10 AM - 6 PM, Mon-Sat)
    }

    // India defaults per channel
    private getIndiaDefaults(channel: ChannelType): TimeWindow[] {
      switch (channel) {
        case 'WHATSAPP': return [
          { start: '10:00', end: '12:00', tz: 'Asia/Kolkata', label: 'Morning peak' },
          { start: '19:00', end: '21:00', tz: 'Asia/Kolkata', label: 'Evening peak' },
        ];
        case 'EMAIL': return [
          { start: '09:00', end: '11:00', tz: 'Asia/Kolkata', label: 'Morning commute' },
          { start: '14:00', end: '15:00', tz: 'Asia/Kolkata', label: 'Post-lunch' },
        ];
        case 'INSTAGRAM': return [
          { start: '12:00', end: '14:00', tz: 'Asia/Kolkata', label: 'Lunch break' },
          { start: '20:00', end: '23:00', tz: 'Asia/Kolkata', label: 'Evening scroll' },
        ];
        default: return [{ start: '10:00', end: '18:00', tz: 'Asia/Kolkata', label: 'Business hours' }];
      }
    }
  }
  ```
- [ ] **T1.2** Integrate smart timing into Channel Send and Time Window nodes
  - Channel Send node config: new toggle "Use AI Smart Timing" (default OFF)
  - When ON: `SmartTimingService.predictOptimalTime()` called before dispatch
  - If predicted time is in future → schedule BullMQ delayed job
  - If predicted time is now → send immediately
  - Time Window node: new option "AI Optimal Window" alongside manual config
- [ ] **T1.3** Create `JourneyAutoOptimizer` — analyzes running journeys and suggests improvements
  ```typescript
  @Injectable()
  export class JourneyAutoOptimizer {
    // Analyze a journey and generate optimization suggestions
    async analyze(journeyId: string): Promise<OptimizationSuggestion[]> {
      const journey = await this.getJourneyWithStats(journeyId);
      const suggestions: OptimizationSuggestion[] = [];

      // Check for high drop-off nodes
      const dropoffs = this.findHighDropoffNodes(journey);
      for (const node of dropoffs) {
        suggestions.push({
          type: 'high_dropoff',
          nodeId: node.id,
          message: `${node.name} has ${node.dropoffRate}% drop-off. Consider...`,
          actions: this.suggestDropoffFixes(node),
          impact: 'high',
        });
      }

      // Check for slow-performing channels
      const channelPerf = this.analyzeChannelPerformance(journey);
      // ...suggest channel swaps for underperforming sends

      // Check for timing issues
      const timingIssues = this.analyzeTimingPatterns(journey);
      // ...suggest time window changes

      // Check A/B tests that have enough data
      const abResults = this.checkABTestSignificance(journey);
      // ...suggest applying winners

      return suggestions;
    }

    // Auto-apply non-destructive optimizations
    async autoApply(journeyId: string, suggestionIds: string[]): Promise<ApplyResult[]> {}
  }
  ```
- [ ] **T1.4** Create `JourneyHealthScoreService` — calculate 0–100 health score per journey
  - Scoring breakdown (same categories as Sprint 35 WorkflowHealthScore):
    - **Delivery Rate** (20 pts): 100% delivered = 20, <50% = 0
    - **Engagement Rate** (20 pts): open/click/reply rates across channels
    - **Goal Conversion** (20 pts): goal_met / enrolled ratio
    - **Journey Completion** (20 pts): completed / (enrolled - active) ratio
    - **Error Rate** (20 pts): 0 errors = 20, >10% = 0
  - Returns: `{ score: 87, breakdown: {...}, trend: 'improving', suggestions: [...] }`
- [ ] **T1.5** Create frontend components for AI features
  - `SmartTimingToggle.tsx` — toggle in Channel Send config panel (checkbox + "AI will optimize" label)
  - `JourneyOptimizationPanel.tsx` — side panel showing suggestions for active journeys
    - Card per suggestion: type icon + message + impact badge + [Apply] [Dismiss]
  - `JourneyHealthBadge.tsx` — score badge on journey cards and builder header
    - Color: 🟢 80+ | 🟡 60–79 | 🔴 <60
    - Click → opens optimization suggestions panel

### Day 2–3: Content Personalization Engine

- [ ] **T2.1** Create `ContentPersonalizationEngine` — powers Personalization node
  ```typescript
  @Injectable()
  export class ContentPersonalizationEngine {
    constructor(private aiService: AIService) {}

    async personalize(request: PersonalizationRequest): Promise<PersonalizedContent> {
      const systemPrompt = `You are a marketing content personalizer for Indian SMBs.
        Personalize the following message for a specific contact.
        Tone: ${request.tone}
        Language: ${request.language}
        Keep the core message intact. Adjust greeting, reference points, and phrasing.
        Do NOT change offers, prices, dates, or links.`;

      const userPrompt = `
        Base message: ${request.baseContent}
        Contact info: Name: ${request.context.name}, Company: ${request.context.company},
        Industry: ${request.context.industry}, Last purchase: ${request.context.lastPurchase},
        Preferred language: ${request.context.language}
        Instructions: ${request.aiInstructions}
      `;

      const response = await this.aiService.complete({
        model: 'gpt-4o-mini',  // Cost-effective for personalization
        messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userPrompt }],
        temperature: 0.7,
        maxTokens: 500,
      });

      return {
        content: response.text,
        language: this.detectLanguage(response.text),
        tokensUsed: response.usage.totalTokens,
        cost: this.calculateCost(response.usage),
      };
    }

    // Batch personalization for efficiency (batch up to 20 contacts)
    async personalizeBatch(request: BatchPersonalizationRequest): Promise<PersonalizedContent[]> {}

    // Generate preview for a sample contact (used in builder config panel)
    async generatePreview(request: PersonalizationRequest, sampleContact: Contact): Promise<string> {}
  }
  ```
- [ ] **T2.2** Create `PersonalizationPreview.tsx` — preview component in config panel
  - "Preview" button in PersonalizationNode config panel
  - Dropdown: select a sample contact from org
  - Shows: original content → AI-personalized version side by side
  - Token usage estimate + cost estimate per contact
  - Approval: "Looks good" → save config, "Regenerate" → new AI pass
- [ ] **T2.3** Create Hinglish/Hindi support in personalization engine
  - System prompt includes: "If contact preferred language is Hindi, write in Hindi (Devanagari). If Hinglish, use Roman script Hindi-English mix."
  - Language detection: auto-detect contact's preferred language from past conversations
  - Template variables work in all languages: `{{contact.name}}` replaced before AI pass
- [ ] **T2.4** Add per-org AI cost tracking for campaign personalization
  - Track tokens used per journey, per node, per org
  - Monthly budget limit per org (configurable in settings)
  - Warning at 80% budget: "You've used 80% of your AI budget this month"
  - Hard limit at 100%: skip personalization, send base content with warning log

### Day 3–4: NL Campaign Builder

- [ ] **T3.1** Create `NLCampaignBuilder.tsx` — natural language to campaign journey
  - Full-page modal or slide-over panel
  - Large text area with example prompts:
    ```
    Examples:
    • "Send a Diwali offer to all contacts who bought in the last 6 months, on WhatsApp, with email follow-up 2 days later"
    • "Create a welcome series: WhatsApp greeting, wait 1 day, email with product catalog, wait 3 days, ask for Google review"
    • "Re-engage contacts who haven't opened emails in 30 days — try WhatsApp first, then Instagram"
    ```
  - [Generate Journey] button
  - Loading state: "🤖 Building your campaign journey..."
- [ ] **T3.2** Create `NLCampaignParser` backend service
  ```typescript
  @Injectable()
  export class NLCampaignParser {
    async parseToJourney(naturalLanguage: string, orgId: string): Promise<ParsedJourney> {
      const systemPrompt = `You are a campaign journey builder for ApnaStack CRM.
        Convert the user's natural language description into a structured campaign journey.

        Available node types:
        - campaign_trigger: {type: "event"|"schedule"|"segment_entry", config: {...}}
        - channel_send: {channel: "WHATSAPP"|"EMAIL"|"INSTAGRAM"|"FACEBOOK", content: {...}}
        - delay: {duration: number, unit: "minutes"|"hours"|"days"}
        - wait_for_event: {event: "read"|"clicked"|"replied", timeout: {...}}
        - audience_split: {splitType: "attribute"|"engagement"|"random", branches: [...]}
        - ab_content: {variants: [...], winnerCriteria: "open_rate"|"click_rate"}
        - goal_check: {goalType: "deal_won"|"replied"|"purchased"|"tag_added"}
        - time_window: {startTime: "HH:MM", endTime: "HH:MM", days: [...]}
        - channel_fallback: {primary: "WHATSAPP", fallbacks: ["EMAIL"]}
        - re_engage: {waitPeriod: {duration, unit}, check: "no_reply"|"no_open"}

        Output: JSON with {nodes: ReactFlowNode[], edges: ReactFlowEdge[], name: string, channels: string[]}
        Position nodes in a top-to-bottom flow with 200px vertical spacing.`;

      const response = await this.aiService.complete({
        model: 'gpt-4o',  // Need better model for structured output
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: naturalLanguage },
        ],
        responseFormat: { type: 'json_object' },
        temperature: 0.3,  // Lower temperature for consistent structure
      });

      const parsed = JSON.parse(response.text);
      return {
        ...parsed,
        confidence: this.calculateConfidence(parsed, naturalLanguage),
      };
    }
  }
  ```
- [ ] **T3.3** Create NL journey preview and editing flow
  - After generation: show visual preview of journey on mini React Flow canvas (read-only)
  - Confidence badge: 🟢 High (>80%) | 🟡 Medium (50–80%) | 🔴 Low (<50%)
  - If low confidence: warning banner "AI had difficulty with this request. Please review carefully."
  - Actions:
    - [Create Journey] → saves as DRAFT, opens in full builder for editing
    - [Regenerate] → retries with same prompt
    - [Edit Prompt] → back to text area
  - Hindi/Hinglish prompts supported: "Diwali ke liye WA campaign banao, 2 din baad email bhi bhejo"
- [ ] **T3.4** Create API endpoint for NL campaign parsing
  ```
  POST /api/v1/campaign-journeys/parse-nl
  Body: { prompt: string, language?: string }
  Response: { nodes: [], edges: [], name: string, channels: [], confidence: number }
  ```

### Day 4–5: Campaign Journey Templates (20+ India-First)

- [ ] **T4.1** Create `JourneyTemplateGallery.tsx` — template browsing page
  - Route: `/campaigns/journeys/templates`
  - Category tabs: All | E-Commerce | Festivals | Lead Nurturing | Local Business | AI-Powered
  - Grid layout with template cards (4 per row desktop, 2 tablet, 1 mobile)
  - Search + filter by channel, complexity (Simple/Medium/Advanced), tier
- [ ] **T4.2** Create `JourneyTemplateCard.tsx` — template card component
  - Template name + category icon
  - Description (2 lines, truncated)
  - Channels used: icons (WA, Email, IG, FB)
  - Complexity badge: Simple (green) | Medium (yellow) | Advanced (purple)
  - Tier badge: Free | Starter | Growth | Pro
  - Stats: "Used by X businesses" (social proof)
  - [Preview] → opens overlay with full journey diagram
  - [Use Template] → opens deploy wizard
- [ ] **T4.3** Create `JourneyTemplatePreview.tsx` — full preview overlay
  - Mini React Flow canvas showing template journey (read-only)
  - Side panel: full description, node-by-node explanation, expected results, customization tips
  - Channels breakdown, estimated sends per run, recommended audience size
  - [Use This Template] → deploy wizard
- [ ] **T4.4** Create `JourneyTemplateDeployWizard.tsx` — 3-step deploy (reuses Sprint 31 pattern)
  - **Step 1: Customize** — edit journey name, description, adjust trigger config
  - **Step 2: Connect Channels** — verify channel connections (WA connected? Email configured?)
    - Show green checkmarks for connected channels, red warning for missing
    - "Connect [Channel]" buttons for missing channels → link to settings
  - **Step 3: Audience** — select target segment or "All contacts"
    - Preview: "This will enroll ~X contacts based on your trigger"
  - [Create & Open Builder] → creates DRAFT journey from template, opens in builder
- [ ] **T4.5** Create template data files (JSON definitions for all 23 templates)
  - Each template: name, description, category, channels, tier, complexity, nodesJson, edgesJson
  - **E-Commerce (6)**:
    - T1: Abandoned Cart Recovery (WA → Email → IG)
    - T2: Order Confirmation + Upsell (WA + Email)
    - T3: COD Order Confirmation (WA → prepaid nudge)
    - T4: Shipping & Delivery Updates (WA)
    - T5: Product Restock Alert (WA + Email)
    - T6: Flash Sale Blitz (WA + IG + FB + Email)
  - **Festival & Seasonal (5)**:
    - T7: Diwali Campaign Series (WA + Email + IG)
    - T8: Navratri / Durga Puja Offers (WA + FB)
    - T9: Republic Day / Independence Day Sale (WA + Email)
    - T10: Raksha Bandhan / Valentine's Gift Guide (WA + IG)
    - T11: New Year Loyalty Reward (WA + Email)
  - **Lead Nurturing (5)**:
    - T12: New Lead Welcome Series (WA + Email)
    - T13: Website Visitor Follow-up (WA + Email)
    - T14: Cold Lead Re-engagement (WA → Email → IG)
    - T15: Demo/Free Trial Drip (WA + Email)
    - T16: Referral Campaign (WA)
  - **Local Business (4)**:
    - T17: Appointment Reminder (WA)
    - T18: Monthly Invoice & Payment (WA + Email)
    - T19: Customer Birthday/Anniversary (WA + Email)
    - T20: Google Review Request (WA)
  - **AI-Powered (3)**:
    - T21: AI Personalized Newsletter (Email + WA)
    - T22: Smart Re-targeting (WA + IG + Email)
    - T23: AI Lead Scoring Nurture (WA + Email)
- [ ] **T4.6** Add template sidebar nav and gallery route
  - Under "Campaign Journeys" sidebar section: add "📦 Templates" link
  - Route: `/campaigns/journeys/templates`

### Day 5–6: Polish & Integration

- [ ] **T5.1** Create `SmartTimingInsights.tsx` — send timing analytics
  - Shows in journey analytics: heatmap of send times vs engagement
  - Rows: hours (6 AM – 11 PM), Columns: days (Mon–Sun)
  - Cell color: green (high engagement), red (low), gray (no data)
  - Insight: "Your contacts are most responsive on Wed 10–11 AM via WhatsApp"
- [ ] **T5.2** Create tier-gating for templates and AI features
  - Free tier: 3 templates (T4, T12, T17), no AI features
  - Starter: 11 templates, no AI features
  - Growth: 18 templates, AI smart timing
  - Pro: all 23 templates, all AI features (personalization, NL builder, auto-optimize)
  - Tier-locked features show: grayed out + lock icon + "Upgrade to [tier]" tooltip
- [ ] **T5.3** Wire NL Campaign Builder to existing NL Flow Builder infrastructure (Sprint 35)
  - Reuse `POST /api/v1/flows/parse-natural-language` endpoint
  - Add `flowType: 'campaign_journey'` parameter to distinguish from automation workflows
  - Share AI prompt structure but use campaign-specific node types
- [ ] **T5.4** Add "AI" badge to journey cards that use AI features
  - Small "✨ AI" badge on JourneyCard for journeys with SmartTiming, Personalization, or NL-generated
- [ ] **T5.5** Performance: batch AI calls for bulk enrollments
  - When enrolling 100+ contacts simultaneously, batch personalization calls (20 per batch)
  - Use BullMQ batch processing with rate limiting
  - Avoid hitting OpenAI rate limits (60K tokens/min on gpt-4o-mini)
- [ ] **T5.6** Create mock data for templates gallery
  - Pre-populate usage stats for social proof ("Used by 342 businesses")
  - Sample preview journeys for each template

---

## New Files (18)

| File | Purpose |
|------|---------|
| **Backend — AI Services** | |
| `apps/api/src/modules/campaign-journeys/ai/smart-timing.service.ts` | Optimal send time prediction |
| `apps/api/src/modules/campaign-journeys/ai/journey-auto-optimizer.ts` | Auto-optimization suggestions |
| `apps/api/src/modules/campaign-journeys/ai/journey-health-score.service.ts` | 0–100 health scoring |
| `apps/api/src/modules/campaign-journeys/ai/content-personalization.engine.ts` | AI content personalization |
| `apps/api/src/modules/campaign-journeys/ai/nl-campaign-parser.service.ts` | NL → journey parser |
| **Frontend — AI Components** | |
| `src/app/components/campaigns/journeys/ai/SmartTimingToggle.tsx` | AI timing toggle |
| `src/app/components/campaigns/journeys/ai/JourneyOptimizationPanel.tsx` | Optimization suggestions |
| `src/app/components/campaigns/journeys/ai/JourneyHealthBadge.tsx` | Health score badge |
| `src/app/components/campaigns/journeys/ai/PersonalizationPreview.tsx` | AI content preview |
| `src/app/components/campaigns/journeys/ai/SmartTimingInsights.tsx` | Send timing heatmap |
| `src/app/components/campaigns/journeys/ai/NLCampaignBuilder.tsx` | NL campaign builder UI |
| **Frontend — Templates** | |
| `src/app/views/campaigns/JourneyTemplateGallery.tsx` | Template browsing page |
| `src/app/components/campaigns/journeys/templates/JourneyTemplateCard.tsx` | Template card |
| `src/app/components/campaigns/journeys/templates/JourneyTemplatePreview.tsx` | Full preview overlay |
| `src/app/components/campaigns/journeys/templates/JourneyTemplateDeployWizard.tsx` | 3-step deploy |
| `src/app/data/journeyTemplates.ts` | 23 template definitions (JSON) |
| **Shared** | |
| `src/app/types/journeyAI.types.ts` | AI-related TypeScript interfaces |
| `src/app/hooks/useJourneyTemplates.ts` | Template data fetching hooks |

## Modified Files (6)

| File | Changes |
|------|---------|
| `apps/api/src/modules/campaign-journeys/campaign-orchestrator.service.ts` | Inject SmartTimingService, ContentPersonalizationEngine |
| `src/app/components/campaigns/journeys/config/ChannelSendConfig.tsx` | Add SmartTimingToggle |
| `src/app/components/campaigns/journeys/config/PersonalizationConfig.tsx` | Add preview + language selection |
| `src/app/components/campaigns/journeys/JourneyCard.tsx` | Add health badge + AI badge |
| `src/app/services/campaignJourneys.api.ts` | Add NL parse, template CRUD, AI endpoints |
| `src/app/router.tsx` | Add template gallery route |

---

## ✅ Sprint 39 Deliverables

**AI Intelligence:**
1. ✅ Smart send timing — per-contact, per-channel optimal time prediction
2. ✅ India-defaults for send timing (IST business hours, evening peak for WA)
3. ✅ Journey auto-optimizer with actionable suggestions (drop-off, channel, timing)
4. ✅ Journey health score (0–100) with breakdown and trend
5. ✅ AI content personalization engine with Hindi/Hinglish support
6. ✅ Per-org AI cost tracking with budget limits
7. ✅ NL campaign builder — natural language to visual journey (beta)
8. ✅ Send timing heatmap insight visualization

**Templates:**
9. ✅ 23 India-first campaign journey templates across 5 categories
10. ✅ Template gallery with category tabs, search, filter, tier badges
11. ✅ Template preview with mini canvas + node-by-node explanation
12. ✅ 3-step deploy wizard (customize → connect channels → audience)
13. ✅ Tier-gating: Free (3) → Starter (11) → Growth (18) → Pro (23)

**Integration:**
14. ✅ Smart timing integrated into Channel Send + Time Window nodes
15. ✅ AI badge on journey cards using AI features
16. ✅ NL builder shares infrastructure with Sprint 35 NL Flow Builder

---

**Estimated LOC**: ~4,000 (1,800 backend AI services + 1,200 frontend AI + 1,000 templates)  
**Risk**: High — AI accuracy for NL parsing and personalization quality need extensive testing  
**Key Decision**: gpt-4o-mini for personalization (cost-effective), gpt-4o for NL parsing (accuracy)  
**Cost Impact**: ~₹2,000/mo additional OpenAI costs for smart timing + personalization
