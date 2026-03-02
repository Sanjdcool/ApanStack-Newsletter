# Decision Log (ADRs)

> **Interview Quick Reference** `[AI ARCHITECT] [TPM] [CONSULTANT]`
> 
> **Purpose:** Document key architectural and strategic decisions with context and rationale. Essential for onboarding and reversibility analysis.

---

## 1. Decision Log Format

Each decision follows Architecture Decision Record (ADR) format:

| Field | Description |
|-------|-------------|
| **ID** | Unique identifier (ADR-XXX) |
| **Title** | Brief description |
| **Status** | Proposed / Accepted / Deprecated / Superseded |
| **Context** | Why decision needed |
| **Decision** | What was decided |
| **Rationale** | Why this option |
| **Alternatives** | What else was considered |
| **Consequences** | Trade-offs and implications |

---

## 2. Architecture Decisions

### ADR-001: Next.js as Frontend Framework

| Field | Content |
|-------|---------|
| **Status** | ✅ Accepted |
| **Date** | 2026-01-01 |
| **Context** | Need full-stack framework for MVP speed |
| **Decision** | Use Next.js 15 with App Router |
| **Rationale** | SSR/SSG, API routes, React ecosystem, Vercel deployment |
| **Alternatives** | Remix (smaller ecosystem), SvelteKit (learning curve), plain React (no SSR) |
| **Consequences** | Vendor affinity with Vercel, but can deploy anywhere |

---

### ADR-002: PostgreSQL as Primary Database

| Field | Content |
|-------|---------|
| **Status** | ✅ Accepted |
| **Date** | 2026-01-01 |
| **Context** | Need reliable, scalable relational database |
| **Decision** | PostgreSQL with Prisma ORM |
| **Rationale** | Type-safe ORM, great DX, free tiers (Supabase/Neon), Azure migration path |
| **Alternatives** | MongoDB (schema flexibility), MySQL (less features), Planetscale (no free tier) |
| **Consequences** | Relational model fits our data, Prisma migrations for schema changes |

---

### ADR-003: BYOK (Bring Your Own Key) for AI

| Field | Content |
|-------|---------|
| **Status** | ✅ Accepted |
| **Date** | 2026-01-15 |
| **Context** | AI API costs could reach $150K/month at scale |
| **Decision** | Users provide their own API keys, encrypted and stored securely |
| **Rationale** | Eliminates AI costs from platform, users control their spend |
| **Alternatives** | Platform pays (unsustainable), usage limits (poor UX), higher subscription (low conversion) |
| **Consequences** | Requires key encryption (AES-256), Key Vault integration, provider abstraction layer |

---

### ADR-004: Multi-Provider AI Architecture

| Field | Content |
|-------|---------|
| **Status** | ✅ Accepted |
| **Date** | 2026-01-15 |
| **Context** | Different users prefer different AI providers |
| **Decision** | Abstract AI calls behind provider interface supporting OpenAI, Gemini, Claude, Azure |
| **Rationale** | User choice, no vendor lock-in, competitive pricing options |
| **Alternatives** | Single provider (simpler but risky), LangChain (heavy dependency) |
| **Consequences** | Maintenance of 4+ provider implementations, unified response handling |

---

### ADR-005: Vercel for Initial Deployment

| Field | Content |
|-------|---------|
| **Status** | ✅ Accepted |
| **Date** | 2026-01-01 |
| **Context** | Need quick deployment for MVP validation |
| **Decision** | Deploy on Vercel (Hobby → Pro tier) |
| **Rationale** | Zero-config Next.js deployment, free tier, excellent DX |
| **Alternatives** | Azure (complex for MVP), AWS Amplify (less Next.js optimized), Railway (less mature) |
| **Consequences** | Easy start, will need migration to Azure for enterprise features |

---

### ADR-006: Azure as Long-Term Cloud

| Field | Content |
|-------|---------|
| **Status** | ✅ Accepted |
| **Date** | 2026-01-20 |
| **Context** | Vercel limited for enterprise needs (SOC 2, advanced networking) |
| **Decision** | Migrate to Azure Container Apps for production scale |
| **Rationale** | Azure for Students credits ($100), enterprise features, OpenAI partnership |
| **Alternatives** | AWS (complex pricing), GCP (less enterprise focus), stay Vercel (limits) |
| **Consequences** | Migration effort at ~10K users, Kubernetes-like abstractions |

---

## 3. Product Decisions

### ADR-007: Free for Creators Model

| Field | Content |
|-------|---------|
| **Status** | ✅ Accepted |
| **Date** | 2026-01-25 |
| **Context** | Substack charges 10% of creator revenue |
| **Decision** | Never charge creators revenue share |
| **Rationale** | Differentiation, attract best creators, monetize via B2B instead |
| **Alternatives** | 5% cut (still a cut), freemium tools (confusing) |
| **Consequences** | Must build strong B2B revenue (job listings, marketplace) |

---

### ADR-008: B2B Job Listings as Primary Revenue

| Field | Content |
|-------|---------|
| **Status** | ✅ Accepted |
| **Date** | 2026-01-25 |
| **Context** | Need revenue model that doesn't tax creators or users |
| **Decision** | Charge employers $50-200 per job listing |
| **Rationale** | Higher margins, scalable, aligns with career features |
| **Alternatives** | User subscriptions only (low conversion), ads (poor UX), affiliate (low margin) |
| **Consequences** | Need job seeker audience to attract employers |

---

### ADR-009: Multi-Agent AI System

