# Sprint 14: Advanced Automation & AI-Powered Features

> **Phase**: 3 — CRM-Social Bridge (FINAL SPRINT) | **Duration**: 2 weeks (Days 183–196)  
> **Goal**: AI-powered CRM intelligence — smart reply suggestions, deal win probability prediction, next-best-action engine, AI chatbot copilot, sentiment analysis, predictive lead scoring, and pre-built automation templates  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: Sprint 13 complete (360° profiles, lead scoring, cross-channel automation operational)  
> **Key Extraction Sources**: Chatwoot (MIT — agent bot, reply suggestions, OpenAI integration), Krayin CRM (MIT — workflow templates), EspoCRM (AGPL — formula engine — study only)  
> **AI Provider**: OpenAI API (GPT-4o-mini for cost-efficiency, GPT-4o for complex analysis) — abstracted behind provider interface for future swap

---

## 📋 Sprint Checklist

### Day 1–3: AI Service Foundation + Smart Replies
- [ ] **T1.1** Create AI provider abstraction (AIProvider interface → OpenAIProvider, future: AnthropicProvider, local LLM)
- [ ] **T1.2** Build AIService with rate limiting, token tracking, cost estimation per org
- [ ] **T1.3** Create prompt template engine (versioned prompt templates stored in DB, variable interpolation)
- [ ] **T1.4** Build smart reply suggestions for inbox (analyze conversation context → suggest 3 replies)
- [ ] **T1.5** Create reply tone adjustment (formal / friendly / concise — rewrite agent's draft)
- [ ] **T1.6** Build conversation summary generator (summarize long conversation thread into 3–5 bullet points)
- [ ] **T1.7** Add message translation (detect language → translate inbound messages for agent, translate outbound for customer)

### Day 4–6: Predictive Intelligence
- [ ] **T2.1** Build deal win probability predictor (analyze deal attributes + contact engagement → 0–100% score)
- [ ] **T2.2** Create next-best-action engine (given contact state → recommend: call, email, WhatsApp, schedule meeting, send proposal)
- [ ] **T2.3** Build churn risk detector (no engagement + stalled deals → flag as at-risk with recommended action)
- [ ] **T2.4** Create optimal send time predictor (per-contact: best hour/day for outreach based on past engagement)
- [ ] **T2.5** Build deal value estimator (based on similar won deals: company size, industry, deal stage velocity)
- [ ] **T2.6** Add predictive lead scoring enhancement (AI layer on top of rule-based scoring from Sprint 13)

### Day 7–8: AI Chatbot Copilot
- [ ] **T3.1** Create AI chatbot mode for conversation flows (beyond keyword-matching: LLM-powered responses)
- [ ] **T3.2** Build knowledge base (admin uploads FAQs, product docs → vectorized for RAG retrieval)
- [ ] **T3.3** Implement RAG pipeline (incoming question → vector search → relevant context → LLM generates answer)
- [ ] **T3.4** Add human handoff trigger (AI detects intent to speak with agent → auto-assign + notify)
- [ ] **T3.5** Create AI confidence threshold (if confidence < 70% → don't auto-reply, route to agent)
- [ ] **T3.6** Build chatbot analytics (auto-resolved %, handoff %, avg satisfaction, top unanswered questions)

### Day 9–10: Sentiment Analysis + Email Intelligence
- [ ] **T4.1** Create sentiment analyzer (per-message: positive/neutral/negative + score, per-conversation: overall trend)
- [ ] **T4.2** Build sentiment alerts (negative sentiment spike → notify agent/manager)
- [ ] **T4.3** Create email subject line optimizer (AI suggests 3 high-open-rate subject line alternatives)
- [ ] **T4.4** Build email body generator (given context: contact, deal, purpose → draft professional email)
- [ ] **T4.5** Add meeting notes summarizer (paste/record meeting notes → AI extracts: action items, decisions, follow-ups)

### Day 11–12: Automation Templates + AI Workflows
- [ ] **T5.1** Create automation template library (pre-built workflow templates for common use cases)
- [ ] **T5.2** Build 12 templates: welcome sequence, lead nurture, deal follow-up, re-engagement, birthday/anniversary, abandoned inquiry, CSAT follow-up, upsell trigger, referral request, renewal reminder, escalation chain, win-back campaign
- [ ] **T5.3** Create template marketplace UI (browse, preview, one-click install with customization wizard)
- [ ] **T5.4** Build AI workflow suggestions (analyze CRM data → suggest automations that would improve metrics)
- [ ] **T5.5** Create natural language automation builder ("When a lead fills out the contact form, send them a WhatsApp welcome and assign to sales team" → auto-generate workflow)

### Day 13–14: Testing + Phase 3 Polish
- [ ] **T6.1** Write smart reply suggestion test (conversation context → 3 relevant replies generated)
- [ ] **T6.2** Write deal prediction test (deal attributes → score within expected range)
- [ ] **T6.3** Write RAG chatbot test (FAQ question → correct answer from knowledge base)
- [ ] **T6.4** Write sentiment analysis test (negative message → flagged correctly)
- [ ] **T6.5** Write automation template install test (template selected → workflow created with correct config)
- [ ] **T6.6** Write AI cost tracking test (API calls → tokens counted → cost estimated per org)
- [ ] **T6.7** Tenant isolation: AI features scoped by org, knowledge bases isolated

---

## 🔧 Detailed Implementation Guide

### T1.1–T1.2: AI Provider Abstraction

```prisma
model AIUsageLog {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid

  feature     String   @db.VarChar(50)           // 'smart_reply', 'deal_prediction', 'chatbot', etc.
  provider    String   @db.VarChar(20)           // 'openai', 'anthropic'
  model       String   @db.VarChar(40)           // 'gpt-4o-mini'
  
  promptTokens   Int   @map("prompt_tokens")
  completionTokens Int @map("completion_tokens")
  totalTokens    Int   @map("total_tokens")
  estimatedCost  Float @map("estimated_cost")     // USD

  latencyMs      Int?  @map("latency_ms")
  success        Boolean @default(true)

  userId      String?  @map("user_id") @db.Uuid
  createdAt   DateTime @default(now()) @map("created_at")

  organization Organization @relation(fields: [orgId], references: [id])

  @@index([orgId, feature, createdAt])
  @@map("ai_usage_logs")
}

model KnowledgeBase {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  orgId       String   @map("org_id") @db.Uuid

  name        String   @db.VarChar(100)
  description String?  @db.Text

  createdById String   @map("created_by_id") @db.Uuid
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  organization Organization    @relation(fields: [orgId], references: [id])
  articles     KBArticle[]

  @@index([orgId])
  @@map("knowledge_bases")
}

model KBArticle {
  id              String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  knowledgeBaseId String   @map("knowledge_base_id") @db.Uuid

  title           String   @db.VarChar(200)
  content         String   @db.Text
  
  // Vector embedding for RAG
  embedding       Float[]  @db.DoublePrecision   // pgvector stores as vector(1536)
  chunkIndex      Int      @default(0) @map("chunk_index")  // For chunked long docs
  
  sourceType      String?  @map("source_type") @db.VarChar(20) // 'manual', 'url', 'file'
  sourceUrl       String?  @map("source_url") @db.Text

  createdAt       DateTime @default(now()) @map("created_at")
  updatedAt       DateTime @updatedAt @map("updated_at")

  knowledgeBase   KnowledgeBase @relation(fields: [knowledgeBaseId], references: [id], onDelete: Cascade)

  @@index([knowledgeBaseId])
  @@map("kb_articles")
}

model AutomationTemplate {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  
  name        String   @db.VarChar(100)
  description String   @db.Text
  category    String   @db.VarChar(50)       // 'lead_nurture', 'sales', 'support', 'marketing'
  icon        String?  @db.VarChar(50)

  // Workflow definition (same JSON format as Sprint 07 workflows)
  triggerConfig   Json @map("trigger_config") @db.JsonB
  conditionConfig Json @map("condition_config") @db.JsonB
  actionConfig    Json @map("action_config") @db.JsonB

  // Template variables (user fills in during install)
  variables   Json     @db.JsonB
  // [{ "key": "welcome_template", "label": "WhatsApp Welcome Template", "type": "wa_template" },
  //  { "key": "assign_to", "label": "Assign to User", "type": "user" },
  //  { "key": "delay_days", "label": "Follow-up Delay (days)", "type": "number", "default": 3 }]

  installCount Int    @default(0) @map("install_count")
  isSystem     Boolean @default(true) @map("is_system")  // System templates vs user-created

  createdAt   DateTime @default(now()) @map("created_at")

  @@map("automation_templates")
}
```

---

### T1.1–T1.3: AI Service Core

```typescript
// apps/api/src/modules/ai/ai-provider.interface.ts

export interface AIProvider {
  chat(messages: ChatMessage[], options?: AIOptions): Promise<AIResponse>;
  embed(text: string): Promise<number[]>;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface AIOptions {
  model?: string;          // Override default model
  temperature?: number;    // 0–2
  maxTokens?: number;
  responseFormat?: 'text' | 'json';
}

export interface AIResponse {
  content: string;
  promptTokens: number;
  completionTokens: number;
  model: string;
}

// apps/api/src/modules/ai/providers/openai.provider.ts

@Injectable()
export class OpenAIProvider implements AIProvider {
  private client: OpenAI;

  constructor(private readonly config: ConfigService) {
    this.client = new OpenAI({ apiKey: config.get('OPENAI_API_KEY') });
  }

  async chat(messages: ChatMessage[], options: AIOptions = {}): Promise<AIResponse> {
    const model = options.model || 'gpt-4o-mini';
    const start = Date.now();

    const response = await this.client.chat.completions.create({
      model,
      messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 500,
      response_format: options.responseFormat === 'json' ? { type: 'json_object' } : undefined,
    });

    return {
      content: response.choices[0]?.message?.content || '',
      promptTokens: response.usage?.prompt_tokens || 0,
      completionTokens: response.usage?.completion_tokens || 0,
      model,
    };
  }

  async embed(text: string): Promise<number[]> {
    const response = await this.client.embeddings.create({
      model: 'text-embedding-3-small',
      input: text,
    });
    return response.data[0].embedding;
  }
}

// apps/api/src/modules/ai/ai.service.ts

@Injectable()
export class AIService {
  private readonly costPerMToken: Record<string, { prompt: number; completion: number }> = {
    'gpt-4o-mini': { prompt: 0.15, completion: 0.60 },
    'gpt-4o': { prompt: 2.50, completion: 10.00 },
    'text-embedding-3-small': { prompt: 0.02, completion: 0 },
  };

  constructor(
    @Inject('AI_PROVIDER') private readonly provider: AIProvider,
    private readonly prisma: PrismaService,
  ) {}

  async chat(orgId: string, feature: string, messages: ChatMessage[], options?: AIOptions, userId?: string): Promise<string> {
    // Rate limit check
    await this.checkRateLimit(orgId);

    const start = Date.now();
    const result = await this.provider.chat(messages, options);
    const latencyMs = Date.now() - start;

    // Log usage
    const cost = this.estimateCost(result.model, result.promptTokens, result.completionTokens);
    await this.prisma.aIUsageLog.create({
      data: {
        orgId, feature, provider: 'openai', model: result.model,
        promptTokens: result.promptTokens, completionTokens: result.completionTokens,
        totalTokens: result.promptTokens + result.completionTokens,
        estimatedCost: cost, latencyMs, userId,
      },
    });

    return result.content;
  }

  async embed(orgId: string, text: string): Promise<number[]> {
    return this.provider.embed(text);
  }

  // Get org's AI usage stats
  async getUsageStats(orgId: string, startDate: Date, endDate: Date) {
    const stats = await this.prisma.aIUsageLog.groupBy({
      by: ['feature'],
      where: { orgId, createdAt: { gte: startDate, lte: endDate } },
      _sum: { totalTokens: true, estimatedCost: true },
      _count: true,
    });
    return stats;
  }

  private estimateCost(model: string, promptTokens: number, completionTokens: number): number {
    const rates = this.costPerMToken[model] || { prompt: 0.15, completion: 0.60 };
    return (promptTokens * rates.prompt + completionTokens * rates.completion) / 1_000_000;
  }

  private async checkRateLimit(orgId: string) {
    const oneMinuteAgo = new Date(Date.now() - 60000);
    const recentCalls = await this.prisma.aIUsageLog.count({
      where: { orgId, createdAt: { gte: oneMinuteAgo } },
    });
    if (recentCalls > 60) throw new Error('AI rate limit exceeded. Try again shortly.');
  }
}
```

---

### T1.4–T1.7: Smart Reply & Conversation Intelligence

```typescript
// apps/api/src/modules/ai/services/smart-reply.service.ts

@Injectable()
export class SmartReplyService {
  constructor(private readonly ai: AIService) {}

  // Generate 3 reply suggestions for a conversation
  async suggestReplies(orgId: string, conversationId: string, recentMessages: any[]): Promise<string[]> {
    const context = recentMessages.slice(-10).map(m =>
      `[${m.direction === 'INBOUND' ? 'Customer' : 'Agent'}]: ${m.textBody}`
    ).join('\n');

    const response = await this.ai.chat(orgId, 'smart_reply', [
      {
        role: 'system',
        content: `You are a helpful CRM assistant. Based on the conversation below, suggest exactly 3 short reply options the agent could send. Each reply should be:
1. Professional and helpful
2. Between 1-3 sentences
3. Different in approach (one direct answer, one asking clarifying question, one offering next step)

Return as JSON: { "replies": ["reply1", "reply2", "reply3"] }`
      },
      { role: 'user', content: `Conversation:\n${context}\n\nSuggest 3 replies:` }
    ], { responseFormat: 'json', temperature: 0.8 });

    const parsed = JSON.parse(response);
    return parsed.replies || [];
  }

  // Adjust reply tone
  async adjustTone(orgId: string, originalText: string, tone: 'formal' | 'friendly' | 'concise'): Promise<string> {
    const toneInstructions: Record<string, string> = {
      formal: 'Rewrite in a professional, formal business tone. Use complete sentences and courteous language.',
      friendly: 'Rewrite in a warm, friendly, conversational tone. Use casual language while remaining professional.',
      concise: 'Rewrite to be as brief as possible. Keep only essential information. Maximum 2 sentences.',
    };

    return this.ai.chat(orgId, 'tone_adjust', [
      { role: 'system', content: toneInstructions[tone] },
      { role: 'user', content: originalText },
    ], { temperature: 0.5, maxTokens: 300 });
  }

  // Summarize long conversation
  async summarize(orgId: string, messages: any[]): Promise<string> {
    const transcript = messages.map(m =>
      `[${m.direction === 'INBOUND' ? 'Customer' : 'Agent'}] (${m.createdAt}): ${m.textBody}`
    ).join('\n');

    return this.ai.chat(orgId, 'summarize', [
      {
        role: 'system',
        content: 'Summarize this customer conversation into 3-5 bullet points. Focus on: what the customer wants, key decisions made, and any pending action items.'
      },
      { role: 'user', content: transcript },
    ], { temperature: 0.3, maxTokens: 400 });
  }

  // Translate message
  async translate(orgId: string, text: string, targetLang: string): Promise<{ translated: string; detectedLang: string }> {
    const response = await this.ai.chat(orgId, 'translate', [
      {
        role: 'system',
        content: `Detect the language and translate to ${targetLang}. Return JSON: { "translated": "...", "detectedLang": "..." }`
      },
      { role: 'user', content: text },
    ], { responseFormat: 'json', temperature: 0.1 });

    return JSON.parse(response);
  }
}
```

---

### T2.1–T2.5: Predictive Intelligence

```typescript
// apps/api/src/modules/ai/services/predictive.service.ts

@Injectable()
export class PredictiveService {
  constructor(
    private readonly ai: AIService,
    private readonly prisma: PrismaService,
  ) {}

  // Deal win probability
  async predictDealWin(orgId: string, dealId: string): Promise<{ probability: number; factors: any[]; recommendation: string }> {
    const deal = await this.prisma.deal.findFirst({
      where: { id: dealId, orgId },
      include: { contact: true, stage: true, pipeline: true, activities: { take: 10, orderBy: { createdAt: 'desc' } } },
    });
    if (!deal) throw new Error('Deal not found');

    // Gather historical context
    const [wonDeals, lostDeals] = await Promise.all([
      this.prisma.deal.findMany({ where: { orgId, status: 'WON', pipeline: { id: deal.pipelineId } }, take: 50, select: { value: true, createdAt: true, closedAt: true, stageId: true } }),
      this.prisma.deal.findMany({ where: { orgId, status: 'LOST', pipeline: { id: deal.pipelineId } }, take: 50, select: { value: true, createdAt: true, closedAt: true, stageId: true } }),
    ]);

    const avgWonCycle = this.avgDays(wonDeals);
    const avgLostCycle = this.avgDays(lostDeals);
    const dealAge = Math.floor((Date.now() - deal.createdAt.getTime()) / 86400000);
    const activityCount = deal.activities.length;
    const lastActivity = deal.activities[0]?.createdAt;
    const daysSinceActivity = lastActivity ? Math.floor((Date.now() - lastActivity.getTime()) / 86400000) : 999;

    const response = await this.ai.chat(orgId, 'deal_prediction', [
      {
        role: 'system',
        content: `You are a sales analytics AI. Analyze this deal and predict win probability (0-100).

Consider these factors:
- Deal stage position in pipeline
- Deal age vs historical average close time
- Recent activity frequency
- Deal value vs historical average
- Contact engagement level

Return JSON: { "probability": number, "factors": [{"name": "...", "impact": "positive|negative|neutral", "detail": "..."}], "recommendation": "one actionable sentence" }`
      },
      {
        role: 'user',
        content: `Deal: "${deal.title}"
Value: ${deal.value}
Stage: ${deal.stage.name} (position ${deal.stage.sortOrder} in pipeline)
Age: ${dealAge} days
Activities in last 30 days: ${activityCount}
Days since last activity: ${daysSinceActivity}
Contact: ${deal.contact?.firstName} ${deal.contact?.lastName}, Score: ${deal.contact?.leadScore}
Historical avg won cycle: ${avgWonCycle} days
Historical avg lost cycle: ${avgLostCycle} days
Won deals in pipeline: ${wonDeals.length}, Lost: ${lostDeals.length}`
      }
    ], { responseFormat: 'json', temperature: 0.3 });

    return JSON.parse(response);
  }

  // Next best action
  async getNextBestAction(orgId: string, contactId: string): Promise<{ action: string; channel: string; reason: string; urgency: string }> {
    const contact = await this.prisma.contact.findFirst({
      where: { id: contactId, orgId },
      include: {
        deals: { include: { stage: true }, take: 3, orderBy: { updatedAt: 'desc' } },
        activities: { take: 5, orderBy: { createdAt: 'desc' } },
        identities: true,
      },
    });
    if (!contact) throw new Error('Contact not found');

    const lastActivity = contact.activities[0];
    const daysSinceTouch = lastActivity ? Math.floor((Date.now() - lastActivity.createdAt.getTime()) / 86400000) : 999;
    const channels = contact.identities.map(i => i.channel);
    const activeDeal = contact.deals.find(d => d.status === 'OPEN');

    const response = await this.ai.chat(orgId, 'next_action', [
      {
        role: 'system',
        content: `You are a CRM advisor. Given the contact's current state, recommend the single best next action.

Return JSON: { "action": "call|email|whatsapp|meeting|proposal|follow_up", "channel": "preferred channel", "reason": "why this action", "urgency": "high|medium|low" }`
      },
      {
        role: 'user',
        content: `Contact: ${contact.firstName} ${contact.lastName}
Lead score: ${contact.leadScore} (${contact.leadGrade})
Days since last touch: ${daysSinceTouch}
Available channels: ${channels.join(', ')}
Active deal: ${activeDeal ? `"${activeDeal.title}" at stage "${activeDeal.stage.name}"` : 'None'}
Last 5 activities: ${contact.activities.map(a => `${a.type}: ${a.title} (${Math.floor((Date.now() - a.createdAt.getTime()) / 86400000)}d ago)`).join(', ')}`
      }
    ], { responseFormat: 'json', temperature: 0.4 });

    return JSON.parse(response);
  }

  // Churn risk detection
  async detectChurnRisk(orgId: string): Promise<any[]> {
    // Find contacts with declining engagement
    const atRisk: any[] = await this.prisma.$queryRaw`
      SELECT c.id, c.first_name, c.last_name, c.lead_score, c.lead_grade,
        c.score_updated_at,
        (SELECT MAX(a.created_at) FROM activities a WHERE a.contact_id = c.id) as last_activity,
        (SELECT COUNT(*) FROM deals d WHERE d.contact_id = c.id AND d.status = 'OPEN') as open_deals,
        (SELECT SUM(d.value) FROM deals d WHERE d.contact_id = c.id AND d.status = 'OPEN') as pipeline_value
      FROM contacts c
      WHERE c.org_id = ${orgId}::uuid
        AND c.deleted_at IS NULL
        AND c.contact_type = 'CUSTOMER'
        AND (
          c.lead_score < 20
          OR c.score_updated_at < NOW() - INTERVAL '30 days'
          OR NOT EXISTS (SELECT 1 FROM activities a WHERE a.contact_id = c.id AND a.created_at > NOW() - INTERVAL '30 days')
        )
      ORDER BY COALESCE(
        (SELECT SUM(d.value) FROM deals d WHERE d.contact_id = c.id AND d.status = 'OPEN'), 0
      ) DESC
      LIMIT 20
    `;

    return atRisk.map(c => ({
      contactId: c.id,
      name: `${c.first_name} ${c.last_name}`,
      leadScore: c.lead_score,
      grade: c.lead_grade,
      lastActivity: c.last_activity,
      openDeals: Number(c.open_deals),
      pipelineValue: Number(c.pipeline_value || 0),
      riskLevel: c.lead_score < 10 ? 'HIGH' : c.lead_score < 20 ? 'MEDIUM' : 'LOW',
    }));
  }

  private avgDays(deals: any[]): number {
    const withClose = deals.filter(d => d.closedAt);
    if (!withClose.length) return 30;
    return Math.round(withClose.reduce((s, d) => s + (d.closedAt.getTime() - d.createdAt.getTime()) / 86400000, 0) / withClose.length);
  }
}
```

---

### T3.1–T3.5: AI Chatbot with RAG

```typescript
// apps/api/src/modules/ai/services/ai-chatbot.service.ts

@Injectable()
export class AIChatbotService {
  constructor(
    private readonly ai: AIService,
    private readonly prisma: PrismaService,
  ) {}

  // Process incoming message with AI chatbot
  async processMessage(orgId: string, conversationId: string, messageText: string): Promise<{ reply: string | null; confidence: number; handoff: boolean }> {
    // 1. Search knowledge base for relevant context
    const kbContext = await this.searchKnowledgeBase(orgId, messageText);

    // 2. Get conversation history for context
    const history = await this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { direction: true, textBody: true },
    });

    const chatHistory = history.reverse().map(m => ({
      role: m.direction === 'INBOUND' ? 'user' as const : 'assistant' as const,
      content: m.textBody || '',
    }));

    // 3. Generate response
    const systemPrompt = `You are a helpful customer support AI assistant. Answer the customer's question using ONLY the information provided in the knowledge base context below. If the context doesn't contain enough information to answer confidently, respond with exactly: "HANDOFF:I need to connect you with a team member who can help with this."

Knowledge Base Context:
${kbContext || 'No relevant articles found.'}

Rules:
- Be concise and helpful
- Don't make up information not in the context
- If it's a complex issue, billing dispute, or the customer sounds frustrated, trigger handoff
- End with a JSON confidence score on a new line: {"confidence": 0-100}`;

    const response = await this.ai.chat(orgId, 'chatbot', [
      { role: 'system', content: systemPrompt },
      ...chatHistory,
      { role: 'user', content: messageText },
    ], { temperature: 0.3, maxTokens: 500 });

    // Parse confidence
    const confidenceMatch = response.match(/\{"confidence":\s*(\d+)\}/);
    const confidence = confidenceMatch ? parseInt(confidenceMatch[1]) : 50;
    const cleanReply = response.replace(/\{"confidence":\s*\d+\}/, '').trim();

    // Check for handoff trigger
    const needsHandoff = cleanReply.startsWith('HANDOFF:') || confidence < 70;

    if (needsHandoff) {
      return { reply: null, confidence, handoff: true };
    }

    return { reply: cleanReply, confidence, handoff: false };
  }

  // RAG: Search knowledge base using vector similarity
  private async searchKnowledgeBase(orgId: string, query: string, topK = 3): Promise<string> {
    const embedding = await this.ai.embed(orgId, query);

    // pgvector cosine similarity search
    const results: any[] = await this.prisma.$queryRaw`
      SELECT ka.title, ka.content,
        1 - (ka.embedding <=> ${embedding}::vector) as similarity
      FROM kb_articles ka
      JOIN knowledge_bases kb ON ka.knowledge_base_id = kb.id
      WHERE kb.org_id = ${orgId}::uuid
      ORDER BY ka.embedding <=> ${embedding}::vector
      LIMIT ${topK}
    `;

    if (!results.length) return '';

    return results
      .filter(r => r.similarity > 0.7) // Only relevant results
      .map(r => `### ${r.title}\n${r.content}`)
      .join('\n\n---\n\n');
  }

  // Index a knowledge base article
  async indexArticle(orgId: string, knowledgeBaseId: string, title: string, content: string) {
    // Chunk long content (max 1000 chars per chunk)
    const chunks = this.chunkText(content, 1000);

    for (let i = 0; i < chunks.length; i++) {
      const chunkText = `${title}\n\n${chunks[i]}`;
      const embedding = await this.ai.embed(orgId, chunkText);

      await this.prisma.kBArticle.create({
        data: { knowledgeBaseId, title, content: chunks[i], embedding, chunkIndex: i },
      });
    }
  }

  private chunkText(text: string, maxLen: number): string[] {
    const chunks: string[] = [];
    const paragraphs = text.split('\n\n');
    let current = '';
    for (const p of paragraphs) {
      if ((current + p).length > maxLen && current) {
        chunks.push(current.trim());
        current = p;
      } else {
        current += '\n\n' + p;
      }
    }
    if (current.trim()) chunks.push(current.trim());
    return chunks;
  }
}
```

---

### T4.1–T4.2: Sentiment Analysis

```typescript
// apps/api/src/modules/ai/services/sentiment.service.ts

