# Sprint 22 — SEO Foundation: Site Audit & Keyword Intelligence

> **Phase**: 7 (SEO/AEO/GEO) | **Duration**: Days 309–322 (2 weeks)  
> **Dependencies**: Sprint 17 (Infrastructure), Sprint 18 (AI Foundation — embedding service reuse)  
> **Planning Doc**: [20_SEO_AEO_GEO_Strategy](../../Planning/20_SEO_AEO_GEO_Strategy.md)

---

## 🎯 Sprint Goal

Build the **SEO foundation**: a site crawl/audit engine that scores any website's SEO health (0–100), a keyword tracking system with daily rank monitoring from SERP APIs, an AI-powered on-page optimizer that auto-generates meta tags and alt texts, and the SEO analytics dashboard.

---

## 📋 Task Breakdown

### 22.1 Database & Module Setup `[NEW]`

- [ ] **22.1.1** Prisma migration — create tables:
  - `seo_audits` (id, org_id, url, score, results JSONB, issues JSONB, created_at)
  - `seo_keywords` (id, org_id, keyword, search_volume, difficulty, intent, current_rank, previous_rank, best_rank, serp_features JSONB, is_active, created_at, updated_at) + UNIQUE(org_id, keyword)
  - `seo_rank_history` (id, keyword_id, org_id, rank, url, date) + UNIQUE(keyword_id, date)
  - `seo_content_optimizations` (id, org_id, page_url, seo_score, suggestions JSONB, generated_meta JSONB, created_at)
- [ ] **22.1.2** RLS policies for all 4 tables (org_id isolation)
- [ ] **22.1.3** Create `src/modules/seo/` NestJS module structure:
  ```
  seo/
  ├── seo.module.ts
  ├── services/
  │   ├── site-audit.service.ts
  │   ├── keyword.service.ts
  │   ├── rank-tracker.service.ts
  │   ├── content-optimizer.service.ts
  │   └── serp-api.service.ts
  ├── controllers/
  │   ├── seo-audit.controller.ts
  │   ├── seo-keyword.controller.ts
  │   └── seo-content.controller.ts
  ├── workers/
  │   ├── audit-crawler.worker.ts
  │   └── rank-tracker.worker.ts
  ├── dto/
  │   ├── create-keyword.dto.ts
  │   ├── audit-result.dto.ts
  │   └── optimization.dto.ts
  └── types/
      └── seo.types.ts
  ```

### 22.2 Site Audit Engine `[NEW]`

- [ ] **22.2.1** Build site crawler service:
  - Accept URL → crawl up to 50 pages (BFS, respect robots.txt)
  - For each page: extract title, meta desc, H tags, images, links, status codes
  - Use Lighthouse/PageSpeed Insights API for Core Web Vitals (LCP, INP, CLS)
  - Detect: broken links (404), redirect chains, missing alt texts, duplicate titles
- [ ] **22.2.2** Build SEO scoring engine — 6 categories with weighted scores:
  - Performance (25%): LCP, page size, image optimization
  - Crawlability (20%): broken links, redirect chains, robots.txt, sitemap
  - On-Page (25%): title tags, meta descriptions, H1 structure, duplicate content
  - Mobile (15%): responsive design, viewport, tap targets, font size
  - Security (10%): HTTPS, mixed content, certificate validity
  - Structured Data (5%): JSON-LD presence, schema validation
- [ ] **22.2.3** Build issue prioritization: Critical → Warning → Info with actionable fix descriptions
- [ ] **22.2.4** BullMQ job: weekly audit auto-run for all active orgs
- [ ] **22.2.5** API endpoints:
  - `POST /api/v1/seo/audit/run` — trigger manual audit (body: { url })
  - `GET /api/v1/seo/audit` — get latest audit result
  - `GET /api/v1/seo/audit/history` — list past audits with scores
  - `GET /api/v1/seo/audit/:id` — get detailed audit by ID

### 22.3 Keyword Intelligence `[NEW]`

- [ ] **22.3.1** Integrate third-party keyword API (DataForSEO or SEMrush-compatible):
  - Get keyword suggestions from a seed keyword
  - Return: monthly volume, keyword difficulty (0–100), CPC, intent classification
  - Build ACL wrapper (Anti-Corruption Layer — same pattern as WhatsApp/OpenAI)
