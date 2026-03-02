# Corporate Communication Templates
> **Purpose:** Ready-to-use templates for the most common TPM/PM communication scenarios.  
> Blanks are marked with `[BRACKETS]`. Fill them in with real project data.  
> All templates follow the **BLUF principle: Bottom Line Up Front** — state the key point first.

---

## Template Index

1. [Sprint Kick-off Announcement](#1-sprint-kick-off-announcement)
2. [Sprint Completion Update](#2-sprint-completion-update)
3. [Risk Escalation Email](#3-risk-escalation-email)
4. [Executive Summary (Weekly Status)](#4-executive-summary-weekly-status)
5. [Technical Incident Report](#5-technical-incident-report)
6. [Stakeholder Briefing — New Feature](#6-stakeholder-briefing--new-feature)
7. [Deployment Notification](#7-deployment-notification)
8. [Dependency Blocker Escalation](#8-dependency-blocker-escalation)
9. [Post-Mortem Summary](#9-post-mortem-summary)
10. [A/B Test Results Communication](#10-ab-test-results-communication)
11. [Vendor/Integration Evaluation Summary](#11-vendorintegration-evaluation-summary)
12. [OKR / Milestone Check-in](#12-okr--milestone-check-in)

---

## 1. Sprint Kick-off Announcement

**Channel:** Slack / Email  
**Audience:** Engineering team + stakeholders

```
Subject: [Sprint S0X] [Sprint Name] — Kick-off | [Start Date] – [End Date]

Hi team,

We're kicking off Sprint [SXX]: [Sprint Title] starting [date].

OBJECTIVE:
[One-sentence business objective — what user/business problem does this sprint solve?]

DELIVERABLES:
• [Deliverable 1 — business outcome, not implementation detail]
• [Deliverable 2]
• [Deliverable 3]

DEFINITION OF DONE:
[Specific, measurable exit criteria — e.g., "Open rate data visible in creator dashboard 
with < 2s load time" or "All IDOR vulnerabilities closed, confirmed by code review"]

DEPENDENCIES / RISKS:
• [Any external dependencies — APIs, credentials, third-party access needed]
• [Known risks that could affect delivery]

POINT OF CONTACT: [name] for engineering questions, [name] for product decisions.

Let's build something solid.
— [Your name]
```

**Letterstack-specific example:**
```
Subject: [Sprint S05] Creator Analytics — Kick-off | Week of [date]

OBJECTIVE:
Give creators visibility into how their newsletters perform, enabling data-driven 
content decisions and sponsorship pricing.

DELIVERABLES:
• Open rate tracking: pixel implemented, events stored in AnalyticsEvent model
• Click tracking: redirect-based URL tracking with campaign attribution
• Dashboard charts: per-campaign open/click rates visible in creator UI

DEFINITION OF DONE:
Open and click events recorded in DB for all sent campaigns. Dashboard renders 
per-campaign stats with < 2s load. Tracking resistant to double-counting.
```

---

## 2. Sprint Completion Update

**Channel:** Slack / Stakeholder email  
**Audience:** Stakeholders, management, product team

```
Subject: ✅ Sprint [SXX] Complete — [Sprint Title]

TLDR: Sprint [SXX] is complete. [X of X deliverables shipped / X blocked, 1 deferred].

WHAT WAS DELIVERED:
✅ [Feature/Fix 1] — [one-sentence business impact]
✅ [Feature/Fix 2] — [one-sentence business impact]
⚠️  [Feature/Fix 3] — deferred to [next sprint] due to [brief reason]

METRICS / ACCEPTANCE:
[How do we know it works? What was tested? Any data to share?]

WHAT'S NEXT:
Sprint [SX+1] — [Title] — starts [date]. Focus: [one-sentence summary].

RISKS GOING FORWARD:
[Any unresolved risks or technical debt to flag]

—[Your name]
```

**Letterstack-specific example:**
```
Subject: ✅ Sprint S03 Complete — Auth & Security

TLDR: All 8 Sprint 3 deliverables shipped. Zero open security vulnerabilities.

WHAT WAS DELIVERED:
✅ IDOR protection — all creator data endpoints now enforce ownership checks
✅ GDPR compliance — subscribers can export and delete their data on-demand
✅ Security headers — CSP, HSTS, X-Frame-Options enforced across all routes
✅ Input validation — Zod schemas on all API boundaries, no raw user input in DB queries
✅ Middleware hardening — 8 additional routes protected behind auth gate

WHAT'S NEXT:
Sprint S05 — Creator Analytics — starts next week. Unlocks open rate + click tracking.
```

---

## 3. Risk Escalation Email

**Channel:** Email  
**Audience:** Manager, stakeholders, relevant leads  
**Urgency:** Use when a risk requires a decision above your authority level

```
Subject: [RISK ESCALATION] [Risk Name] — [Severity: High/Medium] — Action Required by [date]

Hi [Name],

I'm escalating a [High/Medium] risk that requires your input to resolve.

RISK SUMMARY:
[1-2 sentences — what is the risk, what system/feature does it affect?]

BUSINESS IMPACT:
[What happens to users, revenue, or compliance if this is not addressed?]
- Affected users: [number or segment]
- Financial exposure: [estimated if possible]
- Compliance implication: [GDPR, security, etc. if applicable]

CURRENT STATUS:
[What is the state right now — is it active, contained, or a future risk?]

OPTIONS:
1. [Option A] — [estimated effort] — [outcome]
2. [Option B] — [estimated effort] — [outcome]
3. Accept risk — [consequence of no action]

RECOMMENDATION:
[Your recommendation, clearly stated]

DECISION NEEDED BY: [date/time]

Please confirm your preferred path so we can proceed.

—[Your name]
```

**Letterstack-specific example:**
```
Subject: [RISK ESCALATION] No Rate Limiting on Production APIs — Medium — Action Required

RISK SUMMARY:
The production API has no rate limiting. Any authenticated or unauthenticated user 
can send unlimited requests to any endpoint, including the campaign send and 
subscriber import endpoints.

BUSINESS IMPACT:
- Credential stuffing attack: automated login attempts could compromise creator accounts
- API abuse: bulk scraping of public subscriber/post data
- Cost overrun: uncapped Resend.com API usage if send endpoint is abused

OPTIONS:
1. Implement Redis-based rate limiting in Sprint S02 (planned) — 3-5 days effort
2. Add Vercel Edge rate limiting now (config change only) — 1 day effort, coarser granularity
3. Accept risk until S02 — acceptable only if S02 is within 2 weeks

RECOMMENDATION: Option 2 as an interim safeguard; full implementation in S02.

DECISION NEEDED BY: [date]
```

---

## 4. Executive Summary (Weekly Status)

**Format:** Email or written document  
**Audience:** C-level, investors, non-technical stakeholders  
**Frequency:** Weekly or bi-weekly

```
LETTERSTACK — WEEKLY STATUS
Week of [date] | Prepared by: [Your name]

━━━━━━━━━━━━━━━━━━━━━━━━━
STATUS: 🟢 ON TRACK / 🟡 AT RISK / 🔴 BLOCKED
━━━━━━━━━━━━━━━━━━━━━━━━━

THIS WEEK:
• [Milestone/Sprint completed or in progress]
• [Notable deliverable shipped]
• [Key decision made]

METRICS:
• Sprints completed: [X of X planned]
• Open issues: [X]
• Blocked items: [X]

RISKS:
• [Risk 1]: [status — mitigated / open / monitoring]
• [Risk 2]: [status]

NEXT WEEK:
• [Sprint starting or major milestone]
• [Key decision needed from stakeholders]

MVP TIMELINE: On track for [target date] / [revised date if slipped]
```

---

## 5. Technical Incident Report

**Use when:** A bug, outage, or breach occurred in production  
**Audience:** Leadership, affected stakeholders, post-mortem participants

```
INCIDENT REPORT
Incident ID: INC-[YYYYMMDD-XXX]
Severity: P[1/2/3] | Status: [Resolved / Monitoring / Ongoing]
Reported by: [Name] | Date: [Date]

SUMMARY:
[1-2 sentences: what happened, duration, user impact]

TIMELINE:
[HH:MM] — [Event: issue detected / alerts fired / mitigations applied / resolved]
[HH:MM] — ...

ROOT CAUSE:
[Technical root cause in plain language — e.g., "Missing ownership check on campaign 
endpoint allowed any authenticated user to read campaigns by iterating IDs"]

USER IMPACT:
[How many users affected, what they experienced, whether data was exposed]

RESOLUTION:
[What was done to fix it and when]

PREVENTIVE MEASURES:
• [Action 1 — e.g., add ownership checks to all data endpoints — owner, due date]
• [Action 2 — e.g., add integration test for IDOR scenarios]
• [Action 3 — e.g., add monitoring alert for anomalous data access patterns]

LESSONS LEARNED:
[What process or architectural gap allowed this to happen]
```

---

## 6. Stakeholder Briefing — New Feature

**Use when:** Presenting a new product feature to a non-technical audience  
**Format:** Written brief or presentation slide notes

```
FEATURE BRIEF: [Feature Name]
Sprint: [SXX] | Owner: [PM name] | ETA: [date]

PROBLEM BEING SOLVED:
[1-2 sentences — what user pain does this address? With data if possible.]

WHAT WE'RE BUILDING:
[Plain English description — no technical jargon. Focus on user experience.]

WHY IT MATTERS:
• To users: [impact on their workflow]
• To the business: [impact on retention, revenue, or growth]
• To creators: [specific creator benefit]

SUCCESS METRICS:
• [How will we know this feature is working? KPI, adoption rate, etc.]

LAUNCH DATE: [Date]
ROLLOUT PLAN: [All users on day 1 / Phased rollout / Feature flag to X% of users]
```

---

## 7. Deployment Notification

**Use when:** Shipping a release to production  
**Channel:** Slack #deployments or email

```
🚀 DEPLOYMENT: [Feature/Sprint/Hotfix Name]
Environment: Production | [Date, Time, Timezone]
Deployed by: [Name]

CHANGES INCLUDED:
• [Change 1 — business-facing description]
• [Change 2]
• [Change 3]

WHAT TO WATCH:
• [Metric or behaviour to monitor post-deploy — e.g., error rate, email send rate]
• [Any known edge case to validate in prod]

ROLLBACK PLAN:
[How to revert — e.g., Vercel instant rollback to previous deployment #XXXX]

STATUS: [✅ Stable | ⚠️ Monitoring | 🔴 Issues detected]
```

---

## 8. Dependency Blocker Escalation

**Use when:** Your sprint is blocked waiting on another team, vendor, or access

```
Subject: [BLOCKER] Sprint [SXX] blocked on [dependency] — [ETA at Risk]

Hi [Name / Team],

Sprint [SXX] — [Sprint Title] — is currently blocked pending [dependency description].

WHAT WE NEED:
[Specific item: access, credentials, decision, API documentation, etc.]

WHY IT'S BLOCKING:
[The specific task that cannot start/complete without this]

IMPACT IF NOT RESOLVED BY [DATE]:
[Sprint delay / feature deferred / launch date at risk]

WHAT YOU NEED TO DO:
[Clear, specific action — "Please share the Resend webhook signing secret to [email]" 
or "Please approve the infrastructure budget item in Jira ticket #XXX"]

I'll follow up [date]. Thank you for the quick turnaround.

—[Your name]
```

---

## 9. Post-Mortem Summary

**Use after:** Any sprint, incident, or milestone that should generate learnings  
**Format:** Async written document, shared with team

```
POST-MORTEM: [Sprint SXX / Incident / Milestone]
Date: [Date] | Facilitated by: [Name]

WHAT WENT WELL:
• [Specific wins — process, delivery, collaboration that worked]

WHAT DIDN'T GO WELL:
• [Honest assessment of failures, delays, or friction]

ROOT CAUSES (not symptoms):
• [Underlying cause behind each issue — systemic, not individual blame]

ACTION ITEMS:
| Action | Owner | Due Date | Priority |
|--------|-------|----------|----------|
| [Action] | [Name] | [Date] | [High/Med/Low] |

WHAT WE'LL DO DIFFERENTLY:
[Process change or commitment for the next sprint/cycle]
```

---

## 10. A/B Test Results Communication

**Use when:** Sharing the outcome of a product experiment  
**Audience:** Product team, stakeholders

```
A/B TEST RESULTS: [Test Name]
Test Period: [start] – [end] | Sample size: [N users]

HYPOTHESIS:
"If we [change], then [metric] will [increase/decrease] because [reasoning]"

VARIANT A (Control): [description]
VARIANT B (Test): [description]

RESULTS:
| Metric | Control | Variant | Δ Change | Statistical Confidence |
|--------|---------|---------|----------|----------------------|
| [KPI 1] | [X%] | [Y%] | [+/-Z%] | [XX%] |
| [KPI 2] | ... | ... | ... | ... |

CONCLUSION:
[Ship Variant B / Revert to Control / Run longer / Iterate]

RECOMMENDATION:
[Specific next action — "Roll out to 100% of users" or "Redesign variant and re-test"]

DECISION OWNER: [Name] | DECISION DUE: [Date]
```

---

## 11. Vendor/Integration Evaluation Summary

**Use when:** Comparing third-party services or tools  
**Example context:** Evaluating Resend vs SendGrid vs SES for email sending

```
VENDOR EVALUATION: [Category — e.g., Email Delivery Provider]
Evaluated by: [Name] | Date: [Date]

OPTIONS EVALUATED:
• [Vendor A]
• [Vendor B]
• [Vendor C]

EVALUATION CRITERIA:
| Criterion | Weight | Vendor A | Vendor B | Vendor C |
|-----------|--------|----------|----------|----------|
| Deliverability | 30% | [score] | [score] | [score] |
| Developer experience | 20% | [score] | [score] | [score] |
| Pricing at scale | 25% | [score] | [score] | [score] |
| Webhook support | 15% | [score] | [score] | [score] |
| Support quality | 10% | [score] | [score] | [score] |

WINNER: [Vendor] — [total score]

RATIONALE:
[Why this vendor best fits our requirements. Include any dealbreakers for rejected vendors.]

RECOMMENDATION: Proceed with [Vendor] | Estimated annual cost at [X users/month]: $[Y]
```

---

## 12. OKR / Milestone Check-in

**Use for:** Quarterly/monthly OKR reviews or milestone tracking updates

```
OKR CHECK-IN: [Quarter/Period]
Product Area: [Letterstack | Growth | Monetisation | etc.]
Prepared by: [Name] | Date: [Date]

OBJECTIVE: [One-sentence mission statement for this OKR]

KEY RESULTS:
| KR | Target | Current | Status | Notes |
|----|--------|---------|--------|-------|
| [KR 1 — e.g., 100 creators onboarded] | 100 | 47 | 🟡 At Risk | [reason] |
| [KR 2 — e.g., 95% email deliverability] | 95% | 87% | 🔴 Behind | [reason + plan] |
| [KR 3] | ... | ... | 🟢 On Track | |

BLOCKERS:
• [What is preventing on-track KRs from staying green]

ASKS FROM LEADERSHIP:
• [Specific support, resource, or decision needed]

CONFIDENCE SCORE: [X/10] — [brief explanation of confidence in hitting targets]
```

---

*Add new templates as needed. Capture any phrasing that lands well in stakeholder meetings.*
