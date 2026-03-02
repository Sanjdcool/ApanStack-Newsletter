# Sprint Template

> **Interview Quick Reference** `[TPM] [AI PM] [FOUNDER]`
> 
> **Purpose:** Standardized 2-week sprint structure with planning, execution, and retrospective phases.

---

## 1. Sprint Overview

| Attribute | Value |
|-----------|-------|
| **Duration** | 2 weeks (10 working days) |
| **Cadence** | Monday-Friday, bi-weekly |
| **Capacity** | ~80 story points per sprint (scaled by team size) |

### Sprint Calendar

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    SPRINT CALENDAR (2 WEEKS)                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│   WEEK 1                                                                    │
│   ───────                                                                   │
│   Mon: Sprint Planning (AM) → Development starts (PM)                       │
│   Tue-Thu: Development + Daily Standups                                     │
│   Fri: Development + Mid-sprint check-in                                    │
│                                                                              │
│   WEEK 2                                                                    │
│   ───────                                                                   │
│   Mon-Wed: Development + Daily Standups                                     │
│   Thu: Feature freeze → Testing/QA                                          │
│   Fri: Sprint Review (AM) → Retrospective (PM) → Release                    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Sprint Planning Template

### Pre-Planning (1 Day Before)

- [ ] Product backlog groomed and prioritized
- [ ] Stories have acceptance criteria
- [ ] Dependencies identified
- [ ] Tech debt items flagged

### Planning Meeting (2 hours max)

**Agenda:**

| Time | Activity | Owner |
|------|----------|-------|
| 0:00-0:15 | Review previous sprint velocity | PM |
| 0:15-0:30 | Sprint goal discussion | Founder/PM |
| 0:30-1:30 | Story selection and estimation | Team |
| 1:30-2:00 | Task breakdown and assignments | Team |

### Sprint Goal Template

```
SPRINT [NUMBER]: [DATE RANGE]

GOAL: [One sentence describing the sprint's main objective]

SUCCESS CRITERIA:
• [ ] Criterion 1
• [ ] Criterion 2
• [ ] Criterion 3

THEME: [Platform / AI / Career / Growth / Tech Debt]
```

### Example Sprint Goal

```
SPRINT 5: Feb 3-14, 2025

GOAL: Launch Quick Read AI summaries for all users

SUCCESS CRITERIA:
• [ ] Quick Read generates summary in <3 seconds
• [ ] 95% of newsletters parse successfully
• [ ] User satisfaction score 4.0+ (pilot test)

THEME: AI Features
```

---

## 3. Story Template

### User Story Format

```
AS A [user type]
I WANT [action/feature]
SO THAT [benefit/value]

ACCEPTANCE CRITERIA:
Given [context]
When [action]
Then [expected outcome]

STORY POINTS: [1, 2, 3, 5, 8, 13]
PRIORITY: [P0/P1/P2/P3]
LABELS: [feature, bug, tech-debt, spike]
```

### Example Story

```
AS A newsletter reader
I WANT to see a 30-second summary of each article
SO THAT I can quickly decide if I want to read the full content

ACCEPTANCE CRITERIA:
Given I am viewing a newsletter article
When I click "Quick Read"
Then I see a summary with:
  - 3-5 key points
  - Estimated read time
  - Generated in <3 seconds

STORY POINTS: 5
PRIORITY: P0
LABELS: feature, ai, mvp
```

---

## 4. Daily Standup Template

### Format (15 minutes max)

Each team member answers:

1. **Yesterday:** What did I complete?
2. **Today:** What will I work on?
3. **Blockers:** Anything preventing progress?

### Standup Notes Template

```
DATE: [YYYY-MM-DD]
ATTENDEES: [Names]

[NAME 1]
• Yesterday: [completed items]
• Today: [planned items]
• Blockers: [none / description]

[NAME 2]
• Yesterday: [completed items]
• Today: [planned items]
• Blockers: [none / description]

ACTION ITEMS:
• [Blocker resolution assigned to X]
```

---

## 5. Sprint Board Structure

### Columns

| Column | Definition | WIP Limit |
|--------|------------|-----------|
| **Backlog** | Prioritized, ready for sprint | - |
| **To Do** | Committed for this sprint | - |
| **In Progress** | Actively being worked on | 3 per person |
| **Review** | Code review / QA | 5 |
| **Done** | Meets acceptance criteria, merged | - |

### Board Visualization

