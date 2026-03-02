# TPM & PM Communication Vocabulary Hub
> **Purpose:** This folder is your personal corporate communication toolkit, built alongside the Letterstack project.  
> Every technical decision made in the codebase has a stakeholder-facing translation here.

---

## What This Is

As a **Tech Program Manager (TPM)** and **Product Manager (PM)**, you need two modes of communication:

| Mode | Audience | Language |
|------|----------|----------|
| Engineering mode | Developers, Architects | Technical — APIs, schemas, race conditions |
| Stakeholder mode | Execs, Investors, Clients | Business — impact, risk, timelines, outcomes |

This folder gives you the **vocabulary for both modes** — anchored to real work being done in this project.

---

## Folder Structure

```
TPM_PM_Communication/
│
├── README.md                        ← You are here — start here every session
│
├── 00_MASTER_GLOSSARY.md            ← All technical terms used in the project, with business definitions
├── 01_ENGINEERING_TO_BUSINESS.md    ← How to explain tech concepts to non-engineers
├── 02_CORPORATE_TEMPLATES.md        ← Ready-to-use email, Slack, and doc templates
├── 03_AGILE_PM_VOCABULARY.md        ← Sprint planning, retrospective, and PM process terms
│
└── Sprints/
    ├── S01_Email_Deliverability.md  ← Vocabulary for email infrastructure work
    ├── S03_Auth_Security.md         ← Vocabulary for security sprint
    ├── S05_Creator_Analytics.md     ← Vocabulary for analytics sprint
    ├── S07_Creator_UX.md            ← Vocabulary for UX polish sprint
    └── TEMPLATE_Sprint_Vocab.md     ← Copy this for each new sprint
```

---

## How to Use This System

### 1. Before a Sprint Starts
- Read the sprint spec in `Letterstack_Implementation/`
- Open the matching Sprint vocabulary file in `Sprints/`
- Use the **"Stakeholder Brief"** section to write your sprint kick-off update

### 2. During Development
- When the engineer uses a term you want to own, look it up in `00_MASTER_GLOSSARY.md`
- Use the **"How I'd say this in a meeting"** column to internalise the phrasing

### 3. When Escalating Risks
- Open `02_CORPORATE_TEMPLATES.md`
- Use the **Risk Escalation** template
- Fill in the blanks with real sprint/project data

### 4. In Stand-ups / Reviews
- Use the **"TPM Phrasing"** rows from the Sprint vocab file
- These give you precise, confident language without sounding vague

### 5. When Onboarding Stakeholders
- Send them the Engineering-to-Business doc: `01_ENGINEERING_TO_BUSINESS.md`
- It is written in plain English and explains what the platform does technically, without jargon

---

## Maintenance Rule

> After every sprint, add at least 5 new terms to `00_MASTER_GLOSSARY.md`.  
> After every stakeholder interaction, capture any new phrasing that landed well in `02_CORPORATE_TEMPLATES.md`.

This is a **living document** — it gets more valuable as the project progresses.

---

## Quick Reference: Key Roles

| Role | What You Own | Primary Vocabulary Domain |
|------|-------------|--------------------------|
| **TPM** | Delivery, cross-team coordination, technical risk | Infrastructure, dependencies, timelines, capacity |
| **PM** | Product vision, roadmap, user value | Features, metrics, user journeys, business outcomes |

You are doing both. The vocabulary here covers both domains.
