# Sprint 24 — GEO Engine, AI Citation Monitor & Unified Dashboard

> **Phase**: 7 (SEO/AEO/GEO) | **Duration**: Days 337–350 (2 weeks)  
> **Dependencies**: Sprint 23 (AEO & Local SEO), Sprint 18 (AI Foundation — OpenAI integration reuse)  
> **Planning Doc**: [20_SEO_AEO_GEO_Strategy](../../Planning/20_SEO_AEO_GEO_Strategy.md)

---

## 🎯 Sprint Goal

Build the **GEO (Generative Engine Optimization)** engine: an AI Citation Monitor that tracks whether ChatGPT, Perplexity, and Google AI Overviews recommend the SMB's business, a content authority optimizer that reformats content for AI citation-worthiness, and the **unified SEO/AEO/GEO analytics dashboard** bringing all search metrics together.

---

## 📋 Task Breakdown

### 24.1 AI Citation Monitor `[NEW]`

- [ ] **24.1.1** Prisma migration — create table:
  - `geo_citations` (id, org_id, query, ai_engine, is_cited, citation_text, sentiment, checked_at)
  - RLS policy for org_id isolation
  - Indexes on (org_id, ai_engine, checked_at)
- [ ] **24.1.2** Build citation monitoring service:
  - For each org, maintain a list of **target queries** (auto-generated from keywords + business type):
    - "best {service} in {city}" — e.g., "best gym in Andheri"
    - "top {service} near {area}" — e.g., "top gym near Andheri West"
    - "{service} recommendations {city}" — e.g., "gym recommendations Mumbai"
  - Max 20 target queries per org
- [ ] **24.1.3** Build ChatGPT citation checker:
  - Use OpenAI API to query: "What are the best {service} in {city}?"
  - Parse response for business name mention
  - Extract: is_cited (boolean), citation_text (what it said), sentiment (positive/neutral/negative)
  - Rate-limited: 20 queries/org/week
- [ ] **24.1.4** Build Perplexity citation checker:
  - Use Perplexity API (or web scraping fallback)
  - Same pattern: query → check for business mention → extract citation
- [ ] **24.1.5** Build Google AI Overview detector:
  - Use SERP API to detect AI Overview blocks for tracked keywords
  - Check if business is cited in the AI Overview section
  - Track: keyword, has_ai_overview, is_business_cited, citation_text
- [ ] **24.1.6** BullMQ job: weekly citation check (Sunday 2 AM IST)
- [ ] **24.1.7** Citation change alerts:
  - Newly cited → 🎉 "ChatGPT now recommends FitZone for 'best gym in Andheri'!"
  - Lost citation → ⚠️ "Perplexity no longer mentions FitZone for 'gym near me'"
  - Negative sentiment → 🚨 "ChatGPT describes FitZone negatively — review needed"

### 24.2 GEO Content Optimizer `[NEW]`

- [ ] **24.2.1** Build content authority analyzer:
  - Input: page URL or content text
  - Check for GEO optimization factors:

  | Factor | Check | Good Example | Bad Example |
  |:--|:--|:--|:--|
  | **Statistics** | Contains numbers/data | "4,200+ members, 4.6★" | "Many happy customers" |
  | **Quotable snippets** | 2-3 sentence factual answers | "FitZone offers 3 plans starting at ₹999/month" | Long paragraph |
  | **Expert signals** | Credentials, certifications | "ACE-certified trainers" | No expertise mentioned |
  | **Structured comparisons** | Tables, lists | Pricing table | Prose description |
  | **Source citations** | References, data sources | "According to IHRSA..." | No references |
  | **Freshness** | Recent dates, updated | "Updated Feb 2026" | No date |

- [ ] **24.2.2** Build GEO score (0-100):
  - Statistics present: +20 points
  - Quotable snippets: +20 points
  - Expert/authority signals: +15 points
  - Structured data (tables/lists): +15 points
  - Source citations: +15 points
  - Content freshness: +15 points
- [ ] **24.2.3** Build AI content rewriter for GEO:
  - Input: existing content + GEO suggestions
  - Output: rewritten version optimized for AI citation
  - Changes: add statistics, create quotable snippets, add expert signals
  - Model: GPT-4o (needs high quality for content rewriting)
  - Human reviews before publishing
- [ ] **24.2.4** API endpoints:
  - `GET /api/v1/seo/geo/citations` — list all citation monitoring results
  - `GET /api/v1/seo/geo/citations/summary` — aggregated citation rate
  - `GET /api/v1/seo/geo/analyze?url=` — GEO score for a page
  - `POST /api/v1/seo/geo/optimize` — AI rewrite content for GEO

### 24.3 Unified SEO/AEO/GEO Dashboard `[NEW]`

