# Gate Review Criteria

> **Interview Quick Reference** `[TPM] [CONSULTANT] [FOUNDER]`
> 
> **Purpose:** Define Go/No-Go criteria for each project phase. Gates de-risk investment and enable pivot decisions.

---

## 1. Gate Framework Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    PROJECT GATE STRUCTURE                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌─────┐     ┌─────┐     ┌─────┐     ┌─────┐     ┌─────┐                  │
│   │ G0  │────►│ G1  │────►│ G2  │────►│ G3  │────►│ G4  │                  │
│   │Start│     │ MVP │     │ AI  │     │Scale│     │Profit│                 │
│   └─────┘     └─────┘     └─────┘     └─────┘     └─────┘                  │
│      │           │           │           │           │                      │
│   Month 0     Month 3     Month 6    Month 12    Month 18                  │
│      │           │           │           │           │                      │
│   $0         $100K       $260K       $450K       $610K                     │
│   (invested)                                                                │
│                                                                              │
│   At each gate:                                                             │
│   ✓ GO = Proceed to next phase                                              │
│   ✗ NO-GO = Pivot, pause, or terminate                                      │
│   ⟳ CONDITIONAL = Address gaps, re-review in 2 weeks                       │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Gate 0: Project Start

| Attribute | Detail |
|-----------|--------|
| **Timeline** | Month 0 |
| **Investment Unlocked** | $0 (sweat equity) |
| **Decision** | Should we start? |

### Entry Criteria

| Criterion | Required | Status |
|-----------|----------|--------|
| Problem validated (user interviews) | ✅ Yes | ✅ |
| Technical feasibility confirmed | ✅ Yes | ✅ |
| Founder commitment (6+ months) | ✅ Yes | ✅ |
| Development environment ready | ✅ Yes | ✅ |
| Basic roadmap defined | ✅ Yes | ✅ |

### Exit Criteria → G1

| Metric | Target | Actual |
|--------|--------|--------|
| User interviews completed | 10+ | TBD |
| Competitive analysis done | Yes | TBD |
| Tech stack finalized | Yes | ✅ |
| 3-month plan created | Yes | ✅ |

**Gate 0 Decision:** ✅ GO

---

## 3. Gate 1: MVP Launch

| Attribute | Detail |
|-----------|--------|
| **Timeline** | Month 3 |
| **Investment Unlocked** | $100K cumulative |
| **Decision** | Is MVP viable? Continue or pivot? |

### Exit Criteria

| Criterion | Target | Weight | Status |
|-----------|--------|--------|--------|
| **Core Platform Live** | Auth + Newsletter + Reading | Required | 🔴 |
| **MAU** | 500 users | 25% | 🔴 |
| **Quick Read Working** | AI summaries <3s | Required | 🔴 |
| **Retention D7** | 30%+ | 20% | 🔴 |
| **User Feedback (NPS)** | 20+ | 15% | 🔴 |
| **Bug Count (Critical)** | 0 | Required | 🔴 |
| **Uptime** | 99%+ | 10% | 🔴 |

### Scoring

| Score | Decision |
|-------|----------|
| 80-100% | ✅ GO to Phase 2 |
| 60-79% | ⟳ CONDITIONAL - Fix gaps, re-review |
| <60% | ✗ NO-GO - Pivot or terminate |

### Pivot Options if NO-GO

| Option | Trigger |
|--------|---------|
| Pivot to creator tools | Readers don't engage, creators do |
| Pivot to B2B only | Consumer acquisition too expensive |
| Pause and reassess | Technical blockers insurmountable |
| Terminate | No PMF signal after 3 months |

---

## 4. Gate 2: AI Agents Launch

| Attribute | Detail |
|-----------|--------|
| **Timeline** | Month 6 |
| **Investment Unlocked** | $260K cumulative |
| **Decision** | Do AI features add value? Scale or optimize? |

### Exit Criteria

| Criterion | Target | Weight | Status |
|-----------|--------|--------|--------|
| **Content Curator Live** | Generation + Refinement | Required | 🔴 |
| **Job Matcher Live** | Matching algorithm working | Required | 🔴 |
| **BYOK Adoption** | 30% of power users | 20% | 🔴 |
| **MAU** | 2,000 users | 20% | 🔴 |
| **Retention D30** | 20%+ | 20% | 🔴 |
| **AI Quality Rating** | 3.5+ / 5 | 15% | 🔴 |
| **Platform AI Cost** | <$200/month | 10% | 🔴 |

### Key Questions

1. Are users actually using AI features?
2. Is BYOK adoption reducing platform costs?
3. Does AI improve retention vs. non-AI users?
4. Is job matching providing value?

### Pivot Options if NO-GO

| Option | Trigger |
|--------|---------|
| Simplify AI (summaries only) | Complex features unused |
| Drop BYOK, subsidize AI | Users won't bring keys |
| Focus on career features | Job matching high value, content low |
| License AI tech to others | Tech works, product doesn't |

---

## 5. Gate 3: Scale Readiness

| Attribute | Detail |
|-----------|--------|
| **Timeline** | Month 12 |
| **Investment Unlocked** | $450K cumulative |
| **Decision** | Ready for growth investment? Or bootstrap? |

