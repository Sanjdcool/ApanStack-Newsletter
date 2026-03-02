# Sprint S05 — Creator Analytics | Vocabulary & Communication Guide
**Status:** ⬜ NOT STARTED  
**Sprint Goal:** Give creators measurable visibility into newsletter performance — open rates, click rates, and engagement trends — enabling data-driven content decisions and sponsor pricing.

---

## 1. What This Sprint Is About (Non-Technical)

> Sprint 5 delivers the analytics layer — the data creators need to understand whether their newsletters are being read, which content drives action, and how their audience engagement trends over time.  
> Without this, creators are sending blind. They have no data to justify sponsorship pricing, no signal to improve content, and no way to analyse what their audience responds to.  
> This sprint adds tracking instrumentation to every email, stores the events in the database, and surfaces the data in the creator dashboard.

---

## 2. Technical Terms Introduced This Sprint

| Term | What it means in this sprint | Business translation |
|------|------------------------------|---------------------|
| **Tracking Pixel** | 1×1 transparent PNG at `/api/track/open?id=...` embedded in email HTML | The invisible signal that records when a subscriber opens a newsletter |
| **Open Rate** | `(unique opens ÷ delivered emails) × 100` | The % of subscribers who read a given newsletter issue |
| **Click Rate / CTR** | `(unique clicks ÷ delivered emails) × 100` | The % of subscribers who clicked a link in the newsletter |
| **Redirect Tracking** | Replacing `href` URLs with `/api/track/click?id=...&url=...` | A redirect link that records a click before sending the reader to the actual destination |
| **AnalyticsEvent model** | Prisma DB model storing open/click events with metadata | The database table that records every subscriber interaction with a campaign |
| **Deduplication** | Ensuring one subscriber's repeated opens count only once | Prevents inflated numbers — one reader opening an email 10 times counts as one unique open |
| **Time Series** | Data points ordered over time — e.g., opens per day over 30 days | A timeline chart showing how engagement evolves across multiple campaigns |
| **Unique Open** | One open event per subscriber per campaign | The industry-standard metric — multiple opens by the same person = 1 unique open |
| **Unique Click** | One click per link per subscriber per campaign | Same subscriber clicking same link multiple times = 1 unique click |
| **Cache-Control: no-store** | HTTP header on the tracking pixel response | Prevents email clients and CDNs from caching the pixel, ensuring every open fires a real event |
| **Attribution** | Connecting an analytics event back to the campaign and subscriber that originated it | Knowing which newsletter and which subscriber triggered a given open or click event |
| **Dashboard Chart** | A visual representation of analytics data (e.g., recharts or chart.js) | The graphs in the creator dashboard showing performance over time |

---

## 3. Deliverables & Business Value Map

| Deliverable (Engineering) | Business Outcome | Success Metric |
|--------------------------|-----------------|----------------|
| Tracking pixel endpoint (`/api/track/open`) | Open events recorded per subscriber per campaign | Open rate visible in dashboard for all sent campaigns |
| Redirect click tracking (`/api/track/click`) | Click events recorded with link attribution | CTR visible per campaign, per link |
| `AnalyticsEvent` DB model | Persistent storage for all engagement data | Events query < 200ms; no data loss on send |
| Deduplication logic | Accurate metrics — not inflated by repeated events | Unique open/click count matches industry standard |
| Campaign analytics API (`/api/campaigns/[id]/analytics`) | Data endpoint powering the dashboard | Response < 500ms with full campaign stats |
| Creator analytics dashboard UI | Creators can self-serve performance data | Dashboard adoption; reduced "how did my last email do?" support queries |
| Time-series chart (opens over time) | Audience trend visibility | Chart renders correctly with 90 days of data |

---

## 4. Risks & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Apple Mail Privacy Protection blocks pixel | High | Medium | Count proxy-loaded pixels differently; focus on click data as primary signal |
| Bot traffic inflates open counts | Medium | Medium | Filter known bot/proxy user-agents from open events |
| Click redirect adds latency for readers | Low | High | Redirect must complete in < 100ms to be imperceptible |
| Double-counting opens | Medium | Medium | Deduplicate in SQL query, not application layer |
| Privacy concerns if tracking is not disclosed | Medium | High | Add tracking disclosure to email footer + settings toggle |

---

## 5. Stakeholder Phrases (TPM Voice)

