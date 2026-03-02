# Risk Register

> **Interview Quick Reference** `[TPM] [CONSULTANT] [AI ARCHITECT]`
> 
> **Purpose:** Identify, assess, and mitigate project risks. Living document reviewed monthly.

---

## 1. Risk Assessment Framework

### Probability Scale

| Level | Score | Definition |
|-------|-------|------------|
| **Rare** | 1 | <10% chance |
| **Unlikely** | 2 | 10-25% chance |
| **Possible** | 3 | 25-50% chance |
| **Likely** | 4 | 50-75% chance |
| **Almost Certain** | 5 | >75% chance |

### Impact Scale

| Level | Score | Definition |
|-------|-------|------------|
| **Negligible** | 1 | Minor delay, <$1K cost |
| **Minor** | 2 | 1-week delay, $1-5K cost |
| **Moderate** | 3 | 2-4 week delay, $5-20K cost |
| **Major** | 4 | 1-3 month delay, $20-50K cost |
| **Severe** | 5 | >3 month delay, >$50K cost, project failure |

### Risk Score Matrix

```
                    IMPACT
           1    2    3    4    5
         ┌────┬────┬────┬────┬────┐
       5 │ 5  │ 10 │ 15 │ 20 │ 25 │  ← Critical (20-25)
         ├────┼────┼────┼────┼────┤
       4 │ 4  │ 8  │ 12 │ 16 │ 20 │  ← High (12-19)
P        ├────┼────┼────┼────┼────┤
R      3 │ 3  │ 6  │ 9  │ 12 │ 15 │  ← Medium (6-11)
O        ├────┼────┼────┼────┼────┤
B      2 │ 2  │ 4  │ 6  │ 8  │ 10 │  ← Low (1-5)
         ├────┼────┼────┼────┼────┤
       1 │ 1  │ 2  │ 3  │ 4  │ 5  │
         └────┴────┴────┴────┴────┘
```

---

## 2. Strategic Risks

| ID | Risk | Prob | Impact | Score | Mitigation | Owner | Status |
|----|------|------|--------|-------|------------|-------|--------|
| S1 | **No Product-Market Fit** | 3 | 5 | 15 | Gate reviews, user validation, pivot readiness | Founder | 🟡 Active |
| S2 | **Competition copies features** | 4 | 3 | 12 | Speed to market, build network effects | Founder | 🟡 Active |
| S3 | **Funding gap** | 2 | 5 | 10 | Bootstrap path exists, revenue early | Founder | 🟢 Mitigated |
| S4 | **Regulatory changes (AI)** | 2 | 4 | 8 | Monitor EU AI Act, flexible architecture | CTO | 🟢 Monitoring |

---

## 3. Technical Risks

| ID | Risk | Prob | Impact | Score | Mitigation | Owner | Status |
|----|------|------|--------|-------|------------|-------|--------|
| T1 | **AI quality inconsistent** | 3 | 4 | 12 | Prompt engineering, fallbacks, user feedback | CTO | 🟡 Active |
| T2 | **BYOK key compromise** | 2 | 5 | 10 | AES-256, Key Vault, audit logs | CTO | 🟢 Mitigated |
| T3 | **Newsletter parsing fails** | 3 | 3 | 9 | Multiple parsers, fallback to raw | Eng | 🟡 Active |
| T4 | **Database scaling limits** | 2 | 4 | 8 | Start Supabase, plan Azure migration | CTO | 🟢 Planned |
| T5 | **Third-party API changes** | 3 | 3 | 9 | Abstraction layers, mock fallbacks | Eng | 🟡 Active |
| T6 | **Security breach** | 2 | 5 | 10 | NIST framework, pen testing, SOC 2 | CTO | 🟡 Active |

---

## 4. Operational Risks

| ID | Risk | Prob | Impact | Score | Mitigation | Owner | Status |
|----|------|------|--------|-------|------------|-------|--------|
| O1 | **Key person dependency** | 4 | 4 | 16 | Documentation, hire early, cross-train | Founder | 🔴 High |
| O2 | **Hiring delays** | 3 | 3 | 9 | Pipeline ready, contractor backup | Founder | 🟡 Active |
| O3 | **Scope creep** | 3 | 3 | 9 | Gate reviews, strict prioritization | PM | 🟡 Active |
| O4 | **Burnout (solo founder)** | 3 | 4 | 12 | Sustainable pace, delegate, vacation | Founder | 🟡 Active |
| O5 | **Vendor lock-in** | 2 | 3 | 6 | Multi-cloud design, abstraction | CTO | 🟢 Mitigated |

---

## 5. Financial Risks

| ID | Risk | Prob | Impact | Score | Mitigation | Owner | Status |
|----|------|------|--------|-------|------------|-------|--------|
| F1 | **AI costs explode** | 2 | 4 | 8 | BYOK model eliminates | Founder | 🟢 Mitigated |
| F2 | **Low conversion to paid** | 3 | 4 | 12 | A/B test pricing, value gating | PM | 🟡 Active |
| F3 | **B2B sales slow** | 3 | 3 | 9 | Start free, prove ROI | Growth | 🟡 Active |
| F4 | **Payment disputes (marketplace)** | 3 | 3 | 9 | Escrow, clear policies | PM | 🟡 Planned |

