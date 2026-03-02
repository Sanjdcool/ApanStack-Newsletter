# 19 — Interview Preparation Guide

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: SELF (Interview Preparation)  
> **Status**: Complete  
> **Purpose**: Quick reference for technical & behavioral interviews

---

## Table of Contents

1. [Elevator Pitches](#1-elevator-pitches)
2. [Key Numbers](#2-key-numbers)
3. [System Design Q&A](#3-system-design-qa)
4. [Backend Q&A](#4-backend-qa)
5. [Frontend Q&A](#5-frontend-qa)
6. [Database Q&A](#6-database-qa)
7. [AI & ML Q&A](#7-ai--ml-qa)
8. [DevOps & Infrastructure Q&A](#8-devops--infrastructure-qa)
9. [Security Q&A](#9-security-qa)
10. [Product & Business Q&A](#10-product--business-qa)
11. [Behavioral Q&A (STAR Format)](#11-behavioral-qa-star-format)
12. [Cross-References](#12-cross-references)

---

## 1. Elevator Pitches

### 30-Second Pitch
> "Letterstack is a full-stack newsletter platform I built with Next.js 15, PostgreSQL, and AI-powered writing tools. Creators can publish newsletters, grow subscribers, run email campaigns, offer mentorship, and monetize with Stripe and Razorpay. It has 47 database models, 65 API routes, 13 feature modules, and an AI writing assistant with multi-provider support and Bring-Your-Own-Key architecture."

### 2-Minute Pitch
> "I designed and built Letterstack — a modern newsletter-as-a-service platform — from scratch. The tech stack is Next.js 15 with React Server Components, TypeScript strict mode, PostgreSQL 16 with Prisma ORM (47 models, 33 enums), and a BullMQ worker for background email campaigns via Resend.
>
> Key architectural decisions include a monolithic architecture optimized for solo developer velocity, React Server Components by default for performance, dual payment gateways (Stripe for global, Razorpay for India), and a multi-provider AI abstraction layer supporting OpenAI, Gemini, and Azure OpenAI with a BYOK system where users bring their own API keys.
>
> The platform has 13 feature modules covering publications, posts, subscribers, email campaigns, mentorship, challenges, AI writing, analytics, and monetization. I self-host on a VPS with Docker Compose at $10-24/month, which breaks even at just 12 paid users. The codebase is about 45,000 lines of TypeScript across 57 pages and 65 API routes."

### 5-Minute Pitch (Add to 2-Minute)
> "Let me talk about some interesting engineering challenges. First, the AI writing assistant — I built an abstraction layer that routes to different LLM providers based on user configuration. The BYOK system stores API keys encrypted with AES-256-GCM and decrypts them only at call time. Each user gets a style profile learned from their published posts, so AI-generated text matches their voice.
>
> For email campaigns, I use BullMQ with Redis for reliable background job processing. The worker processes subscriber batches of 50 with exponential backoff retries and dead letter queues. Campaign delivery events (opens, bounces, complaints) come back via Resend webhooks and update subscriber status.
>
> The payment architecture handles both Stripe (global) and Razorpay (India domestic at lower fees). Both use webhook-driven verification — the system never trusts client-side payment confirmation. Webhooks are signature-verified before processing.
>
> For security, I've mitigated all OWASP Top 10 risks — bcrypt for passwords, AES-256 for sensitive tokens, Zod validation at all API boundaries, CSRF protection, and rate limiting. I did a full STRIDE threat model identifying 16 threats with mitigations.
>
> If I were to evolve this, I'd add connection pooling at 10K users, move to managed PostgreSQL, and add a Redis caching layer. Eventually, microservice extraction would make sense for the email campaign worker."

---

## 2. Key Numbers

| Metric | Value |
|:--|:--|
| **Database models** | 47 |
| **Database enums** | 33 |
| **API routes** | 65 |
| **API handlers** | 122 |
| **Pages** | 57 |
| **Components** | 44 |
| **Feature modules** | 13 |
| **Sprints** | 24 |
| **Lines of code** | ~45,000 |
| **Tech stack** | Next.js 15 + React 19 + TS 5.7 + PostgreSQL 16 + Prisma 6.1 |
| **Monthly infra cost** | $10-24 (MVP), $60-80 (Growth) |
| **Break-even** | ~12 paid users |
| **Pricing** | FREE / ₹499 STARTER / ₹999 PRO |
| **Payment gateways** | 2 (Stripe + Razorpay) |
| **AI providers** | 3 (OpenAI, Gemini, Azure OpenAI) |
| **External integrations** | 9 (OpenAI, Gemini, Azure, Resend, Stripe, Razorpay, Supabase, Google OAuth, GitHub OAuth) |

---

## 3. System Design Q&A

### "Walk me through the architecture"

> Letterstack is a Next.js 15 monolith using the App Router with React Server Components. The architecture follows a modular monolith pattern — 13 feature modules in a single codebase, sharing one PostgreSQL database with 47 Prisma models.
>
> **Data layer**: PostgreSQL 16 via Prisma ORM. ACID transactions for payments and critical operations.  
> **API layer**: 65 Next.js API routes with Zod validation, JWT auth via NextAuth v5.  
> **Rendering**: RSC by default; client components only for interactivity (forms, editors, real-time UI).  
> **Background jobs**: BullMQ + Redis for email campaigns and async work.  
> **External services**: Resend (email), Stripe + Razorpay (payments), Supabase (storage), OpenAI (AI).  
> **Deployment**: Docker multi-stage build (~120MB image), Docker Compose on a VPS.

### "Why monolith instead of microservices?"

> Solo developer — microservices would add 10x operational overhead with no benefit at this scale. A monolith gives me: one deploy, one DB, shared types, simpler debugging, and faster iterations. The module boundaries are clean enough that I can extract services later if a specific module needs independent scaling. The first candidate would be the email campaign worker.

### "How would you scale to 100K users?"

> **Phase 1 (now)**: Single VPS, Docker Compose — handles ~1K users.  
> **Phase 2**: Move PostgreSQL to managed service (Supabase/Neon); add PgBouncer for connection pooling.  
> **Phase 3**: Add second app instance + nginx load balancer; separate worker container.  
> **Phase 4**: Kubernetes with HPA; managed Redis cluster; read replicas for DB.  
> **Phase 5**: CDN edge caching, dedicated search (Meilisearch), multi-region.  
>
> Each phase is triggered by specific metrics (CPU > 80%, DB connections > 50, etc.), not preemptively.

### "What happens when your server goes down?"

> Docker restart policy (`unless-stopped`) handles process crashes. For VPS failure: restore from latest pg_dump backup (daily, RPO < 24h) on a new VPS, pull Docker images, run `docker compose up`. RTO < 1 hour. Queue jobs in Redis are lost but campaigns can be re-sent.

---

## 4. Backend Q&A

### "How do you handle authentication?"

> NextAuth v5 with three providers: Google OAuth, GitHub OAuth, and credentials (email/password). Passwords are hashed with bcrypt (cost factor 12). Sessions use JWT strategy — stateless, no DB lookup per request. 24-hour expiry with automatic refresh.

### "How do you handle authorization?"

> Three levels: (1) Authentication middleware in `middleware.ts` protecting all `/dashboard/*`, `/api/*` routes; (2) RBAC — subscription tiers (FREE/STARTER/PRO) gate features at API level; (3) Resource ownership checks — users can only edit their own posts/publications.

### "Explain your API design"

> 65 RESTful API routes in `/app/api/` organized by module. Consistent patterns: Zod validation on input, auth check via `getSession()`, try/catch with typed error responses, pagination on list endpoints. Every write operation is a POST/PATCH/DELETE with the resource ID in the URL path.

### "How does the email campaign system work?"

> Creator creates a campaign linked to a published post, selects audience filters. On send, the API adds a job to BullMQ (Redis). The worker process picks it up, batches subscribers into groups of 50, and sends via Resend API with retry logic (3 attempts, exponential backoff). Delivery events come back via Resend webhooks to update email event records. Failed jobs go to a dead letter queue.

---

## 5. Frontend Q&A

### "Why React Server Components?"

> RSC sends zero JavaScript for server-rendered content. For a content-heavy platform, most pages (post lists, profiles, public pages) need no client-side interactivity. This cuts initial JS bundle significantly, improving FCP and LCP. We use `"use client"` only for interactive elements: Tiptap editor, form submissions, modals, and real-time dashboards.

### "How is the rich text editor built?"

> Tiptap (built on ProseMirror) with custom extensions for image upload, link preview, and placeholder. Content is stored as HTML in PostgreSQL. The editor supports slash commands, inline formatting, image drag-and-drop to Supabase, and AI writing actions via toolbar buttons. Autosave runs every 30 seconds.

### "How do you manage state?"

> Minimal state management: RSC eliminates need for global state libraries. Server fetches data directly in components. Client components use React `useState`/`useReducer` for local form state. URL search params for filter/pagination state. No Redux, no Zustand — intentionally avoided for simplicity.

---

## 6. Database Q&A

### "Why PostgreSQL over MongoDB?"

> The data is highly relational — 47 tables with complex relationships (users → publications → posts → subscribers → campaigns → email events). ACID transactions are critical for payments. PostgreSQL handles all our needs: full-text search, JSON columns for flexible data, and Prisma provides excellent TypeScript integration.

### "Walk me through the data model"

> 7 bounded contexts: Identity (User, Account, Session), Content (Publication, Post, Category), Distribution (Subscriber, Campaign, EmailEvent), Engagement (Like, Comment, Bookmark, Challenge), Monetization (Order, SubscriptionTier), Learning (MentorProfile, Booking, Review), Intelligence (AIWritingAction, StyleProfile, UserAIProvider). 47 models total with 33 enums.

### "How do you handle migrations?"

> Prisma migration system. Schema changes go in `prisma/schema.prisma`, then `npx prisma migrate dev` generates SQL migration files. Production uses `npx prisma migrate deploy` in CI/CD. Migrations are version controlled in git. Rollback by reverting migration and applying previous state.

### "How do you handle N+1 queries?"

> Prisma's `include` and `select` for eager loading related data. For complex queries, I use `$queryRaw` with JOINs. Pagination everywhere (cursor-based for infinite scroll, offset-based for admin tables). Performance-critical queries have direct indexes defined in schema.

---

## 7. AI & ML Q&A

### "How does the AI writing assistant work?"

> Provider abstraction layer in `lib/ai.ts`. Actions (expand, shorten, rewrite, headlines) build prompts using the user's style profile + selected text. The request goes to the resolved provider (OpenAI by default, or user's BYOK key). Output is returned to the Tiptap editor for insertion. Usage is logged and credits are decremented.

### "What is BYOK and why?"

> Bring Your Own Key — users can provide their own OpenAI/Gemini/Azure API keys. The key is encrypted with AES-256-GCM and stored in the DB. It's decrypted only at call time. Benefits: (1) reduces platform AI costs by 50-80%, (2) power users get unlimited AI calls, (3) users maintain data control.

### "How do you handle AI costs?"

> Three mechanisms: (1) Credit budgets per subscription tier (5/50/unlimited), (2) BYOK offloads costs to users, (3) Model routing — simpler tasks use GPT-3.5 Turbo (10x cheaper), complex tasks use GPT-4. Every call is logged with token counts and cost.

---

## 8. DevOps & Infrastructure Q&A

### "Describe your deployment pipeline"

> GitHub Actions: lint → TypeScript check → unit tests (Vitest) → integration tests (Docker PostgreSQL) → build Docker image → push to registry → SSH deploy to VPS → Docker Compose pull + restart. Rolling update strategy. Rollback by reverting to previous image tag.

### "Why Docker and not Vercel?"

> Cost: $10-24/mo on VPS vs $50-100+/mo on Vercel for our use case (background workers, PostgreSQL, Redis). Full control over infrastructure. No cold starts. Predictable pricing. The trade-off is manual DevOps, which is acceptable for a solo developer who understands the stack.

### "How do you handle monitoring?"

> `/api/health` endpoint checks app + DB + Redis connectivity every 60 seconds. Docker healthchecks restart unhealthy containers. Structured logging (JSON) for production. Future: Grafana + Prometheus stack at growth stage.

---

## 9. Security Q&A

### "How do you handle security?"

> Defense in depth: (1) Authentication — NextAuth v5 with JWT sessions, bcrypt passwords, OAuth; (2) Authorization — RBAC with subscription tiers; (3) Input validation — Zod at every API boundary; (4) Encryption — bcrypt for passwords, AES-256 for API keys, TLS 1.3 in transit; (5) Headers — HSTS, CSP, X-Frame-Options; (6) Webhooks — signature verification on every inbound webhook; (7) Rate limiting — per-IP and per-user.

### "Walk me through your OWASP mitigations"

> A01 Broken Access Control — middleware auth + resource ownership checks. A02 Crypto Failures — bcrypt + AES-256 + TLS 1.3. A03 Injection — Prisma parameterized queries + Zod validation. A04 Insecure Design — STRIDE threat model with 16 threats mitigated. A05 Misconfiguration — security headers, Docker non-root user. A06 Vulnerable Components — npm audit in CI. A07 Auth Failures — account lockout, rate limiting. A08 Integrity — webhook signature verification, CSP headers. A09 Logging — structured logging for security events. A10 SSRF — no user-controllable URLs to internal services.

### "How do you handle payment security?"

> Never trust client-side payment confirmation. Both Stripe and Razorpay use webhook-driven flows with cryptographic signature verification. Stripe uses `webhooks.constructEvent()`, Razorpay uses HMAC-SHA256. Payment state is only updated after webhook verification. No card data ever touches our servers — it's all handled by the payment provider's checkout pages.

---

## 10. Product & Business Q&A

### "Why did you build this?"

> Newsletter platforms like Substack take 10% of revenue and offer limited customization. I wanted to build a platform where Indian creators can monetize at lower costs (Razorpay at 2% vs Stripe's 2.9%+), with AI-powered writing tools that match their personal style, and full ownership of their subscriber list.

### "What's your monetization strategy?"

> Freemium SaaS: FREE tier (1 pub, 5 posts/mo) → STARTER at ₹499/mo (3 pubs, 30 posts) → PRO at ₹999/mo (unlimited). Additional revenue from platform fees on mentorship bookings (10-15%) and digital product sales (5-10%). Break-even at ~12 paid users with $82/mo fixed costs.

### "What's your competitive advantage?"

> (1) AI writing assistant with style profiles — competitors don't match your voice. (2) Dual payment gateway — first newsletter platform optimized for India. (3) BYOK AI — power users bring their own keys for unlimited AI. (4) All-in-one — newsletter + mentorship + challenges + monetization in one platform. (5) Self-hosted at fraction of PaaS cost.

### "What trade-offs did you make?"

> Speed over perfection (monolith over microservices), cost over convenience (VPS over PaaS), simplicity over flexibility (PostgreSQL full-text over Elasticsearch), developer velocity over comprehensive testing (building features first, adding test coverage incrementally). Each trade-off has a clear migration path when the constraint changes.

---

## 11. Behavioral Q&A (STAR Format)

### "Tell me about a complex technical challenge"

> **Situation**: Needed to support multiple AI providers with encrypted API keys for the BYOK feature.  
> **Task**: Design a provider-agnostic AI layer that handles key encryption, provider routing, and cost tracking.  
> **Action**: Built an abstraction layer with a provider interface, AES-256-GCM encryption for stored keys, a credit budget system per subscription tier, and comprehensive logging.  
> **Result**: Users can now use their own OpenAI/Gemini/Azure keys. Platform AI costs reduced by estimated 50-80% once BYOK users onboard. The same abstraction makes adding new providers (Anthropic, Mistral) a one-day task.

### "Tell me about a time you had to make a difficult architectural decision"

> **Situation**: 47 database models with 13 feature modules — monolith or microservices?  
> **Task**: Choose an architecture that a solo developer can build and maintain.  
> **Action**: Analyzed: development velocity, operational overhead, deployment complexity, and scaling needs. Chose a modular monolith with clear directory boundaries. Documented the migration path to microservices for when specific modules need independent scaling.  
> **Result**: Shipped features 3x faster than estimated. Module boundaries are clean. First service to extract (email worker) is already identified.

### "Describe a situation where you had to debug a production issue"

> **Situation**: After upgrading NextAuth from v4 to v5 beta, 36 files had broken `auth()` imports causing build failures.  
> **Task**: Fix all 36 files and ensure the auth pattern was consistent across the codebase.  
> **Action**: Wrote a PowerShell batch script to replace `await auth()` with `await getSession()` across all affected files, then added the correct import to 24 files that needed it. Verified with a full build.  
> **Result**: Build succeeded. Added the issue to the RAID log and locked the NextAuth version to prevent similar breaks. Created a consistent auth pattern documented for future development.

### "Tell me about scope management"

> **Situation**: Original plan included a Jobs Board feature (3 models, 5 enums, 10 API routes).  
> **Task**: Evaluate whether to keep it given timeline constraints.  
> **Action**: Analyzed: the feature added complexity without being core to the newsletter value proposition. Removed it from all 6 planning documents (54+ edits), renumbered 24 sprints from 26, and updated all stats (50→47 models, 38→33 enums, 74→65 routes).  
> **Result**: Sharper product focus, 2 fewer sprints, and cleaner architecture. The feature can be added as a Phase 2 module if market demand emerges.

---

## 12. Cross-References

| Document | Prep Focus |
|:--|:--|
| **02 PRD** | Feature details for product questions |
| **03 System Architecture** | C4 diagrams for system design whiteboarding |
| **04 Database Design** | Schema for database interview questions |
| **08 Security Architecture** | OWASP + STRIDE for security questions |
| **11 Cost Estimation** | Numbers for business/product questions |
| **12 Architecture Trade-offs** | Decision rationale for architecture questions |
| **17 RAID Log** | Risk/issues for behavioral questions |

---

*Generated: 2026-02-24 | Letterstack v0.1.0 | Complete Interview Preparation Reference*
