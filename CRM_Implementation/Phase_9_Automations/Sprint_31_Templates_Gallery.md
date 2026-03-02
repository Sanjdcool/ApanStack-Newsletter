# Sprint 31: Templates Gallery

> **Phase**: 9 — Automations | **Duration**: 4–5 days  
> **Goal**: Build a templates gallery with 15+ pre-built workflows, preview, categories, and one-click deployment  
> **Status**: `NOT_STARTED`  
> **Depends On**: Sprint 30 (Workflows Management)  
> **Source**: [AUTOMATIONS_IMPLEMENTATION_PLAN.md](../../Frontend/docs/AUTOMATIONS_IMPLEMENTATION_PLAN.md) — Sprint 3

---

## Sprint Checklist

### Day 1–2: Templates Gallery UI

- [ ] **T1.1** Create `AutomationsTemplatesView.tsx`
  - Page title: "Workflow Templates"
  - Subtitle: "Start with a proven workflow — customize to your needs"
  - Search bar (full width, prominent)
  - Category tabs below search
- [ ] **T1.2** Create `TemplateCategories.tsx` — horizontal tab bar
  - Categories: All (default) | Lead Management | Deal Pipeline | Contact | WhatsApp | Task Automation | Advanced
  - Active tab: blue underline + bold text
  - Count badge on each: "Lead Management (4)"
- [ ] **T1.3** Create `TemplateCard.tsx` — gallery card (260×240px)
  - Top: Category icon (large, colored background circle)
  - Title: "Lead Auto-Assignment" (bold, 16px)
  - Description: 2-line truncated preview
  - Bottom row: Complexity badge ("Beginner" green | "Intermediate" amber | "Advanced" red) + "⏱ 5 min setup"
  - Popularity: "★ 4.8 (12 uses)" — star rating
  - Hover effect: shadow lift, show "Preview" and "Use Template" overlay buttons
- [ ] **T1.4** Create `TemplateFilters.tsx`
  - Filter pills: Complexity (Beginner | Intermediate | Advanced), Team Size (Solo | Small | Large)
  - Sort: Popular (default) | Newest | Alphabetical

### Day 2–3: Template Preview & Details

- [ ] **T2.1** Create `TemplatePreview.tsx` — full-screen overlay / modal
  - Header: Template icon + name + "Use Template" button (blue, right)
  - Content sections:
    - Description (full-length)
    - "What this workflow does" — numbered steps with icons
    - "Trigger" — badge showing trigger type + event
    - "Actions" — list of actions performed
    - "Configurable Fields" — what the user needs to customize
    - "Estimated Impact" — "Saves ~2 hours/week" metric
  - Visual node diagram — read-only React Flow mini-canvas showing the workflow structure
  - Bottom: "Use Template" (blue) + "Close" buttons
- [ ] **T2.2** Create node diagram preview component (read-only React Flow canvas)
  - Show trigger → conditions → actions as simplified node layout
  - Non-interactive: no drag, no edit, zoom/pan allowed
  - Styled consistently with builder canvas

### Day 3–4: Template Deployment

- [ ] **T3.1** Create `TemplateDeployWizard.tsx` — 3-step wizard modal
  - Step 1: "Configure" — fill template-specific fields
    - Each template defines `configurableFields` (e.g., email recipients, delay hours, WhatsApp template ID)
    - Form fields auto-generated from template config
  - Step 2: "Review" — show completed workflow diagram with filled-in values
    - Highlight which values were configured
    - Editable: click any node to modify
  - Step 3: "Activate" — final confirmation
    - "Activate immediately" or "Save as draft"
    - Success: redirect to workflows list with toast "Template deployed!"
- [ ] **T3.2** Implement `POST /api/v1/automations/templates/:id/deploy`
  - Creates Workflow from template + user's configured values
  - Sets `templateId` reference on workflow
  - Generates unique name: "[Template Name] — [Date]"

### Day 4–5: Built-in Templates Data

- [ ] **T4.1** Create 15+ template definitions in seed data
  - **Lead Management:**
    1. Lead Auto-Assignment — distribute leads by territory/round-robin
    2. Lead Scoring Update — increment score on engagement events
    3. Cold Lead Re-engagement — send WhatsApp to inactive leads (7+ days)
  - **Deal Pipeline:**
    4. Deal Stage Notifications — alert team on stage changes
    5. Deal Rotten Alert — flag deals stuck in stage > N days
    6. Won Deal Celebration — send congratulations + create follow-up
  - **Contact Management:**
    7. Welcome Series — 3-step onboarding after contact creation
    8. Birthday/Anniversary — automatic greeting messages
    9. Contact Enrichment — trigger data lookup on new contact
  - **WhatsApp Automations:**
    10. Welcome Message — auto-reply on first WhatsApp contact
    11. Cart Abandonment — follow up on incomplete orders
    12. Order Status Update — notify on order status change
  - **Task Automation:**
    13. Follow-up Task Creation — create task after deal stage moves
    14. Meeting Reminder — send WhatsApp reminder 1 hour before
    15. Activity Escalation — alert manager if no activity in 3 days
  - **Advanced:**
    16. Multi-channel Nurture — email + WhatsApp drip sequence
    17. Webhook Integration — call external API on trigger
- [ ] **T4.2** Add template usage tracking (increment `usageCount` on deploy)
- [ ] **T4.3** Add "Recommended for You" section at top (placeholder for Sprint 35 AI)

---

## New Files (7)

| File | Purpose |
|------|---------|
| `src/app/views/automations/AutomationsTemplatesView.tsx` | Templates gallery page |
| `src/app/components/automations/templates/TemplateCard.tsx` | Gallery card |
| `src/app/components/automations/templates/TemplateCategories.tsx` | Category tabs |
| `src/app/components/automations/templates/TemplateFilters.tsx` | Filters |
| `src/app/components/automations/templates/TemplatePreview.tsx` | Full preview overlay |
| `src/app/components/automations/templates/TemplateDeployWizard.tsx` | 3-step deploy wizard |
| `prisma/seed/workflow-templates.ts` | 15+ template seed data |

---

## ✅ Sprint 31 Deliverables

1. ✅ Browse 15+ templates in a grid gallery
2. ✅ Filter by category, complexity, team size
3. ✅ Search templates by name/description
4. ✅ Preview template with node diagram
5. ✅ Deploy template with configuration wizard
6. ✅ Configure template-specific fields
7. ✅ Review and activate deployed workflow
8. ✅ Track template usage statistics

---

**Estimated LOC**: ~2,000  
**Risk**: Medium — template data model + configuration system complexity
