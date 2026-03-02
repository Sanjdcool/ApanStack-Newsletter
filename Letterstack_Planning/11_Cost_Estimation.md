# 11 — Cost Estimation & Unit Economics

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering / Business  
> **Audience**: Founders, Engineering, Finance, Investors  
> **Status**: Complete  
> **Currency**: USD + INR (₹83 = $1 assumed)

---

## Table of Contents

1. [Cost Overview](#1-cost-overview)
2. [Infrastructure Costs](#2-infrastructure-costs)
3. [Third-Party API Costs](#3-third-party-api-costs)
4. [Development Costs](#4-development-costs)
5. [Pricing Strategy](#5-pricing-strategy)
6. [Unit Economics](#6-unit-economics)
7. [Break-Even Analysis](#7-break-even-analysis)
8. [Cost at Scale](#8-cost-at-scale)
9. [Cost Optimization Levers](#9-cost-optimization-levers)
10. [Cross-References](#10-cross-references)

---

## 1. Cost Overview

### Monthly Cost Summary (MVP Launch)

| Category | Low Estimate | High Estimate | Notes |
|:--|:--|:--|:--|
| **Infrastructure** | $10/mo | $40/mo | VPS + managed DB |
| **Email (Resend)** | $0 | $20/mo | Free tier → Pro |
| **AI (OpenAI)** | $5/mo | $30/mo | Platform key usage |
| **Payments (Stripe)** | $0 | $0 | Per-transaction only |
| **Domain + SSL** | $1/mo | $2/mo | Annual amortized |
| **Storage (Supabase)** | $0 | $0 | Free tier sufficient |
| **Monitoring** | $0 | $0 | Self-hosted/free |
| **TOTAL** | **$16/mo** | **$92/mo** | |
| | **₹1,328/mo** | **₹7,636/mo** | |

---

## 2. Infrastructure Costs

### Hosting Tiers

| Stage | Setup | Monthly Cost | Supports |
|:--|:--|:--|:--|
| **MVP (Current)** | Single VPS (4GB RAM, 2 vCPU) | $10-24/mo | 0-1,000 users |
| **Growth** | VPS + Managed PostgreSQL | $40-80/mo | 1,000-10,000 users |
| **Scale** | 2x App + Managed DB + Redis | $150-300/mo | 10,000-50,000 users |
| **Enterprise** | Kubernetes + managed services | $500-1,500/mo | 50,000+ users |

### MVP Infrastructure Breakdown

| Component | Provider | Spec | Monthly |
|:--|:--|:--|:--|
| **App Server** | Hetzner CX31 / DigitalOcean | 4GB RAM, 2 vCPU, 80GB SSD | $8-24 |
| **PostgreSQL** | Docker (VPS) | Included in VPS | $0 |
| **Redis** | Docker (VPS) | Included in VPS | $0 |
| **Backups** | pg_dump to S3 / Wasabi | 10GB storage | $1-2 |
| **Domain** | Namecheap / Cloudflare | `.com` annual / 12 | $1 |
| **SSL** | Let's Encrypt | Free, auto-renew | $0 |
| **DNS** | Cloudflare | Free tier | $0 |
| **TOTAL** | | | **$10-27/mo** |

### When to Upgrade

| Trigger | Action | New Cost |
|:--|:--|:--|
| DB > 2GB or need point-in-time recovery | Managed PostgreSQL (Supabase/Neon) | +$25/mo |
| App CPU > 80% sustained | Upgrade VPS or add second instance | +$12-24/mo |
| Redis memory > 500MB | Dedicated Redis (Upstash/Railway) | +$10/mo |
| Need zero-downtime deploys | Load balancer + 2 app instances | +$15/mo |

---

## 3. Third-Party API Costs

### Email — Resend

| Tier | Monthly Emails | Cost | Letterstack Users |
|:--|:--|:--|:--|
| **Free** | 3,000 | $0 | 0-100 creators |
| **Pro** | 50,000 | $20/mo | 100-500 creators |
| **Business** | 100,000 | $40/mo | 500-2,000 creators |
| **Enterprise** | 500,000+ | Custom | 2,000+ creators |

**Cost per email**: ~$0.0004 (Pro tier) = ₹0.033

### AI — OpenAI

| Usage Type | Model | Tokens/Call | Cost/Call | Monthly (100 users) |
|:--|:--|:--|:--|:--|
| **AI Writing** | GPT-4 Turbo | ~2,500 total | ~$0.03 | $15 |
| **Quick Read** | GPT-4 Turbo | ~2,500 total | ~$0.03 | $9 |
| **Headlines** | GPT-4 Turbo | ~450 total | ~$0.005 | $2.50 |
| **Style Profile** | GPT-4 Turbo | ~1,000 total | ~$0.01 | $1 |
| **TOTAL** | | | | **$27.50/mo** |

**BYOK offset**: Users bringing their own API keys pay $0 to platform.

### Payments — Transaction Costs

| Provider | Fee Structure | Per $100 Revenue |
|:--|:--|:--|
| **Stripe** | 2.9% + $0.30 | $3.20 |
| **Razorpay** | 2% (India domestic) | ₹200 ($2.41) |

### Storage — Supabase

| Tier | Storage | Bandwidth | Cost |
|:--|:--|:--|:--|
| **Free** | 1 GB | 2 GB/mo | $0 |
| **Pro** | 100 GB | 250 GB/mo | $25/mo |

**MVP**: Free tier sufficient for first 5,000 images.

---

## 4. Development Costs

### Sprint Cost Estimation (Solo Developer)

| Phase | Sprints | Hours | Opportunity Cost |
|:--|:--|:--|:--|
| **Foundation (S1-S4)** | 4 | ~160 | — |
| **Core Features (S5-S12)** | 8 | ~320 | — |
| **Advanced Features (S13-S20)** | 8 | ~320 | — |
| **Polish & Launch (S21-S24)** | 4 | ~160 | — |
| **TOTAL** | 24 | **~960** | |

### If Hiring (Market Rates — India)

| Role | Monthly (INR) | Monthly (USD) | Duration |
|:--|:--|:--|:--|
| **Full-Stack Dev (Mid)** | ₹80,000-1,20,000 | $960-1,440 | 6 months |
| **Frontend Dev (Junior)** | ₹40,000-60,000 | $480-720 | 4 months |
| **Designer (Contract)** | ₹30,000-50,000 | $360-600 | 2 months |
| **DevOps (Part-time)** | ₹20,000-40,000 | $240-480 | Ongoing |

---

## 5. Pricing Strategy

### Subscription Tiers

| Tier | Price (Monthly) | Price (Annual) | Target Segment |
|:--|:--|:--|:--|
| **FREE** | ₹0 / $0 | ₹0 / $0 | Hobby, explore platform |
| **STARTER** | ₹499 / ~$6 | ₹4,999 / ~$60 | Solo creators |
| **PROFESSIONAL** | ₹999 / ~$12 | ₹9,999 / ~$120 | Serious creators |

### Feature Gating

| Feature | FREE | STARTER | PROFESSIONAL |
|:--|:--|:--|:--|
| Publications | 1 | 3 | Unlimited |
| Posts/month | 5 | 30 | Unlimited |
| Subscribers | 100 | 2,000 | 25,000 |
| Email campaigns | 1/week | 10/week | Unlimited |
| AI writing credits | 5/mo | 50/mo | Unlimited |
| Custom domain | ✗ | ✓ | ✓ |
| Analytics | Basic | Advanced | Advanced + Export |
| Mentorship | Browse only | Host 3 sessions | Unlimited |
| Team members | 1 | 3 | 10 |
| Priority support | ✗ | ✗ | ✓ |

### Revenue Streams

| Stream | Model | Expected Contribution |
|:--|:--|:--|
| **Subscriptions** | MRR from STARTER + PRO | 60% |
| **Creator transaction fees** | % of paid newsletter subscriptions | 20% |
| **Mentorship platform fee** | 10-15% of session bookings | 10% |
| **Digital product fees** | 5-10% of product sales | 10% |

---

## 6. Unit Economics

### Per-User Cost Breakdown

| Cost Component | FREE User | STARTER User | PRO User |
|:--|:--|:--|:--|
| **Hosting** (allocated) | $0.01 | $0.05 | $0.10 |
| **Email** | $0.00 | $0.04 | $0.12 |
| **AI** | $0.02 | $0.15 | $0.50 |
| **Storage** | $0.00 | $0.01 | $0.02 |
| **TOTAL Cost/User/Mo** | **$0.03** | **$0.25** | **$0.74** |

### Revenue Per User

| Metric | FREE | STARTER | PRO |
|:--|:--|:--|:--|
| **ARPU** (monthly) | $0.00 | $6.00 | $12.00 |
| **Cost/user/mo** | $0.03 | $0.25 | $0.74 |
| **Gross margin** | -$0.03 | **$5.75 (96%)** | **$11.26 (94%)** |
| **LTV** (12-month) | $0 | $69.00 | $135.12 |
| **CAC target** | $0 | < $17.25 | < $33.78 |
| **LTV:CAC ratio** | — | > 4:1 | > 4:1 |

### Conversion Funnel Assumptions

| Stage | Metric | Target |
|:--|:--|:--|
| **Visitor → Sign-up** | Conversion rate | 5% |
| **Sign-up → Active** | Activation rate | 60% |
| **Free → STARTER** | Upgrade rate | 5% |
| **Free → PRO** | Upgrade rate | 2% |
| **Monthly churn** | STARTER | 5% |
| **Monthly churn** | PRO | 3% |

---

## 7. Break-Even Analysis

### Monthly Fixed Costs

| Item | Amount |
|:--|:--|
| Infrastructure (Growth phase) | $60/mo |
| Resend (Pro) | $20/mo |
| Domain + DNS | $2/mo |
| **TOTAL Fixed** | **$82/mo** |

### Break-Even Calculation

| Scenario | STARTER Only | PRO Only | Mixed (70/30) |
|:--|:--|:--|:--|
| Fixed costs | $82 | $82 | $82 |
| Margin per user | $5.75 | $11.26 | $7.40 |
| **Break-even users** | **15** | **8** | **12** |

### Revenue Projections

| Month | Free Users | Paid Users | MRR | Cumulative |
|:--|:--|:--|:--|:--|
| **M1** | 50 | 2 | $16 | $16 |
| **M3** | 200 | 10 | $82 | $180 |
| **M6** | 500 | 35 | $287 | $870 |
| **M12** | 1,500 | 100 | $820 | $4,600 |
| **M18** | 3,000 | 250 | $2,050 | $15,900 |
| **M24** | 5,000 | 500 | $4,100 | $40,000+ |

---

## 8. Cost at Scale

### Scaling Cost Table

| Users | Monthly Infra | Email | AI | Payment Fees | Total | Per-User |
|:--|:--|:--|:--|:--|:--|:--|
| **100** | $24 | $0 | $10 | $0 | $34 | $0.34 |
| **1,000** | $60 | $20 | $50 | $15 | $145 | $0.15 |
| **5,000** | $150 | $40 | $150 | $75 | $415 | $0.08 |
| **10,000** | $300 | $80 | $300 | $150 | $830 | $0.08 |
| **50,000** | $850 | $200 | $800 | $500 | $2,350 | $0.05 |

**Key insight**: Per-user cost decreases from $0.34 → $0.05 as fixed infrastructure costs are amortized.

---

## 9. Cost Optimization Levers

### Quick Wins

| Lever | Savings | Effort |
|:--|:--|:--|
| **BYOK for AI** | 50-80% AI costs | Already built |
| **GPT-3.5 for simple tasks** | 90% per AI call | Low |
| **Resend batching** | Fewer API calls | Built into worker |
| **Image CDN (Supabase)** | Lower bandwidth | Free |
| **Edge caching** (Cloudflare) | Lower origin requests | Low |

### Medium-Term Optimizations

| Lever | Savings | Effort |
|:--|:--|:--|
| **Rate limit AI by tier** | Cap FREE user AI costs | Medium |
| **Dedicated VPS** | ~40% vs cloud VMs | Migration effort |
| **Annual billing discount** | Better cash flow | Already planned |
| **Redis caching** | Fewer DB queries | Medium |
| **Static generation** | Lower compute | Medium (ISR) |

### Long-Term Optimizations

| Lever | Savings | Effort |
|:--|:--|:--|
| **Self-hosted AI** (LLaMA) | ~80% AI costs at scale | High |
| **Kubernetes autoscale** | Pay for actual usage | High |
| **Multi-region CDN** | Lower latency, fewer origin hits | Medium |
| **Negotiate Resend enterprise** | Volume discount | Requires scale |

---

## 10. Cross-References

| Document | Relevance |
|:--|:--|
| **01 BRD** | Business model and revenue streams |
| **02 PRD** | Feature tiers and subscription gating |
| **07 Infrastructure** | Infrastructure cost details and scaling path |
| **09 Integration Architecture** | API cost drivers (AI, Email, Payments) |
| **15 NFR/SLA Targets** | Performance requirements driving infra costs |

---

*Generated: 2026-02-24 | Letterstack v0.1.0 | Break-even: ~12 paid users*
