# Knowledge Graph Implementation - Phase 1

> **MVP with Neo4j AuraDB Free Tier**
> 
> *Tag-based Nodes & Relations | 200K Node Limit | Zero Infrastructure Cost*

---

## Overview

| Aspect | Details |
|--------|---------|
| **Database** | Neo4j AuraDB Free (200K nodes, 50K relationships) |
| **Focus** | Tag-based concept nodes with simple relations |
| **Timeline** | 6-8 weeks |
| **Cost** | $0/month (free tier) |
| **Goal** | Validate knowledge graph value proposition |

> [!NOTE]
> Phase 1 is designed to prove market fit with minimal investment. We'll use tags as the primary node type, creating a lightweight knowledge graph that connects content through shared concepts.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                    PHASE 1 ARCHITECTURE                             │
├─────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌─────────────┐         ┌─────────────────┐                        │
│  │   Next.js   │◄───────►│   PostgreSQL    │ (Primary Data)         │
│  │   Frontend  │         │   (Existing)    │                        │
│  └──────┬──────┘         └─────────────────┘                        │
│         │                                                            │
│         │ Graph Queries                                              │
│         ▼                                                            │
│  ┌─────────────────┐     ┌─────────────────┐                        │
│  │  Neo4j Driver   │◄───►│  Neo4j AuraDB   │ (Graph Data)           │
│  │   (npm)         │     │  FREE TIER      │                        │
│  └─────────────────┘     │  - 200K nodes   │                        │
│                          │  - 50K edges    │                        │
│                          └─────────────────┘                        │
│                                                                      │
└─────────────────────────────────────────────────────────────────────┘
```

### Node Types (Phase 1)

| Node Type | Description | Estimated Count |
|-----------|-------------|-----------------|
| `:Tag` | Content tags/topics (e.g., "AI", "Startup") | ~500-2,000 |
| `:Post` | Reference to newsletter posts | ~10,000-50,000 |
| `:Publication` | Reference to publications | ~1,000-5,000 |
| `:User` | Reader profiles (optional) | ~50,000-100,000 |

### Relationship Types (Phase 1)

| Relationship | From → To | Description |
|--------------|-----------|-------------|
| `HAS_TAG` | Post → Tag | Post is tagged with concept |
| `RELATED_TO` | Tag → Tag | Tags that frequently co-occur |
| `FOLLOWS` | User → Tag | User interested in topic |
| `READS` | User → Post | Reading history (optional) |

---

## Neo4j AuraDB Free Setup

### Step 1: Create AuraDB Instance

1. Go to [console.neo4j.io](https://console.neo4j.io)
2. Sign up with Google/GitHub
3. Click **"Create a Free Instance"**
4. Select **AuraDB Free** tier
5. Choose region closest to Azure deployment
6. Save connection credentials securely

### Step 2: Environment Variables

```env
# .env.local
NEO4J_URI=neo4j+s://xxxxxxxx.databases.neo4j.io
NEO4J_USER=neo4j
NEO4J_PASSWORD=your-password-here
```

### Step 3: Install Neo4j Driver

```bash
npm install neo4j-driver
```

---

## Technical Implementation

### 1. Neo4j Service Layer

```typescript
// lib/neo4j.ts

import neo4j, { Driver, Session } from 'neo4j-driver';

let driver: Driver | null = null;

export function getDriver(): Driver {
  if (!driver) {
    driver = neo4j.driver(
      process.env.NEO4J_URI!,
      neo4j.auth.basic(
        process.env.NEO4J_USER!,
        process.env.NEO4J_PASSWORD!
      )
    );
  }
  return driver;
}

export async function runQuery<T>(
  query: string,
  params: Record<string, unknown> = {}
): Promise<T[]> {
  const session: Session = getDriver().session();
  try {
    const result = await session.run(query, params);
    return result.records.map(record => record.toObject() as T);
  } finally {
    await session.close();
  }
}
```

### 2. Prisma Schema Updates

```prisma
// prisma/schema.prisma - Add to Post model

model Post {
  // ... existing fields ...
  
  // New: Tags for knowledge graph
  tags            String[]  @default([])
  
  // Track if synced to Neo4j
  graphSyncedAt   DateTime?
}
```

### 3. Graph Sync Service

```typescript
// lib/graph-sync.ts

import { runQuery } from './neo4j';
import prisma from './prisma';