@Injectable()
export class SentimentService {
  constructor(
    private readonly ai: AIService,
    private readonly events: EventEmitter2,
  ) {}

  async analyze(orgId: string, text: string): Promise<{ sentiment: string; score: number; keywords: string[] }> {
    const response = await this.ai.chat(orgId, 'sentiment', [
      {
        role: 'system',
        content: `Analyze the sentiment. Return JSON: { "sentiment": "positive|neutral|negative", "score": -1.0 to 1.0, "keywords": ["key emotional words"] }`
      },
      { role: 'user', content: text },
    ], { responseFormat: 'json', temperature: 0.1, maxTokens: 100, model: 'gpt-4o-mini' });

    const result = JSON.parse(response);

    // Alert on negative sentiment
    if (result.score < -0.5) {
      this.events.emit('sentiment.negative_alert', { orgId, text: text.substring(0, 200), score: result.score });
    }

    return result;
  }

  // Batch: analyze conversation overall sentiment
  async analyzeConversation(orgId: string, messages: any[]): Promise<{ overall: string; trend: string; score: number }> {
    const transcript = messages.map(m => `[${m.direction}]: ${m.textBody}`).join('\n');

    const response = await this.ai.chat(orgId, 'sentiment_conversation', [
      {
        role: 'system',
        content: `Analyze overall conversation sentiment. Return JSON: { "overall": "positive|neutral|negative", "trend": "improving|stable|declining", "score": -1.0 to 1.0 }`
      },
      { role: 'user', content: transcript },
    ], { responseFormat: 'json', temperature: 0.1 });

    return JSON.parse(response);
  }
}
```

---

### T5.1–T5.2: Automation Template Library

```typescript
// apps/api/src/modules/ai/data/automation-templates.ts

