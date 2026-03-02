# Unit Economics

> **Interview Quick Reference** `[CONSULTANT] [FOUNDER] [AI PM]`
> 
> **Key Metrics:** LTV $45 | CAC $8 | LTV:CAC 5.6x | Payback 4 months | Gross Margin 75%

---

## 1. Key Metrics Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    UNIT ECONOMICS DASHBOARD                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐            │
│   │      LTV        │  │      CAC        │  │   LTV : CAC     │            │
│   │      $45        │  │       $8        │  │      5.6x       │            │
│   │   (lifetime)    │  │  (acquisition)  │  │   (target >3x)  │            │
│   └─────────────────┘  └─────────────────┘  └─────────────────┘            │
│                                                                              │
│   ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐            │
│   │    Payback      │  │  Gross Margin   │  │  Churn Rate     │            │
│   │   4 months      │  │      75%        │  │    8%/month     │            │
│   │ (target <12mo)  │  │  (target >70%)  │  │ (target <10%)   │            │
│   └─────────────────┘  └─────────────────┘  └─────────────────┘            │
│                                                                              │
│   STATUS: ✅ Healthy     │ All metrics within benchmarks                    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Customer Lifetime Value (LTV)

### LTV Calculation

```
LTV = ARPU × Gross Margin × Customer Lifetime

Where:
• ARPU (Average Revenue Per User) = $5/month
• Gross Margin = 75%
• Customer Lifetime = 1 / Churn Rate = 1 / 0.08 = 12.5 months

LTV = $5 × 0.75 × 12.5 = $46.88 ≈ $45
```

### LTV by Segment

| Segment | ARPU | Lifetime | Gross Margin | LTV |
|---------|------|----------|--------------|-----|
| **Free Users** | $0 | N/A | N/A | $0 |
| **Premium Readers** | $5 | 12.5 mo | 75% | $45 |
| **Team Users** | $15 | 18 mo | 75% | $202 |
| **Job Posters (B2B)** | $100 avg | 6 posts | 90% | $540 |
| **Mentors** | $200 avg | 24 mo | 20% (fee) | $960 |

### LTV Drivers

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    LTV IMPROVEMENT LEVERS                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   1. REDUCE CHURN (8% → 5%)                                                 │
│      LTV impact: $45 → $72 (+60%)                                           │
│      How: Better onboarding, more value, engagement loops                   │
│                                                                              │
│   2. INCREASE ARPU ($5 → $7)                                                │
│      LTV impact: $45 → $63 (+40%)                                           │
│      How: Upsell team tier, annual plans                                    │
│                                                                              │
│   3. IMPROVE MARGIN (75% → 85%)                                             │
│      LTV impact: $45 → $51 (+13%)                                           │
│      How: Infrastructure optimization, BYOK adoption                        │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Customer Acquisition Cost (CAC)

### CAC Calculation

```
CAC = Total Acquisition Spend / New Customers Acquired

Year 1 (Bootstrap):
• Acquisition Spend: $600 (tools only)
• New Customers: 100 paid
• CAC = $6

Year 2 (Growth):
• Acquisition Spend: $12,400
• New Customers: 2,000 paid
• CAC = $6.20

Year 3 (Scale):
• Acquisition Spend: $80,000
• New Customers: 10,000 paid
• CAC = $8
```

### CAC by Channel

| Channel | CAC | Quality | Scalability |
|---------|-----|---------|-------------|
| **Organic/SEO** | $0 | High | Medium |
| **Content Marketing** | $2 | High | High |
| **Referrals** | $3 | Very High | Medium |
| **Social Media** | $5 | Medium | Medium |
| **Paid (Google)** | $15 | Medium | High |
| **Paid (LinkedIn)** | $25 | High | High |

### Blended CAC Target

```
CHANNEL MIX OPTIMIZATION

Current (Year 1):
├── Organic: 50% × $0 = $0
├── Content: 30% × $2 = $0.60
├── Referral: 20% × $3 = $0.60
└── Blended CAC = $1.20 (excellent)

Target (Year 3):
├── Organic: 30% × $0 = $0
├── Content: 25% × $2 = $0.50
├── Referral: 15% × $3 = $0.45
├── Paid (Google): 20% × $15 = $3.00
├── Paid (LinkedIn): 10% × $25 = $2.50
└── Blended CAC = $6.45 → round to $8 with buffer
```

---

## 4. LTV:CAC Ratio

### Calculation & Benchmarks

| Metric | Letterstack | Good | Excellent |
|--------|-------------|------|-----------|
| **LTV:CAC** | 5.6x | >3x | >5x ✅ |
| **Interpretation** | For every $1 spent, get $5.60 back | Sustainable | Highly efficient |

### LTV:CAC by Segment

| Segment | LTV | CAC | Ratio | Verdict |
|---------|-----|-----|-------|---------|
| Premium Readers | $45 | $8 | 5.6x | ✅ Healthy |
| Team Users | $202 | $20 | 10.1x | ✅ Excellent |
| Job Posters | $540 | $50 | 10.8x | ✅ Excellent |
| Mentors | $960 | $10 | 96x | ✅ Exceptional |

---

## 5. Payback Period

### Calculation

