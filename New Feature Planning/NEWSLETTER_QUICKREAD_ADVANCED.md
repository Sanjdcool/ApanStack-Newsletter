# Newsletter Quick Read - Advanced Features Roadmap

> **Document 3 of 3:** Advanced Analytics Features (Phase 4)
> 
> Priority: **LOW** | Estimated Time: **20-26 hours**
> 
> **Prerequisite:** Complete Documents 1 & 2 first

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Phase 1: Cross-Newsletter Insights](#phase-1-cross-newsletter-insights)
3. [Phase 2: Topic Trends Dashboard](#phase-2-topic-trends-dashboard)
4. [Phase 3: Reading Analytics](#phase-3-reading-analytics)
5. [Phase 4: Newsletter Comparison](#phase-4-newsletter-comparison)
6. [Database Schema](#database-schema)
7. [API Reference](#api-reference)
8. [Implementation Checklist](#implementation-checklist)

---

## Overview

These advanced features provide deep insights into reading patterns and newsletter content:

| Feature | Description | Value |
|---------|-------------|-------|
| **Cross-Newsletter Insights** | "3 newsletters mentioned AI this week" | Content discovery |
| **Topic Trends** | See trending topics across subscriptions | Stay informed |
| **Reading Analytics** | Track personal reading patterns | Self-awareness |
| **Newsletter Comparison** | Compare how different sources cover same topic | Media literacy |

---

## Phase 1: Cross-Newsletter Insights

### Estimated Time: 6-8 hours

### Overview
Analyze all newsletters to find common themes, topics mentioned by multiple sources.

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                 CROSS-NEWSLETTER ANALYSIS                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   Daily/Weekly Cron Job                                         │
│   ┌─────────────────────────────────────────────────────────┐  │
│   │                                                          │  │
│   │  1. Collect all posts from last 24h/7d                   │  │
│   │  2. Extract entities (people, companies, topics)         │  │
│   │  3. Group by entity                                      │  │
│   │  4. Find entities mentioned 2+ times                     │  │
│   │  5. Generate insight summaries                           │  │
│   │                                                          │  │
│   └─────────────────────────────────────────────────────────┘  │
│                           │                                     │
│                           ▼                                     │
│   ┌─────────────────────────────────────────────────────────┐  │
│   │                    INSIGHTS                              │  │
│   │  • "5 newsletters discussed OpenAI's latest release"    │  │
│   │  • "AI regulation trending across Tech & Business"       │  │
│   │  • "Elon Musk mentioned in 8 newsletters this week"     │  │
│   └─────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### Step 1.1: Entity Extraction Service

**File:** `lib/services/entity-extractor.ts`

```typescript
import { sendAIMessage } from '@/lib/services/ai-provider';
import prisma from '@/lib/prisma';

const ENTITY_PROMPT = `Extract named entities from this newsletter:

Output JSON format:
{
  "people": ["Name 1", "Name 2"],
  "companies": ["Company 1", "Company 2"],
  "topics": ["Topic 1", "Topic 2"],
  "products": ["Product 1"],
  "events": ["Event 1"]
}

Newsletter content:
{content}`;

export interface ExtractedEntities {
  people: string[];
  companies: string[];
  topics: string[];
  products: string[];
  events: string[];
}

export async function extractEntities(postId: string): Promise<ExtractedEntities> {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { content: true },
  });

  if (!post?.content) {
    return { people: [], companies: [], topics: [], products: [], events: [] };
  }

  const plainContent = stripHtml(post.content).substring(0, 4000);
  const prompt = ENTITY_PROMPT.replace('{content}', plainContent);

  try {
    const response = await sendAIMessage('system', [
      { role: 'user', content: prompt },
    ], { temperature: 0.1, jsonMode: true });

    const entities = JSON.parse(response.content);

    // Store entities
    await prisma.post.update({
      where: { id: postId },
      data: {
        extractedEntities: JSON.stringify(entities),
        hasEntities: true,
      },
    });

    return entities;
  } catch (error) {
    console.error('Entity extraction failed:', error);
    return { people: [], companies: [], topics: [], products: [], events: [] };
  }
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}
```

### Step 1.2: Cross-Newsletter Analysis

**File:** `lib/services/cross-newsletter-analyzer.ts`

```typescript
import prisma from '@/lib/prisma';

interface CrossInsight {
  type: 'person' | 'company' | 'topic' | 'product' | 'event';
  entity: string;
  mentionCount: number;
  newsletters: string[];
  summary?: string;
}

export async function generateCrossInsights(
  userId: string,
  timeframeDays: number = 7
): Promise<CrossInsight[]> {
  const since = new Date(Date.now() - timeframeDays * 24 * 60 * 60 * 1000);

  // Get user's subscribed newsletter IDs
  const subscriptions = await prisma.subscription.findMany({
    where: { userId },
    select: { newspaperId: true },
  });
  const newspaperIds = subscriptions.map(s => s.newspaperId);

  // Get posts with entities
  const posts = await prisma.post.findMany({
    where: {
      newspaperId: { in: newspaperIds },
      hasEntities: true,
      publishedAt: { gte: since },
    },
    select: {
      id: true,
      extractedEntities: true,
      newspaper: { select: { name: true } },
    },
  });

  // Aggregate entities
  const entityMap: Record<string, { 
    type: string; 
    newsletters: Set<string>;
    postIds: string[];
  }> = {};

  posts.forEach(post => {
    if (!post.extractedEntities) return;
    const entities = JSON.parse(post.extractedEntities);
    const newsletterName = post.newspaper?.name || 'Unknown';

    ['people', 'companies', 'topics', 'products', 'events'].forEach(type => {
      entities[type]?.forEach((entity: string) => {
        const key = `${type}:${entity.toLowerCase()}`;
        if (!entityMap[key]) {
          entityMap[key] = { type, newsletters: new Set(), postIds: [] };
        }
        entityMap[key].newsletters.add(newsletterName);
        entityMap[key].postIds.push(post.id);
      });
    });
  });

  // Filter for entities mentioned in 2+ newsletters
  const insights: CrossInsight[] = Object.entries(entityMap)
    .filter(([_, data]) => data.newsletters.size >= 2)
    .map(([key, data]) => ({
      type: data.type.slice(0, -1) as CrossInsight['type'],
      entity: key.split(':')[1],
      mentionCount: data.newsletters.size,
      newsletters: Array.from(data.newsletters),
    }))
    .sort((a, b) => b.mentionCount - a.mentionCount)
    .slice(0, 10);

  return insights;
}
```

### Step 1.3: Cross Insights Widget

**File:** `components/cross-insights-widget.tsx`

```typescript
"use client";

import { useEffect, useState } from 'react';
import { Zap, Users, Building2, Hash, Package, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface CrossInsight {
  type: 'person' | 'company' | 'topic' | 'product' | 'event';
  entity: string;
  mentionCount: number;
  newsletters: string[];
}

const TYPE_ICONS = {
  person: Users,
  company: Building2,
  topic: Hash,
  product: Package,
  event: Calendar,
};

export default function CrossInsightsWidget() {
  const [insights, setInsights] = useState<CrossInsight[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/insights/cross-newsletter')
      .then(res => res.json())
      .then(data => {
        setInsights(data.insights);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="h-40 bg-muted animate-pulse rounded-lg" />;
  }

  if (insights.length === 0) {
    return null;
  }

  return (
    <div className="border rounded-lg p-4">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="h-5 w-5 text-yellow-500" />
        <h3 className="font-semibold">Trending This Week</h3>
      </div>

      <div className="space-y-3">
        {insights.map((insight, i) => {
          const Icon = TYPE_ICONS[insight.type];
          return (
            <div key={i} className="flex items-start gap-3">
              <div className="bg-muted rounded p-1.5">
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="font-medium capitalize">{insight.entity}</p>
                <p className="text-sm text-muted-foreground">
                  Mentioned in {insight.mentionCount} newsletters
                </p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {insight.newsletters.slice(0, 3).map(n => (
                    <Badge key={n} variant="secondary" className="text-xs">
                      {n}
                    </Badge>
                  ))}
                  {insight.newsletters.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{insight.newsletters.length - 3} more
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

---

## Phase 2: Topic Trends Dashboard

### Estimated Time: 5-6 hours

### Step 2.1: Trends Analysis Service

**File:** `lib/services/trends-analyzer.ts`

```typescript
import prisma from '@/lib/prisma';

interface TopicTrend {
  topic: string;
  currentPeriod: number;
  previousPeriod: number;
  change: number;
  changePercent: number;
  direction: 'up' | 'down' | 'stable';
}

export async function getTopicTrends(
  userId: string,
  periodDays: number = 7
): Promise<TopicTrend[]> {
  const now = new Date();
  const currentStart = new Date(now.getTime() - periodDays * 24 * 60 * 60 * 1000);
  const previousStart = new Date(currentStart.getTime() - periodDays * 24 * 60 * 60 * 1000);

  // Get subscribed newspapers
  const subs = await prisma.subscription.findMany({
    where: { userId },
    select: { newspaperId: true },
  });
  const newspaperIds = subs.map(s => s.newspaperId);

  // Count tags in current period
  const currentPosts = await prisma.post.findMany({
    where: {
      newspaperId: { in: newspaperIds },
      publishedAt: { gte: currentStart, lt: now },
    },
    select: { aiTags: true },
  });

  // Count tags in previous period
  const previousPosts = await prisma.post.findMany({
    where: {
      newspaperId: { in: newspaperIds },
      publishedAt: { gte: previousStart, lt: currentStart },
    },
    select: { aiTags: true },
  });

  // Aggregate counts
  const currentCounts = countTags(currentPosts);
  const previousCounts = countTags(previousPosts);

  // Calculate trends
  const allTopics = new Set([
    ...Object.keys(currentCounts),
    ...Object.keys(previousCounts),
  ]);

  const trends: TopicTrend[] = Array.from(allTopics).map(topic => {
    const current = currentCounts[topic] || 0;
    const previous = previousCounts[topic] || 0;
    const change = current - previous;
    const changePercent = previous > 0 ? ((change / previous) * 100) : (current > 0 ? 100 : 0);

    return {
      topic,
      currentPeriod: current,
      previousPeriod: previous,
      change,
      changePercent,
      direction: change > 0 ? 'up' : change < 0 ? 'down' : 'stable',
    };
  });

  return trends
    .filter(t => t.currentPeriod > 0)
    .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));
}

function countTags(posts: { aiTags: string[] }[]): Record<string, number> {
  const counts: Record<string, number> = {};
  posts.forEach(post => {
    post.aiTags?.forEach(tag => {
      counts[tag] = (counts[tag] || 0) + 1;
    });
  });
  return counts;
}
```

### Step 2.2: Trends Dashboard Component

**File:** `components/trends-dashboard.tsx`

```typescript
"use client";

import { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Minus, BarChart3 } from 'lucide-react';

interface TopicTrend {
  topic: string;
  currentPeriod: number;
  changePercent: number;
  direction: 'up' | 'down' | 'stable';
}

export default function TrendsDashboard() {
  const [trends, setTrends] = useState<TopicTrend[]>([]);

  useEffect(() => {
    fetch('/api/insights/trends')
      .then(res => res.json())
      .then(data => setTrends(data.trends));
  }, []);

  const renderIcon = (direction: string) => {
    switch (direction) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <Minus className="h-4 w-4 text-gray-400" />;
    }
  };

  return (
    <div className="border rounded-lg p-6">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="h-5 w-5" />
        <h2 className="text-lg font-semibold">Topic Trends</h2>
        <span className="text-sm text-muted-foreground">Last 7 days</span>
      </div>

      <div className="grid gap-4">
        {trends.slice(0, 10).map((trend, i) => (
          <div key={trend.topic} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground w-6">{i + 1}</span>
              <span className="font-medium">{trend.topic}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {trend.currentPeriod} posts
              </span>
              {renderIcon(trend.direction)}
              <span className={`text-sm font-medium ${
                trend.direction === 'up' ? 'text-green-500' :
                trend.direction === 'down' ? 'text-red-500' : 'text-gray-400'
              }`}>
                {trend.changePercent > 0 ? '+' : ''}{Math.round(trend.changePercent)}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## Phase 3: Reading Analytics

### Estimated Time: 5-6 hours

### Step 3.1: Analytics Service

**File:** `lib/services/reading-analytics.ts`

```typescript
import prisma from '@/lib/prisma';

interface ReadingAnalytics {
  totalArticlesRead: number;
  totalReadingTime: number; // minutes
  averagePerDay: number;
  topTopics: { topic: string; count: number }[];
  topNewspapers: { name: string; count: number }[];
  readingByDayOfWeek: number[];
  readingByHour: number[];
  streak: number;
  longestStreak: number;
}

export async function getReadingAnalytics(
  userId: string,
  days: number = 30
): Promise<ReadingAnalytics> {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const logs = await prisma.readingLog.findMany({
    where: { userId, readAt: { gte: since } },
    include: {
      post: {
        select: {
          aiTags: true,
          newspaper: { select: { name: true } },
        },
      },
    },
  });

  // Aggregate data
  const topicCounts: Record<string, number> = {};
  const newspaperCounts: Record<string, number> = {};
  const dayOfWeekCounts = [0, 0, 0, 0, 0, 0, 0];
  const hourCounts = Array(24).fill(0);
  let totalTime = 0;

  logs.forEach(log => {
    totalTime += log.duration || 60;

    // Topics
    log.post.aiTags?.forEach(tag => {
      topicCounts[tag] = (topicCounts[tag] || 0) + 1;
    });

    // Newspapers
    const name = log.post.newspaper?.name || 'Unknown';
    newspaperCounts[name] = (newspaperCounts[name] || 0) + 1;

    // Time patterns
    const date = new Date(log.readAt);
    dayOfWeekCounts[date.getDay()]++;
    hourCounts[date.getHours()]++;
  });

  // Get streak
  const streak = await prisma.readingStreak.findUnique({
    where: { userId },
  });

  return {
    totalArticlesRead: logs.length,
    totalReadingTime: Math.round(totalTime / 60),
    averagePerDay: Math.round((logs.length / days) * 10) / 10,
    topTopics: Object.entries(topicCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([topic, count]) => ({ topic, count })),
    topNewspapers: Object.entries(newspaperCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, count]) => ({ name, count })),
    readingByDayOfWeek: dayOfWeekCounts,
    readingByHour: hourCounts,
    streak: streak?.currentStreak || 0,
    longestStreak: streak?.longestStreak || 0,
  };
}
```

### Step 3.2: Analytics Dashboard

**File:** `app/analytics/page.tsx`

```typescript
"use client";

import { useEffect, useState } from 'react';
import { 
  BookOpen, Clock, Flame, Trophy, 
  BarChart3, Calendar, TrendingUp 
} from 'lucide-react';

interface Analytics {
  totalArticlesRead: number;
  totalReadingTime: number;
  averagePerDay: number;
  topTopics: { topic: string; count: number }[];
  topNewspapers: { name: string; count: number }[];
  streak: number;
  longestStreak: number;
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);

  useEffect(() => {
    fetch('/api/user/analytics')
      .then(res => res.json())
      .then(setAnalytics);
  }, []);

  if (!analytics) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <h1 className="text-2xl font-bold">Reading Analytics</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={BookOpen}
          label="Articles Read"
          value={analytics.totalArticlesRead}
          sublabel="Last 30 days"
        />
        <StatCard
          icon={Clock}
          label="Reading Time"
          value={`${analytics.totalReadingTime}m`}
          sublabel="Total time"
        />
        <StatCard
          icon={Flame}
          label="Current Streak"
          value={analytics.streak}
          sublabel="days"
          highlight
        />
        <StatCard
          icon={Trophy}
          label="Best Streak"
          value={analytics.longestStreak}
          sublabel="days"
        />
      </div>

      {/* Top Topics */}
      <div className="border rounded-lg p-6">
        <h2 className="font-semibold mb-4">Your Top Topics</h2>
        <div className="space-y-3">
          {analytics.topTopics.map((t, i) => (
            <div key={t.topic} className="flex items-center gap-4">
              <span className="text-2xl font-bold text-muted-foreground w-8">
                {i + 1}
              </span>
              <div className="flex-1">
                <p className="font-medium">{t.topic}</p>
                <div className="h-2 bg-muted rounded-full mt-1 overflow-hidden">
                  <div 
                    className="h-full bg-primary rounded-full"
                    style={{ 
                      width: `${(t.count / analytics.topTopics[0].count) * 100}%` 
                    }}
                  />
                </div>
              </div>
              <span className="text-sm text-muted-foreground">
                {t.count} articles
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Top Newsletters */}
      <div className="border rounded-lg p-6">
        <h2 className="font-semibold mb-4">Most Read Newsletters</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {analytics.topNewspapers.map((n, i) => (
            <div 
              key={n.name}
              className="text-center p-4 bg-muted/50 rounded-lg"
            >
              <p className="font-medium truncate">{n.name}</p>
              <p className="text-2xl font-bold mt-1">{n.count}</p>
              <p className="text-xs text-muted-foreground">articles</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sublabel, highlight = false }) {
  return (
    <div className={`p-4 rounded-lg border ${
      highlight ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white border-0' : ''
    }`}>
      <Icon className={`h-5 w-5 ${highlight ? '' : 'text-muted-foreground'}`} />
      <p className={`text-3xl font-bold mt-2 ${highlight ? '' : ''}`}>{value}</p>
      <p className={`text-sm ${highlight ? 'opacity-90' : 'text-muted-foreground'}`}>
        {label}
      </p>
    </div>
  );
}
```

---

## Phase 4: Newsletter Comparison

### Estimated Time: 4-5 hours

### Step 4.1: Comparison Service

**File:** `lib/services/newsletter-comparison.ts`

```typescript
import { sendAIMessage } from '@/lib/services/ai-provider';
import prisma from '@/lib/prisma';

interface ComparisonResult {
  topic: string;
  sources: {
    newsletter: string;
    stance: 'positive' | 'neutral' | 'negative' | 'analytical';
    keyPoint: string;
    postId: string;
  }[];
  summary: string;
}

export async function compareNewslettersOnTopic(
  entity: string,
  postIds: string[]
): Promise<ComparisonResult> {
  const posts = await prisma.post.findMany({
    where: { id: { in: postIds } },
    select: {
      id: true,
      title: true,
      aiHeadline: true,
      aiTakeaways: true,
      newspaper: { select: { name: true } },
    },
  });

  // Build comparison prompt
  const postsContext = posts.map(p => `
Newsletter: ${p.newspaper?.name}
Title: ${p.title}
Summary: ${p.aiHeadline}
Key Points: ${p.aiTakeaways?.join('; ')}`).join('\n---\n');

  const COMPARE_PROMPT = `Compare how these newsletters cover "${entity}":

${postsContext}

Output JSON:
{
  "sources": [
    {
      "newsletter": "name",
      "stance": "positive|neutral|negative|analytical",
      "keyPoint": "their main take"
    }
  ],
  "summary": "A balanced 2-sentence summary of different perspectives"
}`;

  const response = await sendAIMessage('system', [
    { role: 'user', content: COMPARE_PROMPT },
  ], { temperature: 0.3, jsonMode: true });

  const result = JSON.parse(response.content);

  return {
    topic: entity,
    sources: result.sources.map((s: any, i: number) => ({
      ...s,
      postId: posts[i]?.id,
    })),
    summary: result.summary,
  };
}
```

---

## Database Schema

### New Fields/Models

```prisma
// Add to Post model
model Post {
  // ... existing fields ...
  
  // Entity extraction
  extractedEntities String?  @db.Text // JSON
  hasEntities       Boolean  @default(false)
}

// New model for caching insights
model InsightCache {
  id          String   @id @default(cuid())
  userId      String
  type        String   // 'cross-newsletter' | 'trends' | 'comparison'
  data        String   @db.Text // JSON
  
  createdAt   DateTime @default(now())
  expiresAt   DateTime
  
  @@index([userId, type])
  @@map("insight_cache")
}
```

---

## API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/insights/cross-newsletter` | GET | Get cross-newsletter insights |
| `/api/insights/trends` | GET | Get topic trends |
| `/api/insights/compare` | POST | Compare newsletters on topic |
| `/api/user/analytics` | GET | Get reading analytics |
| `/api/cron/extract-entities` | GET | Batch entity extraction |
| `/api/cron/generate-insights` | GET | Generate daily insights |

---

## Implementation Checklist

- [ ] **Phase 1:** Cross-Newsletter Insights
  - [ ] Create entity extraction service
  - [ ] Build cross-newsletter analyzer
  - [ ] Create insights widget
  - [ ] Set up cron for entity extraction
- [ ] **Phase 2:** Topic Trends Dashboard
  - [ ] Build trends analyzer service
  - [ ] Create trends dashboard component
  - [ ] Add to main dashboard
- [ ] **Phase 3:** Reading Analytics
  - [ ] Create analytics service
  - [ ] Build analytics dashboard page
  - [ ] Add charts/visualizations
- [ ] **Phase 4:** Newsletter Comparison
  - [ ] Build comparison service
  - [ ] Create comparison UI
  - [ ] Add to insight details

---

## Estimated Time

| Phase | Time |
|-------|------|
| Phase 1: Cross-Newsletter Insights | 6-8 hours |
| Phase 2: Topic Trends Dashboard | 5-6 hours |
| Phase 3: Reading Analytics | 5-6 hours |
| Phase 4: Newsletter Comparison | 4-5 hours |
| Testing & Polish | 2-3 hours |
| **Total** | **22-28 hours** (~3-4 days) |

---

## Dependencies

```bash
# For charts (optional)
npm install recharts
# or
npm install chart.js react-chartjs-2
```

---

*Document 3 of 3*
*Created: January 31, 2026*
*Covers: Advanced Analytics Features (Cross-Insights, Trends, Analytics, Comparison)*