export const AUTOMATION_TEMPLATES = [
  {
    name: 'Welcome Sequence',
    description: 'Automatically welcome new contacts with a multi-step onboarding sequence across channels',
    category: 'lead_nurture',
    icon: '👋',
    triggerConfig: { event: 'contact.created', conditions: { contactType: 'LEAD' } },
    conditionConfig: { operator: 'AND', conditions: [] },
    actionConfig: [
      { type: 'send_whatsapp', delay: 0, config: { template: '{{welcome_template}}' } },
      { type: 'send_email', delay: 86400, config: { subject: 'Welcome to {{company_name}}!', body: '{{welcome_email_body}}' } },
      { type: 'create_activity', delay: 259200, config: { type: 'TASK', title: 'Follow up with new lead' } },
    ],
    variables: [
      { key: 'welcome_template', label: 'WhatsApp Welcome Template', type: 'wa_template' },
      { key: 'company_name', label: 'Your Company Name', type: 'text' },
      { key: 'welcome_email_body', label: 'Welcome Email Body', type: 'textarea' },
    ],
  },
  {
    name: 'Deal Follow-Up',
    description: 'Automatically follow up when a deal hasn\'t had activity for a configurable number of days',
    category: 'sales',
    icon: '💼',
    triggerConfig: { event: 'time_based', schedule: 'daily', entity: 'deal', conditions: { status: 'OPEN', daysInactive: '{{inactive_days}}' } },
    conditionConfig: { operator: 'AND', conditions: [{ field: 'activities', operator: 'none_in_days', value: '{{inactive_days}}' }] },
    actionConfig: [
      { type: 'create_activity', config: { type: 'TASK', title: 'Follow up: {{deal.title}}' } },
      { type: 'send_notification', config: { message: 'Deal "{{deal.title}}" has been inactive for {{inactive_days}} days' } },
    ],
    variables: [
      { key: 'inactive_days', label: 'Days of inactivity before alert', type: 'number', default: 5 },
    ],
  },
  {
    name: 'Lead Nurture Drip',
    description: 'Multi-step nurture sequence for leads: educational content → case study → meeting invite',
    category: 'lead_nurture',
    icon: '🌱',
    triggerConfig: { event: 'contact.tag_added', conditions: { tag: '{{trigger_tag}}' } },
    conditionConfig: { operator: 'AND', conditions: [] },
    actionConfig: [
      { type: 'send_email', delay: 0, config: { subject: '{{email_1_subject}}', body: '{{email_1_body}}' } },
      { type: 'send_email', delay: 259200, config: { subject: '{{email_2_subject}}', body: '{{email_2_body}}' } },
      { type: 'send_whatsapp', delay: 604800, config: { template: '{{meeting_template}}' } },
    ],
    variables: [
      { key: 'trigger_tag', label: 'Tag that starts the sequence', type: 'text', default: 'nurture' },
      { key: 'email_1_subject', label: 'Email 1 Subject', type: 'text' },
      { key: 'email_1_body', label: 'Email 1 Body', type: 'textarea' },
      { key: 'email_2_subject', label: 'Email 2 Subject', type: 'text' },
      { key: 'email_2_body', label: 'Email 2 Body', type: 'textarea' },
      { key: 'meeting_template', label: 'WhatsApp Meeting Invite Template', type: 'wa_template' },
    ],
  },
  {
    name: 'Re-Engagement Campaign',
    description: 'Automatically reach out to inactive contacts to re-engage them',
    category: 'marketing', icon: '🔄',
    triggerConfig: { event: 'time_based', schedule: 'weekly', entity: 'contact', conditions: { daysInactive: '{{inactive_days}}' } },
    conditionConfig: { operator: 'AND', conditions: [{ field: 'contactType', operator: 'equals', value: 'CUSTOMER' }] },
    actionConfig: [
      { type: 'send_whatsapp', config: { template: '{{reengagement_template}}' } },
      { type: 'add_tag', config: { tag: 're-engaged' } },
    ],
    variables: [
      { key: 'inactive_days', label: 'Days inactive before trigger', type: 'number', default: 30 },
      { key: 'reengagement_template', label: 'WhatsApp Re-engagement Template', type: 'wa_template' },
    ],
  },
  {
    name: 'CSAT Follow-Up',
    description: 'Follow up with unhappy customers after a poor CSAT rating',
    category: 'support', icon: '⭐',
    triggerConfig: { event: 'csat.submitted', conditions: { rating: { lt: 3 } } },
    conditionConfig: { operator: 'AND', conditions: [] },
    actionConfig: [
      { type: 'send_notification', config: { to: '{{escalation_user}}', message: 'Low CSAT ({{csat.rating}}/5) from {{contact.firstName}}' } },
      { type: 'create_activity', config: { type: 'TASK', title: 'CSAT recovery: {{contact.firstName}} ({{csat.rating}}/5)', assignTo: '{{escalation_user}}' } },
    ],
    variables: [
      { key: 'escalation_user', label: 'Escalate to (user)', type: 'user' },
    ],
  },
  {
    name: 'Birthday Greeting',
    description: 'Send personalized birthday greetings via WhatsApp',
    category: 'marketing', icon: '🎂',
    triggerConfig: { event: 'time_based', schedule: 'daily', entity: 'contact', conditions: { field: 'dateOfBirth', matchesDay: true } },
    conditionConfig: { operator: 'AND', conditions: [{ field: 'channel', operator: 'subscribed', value: 'WHATSAPP' }] },
    actionConfig: [
      { type: 'send_whatsapp', config: { template: '{{birthday_template}}' } },
    ],
    variables: [
      { key: 'birthday_template', label: 'Birthday WhatsApp Template', type: 'wa_template' },
    ],
  },
  {
    name: 'Abandoned Inquiry',
    description: 'Follow up when a social inquiry gets no response within configured hours',
    category: 'support', icon: '⏰',
    triggerConfig: { event: 'time_based', schedule: 'hourly', entity: 'conversation', conditions: { status: 'OPEN', noReplyHours: '{{hours}}' } },
    conditionConfig: { operator: 'AND', conditions: [] },
    actionConfig: [
      { type: 'assign_conversation', config: { strategy: 'round_robin' } },
      { type: 'send_notification', config: { message: 'Unresolved inquiry from {{contact.firstName}} — {{hours}}h without reply' } },
    ],
    variables: [
      { key: 'hours', label: 'Hours without reply', type: 'number', default: 2 },
    ],
  },
  {
    name: 'Upsell Trigger',
    description: 'When a deal is won, schedule an upsell check-in after configured days',
    category: 'sales', icon: '📈',
    triggerConfig: { event: 'deal.status_changed', conditions: { newStatus: 'WON' } },
    conditionConfig: { operator: 'AND', conditions: [] },
    actionConfig: [
      { type: 'create_activity', delay: '{{upsell_delay_days}}', config: { type: 'TASK', title: 'Upsell check-in: {{deal.title}}' } },
      { type: 'add_tag', delay: '{{upsell_delay_days}}', config: { tag: 'upsell-candidate' } },
    ],
    variables: [
      { key: 'upsell_delay_days', label: 'Days after win to check in', type: 'number', default: 30 },
    ],
  },
  {
    name: 'Referral Request',
    description: 'Ask satisfied customers for referrals after a successful deal',
    category: 'marketing', icon: '🤝',
    triggerConfig: { event: 'csat.submitted', conditions: { rating: { gte: 4 } } },
    conditionConfig: { operator: 'AND', conditions: [] },
    actionConfig: [
      { type: 'send_whatsapp', delay: 86400, config: { template: '{{referral_template}}' } },
    ],
    variables: [
      { key: 'referral_template', label: 'Referral Request Template', type: 'wa_template' },
    ],
  },
  {
    name: 'Renewal Reminder',
    description: 'Remind team and customer before contract/subscription renewal date',
    category: 'sales', icon: '🔔',
    triggerConfig: { event: 'time_based', schedule: 'daily', entity: 'deal', conditions: { customField: 'renewalDate', daysBefore: '{{days_before}}' } },
    conditionConfig: { operator: 'AND', conditions: [] },
    actionConfig: [
      { type: 'send_notification', config: { message: 'Renewal in {{days_before}} days: {{deal.title}}' } },
      { type: 'create_activity', config: { type: 'TASK', title: 'Renewal prep: {{deal.title}}' } },
      { type: 'send_whatsapp', config: { template: '{{renewal_template}}' } },
    ],
    variables: [
      { key: 'days_before', label: 'Days before renewal to trigger', type: 'number', default: 14 },
      { key: 'renewal_template', label: 'Renewal Reminder Template', type: 'wa_template' },
    ],
  },
  {
    name: 'Escalation Chain',
    description: 'Multi-level escalation when conversations aren\'t resolved within SLA',
    category: 'support', icon: '🚨',
    triggerConfig: { event: 'time_based', schedule: 'every_15min', entity: 'conversation', conditions: { status: 'OPEN' } },
    conditionConfig: { operator: 'AND', conditions: [] },
    actionConfig: [
      { type: 'send_notification', delay: '{{level1_hours}}', config: { to: '{{level1_user}}', message: 'L1 Escalation: {{conversation.id}}' } },
      { type: 'send_notification', delay: '{{level2_hours}}', config: { to: '{{level2_user}}', message: 'L2 Escalation: {{conversation.id}}' } },
    ],
    variables: [
      { key: 'level1_hours', label: 'Hours before L1 escalation', type: 'number', default: 2 },
      { key: 'level1_user', label: 'L1 Escalation (Team Lead)', type: 'user' },
      { key: 'level2_hours', label: 'Hours before L2 escalation', type: 'number', default: 4 },
      { key: 'level2_user', label: 'L2 Escalation (Manager)', type: 'user' },
    ],
  },
  {
    name: 'Win-Back Campaign',
    description: 'Reach out to lost deals with a special offer after a cooling-off period',
    category: 'sales', icon: '🏆',
    triggerConfig: { event: 'deal.status_changed', conditions: { newStatus: 'LOST' } },
    conditionConfig: { operator: 'AND', conditions: [] },
    actionConfig: [
      { type: 'add_tag', config: { tag: 'lost-deal' } },
      { type: 'send_whatsapp', delay: '{{winback_delay_days}}', config: { template: '{{winback_template}}' } },
      { type: 'create_activity', delay: '{{winback_delay_days}}', config: { type: 'TASK', title: 'Win-back outreach: {{contact.firstName}}' } },
    ],
    variables: [
      { key: 'winback_delay_days', label: 'Days after loss to reach out', type: 'number', default: 30 },
      { key: 'winback_template', label: 'Win-Back Offer Template', type: 'wa_template' },
    ],
  },
];
```

---

### T5.5: Natural Language Workflow Builder

```typescript
// apps/api/src/modules/ai/services/nl-workflow.service.ts