```
Payback Period = CAC / (ARPU × Gross Margin)

= $8 / ($5 × 0.75)
= $8 / $3.75
= 2.1 months

With safety buffer: ~4 months
```

### Payback by Segment

| Segment | CAC | Monthly Margin | Payback |
|---------|-----|----------------|---------|
| Premium Readers | $8 | $3.75 | 2.1 mo |
| Team Users | $20 | $11.25 | 1.8 mo |
| Job Posters | $50 | $90 | 0.6 mo |

---

## 6. Gross Margin Analysis

### Cost Structure

| Cost Item | Per User/Month | % of ARPU |
|-----------|----------------|-----------|
| **Infrastructure** | $0.50 | 10% |
| **AI (BYOK users)** | $0.00 | 0% |
| **AI (Non-BYOK)** | $0.30 | 6% |
| **Email (Resend)** | $0.05 | 1% |
| **Support** | $0.20 | 4% |
| **Payment Processing** | $0.20 | 4% |
| **Total COGS** | $1.25 | 25% |
| **Gross Margin** | $3.75 | **75%** |

### Margin Improvement Path

| Initiative | Current | Target | Impact |
|------------|---------|--------|--------|
| BYOK adoption 50%+ | 75% | 80% | +5% margin |
| Infra optimization | 75% | 78% | +3% margin |
| Annual plans (no payment fee) | 75% | 77% | +2% margin |
| **Combined** | **75%** | **85%** | **+10%** |

---

## 7. Cohort Analysis

### Monthly Cohort Retention

| Cohort | M0 | M1 | M2 | M3 | M6 | M12 |
|--------|-----|-----|-----|-----|-----|-----|
| Jan 26 | 100% | 65% | 55% | 48% | 35% | 25% |
| Feb 26 | 100% | 68% | 58% | 52% | - | - |
| Mar 26 | 100% | 70% | 60% | - | - | - |
| **Target** | 100% | 70% | 60% | 50% | 35% | 25% |

### Revenue Cohort

| Cohort Size | M0 MRR | M6 MRR | M12 MRR | Retention |
|-------------|--------|--------|---------|-----------|
| 100 users | $500 | $175 | $125 | 25% |
| Revenue/Initial | 100% | 35% | 25% | - |

---

## 8. Break-Even Analysis

### Monthly Break-Even

```
Fixed Costs (Monthly):
├── Infrastructure: $130
├── Tools: $100
├── Founder salary: $0 (equity)
└── Total: $230/month

Contribution Margin per User: $3.75

Break-Even Users = $230 / $3.75 = 62 paid users
```

### Annual Break-Even

| Year | Fixed Costs | Paid Users Needed | Target Users |
|------|-------------|-------------------|--------------|
| 1 | $3,000 | 800 | 100 |
| 2 | $25,000 | 6,667 | 2,000 |
| 3 | $100,000 | 26,667 | 10,000 |

**Year 1-2:** Operating at loss, investment phase
**Year 3:** Break-even at ~6,700 paid users, profit above

---

## 9. Sensitivity Analysis

### LTV Sensitivity to Churn

| Monthly Churn | Lifetime | LTV | Change |
|--------------|----------|-----|--------|
| 5% | 20 mo | $75 | +67% |
| 8% (base) | 12.5 mo | $45 | - |
| 10% | 10 mo | $37.50 | -17% |
| 15% | 6.7 mo | $25 | -44% |

### LTV:CAC Sensitivity

| Scenario | LTV | CAC | Ratio |
|----------|-----|-----|-------|
| Optimistic | $75 | $5 | 15x |
| Base | $45 | $8 | 5.6x |
| Conservative | $30 | $12 | 2.5x |

---

## 10. Benchmark Comparison

| Metric | Letterstack | Substack (est.) | Beehiiv (est.) | SaaS Avg |
|--------|-------------|-----------------|----------------|----------|
| LTV | $45 | $60 | $400 | $500 |
| CAC | $8 | $20 | $100 | $150 |
| LTV:CAC | 5.6x | 3x | 4x | 3.3x |
| Payback | 4 mo | 8 mo | 6 mo | 12 mo |
| Gross Margin | 75% | 85% | 70% | 70% |

---

## 11. Interview Talking Points

### For Unit Economics Questions:
- "LTV $45 with 12.5-month average lifetime, 75% gross margin"
- "CAC $8 blended, mostly organic—LTV:CAC of 5.6x"
- "4-month payback period, well under 12-month benchmark"

### For Business Model Questions:
- "BYOK eliminates AI COGS for 50%+ of users—unique margin advantage"
- "B2B segments (job posters, mentors) have 10x+ LTV:CAC"
- "Break-even at 6,700 paid users, targeting 10K in Year 3"

### For Financial Analysis Questions:
- "Churn sensitivity: 5% churn doubles LTV to $75"
- "Channel mix optimization keeps CAC low as we scale"
- "Gross margin improvable to 85% with infrastructure optimization"

---

**Next:** [../05_Execution/SPRINT_TEMPLATE.md](../05_Execution/SPRINT_TEMPLATE.md) | **Back:** [PRICING_STRATEGY.md](./PRICING_STRATEGY.md)