- [ ] **22.3.2** Build AI intent classifier for keywords:
  - GPT-4o-mini classifies: Informational / Commercial / Transactional / Navigational
  - Example: "gym near me" → Transactional, "benefits of exercise" → Informational
- [ ] **22.3.3** Build keyword tracking service:
  - Add keywords to track (max per plan: Free 5, Growth 10, Pro 25, Enterprise unlimited)
  - Daily SERP check via API: get current rank position for each keyword
  - Store in `seo_rank_history` — track position changes over time
  - Detect rank change alerts: moved up 5+ positions → notification
- [ ] **22.3.4** BullMQ job: daily rank tracking worker (runs at 3 AM IST for all orgs)
- [ ] **22.3.5** API endpoints:
  - `GET /api/v1/seo/keywords` — list tracked keywords with current rank
  - `POST /api/v1/seo/keywords` — add keyword to track
  - `DELETE /api/v1/seo/keywords/:id` — remove keyword
  - `GET /api/v1/seo/keywords/suggestions?seed=` — AI keyword suggestions
  - `GET /api/v1/seo/keywords/:id/history` — rank history chart data

### 22.4 On-Page Content Optimizer `[NEW]`

- [ ] **22.4.1** Build content analysis service:
  - Input: URL or raw HTML
  - Output: SEO score (0–100) + list of suggestions with priority
  - Checks: title length, meta desc, keyword density, readability, image alt texts, internal links
- [ ] **22.4.2** Build AI meta generator:
  - Input: page URL or content text + target keyword
  - Output: { title (50–60 chars), description (150–160 chars), og_title, og_description }
  - Model: GPT-4o-mini
- [ ] **22.4.3** Build AI alt-text generator:
  - Input: image URL
  - Output: descriptive alt text (using GPT-4o vision or page context)
- [ ] **22.4.4** API endpoints:
  - `GET /api/v1/seo/content/optimize?url=` — analyze page
  - `POST /api/v1/seo/content/generate-meta` — generate meta tags

### 22.5 SEO Dashboard UI `[NEW]`

- [ ] **22.5.1** Build `/seo` dashboard page:
  - SEO Score card (0–100 with trend arrow)
  - Issue breakdown: X critical, Y warnings, Z info
  - Quick actions: "Run audit", "Add keyword", "Optimize page"
- [ ] **22.5.2** Build `/seo/audit` page:
  - Latest audit summary with 6 category scores
  - Issue list (filterable by severity)
  - Page-by-page breakdown
  - "Fix this" button with instructions
- [ ] **22.5.3** Build `/seo/keywords` page:
  - Keyword table: keyword, volume, difficulty, rank, change, intent
  - Rank trend sparkline per keyword
  - Add keyword dialog with AI suggestions
  - Keyword detail: rank history line chart (30/90 days)
- [ ] **22.5.4** Build content optimizer panel:
  - URL input → analyze → show suggestions
  - "Generate Meta" button → preview in Google snippet format
  - Before/after comparison

### 22.6 Testing

- [ ] **22.6.1** Unit test: SEO scoring engine (mock page data → verify score calculation)
- [ ] **22.6.2** Unit test: Keyword intent classifier (10 keywords → correct intent)
- [ ] **22.6.3** Integration test: Site audit pipeline (crawl mock site → score → store)
- [ ] **22.6.4** Integration test: Keyword tracking (add → track → rank history stored)
- [ ] **22.6.5** Integration test: Meta generator (page content → valid meta tags)
- [ ] **22.6.6** E2E test: User enters URL → sees audit score → adds keywords → views rankings

---

## ✅ Sprint Acceptance Criteria

1. User enters their website URL → audit runs → sees SEO score (0–100) with categorized issues
2. User adds 5 keywords → daily rank tracking begins → rank changes shown next day
3. AI suggests 10 related keywords with volume, difficulty, and intent
4. User clicks "Generate Meta" → gets optimized title + description → previews as Google snippet
5. Weekly audit runs automatically via BullMQ for all active orgs
6. Multi-tenant isolation: Org A cannot see Org B's keywords or audits

---

## 📊 Sprint Metrics

| Metric | Target |
|:--|:--:|
| New API endpoints | ~12 |
| New DB tables | 4 |
| New UI pages | 4 (dashboard, audit, keywords, optimizer) |
| BullMQ workers | 2 (audit crawler, rank tracker) |
| External APIs | 2 (SERP tracking, PageSpeed Insights) |
| Test cases | ~15 |
| Lines of code | ~3,000 |
