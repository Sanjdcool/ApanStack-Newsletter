# 18 — AI Agent Architecture

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: Engineering, AI/ML, Architecture Review, Interviewers  
> **Status**: Complete  
> **Core**: OpenAI GPT-4 Turbo | Multi-Provider via BYOK

---

## Table of Contents

1. [AI Strategy Overview](#1-ai-strategy-overview)
2. [Provider Architecture](#2-provider-architecture)
3. [BYOK System Design](#3-byok-system-design)
4. [AI Writing Assistant](#4-ai-writing-assistant)
5. [Style Profile Engine](#5-style-profile-engine)
6. [Quick Read Summarization](#6-quick-read-summarization)
7. [Prompt Engineering](#7-prompt-engineering)
8. [Token Budget & Cost Control](#8-token-budget--cost-control)
9. [AI Safety & Quality](#9-ai-safety--quality)
10. [Future AI Features](#10-future-ai-features)
11. [Cross-References](#11-cross-references)

---

## 1. AI Strategy Overview

### AI Feature Map

| Feature | Status | Model | Use Case |
|:--|:--|:--|:--|
| **AI Writing Assistant** | Built | GPT-4 Turbo | Expand, shorten, rewrite, tone change |
| **Headline Generator** | Built | GPT-4 Turbo | Generate 5 headline options |
| **Style Profile** | Built | GPT-4 Turbo | Learn creator's writing style |
| **Quick Read** | Planned (Sprint 15-16) | GPT-4 Turbo | Summarize newsletters for readers |
| **Content Curator** | Future | GPT-4 | Suggest topics, trending analysis |
| **Smart Scheduling** | Future | GPT-4 | Optimal send time prediction |

### AI Architecture Principles

| Principle | Application |
|:--|:--|
| **AI assists, never auto-publishes** | All AI output requires human review |
| **Provider agnostic** | Abstraction layer supports multiple LLMs |
| **Cost conscious** | BYOK offloads costs; budget caps per tier |
| **Graceful degradation** | Core platform works without AI |
| **Privacy first** | Content sent to AI is not stored by providers |

---

## 2. Provider Architecture

### Multi-Provider Abstraction

```mermaid
graph TD
    API[API Route<br/>/api/ai/generate] --> ABS[Provider Abstraction<br/>lib/ai.ts]
    
    ABS --> |OPENAI| SDK1[OpenAI SDK<br/>v4.x]
    ABS --> |GOOGLE_GEMINI| SDK2[Google AI SDK]
    ABS --> |AZURE_OPENAI| SDK3[Azure OpenAI SDK]
    ABS --> |ANTHROPIC| SDK4[Anthropic SDK<br/>Future]
    
    SDK1 --> API1[api.openai.com]
    SDK2 --> API2[generativelanguage.googleapis.com]
    SDK3 --> API3[*.openai.azure.com]
    SDK4 --> API4[api.anthropic.com]
    
    style ABS fill:#6366f1,color:#fff
    style SDK1 fill:#22c55e,color:#fff
    style SDK2 fill:#3b82f6,color:#fff
    style SDK3 fill:#f59e0b,color:#fff
```

### Provider Configuration

| Provider | Models | Strengths | Cost (per 1K tokens) |
|:--|:--|:--|:--|
| **OpenAI** | GPT-4 Turbo, GPT-3.5 | Best instruction following | $0.01-0.03 input, $0.03-0.06 output |
| **Google Gemini** | Gemini Pro, Gemini Flash | Long context, fast | Free tier → $0.0025 input |
| **Azure OpenAI** | GPT-4, GPT-3.5 | Enterprise compliance | Same as OpenAI |
| **Anthropic** (future) | Claude 3.5 | Nuanced writing | $0.003-0.015 input |

### Provider Selection Logic

```typescript
// lib/ai.ts — Provider resolution
async function resolveProvider(userId: string): Promise<AIProvider> {
  // 1. Check user's BYOK config
  const byok = await prisma.userAIProvider.findFirst({
    where: { userId, isActive: true },
  });
  
  if (byok) {
    const decryptedKey = decrypt(byok.apiKey);
    return createProvider(byok.provider, decryptedKey, byok.endpoint);
  }
  
  // 2. Fall back to platform default
  return createProvider("OPENAI", process.env.OPENAI_API_KEY!);
}
```

---

## 3. BYOK System Design

### BYOK Architecture

```mermaid
graph LR
    subgraph "Client"
        UI[Settings Page]
    end
    
    subgraph "Server"
        API[API Route]
        ENC[AES-256 Encrypt]
        DB[(UserAIProvider<br/>encrypted apiKey)]
        DEC[AES-256 Decrypt]
        CALL[AI API Call]
    end
    
    subgraph "External"
        AI[AI Provider]
    end
    
    UI -->|plaintext key| API
    API -->|encrypt| ENC
    ENC -->|ciphertext| DB
    
    DB -->|ciphertext| DEC
    DEC -->|plaintext key| CALL
    CALL -->|request| AI
    
    style ENC fill:#ef4444,color:#fff
    style DEC fill:#ef4444,color:#fff
```

### BYOK Data Model

```prisma
model UserAIProvider {
  id        String      @id @default(cuid())
  userId    String
  provider  AIProvider  // OPENAI, GOOGLE_GEMINI, AZURE_OPENAI, ANTHROPIC
  apiKey    String      // AES-256-GCM encrypted
  endpoint  String?     // For Azure OpenAI custom endpoints
  model     String?     // User-preferred model override
  isActive  Boolean     @default(true)
  createdAt DateTime    @default(now())
  updatedAt DateTime    @updatedAt
  
  user      User        @relation(fields: [userId], references: [id])
  
  @@unique([userId, provider])
}
```

### Key Security

| Aspect | Implementation |
|:--|:--|
| **Encryption** | AES-256-GCM with application-level key |
| **Key storage** | Encrypted in DB; never logged or exposed |
| **Key validation** | Test API call on save; reject invalid keys |
| **Key rotation** | User can update anytime; old key overwritten |
| **Key deletion** | Hard delete; falls back to platform key |
| **Access** | Only decrypted in server-side AI call path |

---

## 4. AI Writing Assistant

### Writing Actions

| Action | Input | Output | Avg Tokens |
|:--|:--|:--|:--|
| **Expand** | Selected text (50-500 words) | Extended passage (2-3x length) | ~800 total |
| **Shorten** | Selected text (100-1000 words) | Condensed version (50% shorter) | ~600 total |
| **Rewrite** | Selected text + target tone | Rewritten in new tone | ~700 total |
| **Headlines** | Post title + first 500 chars | 5 headline variations | ~450 total |
| **Continue** | Last paragraph + context | Next paragraph | ~500 total |
| **Fix Grammar** | Selected text | Corrected text | ~400 total |

### Writing Assistant Flow

```mermaid
sequenceDiagram
    actor A as Author
    participant E as Tiptap Editor
    participant API as /api/ai/generate
    participant AB as AI Abstraction
    participant SP as StyleProfile
    participant AI as AI Provider

    A->>E: Select text → Choose "Expand"
    E->>API: POST { action, text, postId }
    API->>API: Auth + Rate limit check
    API->>API: Check AI credit budget
    
    API->>SP: Get user's style profile
    SP-->>API: { tone, vocabulary, sentenceLength }
    
    API->>AB: generate({ prompt, style, provider })
    AB->>AB: Resolve provider (BYOK or platform)
    AB->>AI: POST /chat/completions
    AI-->>AB: Generated text
    
    AB-->>API: Result text
    API->>API: Log AIWritingAction + debit credits
    API-->>E: { result: "expanded text..." }
    E->>E: Replace selection / insert at cursor
```

---

## 5. Style Profile Engine

### Style Analysis

```mermaid
graph TD
    POSTS[User's Published Posts<br/>10-20 samples] --> ANALYZE[Style Analyzer<br/>GPT-4]
    
    ANALYZE --> PROFILE[Style Profile]
    
    PROFILE --> TONE[Tone<br/>formal/casual/witty]
    PROFILE --> VOCAB[Vocabulary<br/>technical/simple/mixed]
    PROFILE --> SENT[Sentence Length<br/>short/mixed/long]
    PROFILE --> VOICE[Voice<br/>first-person/third-person]
    PROFILE --> PATTERNS[Patterns<br/>list-heavy/narrative/Q&A]
    
    style ANALYZE fill:#ec4899,color:#fff
    style PROFILE fill:#6366f1,color:#fff
```

### Style Profile Model

```prisma
model StyleProfile {
  id              String   @id @default(cuid())
  userId          String   @unique
  tone            String   // "professional", "casual", "witty", "academic"
  vocabulary      String   // "technical", "simple", "mixed"
  sentenceLength  String   // "short", "medium", "long", "varied"
  voice           String   // "first-person", "third-person", "second-person"
  patterns        String[] // ["uses analogies", "starts with questions", "heavy on lists"]
  samplePostIds   String[] // Posts used for analysis
  analyzedAt      DateTime
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  user            User     @relation(fields: [userId], references: [id])
}
```

### Profile Generation Prompt

```
Analyze the following 10 writing samples and extract:
1. Overall tone (1-2 words)
2. Vocabulary level
3. Average sentence length tendency
4. Narrative voice
5. Top 3 recurring writing patterns

Respond in JSON format matching the StyleProfile schema.
```

---

## 6. Quick Read Summarization

### Quick Read Architecture (Sprint 15-16)

```mermaid
graph LR
    POST[Published Post<br/>HTML content] --> PARSE[HTML Parser<br/>strip tags]
    PARSE --> CHUNK[Chunker<br/>split if > 4K tokens]
    CHUNK --> AI[AI Provider<br/>summarize prompt]
    AI --> QR[Quick Read<br/>key points + TL;DR]
    QR --> DB[(QuickRead model)]
    
    style AI fill:#ec4899,color:#fff
    style QR fill:#22c55e,color:#fff
```

### Quick Read Output Format

```json
{
  "tldr": "One-sentence summary of the entire post",
  "keyPoints": [
    "First major takeaway",
    "Second major takeaway",
    "Third major takeaway"
  ],
  "readTime": "2 min (vs 8 min full)",
  "sentiment": "informative"
}
```

### Summarization Strategy

| Post Length | Strategy | Tokens |
|:--|:--|:--|
| **< 2,000 words** | Single-pass summary | ~2,500 total |
| **2,000-5,000 words** | Single-pass with truncation | ~3,500 total |
| **> 5,000 words** | Chunk → summarize each → combine | ~5,000 total |

---

## 7. Prompt Engineering

### Prompt Template Structure

```
[System Prompt]
You are a professional writing assistant for newsletter creators.
You write in the style described below.

[Style Context]
Tone: {styleProfile.tone}
Vocabulary: {styleProfile.vocabulary}
Sentence style: {styleProfile.sentenceLength}
Voice: {styleProfile.voice}

[Task Instruction]
{action-specific instruction}

[Content]
{user's selected text or post content}

[Constraints]
- Maintain the author's voice
- Do not add fictional facts
- Keep the same language as the input
- Output only the result, no explanations
```

### Action-Specific Instructions

| Action | System Instruction |
|:--|:--|
| **Expand** | "Expand the following text by adding more detail, examples, and depth. Maintain the author's style." |
| **Shorten** | "Condense the following text to approximately half its length while preserving all key points." |
| **Rewrite** | "Rewrite the following text in a {targetTone} tone while preserving the core message." |
| **Headlines** | "Generate 5 compelling headline variations for this newsletter post. Each should be different in approach (question, number, bold claim, how-to, curiosity gap)." |
| **Quick Read** | "Summarize this newsletter post into a TL;DR (1 sentence) and 3-5 key points. Be concise and factual." |

---

## 8. Token Budget & Cost Control

### Per-Tier AI Budgets

| Tier | Monthly Credits | Approx. AI Calls | Approx. Cost |
|:--|:--|:--|:--|
| **FREE** | 5 credits | ~5 actions | ~$0.15 |
| **STARTER** | 50 credits | ~50 actions | ~$1.50 |
| **PROFESSIONAL** | Unlimited | ~200+ actions | ~$6.00 |
| **BYOK** | Unlimited (user pays) | Unlimited | $0 to platform |

### Credit System

| Action | Credits Used |
|:--|:--|
| Expand | 1 credit |
| Shorten | 1 credit |
| Rewrite | 1 credit |
| Headlines (5) | 1 credit |
| Quick Read | 2 credits |
| Style Profile generation | 3 credits |

### Cost Control Mechanisms

| Mechanism | Implementation |
|:--|:--|
| **Credit budget** | Checked before every AI call; reject if exhausted |
| **Token limits** | `max_tokens` set per action type |
| **Rate limiting** | 20 AI requests/hour per user |
| **Model routing** | Simple tasks → GPT-3.5; complex → GPT-4 |
| **BYOK incentive** | Unlimited credits for users with own keys |
| **Usage logging** | Every call logged with tokens + cost |

---

## 9. AI Safety & Quality

### Content Safety

| Risk | Mitigation |
|:--|:--|
| **Hallucination** | AI output is always a suggestion; human review required |
| **Inappropriate content** | OpenAI content filters active by default |
| **Bias in writing** | Style profile reflects author's actual writing |
| **Copyright** | AI assists with original work, not generating copied content |
| **Data privacy** | Content not stored by OpenAI (API data policy) |

### Quality Assurance

| Check | Implementation |
|:--|:--|
| **Output length** | Validate against expected range per action |
| **Language match** | Input and output should be same language |
| **Empty output** | Retry once; show error on second failure |
| **Timeout** | 60s timeout for AI calls; return error if exceeded |
| **Malformed response** | Parse safely; fallback to raw text |

---

## 10. Future AI Features

### Roadmap

| Feature | Sprint | Description | Impact |
|:--|:--|:--|:--|
| **Quick Read** | S15-S16 | AI-generated post summaries | Reader engagement |
| **Content Curator** | S19-S20+ | Topic suggestions from trends | Creator productivity |
| **Smart Scheduling** | Post-launch | Optimal send-time prediction | Open rate improvement |
| **Newsletter Insights** | Post-launch | AI analysis of performance trends | Creator analytics |
| **Translation** | Post-launch | Auto-translate posts | International reach |
| **Audio Newsletter** | Post-launch | Text-to-speech conversion | Accessibility |

### AI Evolution Path

```
Phase 1 (Current): Writing Assistant + Style Profiles
    ↓
Phase 2 (Sprint 15-16): Quick Read Summaries
    ↓
Phase 3 (Sprint 19-20): Content Curation Agent
    ↓
Phase 4 (Post-launch): Smart Scheduling + Insights
    ↓
Phase 5 (Scale): Translation + Audio + Custom fine-tuned models
```

---

## 11. Cross-References

| Document | Relevance |
|:--|:--|
| **04 Database Design** | AIWritingAction, StyleProfile, UserAIProvider models |
| **05 API Design** | AI API routes (/api/ai/*) |
| **08 Security Architecture** | API key encryption, BYOK security |
| **09 Integration Architecture** | OpenAI/Gemini integration details |
| **11 Cost Estimation** | AI cost projections and BYOK savings |
| **13 Technical Flow Diagrams** | AI Writing Assistant sequence diagram |

---

*Generated: 2026-02-24 | Letterstack v0.1.0 | 6 AI Actions, 4 Provider Support, BYOK Architecture*
