# Beta Sprint 2: Growth Validation

> **Timing**: After Phase 3 completion (Sprint 14) | **Duration**: 2 weeks  
> **Goal**: Expand to 20–50 users across 5–10 organizations, validate product-market fit, stress-test multi-tenant isolation, validate pricing, and prepare go-to-market  
> **Status**: `NOT_STARTED`

---

## 📋 Checklist

### Week 1: Scale & Monitor
- [ ] **B3.1** Onboard 20–50 users across 5–10 different organizations
- [ ] **B3.2** Include diversity: 3+ industries (retail, education, healthcare, D2C, services)
- [ ] **B3.3** Monitor multi-tenant isolation (verify org A cannot see org B data)
- [ ] **B3.4** Track concurrent usage patterns (peak times, API load)
- [ ] **B3.5** Monitor error rates, response times, queue depths
- [ ] **B3.6** Run NPS (Net Promoter Score) survey

### Week 2: Validate & Plan Launch
- [ ] **B4.1** Analyze usage data: DAU/MAU ratio, feature heatmap, retention curve
- [ ] **B4.2** Validate pricing tiers with actual users (₹0 / ₹999 / ₹1,999 / ₹3,499)
- [ ] **B4.3** Identify power users → recruit as champions/case studies
- [ ] **B4.4** Document 3 customer success stories for landing page
- [ ] **B4.5** Fix remaining multi-tenant or performance issues
- [ ] **B4.6** Finalize Phase 4 (Scale & Polish) priorities based on real bottlenecks

---

## 📊 PMF (Product-Market Fit) Metrics

| Metric | Target | How to Measure |
|:--|:--|:--|
| **NPS** | ≥ 40 | Survey: "How likely to recommend? (0-10)" |
| **DAU/MAU** | ≥ 30% | Analytics: daily active / monthly active users |
| **Retention (D7)** | ≥ 60% | Users active 7 days after signup |
| **Retention (D30)** | ≥ 40% | Users active 30 days after signup |
| **"Very Disappointed"** | ≥ 40% | Sean Ellis test: "How disappointed if you could no longer use ApnaStack?" |
| **Willingness to Pay** | ≥ 50% | Survey: "Would you pay ₹999/mo?" |
| **Feature breadth** | ≥ 60% use both CRM + Social | Analytics: users touching both modules |

### Decision Gate

| Outcome | Action |
|:--|:--|
| ✅ NPS ≥ 40 + retention ≥ 40% | PMF achieved — proceed to Phase 4, prepare public launch |
| ⚠️ NPS 20–40 or retention 20–40% | Partial PMF — iterate on weak areas, delay public launch |
| ❌ NPS < 20 or retention < 20% | No PMF — major pivot required before further development |

---

## ✅ Exit Criteria

| # | Criteria | Required? |
|:--|:--|:--|
| 1 | 20+ active users across 5+ orgs | ✅ Yes |
| 2 | No tenant isolation breaches | ✅ Yes |
| 3 | P95 response time < 1s under load | ✅ Yes |
| 4 | NPS calculated + documented | ✅ Yes |
| 5 | Pricing validated + tier finalized | ✅ Yes |
| 6 | 3 customer success stories drafted | ✅ Yes |
| 7 | Phase 4 backlog finalized | ✅ Yes |
