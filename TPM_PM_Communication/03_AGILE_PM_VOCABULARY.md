# Agile, PM & TPM Process Vocabulary
> **Use this when:** Running sprints, writing PRDs, facilitating retros, stakeholder reporting, roadmap discussions.  
> This is your operational vocabulary — how professionals at top-tier tech companies talk about the *process* of building software.

---

## Section 1: Agile & Sprint Terminology

### Sprint
A time-boxed iteration of development work, typically 1-2 weeks.  
**You say:** "We're in Sprint 3 — Auth & Security — targeting completion end of week."  
**Not:** "We're working on some security stuff this week."

### Sprint Goal
A single, measurable business outcome that defines success for the sprint.  
**Format:** "By end of sprint, [user/creator/subscriber] can [do X] as evidenced by [metric/acceptance criterion]."  
**Example:** "By end of Sprint 5, creators can view per-campaign open and click rates in their dashboard."

### Definition of Done (DoD)
The explicit, unambiguous criteria that a deliverable must meet to be considered complete. Not "it works on my machine."  
**Format:** "[Feature] is complete when: [testable criteria 1, 2, 3…]"  
**Example:** "Email open tracking is complete when: events are stored in DB, deduplicated per subscriber, visible in dashboard with < 500ms API response."

### Acceptance Criteria
Specific conditions that must be true for a feature to be accepted by the PM/PO. Written before development begins.  
**Format:** "Given [context], when [action], then [outcome]."  
**Example:** "Given a subscriber opens a campaign email, when the tracking pixel loads, then one unique open event is recorded in AnalyticsEvent for that subscriber-campaign pair."

### Backlog
The prioritised list of all planned work items (features, bugs, improvements) not yet in a sprint.  
**You say:** "Open rate by device is in the backlog — currently deprioritised behind the core analytics implementation."

### Velocity
The amount of work a team can reliably complete in a sprint, measured in story points or completed tasks.  
**You say:** "Based on the last 3 sprints, our velocity is approximately 8 deliverables per sprint. Sprint 5 has 7 items — we're well within capacity."

### Story Point
A relative unit of effort estimation — not hours. Accounts for complexity, unknowns, and effort.  
**Scale example:** 1 (trivial config change), 2 (small feature), 3 (medium feature), 5 (complex feature with unknowns), 8 (very complex or large scope), 13 (should be broken down).

### Epic
A large body of work that spans multiple sprints and encompasses several user stories or features.  
**Example:** "Email Infrastructure is an epic spanning S01 and S02 — covering delivery, queueing, rate limiting, and monitoring."

### User Story
A feature described from the user's perspective.  
**Format:** "As a [user type], I want to [action] so that [outcome]."  
**Example:** "As a creator, I want to see my newsletter's open rate so that I can evaluate content performance."

### Spike
A time-boxed research task to resolve technical uncertainty before committing to an implementation approach.  
**Example:** "We'll run a 1-day spike to evaluate whether Recharts or Nivo better supports our analytics chart requirements before committing to either."

### Technical Debt
Code or architecture decisions made quickly to ship faster that will need to be revisited later.  
**You say:** "The current campaign status check is a polling loop — it's functional but introduces unnecessary DB load. This is technical debt we'll address in S02 with a more efficient event-driven approach."

### Refactoring
Restructuring existing code without changing its external behaviour, to improve maintainability or performance.  
**You say (to stakeholders):** "This sprint includes a refactoring pass on the authentication module — no new functionality, but it reduces the risk of regressions in future sprints and improves codebase health."

---

## Section 2: Program Management Vocabulary

### Program
A collection of related projects managed together to achieve a strategic business objective.  
**In context:** "The Letterstack Growth Program encompasses the Email Infrastructure, Analytics, and Creator Monetisation tracks."

### Milestone
A significant, measurable checkpoint in a program. Not a deliverable itself, but a marker of progress.  
**Example milestones:**
- **M1:** MVP — core send, subscribe, track → Week 4
- **M2:** Public Launch — rate limiting, monitoring, referrals → Week 7
- **M3:** Monetisation — payments, subscription tiers → Week 10

