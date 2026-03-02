# Sub-Master: AI & Machine Learning

> **Interview Prep - Deep Dive into AI Implementation, Prompt Engineering & BYOK**
> 
> *Parent Document: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*

---

## 📋 Quick Reference

Use this document when asked about:
- AI/ML architecture and implementation
- Prompt engineering and LLM strategies
- BYOK (Bring Your Own Key) design
- AI cost optimization
- Model selection and trade-offs
- AI ethics and safety

---

## 🤖 AI Architecture Overview

### AI Capabilities in Letterstack

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        AI CAPABILITIES                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐             │
│  │  SUMMARIZATION  │  │  CLASSIFICATION │  │  RECOMMENDATION │             │
│  ├─────────────────┤  ├─────────────────┤  ├─────────────────┤             │
│  │ • Quick Read    │  │ • Auto-tagging  │  │ • Personalized  │             │
│  │   summaries     │  │ • Sentiment     │  │   feed          │             │
│  │ • Key takeaways │  │ • Topic detect  │  │ • Job matching  │             │
│  │ • Audio scripts │  │ • Entity extract│  │ • Similar posts │             │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘             │
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐             │
│  │   GENERATION    │  │    MATCHING     │  │   EMBEDDINGS    │             │
│  ├─────────────────┤  ├─────────────────┤  ├─────────────────┤             │
│  │ • AI writing    │  │ • Resume ↔ Job  │  │ • Semantic      │             │
│  │   assistant     │  │ • User ↔ Content│  │   search        │             │
│  │ • Email drafts  │  │ • Profile match │  │ • Similarity    │             │
│  │ • TTS scripts   │  │                 │  │   scoring       │             │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘             │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### AI Service Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      AI SERVICE ARCHITECTURE                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  APPLICATION LAYER                                                          │
│  ─────────────────                                                          │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                     AI Service (Facade)                              │   │
│  │                                                                      │   │
│  │   sendMessage() │ generateSummary() │ matchJob() │ embedText()      │   │
│  └──────────────────────────────┬───────────────────────────────────────┘   │
│                                 │                                           │
│  ABSTRACTION LAYER              │                                           │
│  ─────────────────              │                                           │
│  ┌──────────────────────────────▼──────────────────────────────────────┐   │
│  │                     Provider Router                                  │   │
│  │                                                                      │   │
│  │   • Get user config (BYOK or default)                               │   │
│  │   • Select appropriate provider                                      │   │
│  │   • Handle fallback/retry                                           │   │
│  └──────┬─────────┬─────────┬─────────┬─────────┬──────────────────────┘   │
│         │         │         │         │         │                          │
│  PROVIDER LAYER   │         │         │         │                          │
│  ──────────────   │         │         │         │                          │
│         ▼         ▼         ▼         ▼         ▼                          │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐               │
│  │  Azure  │ │ OpenAI  │ │ Gemini  │ │ Claude  │ │ Ollama  │               │
│  │ OpenAI  │ │  Direct │ │         │ │         │ │ (Local) │               │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🧠 BYOK (Bring Your Own Key) Design

### Why BYOK?

| Benefit | Description |
|---------|-------------|
| **Cost Sharing** | Users pay for their own AI usage |
| **User Choice** | Prefer GPT-4? Claude? Gemini? Your call |
| **Privacy** | Users control their data flow |
| **Local Option** | Ollama for complete privacy |
| **No Lock-in** | Not dependent on one provider |

### BYOK Data Model

```prisma
enum AIProvider {
  AZURE_OPENAI   // Our default
  OPENAI
  GEMINI
  CLAUDE
  DEEPSEEK
  OLLAMA         // Self-hosted
  CUSTOM
}

model UserAIConfig {
  id           String     @id @default(cuid())
  userId       String     @unique
  
  provider     AIProvider @default(AZURE_OPENAI)
  apiKey       String?    // Encrypted!
  endpoint     String?    // For custom/Ollama
  modelName    String?    // User's preferred model
  
  // Settings
  temperature  Float      @default(0.3)
  maxTokens    Int        @default(500)
  
  // Metadata
  isValid      Boolean    @default(false)
  lastValidated DateTime?
  usageCount   Int        @default(0)
  
  user         User       @relation(...)
}
```

### API Key Encryption

