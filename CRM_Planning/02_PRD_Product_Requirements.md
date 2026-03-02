# 02 — Product Requirements Document (PRD)

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Product & Engineering  
> **Audience**: Engineering, Design, QA, Stakeholders  
> **Status**: Draft  
> **Prerequisite**: [01_BRD_Business_Requirements.md](./01_BRD_Business_Requirements.md)

---

## Table of Contents

1. [Product Vision & Principles](#1-product-vision--principles)
2. [User Personas (Summary)](#2-user-personas)
3. [User Journey Maps](#3-user-journey-maps)
4. [Feature Matrix (MoSCoW)](#4-feature-matrix-moscow)
5. [Epics & User Stories](#5-epics--user-stories)
6. [Information Architecture](#6-information-architecture)
7. [Non-Functional Requirements](#7-non-functional-requirements)
8. [Release Plan](#8-release-plan)
9. [Success Criteria per Release](#9-success-criteria-per-release)

---

## 1. Product Vision & Principles

### Vision Statement
> **"Every Indian SMB runs on ApnaStack"** — the single platform where customer relationships, conversations, campaigns, and AI-powered insights live together.

### North Star Metric
**Weekly Active Organizations (WAO)** — orgs with ≥1 user performing 3+ meaningful actions/week.

### Product Principles

| # | Principle | What It Means in Practice |
|:--|:--|:--|
| P1 | **Unified by default** | No "tabs" between CRM and Social — they're one system. A contact's WhatsApp message appears on the same timeline as their deal stage change. |
| P2 | **5-minute time-to-value** | New user signs up → creates org → sees pre-loaded demo data → sends first WhatsApp message within 5 minutes. Zero-config start. |
| P3 | **India-first, not India-only** | Hindi UI strings ready for i18n, ₹ as default currency, IST as default timezone, Razorpay as payment, WhatsApp as primary channel. |
| P4 | **AI assists, human decides** | AI suggests replies, predicts outcomes, summarizes conversations. Human reviews and approves. Never auto-sends without consent. |
| P5 | **Mobile is equal, not secondary** | PWA experience must be fully functional — not a reduced "lite" version. Bottom-tab navigation, swipe gestures, offline queue. |
| P6 | **Transparent automation** | Every automated action shows "why" it triggered. Users understand and trust the system. Undo is always available. |
| P7 | **Data belongs to users** | Full data export (GDPR), no lock-in. API access on all paid plans. Users can leave anytime with their data. |

---

## 2. User Personas

> Full personas defined in [BRD §8](./01_BRD_Business_Requirements.md#8-target-customer-profiles). Summary below:

| Persona | Role | Primary Module | Key JTBD |
|:--|:--|:--|:--|
| **Ravi** | Sales Manager | CRM (Pipeline) | "See all leads + history in one place" |
| **Neha** | Marketing Manager | Campaigns + Social | "Target segments using CRM + social data" |
| **Dr. Mehta** | Business Owner | WhatsApp + Automation | "Automate reminders without hiring staff" |
| **Ankit** | Support Agent | Inbox + Conversations | "See all conversations from one customer in one view" |
| **Sunita** | IT Admin | Admin + Settings | "Consolidate tools, manage access, reduce costs" |

---

## 3. User Journey Maps

### 3.1 Ravi's Journey: Lead → Deal → Won

```mermaid
journey
    title Ravi: Sales Manager — Lead to Won Deal
    section Discovery
        Receives WhatsApp inquiry: 5: Customer
        Auto-created as Lead in CRM: 5: System
        Notification to Ravi: 4: System
    section Qualification
        Opens unified inbox: 5: Ravi
        Sees lead's full profile (WA + IG history): 5: Ravi
        AI suggests qualifying questions: 4: System
        Sends reply using AI suggestion: 5: Ravi
    section Pipeline
        Creates deal from contact: 5: Ravi
        Moves deal to "Proposal" stage: 4: Ravi
        Automated follow-up scheduled: 5: System
    section Close
        Sends proposal via WhatsApp: 5: Ravi
        Deal marked "Won": 5: Ravi
        Auto-triggers welcome workflow: 5: System
```

### 3.2 Neha's Journey: Campaign → Leads → Revenue

```mermaid
journey
    title Neha: Marketing Manager — Campaign Execution
    section Planning
        Creates audience segment (bought in 30d + follows on IG): 4: Neha
        Designs campaign message: 5: Neha
        Sets up A/B test (2 variants): 4: Neha
    section Execution
        Schedules multi-channel send (WA + Email): 5: Neha
        System sends in batches with rate limiting: 5: System
        Replies flow into unified inbox: 4: System
    section Analysis
        Views campaign analytics: 5: Neha
        Sees A/B winner and conversion rates: 5: Neha
        Attributes 12 new deals to campaign: 5: System
    section Optimization
        Clones winning variant for next campaign: 4: Neha
        AI suggests best send time for next run: 4: System
```

### 3.3 Dr. Mehta's Journey: Patient Automation

```mermaid
journey
    title Dr. Mehta: Clinic Owner — Automate Patient Engagement
    section Setup
        Imports patient list (CSV): 4: Dr. Mehta
        Connects WhatsApp Business number: 3: Dr. Mehta
        Activates "Appointment Reminder" template: 5: Dr. Mehta
    section Daily Operations
        System sends reminders 24h before appointment: 5: System
        Patient confirms via WhatsApp reply: 5: Patient
        No-show triggers follow-up message: 4: System
    section Re-engagement
        Identifies patients inactive 6+ months: 5: System
        Sends "We miss you" WhatsApp campaign: 4: System
        3 patients book appointments: 5: Patient
    section Growth
        Post-visit: auto-sends feedback form: 4: System
        Happy patients asked for Google review: 4: System
        Dashboard shows 25% fewer no-shows: 5: Dr. Mehta
```

### 3.4 Ankit's Journey: Multi-Channel Support

```mermaid
journey
    title Ankit: Support Agent — Handle Multi-Channel Query
    section Incoming
        Student messages on WhatsApp: 5: Student
        Same student comments on Instagram post: 4: Student
        System links both as same contact: 5: System
    section Resolution
        Ankit sees unified conversation thread: 5: Ankit
        Views student's CRM profile (enrolled course, payment): 5: Ankit
        AI suggests answer from knowledge base: 4: System
        Sends response via WhatsApp: 5: Ankit
    section Follow-up
        Tags conversation as "Resolved": 4: Ankit
        CSAT survey auto-sent: 4: System
        Activity logged on contact timeline: 5: System
```

---

## 4. Feature Matrix (MoSCoW)

> **M** = Must Have (MVP) | **S** = Should Have (Beta) | **C** = Could Have (V2) | **W** = Won't Have (V1)

### 4.1 CRM Module

| Feature | Priority | Phase | Sprint | Persona |
|:--|:--:|:--:|:--:|:--|
| Contact CRUD (create, view, edit, delete) | **M** | 1 | S03 | All |
| Contact search (name, email, phone, tags) | **M** | 1 | S03 | Ravi, Ankit |
| Contact import (CSV with dedup) | **M** | 1 | S03 | Sunita |
| Contact export (CSV, JSON) | **M** | 1 | S03 | Sunita |
| Contact tags + custom fields (JSONB) | **M** | 1 | S03 | Ravi, Neha |
| Company management + contact linking | **M** | 1 | S03 | Ravi |
| Deal pipeline (Kanban drag-drop) | **M** | 1 | S04 | Ravi |
| Multi-pipeline support | **M** | 1 | S04 | Ravi |
| Deal products + value calculation | **S** | 1 | S04 | Ravi |
| Activity timeline (calls, notes, tasks) | **M** | 1 | S05 | Ravi, Ankit |
| Task management + reminders | **M** | 1 | S05 | All |
| Email sync (IMAP/SMTP) | **S** | 1 | S06 | Ravi, Neha |
| Email templates + variables | **S** | 1 | S06 | Neha |
| Email open/click tracking | **C** | 1 | S06 | Neha |
| Custom field builder (drag-drop) | **S** | 1 | S03 | Sunita |
| Contact merge/deduplication | **S** | 1 | S03 | Sunita |
| Bulk edit contacts | **S** | 1 | S03 | Sunita |
| Contact scoring (manual rules) | **S** | 3 | S13 | Ravi |
| AI-powered lead scoring | **C** | 3 | S14 | Ravi |

### 4.2 WhatsApp Module

| Feature | Priority | Phase | Sprint | Persona |
|:--|:--:|:--:|:--:|:--|
| WhatsApp Cloud API connection | **M** | 2 | S09 | Sunita |
| Send/receive text messages | **M** | 2 | S09 | Ankit |
| Send/receive media (image, document, audio, video) | **M** | 2 | S09 | Ankit |
| Message template management | **M** | 2 | S09 | Neha |
| Template variable substitution | **M** | 2 | S09 | Neha |
| Conversation inbox (full-screen chat) | **M** | 2 | S09 | Ankit |
| Conversation assignment (agent routing) | **M** | 2 | S09 | Sunita |
| Quick reply buttons | **M** | 2 | S09 | Ankit |
| Chatbot flow builder (6 step types) | **S** | 2 | S09 | Dr. Mehta |
| Interactive messages (list, buttons) | **S** | 2 | S09 | Neha |
| WhatsApp broadcast | **M** | 2 | S11 | Neha |
| Delivery status tracking (sent/delivered/read/failed) | **M** | 2 | S09 | All |
| Conversation labels/tags | **S** | 2 | S09 | Ankit |
| Canned responses | **S** | 2 | S09 | Ankit |
| WhatsApp catalog integration | **C** | — | Future | Dr. Mehta |
| WhatsApp Pay integration | **W** | — | Future | — |

### 4.3 Social Marketing Module

| Feature | Priority | Phase | Sprint | Persona |
|:--|:--:|:--:|:--:|:--|
| Instagram DM inbox | **M** | 2 | S10 | Ankit |
| Instagram comment management | **M** | 2 | S10 | Neha |
| Facebook Messenger inbox | **M** | 2 | S10 | Ankit |
| Unified multi-channel inbox | **M** | 2 | S10 | Ankit |
| Auto-reply on IG/FB comments | **S** | 2 | S10 | Neha |
| Social post publishing | **C** | — | Future | Neha |
| Content calendar | **C** | — | Future | Neha |
| Social listening / mentions | **W** | — | Future | — |
| LinkedIn integration | **W** | — | V2 | — |
| Twitter/X integration | **W** | — | V2 | — |

### 4.4 Campaigns & Analytics Module

| Feature | Priority | Phase | Sprint | Persona |
|:--|:--:|:--:|:--:|:--|
| Audience segment builder | **M** | 2 | S11 | Neha |
| WhatsApp broadcast campaigns | **M** | 2 | S11 | Neha |
| Email campaigns | **S** | 2 | S11 | Neha |
| A/B testing (2 variants) | **S** | 2 | S11 | Neha |
| Drip sequences (multi-step) | **S** | 2 | S11 | Neha |
| Campaign analytics (open, click, reply, convert) | **M** | 2 | S12 | Neha |
| Channel performance metrics | **M** | 2 | S12 | Neha |
| ROI attribution (campaign → deal) | **S** | 2 | S12 | Neha |
| CSAT surveys | **S** | 2 | S12 | Ankit |
| Advanced A/B (3+ variants) | **C** | — | Future | Neha |

### 4.5 AI & Automation Module

| Feature | Priority | Phase | Sprint | Persona |
|:--|:--:|:--:|:--:|:--|
| Workflow automation engine | **M** | 1 | S07 | Sunita |
| 16 workflow triggers | **M** | 1 | S07 | Sunita |
| 10 workflow actions | **M** | 1 | S07 | Sunita |
| Conditional branching (if/else) | **M** | 1 | S07 | Sunita |
| Scheduled workflows (cron) | **S** | 1 | S07 | Sunita |
| AI smart reply suggestions (3 options) | **S** | 3 | S14 | Ankit |
| AI tone adjustment | **C** | 3 | S14 | Ankit |
| AI conversation summary | **S** | 3 | S14 | Ankit |
| AI deal win probability | **S** | 3 | S14 | Ravi |
| AI next-best-action recommendations | **C** | 3 | S14 | Ravi |
| RAG chatbot (knowledge base) | **S** | 3 | S14 | Dr. Mehta |
| AI sentiment analysis | **C** | 3 | S14 | Ankit |
| Natural language → workflow builder | **C** | 3 | S14 | Sunita |
| 12 pre-built automation templates | **S** | 3 | S14 | All |

### 4.6 Platform & Admin Module

| Feature | Priority | Phase | Sprint | Persona |
|:--|:--:|:--:|:--:|:--|
| KPI dashboard (widgets) | **M** | 1 | S08 | Ravi, Neha |
| Report builder (8 chart types) | **M** | 1 | S08 | Ravi |
| Scheduled report emails | **S** | 1 | S08 | Sunita |
| RBAC (Admin, Manager, Agent, Viewer) | **M** | 0 | S02 | Sunita |
| Org management + user invitation | **M** | 0 | S02 | Sunita |
| Audit logs | **S** | 4 | S17 | Sunita |
| Public REST API (v1) | **S** | 4 | S15 | Sunita |
| API key management | **S** | 4 | S15 | Sunita |
| Outbound webhooks (30+ events) | **S** | 4 | S15 | Sunita |
| OAuth2 app framework | **C** | 4 | S15 | Sunita |
| Integrations marketplace | **C** | 4 | S15 | Sunita |
| PWA (installable, offline) | **S** | 4 | S16 | All |
| Push notifications | **S** | 4 | S16 | All |
| Razorpay billing | **S** | 4 | S17 | Sunita |
| GDPR data export/delete | **S** | 4 | S17 | Sunita |
| Multi-language UI | **W** | — | V2 | — |

### 4.7 MoSCoW Summary

| Priority | Count | % | Description |
|:--|:--:|:--:|:--|
| **Must Have (M)** | 32 | 37% | Core MVP — app is useless without these |
| **Should Have (S)** | 36 | 42% | Important — beta users expect these |
| **Could Have (C)** | 14 | 16% | Nice-to-have — delighters, V2 candidates |
| **Won't Have (W)** | 4 | 5% | Explicitly excluded from V1 |
| **Total** | **86** | 100% | |

---

## 5. Epics & User Stories

### Epic Structure
```
Epic (Module-level goal)
  └── User Story (feature from user's POV)
        └── Acceptance Criteria (testable conditions)
```

### EP-01: Contact Management

**Epic**: As a sales rep, I need to manage my contacts and companies so that I can track all customer relationships in one place.

| ID | User Story | Priority | Sprint | Acceptance Criteria |
|:--|:--|:--:|:--:|:--|
| US-01.1 | As a sales rep, I want to create a new contact with name, email, phone, company, and tags | M | S03 | - Form validates required fields (firstName required) - Phone validates E.164 format - Duplicate check on email + phone before save - Contact appears in list after creation |
| US-01.2 | As a sales rep, I want to search contacts by name, email, phone, or tags | M | S03 | - Search returns results within 300ms - Partial match supported (type-ahead) - Results show name, company, tags, last activity |
| US-01.3 | As an admin, I want to import contacts from CSV | M | S03 | - Validates CSV headers - Dedup on email + phone (skip/merge/overwrite) - Shows import progress - Reports success/skip/error count |
| US-01.4 | As a sales rep, I want to see a contact's 360° timeline | M | S05 | - Shows all activities chronologically (calls, notes, emails, WA messages, deals, campaigns) - Infinite scroll - Filter by type |
| US-01.5 | As an admin, I want to create custom fields for contacts | S | S03 | - Supports text, number, date, dropdown, multi-select, checkbox types - Custom fields appear on contact form - Stored in JSONB - Searchable/filterable |
| US-01.6 | As a sales rep, I want to tag contacts for segmentation | M | S03 | - Create/delete tags with color - Add/remove multiple tags from contact - Filter contacts by tag - Bulk tag assignment |

### EP-02: Deal Pipeline

**Epic**: As a sales rep, I need to track deals through my sales pipeline so that I can forecast revenue and prioritize follow-ups.

| ID | User Story | Priority | Sprint | Acceptance Criteria |
|:--|:--|:--:|:--:|:--|
| US-02.1 | As a sales rep, I want to see my deals as a Kanban board | M | S04 | - Drag-drop between stages - Shows deal value, contact name, days in stage - Stage totals visible - Sort by value/date/name |
| US-02.2 | As a sales rep, I want to create a deal linked to a contact | M | S04 | - Required: title, contact, pipeline - Optional: value, expected close, probability - Appears on both Kanban and contact timeline |
| US-02.3 | As a manager, I want to create custom pipelines with stages | M | S04 | - Drag-reorder stages - Set default probability per stage - Mark stage as "won" or "lost" type - Color per stage |
| US-02.4 | As a manager, I want to see pipeline analytics | M | S08 | - Total pipeline value - Win rate (deals won / total closed) - Avg deal cycle time - Stage conversion rates (funnel) |

### EP-03: Unified Inbox

**Epic**: As a support agent, I need to manage conversations from all channels in one inbox so that I never miss a customer message.

| ID | User Story | Priority | Sprint | Acceptance Criteria |
|:--|:--|:--:|:--:|:--|
| US-03.1 | As an agent, I want to see all conversations across WA, IG, FB in one inbox | M | S10 | - Conversations sorted by last message - Channel icon visible per conversation - Unread count badge - Filter by channel/status/assignee |
| US-03.2 | As an agent, I want to reply to a WhatsApp message from the inbox | M | S09 | - Text, media, template replies - Delivery status updates in real-time - Reply linked to contact profile - Character count for templates |
| US-03.3 | As an agent, I want to see the contact's CRM profile alongside the chat | M | S09 | - Contact name, company, tags, score - Deal pipeline position - Recent activities - One-click to edit contact |
| US-03.4 | As a manager, I want to assign conversations to agents | M | S09 | - Manual assign via dropdown - Auto-assign (round-robin) - Reassign with internal note - Assignment shows in timeline |
| US-03.5 | As an agent, I want AI to suggest replies based on conversation context | S | S14 | - 3 suggestions appear after customer message - Tone options (formal/friendly/concise) - Click to insert into reply box - Edit before sending |

### EP-04: Campaigns

**Epic**: As a marketing manager, I need to send targeted multi-channel campaigns so that I can drive engagement and revenue.

| ID | User Story | Priority | Sprint | Acceptance Criteria |
|:--|:--|:--:|:--:|:--|
| US-04.1 | As a marketer, I want to create audience segments from CRM data | M | S11 | - Filter by: tags, lead score, last activity, custom fields, channel, location - Preview count before creating - Save segment for reuse - Dynamic (recalculated) |
| US-04.2 | As a marketer, I want to send a WhatsApp broadcast campaign | M | S11 | - Select approved template - Choose audience segment - Preview personalized messages - Schedule or send immediately - Rate-limited sending |
| US-04.3 | As a marketer, I want to A/B test campaign variants | S | S11 | - Create 2 variants of same message - Auto-split audience (50/50 or custom) - Declare winner after X hours - Auto-send winner to remaining audience |
| US-04.4 | As a marketer, I want to see campaign performance analytics | M | S12 | - Sent, delivered, read, replied, failed counts - Conversion rate (replies → deals) - Revenue attributed to campaign - Comparison across campaigns |

### EP-05: Workflow Automation

**Epic**: As an admin, I need to automate repetitive business processes so that the team can focus on high-value work.

| ID | User Story | Priority | Sprint | Acceptance Criteria |
|:--|:--|:--:|:--:|:--|
| US-05.1 | As an admin, I want to create a workflow with trigger → condition → action | M | S07 | - Visual flow builder (node-based) - Triggers: contact created, deal stage changed, message received, etc. - Conditions: field equals, contains, greater than - Actions: send WA, create task, update field, assign |
| US-05.2 | As an admin, I want to use pre-built automation templates | S | S14 | - 12 templates (welcome, nurture, follow-up, etc.) - One-click install with variable customization - Preview before activating |
| US-05.3 | As an admin, I want to see workflow execution history | M | S07 | - Shows trigger event → condition result → action executed - Success/failure status per step - Timestamp and duration - Filter by workflow/status/date |

### EP-06: Admin & Platform

**Epic**: As an IT admin, I need to manage users, roles, API access, and billing so that the platform is secure and cost-effective.

| ID | User Story | Priority | Sprint | Acceptance Criteria |
|:--|:--|:--:|:--:|:--|
| US-06.1 | As an admin, I want to invite users with specific roles | M | S02 | - Email invitation with magic link - Roles: Admin, Manager, Agent, Viewer - Invited user sets password on acceptance - Admin can revoke/change role |
| US-06.2 | As an admin, I want to generate API keys for integrations | S | S15 | - Create key with name, scopes, expiry - Show key ONCE (hash-stored) - Revoke key instantly - View usage stats per key |
| US-06.3 | As an admin, I want to manage subscription billing | S | S17 | - View current plan + usage - Upgrade/downgrade plan - Razorpay checkout for payment - Invoice history + download |

---

## 6. Information Architecture

### 6.1 Navigation Structure

```
┌──────────────────────────────────────────────────────────────┐
│  TOPBAR: Logo | Search (⌘K) | Notifications 🔔 | Profile    │
├──────────────────────────────────────────────────────────────┤
│  SIDEBAR (Desktop) / BOTTOM TABS (Mobile)                    │
│                                                              │
│  📥 Inbox              ← Conversations (all channels)       │
│  👥 Contacts           ← Contact + Company lists            │
│  💰 Deals              ← Pipeline Kanban view               │
│  📊 Dashboard          ← KPI widgets + reports              │
│  📢 Campaigns          ← Campaign list + creation           │
│  ⚡ Automation         ← Workflow list + builder            │
│  📈 Analytics          ← Social + campaign analytics        │
│  ⚙️ Settings           ← Org, users, channels, billing     │
│    ├── Organization                                          │
│    ├── Team Members                                          │
│    ├── Channels (WA, IG, FB, Email)                         │
│    ├── Pipelines                                             │
│    ├── Custom Fields                                         │
│    ├── API Keys                                              │
│    ├── Webhooks                                              │
│    ├── Integrations                                          │
│    └── Billing                                               │
└──────────────────────────────────────────────────────────────┘
```

### 6.2 Page Inventory

| # | Page | URL Pattern | Roles | Module |
|:--|:--|:--|:--|:--|
| 1 | Login | `/login` | Public | Auth |
| 2 | Register | `/register` | Public | Auth |
| 3 | Accept Invite | `/invite/:token` | Public | Auth |
| 4 | Onboarding Wizard | `/onboarding` | All | Auth |
| 5 | Dashboard | `/dashboard` | All | Core |
| 6 | Inbox - Conversations | `/inbox` | Agent+ | Inbox |
| 7 | Inbox - Chat View | `/inbox/:conversationId` | Agent+ | Inbox |
| 8 | Contacts List | `/contacts` | Agent+ | CRM |
| 9 | Contact Detail | `/contacts/:id` | Agent+ | CRM |
| 10 | Companies List | `/companies` | Agent+ | CRM |
| 11 | Company Detail | `/companies/:id` | Agent+ | CRM |
| 12 | Import Contacts | `/contacts/import` | Manager+ | CRM |
| 13 | Deals - Kanban | `/deals` | Agent+ | CRM |
| 14 | Deal Detail | `/deals/:id` | Agent+ | CRM |
| 15 | Activities | `/activities` | Agent+ | CRM |
| 16 | Campaigns List | `/campaigns` | Manager+ | Marketing |
| 17 | Campaign Detail | `/campaigns/:id` | Manager+ | Marketing |
| 18 | Campaign Create | `/campaigns/new` | Manager+ | Marketing |
| 19 | Audience Segments | `/segments` | Manager+ | Marketing |
| 20 | Analytics | `/analytics` | Manager+ | Marketing |
| 21 | Workflows List | `/automations` | Manager+ | Automation |
| 22 | Workflow Builder | `/automations/:id/edit` | Manager+ | Automation |
| 23 | Workflow Templates | `/automations/templates` | Manager+ | Automation |
| 24 | Reports | `/reports` | Manager+ | Reporting |
| 25 | Report Detail | `/reports/:id` | Manager+ | Reporting |
| 26 | Settings - Org | `/settings/organization` | Admin | Admin |
| 27 | Settings - Team | `/settings/team` | Admin | Admin |
| 28 | Settings - Channels | `/settings/channels` | Admin | Admin |
| 29 | Settings - Pipelines | `/settings/pipelines` | Admin | Admin |
| 30 | Settings - Custom Fields | `/settings/fields` | Admin | Admin |
| 31 | Settings - API Keys | `/settings/api-keys` | Admin | Admin |
| 32 | Settings - Webhooks | `/settings/webhooks` | Admin | Admin |
| 33 | Settings - Integrations | `/settings/integrations` | Admin | Admin |
| 34 | Settings - Billing | `/settings/billing` | Admin | Admin |
| 35 | Developer Portal | `/developer` | Public | API |
| 36 | Knowledge Base (admin) | `/settings/knowledge-base` | Admin | AI |

### 6.3 Role-Based Visibility

| Page Group | Viewer | Agent | Manager | Admin |
|:--|:--:|:--:|:--:|:--:|
| Dashboard | View | View | View + Edit widgets | Full |
| Inbox | ❌ | View + Reply | Full + Assign | Full |
| Contacts | View | View + Edit | Full + Delete + Import | Full |
| Deals | View | View + Edit own | Full + Edit all | Full |
| Campaigns | ❌ | ❌ | Create + Edit + Send | Full |
| Automations | ❌ | ❌ | Create + Edit | Full |
| Analytics | View | View | Full | Full |
| Reports | View | View | Create + Edit | Full |
| Settings | ❌ | ❌ | ❌ | Full |

---

## 7. Non-Functional Requirements

> Detailed targets in [15_NFR_SLA_Targets.md](./15_NFR_SLA_Targets.md). Key requirements below:

### 7.1 Performance

| Metric | Target | Measurement |
|:--|:--|:--|
| API response (P50) | < 200ms | APM monitoring |
| API response (P95) | < 500ms | APM monitoring |
| API response (P99) | < 2s | APM monitoring |
| Dashboard load | < 2s (cached) | Lighthouse |
| Search response | < 300ms | API timing |
| WebSocket latency | < 100ms | Client measurement |
| First Contentful Paint | < 1.5s | Web Vitals |
| Time to Interactive | < 3s | Web Vitals |
| Largest Contentful Paint | < 2.5s | Web Vitals |
| CLS | < 0.1 | Web Vitals |

### 7.2 Scalability Targets

| Phase | Concurrent Users | Contacts/Org | Messages/Day | API Requests/Min |
|:--|:--|:--|:--|:--|
| MVP | 100 | 50K | 10K | 1,000 |
| Year 1 | 1,000 | 200K | 100K | 10,000 |
| Year 2 | 10,000 | 500K | 1M | 50,000 |

### 7.3 Availability & Reliability

| Metric | Target |
|:--|:--|
| Uptime SLA | 99.9% (8.7h downtime/year) |
| RPO (Recovery Point Objective) | < 1 hour |
| RTO (Recovery Time Objective) | < 4 hours |
| Message delivery guarantee | At-least-once |
| Data durability | 99.999999% (8 nines via S3) |

### 7.4 Security

| Requirement | Implementation |
|:--|:--|
| Authentication | JWT + refresh tokens (1h / 7d) |
| Authorization | RBAC (4 roles) + resource-level permissions |
| Encryption at rest | AES-256-GCM for PII (phone, email) |
| Encryption in transit | TLS 1.3 (all connections) |
| Tenant isolation | PostgreSQL RLS + middleware + storage prefix |
| Secrets management | Environment variables, hash-stored API keys |
| Brute force protection | Account lockout after 5 failures (15 min) |
| OWASP Top 10 | All addressed (see Security Architecture doc) |

---

## 8. Release Plan

### 8.1 Release → Sprint Mapping

```mermaid
gantt
    title ApnaStack Release Timeline
    dateFormat YYYY-MM-DD
    axisFormat %b %Y
    
    section Phase 0 Foundation
    Sprint 01 - Setup         :s01, 2026-03-01, 14d
    Sprint 02 - Auth/RBAC     :s02, after s01, 14d
    
    section Phase 1 CRM MVP
    Sprint 03 - Contacts      :s03, after s02, 14d
    Sprint 04 - Deals         :s04, after s03, 14d
    Sprint 05 - Activities    :s05, after s04, 14d
    Sprint 06 - Email         :s06, after s05, 14d
    Sprint 07 - Workflows     :s07, after s06, 14d
    Sprint 08 - Dashboard     :s08, after s07, 14d
    
    section Phase 2 Social
    Sprint 09 - WhatsApp      :s09, after s08, 14d
    Sprint 10 - IG/FB         :s10, after s09, 14d
    Sprint 11 - Campaigns     :s11, after s10, 14d
    Sprint 12 - Analytics     :s12, after s11, 14d
    
    section Beta 1
    MVP Feedback              :crit, b1, after s12, 14d
    
    section Phase 3 Bridge
    Sprint 13 - Bridge        :s13, after b1, 14d
    Sprint 14 - AI            :s14, after s13, 14d
    
    section Beta 2
    Growth Validation         :crit, b2, after s14, 14d
    
    section Phase 4 Scale
    Sprint 15 - API           :s15, after b2, 14d
    Sprint 16 - PWA           :s16, after s15, 14d
    Sprint 17 - Security      :s17, after s16, 14d
    
    section Launch
    Public GA                 :milestone, after s17, 0d
```

### 8.2 Release Definitions

| Release | After | What Users Get | Gate |
|:--|:--|:--|:--|
| **Alpha** | Sprint 08 | CRM MVP: contacts, deals, activities, workflows, dashboard | Internal testing only |
| **Beta 1** | Sprint 12 | CRM + WhatsApp + IG/FB + Campaigns + Analytics | 10 invited users, feedback collection |
| **Beta 2** | Sprint 14 | + AI features, 360° profiles, lead scoring | 50 users, PMF validation |
| **GA (General Availability)** | Sprint 17 | Full platform: API, PWA, security, billing | Public launch, paid plans live |

---

## 9. Success Criteria per Release

### Alpha (Post-Sprint 08)

| Criteria | Target |
|:--|:--|
| CRM core works end-to-end | Contact → Deal → Pipeline → Activity → Report |
| No P0 bugs | 0 app-breaking issues |
| Page load times | All pages < 3s |
| Test coverage | ≥ 60% |

### Beta 1 (Post-Sprint 12)

| Criteria | Target |
|:--|:--|
| WhatsApp messaging works | Send/receive within 5s |
| Unified inbox functional | WA + IG + FB in one view |
| Campaign delivery rate | ≥ 95% |
| Beta user satisfaction | ≥ 7/10 survey score |
| D7 retention | ≥ 40% |

### Beta 2 (Post-Sprint 14)

| Criteria | Target |
|:--|:--|
| AI features functional | Smart replies, predictions, chatbot |
| NPS score | ≥ 40 |
| "Very disappointed" (Sean Ellis) | ≥ 40% |
| D30 retention | ≥ 25% |
| Users using both CRM + Social | ≥ 40% |

### GA (Post-Sprint 17)

| Criteria | Target |
|:--|:--|
| P95 API latency | < 500ms |
| Uptime during load test | 99.9% |
| Lighthouse PWA score | ≥ 90 |
| Security audit passed | All OWASP Top 10 addressed |
| Billing works | Razorpay checkout → subscription active |
| 100 concurrent users | Zero errors during load test |

---

## 📎 Appendix

### A. Story Point Estimation Guide

| Points | Effort | Example |
|:--|:--|:--|
| 1 | < 2 hours | Add a field to a form |
| 2 | 2-4 hours | New API endpoint with validation |
| 3 | 4-8 hours | CRUD page with list + detail views |
| 5 | 1-2 days | New module with 3+ endpoints + UI |
| 8 | 2-3 days | Complex feature (workflow builder, chatbot) |
| 13 | 3-5 days | Major integration (WhatsApp API, AI RAG) |

### B. Definition of Done (DoD)

A user story is "Done" when:
- [ ] Code written and compiles
- [ ] Unit tests pass (≥ 80% coverage for new code)
- [ ] Integration test covers happy path
- [ ] tenant isolation verified (orgId filtering)
- [ ] API documented (OpenAPI decorator)
- [ ] UI responsive (mobile + desktop)
- [ ] No console errors
- [ ] PR reviewed (self-review for solo dev)
- [ ] Deployed to staging

---

> **Document Status**: Draft v1.0  
> **Next Review**: After Alpha release (adjust priorities based on implementation reality)  
> **Feeds Into**: `03_System_Architecture.md`, `04_Database_Design.md`, all sprint files