### Exit Criteria

| Criterion | Target | Weight | Status |
|-----------|--------|--------|--------|
| **MAU** | 10,000 users | 20% | 🔴 |
| **MRR** | $10,000 | 25% | 🔴 |
| **LTV:CAC** | 3x+ | 15% | 🔴 |
| **Retention D30** | 25%+ | 15% | 🔴 |
| **Job Listings Posted** | 100 | 10% | 🔴 |
| **SOC 2 Type I Started** | Yes | Required | 🔴 |
| **Team Size** | 4+ FTE | 5% | 🔴 |

### Key Questions

1. Is revenue growing predictably?
2. Can we acquire users profitably?
3. Are enterprises asking for SOC 2?
4. Do we have team capacity to scale?

### Decision Options

| Outcome | Criteria | Next Steps |
|---------|----------|------------|
| ✅ GO (Raise) | 80%+ score, investor interest | Prepare Series A |
| ✅ GO (Bootstrap) | 70%+ score, profitable | Reinvest revenue |
| ⟳ CONDITIONAL | 60-70%, potential visible | 3-month extension |
| ✗ NO-GO | <60%, no clear path | Lifestyle business or exit |

---

## 6. Gate 4: Profitability

| Attribute | Detail |
|-----------|--------|
| **Timeline** | Month 18 |
| **Investment Unlocked** | $610K cumulative |
| **Decision** | Sustainable business? Series A or self-sustaining? |

### Exit Criteria

| Criterion | Target | Weight | Status |
|-----------|--------|--------|--------|
| **MAU** | 50,000 users | 15% | 🔴 |
| **MRR** | $50,000 | 25% | 🔴 |
| **Net Profit Margin** | Positive | Required | 🔴 |
| **LTV:CAC** | 5x+ | 15% | 🔴 |
| **Retention D90** | 15%+ | 10% | 🔴 |
| **Marketplace GMV** | $10K/month | 10% | 🔴 |
| **SOC 2 Type II** | In progress | 10% | 🔴 |

### Success Outcomes

| Outcome | Description |
|---------|-------------|
| **Series A Ready** | Strong metrics, raise $2-5M |
| **Self-Sustaining** | Profitable, grow organically |
| **Acquisition Target** | Strategic value, exit $10-30M |
| **Lifestyle Business** | Profitable, small team, sustainable |

---

## 7. Gate Review Process

### Pre-Review (1 Week Before)

1. Gather all metrics and evidence
2. Complete self-assessment scorecard
3. Document blockers and risks
4. Prepare pivot options if needed

### Review Meeting

| Agenda Item | Time | Owner |
|-------------|------|-------|
| Metrics Review | 20 min | PM |
| Demo (if applicable) | 15 min | Eng |
| Risk Assessment | 10 min | CTO |
| Decision Discussion | 15 min | All |

### Post-Review

| If GO | If CONDITIONAL | If NO-GO |
|-------|----------------|----------|
| Document lessons | Define gaps | Document learnings |
| Plan next phase | Set remediation plan | Execute pivot plan |
| Unlock budget | 2-week re-review | Communicate decision |

---

## 8. Gate Review Scorecard Template

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    GATE [X] SCORECARD                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   Date: ____________          Reviewer: ____________                        │
│                                                                              │
│   CRITERIA                           TARGET    ACTUAL    SCORE              │
│   ──────────────────────────────────────────────────────────────            │
│   [Required] Criterion 1             [   ]     [   ]     [P/F]              │
│   [Required] Criterion 2             [   ]     [   ]     [P/F]              │
│   [20%] Criterion 3                  [   ]     [   ]     [  %]              │
│   [15%] Criterion 4                  [   ]     [   ]     [  %]              │
│   ...                                                                        │
│                                                                              │
│   TOTAL WEIGHTED SCORE: ________%                                           │
│                                                                              │
│   REQUIRED CRITERIA PASSED: [ ] Yes  [ ] No                                 │
│                                                                              │
│   DECISION: [ ] GO   [ ] CONDITIONAL   [ ] NO-GO                            │
│                                                                              │
│   NOTES:                                                                    │
│   ___________________________________________________________________       │
│   ___________________________________________________________________       │
│                                                                              │
│   NEXT STEPS:                                                               │
│   ___________________________________________________________________       │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 9. Interview Talking Points

### For Gate Review Questions:
- "4 gates from MVP to profitability, each with weighted exit criteria"
- "Required criteria must pass; weighted criteria determine GO/CONDITIONAL/NO-GO"
- "80%+ = GO, 60-79% = CONDITIONAL, <60% = NO-GO"

### For Decision-Making Questions:
- "Each gate has explicit pivot options if NO-GO—fail fast"
- "Investment unlocks only after passing gates—de-risks capital"
- "Gate reviews include metrics, demo, risk assessment, and decision"

### For Program Management Questions:
- "Pre-review process ensures readiness 1 week before"
- "Scorecard template standardizes evaluation"
- "Post-review actions documented regardless of outcome"

---

**Next:** [../04_Financial/PRICING_STRATEGY.md](../04_Financial/PRICING_STRATEGY.md) | **Back:** [DECISION_LOG.md](./DECISION_LOG.md)