```typescript
// lib/services/encryption.ts

import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex');

export function encryptApiKey(apiKey: string): string {
  const iv = randomBytes(16);
  const cipher = createCipheriv(ALGORITHM, KEY, iv);
  
  let encrypted = cipher.update(apiKey, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  // Format: iv:authTag:encryptedData
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
}

export function decryptApiKey(encryptedKey: string): string {
  const [ivHex, authTagHex, data] = encryptedKey.split(':');
  
  const iv = Buffer.from(ivHex, 'hex');
  const authTag = Buffer.from(authTagHex, 'hex');
  
  const decipher = createDecipheriv(ALGORITHM, KEY, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(data, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}
```

### Provider Abstraction

```typescript
// lib/services/ai-provider.ts

interface AIProvider {
  name: string;
  sendMessage(messages: Message[], options?: AIOptions): Promise<AIResponse>;
  validateKey(apiKey: string): Promise<boolean>;
}

class AzureOpenAIProvider implements AIProvider {
  async sendMessage(messages: Message[], options?: AIOptions) {
    const client = new AzureOpenAI({
      apiKey: process.env.AZURE_OPENAI_API_KEY,
      endpoint: process.env.AZURE_OPENAI_ENDPOINT,
      deployment: process.env.AZURE_OPENAI_DEPLOYMENT,
      apiVersion: '2024-02-15-preview',
    });
    
    const response = await client.chat.completions.create({
      model: options?.model || 'gpt-4o-mini',
      messages,
      temperature: options?.temperature || 0.3,
      max_tokens: options?.maxTokens || 500,
    });
    
    return {
      content: response.choices[0].message.content,
      usage: response.usage,
    };
  }
}

// Main service that routes to correct provider
export async function sendAIMessage(
  userId: string,
  messages: Message[],
  options?: AIOptions
): Promise<AIResponse> {
  // Get user's BYOK config
  const config = await getUserAIConfig(userId);
  
  // Select provider
  const provider = getProvider(config.provider);
  
  // Override with user's key if present
  if (config.apiKey) {
    const decryptedKey = decryptApiKey(config.apiKey);
    return provider.sendMessageWithKey(messages, decryptedKey, options);
  }
  
  // Use our default
  return provider.sendMessage(messages, options);
}
```

---

## ✍️ Prompt Engineering

### Summarization Prompt

```typescript
const SUMMARY_PROMPT = `You are an expert newsletter summarizer. Create a concise summary that:

1. Captures the main topic in one sentence (the headline)
2. Lists 3-4 key takeaways as bullet points
3. Extracts 1-2 important statistics or quotes if present
4. Total length: 60-100 words

Format your response as JSON:
{
  "headline": "One-sentence main topic",
  "takeaways": ["Key point 1", "Key point 2", "Key point 3"],
  "keyStats": ["Stat or quote if present"],
  "readTimeSeconds": 30
}

Rules:
- Be factual, not sensational
- Preserve the author's voice where possible
- If content is promotional, note it briefly
- Skip meta-content like "In this issue..."

Newsletter content:
{content}`;
```

### Auto-Tagging Prompt

```typescript
const TAG_PROMPT = `Analyze this newsletter and assign 1-3 relevant topic tags.

Available tags:
Tech, Business, Finance, Health, Science, Politics, Culture, Sports, 
Lifestyle, Career, AI, Crypto, Marketing, Design, Productivity, News

Return JSON: { "tags": ["Tag1", "Tag2"] }

Guidelines:
- Choose the most specific applicable tags
- "Tech" is broad; prefer "AI" or "Crypto" if applicable
- Only use tags that clearly apply
- Maximum 3 tags

Content:
{content}`;
```

### Job Matching Prompt

```typescript
const JOB_MATCH_PROMPT = `Compare this job posting against the user's profile.

JOB POSTING:
{job}

USER PROFILE:
{profile}

Evaluate and return JSON:
{
  "matchScore": 0-100,
  "matchReasons": ["Reason1", "Reason2"],
  "gapAnalysis": ["Missing skill 1"],
  "recommendation": "Apply" | "Consider" | "Pass",
  "summary": "One-sentence recommendation"
}

Scoring:
- 80-100: Strong match, most requirements met
- 60-79: Good match, some gaps
- 40-59: Partial match, significant gaps
- 0-39: Weak match, not recommended`;
```

### Prompt Engineering Best Practices