### Critical Path
The sequence of tasks that determines the minimum time to complete the project. Any delay on the critical path delays the entire project.  
**You say:** "Email deliverability is on the critical path — we cannot ship analytics or creator UX without reliable email sending in place."

### Dependency
A relationship between tasks where one cannot start until another is complete.  
**Types:**
- **Finish-to-Start (FS):** Task B cannot start until Task A finishes. (Most common.)
- **External dependency:** Waiting on a third party — vendor, another team, a credential.

**You say:** "Subscription tier features (S09) have a hard dependency on the payment webhook integration (S10) — they must land together."

### RAID Log
Risk, Assumptions, Issues, Dependencies — a structured tracking document for programme risks.  
**You say:** "I'll add the rate-limiting gap to the RAID log as an open risk with a planned mitigation date."

### RACI Matrix
Responsible, Accountable, Consulted, Informed — defines ownership for each work stream.  
**Example:**
| Task | Responsible | Accountable | Consulted | Informed |
|------|------------|-------------|-----------|---------|
| Email worker implementation | Engineer | TPM | DevOps | Stakeholders |
| GDPR policy language | Legal | PM | Engineering | All |

### Scope Creep
Uncontrolled expansion of project scope without corresponding changes to timeline or resources.  
**You say:** "Adding real-time analytics to Sprint 5 scope without timeline adjustment would introduce scope creep — requesting a formal change order if this is a firm business requirement."

### Change Request / Change Order
Formal documentation of a scope, timeline, or resource change with its estimated impact.  
**You say:** "The request to add multi-language support will require a change order — I'll model the effort impact and bring it to the steering committee."

### WBS (Work Breakdown Structure)
A hierarchical decomposition of the project scope into manageable deliverables.  
**In context:** The `PROJECT_TRACKER.md` and `implementation_plan.md` files serve as the WBS for Letterstack.

---

## Section 3: Product Management Vocabulary

### PRD (Product Requirements Document)
A document that describes what to build, why, and for whom — without specifying how. Written by the PM.  
**Sections:** Problem statement · User personas · User stories · Acceptance criteria · Out-of-scope items · Success metrics · Launch plan

### North Star Metric
The single metric that best captures the core value delivered to users.  
**Letterstack's North Star (proposed):** "Weekly Active Creators" — creators who publish at least one campaign per week.

### OKR (Objective & Key Result)
A goal-setting framework.  
- **Objective:** Qualitative, ambitious goal ("Become the most reliable newsletter platform for independent creators")
- **Key Result:** Measurable outcome that proves the objective is being met ("95% email deliverability rate across all campaigns")

**Best practice:** 2-4 KRs per Objective. KRs must be measurable — not tasks.

### KPI (Key Performance Indicator)
A metric used to evaluate the success of a product, feature, or business process.  
**Examples for Letterstack:**
| KPI | Definition | Target |
|-----|-----------|--------|
| Email Deliverability Rate | % of sent emails that reach inbox | > 95% |
| Open Rate | % of delivered emails opened | > 25% |
| Creator Retention (D30) | % of creators who publish again after 30 days | > 60% |
| Subscriber Growth Rate | Week-over-week subscriber growth per publication | > 5% |
| Bounce Rate | % of sends that resulted in hard bounces | < 2% |

### MoSCoW Prioritisation
A prioritisation framework:
- **Must Have:** Non-negotiable for MVP
- **Should Have:** Important but not blocking
- **Could Have:** Nice-to-have if capacity allows
- **Won't Have (this time):** Explicitly out of scope

### Product-Market Fit (PMF)
The degree to which a product satisfies a strong market demand. Signals: high retention, organic word-of-mouth, users rebuild the product when it breaks.  
**You say:** "The usage data from our beta creators will help us validate product-market fit before we invest further in growth tooling."

