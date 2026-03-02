# Sprint Acceleration Strategies

> **Goal**: Ship faster by leveraging existing packages, code generators, and lean scope  
> **Impact**: Reduce per-sprint time by ~40-50%

---

## Strategy 1: Use npm Packages Instead of Building

> **Rule**: Before writing ANY module, check if an npm package already solves it.

### Sprint 03–08 (CRM MVP)

| Feature | ❌ Don't Build From Scratch | ✅ Use This Package | Sprint |
|---------|---------------------------|-------------------|--------|
| Data tables | Custom table component | `@tanstack/react-table` | 03 |
| Form management | Custom form state | `react-hook-form` + `@hookform/resolvers` | 03 |
| Kanban drag-drop | Custom drag logic | `@dnd-kit/core` + `@dnd-kit/sortable` | 04 |
| Date/time pickers | Custom date input | `date-fns` + Shadcn `calendar` | 05 |
| Rich text editor | Custom editor | `tiptap` (or `plate`) | 06 |
| Email parsing | Custom MIME parser | `mailparser` | 06 |
| IMAP sync | Custom IMAP client | `imapflow` | 06 |
| SMTP sending | Custom SMTP | `nodemailer` | 06 |
| Job queues | Custom queue system | `bullmq` | 06, 07 |
| Cron scheduling | Custom scheduler | `@nestjs/schedule` + `cron-parser` | 07 |
| Charts | Custom SVG charts | `recharts` | 08 |
| PDF export | Custom PDF gen | `@react-pdf/renderer` or `puppeteer` | 08 |

### Sprint 09–12 (Social & Marketing)

| Feature | ✅ Use This Package | Sprint |
|---------|-------------------|--------|
| WhatsApp API client | `axios` (Meta Graph API is REST) | 09 |
| Flow/chatbot builder | `reactflow` | 09 |
| Social media scheduling | `bull` (delayed jobs) | 10, 11 |
| Image processing | `sharp` | 11 |
| CSV import/export | `papaparse` | 03, 11 |
| Markdown rendering | `react-markdown` | 11 |
| File upload | `multer` + `@aws-sdk/client-s3` | 01, 11 |

### Sprint 18+ (AI)

| Feature | ✅ Use This Package | Sprint |
|---------|-------------------|--------|
| OpenAI API | `openai` | 18 |
| LLM streaming + agents | `ai` (Vercel AI SDK) | 18 |
| Text chunking (RAG) | `@langchain/textsplitters` (utility only — NOT full LangChain) | 18 |
| Vector embeddings | `pgvector` | 18 |

### Total Packages: ~25 packages replacing ~25 custom implementations

---

## Strategy 2: NestJS CLI Generators

> **Rule**: Never manually create module/controller/service boilerplate.

### Commands to Run Per Sprint

```bash
# Sprint 01: Foundation
nest g module core/database
nest g module core/events
nest g module health

# Sprint 02: Auth
nest g resource auth --no-spec
nest g resource users --no-spec
nest g resource organizations --no-spec

# Sprint 03: Contacts
nest g resource contacts
nest g resource companies
nest g resource tags

# Sprint 04: Pipeline
nest g resource deals
nest g resource pipelines
nest g resource stages

# Sprint 05: Activities  
nest g resource activities
nest g resource tasks
nest g resource notes

# Sprint 06: Email
nest g resource email/accounts
nest g resource email/messages
nest g resource email/templates

# Sprint 07: Automation
nest g resource workflows
nest g resource triggers
nest g resource actions

# Sprint 08: Dashboard
nest g resource dashboards
nest g resource reports
nest g resource widgets

# Sprint 09: WhatsApp
nest g resource whatsapp/accounts
nest g resource whatsapp/conversations
nest g resource whatsapp/messages
nest g resource whatsapp/templates
nest g resource whatsapp/chatbot
```

**Each command generates**: `module.ts` + `controller.ts` + `service.ts` + `dto/` + `entities/` + `*.spec.ts`

**Time saved**: ~1 hour per module × 30+ modules = **~30 hours saved**

---

## Strategy 3: Lean MVP — Ship Core, Add Later

> **Rule**: Ship a working product in 4 sprints, not 8. Add features iteratively.

### Lean MVP Scope (Sprints 01–04 only)

| Sprint | What Ships | What's Cut (Add Later) |
|--------|-----------|----------------------|
| **01** | Monorepo + Auth + Shell UI | Storybook, advanced CI |
| **02** | Login + Signup + Multi-tenant + RBAC | Invitation system (add Sprint 13) |
| **03** | Contacts + Companies + Tags + Import | Advanced filters, bulk ops (add Sprint 13) |
| **04** | Pipeline + Deals + Kanban board | Forecasting, reports (add Sprint 08) |

### What This Gives You in 8 Weeks

A working CRM where users can:
- ✅ Sign up and create an organization
- ✅ Add and manage contacts/companies
- ✅ Create deal pipelines with Kanban view
- ✅ Basic RBAC (Admin, Manager, Member)

### What Gets Pushed to Phase 2

| Feature | Original Sprint | Moved To |
|---------|----------------|----------|
| Activities & Timeline | Sprint 05 | After MVP launch |
| Email Integration | Sprint 06 | After MVP launch |
| Workflow Automation | Sprint 07 | After MVP launch |
| Dashboard & Reports | Sprint 08 | After MVP launch |
| WhatsApp | Sprint 09 | Phase 2 |

### Timeline Comparison

```
Full MVP:   Sprint 01 → 02 → 03 → 04 → 05 → 06 → 07 → 08  (16 weeks)
Lean MVP:   Sprint 01 → 02 → 03 → 04 → SHIP! 🚀              (8 weeks)
                                          ↓
                        Then iterate: 05 → 06 → 07 → 08       (+8 weeks)
```

**Lean MVP ships in HALF the time** — you get real user feedback 8 weeks earlier.

---

## Combined Impact

| Strategy | Time Saved Per Sprint | Total Saved (28 sprints) |
|----------|---------------------|------------------------|
| npm packages | 30-40% | ~12 weeks |
| NestJS generators | 5-10% | ~3 weeks |
| Lean MVP (ship early) | 50% to first ship | First ship in 8 weeks |
| **Combined** | | **Ship MVP in ~6-8 weeks** |

---

## Strategy 4: Parallel Sprint Execution (SAFe-Inspired)

> **Full details**: [27_Parallel_Execution_Strategy.md](../../Planning/27_Parallel_Execution_Strategy.md)

Run multiple sprints simultaneously across parallel tracks to compress the 423-day sequential roadmap:

| Team Size | Time to MVP (β1) | Time to Production | Savings |
|:--:|:--:|:--:|:--:|
| 1 dev (sequential) | ~112 days | ~238 days | — |
| 2 devs (parallel) | ~84 days | ~182 days | **34%** |
| 3 devs (max parallel) | ~70 days | ~168 days | **47%** |

**Key insight**: After S01+S02+S03 (foundation), sprints fan out into 3-4 independent tracks that can run concurrently. After S17 (production), phases 6/7/8/9 have **zero cross-dependencies** — fully parallel.
