# Workstream 2: AI Agents Charter

> **Interview Quick Reference** `[AI ARCHITECT] [AI PM] [TPM]`
> 
> **Scope:** Multi-agent AI system—Content Curator (generation + refinement) and Job Matcher. BYOK architecture for cost elimination. This is H2 (Horizon 2): build momentum in emerging AI capabilities.

---

## 1. Workstream Overview

| Attribute | Value |
|-----------|-------|
| **Workstream ID** | WS2 |
| **Name** | AI Agents |
| **Owner** | Founder (AI Lead) |
| **Duration** | Month 4-12 |
| **Investment** | 35% of total budget |
| **BCG Horizon** | H2 - Emerging Business |

### Objectives

1. Deploy Content Curator agent for newsletter generation
2. Deploy Job Matcher agent for career recommendations
3. Implement BYOK (Bring Your Own Key) architecture
4. Achieve <3 second response time for AI operations
5. Reduce platform AI costs to $0 via BYOK adoption

---

## 2. AI Agent Architecture

### Multi-Agent System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    LETTERSTACK AI AGENT SYSTEM                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │                        AI ORCHESTRATOR                               │   │
│   │  • Provider routing (BYOK)                                          │   │
│   │  • Request queue management                                          │   │
│   │  • Cost tracking & limits                                           │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                     │                                        │
│            ┌────────────────────────┼────────────────────────┐              │
│            │                        │                        │              │
│            ▼                        ▼                        ▼              │
│   ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐        │
│   │ CONTENT CURATOR │    │  JOB MATCHER    │    │ FUTURE AGENTS   │        │
│   │                 │    │                 │    │                 │        │
│   │ • Generation    │    │ • Profile Match │    │ • Audio TTS     │        │
│   │ • Refinement    │    │ • Skill Analysis│    │ • Translation   │        │
│   │ • Style Adapt   │    │ • Gap Identify  │    │ • Summarization │        │
│   └─────────────────┘    └─────────────────┘    └─────────────────┘        │
│                                                                              │
│   ┌─────────────────────────────────────────────────────────────────────┐   │
│   │                        BYOK PROVIDER LAYER                           │   │
│   │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐   │   │
│   │  │ OpenAI  │  │ Gemini  │  │ Claude  │  │ Azure   │  │ Ollama  │   │   │
│   │  │   API   │  │   API   │  │   API   │  │ OpenAI  │  │ (Local) │   │   │
│   │  └─────────┘  └─────────┘  └─────────┘  └─────────┘  └─────────┘   │   │
│   └─────────────────────────────────────────────────────────────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Agent 1: Content Curator

### Agent Flow

```
User Request → Creative Agent → First Draft → Refinement Agent → Final Content
                   │                              │
                   ▼                              ▼
              "Generate content            "Analyze, critique,
               with style X"                improve draft"
```

### Capabilities

| Capability | Description | Model |
|------------|-------------|-------|
| **Creative Generation** | Generate content from prompts | GPT-4 / Claude |
| **Style Adaptation** | Match tone (professional, casual, etc.) | GPT-4 |
| **Self-Refinement** | 5-step critique and improve | GPT-4 |
| **Newsletter Summarization** | Generate Quick Read summaries | GPT-3.5 (cost) |

### Prompt Architecture

```
CREATIVE AGENT SYSTEM PROMPT
─────────────────────────────
You are a Creative Content Agent.
Generate imaginative, original content by exploring:
- Tone (whimsical, poetic, dark, surreal, futuristic)
- Structure (story, poem, narration, scene)
- Imagery and symbolism

REFINEMENT AGENT SYSTEM PROMPT
──────────────────────────────
You are a Self-Correction Agent.
Follow this 5-step reflective workflow:
1. UNDERSTAND INTENT: Analyze the original goal
2. ANALYZE DRAFT: Examine the current draft
3. IDENTIFY WEAKNESSES: Find issues (clarity, imagery, tone)
4. PROPOSE IMPROVEMENTS: Suggest specific changes
5. GENERATE REFINED VERSION: Create improved final
```

---

## 4. Agent 2: Job Matcher

