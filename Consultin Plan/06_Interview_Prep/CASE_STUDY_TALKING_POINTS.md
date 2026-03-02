# Case Study Talking Points

> **Interview Quick Reference** `[ALL ROLES]`
> 
> **Purpose:** Ready-to-use talking points for discussing Letterstack as a case study in interviews across all target roles.

---

## 1. 30-Second Pitch (All Roles)

> "I'm building Letterstack, an AI-powered newsletter reading platform that helps professionals discover, summarize, and act on newsletter content. Unlike Substack which charges creators 10%, we're free for creators and monetize through B2B job listings and AI-powered career services. Our BYOK architecture lets users bring their own AI keys, eliminating $150K/month in potential AI costs at scale. We're targeting 100K users and $1.8M ARR by year 3."

---

## 2. Role-Specific Talking Points

### AI Principal Solution Architect

| Question Type | Talking Point |
|---------------|---------------|
| **System Design** | "Multi-agent AI architecture with Orchestrator routing to specialized agents (Content Curator, Job Matcher). Each agent has optimized prompts for its specific task." |
| **Trade-offs** | "Chose BYOK over platform-provided AI—shifts cost to users but eliminates $150K/month infrastructure risk and gives users control over their data." |
| **Scalability** | "Designed for horizontal scaling: stateless API, PostgreSQL with read replicas, CDN for static assets, queue-based agent processing." |
| **AI Safety** | "Prompt injection prevention through input sanitization, output validation, and no PII in prompts. Keys encrypted with AES-256, stored in Azure Key Vault." |
| **Provider Strategy** | "Abstraction layer supports OpenAI, Gemini, Claude, Azure OpenAI—no vendor lock-in, users choose their provider." |

### AI Product Manager

| Question Type | Talking Point |
|---------------|---------------|
| **Product Vision** | "Transform newsletter reading from passive consumption to active career development—read, learn, get matched to jobs, connect with mentors." |
| **Prioritization** | "Used RICE framework: Quick Read (R:High, I:High, C:Low, E:Low) shipped first; Knowledge Graph (R:Med, I:High, C:High, E:High) deferred to H3." |
| **Metrics** | "North star: Weekly Active Readers. Supporting metrics: Quick Read usage, Job Match rate, Retention D30." |
| **AI Product Decisions** | "BYOK was controversial—users manage complexity but get cost control. Data shows power users (20%) strongly prefer it." |
| **Roadmap** | "Three horizons: H1 (core reading), H2 (AI agents + career), H3 (marketplaces + knowledge graph). Clear gate criteria between phases." |

### Technical Program Manager

| Question Type | Talking Point |
|---------------|---------------|
| **Program Structure** | "6 workstreams with dedicated charters, RACI matrices, and weekly syncs. Platform (WS1) is critical path for all others." |
| **Risk Management** | "Identified 20 risks across 5 categories. Top risk: Key person dependency (score 16)—mitigated by documentation and early hiring." |
| **Governance** | "4 gate reviews (MVP, AI, Scale, Profit) with weighted exit criteria. 80%+ = GO, 60-79% = CONDITIONAL, <60% = NO-GO." |
| **Status Reporting** | "Weekly for team, monthly for stakeholders, quarterly for board. RAG status provides at-a-glance health." |
| **Change Control** | "4-tier changes with escalating approval: Minor (PM, 24h), Moderate (PM+CTO), Major (Founder), Critical (CCB)." |

### Strategy Consultant

| Question Type | Talking Point |
|---------------|---------------|
| **Market Sizing** | "Newsletter market $10B by 2027, growing 15% CAGR. TAM $10B, SAM $2B (English professionals), SOM $200M (AI-native segment)." |
| **Competitive Position** | "Blue ocean strategy: Substack focuses on creators (charges 10%), we focus on readers (free) with AI differentiation." |
| **Business Model** | "Three revenue streams: Premium subs ($5/mo), B2B job listings ($50-200), Marketplace commissions (15-20%). B2B subsidizes B2C." |
| **Unit Economics** | "LTV $45, CAC $8, LTV:CAC 5.6x, 4-month payback. BYOK improves gross margin from 65% to 75%." |
| **Growth Strategy** | "AARRR framework: Organic acquisition (SEO/content), activation (3 newsletters in 7 days), retention (daily digest), referral (K=0.3)." |

### Founder / CTO

| Question Type | Talking Point |
|---------------|---------------|
| **Why This Problem** | "I spent hours reading newsletters but couldn't act on insights. No tool connected reading to career outcomes." |
| **Why Me** | "Technical background (full-stack), domain expertise (newsletter reader), and unique insight (readers are underserved)." |
| **Traction** | "MVP live with [X] users, [Y]% D7 retention, positive NPS. Validated core hypothesis: AI summaries save 70% reading time." |
| **Team Building** | "Hiring plan: Engineer (M4), PM (M7), CTO (M9), Growth (M14). Equity pool 15%, vesting 4 years with 1-year cliff." |
| **Funding Ask** | "Pre-seed $250K for 12-month runway: 60% product/eng, 20% infrastructure, 15% marketing, 5% ops." |

