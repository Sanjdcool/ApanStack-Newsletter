# 20 — SEO / AEO / GEO Strategy

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Phase**: Phase 7 (Search & Discovery Optimization)  
> **Status**: Planning Document  
> **Prerequisite**: [02_PRD](./02_PRD_Product_Requirements.md), [06_Frontend_Architecture](./06_Frontend_Architecture.md), [18_AI_Agent_Architecture](./18_AI_Agent_Architecture.md)

---

## Table of Contents

1. [Why SEO/AEO/GEO Matters for SMBs](#1-why-it-matters)
2. [The Three Optimization Pillars](#2-three-pillars)
3. [SEO Module Architecture](#3-seo-module)
4. [AEO Strategy & Implementation](#4-aeo-strategy)
5. [GEO Strategy & Implementation](#5-geo-strategy)
6. [Integration with Existing Modules](#6-integration)
7. [AI-Powered Content Optimization](#7-ai-powered)
8. [Analytics & Reporting](#8-analytics)
9. [Technical Architecture](#9-technical-architecture)
10. [Database Design](#10-database-design)
11. [Competitive Analysis](#11-competitive)
12. [Phased Rollout](#12-rollout)
13. [Cost Model](#13-cost)

---

## 1. Why It Matters for SMBs

### The Search Evolution Problem

```mermaid
graph LR
    subgraph Before2024["Before 2024"]
        G["Google Search<br/>10 blue links<br/>100% of discovery"]
    end
    
    subgraph Now2026["2026 Reality"]
        G2["Google Search<br/>AI Overviews<br/>~45% of discovery"]
        AI["AI Assistants<br/>ChatGPT, Perplexity<br/>Gemini, Copilot<br/>~30% of discovery"]
        Social["Social Search<br/>TikTok, IG, YouTube<br/>~25% of discovery"]
    end
    
    Before2024 --> Now2026
    
    style Before2024 fill:#6b7280,color:#fff
    style G2 fill:#3b82f6,color:#fff
    style AI fill:#8b5cf6,color:#fff
    style Social fill:#22c55e,color:#fff
```

### SMB Pain Points

| Pain Point | Current Reality | ApnaStack Solution |
|:--|:--|:--|
| "Nobody finds my business on Google" | No SEO knowledge, no tools | **Auto-SEO**: AI analyzes their site, generates meta tags, suggests keywords |
| "ChatGPT doesn't recommend my business" | No AEO awareness at all | **AEO Engine**: Structured data, FAQ schemas, entity optimization |
| "AI Overviews don't cite my content" | No GEO strategy | **GEO Optimizer**: Content authority signals, citation-ready formatting |
| "I can't afford an SEO agency" | Agencies charge ₹15K-50K/month | **Built-in**: SEO/AEO/GEO as part of ₹999-2,499/month plan |
| "I don't know what's working" | No search visibility tracking | **Unified Dashboard**: SEO + AEO + GEO metrics in one view |

### Market Opportunity

- **93%** of online experiences start with a search engine
- **65%** of Google searches now end without a click (zero-click searches — AI Overviews)
- **40%** of Gen Z uses TikTok/Instagram for search instead of Google
- **₹4,200 Cr** — India SEO tools market (growing 28% YoY)
- **< 5%** of Indian SMBs actively manage SEO

---

## 2. The Three Optimization Pillars

```mermaid
graph TB
    subgraph SEO["🔍 SEO — Search Engine Optimization"]
        S1["Google / Bing ranking"]
        S2["Keywords, meta tags, backlinks"]
        S3["Technical site health"]
        S4["Local SEO (Google Maps)"]
    end
    
    subgraph AEO["🤖 AEO — Answer Engine Optimization"]
        A1["AI assistants cite your business"]
        A2["Structured data (schema.org)"]
        A3["FAQ & How-to optimization"]
        A4["Entity recognition & authority"]
    end
    
    subgraph GEO["🌐 GEO — Generative Engine Optimization"]
        GE1["AI search results include you"]
        GE2["Google AI Overviews"]
        GE3["Perplexity / ChatGPT citations"]
        GE4["Content authority signals"]
    end
    
    SEO --> AEO --> GEO
    
    style SEO fill:#3b82f6,color:#fff
    style AEO fill:#8b5cf6,color:#fff
    style GEO fill:#22c55e,color:#fff
```

### How They Work Together

| Layer | Optimizes For | Signal Type | Measurement |
|:--|:--|:--|:--|
| **SEO** | Google/Bing crawlers | Keywords, links, technical health | Rankings, organic traffic |
| **AEO** | AI assistants (ChatGPT, Gemini) | Structured data, entities, authority | AI citations, featured snippets |
| **GEO** | Generative search (AI Overviews) | Content quality, citation-worthiness | AI Overview appearances, citation rate |

> **Key Insight**: SEO is the foundation. AEO adds AI-readable structure. GEO ensures content gets cited in AI-generated answers. A business that does all three dominates **every discovery channel** in 2026.

---

## 3. SEO Module Architecture

### 3.1 Feature Map

```mermaid
graph TB
    subgraph SiteAudit["🏗️ Site Audit"]
        SA1["Technical health scan<br/>(broken links, speed, mobile)"]
        SA2["Page-by-page SEO score<br/>(0-100)"]
        SA3["Fix recommendations<br/>(prioritized)"]
    end
    
    subgraph Keywords["🔑 Keyword Intelligence"]
        KW1["Keyword research<br/>(volume, difficulty, CPC)"]
        KW2["Keyword tracking<br/>(rank position daily)"]
        KW3["Competitor keyword gap<br/>(what they rank for, you don't)"]
    end
    
    subgraph OnPage["📝 On-Page SEO"]
        OP1["Title & meta generator<br/>(AI-powered)"]
        OP2["Content optimization<br/>(keyword density, readability)"]
        OP3["Image alt-text generator"]
        OP4["Internal linking suggestions"]
    end
    
    subgraph LocalSEO["📍 Local SEO"]
        LS1["Google Business Profile<br/>sync & optimization"]
        LS2["Local keyword tracking<br/>(city + service)"]
        LS3["Review management<br/>(respond via WhatsApp)"]
        LS4["NAP consistency check<br/>(Name, Address, Phone)"]
    end
    
    style SiteAudit fill:#3b82f6,color:#fff
    style Keywords fill:#8b5cf6,color:#fff
    style OnPage fill:#f59e0b,color:#fff
    style LocalSEO fill:#22c55e,color:#fff
```

### 3.2 Site Audit Engine

**What it scans** (automated weekly crawl):

| Category | Checks | Score Weight |
|:--|:--|:--:|
| **Performance** | Page load time, Core Web Vitals (LCP, INP, CLS), image optimization | 25% |
| **Crawlability** | Broken links (404s), redirect chains, robots.txt issues, sitemap presence | 20% |
| **On-Page** | Title tags (length, keyword), meta descriptions, H1 structure, duplicate content | 25% |
| **Mobile** | Responsive design, tap target size, viewport config, font readability | 15% |
| **Security** | HTTPS, mixed content, certificate validity | 10% |
| **Structured Data** | JSON-LD presence, schema validation, rich snippet eligibility | 5% |

**SEO Score Formula**:
```
SEO Score = Σ(category_score × weight) × penalty_multiplier
penalty_multiplier = 1.0 - (critical_issues × 0.1)
```

### 3.3 Keyword Intelligence

```mermaid
sequenceDiagram
    participant User as SMB Owner
    participant UI as ApnaStack UI
    participant API as SEO Module
    participant KW as Keyword API
    participant SERP as SERP Tracker
    participant AI as AI Analyzer
    
    User->>UI: "Track keywords for my gym in Mumbai"
    UI->>API: seed: "gym mumbai"
    
    API->>KW: Get keyword suggestions
    KW-->>API: 50 related keywords with volume
    
    API->>AI: Classify by intent
    AI-->>API: Informational / Commercial / Transactional
    
    API-->>UI: Keyword table with recommendations
    
    Note over UI: Owner selects 20 keywords to track
    
    loop Daily
        SERP->>SERP: Check rankings for 20 keywords
        SERP-->>API: Position changes
        API-->>UI: 📈 "gym near me" moved from #12 → #8!
    end
```

**Keyword data** (per keyword):

| Field | Source | Example |
|:--|:--|:--|
| Keyword | User + AI suggestions | "best gym in Andheri" |
| Monthly volume | Third-party API | 2,400 |
| Difficulty (0-100) | Calculated | 34 |
| Current rank | SERP tracking | #12 |
| Intent | AI classification | Commercial |
| CPC (reference) | Third-party API | ₹18.50 |
| Trend | 12-month history | ↗️ Growing |

### 3.4 Local SEO for Indian SMBs

> **Critical for our target market**: 80% of Indian SMB customers discover businesses via local search ("near me" queries).

| Feature | What It Does | SMB Value |
|:--|:--|:--|
| **Google Business Profile Sync** | Auto-sync business hours, photos, services from ApnaStack to GBP | Never outdated on Google |
| **Review Response via WhatsApp** | Get notified of new Google reviews, draft AI response, reply directly | Faster review management |
| **Local Keyword Tracking** | Track "{service} in {city/area}" keywords | Know local ranking |
| **NAP Consistency** | Audit Name/Address/Phone across directories | Fix ranking-killing inconsistencies |
| **Local Schema Markup** | Auto-generate LocalBusiness JSON-LD | Rich results in local search |

---

## 4. AEO Strategy & Implementation

### 4.1 What is AEO?

> **AEO (Answer Engine Optimization)** = Making your business the answer that AI assistants give when users ask questions.

**Example**: When someone asks ChatGPT "What's the best gym in Andheri, Mumbai?" — AEO ensures YOUR gym appears in the answer.

### 4.2 AEO Feature Map

```mermaid
graph TB
    subgraph StructuredData["📋 Structured Data Engine"]
        SD1["Auto-generate JSON-LD<br/>from business profile"]
        SD2["FAQ Schema from<br/>knowledge base"]
        SD3["Product/Service Schema<br/>from catalog"]
        SD4["Review Schema from<br/>Google reviews"]
    end
    
    subgraph EntityAuth["🏛️ Entity Authority"]
        EA1["Business entity graph<br/>(who, what, where)"]
        EA2["Topical authority map<br/>(expertise areas)"]
        EA3["Consistent entity mentions<br/>across web"]
    end
    
    subgraph ContentOpt["✍️ Content Optimization"]
        CO1["FAQ page generator<br/>(from chatbot data)"]
        CO2["How-to content builder<br/>(step-by-step)"]
        CO3["Comparison content<br/>(vs competitors)"]
        CO4["People Also Ask<br/>answer targeting"]
    end
    
    style StructuredData fill:#8b5cf6,color:#fff
    style EntityAuth fill:#f59e0b,color:#fff
    style ContentOpt fill:#22c55e,color:#fff
```

### 4.3 Auto-Generated Structured Data

ApnaStack automatically generates JSON-LD schemas from existing business data:

```json
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "name": "FitZone Gym",
  "description": "Premium gym in Andheri West with personal training...",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "123 Link Road",
    "addressLocality": "Andheri West",
    "addressRegion": "Maharashtra",
    "postalCode": "400058",
    "addressCountry": "IN"
  },
  "priceRange": "₹999-₹2999",
  "openingHours": "Mo-Sa 06:00-22:00",
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.6",
    "reviewCount": "234"
  },
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "itemListElement": [
      { "@type": "Offer", "name": "Monthly Pass", "price": "999", "priceCurrency": "INR" },
      { "@type": "Offer", "name": "Annual Pass", "price": "8999", "priceCurrency": "INR" }
    ]
  }
}
```

**Sources for auto-generation**:

| Schema Type | Data Source in ApnaStack |
|:--|:--|
| `LocalBusiness` | Organization profile (name, address, hours, phone) |
| `Product` / `Service` | Product catalog / pricing table |
| `FAQPage` | Knowledge base FAQs + chatbot most-asked questions |
| `HowTo` | How-to content created in content builder |
| `Review` | Google Business Profile reviews (synced) |
| `Event` | Campaigns with event dates |

### 4.4 FAQ Mining from Chatbot Data

> **Unique ApnaStack Advantage**: Our WhatsApp chatbot and AI agents already know what customers ask most. We mine this for AEO.

```mermaid
graph LR
    WA["WhatsApp<br/>Conversations"] --> Extract["AI Extracts<br/>Top 20 Questions"]
    Support["Support Agent<br/>Conversations"] --> Extract
    
    Extract --> Generate["AI Generates<br/>Optimized FAQ"]
    Generate --> Schema["JSON-LD<br/>FAQPage Schema"]
    Generate --> Page["Auto-Generated<br/>FAQ Web Page"]
    Generate --> KB["Update<br/>Knowledge Base"]
    
    Schema --> Google["Google Featured<br/>Snippets"]
    Schema --> AI_Asst["AI Assistants<br/>Citations"]
    
    style Extract fill:#8b5cf6,color:#fff
    style Generate fill:#3b82f6,color:#fff
    style Google fill:#22c55e,color:#fff
    style AI_Asst fill:#f59e0b,color:#fff
```

---

## 5. GEO Strategy & Implementation

### 5.1 What is GEO?

> **GEO (Generative Engine Optimization)** = Ensuring AI-generated search results (Google AI Overviews, Perplexity answers, ChatGPT responses) cite and include your business.

### 5.2 How GEO Differs from SEO

| Factor | SEO | GEO |
|:--|:--|:--|
| **Target** | Google's ranking algorithm | LLM inference + citation selection |
| **Signal** | Links, keywords, page authority | Content quality, factual accuracy, citation-worthiness |
| **Format** | Any web page format | Structured, quotable, fact-rich content |
| **Measurement** | Rank position (#1-#100) | Citation frequency in AI answers |
| **Content style** | Keyword-optimized | Statistic-rich, authoritative, quotable |

### 5.3 GEO Feature Map

```mermaid
graph TB
    subgraph ContentAuth["📊 Content Authority Engine"]
        CA1["Statistic-enriched content<br/>(numbers AI loves to cite)"]
        CA2["Expert quotes & credentials<br/>(E-E-A-T signals)"]
        CA3["Source citations in content<br/>(research references)"]
        CA4["Unique data & case studies<br/>(original research)"]
    end
    
    subgraph CitationOpt["🔗 Citation Optimization"]
        CI1["Quotable snippet formatting<br/>(2-3 sentence answers)"]
        CI2["Claim + evidence pattern<br/>(fact then proof)"]
        CI3["Structured comparisons<br/>(tables AI can extract)"]
    end
    
    subgraph AIMonitor["📡 AI Visibility Monitor"]
        AM1["Track brand mentions in<br/>ChatGPT / Perplexity"]
        AM2["Monitor Google AI Overviews<br/>for target keywords"]
        AM3["Citation rate scoring<br/>(how often AI cites you)"]
    end
    
    style ContentAuth fill:#22c55e,color:#fff
    style CitationOpt fill:#3b82f6,color:#fff
    style AIMonitor fill:#8b5cf6,color:#fff
```

### 5.4 GEO Content Optimization Rules

**What makes content "citation-worthy" for AI?**

| Rule | Why | Before | After (GEO-Optimized) |
|:--|:--|:--|:--|
| **Lead with facts** | AI cites specific claims | "We offer great gym plans" | "FitZone offers 3 gym plans starting at ₹999/month in Andheri West" |
| **Use statistics** | AI loves citing numbers | "Many customers choose us" | "4,200+ active members across 2 locations with a 4.6★ Google rating" |
| **Structured answers** | AI extracts clean Q&A | Long paragraphs | "**Q: What is the cheapest gym in Andheri?** A: FitZone's Basic plan at ₹999/month includes..." |
| **Comparison tables** | AI can parse & cite tables | Text descriptions | Tables comparing plans, features, prices |
| **Expert credentials** | E-E-A-T signal | No author info | "Certified by ACE, 10+ years experience, ACSM-certified trainers" |

### 5.5 AI Visibility Monitor

> Track whether AI assistants recommend your business — a **first-of-its-kind feature** for SMBs.

| Monitor Type | How It Works | Frequency |
|:--|:--|:--|
| **ChatGPT Check** | Query OpenAI API with "best [service] in [city]" → check if business is mentioned | Weekly |
| **Perplexity Check** | Search Perplexity API for target queries → track citations | Weekly |
| **Google AI Overview** | Use SERP API to detect AI Overview presence for tracked keywords | Daily |
| **Brand Sentiment** | Analyze how AI describes your business (positive/neutral/negative) | Weekly |

**Dashboard metric**: **AI Citation Rate** = (times cited by AI / total relevant AI queries) × 100

---

## 6. Integration with Existing Modules

### 6.1 Cross-Module Integration Map

```mermaid
graph TB
    SEO_MOD["🔍 SEO/AEO/GEO<br/>Module"]
    
    SEO_MOD -->|"Mine top questions<br/>→ FAQ schemas"| COMMS["💬 Communication<br/>(WhatsApp/IG)"]
    SEO_MOD -->|"Enrich search<br/>with CRM data"| CRM["📊 CRM Module"]
    SEO_MOD -->|"Auto-optimize<br/>campaign landing pages"| CAMPAIGN["📢 Campaigns"]
    SEO_MOD -->|"Use KB for<br/>content generation"| KB["📚 Knowledge Base"]
    SEO_MOD -->|"Schema from<br/>agent FAQ data"| AI_AGENT["🤖 AI Agents"]
    SEO_MOD -->|"Track performance<br/>in unified dashboard"| ANALYTICS["📊 Analytics"]
    SEO_MOD -->|"GBP reviews →<br/>CRM activities"| LOCAL["📍 Local SEO"]
    
    style SEO_MOD fill:#3b82f6,color:#fff
```

### 6.2 Integration Details

| Integration | Flow | Value |
|:--|:--|:--|
| **Chatbot → AEO** | Most-asked WhatsApp questions → auto-generate FAQ schema | Real customer questions become Google Featured Snippets |
| **CRM → SEO** | When a new customer signs up, track their website's SEO health | CRM + SEO in one view |
| **Campaigns → SEO** | Campaign landing pages auto-get meta tags, schema, OG tags | Every campaign page is search-optimized |
| **KB → GEO** | Knowledge base content auto-formatted as citation-worthy snippets | Business info gets cited by AI assistants |
| **AI Agents → AEO** | Sales Agent's product answers → structured FAQ content | Agent knowledge feeds search visibility |
| **Analytics → Unified** | SEO/AEO/GEO metrics appear alongside CRM + social metrics | One dashboard for everything |
| **Google Reviews → CRM** | New Google review → CRM activity log → AI draft reply → send via GBP | Close the loop: review → response → improved rating |

---

## 7. AI-Powered Content Optimization

### 7.1 AI Content Assistant

```mermaid
sequenceDiagram
    participant Owner as SMB Owner
    participant UI as Content Editor
    participant AI as AI Content Engine
    participant SEO as SEO Analyzer
    participant Schema as Schema Generator
    
    Owner->>UI: Write blog post: "Best exercises for beginners"
    
    UI->>AI: Analyze content
    AI-->>UI: Suggestions:<br/>1. Add keyword "beginner exercises" (1,200 vol)<br/>2. Add statistics (cite research)<br/>3. Add FAQ section (3 PAA questions)<br/>4. Add comparison table
    
    Owner->>UI: Apply AI suggestions
    
    UI->>SEO: Check SEO score
    SEO-->>UI: Score: 87/100<br/>Missing: meta description, alt texts
    
    UI->>AI: Generate meta description
    AI-->>UI: "Discover the 10 best exercises for beginners..."
    
    UI->>Schema: Auto-generate schemas
    Schema-->>UI: JSON-LD: Article + FAQPage + HowTo
    
    Note over UI: Preview: Google snippet + AI answer format
```

### 7.2 Content Optimization Checklist (AI-Scored)

| Check | Category | Auto-Fix? |
|:--|:--|:--:|
| Title tag present (50-60 chars) | SEO | ✅ AI generates |
| Meta description (150-160 chars) | SEO | ✅ AI generates |
| H1 tag present (one per page) | SEO | ⚠️ Suggest |
| Images have alt text | SEO | ✅ AI generates |
| FAQ section present | AEO | ✅ AI generates from chatbot data |
| JSON-LD schema valid | AEO | ✅ Auto-generated |
| Statistics cited (minimum 3) | GEO | ⚠️ Suggest |
| Quotable snippets (2-3 sentence answers) | GEO | ✅ AI reformats |
| Expert credentials mentioned | GEO | ⚠️ Suggest |
| Comparison tables present | GEO | ✅ AI generates |

---

## 8. Analytics & Reporting

### 8.1 Unified Search Dashboard

```
┌─────────────────────────────────────────────────────────────────┐
│  🔍 Search & Discovery Dashboard              Last 30 Days ▼  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  SEO Score        Organic Traffic     Keywords Tracked          │
│  ████ 74/100      ████████ 1,247      ████ 25 keywords         │
│  ↗️ +5 pts         ↗️ +23%            15 top 10, 6 top 3       │
│                                                                 │
│  ─────────────────────────────────────────────────────────────  │
│                                                                 │
│  AEO Readiness    Featured Snippets   Schema Health             │
│  ████ 68/100      ██ 3 snippets       ████ 12/15 schemas ✅    │
│  ↗️ +12 pts        ↗️ +1 new          3 errors to fix          │
│                                                                 │
│  ─────────────────────────────────────────────────────────────  │
│                                                                 │
│  AI Citation Rate   AI Overview Hits   Brand Sentiment          │
│  ████ 12%           ██ 4 keywords      ████ Positive (83%)     │
│  ↗️ +3%             ↗️ +2 new          ↔️ Stable               │
│                                                                 │
│  ─────────────────────────────────────────────────────────────  │
│  🏆 Top Wins This Month:                                       │
│  • "gym near me andheri" → Rank #3 (was #11)                   │
│  • Google AI Overview now cites your pricing page               │
│  • ChatGPT recommends FitZone for "best gym in Andheri" ✨     │
└─────────────────────────────────────────────────────────────────┘
```

### 8.2 Metrics Framework

| Pillar | Metric | How Measured | Target |
|:--|:--|:--|:--:|
| **SEO** | Organic traffic | Google Search Console API | ↗️ 10% MoM |
| **SEO** | Keyword rankings (top 10) | SERP tracking API | > 60% of tracked |
| **SEO** | Site health score | Weekly crawl audit | > 80/100 |
| **SEO** | Page load speed (LCP) | Lighthouse API | < 2.5s |
| **AEO** | Featured snippet wins | SERP tracking | > 5 snippets |
| **AEO** | Schema validation pass rate | Schema.org validator | 100% |
| **AEO** | FAQ page views | Analytics | ↗️ Growth |
| **GEO** | AI citation rate | AI query monitoring | > 15% |
| **GEO** | AI Overview appearances | SERP API (AI block) | > 3 keywords |
| **GEO** | Brand sentiment in AI | Sentiment analysis | > 80% positive |

---

## 9. Technical Architecture

### 9.1 Module Architecture

```mermaid
graph TB
    subgraph SEO_Module["SEO/AEO/GEO Module"]
        subgraph Services["Services Layer"]
            Crawler["Site Crawler<br/>(audit engine)"]
            KW_SVC["Keyword Service<br/>(track & research)"]
            Schema_SVC["Schema Generator<br/>(JSON-LD)"]
            Content_SVC["Content Optimizer<br/>(AI-powered)"]
            Monitor_SVC["AI Monitor<br/>(citation tracking)"]
            GBP_SVC["Google Business<br/>Profile Service"]
        end
        
        subgraph Workers["Background Workers (BullMQ)"]
            Audit_Job["Weekly Audit<br/>Crawler"]
            Rank_Job["Daily Rank<br/>Tracker"]
            AI_Job["Weekly AI<br/>Citation Check"]
            Schema_Job["Schema<br/>Regenerator"]
        end
    end
    
    subgraph External["External APIs"]
        GSC["Google Search<br/>Console API"]
        GBP_API["Google Business<br/>Profile API"]
        SERP_API["SERP Tracking<br/>API"]
        PageSpeed["PageSpeed<br/>Insights API"]
    end
    
    Services --> Workers
    Services --> External
    
    style SEO_Module fill:#3b82f6,color:#fff
    style External fill:#6b7280,color:#fff
```

### 9.2 API Endpoints

| Method | Endpoint | Description |
|:--|:--|:--|
| `GET` | `/api/v1/seo/audit` | Get latest site audit results |
| `POST` | `/api/v1/seo/audit/run` | Trigger manual audit |
| `GET` | `/api/v1/seo/keywords` | List tracked keywords with rankings |
| `POST` | `/api/v1/seo/keywords` | Add keywords to track |
| `DELETE` | `/api/v1/seo/keywords/:id` | Remove tracked keyword |
| `GET` | `/api/v1/seo/keywords/suggestions` | AI keyword suggestions |
| `GET` | `/api/v1/seo/schema` | Get generated JSON-LD schemas |
| `POST` | `/api/v1/seo/schema/validate` | Validate schema markup |
| `GET` | `/api/v1/seo/content/optimize` | Get content optimization suggestions |
| `POST` | `/api/v1/seo/content/generate-meta` | AI-generate meta tags |
| `GET` | `/api/v1/seo/local/gbp` | Google Business Profile data |
| `POST` | `/api/v1/seo/local/gbp/sync` | Sync data to GBP |
| `GET` | `/api/v1/seo/geo/citations` | AI citation tracking results |
| `GET` | `/api/v1/seo/dashboard` | Unified SEO/AEO/GEO metrics |

---

## 10. Database Design

### 10.1 New Tables

```sql
-- SEO Module Tables

-- Site audit results
CREATE TABLE seo_audits (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID NOT NULL REFERENCES organizations(id),
  url         TEXT NOT NULL,
  score       INT NOT NULL,  -- 0-100
  results     JSONB NOT NULL,  -- { performance, crawlability, onPage, mobile, security, structuredData }
  issues      JSONB NOT NULL,  -- [{ type, severity, page, description, fix }]
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Tracked keywords
CREATE TABLE seo_keywords (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES organizations(id),
  keyword         TEXT NOT NULL,
  search_volume   INT,
  difficulty      INT,  -- 0-100
  intent          TEXT,  -- INFORMATIONAL, COMMERCIAL, TRANSACTIONAL, NAVIGATIONAL
  current_rank    INT,   -- null if not ranking
  previous_rank   INT,
  best_rank       INT,
  serp_features   JSONB,  -- { featured_snippet, ai_overview, local_pack, ... }
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT now(),
  updated_at      TIMESTAMPTZ DEFAULT now(),
  UNIQUE(org_id, keyword)
);

-- Daily rank history
CREATE TABLE seo_rank_history (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword_id  UUID NOT NULL REFERENCES seo_keywords(id),
  org_id      UUID NOT NULL REFERENCES organizations(id),
  rank        INT,  -- null = not ranking
  url         TEXT,  -- which page ranks
  date        DATE NOT NULL,
  UNIQUE(keyword_id, date)
);

-- Generated schemas (JSON-LD)
CREATE TABLE seo_schemas (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID NOT NULL REFERENCES organizations(id),
  type        TEXT NOT NULL,  -- LocalBusiness, FAQPage, Product, HowTo, Event
  schema_json JSONB NOT NULL,
  page_url    TEXT,  -- which page to add this schema to
  is_valid    BOOLEAN DEFAULT true,
  created_at  TIMESTAMPTZ DEFAULT now(),
  updated_at  TIMESTAMPTZ DEFAULT now()
);

-- AI citation monitoring
CREATE TABLE geo_citations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES organizations(id),
  query           TEXT NOT NULL,  -- the search query
  ai_engine       TEXT NOT NULL,  -- CHATGPT, PERPLEXITY, GOOGLE_AI_OVERVIEW
  is_cited        BOOLEAN NOT NULL,
  citation_text   TEXT,  -- what the AI said about the business
  sentiment       TEXT,  -- POSITIVE, NEUTRAL, NEGATIVE
  checked_at      TIMESTAMPTZ DEFAULT now()
);

-- Content optimization history
CREATE TABLE seo_content_optimizations (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id          UUID NOT NULL REFERENCES organizations(id),
  page_url        TEXT NOT NULL,
  seo_score       INT,  -- 0-100
  suggestions     JSONB,  -- [{ type, description, auto_fixable, applied }]
  generated_meta  JSONB,  -- { title, description, og_title, og_desc }
  created_at      TIMESTAMPTZ DEFAULT now()
);

-- RLS for all tables
ALTER TABLE seo_audits ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_keywords ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_rank_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_schemas ENABLE ROW LEVEL SECURITY;
ALTER TABLE geo_citations ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_content_optimizations ENABLE ROW LEVEL SECURITY;
```

---

## 11. Competitive Analysis

### 11.1 Who Else Does This?

| Competitor | SEO | AEO | GEO | CRM Integration | Price |
|:--|:--:|:--:|:--:|:--:|:--|
| **Semrush** | ✅ Deep | ✅ Partial | ❌ | ❌ | $130/mo |
| **Ahrefs** | ✅ Deep | ❌ | ❌ | ❌ | $99/mo |
| **Moz** | ✅ Good | ❌ | ❌ | ❌ | $99/mo |
| **Yoast (WordPress)** | ✅ On-page | ✅ Schema | ❌ | ❌ | $99/yr |
| **HubSpot** | ✅ Basic | ❌ | ❌ | ✅ | $45/mo |
| **Zoho SEO** | ⚠️ Basic | ❌ | ❌ | ✅ | $25/mo |
| **ApnaStack** | ✅ Good | ✅ Auto | ✅ First | ✅ Deep | **₹999/mo** |

### 11.2 Our Competitive Edge

| Advantage | Detail |
|:--|:--|
| **Only CRM with GEO** | No competitor tracks AI citations — we're first |
| **Auto-schema from chat** | FAQ data mined from real WhatsApp conversations — unique |
| **Unified dashboard** | SEO + social + CRM metrics in one view |
| **Indian SMB focus** | Local SEO for Indian cities, Hindi keyword support, ₹ pricing |
| **AI-generated content** | Meta tags, FAQs, alt texts all AI-generated — zero SEO expertise needed |

---

## 12. Phased Rollout

### 12.1 Implementation Phases

```mermaid
gantt
    title SEO/AEO/GEO Rollout
    dateFormat YYYY-MM
    axisFormat %b %Y
    
    section Phase 7A - SEO Foundation
    Site audit engine         :s1, 2027-03, 1M
    Keyword tracking          :s2, 2027-03, 1M
    On-page optimizer         :s3, 2027-04, 1M
    
    section Phase 7B - AEO & Local
    Schema generator          :a1, 2027-05, 1M
    FAQ mining from chatbot   :a2, 2027-05, 1M
    Local SEO + GBP sync      :a3, 2027-06, 1M
    
    section Phase 7C - GEO & AI
    AI citation monitor       :g1, 2027-07, 1M
    GEO content optimizer     :g2, 2027-07, 1M
    Unified dashboard         :g3, 2027-08, 1M
```

### 12.2 Phase Summary

| Phase | When | Key Deliverables | Success Criteria |
|:--|:--|:--|:--|
| **7A: SEO Foundation** | Month 15-16 | Site crawl, keyword tracking (25 keywords), on-page SEO score, meta tag generator | User can see SEO health score and keyword rankings |
| **7B: AEO & Local** | Month 17-18 | Auto JSON-LD schemas, FAQ mining, GBP sync, local keyword tracking | 100% valid schemas, GBP auto-synced, review notifications |
| **7C: GEO & AI** | Month 19-20 | AI citation monitor, GEO content optimizer, unified search dashboard | AI citation tracking works, GEO score visible |

---

## 13. Cost Model

### 13.1 Third-Party API Costs

| API | Cost | Usage | Monthly Cost |
|:--|:--|:--|:--:|
| **Google Search Console** | Free | Unlimited | ₹0 |
| **Google PageSpeed Insights** | Free | 25K queries/day | ₹0 |
| **Google Business Profile API** | Free | Standard usage | ₹0 |
| **SERP Tracking API** | ~₹2/keyword/check | 25 keywords × 30 days | ₹1,500 |
| **Keyword Research API** | ~₹500/month | Shared pool | ₹500 |
| **OpenAI (meta gen, content opt)** | ~₹0.05/optimization | ~100/month avg | ₹5 |
| **AI Citation Checks** | ~₹0.10/query | 20 queries × 4 weeks | ₹8 |
| **Total per org** | | | **~₹20/month** |

### 13.2 Pricing for SEO/AEO/GEO Feature

| Plan | SEO Features | AEO Features | GEO Features |
|:--|:--|:--|:--|
| **Free** | Site health score (1 audit/month) | — | — |
| **Starter** | ❌ | ❌ | ❌ |
| **Growth** | SEO audit + 10 keywords + meta gen | Auto-schemas | — |
| **Pro** | Full SEO + 25 keywords + local SEO | Full AEO + FAQ mining | AI citation monitor |
| **Enterprise** | Unlimited keywords + white-label | Custom schemas | Full GEO + content optimizer |

---

## 📎 Appendix

### A. Summary Statistics

| Metric | Count |
|:--|:--|
| New API endpoints | **14** |
| New DB tables | **6** |
| New UI pages | **4** (dashboard, audit, keywords, content optimizer) |
| External API integrations | **4** (GSC, GBP, SERP, PageSpeed) |
| Schema types auto-generated | **6** (LocalBusiness, Product, FAQPage, HowTo, Review, Event) |
| Rollout phases | **3** (6 months total) |

### B. Cross-Reference

| This Document | Related To |
|:--|:--|
| SEO module → | Frontend Architecture (SSR, meta tags) |
| AEO schemas → | AI Agent Architecture (KB → FAQ pipeline) |
| GEO content → | Integration Architecture (new external APIs) |
| Local SEO → | CRM Module (Google Reviews → activities) |
| Analytics → | Social Analytics (unified dashboard) |
| Cost model → | Cost Estimation (new cost line item) |

### C. Key Interview Talking Points

> **Q: "How do you handle SEO in a CRM platform?"**
> "We integrated SEO/AEO/GEO as a first-class module in our social marketing suite. The unique insight is that **our WhatsApp chatbot data is an SEO goldmine** — the questions customers actually ask become FAQ pages with schema markup, which then appear as Google Featured Snippets and get cited by ChatGPT. No SEO tool does this because they don't have the conversation data. We also built an **AI Citation Monitor** — first-of-its-kind for SMBs — that tracks whether AI assistants recommend your business."

> **Q: "What's GEO and why does it matter?"**
> "GEO is optimizing for generative AI search. In 2026, 65% of Google searches end without a click because AI Overviews answer directly. If your content isn't formatted for AI citation — with statistics, structured answers, and expert signals — you're invisible to the fastest-growing discovery channel. We auto-optimize SMB content using the **claim + evidence pattern** and generate **citation-worthy structured data** from their existing business profile."

---

> **Document Status**: Planning Document v1.0  
> **Interview Focal Points**: AEO (unique angle), GEO (emerging field, shows forward thinking), chatbot-to-FAQ pipeline (unique competitive advantage)  
> **Key Talking Point**: "We mine real customer WhatsApp questions to auto-generate FAQ schemas — zero SEO expertise needed, and it drives both featured snippets and AI citations."