@Injectable()
export class NLWorkflowService {
  constructor(private readonly ai: AIService) {}

  // Convert natural language to workflow config
  async generateWorkflow(orgId: string, description: string): Promise<any> {
    const response = await this.ai.chat(orgId, 'nl_workflow', [
      {
        role: 'system',
        content: `You are a CRM workflow generator. Convert the user's natural language description into a structured workflow configuration.

Available triggers: contact.created, contact.updated, deal.created, deal.status_changed, deal.stage_changed, wa_message_received, ig_dm_received, fb_message_received, email_received, form_submitted, csat.submitted, time_based
Available actions: send_whatsapp (needs template), send_email (needs subject, body), send_ig_dm, send_fb_message, create_activity, update_field, assign_owner, add_tag, move_deal_stage, send_notification, create_deal, assign_conversation
Available condition operators: equals, not_equals, contains, greater_than, less_than, is_empty, is_not_empty, changed_to

Return JSON:
{
  "name": "workflow name",
  "trigger": { "event": "...", "conditions": {} },
  "conditions": { "operator": "AND|OR", "conditions": [{ "field": "...", "operator": "...", "value": "..." }] },
  "actions": [{ "type": "...", "delay": 0, "config": {} }]
}`
      },
      { role: 'user', content: description },
    ], { responseFormat: 'json', temperature: 0.3, model: 'gpt-4o' }); // Use GPT-4o for complex structure

    return JSON.parse(response);
  }
}
```

---

### Frontend Structure

```
apps/web/src/app/(dashboard)/
├── contacts/[id]/components/
│   ├── ai-suggestions-panel.tsx          # Smart replies + next-best-action
│   └── deal-prediction-badge.tsx         # Win probability on deal card
├── inbox/components/
│   ├── smart-reply-bar.tsx              # 3 suggestion chips above composer
│   ├── tone-selector.tsx                # Formal / Friendly / Concise toggle
│   ├── translate-button.tsx             # Auto-translate toggle
│   └── conversation-summary.tsx         # AI summary panel
├── deals/[id]/components/
│   └── win-probability.tsx              # Probability meter + factors + recommendation
├── settings/
│   ├── ai/
│   │   ├── page.tsx                     # AI settings (provider, model, limits)
│   │   └── usage/
│   │       └── page.tsx                 # AI usage stats, cost breakdown
│   ├── knowledge-base/
│   │   ├── page.tsx                     # KB list
│   │   ├── new/
│   │   │   └── page.tsx                 # Create KB + add articles
│   │   └── [id]/
│   │       └── page.tsx                 # Article list + add/edit/import
│   └── automation-templates/
│       └── page.tsx                     # Template marketplace
├── dashboard/components/widgets/
│   ├── churn-risk-widget.tsx            # At-risk customers list
│   └── ai-insights-widget.tsx           # AI-generated metric insights
```

#### Smart Reply + Prediction UI

```
┌─ Inbox Conversation ──────────────────────────────────────────────┐
│  ┌─ Customer: Amit Shah (📸 Instagram DM) ─────────────────────┐ │
│  │                                                               │ │
│  │  [Customer]: Hi, I'm interested in your enterprise plan.     │ │
│  │              What's the pricing for 50 users?                │ │
│  │                                                               │ │
│  │  [You]: Let me check that for you! Our enterprise plan...    │ │
│  │                                                               │ │
│  │  [Customer]: Also, do you offer custom integrations?         │ │
│  │──────────────────────────────────────────────────────────────│ │
│  │                                                               │ │
│  │  💡 Smart Replies:                                           │ │
│  │  ┌──────────────────────────────────────────────────────────┐│ │
│  │  │ ✨ "Yes! We offer custom API integrations. I can        ││ │
│  │  │    schedule a call to discuss your specific needs."      ││ │
│  │  ├──────────────────────────────────────────────────────────┤│ │
│  │  │ 🤔 "Could you tell me more about which systems you'd   ││ │
│  │  │    like to integrate? That'll help me give specifics."   ││ │
│  │  ├──────────────────────────────────────────────────────────┤│ │
│  │  │ 📅 "Absolutely! Let me set up a technical demo where   ││ │
│  │  │    our team can walk through integration options."       ││ │
│  │  └──────────────────────────────────────────────────────────┘│ │
│  │  Tone: [Formal] [Friendly✓] [Concise]   🌐 Translate       │ │
│  │                                                               │ │
│  │  [Type your message...]                        [📎] [Send ➤] │ │
│  └───────────────────────────────────────────────────────────────┘ │
│                                                                     │
│  ┌─ Side Panel ───────────────────────────┐                        │
│  │  🎯 Next Best Action                   │                        │
│  │  📅 Schedule a call — HIGH urgency     │                        │
│  │  "Active interest + enterprise deal    │                        │
│  │   warrants immediate personal touch"   │                        │
│  │                                        │                        │
│  │  📊 Deal: Enterprise — Acme Corp       │                        │
│  │  Win Probability: ████████░░ 78%       │                        │
│  │  ▲ Stage: Qualification → Demo         │                        │
│  │  ▲ Multi-channel engagement            │                        │
│  │  ▼ No meeting scheduled yet            │                        │
│  └────────────────────────────────────────┘                        │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 📦 Extraction Sources