```
┌──────────┬──────────┬───────────┬──────────┬──────────┐
│ BACKLOG  │  TO DO   │IN PROGRESS│  REVIEW  │   DONE   │
├──────────┼──────────┼───────────┼──────────┼──────────┤
│          │          │           │          │          │
│ Story A  │ Story D  │ Story G   │ Story J  │ Story M  │
│ Story B  │ Story E  │ Story H   │ Story K  │ Story N  │
│ Story C  │ Story F  │ Story I   │ Story L  │ Story O  │
│          │          │           │          │          │
└──────────┴──────────┴───────────┴──────────┴──────────┘
```

---

## 6. Sprint Metrics

### Velocity Tracking

| Sprint | Committed | Completed | Velocity | Trend |
|--------|-----------|-----------|----------|-------|
| S1 | 30 pts | 25 pts | 25 | - |
| S2 | 30 pts | 28 pts | 28 | ↑ |
| S3 | 35 pts | 32 pts | 32 | ↑ |
| S4 | 35 pts | 35 pts | 35 | ↑ |
| **Avg** | 32.5 pts | 30 pts | **30** | - |

### Sprint Health Metrics

| Metric | Target | Actual |
|--------|--------|--------|
| Velocity | 30 pts | |
| Commitment Accuracy | 85%+ | |
| Bug Escape Rate | <5% | |
| Stories Completed | 90%+ | |

---

## 7. Sprint Review Template

### Review Meeting (1 hour)

**Agenda:**

| Time | Activity | Owner |
|------|----------|-------|
| 0:00-0:30 | Demo completed features | Engineers |
| 0:30-0:40 | Metrics review | PM |
| 0:40-0:50 | Stakeholder feedback | All |
| 0:50-1:00 | Next sprint preview | PM |

### Review Notes Template

```
SPRINT [NUMBER] REVIEW

DATE: [YYYY-MM-DD]
ATTENDEES: [Names]

COMPLETED:
• [Feature 1] - Demo'd by [Name]
• [Feature 2] - Demo'd by [Name]

NOT COMPLETED (Carry Over):
• [Story X] - Reason: [blocked by Y]

METRICS:
• Velocity: [X] points
• Commitment: [Y]%
• Bugs: [Z]

STAKEHOLDER FEEDBACK:
• [Feedback 1]
• [Feedback 2]

NEXT SPRINT PREVIEW:
• [Theme/Goal]
```

---

## 8. Sprint Retrospective Template

### Retro Meeting (45 minutes)

**Format:** Start / Stop / Continue

| Category | Question |
|----------|----------|
| **Start** | What should we start doing? |
| **Stop** | What should we stop doing? |
| **Continue** | What's working well? |

### Retro Notes Template

```
SPRINT [NUMBER] RETROSPECTIVE

DATE: [YYYY-MM-DD]
ATTENDEES: [Names]
FACILITATOR: [Name]

START (New Ideas):
• [Suggestion 1] → Action: [Who/When]
• [Suggestion 2] → Action: [Who/When]

STOP (Pain Points):
• [Issue 1] → Action: [Who/When]
• [Issue 2] → Action: [Who/When]

CONTINUE (What's Working):
• [Practice 1] ✓
• [Practice 2] ✓

TOP 3 ACTION ITEMS:
1. [Action] - Owner: [Name] - Due: [Date]
2. [Action] - Owner: [Name] - Due: [Date]
3. [Action] - Owner: [Name] - Due: [Date]
```

---

## 9. Definition of Done

A story is "Done" when:

- [ ] Code complete and passing tests
- [ ] Code reviewed and approved (2 approvals)
- [ ] Unit tests written (80% coverage)
- [ ] Integration tests passing
- [ ] Documentation updated
- [ ] Deployed to staging
- [ ] QA verified
- [ ] Acceptance criteria met
- [ ] No critical bugs
- [ ] Merged to main branch

---

## 10. Interview Talking Points

### For Process Questions:
- "2-week sprints with planning, daily standups, review, and retro"
- "WIP limits prevent multitasking—3 in-progress items per person"
- "Velocity tracking for predictable delivery—averaging 30 points/sprint"

### For Agile Questions:
- "User story format: As a [user], I want [action], So that [benefit]"
- "Definition of Done includes code review, tests, QA, and documentation"
- "Start/Stop/Continue retros drive continuous improvement"

### For Team Collaboration:
- "15-minute standups focused on blockers, not status updates"
- "Sprint reviews include stakeholder demos for feedback"
- "Action items from retros tracked with owners and due dates"

---

**Next:** [STATUS_REPORT_TEMPLATE.md](./STATUS_REPORT_TEMPLATE.md) | **Back:** [../04_Financial/UNIT_ECONOMICS.md](../04_Financial/UNIT_ECONOMICS.md)
