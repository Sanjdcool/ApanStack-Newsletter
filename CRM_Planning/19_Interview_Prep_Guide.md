# 19 — Interview Prep Guide

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Purpose**: Quick-reference guide for system design, product, backend, frontend, and behavioral interviews  
> **How to Use**: Before each interview type, read the relevant section + referenced planning doc  
> **Date**: 2026-02-14

---

## Table of Contents

1. [30-Second Elevator Pitch](#1-elevator-pitch)
2. [Key Numbers to Memorize](#2-key-numbers)
3. [System Design Interview](#3-system-design)
4. [Backend / API Interview](#4-backend)
5. [Frontend Interview](#5-frontend)
6. [Database Interview](#6-database)
7. [AI / ML Interview](#7-ai-ml)
8. [DevOps / SRE Interview](#8-devops-sre)
9. [Security Interview](#9-security)
10. [Product Sense Interview](#10-product-sense)
11. [Behavioral / Leadership Interview](#11-behavioral)
12. [Quick-Fire Answers](#12-quick-fire)

---

## 1. Elevator Pitch

### 30-Second Version
> "I'm building **ApnaStack** — a unified CRM + WhatsApp + Social Marketing platform for Indian SMBs. Think Salesforce + HubSpot + AiSensy rolled into one, at ₹999/month instead of $25+. It features a **modular monolith** architecture with NestJS + React 19 (Vite) + PostgreSQL, **Row-Level Security** for multi-tenancy, **WhatsApp Cloud API** integration, and an **AI agent system** with autonomous sales/support bots. The platform handles everything from contact management to campaign broadcasts to AI-powered lead qualification — a full-stack system I designed and architected end-to-end."

### 60-Second Version (adds differentiators)
> Add: "What makes it unique is the **deep CRM ↔ Social integration** — when a lead messages on WhatsApp, the system auto-creates a contact, scores them, and can trigger an AI Sales Agent that qualifies using BANT framework, looks up pricing from a knowledge base via **RAG (pgvector)**, and escalates high-value deals to humans. I designed a **progressive autonomy model** — AI agents start as suggestion engines and SMB owners can dial up autonomy as trust builds. The tech architecture uses **Anti-Corruption Layers** to isolate all 6 external API integrations, **BullMQ** for async processing with circuit breakers, and **cursor-based pagination** for O(1) performance at scale."

---

## 2. Key Numbers to Memorize

### Architecture Numbers
| Category | Number | Context |
|:--|:--|:--|
| DB tables | **35** | PostgreSQL with RLS |
| API endpoints | **120** | REST, grouped by module |
| UI pages/components | **194+** | React 19 + Vite SPA |
| Total codebase estimate | **62K lines** | TypeScript |
| External integrations | **6** | WA, Meta, OpenAI, Razorpay, Resend, Google |

### Performance Targets
| Metric | Target | Why this number |
|:--|:--|:--|
| API P95 | **< 300ms** | Standard for real-time CRM |
| LCP | **< 2.5s** | Google Core Web Vitals "Good" |
| DB point lookup | **< 1ms** | B-tree primary key |
| Full-text search | **< 50ms** | pg_trgm GIN index |
| Uptime SLA | **99.5%** | 3.7h downtime/month (realistic MVP) |
| MTTR | **< 30 min** | Docker auto-restart + monitoring |

### Business Numbers
| Metric | Value | Why it matters |
|:--|:--|:--|
| TAM (India SaaS) | **₹4.2B** | Market size credibility |
| Pricing | **₹499–2,499/mo** | 1/10th of Salesforce |
| COGS per user | **₹37/mo** | Unit economics viability |
| Breakeven | **Month 9** | With 80 paying orgs |
| AI cost/conversation | **₹0.18** | Cost-efficient agents |

### AI Agent Numbers
| Metric | Value |
|:--|:--|
| Agent types | **8** (Sales, Support, Onboarding, Reply, Data, Insights, Follow-Up, Routing) |
| Tools (function calling) | **17** |
| Guardrails | **8** |
| Autonomy levels | **4** (Suggestion → Full Auto) |
| Escalation triggers | **7** |

---

## 3. System Design Interview

> **Reference Docs**: [03_System_Architecture](./03_System_Architecture.md), [12_Architecture_Trade_offs](./12_Architecture_Trade_offs.md), [13_Technical_Flow_Diagrams](./13_Technical_Flow_Diagrams.md)

### Q: "Design a CRM system with WhatsApp integration"

**Framework**: Use the RESHADED framework (Requirements → Estimation → Storage → High-level → API → Detailed → Evaluation → Deployment)

**Model Answer** (5-minute walkthrough):

> **Requirements**: Multi-tenant CRM for SMBs. Core: contacts, deals (Kanban pipeline), WhatsApp messaging (bi-directional), campaign broadcasts, AI smart replies. NFRs: P95 < 300ms, 99.5% uptime, support 50 → 10K orgs.
>
> **Estimation**: 50 orgs × 1K contacts × 100 messages/day = 5M messages/month. Messages table grows ~10GB/year. 50 concurrent users at peak.
>
> **Storage**: PostgreSQL (35 tables, RLS for multi-tenancy, pgvector for AI). Redis (cache, queues, sessions). MinIO (media files).
>
> **High-level**: Modular monolith — 6 NestJS modules (Auth, CRM, Communication, Marketing, Intelligence, Platform). React 19 + Vite SPA frontend. BullMQ for async (campaigns, webhooks, AI). WebSocket for real-time.
>
> **API**: REST with JWT + RBAC. 120 endpoints. Cursor pagination. Zod validation.
>
> **Detailed design**: Walk through one flow (WhatsApp message lifecycle):
> 1. Meta webhook → HMAC verify → ACL mapper (WA format → domain)
> 2. Upsert contact (dedup via phone hash) → Create/find conversation
> 3. Store message → Fan-out: WebSocket push, AI smart-reply, automation check
>
> **Evaluation**: Why monolith? Solo dev, shared transactions, simpler ops. Evolution path: strangler fig → microservices when hitting 1K+ orgs.
>
> **Deployment**: Docker Compose on Hetzner VPS (₹1,330/month), Nginx reverse proxy, GitHub Actions CI/CD.

### Q: "Why not microservices?"

> "For a solo developer building an MVP, a **modular monolith** is the right starting point. It gives us module boundaries and clean interfaces without the operational overhead of service mesh, distributed tracing, and network serialization costs.
> 
> Specifically: (1) **Shared transactions** — when a deal is won, we update the deal, change contact status, log activity, and send a notification. In a monolith, that's one transaction. In microservices, you need sagas or outbox pattern.
> (2) **Deployment simplicity** — one Docker image vs. orchestrating 6+ services.
> (3) **Latency** — in-process function calls are sub-microsecond vs. network calls at 1-5ms.
> 
> But we designed for future extraction: each module has its own service layer, DTOs, and could be extracted as a service by putting an API gateway in front. The architecture follows the **strangler fig pattern** — we can peel off modules one at a time as scale demands."

### Q: "How do you handle multi-tenancy?"

> "We use **PostgreSQL Row-Level Security (RLS)**  — a database-enforced tenant isolation that's impossible to bypass from application code. Every table has an `org_id` column, and before each request, we set `app.current_org_id` in the PostgreSQL session. RLS policies then automatically filter all queries.
>
> This is **defense-in-depth**: even if a developer forgets a WHERE clause, the database itself prevents cross-tenant data leakage. We tested this with specific cross-tenant attack vectors: IDOR, JWT tampering, cache poisoning, search injection, file path traversal, webhook spoofing, and race conditions.
>
> Trade-off: RLS adds ~2-5% query overhead vs. plain WHERE clauses, but the security guarantee is worth it for a multi-tenant SaaS."

### Q: "Walk me through sending a WhatsApp campaign to 10,000 contacts"

> 1. **Segment resolution**: Query contacts matching segment criteria (tags, status, etc.) → Get 10K contact IDs
> 2. **Template validation**: Verify the WhatsApp template is Meta-approved, check 24h conversation window
> 3. **Batch creation**: Split into 200 batches of 50 contacts each
> 4. **Queue**: Add all 200 batches to BullMQ `campaigns` queue with rate limit: 50 messages/second (Meta's API limit)
> 5. **Worker processing**: Each batch personalizes message ({{firstName}}), calls WhatsApp Cloud API, logs send_log
> 6. **Status tracking**: Delivery receipts come back via webhooks → update send_log status (SENT → DELIVERED → READ)
> 7. **Real-time progress**: Redis HINCRBY counters for sent/delivered/failed, pushed to admin UI via WebSocket
> 8. **Cost optimization**: Use conversation windows — if customer messaged us within 24h, reply is ₹0.35 (vs ₹1.50 for business-initiated)
> 
> **Error handling**: Failed sends go to a DLQ after 3 retries. If the circuit breaker opens (5 consecutive API failures), we pause the campaign and alert the admin.

---

## 4. Backend / API Interview

> **Reference Docs**: [05_API_Design](./05_API_Design.md), [09_Integration_Architecture](./09_Integration_Architecture.md)

### Q: "How do you design your API?"

> "RESTful, resource-oriented, inspired by Stripe's API design. Key principles:
> - **Consistent naming**: `/api/v1/{resource}` (plural nouns)
> - **Standard response envelope**: `{ data, meta: { pagination }, errors }`
> - **Cursor pagination**: Base64-encoded composite cursor (createdAt + id) for O(1) performance
> - **Zod schemas**: Shared between frontend (form validation) and backend (request validation)
> - **Error codes**: Machine-readable (`CONTACT_DUPLICATE`, `RATE_LIMIT_EXCEEDED`) + human-readable message
> - **Rate limiting**: Tiered — 60/min (free) → 1,200/min (pro), sliding window in Redis"

### Q: "How do you handle authentication?"

> "Dual-token JWT system:
> - **Access token**: RS256 signed, 1 hour expiry, contains userId + orgId + role. Stateless verification.
> - **Refresh token**: HS256 signed, 7 days, stored in HttpOnly secure cookie. Includes token family ID.
> - **Token rotation**: Every refresh issues a new refresh token and invalidates the old. If a stolen token is reused, the entire family is revoked (detects replay attacks).
> - **RBAC**: 4 roles (Admin → Manager → Agent → Viewer) with 10-resource permission matrix. NestJS guards check `@Roles()` decorator on every endpoint.
> - **Password security**: bcrypt 12 rounds, breached password check via HaveIBeenPwned k-anonymity API, account lockout after 5 failed attempts."

### Q: "What's the Anti-Corruption Layer pattern?"

> "When integrating with external APIs like WhatsApp or Meta, we never let their data models leak into our domain. The ACL has 4 components:
> 1. **Client**: HTTP wrapper with retry/timeout/circuit breaker
> 2. **Mapper**: Transforms external ↔ domain objects (e.g., WhatsApp message format → our Message entity)
> 3. **DTOs**: Type-safe external data shapes (what WhatsApp sends us)
> 4. **Service**: Business logic that uses our domain model
> 
> Benefit: When Meta changes their API (which happens often), we only update the mapper — zero changes to our domain or database."

---

## 5. Frontend Interview

> **Reference Doc**: [06_Frontend_Architecture](./06_Frontend_Architecture.md)

### Q: "How do you manage state?"

> "We split state into two categories:
> - **Server state** (95% of our data): TanStack Query — handles caching, refetching, optimistic updates, and deduplication. Example: contact list is fetched once, cached for 2 minutes, and auto-refetches on window focus.
> - **Client state** (5% — UI-only): Zustand — lightweight, no boilerplate. Example: sidebar open/closed, active filters, command palette state.
> 
> Why NOT Redux? Overkill for our needs. TanStack Query eliminates the need for server-state management in Redux. Zustand is 1KB vs Redux Toolkit's 10KB+."

### Q: "How do you handle optimistic updates?"

> "Our Kanban board is the best example. When a user drags a deal to a new stage:
> 1. **Instantly** update the UI (move the card) — user sees immediate feedback
> 2. **Send** PATCH request to `/api/v1/deals/:id` with new stageId
> 3. **On success**: TanStack Query replaces optimistic data with server response
> 4. **On failure**: Rollback the card to its original position using `onError` callback that restores the previous query cache snapshot
> 
> This pattern is critical for perceived performance — the drag feels instant even on slow networks."

### Q: "How do you optimize performance?"

> "Five strategies:
> 1. **Code splitting**: Every route is lazy-loaded. Initial JS < 100KB gzip.
> 2. **Virtualization**: Contact lists and conversation lists use `@tanstack/react-virtual` — only render visible rows. 10K contacts scrolls smoothly.
> 3. **Debounced search**: ⌘K command palette debounces input by 300ms, shows cached results instantly, then fetches fresh.
> 4. **Image optimization**: `<img loading="lazy">` with vite-imagetools for responsive srcset, WebP conversion, lazy loading.
> 5. **Web Vitals monitoring**: Track LCP, INP, CLS in production. Budget: LCP < 2.5s, INP < 200ms."

---

## 6. Database Interview

> **Reference Doc**: [04_Database_Design](./04_Database_Design.md)

### Q: "Explain your indexing strategy"

> "We use 4 types of indexes strategically:
> 1. **Composite B-tree**: `(org_id, created_at DESC)` on contacts — every list query filters by org and sorts by date. Single index covers both.
> 2. **GIN trigram**: `pg_trgm` on name/email for `ILIKE '%search%'` queries — turns O(n) table scans into O(log n). Powers our ⌘K search.
> 3. **Partial indexes**: `WHERE is_deleted = false` — 95% of queries exclude deleted records, so the index is smaller and faster.
> 4. **pgvector IVFFlat**: On embedding columns for cosine similarity search — powers our RAG knowledge base.
> 
> We avoid over-indexing: each index has a write cost. We use `EXPLAIN ANALYZE` to verify indexes are actually used and add them based on query patterns, not guessing."

### Q: "How do you handle the N+1 problem?"

> "Three approaches:
> 1. **Prisma `include`**: Eagerly load relations. `findMany({ include: { company: true, tags: true } })` generates a single JOIN.
> 2. **DataLoader pattern**: For GraphQL-style access patterns, batch multiple `findUnique` calls into a single `findMany` with `WHERE id IN (...)`.
> 3. **Cursor pagination**: Instead of `OFFSET` (which scans skipped rows), we use `WHERE (created_at, id) < (cursor_date, cursor_id) ORDER BY created_at DESC LIMIT 25`. O(1) regardless of page depth."

---

## 7. AI / ML Interview

> **Reference Docs**: [18_AI_Agent_Architecture](./18_AI_Agent_Architecture.md), [09_Integration_Architecture](./09_Integration_Architecture.md)

### Q: "How does your AI agent system work?"

> "We use the **ReAct (Reasoning + Acting) pattern** with OpenAI function calling. The agent has a loop:
> 1. **Think**: LLM reasons about what to do next given the conversation context
> 2. **Act**: Calls a tool (e.g., `search_knowledge_base`, `get_pricing`, `update_contact`)
> 3. **Observe**: Gets the tool result
> 4. **Repeat** until it has enough info to respond (or hits max 8 steps)
> 
> We built a **custom framework in NestJS** instead of using LangChain — it's lighter, fully testable, and we control the execution flow. Each agent has a config: model, tools, system prompt, autonomy level, and guardrails."

### Q: "How do you prevent hallucination?"

> "Three layers:
> 1. **Grounding via RAG**: Agents always search the knowledge base before answering. The system prompt says 'Only use information from the provided context. If you don't know, say so.'
> 2. **LLM cross-verification**: After generating a response, a separate LLM call checks if any claims are unsupported by the provided context. If hallucination detected → block the response.
> 3. **Domain-specific guardrails**: Pricing can ONLY come from the pricing tool (database lookup) — the agent literally cannot make up a price. If the tool returns no results, it says 'Let me connect you with someone who can help.'"

### Q: "How do you manage AI costs?"

> "Six cost controls:
> 1. **Model routing**: GPT-4o-mini (₹0.015/1K tokens) for FAQ/support, GPT-4o (₹0.10/1K tokens) only for complex sales
> 2. **Per-org daily budget**: Default ₹50/day in Redis counter. At 80% → alert. At 100% → disable AI for org.
> 3. **Prompt caching**: Identical prompts return cached response (Redis, TTL 10min)
> 4. **Max steps limit**: Agent can't loop forever — capped at 5-8 steps
> 5. **Token budgeting**: Each agent call has a max_tokens limit (200 for suggestions, 500 for conversations)
> 6. **Result**: Average conversation costs ₹0.18 (~2,000 tokens)"

---

## 8. DevOps / SRE Interview

> **Reference Docs**: [07_Infrastructure_Design](./07_Infrastructure_Design.md), [15_NFR_SLA_Targets](./15_NFR_SLA_Targets.md)

### Q: "How do you deploy?"

> "GitHub Actions CI/CD pipeline with 9 quality gates:
> 1. Lint (ESLint) → 2. Type check (tsc) → 3. Unit tests (Vitest) → 4. Integration tests (Testcontainers) → 5. Coverage ≥ 80% → 6. npm audit → 7. Docker build → 8. Docker scan → 9. Deploy
> 
> Deployment: Build Docker image → Push to registry → SSH into VPS → Docker Compose pull → Rolling restart (zero-downtime via Nginx upstream health checks). Rollback: `docker-compose up -d --force-recreate` with previous image tag."

### Q: "How do you handle failures?"

> "Five resilience patterns:
> 1. **Retry with backoff**: Per-integration config (WA: 3 retries × 1s/2s/4s, OpenAI: 2 retries × 2s/4s)
> 2. **Circuit breaker**: Opens after 5 consecutive failures. Half-opens after 30s. Prevents cascading failures.
> 3. **Timeouts**: 10s for WA API, 30s for OpenAI (LLM is slow), 5s for internal APIs
> 4. **Fallback**: When WA API is down → queue message in BullMQ, show user 'Message queued.' When AI is down → show template replies instead.
> 5. **Dead letter queues**: After max retries, failed jobs go to DLQ for manual review via Bull Board dashboard."

---

## 9. Security Interview

> **Reference Doc**: [08_Security_Architecture](./08_Security_Architecture.md)

### Q: "How do you protect sensitive data?"

> "Five layers:
> 1. **Encryption at rest**: PII fields (name, email, phone) encrypted with AES-256-GCM before storage. Hash for lookup (SHA-256 of phone for dedup search).
> 2. **Encryption in transit**: TLS 1.3, HSTS, secure cookies
> 3. **Row-Level Security**: Database-enforced tenant isolation. Even if application code has a bug, RLS prevents cross-tenant access.
> 4. **RBAC**: 4 roles, 10 resources, permission matrix checked on every endpoint
> 5. **Security headers**: CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy — blocks XSS, clickjacking, MIME sniffing"

### Q: "Walk me through your STRIDE threat model"

> "We identified 10 threats across 6 categories:
> - **Spoofing**: Mitigated by JWT verification, webhook HMAC validation
> - **Tampering**: Mitigated by input validation (Zod), parameterized queries, CSP
> - **Repudiation**: Mitigated by audit logs on all sensitive operations
> - **Info Disclosure**: Mitigated by PII encryption, RLS, error message sanitization
> - **DoS**: Mitigated by rate limiting (3-tier: IP → org → endpoint), request size limits
> - **Elevation**: Mitigated by RBAC guards on every endpoint, JWT role verification"

---

## 10. Product Sense Interview

> **Reference Docs**: [01_BRD](./01_BRD_Business_Requirements.md), [02_PRD](./02_PRD_Product_Requirements.md)

### Q: "Why build this product?"

> "Indian SMBs have a fragmented tool problem — they use one tool for CRM (Zoho ₹800+), another for WhatsApp marketing (AiSensy ₹999+), another for social media (Buffer ₹1,500+). Total: ₹3,000+/month for a disconnected experience. ApnaStack unifies all three for ₹999/month.
> 
> **Key insight**: When a customer messages on WhatsApp, the marketing tool sees it but the CRM doesn't. When a sales rep moves a deal to 'Won', sales knows but marketing can't trigger a loyalty campaign. ApnaStack's deep integration solves this: every social interaction enriches CRM data, and every CRM event can trigger social actions."

### Q: "How do you prioritize features?"

> "MoSCoW framework across 6 modules:
> - **Must Have** (MVP): Contact CRUD, deal pipeline, WhatsApp messaging, basic campaigns
> - **Should Have** (Beta): AI smart replies, lead scoring, Instagram/FB inbox
> - **Could Have** (V2): Workflow builder, public API, PWA
> - **Won't Have** (backlog): Custom objects, marketplace, white-labeling
> 
> Prioritization criteria: (1) Will users pay for this? (2) Does it differentiate us? (3) Can a solo dev build it in one sprint?"

---

## 11. Behavioral / Leadership Interview

> **Reference Docs**: [12_Architecture_Trade_offs](./12_Architecture_Trade_offs.md), [17_RAID_Log](./17_RAID_Log.md)

### Q: "Tell me about a difficult technical decision"

> **STAR Format**:
> - **Situation**: Building a multi-tenant SaaS where data isolation is critical — a single WHERE clause bug could expose one company's data to another.
> - **Task**: Choose between application-level tenant filtering (WHERE org_id = ?) vs. PostgreSQL Row-Level Security.
> - **Action**: I researched both approaches, built proof-of-concepts measuring the performance impact (RLS adds ~2-5% overhead), and evaluated the security implications. I also tested 7 cross-tenant attack vectors against both approaches.
> - **Result**: Chose RLS because the security guarantee at database level outweighs the marginal performance cost. In the application-level approach, I found 2 out of 7 attack vectors could succeed if a developer made a mistake. With RLS, zero could succeed. This decision became ADR-08 in our architecture documentation.

### Q: "How do you handle scope creep?"

> "I maintain a strict RAID log with explicit scope boundaries:
> 1. Every feature request gets a 'Phase X' label — Phase 1 is MVP, anything else is future
> 2. Sprint scope is capped at 8 story points (2 weeks). Non-negotiable.
> 3. I ask: 'Does this help us validate product-market fit?' If no → it's Phase 2+.
> 4. I document the 'Phase 2' decision in the RAID log with rationale, so I don't forget it."

### Q: "What would you do differently?"

> "Three things I'd change:
> 1. **Start with integration tests over unit tests** — our most critical bugs were in the boundaries between modules (webhook processing, cache invalidation), not in isolated functions.
> 2. **Use Drizzle ORM instead of Prisma** — Prisma's generated client is heavy (~7MB), and raw SQL is sometimes needed for complex aggregations. Drizzle gives SQL-like DX with full TypeScript safety.
> 3. **Design the event catalog first** — we added domain events incrementally, but a complete event catalog from day 1 would have made the automation engine much cleaner."

---

## 12. Quick-Fire Answers

### One-Line Answers for Common Questions

| Question | Answer |
|:--|:--|
| Why TypeScript? | Type safety prevents bugs at scale, shared types between frontend and backend |
| Why PostgreSQL over MongoDB? | ACID transactions, RLS for multi-tenancy, JSONB for flexibility, pgvector for AI — one DB does it all |
| Why NestJS over Express? | Modular architecture, dependency injection, decorators for guards/pipes — enterprise patterns for maintainability |
| Why React + Vite? | SPA ideal for logged-in CRM (no SSR needed), Vite HMR <50ms, static CDN deploy, no hydration issues with DnD/ReactFlow, clean separation from NestJS backend |
| Why BullMQ over RabbitMQ? | Already using Redis, simpler ops, great dashboard (Bull Board), built-in rate limiting |
| Why Hetzner over AWS? | 70% cheaper ($7/mo vs $24/mo for equivalent), predictable billing, no surprise costs |
| Why cursor over offset pagination? | O(1) vs O(n), no duplicate/skip issues with real-time data, works at any scale |
| Why shadcn/ui? | Own the code (copy-paste), Radix accessibility, fully customizable, no heavy dependency |
| Why monorepo? | Shared TypeScript types, atomic commits, single CI pipeline, consistent tooling |
| Why RLS? | Database-enforced tenant isolation — impossible to bypass, even with application bugs |
| How do you test? | 310 tests: 200 unit (Vitest) + 100 integration (Testcontainers) + 10 E2E (Playwright) |
| How do you CI/CD? | GitHub Actions: lint → type → test → coverage → audit → build → deploy. 9 gates. |
| WebSocket or SSE? | WebSocket (Socket.io) — bidirectional needed for typing indicators and presence |

### Tech Decisions as "Because" Statements

> **"We chose X because Y, and the trade-off was Z"**

- "We chose a **modular monolith** because a solo developer can't operate microservices effectively, and the trade-off is we'll need to extract services later at scale."
- "We chose **RLS** because a single data leak would destroy user trust, and the trade-off is a ~3% query overhead."
- "We chose **cursor pagination** because our contact lists update in real-time and offset would cause duplicates/skips, and the trade-off is slightly more complex frontend state management."
- "We chose **GPT-4o-mini as default** because it's 20x cheaper than GPT-4o with 90% of the quality for FAQ/support tasks, and the trade-off is less nuanced reasoning for complex sales conversations."
- "We chose **custom agent framework** because LangChain changes too fast and adds 15+ dependencies, and the trade-off is we build the orchestration ourselves (~500 lines vs importing a library)."

---

## 📎 Document Quick Reference

| Interview Type | Must Read | Skim |
|:--|:--|:--|
| **System Design** | 03 Architecture, 12 Trade-offs, 13 Flow Diagrams | 04 Database, 14 Data Flow |
| **Backend** | 05 API, 09 Integration, 04 Database | 08 Security |
| **Frontend** | 06 Frontend, 13 Flow Diagrams | 15 NFR (Web Vitals) |
| **AI / LLM** | 18 AI Agents, 09 Integration (OpenAI section) | 14 Data Flow (RAG pipeline) |
| **DevOps** | 07 Infrastructure, 10 Testing, 15 NFR | 11 Cost |
| **Security** | 08 Security | 04 Database (RLS), 17 RAID |
| **Product** | 01 BRD, 02 PRD | 11 Cost, 16 Domain Model |
| **Behavioral** | 12 Trade-offs, 17 RAID | All (demonstrates ownership) |

---

> **Pro Tip**: For any "walk me through" question, pick a flow from Doc 13 (Technical Flow Diagrams) and trace each arrow while explaining the *why* behind each decision.  
> **Pro Tip 2**: End every answer with a trade-off: "The alternative was X, but we chose Y because Z." This signals senior engineering maturity.