| Task | Source Repo | What to Extract | License | Action |
|:--|:--|:--|:--|:--|
| AI integration | Chatwoot | OpenAI agent bot, reply suggestions pattern | ✅ MIT | Port provider abstraction |
| Knowledge base | Chatwoot | Help center article model | ✅ MIT | Extend with RAG + embeddings |
| Workflow templates | Krayin CRM | Workflow template concept | ✅ MIT | Port template data model |
| Formula engine | EspoCRM | Calculated field expressions | ⚠️ AGPL | **Study: scoring formula patterns** |
| RAG pattern | LangChain (MIT) | Embedding + vector search + LLM chain | ✅ MIT | Port RAG pipeline |

---

## ✅ Sprint 14 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | Smart replies generate 3 relevant suggestions | Open conversation → suggestions appear → click to insert |
| AC2 | Tone adjustment works | Type message → select "Formal" → text rewritten professionally |
| AC3 | Conversation summary accurate | Long thread → click summarize → concise bullet points |
| AC4 | Translation works | Hindi message → auto-detected → English translation shown |
| AC5 | Deal win probability renders | Open deal → probability meter with factors + recommendation |
| AC6 | Next-best-action shows | Contact profile → relevant action recommended with urgency |
| AC7 | Churn risk list populates | Dashboard widget → at-risk customers shown with pipeline value |
| AC8 | AI chatbot answers from KB | Customer asks FAQ → AI replies from knowledge base |
| AC9 | Chatbot handoff works | Complex/low-confidence query → routed to human agent |
| AC10 | Sentiment tags messages | Negative message → tagged with sentiment score |
| AC11 | Templates install correctly | Browse → select → fill variables → workflow created |
| AC12 | NL workflow generates config | Type description → valid workflow JSON generated |
| AC13 | AI usage tracked | Admin → AI usage page → tokens + cost per feature shown |
| AC14 | Tenant isolation | Org A knowledge base invisible to Org B |

