# RACI Matrix

> **Interview Quick Reference** `[TPM] [CONSULTANT] [AI PM]`
> 
> **Purpose:** Define clear roles and responsibilities across all workstreams. Prevents confusion, accelerates decisions, and ensures accountability.

---

## 1. RACI Definitions

| Role | Definition | Example |
|------|------------|---------|
| **R** - Responsible | Does the work | Engineer writes code |
| **A** - Accountable | Final decision maker (only 1 per task) | CTO approves architecture |
| **C** - Consulted | Provides input before decision | PM consulted on UX |
| **I** - Informed | Notified after decision | Team informed of launch |

---

## 2. Team Roles Reference

| Role | Person | Phase Available |
|------|--------|-----------------|
| **Founder** | You | Month 1+ |
| **CTO** | Hire/You | Month 9+ |
| **PM** | Hire | Month 7+ |
| **Engineer 1** | Hire | Month 4+ |
| **Engineer 2** | Hire | Month 10+ |
| **Designer** | Contractor | Month 2+ |
| **Growth** | Hire (PT) | Month 14+ |
| **DevOps** | Contractor | Month 12+ |

---

## 3. Product Development RACI

### Feature Lifecycle

| Activity | Founder | CTO | PM | Engineer | Designer |
|----------|---------|-----|-----|----------|----------|
| Feature Request | C | I | **A/R** | I | C |
| Requirements | I | C | **A/R** | C | C |
| UX Design | C | I | C | I | **A/R** |
| Technical Design | C | **A** | C | **R** | I |
| Implementation | I | C | I | **A/R** | I |
| Code Review | I | **A** | I | **R** | - |
| QA Testing | I | I | **R** | C | C |
| Release Decision | **A** | C | **R** | C | I |
| Post-Launch Review | C | C | **A/R** | C | C |

### AI Features (WS2)

| Activity | Founder | CTO | PM | Engineer |
|----------|---------|-----|-----|----------|
| AI Strategy | **A** | C | C | I |
| Prompt Engineering | C | **A/R** | C | R |
| BYOK Architecture | C | **A/R** | I | R |
| Provider Selection | I | **A** | C | **R** |
| AI Quality Review | C | **A** | **R** | C |

---

## 4. Technical RACI

### Infrastructure & DevOps

| Activity | Founder | CTO | DevOps | Engineer |
|----------|---------|-----|--------|----------|
| Architecture Decisions | C | **A/R** | C | C |
| Cloud Provider Selection | **A** | **R** | C | I |
| CI/CD Pipeline | I | **A** | **R** | C |
| Monitoring Setup | I | **A** | **R** | C |
| Incident Response | C | **A** | **R** | R |
| Database Design | I | **A/R** | I | R |
| Security Hardening | I | **A** | **R** | R |

### Deployment

| Activity | Founder | CTO | DevOps | Engineer | PM |
|----------|---------|-----|--------|----------|-----|
| Deploy to Staging | I | I | I | **A/R** | I |
| Deploy to Production | C | **A** | R | **R** | C |
| Rollback Decision | C | **A/R** | R | C | C |
| Hotfix Process | I | **A** | R | **R** | I |

---

## 5. Business RACI

### Strategic Decisions

| Activity | Founder | CTO | PM | Growth |
|----------|---------|-----|-----|--------|
| Product Vision | **A/R** | C | C | I |
| Roadmap Prioritization | **A** | C | **R** | C |
| Pricing Decisions | **A/R** | C | C | C |
| Partnership Deals | **A/R** | C | C | C |
| Hiring Decisions | **A/R** | C | C | I |
| Budget Allocation | **A/R** | C | C | C |

### Marketing & Growth (WS6)

| Activity | Founder | PM | Growth | Designer |
|----------|---------|-----|--------|----------|
| Marketing Strategy | **A** | C | **R** | I |
| Content Calendar | C | C | **A/R** | I |
| Campaign Launch | C | C | **A/R** | R |
| Analytics Review | C | **A** | **R** | I |
| Conversion Optimization | C | C | **A/R** | C |