---

## 3. STAR Stories

### Story 1: Solving AI Cost Problem (Technical Decision)

| Component | Detail |
|-----------|--------|
| **Situation** | Projected AI costs would reach $150K/month at 100K users, making business unsustainable |
| **Task** | Find architectural solution that maintains AI features without platform cost burden |
| **Action** | Designed BYOK architecture—users bring own API keys, encrypted with AES-256, stored in Key Vault. Built provider abstraction layer supporting 4 AI providers. |
| **Result** | Eliminated AI COGS from platform, improved gross margin from 65% to 75%, users report satisfaction with cost control |

### Story 2: Handling Scope Creep (Program Management)

| Component | Detail |
|-----------|--------|
| **Situation** | Team wanted to add Knowledge Graph feature to MVP, would delay launch by 2 months |
| **Task** | Evaluate trade-off and make recommendation |
| **Action** | Ran RICE scoring, identified Knowledge Graph as H3 (future bet), facilitated CCB discussion, documented decision in ADR |
| **Result** | MVP launched on time, Knowledge Graph moved to roadmap with clear gate criteria, team aligned on priorities |

### Story 3: Pivoting Strategy (Product/Business)

| Component | Detail |
|-----------|--------|
| **Situation** | Initial focus on creators (like Substack), but user research showed readers had bigger pain points |
| **Task** | Validate pivot thesis and realign product strategy |
| **Action** | Conducted 20 user interviews, analyzed competitor gaps, identified "free for creators + AI for readers" positioning |
| **Result** | Differentiated from Substack/Beehiiv, created unique value prop, defined path to profitability via B2B |

---

## 4. Framework Demonstrations

### When Asked: "Walk me through how you'd approach..."

| Framework | When to Use | Letterstack Example |
|-----------|-------------|---------------------|
| **BCG Three Horizons** | Resource allocation | H1:Platform(50%), H2:AI+Career(40%), H3:Marketplaces(10%) |
| **Porter's Five Forces** | Industry analysis | Low barriers, high buyer power, differentiate on AI |
| **RICE** | Prioritization | Quick Read: R=8, I=10, C=2, E=1 → Score 40 |
| **AARRR** | Growth | Acquisition→Activation→Retention→Revenue→Referral |
| **NIST CSF** | Security | Identify→Protect→Detect→Respond→Recover |

---

## 5. Numbers to Remember

| Category | Metric | Value |
|----------|--------|-------|
| **Market** | TAM | $10B |
| **Market** | Annual growth | 15% CAGR |
| **Product** | Quick Read time | <3 seconds |
| **Product** | Target MAU (Y3) | 100,000 |
| **Financial** | MRR target (Y3) | $150K |
| **Financial** | ARR target (Y3) | $1.8M |
| **Unit Econ** | LTV | $45 |
| **Unit Econ** | CAC | $8 |
| **Unit Econ** | LTV:CAC | 5.6x |
| **Unit Econ** | Payback | 4 months |
| **Unit Econ** | Gross margin | 75% |
| **Investment** | Pre-seed ask | $250K |
| **AI** | Cost savings (BYOK) | $150K/month |

---

## 6. Handling Tough Questions

### "Why will you win against Substack?"

> "Substack won the creator war—we're not competing there. We're building the reader platform they ignored. Our AI summarizes their content, matches readers to jobs, and monetizes through B2B. We're complementary, not competitive."

### "What if OpenAI/Google builds this?"

> "They'll build general tools, not vertical solutions. Our moat is the integrated experience: read newsletter → AI summary → job match → mentor booking. Plus, BYOK means we work with any AI provider—we're not threatened by provider competition."

### "What's your unfair advantage?"

> "Three things: (1) BYOK architecture eliminates AI costs and creates switching cost; (2) Free-for-creator model will attract top newsletters away from Substack; (3) Career services create data flywheel—more users, better matches, higher value."

### "Why will users pay $5/month?"

> "Our power users save 5+ hours weekly with Quick Read. That's $1/hour—cheaper than coffee. Plus, job matching has direct ROI—one good job lead pays for years of premium."

---

## 7. Questions to Ask Them

### For AI Architect Roles:
- "How do you handle AI cost management at scale?"
- "What's your approach to multi-model architectures?"

### For AI PM Roles:
- "How do you measure AI feature success beyond engagement?"
- "What's your framework for AI product prioritization?"

### For TPM Roles:
- "How do you structure programs with high technical uncertainty?"
- "What's your approach to cross-functional dependency management?"

### For Consultant Roles:
- "What's the typical engagement structure for digital transformation?"
- "How do you balance build vs. buy recommendations?"

---

**Next:** [ROLE_SPECIFIC_PREP.md](./ROLE_SPECIFIC_PREP.md) | **Back:** [../05_Execution/CHANGE_CONTROL.md](../05_Execution/CHANGE_CONTROL.md)