---

## 🔗 Module Structure After Sprint 14 (Phase 3 Complete!)

```
apps/api/src/modules/
├── (Phase 1 + Phase 2 + Sprint 13 modules...)
├── ai/
│   ├── ai.module.ts
│   ├── ai-provider.interface.ts
│   ├── providers/
│   │   └── openai.provider.ts              # OpenAI implementation
│   ├── ai.service.ts                       # Core: chat, embed, rate limit, cost tracking
│   ├── ai.controller.ts                    # Smart reply, translate, summarize endpoints
│   ├── services/
│   │   ├── smart-reply.service.ts          # Reply suggestions + tone + summary
│   │   ├── predictive.service.ts           # Deal prediction, next-action, churn risk
│   │   ├── ai-chatbot.service.ts           # RAG-powered chatbot + handoff
│   │   ├── sentiment.service.ts            # Per-message + conversation sentiment
│   │   ├── email-ai.service.ts             # Subject optimizer, email body generator
│   │   └── nl-workflow.service.ts          # Natural language → workflow config
│   ├── knowledge-base.controller.ts        # KB CRUD + article indexing
│   ├── automation-templates.controller.ts  # Template browse + install
│   ├── data/
│   │   └── automation-templates.ts         # 12 pre-built templates
│   └── dto/
│       ├── suggest-replies.dto.ts
│       ├── predict-deal.dto.ts
│       ├── index-article.dto.ts
│       └── generate-workflow.dto.ts
```

