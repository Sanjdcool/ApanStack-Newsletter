# Knowledge Graph Implementation - Phase 2

> **Scale-Up with Neo4j Professional & AI-Powered Features**
> 
> *Advanced Graph Capabilities | Unlimited Scale | Premium Experience*

---

## Overview

| Aspect | Phase 1 | Phase 2 |
|--------|---------|---------|
| **Database** | AuraDB Free (200K nodes) | AuraDB Professional (Unlimited) |
| **Cost** | $0/month | $70-200/month |
| **Nodes** | Tag-based only | AI-extracted concepts |
| **Features** | Basic relations | Interactive graph, personal graphs |
| **Timeline** | 6-8 weeks | +8-10 weeks |

> [!IMPORTANT]
> **Trigger for Phase 2**: Node count >150K, MAU >10K, or strong user demand for advanced features.

---

## Migration Strategy

### Step 1: AuraDB Free → Professional

```mermaid
flowchart LR
    A[AuraDB Free] -->|Export| B[Data Backup]
    B -->|Import| C[AuraDB Professional]
    C -->|Verify| D[Production Switch]
```

### Migration Steps

1. **Export existing data**
   ```cypher
   CALL apoc.export.cypher.all("export.cypher", {format: "cypher-shell"})
   ```

2. **Create AuraDB Professional instance**
   - Go to [console.neo4j.io](https://console.neo4j.io)
   - Select **AuraDB Professional** (~$70-200/month based on usage)
   - Choose multi-region for production

3. **Import data to new instance**
   ```bash
   cypher-shell -a neo4j+s://new-instance.neo4j.io -u neo4j -p xxx < export.cypher
   ```

4. **Update environment variables**
   ```env
   NEO4J_URI=neo4j+s://new-professional-instance.neo4j.io
   ```

5. **Zero-downtime switch** using feature flag

---

## Phase 2 Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       PHASE 2 ARCHITECTURE                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────┐      ┌─────────────┐      ┌─────────────────┐          │
│  │   Next.js   │◄────►│  PostgreSQL │      │  Redis Cache    │          │
│  │   Frontend  │      │  (Primary)  │      │  (Graph Queries)│          │
│  └──────┬──────┘      └─────────────┘      └────────┬────────┘          │
│         │                                           │                    │
│         │                    ┌──────────────────────┘                    │
│         ▼                    ▼                                           │
│  ┌────────────────────────────────────────┐                             │
│  │         Neo4j AuraDB Professional       │                             │
│  │  ┌──────────────────────────────────┐  │                             │
│  │  │         Graph Schema             │  │                             │
│  │  │  • Concept nodes (AI-extracted)  │  │                             │
│  │  │  • Semantic relationships        │  │                             │
│  │  │  • User knowledge graphs         │  │                             │
│  │  │  • Cross-publication links       │  │                             │
│  │  └──────────────────────────────────┘  │                             │
│  └────────────────────────────────────────┘                             │
│         ▲                                                                │
│         │                                                                │
│  ┌──────┴────────────────────────────────────────┐                      │
│  │              AI Concept Extraction             │                      │
│  │  Azure OpenAI / OpenAI API (BYOK)             │                      │
│  │  • Entity extraction from post content        │                      │
│  │  • Relationship inference                     │                      │
│  │  • Concept categorization                     │                      │
│  └───────────────────────────────────────────────┘                      │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Enhanced Graph Schema

### New Node Types

| Node | Description | Properties |
|------|-------------|------------|
| `:Concept` | AI-extracted topics | name, slug, category, description, embedding |
| `:Entity` | Named entities (people, companies) | name, type, wikidataId |
| `:UserGraph` | Personal knowledge space | userId, createdAt |
| `:ReadingSession` | User reading history | timestamp, duration |

### New Relationships

| Relationship | From → To | Properties |
|--------------|-----------|------------|
| `ABOUT` | Post → Concept | relevance (0-1) |
| `MENTIONS` | Post → Entity | count, sentiment |
| `PREREQUISITE_OF` | Concept → Concept | strength |
| `SIMILAR_TO` | Concept → Concept | similarity (0-1) |
| `LEARNED` | User → Concept | timestamp, depth |
| `INTERESTED_IN` | User → Concept | score |

### Schema Creation

```cypher
// Create constraints and indexes
CREATE CONSTRAINT concept_name IF NOT EXISTS FOR (c:Concept) REQUIRE c.name IS UNIQUE;
CREATE CONSTRAINT entity_name IF NOT EXISTS FOR (e:Entity) REQUIRE e.name IS UNIQUE;
CREATE INDEX concept_category IF NOT EXISTS FOR (c:Concept) ON (c.category);
CREATE INDEX post_published IF NOT EXISTS FOR (p:Post) ON (p.publishedAt);

// Vector index for semantic search (Neo4j 5.x)
CREATE VECTOR INDEX concept_embeddings IF NOT EXISTS
FOR (c:Concept) ON (c.embedding)
OPTIONS {indexConfig: {`vector.dimensions`: 1536, `vector.similarity_function`: 'cosine'}};
```

---

## AI-Powered Concept Extraction

### Extraction Service

```typescript
// lib/concept-extraction.ts

import { generateObject } from 'ai';
import { z } from 'zod';
import { getAIModel } from './ai';

const ConceptSchema = z.object({
  concepts: z.array(z.object({
    name: z.string(),
    category: z.enum(['technology', 'business', 'science', 'culture', 'other']),
    relevance: z.number().min(0).max(1),
    description: z.string().optional()
  })),
  entities: z.array(z.object({
    name: z.string(),
    type: z.enum(['person', 'company', 'product', 'location', 'other']),
    mentions: z.number()
  })),
  relationships: z.array(z.object({
    from: z.string(),
    to: z.string(),
    type: z.enum(['related', 'prerequisite', 'contrasts', 'part_of'])
  }))
});

export async function extractConcepts(content: string, title: string) {
  const model = await getAIModel();
  
  const result = await generateObject({
    model,
    schema: ConceptSchema,
    prompt: `Analyze this newsletter article and extract:
1. Key concepts/topics (with category and relevance 0-1)
2. Named entities (people, companies, products)
3. Relationships between concepts

Title: ${title}
Content: ${content.slice(0, 8000)}

Extract concepts that would help readers discover related content.`
  });

  return result.object;
}
```

### Embedding Generation

```typescript
// lib/embeddings.ts

import { embed } from 'ai';
import { getEmbeddingModel } from './ai';

export async function generateConceptEmbedding(conceptName: string, description: string) {
  const model = await getEmbeddingModel();
  
  const { embedding } = await embed({
    model,
    value: `${conceptName}: ${description}`
  });

  return embedding;
}
```

### Advanced Graph Sync

```typescript
// lib/graph-sync-v2.ts

import { runQuery } from './neo4j';
import { extractConcepts } from './concept-extraction';
import { generateConceptEmbedding } from './embeddings';

export async function syncPostToGraphV2(postId: string) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: { publication: true }
  });

  if (!post?.contentHtml) return;

  // AI extraction
  const extracted = await extractConcepts(
    post.contentHtml.replace(/<[^>]*>/g, ''),
    post.title
  );

  // Sync concepts with embeddings
  for (const concept of extracted.concepts) {
    const embedding = await generateConceptEmbedding(
      concept.name,
      concept.description || concept.name
    );

    await runQuery(`
      MERGE (c:Concept {name: $name})
      SET c.category = $category,
          c.description = $description,
          c.embedding = $embedding
      
      WITH c
      MATCH (p:Post {id: $postId})
      MERGE (p)-[r:ABOUT]->(c)
      SET r.relevance = $relevance
    `, {
      name: concept.name,
      category: concept.category,
      description: concept.description,
      embedding,
      postId,
      relevance: concept.relevance
    });
  }

  // Sync entities
  for (const entity of extracted.entities) {
    await runQuery(`
      MERGE (e:Entity {name: $name})
      SET e.type = $type
      
      WITH e
      MATCH (p:Post {id: $postId})
      MERGE (p)-[r:MENTIONS]->(e)
      SET r.count = $count
    `, {
      name: entity.name,
      type: entity.type,
      count: entity.mentions,
      postId
    });
  }

  // Create concept relationships
  for (const rel of extracted.relationships) {
    await runQuery(`
      MATCH (c1:Concept {name: $from})
      MATCH (c2:Concept {name: $to})
      MERGE (c1)-[r:${rel.type.toUpperCase()}]->(c2)
    `, { from: rel.from, to: rel.to });
  }
}
```

---

## Interactive Graph Visualization

### D3.js Force Graph Component

```tsx
// components/knowledge-graph.tsx

'use client';

import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

interface GraphNode {
  id: string;
  label: string;
  type: 'concept' | 'post' | 'entity';
  size: number;
}

interface GraphLink {
  source: string;
  target: string;
  type: string;
}

interface KnowledgeGraphProps {
  centerId?: string;
  type?: 'global' | 'personal' | 'post';
}

export function KnowledgeGraph({ centerId, type = 'global' }: KnowledgeGraphProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [data, setData] = useState<{ nodes: GraphNode[]; links: GraphLink[] }>({ nodes: [], links: [] });

  useEffect(() => {
    fetch(`/api/graph/visualization?type=${type}&centerId=${centerId || ''}`)
      .then(res => res.json())
      .then(setData);
  }, [centerId, type]);

  useEffect(() => {
    if (!svgRef.current || !data.nodes.length) return;

    const svg = d3.select(svgRef.current);
    const width = 800;
    const height = 600;

    svg.selectAll('*').remove();

    const simulation = d3.forceSimulation(data.nodes as any)
      .force('link', d3.forceLink(data.links).id((d: any) => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2));

    // Links
    const link = svg.append('g')
      .selectAll('line')
      .data(data.links)
      .join('line')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.6);

    // Nodes
    const node = svg.append('g')
      .selectAll('circle')
      .data(data.nodes)
      .join('circle')
      .attr('r', d => d.size)
      .attr('fill', d => {
        switch (d.type) {
          case 'concept': return '#3b82f6';
          case 'post': return '#10b981';
          case 'entity': return '#f59e0b';
          default: return '#6b7280';
        }
      })
      .call(d3.drag<any, any>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended));

    // Labels
    const label = svg.append('g')
      .selectAll('text')
      .data(data.nodes)
      .join('text')
      .text(d => d.label)
      .attr('font-size', 10)
      .attr('dx', 12)
      .attr('dy', 4);

    simulation.on('tick', () => {
      link
        .attr('x1', (d: any) => d.source.x)
        .attr('y1', (d: any) => d.source.y)
        .attr('x2', (d: any) => d.target.x)
        .attr('y2', (d: any) => d.target.y);

      node
        .attr('cx', (d: any) => d.x)
        .attr('cy', (d: any) => d.y);

      label
        .attr('x', (d: any) => d.x)
        .attr('y', (d: any) => d.y);
    });

    function dragstarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragended(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      event.subject.fx = null;
      event.subject.fy = null;
    }
  }, [data]);

  return (
    <div className="border rounded-lg p-4 bg-gray-50">
      <svg ref={svgRef} width={800} height={600} className="w-full" />
    </div>
  );
}
```

---

## Personal Knowledge Graphs

### User Learning Tracker

```typescript
// lib/user-graph.ts

import { runQuery } from './neo4j';

export async function trackUserReading(userId: string, postId: string, durationSeconds: number) {
  await runQuery(`
    // Get or create user node
    MERGE (u:User {id: $userId})
    
    // Track reading
    MATCH (p:Post {id: $postId})
    MERGE (u)-[r:READ]->(p)
    SET r.lastRead = datetime(),
        r.totalDuration = coalesce(r.totalDuration, 0) + $duration
    
    // Update learned concepts
    WITH u, p
    MATCH (p)-[about:ABOUT]->(c:Concept)
    WHERE about.relevance > 0.5
    MERGE (u)-[learned:LEARNED]->(c)
    SET learned.depth = coalesce(learned.depth, 0) + (about.relevance * $duration / 60)
  `, { userId, postId, duration: durationSeconds });
}

export async function getUserKnowledgeGraph(userId: string) {
  return runQuery(`
    MATCH (u:User {id: $userId})-[learned:LEARNED]->(c:Concept)
    OPTIONAL MATCH (c)-[rel:RELATED_TO|PREREQUISITE_OF]-(related:Concept)
    RETURN c.name AS concept, 
           c.category AS category,
           learned.depth AS depth,
           collect(DISTINCT {name: related.name, rel: type(rel)}) AS connections
    ORDER BY learned.depth DESC
    LIMIT 50
  `, { userId });
}
```

### Personal Graph Page

```tsx
// app/my-knowledge/page.tsx

import { getServerSession } from 'next-auth';
import { KnowledgeGraph } from '@/components/knowledge-graph';
import { getUserKnowledgeGraph } from '@/lib/user-graph';

export default async function MyKnowledgePage() {
  const session = await getServerSession();
  if (!session?.user) redirect('/login');

  const knowledge = await getUserKnowledgeGraph(session.user.id);

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-2">Your Knowledge Graph</h1>
      <p className="text-gray-600 mb-6">
        Topics you've explored based on your reading history
      </p>

      <KnowledgeGraph type="personal" centerId={session.user.id} />

      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">Your Top Topics</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {knowledge.slice(0, 8).map((k: any) => (
            <div key={k.concept} className="p-4 border rounded-lg">
              <div className="font-medium">{k.concept}</div>
              <div className="text-sm text-gray-500">{k.category}</div>
              <div className="mt-2 h-2 bg-gray-200 rounded">
                <div 
                  className="h-full bg-blue-500 rounded"
                  style={{ width: `${Math.min(k.depth * 10, 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

---

## Semantic Search

### Vector-Based Concept Search

```typescript
// app/api/graph/semantic-search/route.ts

import { NextResponse } from 'next/server';
import { runQuery } from '@/lib/neo4j';
import { embed } from 'ai';
import { getEmbeddingModel } from '@/lib/ai';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('q');

  if (!query) {
    return NextResponse.json({ error: 'Query required' }, { status: 400 });
  }

  const model = await getEmbeddingModel();
  const { embedding } = await embed({ model, value: query });

  const results = await runQuery(`
    CALL db.index.vector.queryNodes('concept_embeddings', 10, $embedding)
    YIELD node, score
    MATCH (node)<-[:ABOUT]-(p:Post)
    RETURN node.name AS concept,
           node.category AS category,
           score,
           collect(DISTINCT p.id)[0..5] AS postIds
    ORDER BY score DESC
    LIMIT 10
  `, { embedding });

  return NextResponse.json({ results });
}
```

---

## Learning Path Recommendations

```typescript
// lib/learning-paths.ts

import { runQuery } from './neo4j';

export async function suggestLearningPath(userId: string, targetConcept: string) {
  return runQuery(`
    // Find what user already knows
    MATCH (u:User {id: $userId})-[learned:LEARNED]->(known:Concept)
    WITH u, collect(known) AS knownConcepts
    
    // Find target concept
    MATCH (target:Concept {name: $target})
    
    // Find prerequisites not yet learned
    MATCH path = (prereq:Concept)-[:PREREQUISITE_OF*1..3]->(target)
    WHERE NOT prereq IN knownConcepts
    
    // Get posts for each prerequisite
    UNWIND nodes(path) AS step
    MATCH (p:Post)-[a:ABOUT]->(step)
    WHERE a.relevance > 0.7
    
    RETURN step.name AS concept,
           length(shortestPath((prereq)-[:PREREQUISITE_OF*]->(target))) AS distance,
           collect(DISTINCT p.id)[0..3] AS recommendedPosts
    ORDER BY distance DESC
  `, { userId, target: targetConcept });
}
```

---

## Implementation Timeline

### Week 1-2: Migration & Infrastructure
- [ ] Export data from AuraDB Free
- [ ] Create AuraDB Professional instance
- [ ] Import data and verify integrity
- [ ] Update environment variables
- [ ] Implement feature flag for switchover
- [ ] Add Redis caching for graph queries

### Week 3-4: AI Concept Extraction
- [ ] Implement concept extraction service
- [ ] Add embedding generation
- [ ] Create advanced graph sync (v2)
- [ ] Build background job queue for processing
- [ ] Process existing posts (batch migration)

### Week 5-6: Interactive Visualization
- [ ] Build D3.js force graph component
- [ ] Create graph visualization API
- [ ] Add zoom/pan controls
- [ ] Implement node filtering
- [ ] Add graph export functionality

### Week 7-8: Personal Knowledge Graphs
- [ ] Implement reading tracker
- [ ] Build user knowledge graph service
- [ ] Create /my-knowledge page
- [ ] Add progress indicators
- [ ] Implement concept depth scoring

### Week 9-10: Advanced Features
- [ ] Implement semantic search (vector)
- [ ] Build learning path recommendations
- [ ] Add cross-publication linking
- [ ] Create concept pages with graph view
- [ ] Performance optimization & testing

---

## Cost Breakdown

| Component | Monthly Cost |
|-----------|-------------|
| Neo4j AuraDB Professional (1GB) | $70-100 |
| Additional storage (per GB) | +$20 |
| AI API (concept extraction) | $50-100 |
| AI API (embeddings) | $20-50 |
| Redis (graph cache) | $25 |
| **Total** | **$165-295/month** |

### Cost Optimization

- Cache frequent graph queries (reduce Neo4j load)
- Batch AI extraction (process multiple posts)
- Use smaller embedding models where possible
- Prune inactive nodes quarterly

---

## Success Metrics (Phase 2)

| Metric | Target | Measurement |
|--------|--------|-------------|
| Concept coverage | 100% posts | All posts have AI-extracted concepts |
| Personal graph adoption | >30% active users | Users visiting /my-knowledge |
| Graph query p95 latency | <200ms | With Redis caching |
| Learning path completion | >20% | Users following recommended paths |
| Semantic search accuracy | >85% | User relevance feedback |

---

## Files to Create/Modify

| File | Action | Description |
|------|--------|-------------|
| `lib/concept-extraction.ts` | CREATE | AI concept extraction service |
| `lib/embeddings.ts` | CREATE | Embedding generation |
| `lib/graph-sync-v2.ts` | CREATE | Enhanced graph sync |
| `lib/user-graph.ts` | CREATE | Personal graph service |
| `lib/learning-paths.ts` | CREATE | Learning recommendations |
| `components/knowledge-graph.tsx` | CREATE | D3.js visualization |
| `app/my-knowledge/page.tsx` | CREATE | Personal knowledge page |
| `app/api/graph/semantic-search/route.ts` | CREATE | Vector search API |
| `app/api/graph/visualization/route.ts` | CREATE | Graph data API |

---

## Rollback Plan

If Phase 2 issues arise:

1. **Feature flags**: Disable advanced features instantly
2. **Data preservation**: PostgreSQL remains source of truth
3. **Downgrade path**: Can return to AuraDB Free (with data pruning)
4. **Fallback**: Tag-based system from Phase 1 remains functional