### Matching Algorithm

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    JOB MATCHING ALGORITHM                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   INPUT: User Profile + Job Listing                                         │
│   OUTPUT: Match Score (0-100) + Insights                                    │
│                                                                              │
│   SCORING WEIGHTS:                                                          │
│   ┌────────────────────────────────────────────────────────────────────┐    │
│   │  Skills Match        35% ████████████████                          │    │
│   │  Experience Match    20% █████████                                 │    │
│   │  Industry Match      15% ███████                                   │    │
│   │  Location Match      10% █████                                     │    │
│   │  Salary Match        10% █████                                     │    │
│   │  Job Type Match      10% █████                                     │    │
│   └────────────────────────────────────────────────────────────────────┘    │
│                                                                              │
│   AI ENHANCEMENT:                                                           │
│   • Skill gap analysis (what's missing)                                     │
│   • Action item generation (how to improve)                                 │
│   • Match reason explanation (why this job)                                 │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Data Model

```
JobMatch
├── userId, jobId
├── overallScore (0-100)
├── skillScore, experienceScore, industryScore
├── locationScore, salaryScore
├── matchReasons[] (AI-generated)
├── skillGaps[] (AI-identified)
├── actionItems[] (AI-recommended)
└── status (NEW, VIEWED, SAVED, APPLIED, DISMISSED)
```

---

## 5. BYOK Architecture (Critical)

### Why BYOK Matters

| Scenario | Platform AI Cost | BYOK Cost | Savings |
|----------|-----------------|-----------|---------|
| 1K DAU | $15,000/mo | $0 | $15K |
| 10K DAU | $150,000/mo | $0 | $150K |
| 100K DAU | $1.5M/mo | $0 | $1.5M |

### Implementation

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    BYOK IMPLEMENTATION                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   USER FLOW                                                                 │
│   ─────────                                                                 │
│   1. User goes to Settings → AI Provider                                    │
│   2. Selects provider (OpenAI, Gemini, Claude, Azure)                       │
│   3. Enters API key (encrypted with AES-256)                                │
│   4. Key stored in Azure Key Vault                                          │
│   5. All AI requests route through user's key                               │
│                                                                              │
│   ENCRYPTION FLOW                                                           │
│   ───────────────                                                           │
│   User Key → AES-256 Encrypt → Store in DB → Decrypt at runtime             │
│                  │                                                           │
│                  └── Master key in Azure Key Vault                          │
│                                                                              │
│   PROVIDER ABSTRACTION                                                      │
│   ────────────────────                                                      │
│   interface AIProvider {                                                    │
│     generate(prompt: string, config: Config): Promise<Response>             │
│   }                                                                         │
│                                                                              │
│   Implementations: OpenAIProvider, GeminiProvider, ClaudeProvider           │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 6. Deliverables & Timeline

### Phase 1: Foundation (Month 4-6)

| Deliverable | Acceptance Criteria | Status |
|-------------|-------------------|--------|
| BYOK Architecture | 4 providers supported | 🔴 |
| Provider Abstraction | Single interface, multi-provider | 🔴 |
| Key Encryption | AES-256, Key Vault integration | 🔴 |
| Quick Read Enhancement | Uses BYOK or platform default | 🔴 |

### Phase 2: Content Curator (Month 6-9)

| Deliverable | Acceptance Criteria | Status |
|-------------|-------------------|--------|
| Creative Agent | Generate content, 5 tones | 🔴 |
| Refinement Agent | 5-step self-correction | 🔴 |
| Content Session Storage | Draft history, versions | 🔴 |
| UI Integration | Content studio interface | 🔴 |

### Phase 3: Job Matcher (Month 9-12)

| Deliverable | Acceptance Criteria | Status |
|-------------|-------------------|--------|
| Matching Algorithm | Weighted scoring, 6 factors | 🔴 |
| AI Enhancement | Gaps, actions, reasons | 🔴 |
| Job Seeker Profile | Skills, preferences, history | 🔴 |
| Match Dashboard | View, save, apply workflow | 🔴 |

---

## 7. Resource Requirements

### Team

| Role | Allocation | Months | Focus |
|------|------------|--------|-------|
| Founder (AI Lead) | 60% | 4-12 | Architecture, prompts |
| Engineer | 40% | 6-12 | Integration, testing |
| **Total FTE** | 1.0 | | |

### Infrastructure

| Service | Monthly Cost | Purpose |
|---------|--------------|---------|
| AI API (Platform Free Tier) | $100 | Non-BYOK users |
| Azure Key Vault | $5 | Key encryption |
| Redis (Caching) | $20 | Response caching |
| **Total** | **$125/mo** | |

### Cost Comparison

| Model | Year 1 Cost | Year 2 Cost | Year 3 Cost |
|-------|-------------|-------------|-------------|
| **Platform Pays AI** | $180K | $1.8M | $18M |
| **BYOK Model** | $1.5K | $1.5K | $1.5K |
| **Savings** | **$178.5K** | **$1.8M** | **$18M** |

---

## 8. Risks & Mitigations

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| AI quality inconsistent | Medium | High | Prompt engineering, fallbacks |
| BYOK adoption low | Medium | Medium | Free tier incentive, education |
| Provider API changes | Low | High | Abstraction layer, monitoring |
| Key security breach | Low | Critical | Encryption, audit, Key Vault |
| Latency too high | Medium | High | Caching, async processing |

---

## 9. Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| **BYOK Adoption** | 50% of power users | Settings analytics |
| **AI Response Time** | <3 seconds | Performance monitoring |
| **Content Quality** | 4.0+ rating | User feedback |
| **Job Match Accuracy** | 70%+ relevance | User surveys |
| **Platform AI Cost** | <$100/month | Billing |

---

## 10. Interview Talking Points

### For AI Architect Questions:
- "Designed multi-agent system with orchestrator, creative, and refinement agents"
- "BYOK architecture eliminates $150K/month AI costs at 10K DAU scale"
- "Provider abstraction layer supports 5 providers with unified interface"

### For AI PM Questions:
- "Used Jobs-to-be-Done to prioritize: 'save time' (Quick Read) > 'find job' (Matcher)"
- "Balanced user value (free AI) vs. business need (cost control) via BYOK"
- "Defined clear metrics: adoption rate, response time, quality score"

### For Technical Questions:
- "Key encryption: AES-256 with master key in Azure Key Vault"
- "Prompt engineering: 5-step self-correction for content refinement"
- "Caching strategy: 95% cache hit rate for repeated summaries"

---

**Next:** [WS3_CAREER_SERVICES_CHARTER.md](./WS3_CAREER_SERVICES_CHARTER.md) | **Back:** [WS1_PLATFORM_CHARTER.md](./WS1_PLATFORM_CHARTER.md)