---

## 6. Governance RACI

### Meetings & Rituals

| Activity | Founder | CTO | PM | Team |
|----------|---------|-----|-----|------|
| Sprint Planning | C | C | **A/R** | R |
| Daily Standup | I | **R** | **R** | R |
| Sprint Retro | C | C | **A/R** | R |
| Architecture Review | C | **A/R** | I | C |
| Product Review | **A** | C | **R** | I |
| All Hands | **A/R** | I | I | I |

### Documentation

| Activity | Founder | CTO | PM | Engineer |
|----------|---------|-----|-----|----------|
| PRD Writing | C | C | **A/R** | C |
| Technical Specs | I | **A** | C | **R** |
| API Documentation | I | C | I | **A/R** |
| User Guides | I | I | **A/R** | C |
| Runbooks | I | **A** | I | **R** |

---

## 7. Workstream RACI Summary

| Workstream | Accountable | Responsible | Consulted | Informed |
|------------|-------------|-------------|-----------|----------|
| **WS1: Platform** | Founder/CTO | Engineers | PM, Designer | Growth |
| **WS2: AI Agents** | CTO | Engineers, Founder | PM | Designer |
| **WS3: Career** | PM | Engineers | Founder, CTO | Growth |
| **WS4: Marketplaces** | PM | Engineers | Founder, CTO | Growth |
| **WS5: Security** | CTO | DevOps, Eng | Founder | PM |
| **WS6: Growth** | Growth/Founder | Growth, PM | CTO | Engineers |

---

## 8. Escalation Matrix

### When to Escalate

| Situation | First Escalation | Final Escalation |
|-----------|------------------|------------------|
| Technical disagreement | CTO | Founder |
| Product disagreement | PM → CTO | Founder |
| Resource conflict | PM | Founder |
| Deadline at risk | PM | Founder |
| Security incident | CTO | Founder |
| Customer escalation | PM | Founder |

### Escalation Process

```
Issue → Owner attempts resolution (24h) → Escalate to next level → Resolution (48h)
                                              │
                                              └→ If still blocked → Founder decision
```

---

## 9. Decision Rights

### Decision Types & Authority

| Decision Type | <$500 | $500-5K | >$5K |
|---------------|-------|---------|------|
| Tool Purchase | CTO/PM | Founder | Board |
| Contractor Hire | CTO/PM | Founder | Founder |
| Feature Cut | PM | CTO | Founder |
| Architecture Change | CTO | CTO | Founder |

### Approval Matrix

| Item | Self-Approve | Manager | Founder |
|------|--------------|---------|---------|
| Leave (1-3 days) | ✓ | - | - |
| Leave (4+ days) | - | ✓ | - |
| Expense <$100 | ✓ | - | - |
| Expense $100-500 | - | ✓ | - |
| Expense >$500 | - | - | ✓ |

---

## 10. Interview Talking Points

### For TPM/Program Questions:
- "RACI ensures single accountability—only one 'A' per activity"
- "Defined escalation matrix with 24h owner resolution before escalation"
- "Decision rights mapped by dollar threshold and risk level"

### For Stakeholder Questions:
- "Consulted stakeholders before decisions, informed after"
- "PM accountable for product, CTO accountable for technical"
- "Founder retains final accountability on strategic decisions"

### For Process Questions:
- "Feature lifecycle RACI from request through post-launch review"
- "Workstream accountability clearly mapped to single owner"
- "Escalation path: Team → CTO/PM → Founder"

---

**Next:** [RISK_REGISTER.md](./RISK_REGISTER.md) | **Back:** [../02_Workstream_Charters/WS6_GROWTH_CHARTER.md](../02_Workstream_Charters/WS6_GROWTH_CHARTER.md)