### Churn
The rate at which customers stop using the product in a given period.  
**Types:**
- **Creator churn:** Creators who stop publishing on the platform
- **Subscriber churn:** Readers who unsubscribe from newsletters

### DAU / MAU (Daily / Monthly Active Users)
Standard engagement metrics.  
**In context:** "Creator DAU is a leading indicator of platform health — a creator who hasn't published in 14 days is at high churn risk."

### Funnel
The stages a user moves through from awareness to conversion.  
**Letterstack acquisition funnel:**  
Discover platform → Sign up → Complete onboarding → Publish first newsletter → Reach 100 subscribers → Monetise

### Feature Flag / Feature Toggle (PM perspective)
A mechanism to control who sees a new feature — by user segment, percentage rollout, or subscription tier.  
**You say:** "The analytics dashboard will be gated behind a feature flag — we'll roll it out to 10% of creators first to validate performance under load before full release."

### Rollout Plan
The strategy for releasing a feature to users — all at once, phased %, or specific segments.  
**Types:**
- **Full release:** Available to all users on launch day
- **Phased rollout:** 1% → 10% → 50% → 100% over days/weeks
- **Beta release:** Specific invited users only
- **Canary release:** Small % first to detect issues before full rollout

---

## Section 4: Cross-Functional Communication Vocabulary

### Steering Committee
Senior stakeholders who provide strategic direction, resolve escalations, and approve major changes.  
**You say:** "I'll bring the infrastructure timeline risk to the steering committee on Thursday for a go/no-go decision."

### Stakeholder Management
The proactive effort to understand, communicate with, and influence all parties who have a stake in the project outcome.  
**You say:** "I'm aligning stakeholders before the Sprint 5 review — setting expectations that the analytics UI is MVP-grade, not final design."

### Executive Sponsor
A senior leader who champions the project, removes blockers, and is accountable for the business outcome.

### War Room
An intensive, time-limited collaborative session where senior contributors focus entirely on resolving a critical issue.  
**You say:** "The email deliverability incident on Tuesday triggered a 3-hour war room — all engineering, product, and infrastructure leads engaged until root cause was identified and mitigated."

### SLA (Service Level Agreement)
A commitment on performance standards — typically response time, uptime, or processing time.  
**Example:** "Our email sending SLA is: campaigns under 10,000 subscribers complete within 30 minutes of scheduling."

### SLO (Service Level Objective)
Internal target that underpins an SLA.  
**Example:** "Internal SLO: track pixel response time < 50ms at p99."

### Runbook
A step-by-step operational guide for handling a specific situation — deployment, incident response, scaling operation.  
**You say:** "I'll document the email worker restart procedure as a runbook in the ops folder — so any team member can execute it without escalating."

### BLUF (Bottom Line Up Front)
A communication principle: state the key conclusion or action first, then provide context.  
**Example of BLUF:** "Sprint 3 is complete. Security vulnerabilities are closed. Details below."  
**Not BLUF:** "Over the past two weeks, the team worked on several items, completing the IDOR fixes, the GDPR endpoints, the security headers…"

---

## Section 5: Vocabulary to Avoid (and What to Say Instead)

| Avoid | Say Instead |
|-------|------------|
| "It's done" | "The implementation is complete and verified against acceptance criteria" |
| "It broke" | "We observed a regression / service degradation" |
| "I don't know" | "I don't have that data in front of me — I'll confirm and follow up by [time]" |
| "The dev said…" | "Engineering has assessed…" or "The technical lead confirmed…" |
| "Basically" | Remove entirely. Leads to imprecision. |
| "Just" | Remove entirely. Minimises complexity: "it's just a DB change" can become a 2-week incident. |
| "ASAP" | "By [specific date/time]" |
| "We're almost done" | "We're 80% complete. The remaining work is [X]. ETA: [date]." |
| "Technical reasons" | Name the actual constraint — "the migration requires a maintenance window because it locks the Subscriber table for up to 3 minutes" |
| "It's complicated" | "There are three factors at play here — let me walk through each one." |
