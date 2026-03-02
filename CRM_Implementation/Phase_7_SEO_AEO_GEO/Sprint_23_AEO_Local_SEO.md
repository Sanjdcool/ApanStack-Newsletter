# Sprint 23 — AEO Engine & Local SEO

> **Phase**: 7 (SEO/AEO/GEO) | **Duration**: Days 323–336 (2 weeks)  
> **Dependencies**: Sprint 22 (SEO Foundation), Sprint 19 (Support Agent — chatbot data for FAQ mining)  
> **Planning Doc**: [20_SEO_AEO_GEO_Strategy](../../Planning/20_SEO_AEO_GEO_Strategy.md)

---

## 🎯 Sprint Goal

Build the **AEO (Answer Engine Optimization) engine**: auto-generate JSON-LD structured data from business profiles, mine FAQ data from WhatsApp/chatbot conversations to create search-optimized FAQ pages, and integrate **Local SEO** with Google Business Profile sync and review management.

---

## 📋 Task Breakdown

### 23.1 Schema Generator Engine `[NEW]`

- [ ] **23.1.1** Prisma migration — create table:
  - `seo_schemas` (id, org_id, type, schema_json JSONB, page_url, is_valid, created_at, updated_at)
  - RLS policy for org_id isolation
- [ ] **23.1.2** Build schema generator service — auto-generate from existing ApnaStack data:

  | Schema Type | Data Source | Auto-Fields |
  |:--|:--|:--|
  | `LocalBusiness` | Organization profile | name, address, phone, hours, priceRange |
  | `Product` | Product catalog | name, description, price, currency, availability |
  | `Service` | Service listings | name, description, provider, area |
  | `FAQPage` | Knowledge base + chatbot data | question, acceptedAnswer |
  | `HowTo` | Content builder | name, steps, tools, time |
  | `Event` | Campaign events | name, startDate, location, description |

- [ ] **23.1.3** Build schema validation service:
  - Validate against schema.org vocabulary
  - Check for required fields per type
  - Test rich result eligibility via Google Rich Results Test API
- [ ] **23.1.4** Auto-regeneration: when org profile, products, or KB changes → re-generate affected schemas (BullMQ event listener)
- [ ] **23.1.5** API endpoints:
  - `GET /api/v1/seo/schemas` — list all generated schemas for org
  - `POST /api/v1/seo/schemas/generate` — force regenerate all schemas
  - `POST /api/v1/seo/schemas/validate` — validate a specific schema
  - `GET /api/v1/seo/schemas/:id` — get schema detail with embed code

### 23.2 FAQ Mining from Chatbot Data `[NEW]`

> **Unique competitive advantage** — no SEO tool has access to real customer conversation data

- [ ] **23.2.1** Build FAQ extraction pipeline:
  1. Query last 30 days of conversations (WhatsApp + in-app)
  2. Use GPT-4o-mini to extract top 20 most-asked questions
  3. Group by topic (pricing, features, location, hours, etc.)
  4. Rank by frequency and relevance
- [ ] **23.2.2** Build FAQ answer optimizer:
  - For each extracted question, check if answer exists in KB
  - If yes → format answer for AEO (concise, 2-3 sentences, fact-first)
  - If no → generate draft answer from business profile + product data
  - Flag drafts for human review before publishing
- [ ] **23.2.3** Auto-generate `FAQPage` JSON-LD schema from approved Q&A pairs
- [ ] **23.2.4** Build FAQ page generator:
  - Auto-create a public `/faq` page from approved Q&A pairs
  - Embeddable on customer's website (iframe or script tag)
  - Mobile-responsive, matches business branding
- [ ] **23.2.5** BullMQ job: monthly FAQ mining run (1st of each month)
- [ ] **23.2.6** API endpoints:
  - `GET /api/v1/seo/faq/extracted` — view extracted questions with frequency
  - `POST /api/v1/seo/faq/:id/approve` — approve extracted Q&A
  - `POST /api/v1/seo/faq/:id/edit` — edit answer before publishing
  - `GET /api/v1/seo/faq/page` — get embeddable FAQ page HTML

### 23.3 Local SEO Module `[NEW]`

