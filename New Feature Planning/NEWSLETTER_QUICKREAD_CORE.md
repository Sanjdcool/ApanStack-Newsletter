# Newsletter Quick Read - Core Features Roadmap

> **Document 1 of 3:** Core + Easy Wins (Phases 1-2)
> 
> Priority: **HIGH** | Estimated Time: **35-45 hours**

---

## 📋 Table of Contents

1. [Feature Overview](#feature-overview)
2. [Architecture](#architecture)
3. [Phase 1: AI Summary Generation](#phase-1-ai-summary-generation)
4. [Phase 2: Explore Quick Read Cards](#phase-2-explore-quick-read-cards)
5. [Phase 3: Inbox Quick Read Mode](#phase-3-inbox-quick-read-mode)
6. [Phase 4: Auto-Tagging System](#phase-4-auto-tagging-system)
7. [Phase 5: Daily Digest Email](#phase-5-daily-digest-email)
8. [Phase 6: Reading Streaks](#phase-6-reading-streaks)
9. [Database Schema](#database-schema)
10. [API Reference](#api-reference)
11. [Implementation Checklist](#implementation-checklist)

---

## Feature Overview

### The Problem
Users receive many newsletters but don't have time to read them all. They end up:
- Skipping newsletters entirely
- Skimming and missing important points
- Feeling overwhelmed by their inbox

### The Solution
**Inshorts-style Quick Read** - AI-generated summaries that let users:
- Scan all newsletters in 2-3 minutes
- Get key takeaways without reading full articles
- Decide which ones deserve full attention

### Key Features

| Feature | Description | Phase |
|---------|-------------|-------|
| **AI Summaries** | 60-100 word summary of each newsletter | 1 |
| **Explore Quick Cards** | Summary cards when browsing new newsletters | 2 |
| **Inbox Quick Mode** | Toggle between full/summary view | 3 |
| **Auto-Tagging** | AI categorizes newsletters by topic | 4 |
| **Daily Digest** | One email with all summaries | 5 |
| **Reading Streaks** | Gamification to encourage reading | 6 |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        NEWSLETTER QUICK READ SYSTEM                         │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐                  │
│  │  New Post    │    │    AI        │    │   Store      │                  │
│  │  Created/    │───▶│  Summary     │───▶│   Summary    │                  │
│  │  Received    │    │  Service     │    │   in DB      │                  │
│  └──────────────┘    └──────────────┘    └──────────────┘                  │
│         │                   │                   │                           │
│         │                   ▼                   ▼                           │
│         │           ┌──────────────┐    ┌──────────────┐                   │
│         │           │  Auto-Tag    │    │  Quick Read  │                   │
│         └──────────▶│  Service     │    │  Components  │                   │
│                     └──────────────┘    └──────────────┘                   │
│                            │                   │                            │
│                            ▼                   ▼                            │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                         USER INTERFACES                               │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │  │
│  │  │   Explore   │  │    Inbox    │  │   Digest    │  │   Streaks   │  │  │
│  │  │   Cards     │  │  Quick Mode │  │   Email     │  │   Widget    │  │  │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘  │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Phase 1: AI Summary Generation

### Estimated Time: 6-8 hours

### Step 1.1: Create Summary Service

**File:** `lib/services/newsletter-summarizer.ts`

```typescript
import { sendAIMessage } from '@/lib/services/ai-provider';
import prisma from '@/lib/prisma';

const SUMMARY_PROMPT = `You are an expert newsletter summarizer. Create a concise summary that:

1. Captures the main topic in one sentence
2. Lists 3-4 key takeaways as bullet points
3. Extracts 1-2 important stats or quotes if present
4. Total length: 60-100 words

Format your response as JSON:
{
  "headline": "One-sentence main topic",
  "takeaways": ["Key point 1", "Key point 2", "Key point 3"],
  "keyStats": ["Stat or quote if present"],
  "readTimeSeconds": 30
}

Newsletter content:
{content}`;

const TAG_PROMPT = `Analyze this newsletter and assign 1-3 relevant topic tags from this list:
Tech, Business, Finance, Health, Science, Politics, Culture, Sports, Lifestyle, Career, AI, Crypto, Marketing, Design, Productivity, News

Return as JSON: { "tags": ["Tag1", "Tag2"] }

Content:
{content}`;

export interface NewsletterSummary {
  headline: string;
  takeaways: string[];
  keyStats: string[];
  readTimeSeconds: number;
}

export async function generateNewsletterSummary(
  postId: string,
  userId?: string
): Promise<NewsletterSummary | null> {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: { author: true },
  });

  if (!post) return null;

  // Strip HTML and truncate content
  const plainContent = stripHtml(post.content || '').substring(0, 4000);
  const prompt = SUMMARY_PROMPT.replace('{content}', plainContent);

  try {
    // Use system AI or user's BYOK config
    const response = await sendAIMessage(
      userId || 'system',
      [{ role: 'user', content: prompt }],
      { temperature: 0.3, jsonMode: true }
    );

    const result = JSON.parse(response.content);
    
    return {
      headline: result.headline || '',
      takeaways: result.takeaways || [],
      keyStats: result.keyStats || [],
      readTimeSeconds: result.readTimeSeconds || 30,
    };
  } catch (error) {
    console.error('Failed to generate summary:', error);
    return null;
  }
}

export async function generateTags(
  postId: string,
  userId?: string
): Promise<string[]> {
  const post = await prisma.post.findUnique({
    where: { id: postId },
  });

  if (!post) return [];

  const plainContent = stripHtml(post.content || '').substring(0, 2000);
  const prompt = TAG_PROMPT.replace('{content}', plainContent);

  try {
    const response = await sendAIMessage(
      userId || 'system',
      [{ role: 'user', content: prompt }],
      { temperature: 0.2, jsonMode: true }
    );

    const result = JSON.parse(response.content);
    return result.tags || [];
  } catch (error) {
    console.error('Failed to generate tags:', error);
    return [];
  }
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function processPostForQuickRead(postId: string): Promise<void> {
  const [summary, tags] = await Promise.all([
    generateNewsletterSummary(postId),
    generateTags(postId),
  ]);

  if (summary) {
    await prisma.post.update({
      where: { id: postId },
      data: {
        aiSummary: JSON.stringify(summary),
        aiHeadline: summary.headline,
        aiTakeaways: summary.takeaways,
        aiKeyStats: summary.keyStats,
        summaryReadTime: summary.readTimeSeconds,
        hasSummary: true,
        aiTags: tags,
        processedAt: new Date(),
      },
    });
  }
}
```

### Step 1.2: Background Processing Queue

**File:** `lib/services/summary-queue.ts`

```typescript
import prisma from '@/lib/prisma';
import { processPostForQuickRead } from './newsletter-summarizer';

// Process posts that don't have summaries yet
export async function processPendingSummaries(limit: number = 10) {
  const pendingPosts = await prisma.post.findMany({
    where: {
      hasSummary: false,
      status: 'PUBLISHED',
      content: { not: null },
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: { id: true },
  });

  const results = await Promise.allSettled(
    pendingPosts.map(post => processPostForQuickRead(post.id))
  );

  return {
    total: pendingPosts.length,
    success: results.filter(r => r.status === 'fulfilled').length,
    failed: results.filter(r => r.status === 'rejected').length,
  };
}
```

### Step 1.3: Cron Job for Batch Processing

**File:** `app/api/cron/process-summaries/route.ts`

```typescript
import { NextResponse } from 'next/server';
import { processPendingSummaries } from '@/lib/services/summary-queue';

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await processPendingSummaries(20);
    return NextResponse.json({ success: true, ...result });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

### Step 1.4: Trigger on Post Creation

**Update:** Post creation API to trigger summary generation

```typescript
// In your post creation logic
await prisma.post.create({ data: postData });

// Queue summary generation (non-blocking)
processPostForQuickRead(newPost.id).catch(console.error);
```

---

## Phase 2: Explore Quick Read Cards

### Estimated Time: 8-10 hours

### Step 2.1: Quick Read Card Component

**File:** `components/newsletter-quick-card.tsx`

```typescript
"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, ChevronDown, ChevronUp, Bookmark, Share2, 
  ExternalLink, Tag, Sparkles, TrendingUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

interface QuickCardProps {
  post: {
    id: string;
    title: string;
    slug: string;
    aiHeadline: string | null;
    aiTakeaways: string[];
    aiKeyStats: string[];
    aiTags: string[];
    summaryReadTime: number;
    fullReadTime: number;
    author: {
      name: string;
      image: string | null;
      newspaper?: { name: string };
    };
    publishedAt: Date;
  };
  onSave?: (postId: string) => void;
  onShare?: (postId: string) => void;
}

export default function NewsletterQuickCard({ post, onSave, onShare }: QuickCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      className="bg-card border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Header */}
      <div className="p-5">
        {/* Author & Read Time */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <img 
              src={post.author.image || '/default-avatar.png'} 
              alt={post.author.name}
              className="w-8 h-8 rounded-full"
            />
            <div>
              <p className="text-sm font-medium">{post.author.name}</p>
              <p className="text-xs text-muted-foreground">
                {post.author.newspaper?.name}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
            <Clock className="h-3 w-3" />
            <span>{post.summaryReadTime}s read</span>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-bold text-lg mb-2 line-clamp-2">
          {post.title}
        </h3>

        {/* AI Headline */}
        {post.aiHeadline && (
          <p className="text-sm text-muted-foreground mb-3">
            {post.aiHeadline}
          </p>
        )}

        {/* Tags */}
        {post.aiTags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {post.aiTags.map(tag => (
              <Badge key={tag} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* AI Summary Section */}
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="h-4 w-4 text-purple-500" />
            <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
              Quick Summary
            </span>
          </div>

          {/* Key Takeaways */}
          <ul className="space-y-2">
            {post.aiTakeaways.slice(0, expanded ? undefined : 2).map((point, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="text-purple-500 mt-1">•</span>
                <span>{point}</span>
              </li>
            ))}
          </ul>

          {/* Key Stats */}
          {expanded && post.aiKeyStats.length > 0 && (
            <div className="mt-4 pt-3 border-t border-purple-200 dark:border-purple-800">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium">Key Stats</span>
              </div>
              {post.aiKeyStats.map((stat, i) => (
                <p key={i} className="text-sm italic text-muted-foreground">
                  "{stat}"
                </p>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Expand/Collapse */}
      {post.aiTakeaways.length > 2 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full px-5 py-2 border-t flex items-center justify-center gap-2 text-sm text-muted-foreground hover:bg-muted/50 transition-colors"
        >
          {expanded ? (
            <>Show Less <ChevronUp className="h-4 w-4" /></>
          ) : (
            <>Show More <ChevronDown className="h-4 w-4" /></>
          )}
        </button>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between p-4 pt-2 border-t bg-muted/30">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSave?.(post.id)}
          >
            <Bookmark className="h-4 w-4 mr-1" />
            Save
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onShare?.(post.id)}
          >
            <Share2 className="h-4 w-4 mr-1" />
            Share
          </Button>
        </div>
        <Link href={`/post/${post.slug}`}>
          <Button size="sm">
            <ExternalLink className="h-4 w-4 mr-1" />
            Read Full ({post.fullReadTime} min)
          </Button>
        </Link>
      </div>
    </motion.div>
  );
}
```

### Step 2.2: Explore Page Integration

**Update:** `app/explore/explore-client.tsx`

```typescript
// Add view mode toggle
const [viewMode, setViewMode] = useState<'grid' | 'quick'>('quick');

// In the UI
<div className="flex items-center gap-2 mb-6">
  <span className="text-sm text-muted-foreground">View:</span>
  <Button
    variant={viewMode === 'quick' ? 'default' : 'outline'}
    size="sm"
    onClick={() => setViewMode('quick')}
  >
    Quick Read
  </Button>
  <Button
    variant={viewMode === 'grid' ? 'default' : 'outline'}
    size="sm"
    onClick={() => setViewMode('grid')}
  >
    Full Cards
  </Button>
</div>

// Render based on mode
{viewMode === 'quick' ? (
  <div className="space-y-4">
    {posts.map(post => (
      <NewsletterQuickCard key={post.id} post={post} />
    ))}
  </div>
) : (
  // Existing grid view
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {posts.map(post => (
      <ExistingPostCard key={post.id} post={post} />
    ))}
  </div>
)}
```

### Step 2.3: API Endpoint for Quick Read Posts

**File:** `app/api/posts/quick-read/route.ts`

```typescript
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const tag = searchParams.get('tag');

  const where: any = {
    status: 'PUBLISHED',
    hasSummary: true,
  };

  if (tag) {
    where.aiTags = { has: tag };
  }

  const posts = await prisma.post.findMany({
    where,
    orderBy: { publishedAt: 'desc' },
    skip: (page - 1) * limit,
    take: limit,
    select: {
      id: true,
      title: true,
      slug: true,
      aiHeadline: true,
      aiTakeaways: true,
      aiKeyStats: true,
      aiTags: true,
      summaryReadTime: true,
      publishedAt: true,
      author: {
        select: {
          name: true,
          image: true,
          newspaper: {
            select: { name: true },
          },
        },
      },
    },
  });

  // Calculate full read time (words / 200 wpm)
  const postsWithReadTime = posts.map(post => ({
    ...post,
    fullReadTime: 5, // Placeholder, calculate from content length
  }));

  const total = await prisma.post.count({ where });

  return NextResponse.json({
    posts: postsWithReadTime,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
}
```

---

## Phase 3: Inbox Quick Read Mode

### Estimated Time: 6-8 hours

### Step 3.1: User Reading Preferences

**Add to User model:**

```prisma
enum ReadingMode {
  FULL        // Show full articles by default
  QUICK_READ  // Show AI summaries first
  HEADLINES   // Show titles only
}

model User {
  // ... existing fields ...
  
  readingMode     ReadingMode @default(QUICK_READ)
  quickReadEnabled Boolean    @default(true)
}
```

### Step 3.2: Inbox Quick Read Component

**File:** `components/inbox-quick-list.tsx`

```typescript
"use client";

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronRight, Clock, Sparkles, Eye, EyeOff,
  CheckCircle, Circle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

interface InboxPost {
  id: string;
  title: string;
  slug: string;
  aiHeadline: string | null;
  aiTakeaways: string[];
  summaryReadTime: number;
  isRead: boolean;
  author: {
    name: string;
    newspaper?: { name: string };
  };
  publishedAt: Date;
}

interface InboxQuickListProps {
  posts: InboxPost[];
  onMarkRead: (postId: string) => void;
}

export default function InboxQuickList({ posts, onMarkRead }: InboxQuickListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      {posts.map(post => (
        <motion.div
          key={post.id}
          className={`border rounded-lg overflow-hidden ${
            post.isRead ? 'bg-muted/30' : 'bg-card'
          }`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {/* Collapsed View */}
          <div
            className="p-4 cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => setExpandedId(expandedId === post.id ? null : post.id)}
          >
            <div className="flex items-start gap-3">
              {/* Read Status */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkRead(post.id);
                }}
                className="mt-1"
              >
                {post.isRead ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <Circle className="h-5 w-5 text-muted-foreground" />
                )}
              </button>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-muted-foreground">
                    {post.author.newspaper?.name || post.author.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(post.publishedAt), { addSuffix: true })}
                  </span>
                </div>
                
                <h4 className={`font-medium ${post.isRead ? 'text-muted-foreground' : ''}`}>
                  {post.title}
                </h4>
                
                {post.aiHeadline && (
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                    {post.aiHeadline}
                  </p>
                )}
              </div>

              {/* Expand Icon */}
              <ChevronRight 
                className={`h-5 w-5 text-muted-foreground transition-transform ${
                  expandedId === post.id ? 'rotate-90' : ''
                }`}
              />
            </div>
          </div>

          {/* Expanded Quick Summary */}
          <AnimatePresence>
            {expandedId === post.id && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 pt-2 border-t bg-gradient-to-r from-purple-50/50 to-blue-50/50 dark:from-purple-900/10 dark:to-blue-900/10">
                  {/* Quick Summary */}
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="h-4 w-4 text-purple-500" />
                    <span className="text-sm font-medium">Quick Summary</span>
                    <span className="text-xs text-muted-foreground">
                      ({post.summaryReadTime}s read)
                    </span>
                  </div>

                  <ul className="space-y-2 mb-4">
                    {post.aiTakeaways.map((point, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <span className="text-purple-500 mt-0.5">•</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Link href={`/post/${post.slug}`}>
                      <Button size="sm">
                        Read Full Article
                      </Button>
                    </Link>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => onMarkRead(post.id)}
                    >
                      {post.isRead ? (
                        <><EyeOff className="h-4 w-4 mr-1" /> Mark Unread</>
                      ) : (
                        <><Eye className="h-4 w-4 mr-1" /> Mark Read</>
                      )}
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </div>
  );
}
```

### Step 3.3: Reading Mode Toggle

**File:** `components/reading-mode-toggle.tsx`

```typescript
"use client";

import { useState } from 'react';
import { List, Sparkles, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

type ReadingMode = 'FULL' | 'QUICK_READ' | 'HEADLINES';

interface ReadingModeToggleProps {
  mode: ReadingMode;
  onChange: (mode: ReadingMode) => void;
}

export default function ReadingModeToggle({ mode, onChange }: ReadingModeToggleProps) {
  return (
    <div className="flex items-center gap-1 p-1 bg-muted rounded-lg">
      <Button
        variant={mode === 'HEADLINES' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => onChange('HEADLINES')}
        title="Headlines Only"
      >
        <List className="h-4 w-4" />
      </Button>
      <Button
        variant={mode === 'QUICK_READ' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => onChange('QUICK_READ')}
        title="Quick Read (AI Summaries)"
      >
        <Sparkles className="h-4 w-4" />
      </Button>
      <Button
        variant={mode === 'FULL' ? 'default' : 'ghost'}
        size="sm"
        onClick={() => onChange('FULL')}
        title="Full Articles"
      >
        <FileText className="h-4 w-4" />
      </Button>
    </div>
  );
}
```

---

## Phase 4: Auto-Tagging System

### Estimated Time: 4-5 hours

### Step 4.1: Predefined Tags

```typescript
export const NEWSLETTER_TAGS = [
  'Tech',
  'Business', 
  'Finance',
  'Health',
  'Science',
  'Politics',
  'Culture',
  'Sports',
  'Lifestyle',
  'Career',
  'AI',
  'Crypto',
  'Marketing',
  'Design',
  'Productivity',
  'News',
  'Opinion',
  'Tutorial',
  'Interview',
  'Research',
] as const;

export type NewsletterTag = typeof NEWSLETTER_TAGS[number];
```

### Step 4.2: Tag Filter Component

**File:** `components/tag-filter.tsx`

```typescript
"use client";

import { Badge } from '@/components/ui/badge';
import { NEWSLETTER_TAGS } from '@/lib/constants/tags';

interface TagFilterProps {
  selectedTags: string[];
  onTagToggle: (tag: string) => void;
}

export default function TagFilter({ selectedTags, onTagToggle }: TagFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {NEWSLETTER_TAGS.map(tag => (
        <Badge
          key={tag}
          variant={selectedTags.includes(tag) ? 'default' : 'outline'}
          className="cursor-pointer hover:bg-primary/80 transition-colors"
          onClick={() => onTagToggle(tag)}
        >
          {tag}
        </Badge>
      ))}
    </div>
  );
}
```

### Step 4.3: Tag Analytics

```typescript
// Get popular tags
export async function getPopularTags(limit: number = 10) {
  const posts = await prisma.post.findMany({
    where: { hasSummary: true },
    select: { aiTags: true },
  });

  const tagCounts: Record<string, number> = {};
  posts.forEach(post => {
    post.aiTags.forEach(tag => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });

  return Object.entries(tagCounts)
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
    .map(([tag, count]) => ({ tag, count }));
}
```

---

## Phase 5: Daily Digest Email

### Estimated Time: 5-6 hours

### Step 5.1: Digest Email Template

**File:** `emails/daily-digest.tsx`

```typescript
import {
  Html, Head, Body, Container, Section, Text, 
  Link, Hr, Img, Preview
} from '@react-email/components';

interface DigestPost {
  title: string;
  author: string;
  aiHeadline: string;
  takeaways: string[];
  url: string;
  tags: string[];
}

interface DailyDigestProps {
  userName: string;
  date: string;
  posts: DigestPost[];
  totalUnread: number;
}

export default function DailyDigestEmail({ 
  userName, 
  date, 
  posts,
  totalUnread 
}: DailyDigestProps) {
  return (
    <Html>
      <Head />
      <Preview>Your daily newsletter digest - {posts.length} articles summarized</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          {/* Header */}
          <Section style={styles.header}>
            <Text style={styles.logo}>📧 Letterstack</Text>
            <Text style={styles.title}>Your Daily Digest</Text>
            <Text style={styles.subtitle}>{date} • {posts.length} newsletters</Text>
          </Section>

          {/* Greeting */}
          <Section style={styles.section}>
            <Text style={styles.greeting}>
              Good morning, {userName}! 👋
            </Text>
            <Text style={styles.text}>
              Here's what's worth reading today. We've summarized {posts.length} newsletters 
              so you can catch up in just a few minutes.
            </Text>
          </Section>

          <Hr style={styles.hr} />

          {/* Posts */}
          {posts.map((post, i) => (
            <Section key={i} style={styles.postCard}>
              <Text style={styles.postAuthor}>{post.author}</Text>
              <Link href={post.url} style={styles.postTitle}>
                {post.title}
              </Link>
              <Text style={styles.postHeadline}>{post.aiHeadline}</Text>
              
              {/* Takeaways */}
              <div style={styles.takeaways}>
                {post.takeaways.slice(0, 3).map((point, j) => (
                  <Text key={j} style={styles.takeaway}>
                    • {point}
                  </Text>
                ))}
              </div>

              {/* Tags */}
              <div style={styles.tags}>
                {post.tags.slice(0, 3).map((tag, j) => (
                  <span key={j} style={styles.tag}>{tag}</span>
                ))}
              </div>

              <Link href={post.url} style={styles.readMore}>
                Read full article →
              </Link>
            </Section>
          ))}

          <Hr style={styles.hr} />

          {/* Footer */}
          <Section style={styles.footer}>
            <Text style={styles.footerText}>
              You have {totalUnread} unread newsletters in your inbox.
            </Text>
            <Link href="https://letterstack.com/inbox" style={styles.footerLink}>
              Open Inbox →
            </Link>
            <Text style={styles.footerSmall}>
              Manage your digest preferences in Settings.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

const styles = {
  body: {
    backgroundColor: '#f6f9fc',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  container: {
    backgroundColor: '#ffffff',
    margin: '0 auto',
    padding: '20px',
    maxWidth: '600px',
  },
  header: {
    textAlign: 'center' as const,
    padding: '20px 0',
  },
  logo: {
    fontSize: '24px',
    margin: '0 0 10px 0',
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    margin: '0',
  },
  subtitle: {
    color: '#666',
    fontSize: '14px',
    margin: '5px 0 0 0',
  },
  section: {
    padding: '20px 0',
  },
  greeting: {
    fontSize: '18px',
    fontWeight: '600',
    margin: '0 0 10px 0',
  },
  text: {
    color: '#444',
    fontSize: '14px',
    lineHeight: '1.6',
    margin: '0',
  },
  hr: {
    borderColor: '#eee',
    margin: '20px 0',
  },
  postCard: {
    padding: '20px',
    backgroundColor: '#f9fafb',
    borderRadius: '8px',
    marginBottom: '15px',
  },
  postAuthor: {
    color: '#666',
    fontSize: '12px',
    fontWeight: '500',
    margin: '0 0 5px 0',
    textTransform: 'uppercase' as const,
  },
  postTitle: {
    color: '#111',
    fontSize: '18px',
    fontWeight: 'bold',
    textDecoration: 'none',
    display: 'block',
    marginBottom: '8px',
  },
  postHeadline: {
    color: '#444',
    fontSize: '14px',
    margin: '0 0 12px 0',
  },
  takeaways: {
    marginBottom: '12px',
  },
  takeaway: {
    color: '#555',
    fontSize: '13px',
    margin: '4px 0',
  },
  tags: {
    marginBottom: '12px',
  },
  tag: {
    backgroundColor: '#e5e7eb',
    borderRadius: '12px',
    color: '#374151',
    fontSize: '11px',
    padding: '4px 10px',
    marginRight: '6px',
  },
  readMore: {
    color: '#6366f1',
    fontSize: '14px',
    fontWeight: '500',
    textDecoration: 'none',
  },
  footer: {
    textAlign: 'center' as const,
    padding: '20px 0',
  },
  footerText: {
    color: '#666',
    fontSize: '14px',
    margin: '0 0 10px 0',
  },
  footerLink: {
    color: '#6366f1',
    fontWeight: '500',
    textDecoration: 'none',
  },
  footerSmall: {
    color: '#999',
    fontSize: '12px',
    marginTop: '15px',
  },
};
```

### Step 5.2: Digest Cron Job

**File:** `app/api/cron/send-digest/route.ts`

```typescript
import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import prisma from '@/lib/prisma';
import DailyDigestEmail from '@/emails/daily-digest';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Get users with digest enabled
  const users = await prisma.user.findMany({
    where: {
      digestEnabled: true,
      email: { not: null },
    },
    include: {
      subscriptions: {
        include: {
          newspaper: true,
        },
      },
    },
  });

  let sent = 0;

  for (const user of users) {
    // Get today's posts from subscribed newsletters
    const newspaperIds = user.subscriptions.map(s => s.newspaperId);
    
    const posts = await prisma.post.findMany({
      where: {
        newspaperId: { in: newspaperIds },
        hasSummary: true,
        publishedAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      },
      orderBy: { publishedAt: 'desc' },
      take: 10,
      include: {
        author: true,
        newspaper: true,
      },
    });

    if (posts.length === 0) continue;

    const digestPosts = posts.map(post => ({
      title: post.title,
      author: post.newspaper?.name || post.author.name,
      aiHeadline: post.aiHeadline || '',
      takeaways: post.aiTakeaways,
      url: `https://letterstack.com/post/${post.slug}`,
      tags: post.aiTags,
    }));

    try {
      await resend.emails.send({
        from: 'digest@letterstack.com',
        to: user.email!,
        subject: `📧 Your Daily Digest - ${posts.length} newsletters`,
        react: DailyDigestEmail({
          userName: user.name || 'there',
          date: new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            month: 'long', 
            day: 'numeric' 
          }),
          posts: digestPosts,
          totalUnread: 0, // Calculate from inbox
        }),
      });
      sent++;
    } catch (error) {
      console.error(`Failed to send digest to ${user.email}:`, error);
    }
  }

  return NextResponse.json({ success: true, sent });
}
```

---

## Phase 6: Reading Streaks

### Estimated Time: 4-5 hours

### Step 6.1: Database Schema

```prisma
model ReadingStreak {
  id            String   @id @default(cuid())
  userId        String   @unique
  
  currentStreak Int      @default(0)
  longestStreak Int      @default(0)
  lastReadDate  DateTime?
  
  // Milestones achieved
  milestones    Int[]    // [3, 7, 14, 30, 100, 365]
  
  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  updatedAt     DateTime @updatedAt
  
  @@map("reading_streaks")
}

model ReadingLog {
  id        String   @id @default(cuid())
  userId    String
  postId    String
  readAt    DateTime @default(now())
  duration  Int?     // seconds spent reading
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  
  @@unique([userId, postId, readAt])
  @@index([userId, readAt])
  @@map("reading_logs")
}
```

### Step 6.2: Streak Service

**File:** `lib/services/reading-streak.ts`

```typescript
import prisma from '@/lib/prisma';

const MILESTONES = [3, 7, 14, 30, 100, 365];

export async function recordReading(userId: string, postId: string, duration?: number) {
  // Log the reading
  await prisma.readingLog.create({
    data: {
      userId,
      postId,
      duration,
    },
  });

  // Update streak
  await updateStreak(userId);
}

export async function updateStreak(userId: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  let streak = await prisma.readingStreak.findUnique({
    where: { userId },
  });

  if (!streak) {
    streak = await prisma.readingStreak.create({
      data: { userId, currentStreak: 1, lastReadDate: today },
    });
    return streak;
  }

  const lastRead = streak.lastReadDate;
  
  if (!lastRead) {
    // First reading
    return prisma.readingStreak.update({
      where: { userId },
      data: {
        currentStreak: 1,
        lastReadDate: today,
        longestStreak: Math.max(1, streak.longestStreak),
      },
    });
  }

  const lastReadDate = new Date(lastRead);
  lastReadDate.setHours(0, 0, 0, 0);

  if (lastReadDate.getTime() === today.getTime()) {
    // Already read today, no change
    return streak;
  }

  if (lastReadDate.getTime() === yesterday.getTime()) {
    // Continued streak
    const newStreak = streak.currentStreak + 1;
    const newMilestones = MILESTONES.filter(
      m => m <= newStreak && !streak.milestones.includes(m)
    );

    return prisma.readingStreak.update({
      where: { userId },
      data: {
        currentStreak: newStreak,
        lastReadDate: today,
        longestStreak: Math.max(newStreak, streak.longestStreak),
        milestones: [...streak.milestones, ...newMilestones],
      },
    });
  }

  // Streak broken, reset
  return prisma.readingStreak.update({
    where: { userId },
    data: {
      currentStreak: 1,
      lastReadDate: today,
    },
  });
}

export async function getStreakStats(userId: string) {
  const streak = await prisma.readingStreak.findUnique({
    where: { userId },
  });

  if (!streak) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      milestones: [],
      nextMilestone: MILESTONES[0],
    };
  }

  const nextMilestone = MILESTONES.find(m => m > streak.currentStreak);

  return {
    currentStreak: streak.currentStreak,
    longestStreak: streak.longestStreak,
    milestones: streak.milestones,
    nextMilestone,
    daysToNext: nextMilestone ? nextMilestone - streak.currentStreak : null,
  };
}
```

### Step 6.3: Streak Widget Component

**File:** `components/streak-widget.tsx`

```typescript
"use client";

import { useEffect, useState } from 'react';
import { Flame, Trophy, Target } from 'lucide-react';
import { motion } from 'framer-motion';

interface StreakStats {
  currentStreak: number;
  longestStreak: number;
  nextMilestone: number | null;
  daysToNext: number | null;
}

export default function StreakWidget() {
  const [stats, setStats] = useState<StreakStats | null>(null);

  useEffect(() => {
    fetch('/api/user/streak')
      .then(res => res.json())
      .then(setStats);
  }, []);

  if (!stats) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-4 text-white"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-white/20 rounded-full p-2">
            <Flame className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm opacity-90">Reading Streak</p>
            <p className="text-2xl font-bold">
              {stats.currentStreak} day{stats.currentStreak !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <div className="text-right">
          <div className="flex items-center gap-1 text-sm opacity-90">
            <Trophy className="h-4 w-4" />
            <span>Best: {stats.longestStreak}</span>
          </div>
          {stats.nextMilestone && (
            <div className="flex items-center gap-1 text-sm opacity-90 mt-1">
              <Target className="h-4 w-4" />
              <span>{stats.daysToNext} to {stats.nextMilestone} day badge!</span>
            </div>
          )}
        </div>
      </div>

      {/* Progress bar to next milestone */}
      {stats.nextMilestone && stats.daysToNext && (
        <div className="mt-3">
          <div className="bg-white/20 rounded-full h-2 overflow-hidden">
            <motion.div
              className="bg-white h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ 
                width: `${(stats.currentStreak / stats.nextMilestone) * 100}%` 
              }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      )}
    </motion.div>
  );
}
```

---

## Database Schema

### New/Modified Models

```prisma
// Add to Post model
model Post {
  // ... existing fields ...
  
  // Quick Read Fields
  hasSummary       Boolean   @default(false)
  aiSummary        String?   @db.Text  // Full JSON summary
  aiHeadline       String?             // One-sentence summary
  aiTakeaways      String[]            // Bullet points
  aiKeyStats       String[]            // Important numbers/quotes
  aiTags           String[]            // Auto-generated tags
  summaryReadTime  Int       @default(30) // Seconds
  fullReadTime     Int?                // Minutes (calculated)
  processedAt      DateTime?           // When AI processed it
  
  // Relations
  readingLogs      ReadingLog[]
}

// Add to User model  
model User {
  // ... existing fields ...
  
  readingMode      ReadingMode @default(QUICK_READ)
  quickReadEnabled Boolean     @default(true)
  digestEnabled    Boolean     @default(true)
  digestTime       String      @default("08:00") // HH:MM
  
  // Relations
  readingStreak    ReadingStreak?
  readingLogs      ReadingLog[]
}

// New models (defined above)
// - ReadingStreak
// - ReadingLog
```

---

## API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/posts/quick-read` | GET | Get posts with AI summaries |
| `/api/posts/[id]/summary` | GET | Get summary for specific post |
| `/api/posts/[id]/summary` | POST | Generate summary for a post |
| `/api/user/reading-mode` | PUT | Update user's reading mode |
| `/api/user/streak` | GET | Get user's reading streak |
| `/api/user/reading-log` | POST | Log a reading session |
| `/api/tags/popular` | GET | Get popular tags |
| `/api/cron/process-summaries` | GET | Batch process summaries |
| `/api/cron/send-digest` | GET | Send daily digests |

---

## Implementation Checklist

- [ ] **Phase 1:** AI Summary Generation
  - [ ] Create summary service
  - [ ] Create tags service
  - [ ] Set up background queue
  - [ ] Create cron job
- [ ] **Phase 2:** Explore Quick Read Cards
  - [ ] Build QuickCard component
  - [ ] Integrate into Explore page
  - [ ] Add view mode toggle
- [ ] **Phase 3:** Inbox Quick Read Mode
  - [ ] Build InboxQuickList component
  - [ ] Add reading mode preference
  - [ ] Create mode toggle
- [ ] **Phase 4:** Auto-Tagging System
  - [ ] Define tag constants
  - [ ] Build tag filter component
  - [ ] Add tag analytics
- [ ] **Phase 5:** Daily Digest Email
  - [ ] Create email template
  - [ ] Build digest cron job
  - [ ] Add digest preferences
- [ ] **Phase 6:** Reading Streaks
  - [ ] Add streak models
  - [ ] Build streak service
  - [ ] Create streak widget

---

## Estimated Time

| Phase | Time |
|-------|------|
| Phase 1: AI Summary Generation | 6-8 hours |
| Phase 2: Explore Quick Read Cards | 8-10 hours |
| Phase 3: Inbox Quick Read Mode | 6-8 hours |
| Phase 4: Auto-Tagging System | 4-5 hours |
| Phase 5: Daily Digest Email | 5-6 hours |
| Phase 6: Reading Streaks | 4-5 hours |
| Testing & Polish | 4-6 hours |
| **Total** | **37-48 hours** (~5-6 days) |

---

## Dependencies

```bash
npm install framer-motion @react-email/components resend
```

---

*Document 1 of 3*
*Created: January 31, 2026*
*Covers: Core Features (Phases 1-2) + Easy Wins (Phases 3-6)*