export async function syncPostToGraph(postId: string) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: { publication: true }
  });
  
  if (!post || !post.tags.length) return;

  // Create/merge post node and tag relationships
  await runQuery(`
    // Merge publication node
    MERGE (pub:Publication {id: $pubId})
    SET pub.name = $pubName, pub.slug = $pubSlug
    
    // Merge post node
    MERGE (post:Post {id: $postId})
    SET post.title = $title, post.slug = $slug
    
    // Connect post to publication
    MERGE (post)-[:BELONGS_TO]->(pub)
    
    // Create tags and relationships
    WITH post
    UNWIND $tags AS tagName
    MERGE (tag:Tag {name: tagName})
    MERGE (post)-[:HAS_TAG]->(tag)
    
    RETURN post
  `, {
    pubId: post.publicationId,
    pubName: post.publication.name,
    pubSlug: post.publication.slug,
    postId: post.id,
    title: post.title,
    slug: post.slug,
    tags: post.tags
  });

  // Update sync timestamp
  await prisma.post.update({
    where: { id: postId },
    data: { graphSyncedAt: new Date() }
  });
}

export async function createTagRelations() {
  // Auto-detect related tags based on co-occurrence
  await runQuery(`
    MATCH (t1:Tag)<-[:HAS_TAG]-(p:Post)-[:HAS_TAG]->(t2:Tag)
    WHERE t1 <> t2
    WITH t1, t2, count(p) AS cooccurrences
    WHERE cooccurrences > 3
    MERGE (t1)-[r:RELATED_TO]-(t2)
    SET r.weight = cooccurrences
  `);
}
```

### 4. Graph Query API

```typescript
// app/api/graph/related-posts/route.ts

import { NextResponse } from 'next/server';
import { runQuery } from '@/lib/neo4j';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const postId = searchParams.get('postId');

  if (!postId) {
    return NextResponse.json({ error: 'postId required' }, { status: 400 });
  }

  const results = await runQuery<{ relatedId: string; score: number }>(`
    MATCH (p:Post {id: $postId})-[:HAS_TAG]->(t:Tag)<-[:HAS_TAG]-(related:Post)
    WHERE related.id <> $postId
    WITH related, count(t) AS sharedTags
    ORDER BY sharedTags DESC
    LIMIT 5
    RETURN related.id AS relatedId, sharedTags AS score
  `, { postId });

  return NextResponse.json({ relatedPosts: results });
}
```

```typescript
// app/api/graph/explore-tag/route.ts

import { NextResponse } from 'next/server';
import { runQuery } from '@/lib/neo4j';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tagName = searchParams.get('tag');

  const results = await runQuery(`
    MATCH (t:Tag {name: $tagName})
    OPTIONAL MATCH (t)<-[:HAS_TAG]-(p:Post)
    OPTIONAL MATCH (t)-[:RELATED_TO]-(related:Tag)
    RETURN t.name AS tag,
           collect(DISTINCT p.id)[0..10] AS posts,
           collect(DISTINCT related.name)[0..10] AS relatedTags
  `, { tagName });

  return NextResponse.json(results[0] || {});
}
```

---

## UI Components

### 1. Related Posts Widget

```tsx
// components/related-posts.tsx

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface RelatedPost {
  id: string;
  title: string;
  slug: string;
  publicationSlug: string;
}

