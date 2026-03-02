# Phase 5: Post-MVP License Compliance — AGPL Rewrite Sprints

> **Phase**: 5 — Compliance (Post-Launch) | **Duration**: ~12 months rolling  
> **Goal**: Systematically rewrite all AGPL-derived code to eliminate license debt, prioritized by enforcement risk  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: All Phases 0–4 complete, product live, revenue generating  
> **Reference**: [prompt_6_compliance_rewrite_guide.md](../../prompts/prompt_6_compliance_rewrite_guide.md)

---

## 📋 LICENSE-DEBT Inventory

> Every piece of AGPL-derived code is tagged with `// LICENSE-DEBT: [source] | [priority] | [rewrite-by]`

### Priority 1 — Rewrite Within 3 Months Post-Launch

| Module | Source Repo | License | Risk | What Was Extracted |
|:--|:--|:--|:--|:--|
| Pipeline/Deals logic | Frappe CRM (crm-develop) | AGPL-3.0 | 🔴 HIGH — Indian company, active enforcement | Stage transition rules, deal calculations, probability formulas |
| Reporting formulas | Frappe CRM (crm-develop) | AGPL-3.0 | 🔴 HIGH | Report builder query patterns, aggregation logic |

**Rewrite Strategy**: These modules are most business-critical AND highest risk. Rebuild from scratch using our own Prisma queries and business logic. The patterns are well-understood by this point — implementation velocity will be high.

---

### Priority 2 — Rewrite Within 6 Months Post-Launch

| Module | Source Repo | License | Risk | What Was Extracted |
|:--|:--|:--|:--|:--|
| Social OAuth flow | Postiz | AGPL-3.0 | 🟡 MEDIUM — international, less likely to enforce on Indian startup | OAuth provider connection patterns |
| Post scheduling | Postiz | AGPL-3.0 | 🟡 MEDIUM | Calendar scheduling logic, queue patterns |
| WhatsApp chatbot flows | Whatomate | AGPL-3.0 | 🟡 MEDIUM | Flow builder step types, condition evaluation |
| WhatsApp campaigns | Whatomate | AGPL-3.0 | 🟡 MEDIUM | Campaign send logic, template management |
| Kanban patterns | Twenty CRM | AGPL-3.0 | 🟡 MEDIUM | Drag-drop Kanban state management |
| Search/filter patterns | EspoCRM | AGPL-3.0 | 🟡 MEDIUM | Advanced filter builder logic, formula engine patterns |

**Rewrite Strategy**: Replace with clean-room implementations. By 6 months, our codebase is mature enough that these rewrites are straightforward refactors rather than new development.

---

### Priority 3 — Rewrite Within 12 Months Post-Launch

| Module | Source Repo | License | Risk | What Was Extracted |
|:--|:--|:--|:--|:--|
| Chatbot flow builder | Typebot | FSL-1.1 → Apache 2.0 | 🟢 LOW — Auto-converts to Apache after 2 years | Visual flow builder UI patterns |

**Rewrite Strategy**: Monitor the FSL timeline. If the auto-conversion to Apache 2.0 happens before our rewrite, no action needed. Otherwise, rebuild the flow builder UI using React Flow (MIT).

---

## 🔧 Rewrite Process (Per Module)

```
For each LICENSE-DEBT tagged module:

1. DOCUMENT current behavior (inputs, outputs, edge cases)
   - Write comprehensive test suite FIRST (black-box tests)
   
2. ISOLATE the module
   - Ensure clean API boundaries exist
   - No other module depends on internal implementation details
   
3. CLEAN-ROOM REWRITE
   - Developer reads ONLY the test suite + API contract
   - Developer writes new implementation from scratch
   - No reference to original AGPL source during implementation
   
4. VERIFY
   - Run existing test suite against new implementation
   - All tests must pass (behavior-preserving rewrite)
   
5. SWAP
   - Replace AGPL module with new implementation
   - Remove LICENSE-DEBT tag
   - Update this document
   
6. LEGAL REVIEW
   - Have legal review the diff (old vs new)
   - Confirm no substantial similarity
```

---

## 📊 Compliance Dashboard

| Priority | Modules | Status | Target Date | Actual Date |
|:--|:--|:--|:--|:--|
| P1 | Pipeline/Deals | `NOT_STARTED` | Launch + 3 months | — |
| P1 | Reporting formulas | `NOT_STARTED` | Launch + 3 months | — |
| P2 | Social OAuth | `NOT_STARTED` | Launch + 6 months | — |
| P2 | Post scheduling | `NOT_STARTED` | Launch + 6 months | — |
| P2 | WA chatbot flows | `NOT_STARTED` | Launch + 6 months | — |
| P2 | WA campaigns | `NOT_STARTED` | Launch + 6 months | — |
| P2 | Kanban patterns | `NOT_STARTED` | Launch + 6 months | — |
| P2 | Search/filter | `NOT_STARTED` | Launch + 6 months | — |
| P3 | Chatbot flow builder | `NOT_STARTED` | Launch + 12 months | — |

**Status Values**: `NOT_STARTED` → `TESTS_WRITTEN` → `REWRITING` → `TESTING` → `DEPLOYED` → `LEGAL_CLEARED`

---

## ⚖️ Legal Safeguards During MVP Phase

1. **Code Tagging**: Every AGPL-derived line is tagged with `// LICENSE-DEBT`
2. **Isolation**: AGPL modules have clean API boundaries for easy swapping
3. **No Distribution**: SaaS delivery (not distributing source) — AGPL triggers on distribution, SaaS is a grey area
4. **Internal Use Only**: MVP is internal/beta — not publicly sold until P1 rewrites complete
5. **Clean-Room Process**: Documented process ensures rewrites don't create derivative works

> **Critical**: Do NOT open-source any part of ApnaStack until ALL AGPL rewrites are complete.