| Practice | Why | Example |
|----------|-----|---------|
| **Structured Output** | Reliable parsing | "Return as JSON: {...}" |
| **Few-shot Examples** | Improves quality | Include 2-3 examples |
| **Role Definition** | Sets context | "You are an expert..." |
| **Clear Constraints** | Reduces hallucination | "Only use these tags..." |
| **Chain of Thought** | Better reasoning | "Think step by step..." |
| **Temperature Control** | Predictability | 0.1-0.3 for facts, 0.7+ for creativity |

---

## 💰 AI Cost Optimization

### Cost per Operation

| Operation | Model | Tokens | Cost |
|-----------|-------|--------|------|
| Summary generation | GPT-4o-mini | ~1500 | $0.003 |
| Auto-tagging | GPT-4o-mini | ~800 | $0.001 |
| Job matching | GPT-4o | ~2000 | $0.02 |
| Embeddings | Ada-002 | ~1000 | $0.0001 |

### Optimization Strategies

```
1. MODEL SELECTION
   ├── GPT-4o for complex reasoning (job matching)
   ├── GPT-4o-mini for straightforward tasks (summaries, tags)
   └── Ada-002 for embeddings (cheap, fast)

2. PROMPT OPTIMIZATION
   ├── Shorter prompts = fewer tokens
   ├── Avoid redundant instructions
   └── Use efficient output formats

3. CACHING
   ├── Cache summaries permanently (content doesn't change)
   ├── Cache similar requests (dedup)
   └── Use embeddings for similarity before calling LLM

4. BATCHING
   ├── Process multiple posts in one request where possible
   └── Async queues allow for efficient batching

5. BYOK
   ├── Power users pay their own costs
   └── Reduces our infrastructure expenses
```

### Cost Projections

| Scale | Posts/Month | AI Cost/Month |
|-------|-------------|---------------|
| 1K users | 10K | $30 |
| 10K users | 100K | $300 |
| 100K users | 1M | $3,000 |
| 1M users | 10M | $30,000 |

*With BYOK adoption of 20%, costs reduce by ~40%*

---

## 🔒 AI Ethics & Safety

### Our AI Principles

| Principle | Implementation |
|-----------|----------------|
| **Transparency** | Users know when AI is used |
| **User Control** | Can disable AI features |
| **Data Privacy** | Content not used for training |
| **Accuracy** | Cite sources, admit uncertainty |
| **No Manipulation** | No deceptive AI-generated content |

### Content Safety

```typescript
// Basic safety check before AI processing
async function checkContentSafety(content: string): Promise<boolean> {
  // Azure Content Safety API
  const result = await contentSafety.analyze({
    text: content,
    categories: ['Hate', 'Violence', 'SelfHarm', 'Sexual'],
  });
  
  return result.allSafe;
}
```

### Hallucination Mitigation

| Strategy | How |
|----------|-----|
| **Lower temperature** | 0.1-0.3 for factual content |
| **Grounded prompts** | "Only use information from the provided text" |
| **Structured output** | JSON forces specific fields |
| **Source citation** | "Quote directly from the text" |
| **Human review** | Flag low-confidence outputs |

---

## 📊 AI Metrics & Monitoring

### KPIs We Track

| Metric | Target | Why |
|--------|--------|-----|
| Summary accuracy | >90% user approval | Quality |
| Tag accuracy | >85% correct | Relevance |
| Latency (p95) | <3 seconds | UX |
| Cost per user | <$0.10/month | Economics |
| BYOK adoption | >20% | Cost sharing |

### Monitoring Dashboard

```typescript
// AI metrics we log
interface AIMetrics {
  requestId: string;
  userId: string;
  operation: 'summary' | 'tag' | 'match' | 'embed';
  provider: AIProvider;
  model: string;
  inputTokens: number;
  outputTokens: number;
  latencyMs: number;
  cost: number;
  success: boolean;
  errorType?: string;
}
```

---

## 🎤 Interview Questions & Answers

### Q: "Why did you choose Azure OpenAI over direct OpenAI API?"