export function RelatedPosts({ postId }: { postId: string }) {
  const [posts, setPosts] = useState<RelatedPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/graph/related-posts?postId=${postId}`)
      .then(res => res.json())
      .then(async ({ relatedPosts }) => {
        // Fetch post details from PostgreSQL
        const details = await fetch('/api/posts/batch', {
          method: 'POST',
          body: JSON.stringify({ ids: relatedPosts.map(p => p.relatedId) })
        }).then(r => r.json());
        setPosts(details);
      })
      .finally(() => setLoading(false));
  }, [postId]);

  if (loading) return <div>Loading related posts...</div>;
  if (!posts.length) return null;

  return (
    <div className="border rounded-lg p-4 mt-6">
      <h3 className="font-semibold mb-3">Related Posts</h3>
      <ul className="space-y-2">
        {posts.map(post => (
          <li key={post.id}>
            <Link 
              href={`/${post.publicationSlug}/${post.slug}`}
              className="text-blue-600 hover:underline"
            >
              {post.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

### 2. Tag Explorer Page

```tsx
// app/explore/tags/page.tsx

import { runQuery } from '@/lib/neo4j';

async function getTopTags() {
  return runQuery<{ name: string; postCount: number }>(`
    MATCH (t:Tag)<-[:HAS_TAG]-(p:Post)
    WITH t, count(p) AS posts
    ORDER BY posts DESC
    LIMIT 50
    RETURN t.name AS name, posts AS postCount
  `);
}

export default async function TagExplorerPage() {
  const tags = await getTopTags();

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6">Explore Topics</h1>
      <div className="flex flex-wrap gap-2">
        {tags.map(tag => (
          <a
            key={tag.name}
            href={`/explore/tags/${encodeURIComponent(tag.name)}`}
            className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full 
                       hover:bg-blue-200 transition"
          >
            {tag.name} ({tag.postCount})
          </a>
        ))}
      </div>
    </div>
  );
}
```

---

## Implementation Timeline

### Week 1-2: Infrastructure Setup
- [ ] Create Neo4j AuraDB Free instance
- [ ] Configure environment variables
- [ ] Install neo4j-driver package
- [ ] Create Neo4j service layer (`lib/neo4j.ts`)
- [ ] Add `tags` field to Post model in Prisma
- [ ] Run database migration

### Week 3-4: Core Graph Features
- [ ] Build graph sync service
- [ ] Create background job for syncing posts
- [ ] Implement tag co-occurrence detection
- [ ] Build Related Posts API endpoint
- [ ] Build Tag Explorer API endpoint
- [ ] Create initial data migration (sync existing posts)

### Week 5-6: UI Components
- [ ] Build Related Posts widget
- [ ] Create Tag Explorer page
- [ ] Add tag input to post editor
- [ ] Build tag autocomplete component
- [ ] Integrate widgets into post page

### Week 7-8: Testing & Polish
- [ ] Write integration tests for graph queries
- [ ] Performance testing with sample data
- [ ] Edge case handling (empty graphs, orphan nodes)
- [ ] Documentation update
- [ ] Soft launch to beta users

---

## Capacity Planning

### AuraDB Free Tier Limits

| Resource | Limit | Our Estimate | Headroom |
|----------|-------|--------------|----------|
| Nodes | 200,000 | ~100,000 | 100K buffer |
| Relationships | 400,000 | ~200,000 | 200K buffer |
| Storage | 1 GB | ~500 MB | 500 MB buffer |

### Estimated Node Distribution

```
Tags:          2,000 nodes   (1%)
Posts:        50,000 nodes   (25%)
Publications:  5,000 nodes   (2.5%)
Users:        43,000 nodes   (21.5%)
─────────────────────────────────
TOTAL:       100,000 nodes   (50% of limit)
```

### Upgrade Triggers (Move to Phase 2)

| Metric | Threshold | Action |
|--------|-----------|--------|
| Node count | >150,000 | Plan Phase 2 migration |
| Monthly active users | >10,000 | Evaluate paid tier |
| Graph queries/day | >50,000 | Consider caching layer |
| Feature requests | Popular demand | Expand functionality |

---

## Success Metrics (Phase 1)

| Metric | Target | Measurement |
|--------|--------|-------------|
| Tag coverage | >80% posts tagged | % of posts with 1+ tags |
| Related accuracy | >70% relevant | User feedback sampling |
| Click-through rate | >5% | Clicks on related posts widget |
| Tag explorer usage | >10% users | % of users visiting tag pages |
| Time to implement | ≤8 weeks | Project timeline |

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| AuraDB Free tier shutdown | Data export ready, migration script to AGE prepared |
| 200K node limit hit | Monitor usage dashboard, plan Phase 2 ahead of time |
| Cold start latency | Cache frequent queries in Redis |
| Data sync failures | Retry queue, manual sync option in admin |

---

## Files to Create/Modify

| File | Action | Description |
|------|--------|-------------|
| `lib/neo4j.ts` | CREATE | Neo4j driver and query helper |
| `lib/graph-sync.ts` | CREATE | Post-to-graph sync service |
| `prisma/schema.prisma` | MODIFY | Add tags array to Post |
| `app/api/graph/related-posts/route.ts` | CREATE | Related posts API |
| `app/api/graph/explore-tag/route.ts` | CREATE | Tag exploration API |
| `components/related-posts.tsx` | CREATE | Related posts widget |
| `app/explore/tags/page.tsx` | CREATE | Tag explorer page |
| `.env.local` | MODIFY | Add Neo4j credentials |

---

## Next: Phase 2 Preview

Phase 2 will be triggered when:
- Node count approaches 150K
- Market traction is validated
- User demand for advanced features increases

Phase 2 will include:
- Migration to Neo4j AuraDB Professional ($70-200/month)
- AI-powered concept extraction (beyond manual tags)
- Interactive graph visualization
- Personal knowledge graphs for readers
- Cross-publication concept linking