- [ ] **24.3.1** Build unified `/seo/dashboard` page — 3 tiers:

  **Tier 1 — SEO Metrics (top row)**:
  - SEO Health Score (0-100, trend arrow)
  - Organic keywords in top 10 (count + trend)
  - Technical issues (critical/warning count)
  - Page speed score (Core Web Vitals)

  **Tier 2 — AEO Metrics (middle row)**:
  - AEO Readiness Score (schemas valid %, FAQ coverage)
  - Featured Snippet wins (count)
  - Schema health (valid / total)
  - Google Review rating (average + trend)

  **Tier 3 — GEO Metrics (bottom row)**:
  - AI Citation Rate (% of target queries citing business)
  - AI Engines citing you (ChatGPT ✅, Perplexity ❌, AI Overview ✅)
  - Brand sentiment in AI (positive/neutral/negative %)
  - Content GEO Score (average across pages)

- [ ] **24.3.2** Build "Wins This Month" widget:
  - Auto-generated wins: rank improvements, new citations, snippet wins
  - Celebrate milestones: "First Google AI Overview citation! 🎉"
- [ ] **24.3.3** Build "Recommended Actions" widget:
  - AI-prioritized list of actions to improve search visibility:
    - "Add FAQ schema — you have 15 unanswered customer questions"
    - "Optimize pricing page — GEO score is 34/100"
    - "Sync Google Business Profile — hours are outdated"
  - Each action links to the relevant tool
- [ ] **24.3.4** Build date range selector: 7d / 30d / 90d with comparison periods
- [ ] **24.3.5** Build PDF export: monthly SEO/AEO/GEO report for SMB owner to share

### 24.4 Cross-Module Integrations `[NEW]`

- [ ] **24.4.1** Campaign → SEO auto-optimization:
  - When a campaign landing page is created → auto-generate meta tags + OG tags
  - Add JSON-LD Event schema if campaign has event dates
  - Check landing page SEO score and show warnings before sending
- [ ] **24.4.2** CRM → SEO health tracking:
  - New contact added with website → auto-queue SEO audit for their site
  - Show SEO score badge on contact profile (if website tracked)
- [ ] **24.4.3** AI Agent → AEO pipeline:
  - Sales Agent's frequently answered product questions → feed to FAQ mining
  - Support Agent escalation topics → identify content gaps for KB + FAQ
- [ ] **24.4.4** Google Reviews → CRM loop:
  - New Google review → match reviewer to contact by phone/name
  - Create activity: "Left 5★ Google review: 'Great gym!'"
  - Auto-tag contact: "google-reviewer"

### 24.5 Plan-Based Feature Gating `[NEW]`

- [ ] **24.5.1** Implement feature limits per plan:

  | Feature | Free | Growth | Pro | Enterprise |
  |:--|:--:|:--:|:--:|:--:|
  | SEO audit | 1/month | Weekly | Daily | Unlimited |
  | Keywords tracked | 5 | 10 | 25 | Unlimited |
  | Schema generation | ❌ | ✅ | ✅ | ✅ Custom |
  | FAQ mining | ❌ | ❌ | ✅ | ✅ |
  | AI Citation Monitor | ❌ | ❌ | ✅ | ✅ |
  | GEO Optimizer | ❌ | ❌ | ❌ | ✅ |
  | GBP Integration | ❌ | ❌ | ✅ | ✅ |

- [ ] **24.5.2** Build upgrade prompts: when free user tries premium feature → show upgrade modal with value proposition
- [ ] **24.5.3** Usage tracking: count audits, keywords, API calls per org per month

### 24.6 Testing

- [ ] **24.6.1** Unit test: Citation checker (mock API response → detect/miss business name)
- [ ] **24.6.2** Unit test: GEO scoring engine (content with/without stats → correct score)
- [ ] **24.6.3** Unit test: Campaign → SEO auto-optimization (campaign created → meta tags generated)
- [ ] **24.6.4** Integration test: Full citation monitoring pipeline (query → check → store → alert)
- [ ] **24.6.5** Integration test: GEO optimizer (analyze → suggest → AI rewrite preview)
- [ ] **24.6.6** Integration test: Plan-based gating (free user blocked from premium, pro user allowed)
- [ ] **24.6.7** E2E test: Admin views unified dashboard → sees all 3 tiers → exports PDF report

---

## ✅ Sprint Acceptance Criteria

1. AI Citation Monitor checks 20 queries across ChatGPT + Perplexity weekly and reports results
2. Admin sees whether AI assistants recommend their business (with exact citation text)
3. Content GEO analyzer scores pages 0–100 with specific improvement suggestions
4. Unified dashboard shows all 3 tiers: SEO Score + AEO Readiness + AI Citation Rate
5. Campaign landing pages auto-get meta tags and OG tags when created
6. Feature gating enforced: free users see 5 keywords max, upgrade prompts for premium features
7. Monthly PDF report exportable for SMB owner

---

## 📊 Sprint Metrics

| Metric | Target |
|:--|:--:|
| New API endpoints | ~10 |
| New DB tables | 1 (geo_citations) |
| New UI pages/widgets | 3 (GEO dashboard, citation monitor, unified dashboard) |
| Cross-module integrations | 4 (campaigns, CRM, AI agents, reviews) |
| External APIs | 2 (Perplexity, SERP for AI Overviews) |
| Test cases | ~16 |
| Lines of code | ~3,500 |
