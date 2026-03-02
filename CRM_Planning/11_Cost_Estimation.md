# 11 — Cost Estimation & Unit Economics

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Currency**: INR (₹) | USD conversions at ₹83  
> **Status**: Draft  
> **Prerequisite**: [07_Infrastructure_Design](./07_Infrastructure_Design.md), [09_Integration_Architecture](./09_Integration_Architecture.md)

---

## Table of Contents

1. [Cost Model Overview](#1-cost-model-overview)
2. [Infrastructure Costs](#2-infrastructure-costs)
3. [External API Costs](#3-external-api-costs)
4. [Development Costs](#4-development-costs)
5. [Unit Economics](#5-unit-economics)
6. [Pricing Strategy](#6-pricing-strategy)
7. [Revenue Projections](#7-revenue-projections)
8. [Cost Optimization](#8-cost-optimization)
9. [Scaling Cost Model](#9-scaling-cost-model)

---

## 1. Cost Model Overview

### 1.1 Cost Structure

```mermaid
pie title Monthly Cost Distribution (MVP, ₹5,000 budget)
    "VPS Hosting" : 1200
    "WhatsApp API" : 1500
    "OpenAI API" : 800
    "Domain + DNS" : 80
    "Backups (B2)" : 50
    "Email (Resend)" : 0
    "Monitoring" : 0
    "Buffer" : 1370
```

### 1.2 Cost Categories

| Category | Fixed/Variable | Phase 1 (₹/mo) | Scales With |
|:--|:--|:--:|:--|
| Infrastructure | Fixed (step function) | ₹1,330 | User count / data volume |
| WhatsApp API | Variable | ₹500-2,000 | Conversations / messages |
| OpenAI API | Variable | ₹500-1,500 | AI feature usage |
| Email API | Free tier | ₹0 | Emails sent (>3K/mo) |
| Payment gateway | Per-transaction | ₹0 (2% on revenue) | Revenue collected |
| Domain / DNS | Fixed | ₹80 | N/A |
| Monitoring | Free tier | ₹0 | Errors/events (>5K/mo) |

---

## 2. Infrastructure Costs

### 2.1 VPS Cost by Growth Phase

```mermaid
graph LR
    subgraph Phase1["Phase 1: MVP<br/>(0-500 users)"]
        V1["Hetzner CX31<br/>4 vCPU / 8 GB<br/>160 GB SSD<br/><strong>₹1,200/mo</strong>"]
    end
    
    subgraph Phase2["Phase 2: Growth<br/>(500-2K users)"]
        V2["Hetzner CX41<br/>8 vCPU / 16 GB<br/>240 GB SSD<br/><strong>₹2,400/mo</strong>"]
    end
    
    subgraph Phase3["Phase 3: Scale<br/>(2K-10K users)"]
        V3["2× Hetzner CX41<br/>App + DB servers<br/><strong>₹5,000/mo</strong>"]
    end
    
    subgraph Phase4["Phase 4: Enterprise<br/>(10K+ users)"]
        V4["Managed K8s<br/>Managed PG + Redis<br/><strong>₹15,000+/mo</strong>"]
    end
    
    V1 --> V2 --> V3 --> V4
    
    style Phase1 fill:#22c55e,color:#fff
    style Phase2 fill:#3b82f6,color:#fff
    style Phase3 fill:#8b5cf6,color:#fff
    style Phase4 fill:#f59e0b,color:#fff
```

### 2.2 Detailed Infrastructure Costs

| Service | Provider | Free Tier | Phase 1 | Phase 2 | Phase 3 |
|:--|:--|:--:|:--:|:--:|:--:|
| **VPS** | Hetzner | — | ₹1,200 | ₹2,400 | ₹5,000 |
| **Domain** | Cloudflare | — | ₹80 | ₹80 | ₹80 |
| **DNS + CDN** | Cloudflare | ✅ | ₹0 | ₹0 | ₹1,700 (Pro) |
| **SSL** | Let's Encrypt | ✅ | ₹0 | ₹0 | ₹0 |
| **Backup (offsite)** | Backblaze B2 | 10 GB | ₹50 | ₹150 | ₹400 |
| **Error Monitoring** | Sentry | 5K events | ₹0 | ₹0 | ₹2,500 |
| **Uptime** | BetterUptime | 10 monitors | ₹0 | ₹0 | ₹0 |
| **Container Registry** | GitHub GHCR | ✅ | ₹0 | ₹0 | ₹0 |
| **CI/CD** | GitHub Actions | 2K min/mo | ₹0 | ₹0 | ₹0 |
| **Subtotal** | | | **₹1,330** | **₹2,630** | **₹9,680** |

---

## 3. External API Costs

### 3.1 WhatsApp Cloud API Pricing

| Conversation Type | India Rate | Description |
|:--|:--:|:--|
| **User-Initiated** (Service) | ₹0.35 | Customer messages you first (24h window) |
| **Business-Initiated** (Marketing) | ₹1.50 | Template messages you send (campaigns) |
| **Business-Initiated** (Utility) | ₹0.35 | Transactional (OTP, receipts, updates) |
| **Business-Initiated** (Authentication) | ₹0.32 | OTP verification |

#### WhatsApp Cost Projections

| Scenario | User-Initiated | Business-Initiated | Monthly Cost |
|:--|:--:|:--:|:--:|
| **MVP (50 SMBs, 100 conv/SMB)** | 3,000 × ₹0.35 | 2,000 × ₹1.50 | **₹4,050** |
| **Growth (200 SMBs)** | 12,000 × ₹0.35 | 8,000 × ₹1.50 | **₹16,200** |
| **Scale (500 SMBs)** | 30,000 × ₹0.35 | 20,000 × ₹1.50 | **₹40,500** |

> **Note**: WhatsApp costs are passed through to customers. SMBs pay for their own conversations via their WABA (WhatsApp Business Account). Our platform cost is **₹0** for WhatsApp — customers pay Meta directly.

### 3.2 OpenAI API Pricing

| Model | Input (per 1M tokens) | Output (per 1M tokens) | Use Case |
|:--|:--:|:--:|:--|
| **GPT-4o-mini** | ₹12.5 ($0.15) | ₹50 ($0.60) | Smart replies, summaries, chatbot |
| **GPT-4o** | ₹208 ($2.50) | ₹833 ($10.00) | Complex analysis (rarely used) |
| **text-embedding-3-small** | ₹1.7 ($0.02) | — | RAG embeddings |

#### AI Cost Per Feature

| Feature | Model | Avg. Tokens/Call | Cost/Call | Monthly Calls | Monthly Cost |
|:--|:--|:--:|:--:|:--:|:--:|
| Smart Reply | GPT-4o-mini | ~600 in + 200 out | ₹0.018 | 5,000 | ₹90 |
| Conversation Summary | GPT-4o-mini | ~2,000 in + 400 out | ₹0.045 | 1,000 | ₹45 |
| Lead Scoring | GPT-4o-mini | ~800 in + 100 out | ₹0.015 | 3,000 | ₹45 |
| RAG Chatbot | GPT-4o-mini | ~1,500 in + 300 out | ₹0.034 | 10,000 | ₹340 |
| Embeddings | text-embedding-3 | ~500 in | ₹0.001 | 2,000 | ₹2 |
| **Subtotal** | | | | **21,000** | **₹522** |

#### AI Cost Projections by Phase

| Phase | AI Calls/Month | Monthly Cost | Per-Org Cost |
|:--|:--:|:--:|:--:|
| **MVP (50 SMBs)** | 21,000 | ₹522 | ₹10.44 |
| **Growth (200 SMBs)** | 84,000 | ₹2,088 | ₹10.44 |
| **Scale (500 SMBs)** | 210,000 | ₹5,220 | ₹10.44 |

### 3.3 Email API (Resend)

| Tier | Emails/Month | Cost |
|:--|:--:|:--:|
| **Free** | 3,000 | ₹0 |
| **Pro** | 50,000 | ₹1,660 ($20/mo) |
| **Business** | 100,000 | ₹4,150 ($50/mo) |

**MVP projection**: ~500 transactional emails/month → **₹0** (free tier)

### 3.4 Payment Gateway (Razorpay)

| Fee Type | Rate | Example |
|:--|:--|:--|
| Transaction fee | 2% per transaction | ₹999 plan → ₹20 fee |
| Subscription fee | ₹0 (included) | Recurring billing free |
| GST on fees | 18% | ₹20 fee → ₹3.60 GST |

---

## 4. Development Costs

### 4.1 Solo Developer Cost (Opportunity Cost)

| Item | Monthly | Annual |
|:--|:--:|:--:|
| Developer salary (equivalent) | ₹60,000 | ₹7,20,000 |
| Tools (IDE, Figma, etc.) | ₹2,000 | ₹24,000 |
| Learning resources | ₹500 | ₹6,000 |
| **Total** | **₹62,500** | **₹7,50,000** |

### 4.2 Development Timeline Cost

| Phase | Duration | Dev Cost | Infra Cost | Total |
|:--|:--:|:--:|:--:|:--:|
| **MVP build** | 4 months | ₹2,50,000 | ₹5,320 | ₹2,55,320 |
| **Beta** | 2 months | ₹1,25,000 | ₹2,660 | ₹1,27,660 |
| **GA polish** | 2 months | ₹1,25,000 | ₹5,260 | ₹1,30,260 |
| **Total to launch** | **8 months** | **₹5,00,000** | **₹13,240** | **₹5,13,240** |

---

## 5. Unit Economics

### 5.1 Cost Per Customer (COGS)

| Cost Component | Per Customer/Month | Notes |
|:--|:--:|:--|
| Infrastructure (amortized) | ₹27 | ₹1,330 ÷ 50 customers |
| AI (OpenAI) | ₹10 | Smart replies, chatbot |
| Email (transactional) | ₹0 | Free tier covers it |
| Support (self-serve) | ₹0 | Documentation + in-app help |
| **Total COGS** | **₹37** | |

### 5.2 Contribution Margin by Plan

| Plan | Price/Month | COGS | Razorpay Fee | Gross Margin | Margin % |
|:--|:--:|:--:|:--:|:--:|:--:|
| **Free** | ₹0 | ₹37 | ₹0 | **-₹37** | N/A |
| **Starter** | ₹499 | ₹37 | ₹12 | **₹450** | 90.2% |
| **Growth** | ₹999 | ₹45 | ₹23 | **₹931** | 93.2% |
| **Pro** | ₹2,499 | ₹60 | ₹57 | **₹2,382** | 95.3% |
| **Enterprise** | ₹4,999 | ₹80 | ₹114 | **₹4,805** | 96.1% |

> **Note**: COGS increases with higher plans due to more AI calls, storage, and support needs.

### 5.3 Customer Lifetime Value (CLV)

| Metric | Starter | Growth | Pro |
|:--|:--:|:--:|:--:|
| Monthly revenue | ₹499 | ₹999 | ₹2,499 |
| Monthly COGS | ₹37 | ₹45 | ₹60 |
| Monthly margin | ₹462 | ₹954 | ₹2,439 |
| Avg. lifetime (months) | 12 | 18 | 24 |
| **CLV** | **₹5,544** | **₹17,172** | **₹58,536** |
| CAC target (CLV/3) | ₹1,848 | ₹5,724 | ₹19,512 |

---

## 6. Pricing Strategy

### 6.1 Pricing Tiers

```mermaid
graph LR
    subgraph Free["Free<br/>₹0/mo"]
        F1["2 team members"]
        F2["100 contacts"]
        F3["1 WhatsApp number"]
        F4["No campaigns"]
        F5["No AI features"]
    end
    
    subgraph Starter["Starter<br/>₹499/mo"]
        S1["3 team members"]
        S2["1,000 contacts"]
        S3["1 WhatsApp number"]
        S4["5 campaigns/mo"]
        S5["50 AI calls/day"]
    end
    
    subgraph Growth["Growth<br/>₹999/mo"]
        G1["5 team members"]
        G2["10,000 contacts"]
        G3["2 WhatsApp numbers"]
        G4["Unlimited campaigns"]
        G5["200 AI calls/day"]
    end
    
    subgraph Pro["Pro<br/>₹2,499/mo"]
        P1["15 team members"]
        P2["50,000 contacts"]
        P3["5 WhatsApp numbers"]
        P4["Workflows + Automation"]
        P5["Unlimited AI"]
    end
    
    Free --> Starter --> Growth --> Pro
    
    style Free fill:#6b7280,color:#fff
    style Starter fill:#3b82f6,color:#fff
    style Growth fill:#8b5cf6,color:#fff
    style Pro fill:#f59e0b,color:#fff
```

### 6.2 Feature Comparison

| Feature | Free | Starter (₹499) | Growth (₹999) | Pro (₹2,499) |
|:--|:--:|:--:|:--:|:--:|
| Team members | 2 | 3 | 5 | 15 |
| Contacts | 100 | 1,000 | 10,000 | 50,000 |
| WhatsApp numbers | 1 | 1 | 2 | 5 |
| Conversations/mo | 50 | 500 | Unlimited | Unlimited |
| Campaigns/mo | ❌ | 5 | Unlimited | Unlimited |
| Workflows | ❌ | ❌ | 3 active | Unlimited |
| AI Smart Reply | ❌ | 50/day | 200/day | Unlimited |
| AI Chatbot | ❌ | ❌ | ❌ | ✅ |
| Custom fields | 5 | 10 | 25 | Unlimited |
| Pipelines | 1 | 2 | 5 | Unlimited |
| Reports | Basic | Standard | Advanced | Advanced + Export |
| API access | ❌ | ❌ | ✅ | ✅ |
| Webhook integration | ❌ | ❌ | ✅ | ✅ |
| Priority support | ❌ | Email | Email + Chat | Dedicated |
| Data retention | 30 days | 1 year | 2 years | Unlimited |

### 6.3 Pricing Psychology

| Tactic | Implementation |
|:--|:--|
| **Anchor pricing** | Show Pro plan first (₹2,499) makes Growth (₹999) feel affordable |
| **Annual discount** | 20% off annual billing (₹999 → ₹799/mo billed annually) |
| **Free tier** | Generous enough to demonstrate value, limited enough to drive upgrades |
| **Usage-based upgrade trigger** | Notify at 80% of plan limit: "You've used 800 of 1,000 contacts" |
| **Indian pricing** | Pricing in ₹ (not USD). Competitive with AiSensy ₹999, Interakt ₹999 |

---

## 7. Revenue Projections

### 7.1 Customer Growth Model

```mermaid
xychart-beta
    title "Customer Growth (18 months)"
    x-axis ["M1", "M3", "M6", "M9", "M12", "M15", "M18"]
    y-axis "Customers" 0 --> 500
    bar [5, 20, 50, 100, 180, 300, 500]
```

### 7.2 Revenue Projections (Monthly)

| Month | Customers | Free | Starter | Growth | Pro | MRR |
|:--|:--:|:--:|:--:|:--:|:--:|:--:|
| M1 | 5 | 3 | 2 | 0 | 0 | ₹998 |
| M3 | 20 | 8 | 8 | 3 | 1 | ₹8,490 |
| M6 | 50 | 15 | 20 | 10 | 5 | ₹32,465 |
| M9 | 100 | 25 | 40 | 25 | 10 | ₹69,935 |
| M12 | 180 | 40 | 70 | 45 | 25 | ₹1,42,400 |
| M15 | 300 | 60 | 110 | 80 | 50 | ₹2,59,750 |
| M18 | 500 | 90 | 180 | 140 | 90 | ₹4,59,390 |

### 7.3 Monthly Cost vs Revenue

| Month | MRR | Total Costs | Net Cash Flow | Cumulative |
|:--|:--:|:--:|:--:|:--:|
| M1 | ₹998 | ₹64,830 | -₹63,832 | -₹63,832 |
| M3 | ₹8,490 | ₹65,130 | -₹56,640 | -₹1,77,112 |
| M6 | ₹32,465 | ₹66,330 | -₹33,865 | -₹2,78,707 |
| M9 | ₹69,935 | ₹68,530 | **+₹1,405** | -₹2,75,492 |
| M12 | ₹1,42,400 | ₹72,630 | +₹69,770 | -₹60,022 |
| M15 | ₹2,59,750 | ₹78,630 | +₹1,81,120 | +₹4,83,338 |
| M18 | ₹4,59,390 | ₹88,630 | +₹3,70,760 | +₹15,96,218 |

> **Breakeven**: Month 9 (operational profitability). Month 13-14 (cumulative payback).

---

## 8. Cost Optimization

### 8.1 Cost Optimization Tactics

| Tactic | Savings | Effort | Phase |
|:--|:--:|:--:|:--|
| **Hetzner over AWS/DigitalOcean** | ₹2,300/mo saved | Low | Phase 1 ✅ |
| **Free tier stacking** (Cloudflare, Sentry, GHCR) | ₹4,000+/mo saved | Low | Phase 1 ✅ |
| **GPT-4o-mini over GPT-4o** | 90% cheaper per call | Low | Phase 1 ✅ |
| **Prompt caching** (identical queries) | ~20% AI cost reduction | Medium | Phase 2 |
| **Redis caching** (reduce DB queries) | Lower DB CPU = smaller VPS | Medium | Phase 1 ✅ |
| **Image compression** (before MinIO) | 60% storage savings | Low | Phase 1 |
| **Cursor pagination** (vs OFFSET) | Lower DB load at scale | Low | Phase 1 ✅ |
| **Connection pooling** (PgBouncer) | Delay VPS upgrade | Medium | Phase 2 |
| **Annual billing** | 20% revenue boost (cash flow) | Low | Phase 1 |
| **WhatsApp pass-through** | ₹0 WA cost to us | Design | Phase 1 ✅ |

### 8.2 Cost Monitoring

| Metric | Alert Threshold | Action |
|:--|:__|:--|
| VPS CPU | > 80% sustained (1h) | Evaluate upgrade |
| VPS RAM | > 85% | Optimize queries or upgrade |
| VPS Disk | > 80% | Clean logs, compress, expand |
| OpenAI daily spend | > ₹200/day | Review usage by org |
| Redis memory | > 80% maxmemory | Review TTLs, eviction |
| Backup storage | > 50 GB | Adjust retention policy |

---

## 9. Scaling Cost Model

### 9.1 Cost Per User at Scale

| Users | Infra | AI | Email | Total/mo | Per User/mo |
|:--|:--:|:--:|:--:|:--:|:--:|
| 50 | ₹1,330 | ₹522 | ₹0 | ₹1,852 | ₹37.04 |
| 200 | ₹2,630 | ₹2,088 | ₹0 | ₹4,718 | ₹23.59 |
| 500 | ₹5,000 | ₹5,220 | ₹1,660 | ₹11,880 | ₹23.76 |
| 1,000 | ₹9,680 | ₹10,440 | ₹1,660 | ₹21,780 | ₹21.78 |
| 5,000 | ₹15,000 | ₹52,200 | ₹4,150 | ₹71,350 | ₹14.27 |
| 10,000 | ₹25,000 | ₹1,04,400 | ₹8,300 | ₹1,37,700 | ₹13.77 |

> **Economies of scale**: Cost per user drops from ₹37 (50 users) to ₹14 (10K users) — a **62% reduction**. Infrastructure is amortized across more users, while AI costs remain proportional.

### 9.2 Cost vs Revenue Scaling

```
₹/month
│
│                              ╱ Revenue
│                           ╱
│                        ╱
│                     ╱
│                  ╱
│               ╱          ╱ Costs
│            ╱          ╱
│         ╱       ╱╱╱
│      ╱   ╱╱╱
│   ╱╱╱╱
│╱╱╱ ← Breakeven (Month 9)
├─────────────────────────────→ Customers
0   50  100  200  500  1000
```

### 9.3 When to Re-evaluate

| Trigger | Current Cost | Decision |
|:--|:--:|:--|
| >500 customers | ₹11K/mo | Consider dedicated DB server |
| >₹1L MRR | ₹15K/mo | Hire first team member |
| >₹5L MRR | ₹50K/mo | Migrate to managed services |
| >₹10L MRR | ₹1L/mo | Consider K8s, hire DevOps |

---

## 📎 Appendix

### A. Competitor Pricing Comparison

| Feature | ApnaStack | AiSensy | Interakt | Wati |
|:--|:--:|:--:|:--:|:--:|
| Starting price | ₹499/mo | ₹999/mo | ₹999/mo | $49/mo (₹4,067) |
| Free tier | ✅ | ❌ | ❌ | ❌ |
| CRM included | ✅ | ❌ (WA only) | Basic | ❌ |
| Social marketing | ✅ | ❌ | ❌ | ❌ |
| AI features | ✅ | ❌ | ❌ | Limited |
| Deal pipeline | ✅ | ❌ | ❌ | ❌ |
| Custom workflows | ✅ | Basic | ❌ | Basic |
| **Value proposition** | All-in-one | WA-focused | WA + Commerce | WA enterprise |

### B. Financial Summary

| Metric | Value |
|:--|:--|
| Total investment to launch | **₹5.13L** |
| Monthly fixed costs (Phase 1) | **₹1,330** |
| Monthly breakeven customers | **~3 Growth plans** |
| Operational breakeven | **Month 9** |
| Cumulative payback | **Month 13-14** |
| Target MRR at 18 months | **₹4.6L** |
| Gross margin at scale | **>90%** |
| Cost per customer at scale | **₹14-24** |

---

> **Document Status**: Draft v1.0  
> **Interview Focal Points**: Unit economics, SaaS margins (>90%), breakeven analysis, cost per customer at scale, free-tier stacking  
> **Feeds Into**: Business plan, investor pitch, pricing page
