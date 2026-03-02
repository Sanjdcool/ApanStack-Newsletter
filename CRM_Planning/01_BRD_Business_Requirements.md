# 01 — Business Requirements Document (BRD)

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Product & Engineering  
> **Audience**: Founders, Engineering Lead, Investors, Beta Stakeholders  
> **Status**: Draft

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Press Release — Working Backwards (Amazon Method)](#2-press-release)
3. [FAQ Document](#3-faq-document)
4. [Problem Statement](#4-problem-statement)
5. [Market Analysis](#5-market-analysis)
6. [Competitor Analysis](#6-competitor-analysis)
7. [Business Model Canvas](#7-business-model-canvas)
8. [Target Customer Profiles](#8-target-customer-profiles)
9. [Business Goals & Success Metrics](#9-business-goals--success-metrics)
10. [Stakeholder Map](#10-stakeholder-map)
11. [Scope & Boundaries](#11-scope--boundaries)
12. [Constraints & Assumptions](#12-constraints--assumptions)
13. [Risk Assessment](#13-risk-assessment)
14. [Go-to-Market Strategy](#14-go-to-market-strategy)
15. [Financial Projections](#15-financial-projections)

---

## 1. Executive Summary

### The One-Liner
**ApnaStack** is a unified CRM + Social Marketing + WhatsApp platform purpose-built for Indian SMBs, delivering Salesforce + HubSpot + AiSensy functionality at 1/10th the cost.

### The Problem
Indian small and medium businesses (5-50 employees) juggle 4-7 disconnected tools for customer management:
- **CRM**: Zoho CRM / spreadsheets (₹800-₹2,500/user/month)
- **WhatsApp**: AiSensy / Gallabox / Interakt (₹999-₹4,999/month)
- **Social**: Buffer / Hootsuite (₹1,500-₹15,000/month)
- **Email**: Mailchimp / Sendinblue (₹500-₹3,000/month)

**Result**: Data silos, no unified customer view, duplicate data entry, missed leads, and a monthly SaaS bill of ₹5,000-₹25,000 for a 5-person team.

### The Solution
One platform that replaces 4-7 tools:

| What They Use Today | ApnaStack Replaces | Monthly Savings |
|:--|:--|:--|
| Zoho CRM (₹1,300/user × 5) | ✅ Built-in CRM | ₹6,500 |
| AiSensy (₹2,399/month) | ✅ WhatsApp module | ₹2,399 |
| Buffer (₹1,800/month) | ✅ Social Marketing | ₹1,800 |
| Mailchimp (₹1,000/month) | ✅ Email integration | ₹1,000 |
| **Total today** | | **₹11,699/month** |
| **ApnaStack Pro (5 users)** | | **₹4,995/month** |
| **Savings** | | **₹6,704/month (57%)** |

### The Differentiator
**Deep bidirectional CRM ↔ Social integration** — social engagement auto-enriches CRM records; CRM events trigger social actions. No competitor at this price point offers this.

### The Ask
Build MVP in 238 days with a solo developer using an extraction-first methodology (60%+ code reuse from 15 open-source repositories), targeting 100 beta users at launch.

---

## 2. Press Release — Working Backwards (Amazon Method)

> *Write the press release first. If the press release is boring, the product will be boring.*  
> — Jeff Bezos

---

### 🗞️ PRESS RELEASE

**FOR IMMEDIATE RELEASE**

#### ApnaStack Launches India's First Unified CRM + WhatsApp + Social Marketing Platform for SMBs

*Bengaluru, India — [Launch Date]*

**ApnaStack today announced the general availability of its unified business platform that combines CRM, WhatsApp Business, social media marketing, and AI-powered automation in a single dashboard — purpose-built for Indian small and medium businesses.**

Indian SMBs spend ₹10,000-₹25,000/month on 4-7 disconnected SaaS tools that don't talk to each other. Sales teams track leads in spreadsheets while marketing sends WhatsApp broadcasts from a separate platform, and customer inquiries fall through the cracks across multiple inboxes.

ApnaStack eliminates this fragmentation. When a customer sends a WhatsApp message, ApnaStack automatically creates or updates their CRM profile, triggers relevant workflows, scores the lead, and routes the conversation to the right agent — all without switching tabs.

**"We were spending ₹15,000/month on Zoho, AiSensy, and Buffer, and our sales team still couldn't see a customer's WhatsApp history when making a call,"** said Priya Sharma, founder of a 12-person education consultancy in Pune. **"ApnaStack gives us one screen to see everything — CRM deals, WhatsApp conversations, Instagram DMs, campaign analytics. Our response time dropped from 4 hours to 12 minutes."**

Key capabilities:
- **Unified Inbox**: WhatsApp, Instagram DMs, Facebook Messenger, and email in one view
- **CRM Pipeline**: Drag-drop deal management with automated stage progression
- **Smart Campaigns**: Multi-channel broadcasts with audience segmentation and A/B testing
- **AI Assistant**: Smart reply suggestions, deal win predictions, and knowledge base chatbot
- **360° Customer Profile**: Every interaction (call, message, email, social comment) on one timeline

ApnaStack is available in four tiers: Free (2 users), Starter (₹999/user/month), Pro (₹1,999/user/month), and Enterprise (₹3,499/user/month). All plans include WhatsApp Business API access.

**About ApnaStack**: ApnaStack is building the operating system for Indian SMBs — where CRM meets social marketing meets conversational commerce. Learn more at apnastack.com.

**Press Contact**: press@apnastack.com

---

## 3. FAQ Document

> *If you can't answer these questions clearly, your product isn't well-defined.*  
> — Amazon Working Backwards methodology

### Customer FAQs

**Q1: Who is ApnaStack for?**  
A: Indian SMBs with 5-50 employees who need CRM + WhatsApp + social marketing but can't afford or manage 4-7 separate tools. Primary industries: retail, education, healthcare, real estate, recruitment, D2C fashion, salon/spa.

**Q2: How is this different from Zoho CRM?**  
A: Zoho is a powerful CRM but its WhatsApp integration is basic (via PhoneBridge), social marketing is a separate product (Zoho Social), and the unified view requires subscribing to Zoho One (₹2,500/user/month). ApnaStack has deep WhatsApp + social integration from day one, at ₹999-₹1,999/user/month.

**Q3: How is this different from AiSensy / Gallabox?**  
A: AiSensy and Gallabox are excellent WhatsApp tools, but they're NOT CRMs. They have basic contact lists but no deal pipeline, no activity timeline, no social media management, no email integration. ApnaStack is CRM-first with WhatsApp as a native channel — not the other way around.

**Q4: Does it work with WhatsApp Business API?**  
A: Yes. ApnaStack uses the official WhatsApp Cloud API — no third-party gateway, no approval delays. You connect your WhatsApp Business number and start immediately.

**Q5: Can I import my existing contacts?**  
A: Yes. CSV import with smart deduplication (matches on phone + email). We also support import from Zoho CRM, HubSpot, and Google Contacts.

**Q6: What about data security?**  
A: All data is encrypted at rest (AES-256) and in transit (TLS 1.3). Multi-tenant isolation ensures your data is completely separate from other organizations. We're GDPR-complaint and align with Indian IT Act 2000.

**Q7: Is there a free plan?**  
A: Yes. The Free plan includes 2 users, 500 contacts, WhatsApp (100 conversations/month), and basic CRM features. No credit card required.

**Q8: Can I try before committing?**  
A: Every paid plan has a 14-day free trial. No credit card required to start.

### Internal FAQs

**Q9: Why build this when Zoho and HubSpot exist?**  
A: Three structural advantages: (1) India-first pricing (₹999 vs ₹4,000+/user), (2) WhatsApp-native (not an add-on), (3) CRM-Social bidirectional integration (no competitor does this at our price point). India's SMB SaaS market is growing 35% YoY — there's room for a focused player.

**Q10: Why extraction-first methodology instead of building from scratch?**  
A: With a solo developer, building from scratch would take 2+ years. By extracting and transforming code from 15 analyzed open-source repositories (6 MIT, 3 Apache, 6 AGPL-tagged-for-rewrite), we target 238 days with 60%+ code reuse. The AGPL code gets rewritten post-launch (Phase 5).

**Q11: What's the biggest risk?**  
A: Product-market fit. We mitigate this with two beta sprint checkpoints (Beta 1 after Phase 2, Beta 2 after Phase 3) where we stop, collect feedback from real users, and adjust priorities before building more.

**Q12: How will you make money?**  
A: SaaS subscription revenue (₹999-₹3,499/user/month) + WhatsApp conversation markup (we pay Meta's per-conversation rate + 15% margin). Enterprise tier includes custom integrations and dedicated support.

---

## 4. Problem Statement

### Primary Problem
**Indian SMBs are losing customers and revenue because their customer data is scattered across disconnected tools, creating blind spots in sales, marketing, and support.**

### Evidence

| Metric | Source | Impact |
|:--|:--|:--|
| 73% of SMB sales reps say they waste time switching between tools | Salesforce State of Sales 2024 | Lost productivity |
| Average Indian SMB uses 5.2 SaaS tools for customer management | YourStory Research 2025 | Tool fatigue |
| 68% of leads are never followed up because they're in the wrong system | HubSpot India Report | Lost revenue |
| WhatsApp is the #1 business communication channel in India (500M+ users) | Meta India 2025 | Channel preference |
| 52% of Indian SMBs want "one platform for everything" | SaaSBOOMi Survey 2025 | Market demand |

### Root Causes

```mermaid
graph TD
    A[Customer data scattered] --> B[No unified customer view]
    A --> C[Duplicate data entry]
    B --> D[Missed follow-ups]
    B --> E[No personalization]
    C --> F[Wasted time]
    D --> G[Lost revenue]
    E --> G
    F --> H[Higher costs]
    
    I[Too many tools] --> A
    J[Tools don't integrate] --> A
    K[Each tool is expensive] --> H
    
    style G fill:#ff6b6b,color:#fff
    style H fill:#ff6b6b,color:#fff
```

### Jobs-to-Be-Done (JTBD)

| Job | Current Solution | Pain | ApnaStack Solution |
|:--|:--|:--|:--|
| "Help me track all my leads in one place" | Spreadsheet + WhatsApp saved contacts | Leads fall through cracks | Unified CRM with auto-capture from all channels |
| "Help me respond to WhatsApp messages faster" | Phone app or AiSensy | Context-switching, no CRM context | Inbox with full customer history alongside chat |
| "Help me send targeted campaigns" | Mailchimp + manual lists | No segmentation by CRM data | CRM-driven segments → multi-channel campaigns |
| "Help me know which marketing works" | Gut feeling | No attribution | Full attribution: campaign → lead → deal → revenue |
| "Help me automate repetitive tasks" | Manual follow-ups, reminders | Time-consuming, error-prone | Workflow automation with 16 triggers × 10 actions |

---

## 5. Market Analysis

### 5.1 Market Sizing

```mermaid
pie title Market Opportunity (₹ Crore)
    "TAM (All India SaaS)" : 42000
    "SAM (SMB CRM+Social)" : 8400
    "SOM (Year 3 Target)" : 84
```

| Metric | Size | How Calculated |
|:--|:--|:--|
| **TAM** (Total Addressable Market) | **₹42,000 Cr** ($5B) | India SaaS market 2026 (Nasscom projection) |
| **SAM** (Serviceable Addressable Market) | **₹8,400 Cr** ($1B) | SMB segment (20%) × CRM + Marketing tools |
| **SOM** (Serviceable Obtainable Market) | **₹84 Cr** ($10M) | 1% of SAM in Year 3 = ~5,000 paying orgs × 10 users × ₹1,400 avg ARPU |

### 5.2 Market Trends

| Trend | Impact on ApnaStack | Timeframe |
|:--|:--|:--|
| WhatsApp Commerce (Meta pushing hard in India) | Massive tailwind — businesses NEED WhatsApp CRM | Now |
| UPI + WhatsApp Pay adoption | Enables in-chat payments → conversational commerce | 2026-2027 |
| GenAI adoption in Indian SMBs | AI features become table-stakes, not differentiator | 2026-2027 |
| Vernacular SaaS (Hindi-first interfaces) | First mover advantage for Hindi CRM | 2027-2028 |
| India's Digital India push + ONDC | Government driving SMB digitization | Ongoing |
| SMB SaaS consolidation fatigue | "All-in-one" platforms winning over point solutions | Now |

### 5.3 Industry Segments (Addressable)

| Industry | # of SMBs (est.) | WhatsApp Usage | CRM Adoption | Priority |
|:--|:--|:--|:--|:--|
| Education / EdTech | ~500K | Very High | Low | 🥇 P1 |
| Healthcare / Clinics | ~200K | High | Very Low | 🥇 P1 |
| Real Estate | ~300K | Very High | Medium | 🥇 P1 |
| Retail / D2C | ~1M | High | Low | 🥈 P2 |
| Recruitment | ~100K | High | Medium | 🥈 P2 |
| Salon / Spa / Fitness | ~200K | Medium | Very Low | 🥈 P2 |
| Professional Services | ~500K | Medium | Medium | 🥉 P3 |

---

## 6. Competitor Analysis

### 6.1 Competitive Landscape Map

```mermaid
quadrantChart
    title CRM vs Social Marketing Integration
    x-axis "Weak Social Integration" --> "Strong Social Integration"
    y-axis "Basic CRM" --> "Advanced CRM"
    quadrant-1 "THE GAP (Our Opportunity)"
    quadrant-2 "CRM Leaders"
    quadrant-3 "Basic Tools"
    quadrant-4 "Social-First"
    Salesforce: [0.3, 0.95]
    Zoho CRM: [0.35, 0.8]
    HubSpot: [0.45, 0.85]
    Freshsales: [0.25, 0.7]
    AiSensy: [0.75, 0.2]
    Gallabox: [0.7, 0.15]
    Interakt: [0.65, 0.15]
    Wati: [0.6, 0.2]
    Buffer: [0.8, 0.05]
    Hootsuite: [0.85, 0.1]
    ApnaStack: [0.8, 0.75]
```

> **The Gap**: No player in the Indian market offers BOTH advanced CRM AND strong social/WhatsApp integration at SMB pricing. ApnaStack targets this quadrant.

### 6.2 Feature Comparison Matrix

| Feature | ApnaStack | Zoho CRM | HubSpot | AiSensy | Gallabox | Interakt |
|:--|:--:|:--:|:--:|:--:|:--:|:--:|
| **Contact Management** | ✅ | ✅ | ✅ | ⚠️ Basic | ⚠️ Basic | ⚠️ Basic |
| **Deal Pipeline** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Activity Timeline** | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| **Workflow Automation** | ✅ | ✅ | ✅ (paid) | ⚠️ Basic | ⚠️ Basic | ❌ |
| **WhatsApp Native** | ✅ | ⚠️ Add-on | ⚠️ Add-on | ✅ | ✅ | ✅ |
| **WA Template Mgmt** | ✅ | ❌ | ❌ | ✅ | ✅ | ✅ |
| **WA Chatbot Builder** | ✅ | ❌ | ❌ | ✅ | ✅ | ⚠️ |
| **Instagram DM** | ✅ | ❌ | ❌ | ❌ | ⚠️ | ❌ |
| **Facebook Messenger** | ✅ | ❌ | ❌ | ❌ | ⚠️ | ❌ |
| **Campaign Engine** | ✅ | ⚠️ Separate | ✅ (paid) | ✅ | ✅ | ✅ |
| **Social Analytics** | ✅ | ❌ | ⚠️ | ❌ | ⚠️ | ❌ |
| **AI Smart Replies** | ✅ | ❌ | ✅ (Enterprise) | ❌ | ❌ | ❌ |
| **360° Contact Profile** | ✅ | ⚠️ | ✅ | ❌ | ❌ | ❌ |
| **Lead Scoring** | ✅ | ✅ | ✅ (paid) | ❌ | ❌ | ❌ |
| **Public API** | ✅ | ✅ | ✅ | ✅ | ⚠️ | ⚠️ |
| **Mobile PWA** | ✅ | ✅ App | ✅ App | ❌ | ❌ | ❌ |

### 6.3 Pricing Comparison

| Platform | Free | Starter | Pro | Enterprise | WhatsApp Cost |
|:--|:--|:--|:--|:--|:--|
| **ApnaStack** | **₹0 (2 users)** | **₹999/u/mo** | **₹1,999/u/mo** | **₹3,499/u/mo** | **Meta rate + 15%** |
| Zoho CRM | ₹0 (3 users) | ₹800/u/mo | ₹1,400/u/mo | ₹2,600/u/mo | Separate tool needed |
| HubSpot CRM | ₹0 (basic) | ₹4,000/mo flat | ₹36,000/mo | ₹1,00,000+/mo | Separate tool needed |
| Salesforce | ❌ | ₹2,100/u/mo | ₹5,500/u/mo | ₹22,000/u/mo | Separate tool needed |
| AiSensy | ₹0 (trial) | ₹999/mo flat | ₹2,399/mo | ₹4,999/mo | Meta rate + markup |
| Gallabox | ❌ | ₹1,999/mo | ₹3,999/mo | Custom | Meta rate + markup |

> **Key Insight**: To get CRM + WhatsApp + Social today, an Indian SMB pays:  
> Zoho (₹1,400/u) + AiSensy (₹2,399) + Buffer (₹1,800) = **₹8,599/month for 3 users**  
> ApnaStack Pro (3 users) = **₹5,997/month** — 30% cheaper AND integrated.

---

## 7. Business Model Canvas

```
┌───────────┬──────────────┬──────────────┬───────────────┬───────────────┐
│  KEY       │  KEY          │  VALUE        │  CUSTOMER      │  CUSTOMER     │
│  PARTNERS  │  ACTIVITIES   │  PROPOSITION  │  RELATIONSHIPS │  SEGMENTS     │
│            │               │               │                │               │
│ • Meta     │ • Product     │ Unified CRM + │ • Self-serve   │ • Indian SMBs │
│   (WA API) │   development │ Social +      │   onboarding   │   (5-50 emp)  │
│ • OpenAI   │ • Customer    │ WhatsApp at   │ • In-app chat  │               │
│ • Razorpay │   onboarding  │ 1/10th cost   │   support      │ • Education   │
│ • AWS/GCP  │ • Content     │               │ • Community    │ • Healthcare  │
│ • Startup  │   marketing   │ • One login,  │   (Discord)    │ • Real Estate │
│   India    │ • WhatsApp    │   all tools   │ • Webinars     │ • Retail/D2C  │
│   programs │   API mgmt    │ • 360° view   │ • WhatsApp     │ • Recruitment │
│            │               │ • AI-powered  │   support      │ • Salon/Spa   │
├───────────┴──────────────┤ • India-first │                │               │
│  KEY RESOURCES            │   pricing     ├────────────────┴───────────────┤
│                           │               │  CHANNELS                      │
│ • Engineering team        │               │                                │
│ • Open-source repos (15)  │               │ • Product-led growth (free tier)│
│ • WhatsApp Business API   │               │ • Content marketing (SEO)      │
│ • Customer data (insights)│               │ • YouTube tutorials (Hindi)    │
│ • AI/ML models            │               │ • WhatsApp community referrals │
│                           │               │ • Partnerships (CAs, agencies) │
├───────────────────────────┴───────────────┼────────────────────────────────┤
│  COST STRUCTURE                           │  REVENUE STREAMS               │
│                                           │                                │
│ • Cloud hosting (₹50K-₹2L/mo @ scale)    │ • SaaS subscriptions           │
│ • WhatsApp API costs (per conversation)   │   (₹999-₹3,499/user/month)    │
│ • OpenAI API costs (~₹10K/mo initially)   │ • WhatsApp conversation markup │
│ • Developer salary                        │   (Meta rate + 15%)            │
│ • Domain + certificates                   │ • Add-on integrations          │
│ • Marketing (₹50K/mo post-launch)         │ • Enterprise custom work       │
│                                           │ • Marketplace rev-share (future)│
└───────────────────────────────────────────┴────────────────────────────────┘
```

---

## 8. Target Customer Profiles

### 8.1 Primary Personas

#### Persona 1: Ravi — The Sales Manager

| Attribute | Detail |
|:--|:--|
| **Role** | Sales Manager at a 15-person real estate firm in Mumbai |
| **Age** | 32 |
| **Tech Comfort** | Medium — uses WhatsApp Business, Zoho CRM (reluctantly), Excel |
| **Goal** | Close more deals by following up on leads faster |
| **Pain** | Leads come via WhatsApp, website forms, and walk-ins. He tracks them in 3 places. Forgets to follow up on 40% of leads. |
| **JTBD** | "Help me see all my leads and their history in one place so I never miss a follow-up" |
| **How ApnaStack Helps** | Unified contact timeline (WA + calls + site visits), AI-powered next-best-action reminders, automated follow-up workflows |

#### Persona 2: Neha — The Marketing Manager

| Attribute | Detail |
|:--|:--|
| **Role** | Marketing Manager at a 25-person D2C fashion brand in Delhi |
| **Age** | 28 |
| **Tech Comfort** | High — uses Instagram, Facebook Ads, Mailchimp, Buffer, AiSensy |
| **Goal** | Run targeted campaigns that drive repeat purchases |
| **Pain** | Uses 4 tools that don't talk to each other. Can't target "customers who bought in last 30 days AND follow us on Instagram" — that data is in 2 separate systems. |
| **JTBD** | "Help me create customer segments using purchase history + social behavior for targeted campaigns" |
| **How ApnaStack Helps** | CRM-driven audience segments → multi-channel campaigns (WhatsApp + IG + email) with attribution tracking |

#### Persona 3: Dr. Mehta — The Business Owner

| Attribute | Detail |
|:--|:--|
| **Role** | Owner of a 8-person dental clinic chain (3 locations) in Bangalore |
| **Age** | 45 |
| **Tech Comfort** | Low — uses WhatsApp personal, pen-and-paper appointment book |
| **Goal** | Reduce patient no-shows and get more Google reviews |
| **Pain** | Receptionist manually sends WhatsApp reminders. No system to ask happy patients for reviews. Doesn't know which patients haven't visited in 6 months. |
| **JTBD** | "Help me automate patient reminders and re-engagement without hiring more staff" |
| **How ApnaStack Helps** | Automated appointment reminders (WhatsApp), post-visit feedback + Google review request, "dormant patient" re-engagement campaign |

#### Persona 4: Ankit — The Support Agent

| Attribute | Detail |
|:--|:--|
| **Role** | Customer support agent at a 30-person EdTech startup in Hyderabad |
| **Age** | 24 |
| **Tech Comfort** | High — uses Freshdesk, WhatsApp Business, Instagram DMs |
| **Goal** | Resolve student queries faster across multiple channels |
| **Pain** | Switches between 3 tabs: WhatsApp Web, Instagram DMs, Freshdesk. Students message on WhatsApp, then follow up on Instagram. He can't see it's the same student. |
| **JTBD** | "Help me see all conversations from one student in one place, regardless of which channel they used" |
| **How ApnaStack Helps** | Unified inbox (WhatsApp + IG + FB + email), identity linking across channels, AI smart replies for common questions |

#### Persona 5: Sunita — The Admin / IT Manager

| Attribute | Detail |
|:--|:--|
| **Role** | IT admin at a 40-person recruitment agency in Pune |
| **Age** | 35 |
| **Tech Comfort** | High — manages Zoho suite, Google Workspace, security policies |
| **Goal** | Reduce SaaS costs while maintaining security and compliance |
| **Pain** | Paying ₹18,000/month for Zoho CRM + AiSensy + Buffer + Mailchimp. Each tool has separate user management, billing, and security settings. |
| **JTBD** | "Help me consolidate tools, reduce costs, and manage user access from one admin panel" |
| **How ApnaStack Helps** | One platform replacing 4 tools (57% cost reduction), unified RBAC, single billing, audit logs, GDPR compliance |

---

## 9. Business Goals & Success Metrics

### 9.1 North Star Metric

> **Weekly Active Organizations (WAO)** — organizations that have at least one user perform 3+ meaningful actions (send message, update contact, create deal, run campaign) in the past 7 days.

*Why this metric*: It measures engagement AND value delivery, not just signups. A WAO user is getting enough value to return every week.

### 9.2 Goals by Phase

| Phase | Timeline | Goal | Target |
|:--|:--|:--|:--|
| **Build** | Months 1-8 | Ship MVP (Phases 0-2) | 17 sprints specced, code complete |
| **Beta 1** | Month 9 | Validate core value | 10 beta users, 70%+ retention |
| **Beta 2** | Month 11 | Validate PMF | 50 users, NPS ≥ 40, 40%+ D30 retention |
| **Launch** | Month 12 | Public availability | 200+ signups in first month |
| **Growth** | Month 13-18 | Revenue traction | 500 orgs, ₹5L MRR |
| **Scale** | Month 19-24 | Market presence | 2,000 orgs, ₹25L MRR |

### 9.3 Key Performance Indicators (KPIs)

#### Product Health

| KPI | Definition | Target | Measurement |
|:--|:--|:--|:--|
| DAU/MAU | Daily active / monthly active users | ≥ 30% | Product analytics |
| D1 Retention | Users active 1 day after signup | ≥ 60% | Cohort analysis |
| D7 Retention | Users active 7 days after signup | ≥ 40% | Cohort analysis |
| D30 Retention | Users active 30 days after signup | ≥ 25% | Cohort analysis |
| Time to Value | Minutes from signup to first "aha" moment | < 5 min | User session tracking |
| Feature Adoption | % of users using CRM + Social (both) | ≥ 40% | Product analytics |
| NPS | Net Promoter Score | ≥ 40 | Quarterly survey |

#### Business Health

| KPI | Definition | Target (Year 1) | Target (Year 2) |
|:--|:--|:--|:--|
| MRR | Monthly Recurring Revenue | ₹5L | ₹25L |
| ARR | Annual Recurring Revenue | ₹60L | ₹3Cr |
| Paying Orgs | Organizations on paid plans | 500 | 2,000 |
| ARPU | Average Revenue Per User (monthly) | ₹1,400 | ₹1,600 |
| CAC | Customer Acquisition Cost | < ₹3,000 | < ₹5,000 |
| LTV | Lifetime Value (12-month) | ₹16,800 | ₹19,200 |
| LTV/CAC | Unit economics ratio | > 3x | > 4x |
| Churn | Monthly org churn rate | < 5% | < 3% |
| Gross Margin | Revenue - direct costs | > 70% | > 80% |

---

## 10. Stakeholder Map

### Power/Interest Grid

```mermaid
quadrantChart
    title Stakeholder Power-Interest Grid
    x-axis "Low Interest" --> "High Interest"
    y-axis "Low Power" --> "High Power"
    quadrant-1 "Manage Closely"
    quadrant-2 "Keep Satisfied"
    quadrant-3 "Monitor"
    quadrant-4 "Keep Informed"
    Founders: [0.9, 0.95]
    Beta Users: [0.85, 0.3]
    Investors: [0.6, 0.85]
    Engineering Lead: [0.95, 0.75]
    Meta WhatsApp Team: [0.3, 0.7]
    Open Source Authors: [0.2, 0.4]
    Competitors: [0.1, 0.5]
```

### RACI Matrix

| Decision Domain | Founder | Engineering Lead | Beta Users | Legal |
|:--|:--:|:--:|:--:|:--:|
| Product roadmap | **A** | C | I | — |
| Architecture decisions | I | **A** | — | — |
| Pricing | **A** | C | C | I |
| Feature prioritization | **A** | C | C | — |
| License compliance | C | **R** | — | **A** |
| UI/UX design | C | **A** | C | — |
| Go-to-market | **A** | I | I | I |
| Data privacy | C | R | I | **A** |

**R** = Responsible, **A** = Accountable, **C** = Consulted, **I** = Informed

---

## 11. Scope & Boundaries

### In Scope (MVP — Phases 0-4)

| Module | What's Included |
|:--|:--|
| **CRM** | Contacts, Companies, Deals, Pipeline, Activities, Custom Fields, Import/Export, Search, Tags |
| **WhatsApp** | Cloud API integration, Templates, Chatbot flows, Broadcasts, Media messaging |
| **Social** | Instagram DM + comments, Facebook Messenger, Social posting (future) |
| **Email** | IMAP/SMTP sync, Templates, Open tracking, Thread management |
| **Campaigns** | Multi-channel broadcasts, Audience segments, A/B testing, Drip sequences |
| **AI** | Smart replies, Deal predictions, Chatbot (RAG), Sentiment, Translations |
| **Workflow** | Event-driven automation, 16 triggers × 10 actions, Scheduled workflows |
| **Reporting** | KPI dashboard, 8 chart types, Scheduled reports, Export |
| **API** | Public REST API, Webhooks (30+ events), OAuth2, API keys, Developer portal |
| **Mobile** | PWA, Push notifications, Offline support, Mobile-optimized UI |
| **Admin** | RBAC, Org management, Audit logs, Billing (Razorpay) |

### Out of Scope (V1)

| Feature | Why Excluded | When |
|:--|:--|:--|
| Native mobile apps (iOS/Android) | PWA covers 90% of needs; native is expensive | V2 (Year 2) |
| LinkedIn integration | API approval is slow + limited for SMBs | V2 |
| Twitter/X integration | Low priority for Indian SMBs | V2 |
| Video calling | Complex, better served by integration (Google Meet) | V2 |
| E-commerce (full) | Focus on CRM+Social, not Shopify replacement | Partner integration |
| White-labeling | Enterprise tier complexity | V3 |
| On-premise deployment | SaaS-only initially | Enterprise V3 |
| Multi-language UI | English MVP, Hindi in V2 | V2 (Month 15) |

---

## 12. Constraints & Assumptions

### Constraints

| # | Constraint | Impact | Mitigation |
|:--|:--|:--|:--|
| C1 | **Solo developer** for MVP build | Limits velocity, no parallel work streams | Extraction-first methodology (60%+ reuse) |
| C2 | **Limited budget** (bootstrapped) | No paid tools, no paid marketing initially | Open-source stack, organic marketing |
| C3 | **WhatsApp Cloud API rate limits** | 250 business-initiated conversations/24h (unverified) | Queue-based sending, rate limiter, verification for higher limits |
| C4 | **AGPL license debt** | Must rewrite ~30% of code post-launch | Phase 5 compliance plan, LICENSE-DEBT tagging |
| C5 | **No design team** | UI must be functional but not pixel-perfect | Shadcn/ui component library, system design patterns |
| C6 | **238-day timeline** | Must ship before market window closes | Sprint-based delivery, beta feedback gates |

### Assumptions

| # | Assumption | Confidence | Validation Plan |
|:--|:--|:--|:--|
| A1 | Indian SMBs want unified CRM + WhatsApp | 🟢 High | Validated by AiSensy/Gallabox growth (100K+ users) |
| A2 | ₹999/user/month is viable for 5-person teams | 🟡 Medium | Beta Sprint 2 pricing validation |
| A3 | WhatsApp Cloud API pricing remains stable | 🟡 Medium | Monitor Meta announcements, diversify channels |
| A4 | Solo dev can ship MVP in 238 days | 🟡 Medium | Extraction methodology validated on Sprint 01-02 |
| A5 | AI features provide enough differentiation | 🟡 Medium | Beta user feedback on AI feature usage |
| A6 | AGPL SaaS delivery is legally safe pre-rewrite | 🟡 Medium | Legal review recommended before launch |
| A7 | Product-led growth works for SMB market | 🟢 High | Proven by Zoho, Freshworks, Chargebee in India |

---

## 13. Risk Assessment

### Risk Matrix

```mermaid
quadrantChart
    title Risk Likelihood vs Impact
    x-axis "Low Likelihood" --> "High Likelihood"
    y-axis "Low Impact" --> "High Impact"
    quadrant-1 "MITIGATE ACTIVELY"
    quadrant-2 "CONTINGENCY PLAN"
    quadrant-3 "ACCEPT"
    quadrant-4 "MONITOR"
    Solo Dev Burnout: [0.8, 0.85]
    No PMF: [0.5, 0.95]
    AGPL Enforcement: [0.2, 0.9]
    WA API Changes: [0.4, 0.7]
    Competitor Launches: [0.6, 0.5]
    OpenAI Cost Spike: [0.4, 0.4]
    Beta User Churn: [0.6, 0.6]
    Cloud Costs Exceed Budget: [0.3, 0.5]
```

### Risk Register

| # | Risk | Likelihood | Impact | Owner | Mitigation | Contingency |
|:--|:--|:--:|:--:|:--|:--|:--|
| R1 | **No product-market fit** | Medium | Critical | Founder | 2 beta checkpoints, data-driven pivoting | Narrow scope to CRM-only or WhatsApp-only |
| R2 | **Solo dev burnout** | High | High | Team | Realistic sprints (14 days each), extraction for speed | Bring in part-time contractor for frontend |
| R3 | **AGPL enforcement action** | Low | Critical | Engineering | LICENSE-DEBT tagging, Phase 5 rewrite plan | Accelerate P1 rewrites, consult lawyer |
| R4 | **WhatsApp API pricing/policy change** | Medium | High | Engineering | Multi-channel strategy, don't depend 100% on WA | Emphasize CRM + email, WA as one channel |
| R5 | **Competitor launches unified product** | Medium | Medium | Founder | Speed to market, niche focus (India), price advantage | Differentiate on India-specific features, pricing |
| R6 | **AI costs exceed budget** | Medium | Medium | Engineering | GPT-4o-mini (cheap), per-org rate limits, cost tracking | Disable AI for free tier, use local models |
| R7 | **Beta users churn** | Medium | Medium | Product | Weekly check-ins, rapid bug fixes, feature requests | Pivot features based on feedback |
| R8 | **Cloud costs exceed budget** | Low | Medium | Engineering | Auto-scaling, reserved instances, right-sizing | Downgrade tiers, optimize queries |

---

## 14. Go-to-Market Strategy

### 14.1 Launch Phases

```mermaid
timeline
    title ApnaStack Go-to-Market Timeline
    section Build
        Month 1-4 : Phase 0-1 (Foundation + CRM MVP)
        Month 5-8 : Phase 2-3 (Social + Bridge)
    section Beta
        Month 9 : Beta 1 (10 users)
        Month 11 : Beta 2 (50 users)
    section Launch
        Month 12 : Public launch
        Month 13-18 : Growth (500 orgs target)
    section Scale
        Month 19-24 : Scale (2000 orgs target)
```

### 14.2 Acquisition Channels

| Channel | Strategy | Cost | Expected Contribution |
|:--|:--|:--|:--|
| **Product-Led Growth** | Free tier → upgrade | Free | 40% of signups |
| **Content Marketing** | Hindi + English blog, SEO for "WhatsApp CRM India" | Low | 25% of signups |
| **YouTube** | Tutorial videos in Hindi ("How to automate WhatsApp business") | Low | 15% of signups |
| **WhatsApp Community** | Referral program via WhatsApp groups | Low | 10% of signups |
| **Partnerships** | CA firms, digital marketing agencies, SaaS resellers | Rev-share | 10% of signups |

### 14.3 Positioning Statement

> **For** Indian SMBs with 5-50 employees  
> **Who** juggle multiple tools for CRM, WhatsApp, and social marketing  
> **ApnaStack** is a unified business platform  
> **That** replaces 4-7 disconnected tools with one integrated dashboard  
> **Unlike** Zoho (too expensive for full suite), AiSensy (no CRM), or HubSpot (not India-first)  
> **Our product** combines CRM + WhatsApp + Social + AI at India-friendly pricing with deep bidirectional integration

---

## 15. Financial Projections

### 15.1 Revenue Model

| Tier | Monthly Price | Users | Target Market | Revenue/org/month |
|:--|:--|:--|:--|:--|
| **Free** | ₹0 | 2 users, 500 contacts | Solo entrepreneurs, trial | ₹0 (conversion funnel) |
| **Starter** | ₹999/user | 1-5 users | Micro businesses (2-5 people) | ₹999–₹4,995 |
| **Pro** | ₹1,999/user | 1-25 users | SMBs (5-25 people) | ₹9,995-₹49,975 |
| **Enterprise** | ₹3,499/user | Unlimited | Growth companies (25-50) | Custom |

**Additional Revenue**: WhatsApp conversations (Meta rate + 15% margin), marketplace app fees (future)

### 15.2 Unit Economics

| Metric | Calculation | Value |
|:--|:--|:--|
| ARPU (monthly) | Blended across tiers | ₹1,400 |
| Gross Margin | Revenue - cloud - API costs | ~75% |
| CAC | Marketing spend / new paying orgs | ₹3,000 |
| LTV (12-month) | ARPU × 12 × avg users/org × (1 - churn) | ₹50,400 |
| LTV/CAC | LTV ÷ CAC | **16.8x** ✅ |
| Payback Period | CAC ÷ (ARPU × gross margin) | **2.9 months** ✅ |

### 15.3 Three-Year Projection

| Metric | Year 1 | Year 2 | Year 3 |
|:--|:--|:--|:--|
| Paying Orgs | 500 | 2,000 | 5,000 |
| Avg Users/Org | 4 | 6 | 8 |
| ARPU (monthly) | ₹1,400 | ₹1,600 | ₹1,800 |
| **MRR** | **₹28L** | **₹1.92Cr** | **₹7.2Cr** |
| **ARR** | **₹3.36Cr** | **₹23Cr** | **₹86.4Cr** |
| Cloud Costs/month | ₹2L | ₹12L | ₹45L |
| Gross Margin | 75% | 80% | 82% |
| Team Size | 3 | 10 | 25 |
| Burn Rate/month | ₹5L | ₹20L | ₹50L |

---

## 📎 Appendix

### A. Glossary of Business Terms

| Term | Definition |
|:--|:--|
| **ARPU** | Average Revenue Per User — monthly revenue divided by paying users |
| **CAC** | Customer Acquisition Cost — total sales+marketing spend / new customers |
| **LTV** | Lifetime Value — total revenue from a customer over their lifetime |
| **MRR** | Monthly Recurring Revenue — predictable monthly subscription income |
| **ARR** | Annual Recurring Revenue — MRR × 12 |
| **NPS** | Net Promoter Score — likelihood of recommending (0-10 scale) |
| **PMF** | Product-Market Fit — when >40% users would be "very disappointed" without the product |
| **TAM** | Total Addressable Market — total market demand for the product category |
| **SAM** | Serviceable Addressable Market — portion of TAM targetable with our offering |
| **SOM** | Serviceable Obtainable Market — realistic capture in 3 years |
| **JTBD** | Jobs-to-Be-Done — framework for understanding customer needs |

### B. Reference Documents

| Document | Location |
|:--|:--|
| Development Blueprint | `Analysis/apnastack_development_blueprint.md` |
| AiSensy Flow Analysis | `Analysis/aisensy_flow_builder_reference.md` |
| Implementation Plan | `Implementation/00_MASTER_IMPLEMENTATION_PLAN.md` |
| Sprint Files | `Implementation/Phase_X/Sprint_XX_*.md` |
| Prompt Chain | `prompts/00_PROMPT_CHAIN_INDEX.md` |

---

> **Document Status**: Draft v1.0  
> **Next Review**: After Beta Sprint 1 (validate assumptions with real user data)  
> **Feeds Into**: `02_PRD_Product_Requirements.md` (features, user stories)
