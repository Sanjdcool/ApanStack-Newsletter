# Change Control Process

> **Interview Quick Reference** `[TPM] [CONSULTANT] [AI ARCHITECT]`
> 
> **Purpose:** Structured process for evaluating, approving, and implementing changes to scope, schedule, or budget.

---

## 1. Change Control Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    CHANGE CONTROL FLOW                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   REQUEST → ASSESS → APPROVE → IMPLEMENT → CLOSE                            │
│      │         │         │          │          │                            │
│      └ Log CR  └ Impact  └ CCB      └ Execute  └ Verify                     │
│                  analysis   decision   change     & document                │
│                                                                              │
│   TIMELINE: 24h for Minor | 72h for Major | 1 week for Critical             │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Change Categories

| Category | Description | Impact | Approval |
|----------|-------------|--------|----------|
| **Minor** | Bug fix, UI tweak, doc update | <1 day effort | PM |
| **Moderate** | Feature modification, API change | 1-5 days effort | PM + CTO |
| **Major** | New feature, architecture change | 1-2 weeks effort | Founder |
| **Critical** | Scope change, timeline shift | >2 weeks / budget | CCB + Founder |

---

## 3. Change Request Form

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    CHANGE REQUEST FORM                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   CR ID: CR-[YYYY]-[NNN]           Date: [YYYY-MM-DD]                       │
│   Requestor: [Name]                Priority: [Low/Med/High/Critical]        │
│                                                                              │
│   CHANGE DETAILS                                                            │
│   ──────────────                                                            │
│   Title: [Brief description]                                                │
│                                                                              │
│   Description:                                                              │
│   [Detailed explanation of the requested change]                            │
│                                                                              │
│   Justification:                                                            │
│   [Why is this change needed? What problem does it solve?]                  │
│                                                                              │
│   Affected Areas:                                                           │
│   [ ] Scope   [ ] Schedule   [ ] Budget   [ ] Quality   [ ] Risk            │
│                                                                              │
│   IMPACT ASSESSMENT (filled by assessor)                                    │
│   ─────────────────────────────────────                                     │
│   Effort: [X] person-days                                                   │
│   Cost: $[X]                                                                │
│   Schedule Impact: [None / +X days / Re-baseline needed]                    │
│   Risk Impact: [None / New risks / Mitigated risks]                         │
│   Dependencies: [List affected features/systems]                            │
│                                                                              │
│   DECISION                                                                  │
│   ────────                                                                  │
│   [ ] Approved   [ ] Rejected   [ ] Deferred   [ ] More Info Needed         │
│   Approver: [Name]                Date: [YYYY-MM-DD]                        │
│   Comments: [Rationale for decision]                                        │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. Impact Assessment Matrix

| Dimension | Low | Medium | High |
|-----------|-----|--------|------|
| **Effort** | <1 day | 1-5 days | >5 days |
| **Cost** | <$500 | $500-5K | >$5K |
| **Schedule** | No delay | 1-2 weeks delay | >2 weeks delay |
| **Quality** | No impact | Minor rework | Major rework |
| **Risk** | No new risks | Manageable risks | High risks introduced |

### Composite Score

```
Total Impact = Effort + Cost + Schedule + Quality + Risk

Score 5-7:   Minor change → PM approval
Score 8-11:  Moderate change → PM + CTO approval
Score 12-14: Major change → Founder approval
Score 15:    Critical change → CCB approval
```

---

## 5. Change Control Board (CCB)

### Composition

| Role | Responsibility |
|------|----------------|
| **Founder** (Chair) | Final decision authority |
| **CTO** | Technical feasibility assessment |
| **PM** | Scope and schedule impact |
| **Lead Engineer** | Implementation assessment |

### Meeting Cadence

| Trigger | Meeting Type |
|---------|--------------|
| Critical CR submitted | Emergency CCB (within 24h) |
| Major CR pending | Weekly CCB review |
| Backlog review | Monthly CCB sync |

---

## 6. Approval Workflow

### Minor Changes (Score 5-7)

```
Requestor → PM Review (24h) → Approved/Rejected → Implement → Close
```

### Moderate Changes (Score 8-11)

```
Requestor → PM Analysis (24h) → CTO Review (24h) → Approved/Rejected → Implement → Close
```

### Major Changes (Score 12-14)

```
Requestor → PM Analysis (48h) → CTO Review (24h) → Founder Decision (24h) → Implement → Close
```

### Critical Changes (Score 15)

```
Requestor → Full Impact Assessment (72h) → CCB Meeting → Decision → Re-baseline → Implement → Close
```

---

## 7. Change Log Template

| CR ID | Date | Title | Category | Status | Approver | Impl Date |
|-------|------|-------|----------|--------|----------|-----------|
| CR-2026-001 | 02-01 | Add BYOK settings | Major | ✅ Approved | Founder | 02-15 |
| CR-2026-002 | 02-03 | Fix email parsing | Minor | ✅ Approved | PM | 02-04 |
| CR-2026-003 | 02-05 | Delay Job Matcher | Critical | ✅ Approved | CCB | 02-10 |
| CR-2026-004 | 02-07 | Add OAuth GitHub | Moderate | 🟡 Pending | - | - |

---

## 8. Escalation Path

```
PM cannot decide (48h) → Escalate to CTO
CTO cannot decide (24h) → Escalate to Founder
Founder needs input → Convene CCB
CCB deadlocked → Founder breaks tie
```

---

## 9. Post-Implementation Review

### Checklist

- [ ] Change implemented as specified
- [ ] Tests updated and passing
- [ ] Documentation updated
- [ ] Stakeholders notified
- [ ] No regression issues
- [ ] CR closed in system

### Lessons Learned Template

```
CR ID: [ID]
Implementation Date: [Date]

What went well:
• [Point 1]

What could improve:
• [Point 1]

Action items for future:
• [Action] - Owner: [Name]
```

---

## 10. Interview Talking Points

### For Change Management Questions:
- "4-tier change classification: Minor (PM), Moderate (PM+CTO), Major (Founder), Critical (CCB)"
- "Impact scoring matrix: 5-15 scale across effort, cost, schedule, quality, risk"
- "SLA by tier: 24h minor, 72h major, 1 week critical"

### For Process Questions:
- "Standard CR form captures justification, impact, and dependencies"
- "CCB convenes for critical changes—Chair is Founder with veto"
- "Post-implementation review ensures lessons learned"

### For Stakeholder Questions:
- "Change log provides transparency and audit trail"
- "Escalation path defined with time limits at each level"
- "Deferred changes go to backlog for future sprint consideration"

---

**Next:** [../06_Interview_Prep/CASE_STUDY_TALKING_POINTS.md](../06_Interview_Prep/CASE_STUDY_TALKING_POINTS.md) | **Back:** [STATUS_REPORT_TEMPLATE.md](./STATUS_REPORT_TEMPLATE.md)
