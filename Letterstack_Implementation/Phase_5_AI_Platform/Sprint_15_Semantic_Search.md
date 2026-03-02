# Sprint 15: Semantic Search + Post Embeddings

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 5 — AI Platform | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Build pgvector-powered semantic search across all posts for readers and creators.
> **Prerequisites**: Sprint 12 (Vercel AI SDK in place), pgvector extension enabled on PostgreSQL
> **Model Split**: ~20% Opus / ~80% Sonnet (embeddings are API calls, not heavy reasoning)

---

## Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| Post model | `prisma/schema.prisma` | title, content, description fields exist |
| lib/ai.ts (post Sprint 12) | `lib/ai.ts` | Vercel AI SDK wired |
| Search | any file | NOT BUILT — only standard DB text search if any |
| pgvector | `prisma/schema.prisma` | NOT enabled |
| PostEmbedding | `prisma/schema.prisma` | NOT BUILT |

### Sprint 15 Task Classification
```
SKIP:
  - Post schema (exists)
  - AI SDK integration (done Sprint 12)

BUILD (all new):
  - pgvector extension + PostEmbedding model
  - Embedding generation pipeline
  - Semantic search API
  - Search UI component
```

---

## Sprint Checklist

### Day 1 — pgvector Setup

- [ ] **T1.1** 🟢 Enable pgvector extension in PostgreSQL:
  ```sql
  CREATE EXTENSION IF NOT EXISTS vector;
  ```
  Add to a Prisma migration SQL file manually.
- [ ] **T1.2** 🔴 Add `PostEmbedding` model to `prisma/schema.prisma`:
  ```
  model PostEmbedding {
    id        String   @id @default(cuid())
    postId    String   @unique
    post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
    embedding Unsupported("vector(1536)")
    model     String   @default("text-embedding-3-small")
    createdAt DateTime @default(now())
    updatedAt DateTime @updatedAt
  }
  ```
- [ ] **T1.3** 🟢 Run `npx prisma migrate dev --name sprint15-embeddings`
- [ ] **T1.4** 🟢 Add vector index: `CREATE INDEX ON "PostEmbedding" USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);`

### Day 2 — Embedding Generation

- [ ] **T2.1** 🟢 Create `lib/services/embeddings.ts`:
  - `generateEmbedding(text: string): Promise<number[]>` — calls OpenAI text-embedding-3-small
  - `upsertPostEmbedding(postId: string): Promise<void>` — combines title + description + first 500 chars of content
- [ ] **T2.2** 🟢 Create `lib/jobs/generate-embeddings.ts` BullMQ job:
  - Triggered when post is PUBLISHED
  - Also: backfill job to embed all existing published posts
- [ ] **T2.3** 🟢 Wire embedding job to post publish API route
- [ ] **T2.4** 🟢 Create `POST /api/posts/embeddings/backfill` (admin-only, one-time use)

### Day 3 — Semantic Search API

- [ ] **T3.1** 🔴 Create `GET /api/search?q=...&mode=semantic|text|hybrid`:
  - text mode: standard Prisma contains search (fallback)
  - semantic mode: embed query  cosine similarity search via raw SQL
  - hybrid mode: merge both result sets, deduplicate
- [ ] **T3.2** 🟢 Raw SQL for semantic search:
  ```sql
  SELECT p.id, p.title, 1 - (pe.embedding <=> $1::vector) AS similarity
  FROM "Post" p
  JOIN "PostEmbedding" pe ON pe."postId" = p.id
  WHERE p.published = true
  ORDER BY similarity DESC
  LIMIT 10;
  ```
- [ ] **T3.3** 🟢 Cache search results in Redis (TTL: 5 minutes, key: `search:{query_hash}`)
- [ ] **T3.4** 🔴 Rate limit search to 30/min per IP

### Day 4 — Search UI Component

- [ ] **T4.1** 🟢 Create `components/semantic-search.tsx`:
  - Command palette style (Cmd+K or search icon)
  - Debounced input (300ms)
  - Shows results with title, publication name, excerpt
  - Semantic mode indicator ("AI Search" badge)
- [ ] **T4.2** 🟢 Add semantic search to dashboard header
- [ ] **T4.3** 🟢 Add semantic search to explore/discover page
- [ ] **T4.4** 🟢 Track search queries (anonymous) for analytics

### Day 5 — Cleanup + Performance

- [ ] **T5.1** 🟢 Test embedding search latency (target: <200ms p95)
- [ ] **T5.2** 🟢 Add `?pub=...` filter to scope search to one publication
- [ ] **T5.3** 🟢 Handle posts with no embedding gracefully (fallback to text search)
- [ ] **T5.4** 🟢 Run `npm run build` — zero TypeScript errors

---

## Files to Create / Modify

### Create
- `lib/services/embeddings.ts`
- `lib/jobs/generate-embeddings.ts`
- `app/api/search/route.ts`
- `app/api/posts/embeddings/backfill/route.ts`
- `components/semantic-search.tsx`
- `prisma/migrations/[timestamp]_sprint15_embeddings/migration.sql` (custom SQL for vector extension + index)

### Modify
- `prisma/schema.prisma` — Add PostEmbedding model
- Post publish API route — Wire embedding job trigger
- Dashboard header — Add semantic search

---


## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| PostEmbedding schema + pgvector (T1.2) | 🔴 Opus | Architecture — vector DB schema + index strategy |
| Hybrid search API design (T3.1) | 🔴 Opus | Complex multi-mode search with result merging |
| Search rate limiting (T3.4) | 🔴 Opus | Security — IP-based rate limit to prevent abuse |
| pgvector extension setup (T1.1, T1.3–T1.4) | 🟢 Sonnet | SQL commands + migration — documented patterns |
| Embedding generation service + job (T2.1–T2.4) | 🟢 Sonnet | API call wrapper + BullMQ job |
| Search UI component (T4.1–T4.4) | 🟢 Sonnet | Command palette UI — well-documented pattern |
| Performance testing + cleanup (T5.1–T5.4) | 🟢 Sonnet | Testing + fallback logic |

---

## Definition of Done

- [ ] All published posts have embeddings
- [ ] Semantic search returns relevant results in <200ms
- [ ] Search UI shows results as user types
- [ ] Embedding auto-generates when new post publishes
- [ ] `npm run build` — zero TypeScript errors
