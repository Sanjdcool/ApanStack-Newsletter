# Sprint 35: AI & Advanced Features

> **Phase**: 9 — Automations | **Duration**: 4–5 days  
> **Goal**: AI-powered intelligence — smart suggestions, NL workflow builder, auto-fix, predictive analytics, marketplace, and workflow versioning  
> **Status**: `NOT_STARTED`  
> **Depends On**: Sprint 34 (Settings & Polish)  
> **Source**: [AUTOMATIONS_IMPLEMENTATION_PLAN.md](../../Frontend/docs/AUTOMATIONS_IMPLEMENTATION_PLAN.md) — Sprint 7  
> **Related Planning**: [25_NL_Flow_Builder_Architecture.md](../../Planning/25_NL_Flow_Builder_Architecture.md)

---

## Sprint Checklist

### Day 1–2: AI Suggestions & Recommendations

- [ ] **T1.1** Create `AISuggestions.tsx` — dashboard AI cards
  - Section: "💡 AI Suggestions" below dashboard stats
  - Cards showing data-driven recommendations:
    - "Re-engage Inactive Contacts" — "45 contacts with no activity in 7+ days"
    - "Auto-assign High-Value Deals" — "12 deals over ₹1L manually assigned this week"
  - Each card: impact estimate, setup time, [Create Workflow] [Dismiss] buttons
  - AI analyzes: contact activity, deal pipeline, manual repetitive actions, template usage
- [ ] **T1.2** Create `SmartTemplateRecommendations.tsx` — personalized template picks
  - Section at top of Templates Gallery: "🎯 Recommended for You"
  - Shows 2-3 templates based on CRM usage patterns
  - Each: template name + "Why: [reason based on data]" + "Potential time saved: X hours/week"
- [ ] **T1.3** Create `OptimizationSuggestions.tsx` — per-workflow improvements
  - Shows in Analytics view for individual workflows
  - Categories: Performance Improvement, Cost Optimization, Error Reduction
  - One-click actions: [Apply Fix Automatically] [Learn More] [Ignore]

### Day 2–3: NL Workflow Builder & Auto-Fix

- [ ] **T2.1** Create `NLWorkflowBuilder.tsx` — natural language to workflow (Beta)
  - Modal/panel with large text area
  - Placeholder: "When a deal value exceeds ₹50,000, send a WhatsApp message to the sales manager and create a follow-up task for 3 days later."
  - [Generate Workflow] button
  - API integration: `POST /api/v1/flows/parse-natural-language` (flowType: "workflow")
  - Response handling:
    - Success: show visual diagram preview + confidence badge
    - Low confidence: warning banner "AI low confidence — please review carefully"
    - Error: show suggestions for better prompts
  - Buttons: [Looks good! Create] [Modify] (opens in builder)
  - See [25_NL_Flow_Builder_Architecture.md](../../Planning/25_NL_Flow_Builder_Architecture.md) for full API spec
- [ ] **T2.2** Create `AutoFixEngine.tsx` — one-click error resolution
  - Shows in execution logs when errors detected
  - Common auto-fixes:
    - Phone number formatting (add +91 prefix for Indian numbers)
    - Missing required fields → use defaults
    - Timezone conversions
    - Date format corrections
    - Email validation
  - Actions: [Apply Fix to This Execution] [Apply to All Future] [Add to Workflow as Validation]

### Day 3–4: Analytics Intelligence

- [ ] **T3.1** Create `PredictiveAnalytics.tsx` — 30-day forecast
  - Section in Analytics: "📊 Predictive Insights (Next 30 Days)"
  - Projected runs (with % change from last period)
  - Peak day prediction with reason
  - Capacity warnings (approaching daily limits)
  - Cost forecast: WhatsApp messages + email sends = total ₹
  - Uses 90-day historical data for prediction