---

## 6. Market Risks

| ID | Risk | Prob | Impact | Score | Mitigation | Owner | Status |
|----|------|------|--------|-------|------------|-------|--------|
| M1 | **Newsletter market saturation** | 2 | 3 | 6 | Differentiate with AI + Career | Founder | 🟢 Mitigated |
| M2 | **User acquisition cost rises** | 3 | 3 | 9 | Organic/SEO first, referrals | Growth | 🟡 Active |
| M3 | **Creator exodus to competitors** | 2 | 4 | 8 | Free model, better tools | PM | 🟡 Active |
| M4 | **Economic downturn** | 2 | 4 | 8 | Lean operations, low burn | Founder | 🟢 Monitoring |

---

## 7. Risk Heat Map

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    RISK HEAT MAP                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   CRITICAL (20-25)                                                          │
│   ─────────────────                                                         │
│   (none currently)                                                          │
│                                                                              │
│   HIGH (12-19)                                                              │
│   ────────────                                                              │
│   • O1: Key person dependency (16) 🔴                                       │
│   • S1: No PMF (15)                                                         │
│   • T1: AI quality (12)                                                     │
│   • S2: Competition (12)                                                    │
│   • O4: Burnout (12)                                                        │
│   • F2: Low conversion (12)                                                 │
│                                                                              │
│   MEDIUM (6-11)                                                             │
│   ─────────────                                                             │
│   • T2: Key compromise (10)                                                 │
│   • T6: Security breach (10)                                                │
│   • S3: Funding gap (10)                                                    │
│   • T3, T4, T5, O2, O3, F3, F4, M2, M3, M4                                 │
│                                                                              │
│   LOW (1-5)                                                                 │
│   ─────────                                                                 │
│   • O5: Vendor lock-in (6)                                                  │
│   • M1: Market saturation (6)                                               │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 8. Top 5 Risks (Action Required)

### 1. O1: Key Person Dependency (Score: 16) 🔴

| Aspect | Detail |
|--------|--------|
| **Risk** | Solo founder = single point of failure |
| **Trigger** | Illness, burnout, unexpected event |
| **Mitigation** | Document everything, hire by Month 4, cross-train |
| **Contingency** | Contractor network on standby |
| **Review** | Weekly |

### 2. S1: No Product-Market Fit (Score: 15)

| Aspect | Detail |
|--------|--------|
| **Risk** | Users don't value AI summaries or job matching |
| **Trigger** | Low retention, poor feedback |
| **Mitigation** | Gate reviews, user interviews, NPS tracking |
| **Contingency** | Pivot to creator tools or B2B focus |
| **Review** | Monthly |

### 3. T1: AI Quality Inconsistent (Score: 12)

| Aspect | Detail |
|--------|--------|
| **Risk** | Summaries inaccurate, job matches poor |
| **Trigger** | User complaints, low ratings |
| **Mitigation** | Prompt engineering, feedback loops, model upgrades |
| **Contingency** | Fallback to simpler extraction |
| **Review** | Bi-weekly |

### 4. O4: Founder Burnout (Score: 12)

| Aspect | Detail |
|--------|--------|
| **Risk** | Unsustainable pace leads to errors, health issues |
| **Trigger** | 80+ hour weeks, missed personal commitments |
| **Mitigation** | Cap at 50 hours, delegate, weekly day off |
| **Contingency** | Pause non-critical features |
| **Review** | Weekly self-check |

### 5. F2: Low Conversion to Paid (Score: 12)

| Aspect | Detail |
|--------|--------|
| **Risk** | Users love free, won't pay $5/month |
| **Trigger** | <2% conversion after 3 months |
| **Mitigation** | A/B test pricing, improve premium features |
| **Contingency** | Pivot to B2B-only revenue |
| **Review** | Monthly |

---

## 9. Risk Review Cadence

| Review Type | Frequency | Attendees | Output |
|-------------|-----------|-----------|--------|
| Risk Review | Monthly | Founder, CTO, PM | Updated register |
| Critical Risks | Weekly | Founder | Status update |
| Post-Incident | As needed | All relevant | Lessons learned |
| Quarterly Deep Dive | Quarterly | Leadership | Strategic review |

---

## 10. Interview Talking Points

### For Risk Management Questions:
- "Identified 20 risks across 5 categories, scored by probability × impact"
- "Top risk: Key person dependency (score 16)—mitigated by documentation and early hiring"
- "BYOK architecture mitigates AI cost risk from 'likely' to 'near-zero'"

### For Problem-Solving Questions:
- "For each risk: trigger conditions, mitigations, and contingency plans"
- "Monthly risk review with updated scores and action items"
- "Risk heat map prioritizes focus—currently 6 high-priority risks"

### For TPM Questions:
- "Risks mapped to owners with clear accountability"
- "Escalation path for risks crossing thresholds"
- "Contingency plans ready for top 5 risks"

---

**Next:** [DECISION_LOG.md](./DECISION_LOG.md) | **Back:** [RACI_MATRIX.md](./RACI_MATRIX.md)