---

## 🎓 Phase 3 Completion Summary

| Sprint | Module | Status |
|:--|:--|:--|
| 13 | CRM-Social Bridge | ✅ |
| 14 | Advanced Automation & AI | ✅ |

> **Phase 3 delivers**: Unified 360° contact profiles, cross-channel identity resolution, lead scoring with decay, web-to-lead forms, AI-powered smart replies, deal win probability, next-best-action recommendations, RAG-powered chatbot with human handoff, sentiment analysis, 12 automation templates, and natural language workflow builder.

> **Next Phase**: Phase 4 — Scale & Polish (Sprint 15: API & Marketplace)

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~200 (Chatwoot AI patterns, LangChain RAG) | |
| Lines Written New | ~5000 | |
| MIT Lines | ~200 (Chatwoot + LangChain) | |
| AGPL Lines | 0 (EspoCRM formula studied only) | |
| API Endpoints | ~20 (AI: 8, KB: 5, templates: 4, prediction: 3) | |
| UI Pages | 6 (AI settings, usage, KB editor, template marketplace, chatbot analytics) | |
| AI Features | 8 (smart reply, tone, summary, translate, predict, next-action, chatbot, sentiment) | |

---

> **Next Sprint**: [Sprint_15_API_Marketplace.md](../Phase_4_Scale/Sprint_15_API_Marketplace.md) — Public API, developer portal, third-party integrations, marketplace  
> **Phase 4 begins**: Scale & Polish! 🚀