> **In a stand-up:**  
> "Sprint 5 adds the analytics instrumentation — we're instrumenting every outbound email with open and click tracking, storing events in the database, and surfacing the data in the creator dashboard. Key acceptance: unique open rate and CTR visible per campaign with < 500ms API response time."

> **To an exec:**  
> "Sprint 5 delivers the data layer that transforms Letterstack from an email sender into a publishing analytics platform. After this sprint, creators will know exactly how each newsletter performed — open rates, click rates, engagement trends — the same data they'd get from Substack or Beehiiv. This is table stakes for creator retention and the data they use to price sponsorships."

> **On the Apple Mail limitation:**  
> "Apple's Mail Privacy Protection has iOS/macOS email clients pre-loading tracking pixels, which inflates open rates industry-wide by 30-40%. We follow the same convention as Mailchimp and ConvertKit — reporting raw opens with a note about Apple's behaviour. Click rate is the more reliable engagement signal and we'll surface that prominently."

> **On privacy:**  
> "Email tracking is disclosed in the platform's privacy policy and newsletter footer. Creators and subscribers are notified that engagement data is collected, consistent with industry practice and CAN-SPAM requirements."

---

## 6. Key Files Reference (Planned)

| File | Purpose | TPM Description |
|------|---------|----------------|
| `app/api/track/open/route.ts` | Open tracking pixel endpoint | Serves the 1×1 pixel and records the open event |
| `app/api/track/click/route.ts` | Click redirect endpoint | Intercepts link clicks, records them, and redirects the reader |
| `app/api/campaigns/[id]/analytics/route.ts` | Campaign analytics data API | Powers the creator dashboard with per-campaign stats |
| `prisma/schema.prisma` | AnalyticsEvent model | The data schema for all engagement events |
| `components/analytics-dashboard.tsx` | Creator analytics UI | The dashboard charts and stats display |

---

## 7. Sprint Start Checklist
> Complete these **before** development begins on S05.

- [ ] Read sprint spec: `Letterstack_Implementation/Phase_X/Sprint_S05.md`
- [ ] Confirm Section 1 (non-technical summary) still reflects agreed scope
- [ ] Verify all terms in Section 2 are understood — look up any unknowns in `00_MASTER_GLOSSARY.md`
- [ ] Review Section 4 risks — confirm Apple Mail pixel limitation is communicated to stakeholders
- [ ] Confirm `AnalyticsEvent` model is in `prisma/schema.prisma` before development starts
- [ ] Send sprint kick-off email using `02_CORPORATE_TEMPLATES.md` → Template #1

---

## 8. Sprint Completion — Communication Docs Update Checklist
> Complete these **after** the last S05 deliverable ships.

**Step 1 — Update this file:**
- [ ] Change status at top to `✅ COMPLETE`
- [ ] Add any terms to Section 2 that emerged during development (not just planning)
- [ ] Update Section 4 — mark resolved risks, note open items carried to next sprint

**Step 2 — Update `00_MASTER_GLOSSARY.md`:**
- [ ] Add: Tracking Pixel, Open Rate, Click Rate / CTR, Redirect Tracking, AnalyticsEvent, Deduplication, Time Series, Unique Open, Unique Click, Attribution, Dashboard Chart, Cache-Control: no-store
- [ ] For each term: Technical Definition + Business Definition + Risk if Missing + Sprint tag `S05`

**Step 3 — Update `01_ENGINEERING_TO_BUSINESS.md`:**
- [ ] Confirm S05 business summary already exists in the file (it was pre-written as "planned")
- [ ] Update it from "planned" language to "completed" language with real outcomes
- [ ] Update the key metric: include actual open rate % from first tracked campaigns if available

**Step 4 — Update `02_CORPORATE_TEMPLATES.md`:**
- [ ] Write sprint completion email using Template #2 and send/store it
- [ ] If you ran an analytics results communication — capture the phrasing from Template #10 (A/B Test Results format)

**Step 5 — Update `03_AGILE_PM_VOCABULARY.md`:**
- [ ] Add analytics-specific PM terms if not present: "engagement metric", "vanity metric vs. actionable metric", "time series"

**Step 6 — Update project tracking:**
- [ ] Mark `S05 ✅ DONE` in `PROJECT_TRACKER.md`
- [ ] Note any deferred items (e.g., device breakdown, geo analytics) and which sprint they move to

**Step 7 — Prepare next sprint:**
- [ ] Copy `TEMPLATE_Sprint_Vocab.md` → `Sprints/S07_Creator_UX.md`
- [ ] Fill in Sprint Goal and Section 1 for S07