- [ ] **23.3.1** Google Business Profile API integration:
  - OAuth2 authentication flow for GBP access
  - ACL wrapper (Anti-Corruption Layer — same pattern as other APIs)
  - Read: business details, reviews, photos, posts
  - Write: update hours, add photos, respond to reviews
- [ ] **23.3.2** Build GBP sync service:
  - Org profile changes in ApnaStack → auto-push to GBP (hours, phone, services)
  - GBP review arrives → create CRM activity log on contact (if phone matches)
  - Two-way sync with conflict detection (GBP change vs ApnaStack change)
- [ ] **23.3.3** Build review management:
  - List all Google reviews with rating + text
  - AI draft reply for each review (GPT-4o-mini: analyze sentiment → generate appropriate response)
  - One-click reply via GBP API
  - Track reply rate and average rating trend
- [ ] **23.3.4** Build NAP consistency checker:
  - Extract Name/Address/Phone from org profile
  - Check against common directories (Google, Justdial, Sulekha, IndiaMART)
  - Flag inconsistencies with fix instructions
- [ ] **23.3.5** Local keyword tracking:
  - Auto-suggest "{service} in {city/area}" keywords
  - Track "near me" variants
  - Show local pack rankings (3-pack position)
- [ ] **23.3.6** API endpoints:
  - `GET /api/v1/seo/local/gbp` — GBP data (reviews, info, photos)
  - `POST /api/v1/seo/local/gbp/sync` — trigger sync to GBP
  - `GET /api/v1/seo/local/reviews` — list Google reviews
  - `POST /api/v1/seo/local/reviews/:id/reply` — reply to review
  - `GET /api/v1/seo/local/nap-check` — NAP consistency results

### 23.4 AEO Dashboard UI `[NEW]`

- [ ] **23.4.1** Build `/seo/schemas` page:
  - List of generated schemas by type with validation status (✅ Valid / ❌ Errors)
  - Schema detail view: formatted JSON-LD with copy button
  - "Test in Google" link (opens Rich Results Test)
  - Regenerate button per schema or bulk
- [ ] **23.4.2** Build `/seo/faq` page:
  - Extracted questions list with frequency badges
  - Approve/edit/reject workflow
  - Published FAQ preview
  - Embed code for customer's website
- [ ] **23.4.3** Build `/seo/local` page:
  - GBP connection status + sync button
  - Google reviews list with AI reply drafts
  - Rating trend chart (30/90 days)
  - NAP check results with fix actions
- [ ] **23.4.4** Update SEO dashboard with AEO metrics:
  - AEO Readiness score (schemas valid %, FAQ coverage %)
  - Featured snippet count
  - Review rating trend

### 23.5 Testing

- [ ] **23.5.1** Unit test: Schema generator (org profile → valid LocalBusiness JSON-LD)
- [ ] **23.5.2** Unit test: FAQ extraction (mock conversations → extract top 10 questions)
- [ ] **23.5.3** Integration test: Schema validation (generate → validate → store)
- [ ] **23.5.4** Integration test: GBP sync (update org hours → verify GBP API called)
- [ ] **23.5.5** Integration test: Review reply (new review → AI draft → reply via API)
- [ ] **23.5.6** E2E test: Admin connects GBP → reviews appear → AI drafts reply → admin sends

---

## ✅ Sprint Acceptance Criteria

1. System auto-generates valid `LocalBusiness` + `FAQPage` JSON-LD from org profile and KB
2. FAQ mining extracts top 20 questions from last 30 days of WhatsApp conversations
3. Admin approves FAQ → published page + schema auto-generated
4. Google Business Profile connected → reviews visible → AI draft reply → one-click send
5. NAP consistency check flags mismatches across directories
6. Schemas pass Google Rich Results Test validation

---

## 📊 Sprint Metrics

| Metric | Target |
|:--|:--:|
| New API endpoints | ~14 |
| New DB tables | 1 (seo_schemas) |
| New UI pages | 3 (schemas, FAQ, local SEO) |
| External APIs | 2 (Google Business Profile, Rich Results Test) |
| Schema types | 6 (LocalBusiness, Product, Service, FAQPage, HowTo, Event) |
| Test cases | ~15 |
| Lines of code | ~3,500 |