> "Several reasons:
> 
> **1. Enterprise Compliance**: Azure OpenAI provides data residency guarantees. Our user content stays within Azure's compliance boundary.
> 
> **2. Integration**: We're already on Azure for hosting and storage. Single cloud simplifies operations.
> 
> **3. SLAs**: Azure provides enterprise SLAs that OpenAI direct API doesn't match.
> 
> **4. Content Safety**: Azure Content Safety API for moderation is well-integrated.
> 
> That said, our abstraction layer means we can use OpenAI directly if needed - that's why we built BYOK."

### Q: "How do you handle AI hallucinations?"

> "Multi-layered approach:
> 
> **1. Prompt Design**: We use low temperature (0.2-0.3), structured outputs, and explicit instructions to only use provided content.
> 
> **2. Grounding**: Summaries must be derived from the source text. We say 'summarize this content' not 'write about this topic'.
> 
> **3. Output Validation**: We parse JSON responses and validate required fields exist.
> 
> **4. User Feedback**: Users can flag bad summaries. This feeds into quality monitoring.
> 
> **5. Conservative Claims**: For job matching, we use ranges and caveats rather than absolute statements.
> 
> Hallucinations haven't been a major issue because we're doing extraction and classification, not open generation."

### Q: "Explain your BYOK architecture"

> "BYOK lets users bring their own AI API keys. Here's how it works:
> 
> **1. Storage**: API keys are encrypted with AES-256-GCM before storing in our database.
> 
> **2. Abstraction**: We have a provider interface that all AI providers implement. Azure, OpenAI, Gemini, Claude, Ollama all share the same interface.
> 
> **3. Routing**: When we need AI, we check if the user has BYOK configured. If yes, we decrypt their key and use their provider. If no, we use our default Azure OpenAI.
> 
> **4. Validation**: Before saving a key, we validate it works by making a test request.
> 
> **Benefits**: Users get choice, privacy, and cost control. We reduce our AI costs. It's a win-win."

### Q: "How do you optimize AI costs?"

> "Four main strategies:
> 
> **1. Model Selection**: We use GPT-4o-mini for most tasks. It's 10x cheaper than GPT-4o and good enough for summarization and tagging. We only use GPT-4o for complex reasoning like job matching.
> 
> **2. Caching**: Summaries are cached permanently - newsletter content doesn't change. We don't regenerate.
> 
> **3. BYOK**: Power users who want the best models can pay for them. Roughly 20% of active users configure BYOK.
> 
> **4. Efficient Prompts**: We've optimized prompts to minimize token usage while maintaining quality. Shorter prompts = lower costs.
> 
> At scale, we project ~$0.05 per active user per month for AI costs. That's acceptable with our unit economics."

### Q: "How would you implement semantic search?"

> "We'd use embeddings:
> 
> **1. Index Creation**: When a post is published, generate an embedding using Ada-002. Store in PostgreSQL with pgvector extension.
> 
> **2. Query Processing**: When a user searches, embed their query with the same model.
> 
> **3. Similarity Search**: Use cosine similarity to find the closest embeddings. pgvector handles this efficiently.
> 
> **4. Hybrid Approach**: Combine with keyword search for best results. Sometimes exact matches are better than semantic matches.
> 
> We haven't implemented this yet, but the architecture supports it. It's on our roadmap for the Explore page enhancement."

### Q: "What models would you consider for different tasks?"

> | Task | Model Choice | Why |
> |------|--------------|-----|
> | Summarization | GPT-4o-mini | Fast, cheap, good quality |
> | Classification | GPT-4o-mini | Simple task, cost-sensitive |
> | Job Matching | GPT-4o | Needs nuanced reasoning |
> | Embeddings | text-embedding-3-small | Best price/performance |
> | TTS | Azure Speech | High quality, customizable |
> 
> "For each task, I consider: accuracy requirements, latency tolerance, cost sensitivity, and whether we need the latest capabilities. Most tasks don't need GPT-4o."

---

## 🔗 Related Documents

- [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md) - Master overview
- [SUBMASTER_TECHNICAL.md](./SUBMASTER_TECHNICAL.md) - System architecture
- [SUBMASTER_AZURE.md](./SUBMASTER_AZURE.md) - Azure cloud details
- [JOB_AGGREGATION_ROADMAP.md](./JOB_AGGREGATION_ROADMAP.md) - AI job matching
- [NEWSLETTER_QUICKREAD_CORE.md](./NEWSLETTER_QUICKREAD_CORE.md) - AI summarization

---

*Sub-Master: AI & Machine Learning v1.0*
*Parent: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*