| Field | Content |
|-------|---------|
| **Status** | ✅ Accepted |
| **Date** | 2026-02-01 |
| **Context** | Need specialized AI capabilities (content, matching, summarization) |
| **Decision** | Build multi-agent system with Orchestrator routing to specialized agents |
| **Rationale** | Separation of concerns, optimized prompts per task, easier testing |
| **Alternatives** | Single model (less optimized), hard-coded logic (not AI-native) |
| **Consequences** | More complex architecture, but more powerful and maintainable |

---

### ADR-010: 20% Marketplace Commission

| Field | Content |
|-------|---------|
| **Status** | ✅ Accepted |
| **Date** | 2026-02-01 |
| **Context** | Need pricing for mentor and project marketplaces |
| **Decision** | 20% commission on mentorship sessions, 15% on project contracts |
| **Rationale** | Industry standard (Topmate 10-20%, Upwork 10-20%),sustainable for platform |
| **Alternatives** | 10% (too low for support costs), 30% (too high, talent leaves) |
| **Consequences** | Must provide value (payments, disputes, discovery) to justify fee |

---

## 4. Security Decisions

### ADR-011: AES-256 for API Key Encryption

| Field | Content |
|-------|---------|
| **Status** | ✅ Accepted |
| **Date** | 2026-01-15 |
| **Context** | BYOK requires storing user API keys (sensitive) |
| **Decision** | Encrypt with AES-256-GCM, master key in Azure Key Vault |
| **Rationale** | Industry standard, FIPS compliant, HSM-backed in production |
| **Alternatives** | Environment variables (insecure), hashing (unusable), plain (unacceptable) |
| **Consequences** | Runtime decryption overhead (minimal), Key Vault dependency |

---

### ADR-012: NIST Cybersecurity Framework

| Field | Content |
|-------|---------|
| **Status** | ✅ Accepted |
| **Date** | 2026-01-28 |
| **Context** | Need security framework for compliance |
| **Decision** | Adopt NIST CSF (Identify, Protect, Detect, Respond, Recover) |
| **Rationale** | Industry recognized, maps to SOC 2, comprehensive |
| **Alternatives** | ISO 27001 (more complex), CIS Controls (less comprehensive) |
| **Consequences** | Structured security roadmap, easier SOC 2 preparation |

---

## 5. Process Decisions

### ADR-013: 2-Week Sprint Cadence

| Field | Content |
|-------|---------|
| **Status** | ✅ Accepted |
| **Date** | 2026-01-10 |
| **Context** | Need structured development process |
| **Decision** | 2-week sprints with planning, daily standups, retros |
| **Rationale** | Balance between agility and predictability |
| **Alternatives** | 1-week (too rushed), Kanban (less predictable), 4-week (too slow) |
| **Consequences** | Bi-weekly rhythm, sprint goals, velocity tracking |

---

### ADR-014: Gate Review for Phase Transitions

| Field | Content |
|-------|---------|
| **Status** | ✅ Accepted |
| **Date** | 2026-01-20 |
| **Context** | Need checkpoints before committing to next phase |
| **Decision** | Implement 4 gates (G1-G4) with clear exit criteria |
| **Rationale** | De-risks investment, allows pivot points |
| **Alternatives** | Continuous (no checkpoints), waterfall (no flexibility) |
| **Consequences** | Go/No-Go decisions at each gate, may delay next phase |

---

## 6. Decision Timeline

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    DECISION TIMELINE                                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   Jan 2026                                                                  │
│   ├── ADR-001: Next.js                                                      │
│   ├── ADR-002: PostgreSQL                                                   │
│   ├── ADR-005: Vercel                                                       │
│   ├── ADR-013: 2-Week Sprints                                               │
│   ├── ADR-003: BYOK Architecture                                            │
│   ├── ADR-004: Multi-Provider AI                                            │
│   ├── ADR-011: AES-256 Encryption                                           │
│   ├── ADR-006: Azure Long-Term                                              │
│   ├── ADR-014: Gate Reviews                                                 │
│   └── ADR-007: Free for Creators                                            │
│                                                                              │
│   Feb 2026                                                                  │
│   ├── ADR-008: B2B Job Revenue                                              │
│   ├── ADR-009: Multi-Agent AI                                               │
│   ├── ADR-010: Marketplace Commission                                       │
│   └── ADR-012: NIST Framework                                               │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 7. Pending Decisions

| ID | Title | Status | Target Date |
|----|-------|--------|-------------|
| ADR-015 | Payment processor (Stripe vs Razorpay) | 🟡 Proposed | Month 4 |
| ADR-016 | Mobile strategy (Native vs PWA vs RN) | 🟡 Proposed | Month 12 |
| ADR-017 | CDN provider (Cloudflare vs Vercel) | 🟡 Proposed | Month 6 |

---

## 8. Interview Talking Points

### For Architecture Questions:
- "Documented 14 ADRs covering stack, AI, security, and process decisions"
- "BYOK decision saves $150K/month at scale—most impactful technical choice"
- "Multi-provider abstraction prevents vendor lock-in for AI"

### For Decision-Making Questions:
- "Each ADR includes context, rationale, alternatives, and consequences"
- "Gate review system allows pivot points—fail fast if needed"
- "Technology choices balanced speed (Next.js, Vercel) with scale (Azure)"

### For Process Questions:
- "ADR format ensures decisions are documented and reversible"
- "Pending decisions tracked with target dates"
- "Timeline shows decision sequence and dependencies"

---

**Next:** [GATE_REVIEW_CRITERIA.md](./GATE_REVIEW_CRITERIA.md) | **Back:** [RISK_REGISTER.md](./RISK_REGISTER.md)