- [ ] **T3.2** Create `WorkflowHealthScore.tsx` — per-workflow health rating
  - Shows on each workflow card and detail page: "Health Score: 92/100 🟢"
  - Breakdown: Success Rate (20pts), Performance (20pts), Maintenance (20pts), Coverage (20pts), Error Handling (20pts)
  - Color coding: 🟢 80-100 | 🟡 60-79 | 🔴 0-59
  - Recommendations: specific actions to improve score
- [ ] **T3.3** Create `ABTestResults.tsx` — A/B test analysis
  - Shows for workflows with Split nodes
  - Comparison table: Path A vs Path B metrics
  - Statistical analysis: confidence level, winner determination
  - Actions: [Apply Winner to All] [Continue Test] [View Details]

### Day 4–5: Marketplace, Versioning & Dependencies

- [ ] **T4.1** Create `WorkflowMarketplace.tsx` — community templates
  - Route: `/automations/marketplace`
  - Browse community-published workflows
  - Card: title, author, description, star rating, usage count, "Install" button
  - Search and filter by category
  - User can: browse, rate, review, install with one click, publish own (with approval)
- [ ] **T4.2** Create `WorkflowVersioning.tsx` — version history
  - Accessible from builder settings
  - Version list: v1.3 (current), v1.2, v1.1 with timestamps, authors, change notes
  - Actions: [View] [Restore] [Compare Versions]
  - Auto-version on save (increment patch version)
- [ ] **T4.3** Create `WorkflowDependencies.tsx` — relationship map
  - Shows for each workflow:
    - "Triggers this workflow": upstream triggers
    - "Calls these subflows": downstream dependencies
    - "Used by these workflows": consumers
    - "Shares data with": data flow relationships
  - Warning: "Pausing this workflow will affect N other workflows"
- [ ] **T4.4** Create `BatchOperations.tsx` — advanced bulk operations
  - Merge workflows, clone to folder, export as template bundle
  - Schedule activation (future date), apply settings to all
  - Batch test run: select N workflows → run all tests → combined results

---

## New Files (12)

| File | Purpose |
|------|---------|
| `src/app/components/automations/ai/AISuggestions.tsx` | Dashboard AI cards |
| `src/app/components/automations/ai/SmartTemplateRecommendations.tsx` | Personalized picks |
| `src/app/components/automations/ai/OptimizationSuggestions.tsx` | Per-workflow tips |
| `src/app/components/automations/ai/NLWorkflowBuilder.tsx` | NL → workflow |
| `src/app/components/automations/ai/AutoFixEngine.tsx` | One-click error fix |
| `src/app/components/automations/ai/PredictiveAnalytics.tsx` | 30-day forecast |
| `src/app/components/automations/ai/WorkflowHealthScore.tsx` | Health rating |
| `src/app/components/automations/ai/ABTestResults.tsx` | A/B analysis |
| `src/app/views/automations/WorkflowMarketplace.tsx` | Community marketplace |
| `src/app/components/automations/WorkflowVersioning.tsx` | Version history |
| `src/app/components/automations/WorkflowDependencies.tsx` | Relationship map |
| `src/app/components/automations/BatchOperations.tsx` | Advanced bulk ops |

---

## ✅ Sprint 35 Deliverables

**AI Features:**
1. ✅ AI-powered workflow suggestions on dashboard
2. ✅ Personalized template recommendations
3. ✅ Per-workflow optimization suggestions
4. ✅ Auto-fix common errors with one click
5. ✅ Natural language workflow builder (beta)
6. ✅ Predictive analytics (30-day forecast)
7. ✅ Health score for each workflow (0-100)
8. ✅ A/B test statistical analysis

**Advanced Features:**
9. ✅ Community workflow marketplace
10. ✅ Workflow version history with rollback
11. ✅ Dependency graph for related workflows
12. ✅ Batch operations (merge, bulk test, scheduled activation)

---

**Estimated LOC**: ~2,500  
**Risk**: High — AI integration, NL parsing, marketplace backend
