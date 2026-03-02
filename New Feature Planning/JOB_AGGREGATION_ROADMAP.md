# Job Aggregation & AI Matching Feature Roadmap

> **Feature Overview:** Automatically fetch jobs from external sources, filter by user preferences, match with AI against user's resume, and deliver personalized job recommendations.

---

## 📋 Table of Contents

1. [Feature Overview](#feature-overview)
2. [Architecture](#architecture)
3. [Phase 1: Database Schema](#phase-1-database-schema)
4. [Phase 2: RSS Feed Integration](#phase-2-rss-feed-integration)
5. [Phase 3: Background Job System](#phase-3-background-job-system)
6. [Phase 4: AI Job Matching](#phase-4-ai-job-matching)
7. [Phase 4.5: BYOK - Bring Your Own AI API](#phase-45-byok---bring-your-own-ai-api)
8. [Phase 5: Dashboard UI](#phase-5-dashboard-ui)
9. [Phase 6: Email Notifications](#phase-6-email-notifications)
10. [Phase 7: Inshorts-Style UX (Optional)](#phase-7-inshorts-style-ux-optional)
11. [API Reference](#api-reference)
12. [Environment Variables](#environment-variables)
13. [Legal Considerations](#legal-considerations)

---

## Feature Overview

### User Flow

```
User sets up preferences → System fetches jobs daily → AI matches jobs → User receives top matches
```

### Key Features

| Feature | Description |
|---------|-------------|
| **Multi-Source Aggregation** | Fetch from 5+ job boards via RSS |
| **Smart Filtering** | Filter by keywords, experience level, job type |
| **AI Matching** | Compare jobs against user's resume/profile |
| **BYOK AI Support** | Use your own API keys (OpenAI, Gemini, Claude, DeepSeek, self-hosted) |
| **Daily Digest** | Email top matched jobs daily |
| **Dashboard View** | Browse all matched jobs with AI insights |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           LETTERSTACK                                   │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐              │
│  │   Vercel     │    │   Next.js    │    │   Prisma     │              │
│  │   Cron Job   │───▶│   API Route  │───▶│   Database   │              │
│  │  (Trigger)   │    │  /api/jobs   │    │  PostgreSQL  │              │
│  └──────────────┘    └──────────────┘    └──────────────┘              │
│         │                   │                   ▲                       │
│         │                   │                   │                       │
│         ▼                   ▼                   │                       │
│  ┌──────────────┐    ┌──────────────┐          │                       │
│  │  RSS Parser  │    │  Azure AI    │          │                       │
│  │  (rss-parser)│    │  OpenAI API  │──────────┘                       │
│  └──────────────┘    └──────────────┘                                  │
│         │                                                               │
│         ▼                                                               │
│  ┌──────────────────────────────────────────────────────┐              │
│  │              EXTERNAL JOB SOURCES (RSS)              │              │
│  │  • Remotive  • WeWorkRemotely  • Himalayas          │              │
│  │  • Jobicy    • SmartRemoteJobs • Indeed (limited)    │              │
│  └──────────────────────────────────────────────────────┘              │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Phase 1: Database Schema

### Estimated Time: 2-3 hours

### New Models to Add to `prisma/schema.prisma`

```prisma
// Job Source Configuration
model JobSource {
  id          String   @id @default(cuid())
  name        String   // "Remotive", "WeWorkRemotely", etc.
  url         String   // RSS feed URL
  type        JobSourceType @default(RSS)
  isEnabled   Boolean  @default(true)
  lastFetched DateTime?
  
  // Fetch stats
  totalFetched Int     @default(0)
  errorCount   Int     @default(0)
  lastError    String?
  
  jobs        ExternalJob[]
  
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
  
  @@map("job_sources")
}

enum JobSourceType {
  RSS
  API
  SCRAPE // Not recommended - legal issues
}

// External Jobs (fetched from RSS)
model ExternalJob {
  id              String   @id @default(cuid())
  sourceId        String
  externalId      String?  // Original job ID from source
  
  // Job Details
  title           String
  company         String?
  description     String   @db.Text
  url             String   // Original job URL
  location        String?
  salary          String?
  jobType         String?  // Full-time, Part-time, Contract
  workMode        String?  // Remote, Hybrid, Onsite
  
  // Metadata
  publishedAt     DateTime?
  expiresAt       DateTime?
  
  // Deduplication
  contentHash     String   // MD5 of title+company+url for dedup
  
  // Relations
  source          JobSource @relation(fields: [sourceId], references: [id], onDelete: Cascade)
  matches         JobMatch[]
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@unique([contentHash])
  @@index([sourceId])
  @@index([publishedAt])
  @@map("external_jobs")
}

// User Job Preferences
model JobPreference {
  id              String   @id @default(cuid())
  userId          String   @unique
  
  // Target Roles
  targetTitles    String[] // ["Content Writer", "Marketing Manager"]
  keywords        String[] // ["writing", "seo", "marketing"]
  excludeKeywords String[] // ["senior", "lead", "manager"]
  
  // Filters
  jobTypes        String[] // ["FULL_TIME", "CONTRACT"]
  workModes       String[] // ["REMOTE", "HYBRID"]
  minSalary       Int?
  maxExperience   Int?     // Years
  
  // Resume/Profile for AI Matching
  resumeText      String?  @db.Text
  skills          String[]
  yearsExperience Int?
  
  // Notification Settings
  emailEnabled    Boolean  @default(true)
  emailFrequency  String   @default("DAILY") // DAILY, WEEKLY, REALTIME
  minMatchPercent Int      @default(60) // Only send jobs above this match %
  
  // Relations
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  matches         JobMatch[]
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@map("job_preferences")
}

// AI Job Matches
model JobMatch {
  id              String   @id @default(cuid())
  userId          String
  jobId           String
  preferenceId    String
  
  // AI Analysis
  matchPercent    Int      // 0-100
  matchReason     String?  @db.Text // AI explanation
  advice          String?  @db.Text // AI career advice
  qualification   MatchQualification // PERFECT, OVERQUALIFIED, UNDERQUALIFIED
  
  // User Actions
  isViewed        Boolean  @default(false)
  isSaved         Boolean  @default(false)
  isApplied       Boolean  @default(false)
  isHidden        Boolean  @default(false)
  
  // Relations
  user            User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  job             ExternalJob  @relation(fields: [jobId], references: [id], onDelete: Cascade)
  preference      JobPreference @relation(fields: [preferenceId], references: [id], onDelete: Cascade)
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@unique([userId, jobId])
  @@index([userId, matchPercent])
  @@index([userId, createdAt])
  @@map("job_matches")
}

enum MatchQualification {
  PERFECT
  OVERQUALIFIED
  UNDERQUALIFIED
  PARTIAL
}

// Job Fetch Logs (for debugging)
model JobFetchLog {
  id          String   @id @default(cuid())
  sourceId    String?
  status      String   // SUCCESS, ERROR
  jobsFetched Int      @default(0)
  newJobs     Int      @default(0)
  duplicates  Int      @default(0)
  errorMessage String?
  duration    Int      // milliseconds
  
  createdAt   DateTime @default(now())
  
  @@index([createdAt])
  @@map("job_fetch_logs")
}

// User AI Configuration (BYOK - Bring Your Own Key)
model UserAIConfig {
  id              String   @id @default(cuid())
  userId          String   @unique
  
  // AI Provider Selection
  provider        AIProvider @default(SYSTEM_DEFAULT)
  
  // API Configuration (encrypted at rest)
  apiKey          String?  @db.Text // Encrypted
  apiEndpoint     String?  // For self-hosted or Azure
  modelName       String?  // e.g., "gpt-4", "claude-3-opus", "gemini-1.5-pro"
  
  // Self-hosted / Ollama config
  baseUrl         String?  // e.g., "http://localhost:11434"
  
  // Usage tracking
  totalTokensUsed Int      @default(0)
  lastUsedAt      DateTime?
  
  // Validation
  isValidated     Boolean  @default(false)
  validatedAt     DateTime?
  
  // Relations
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@map("user_ai_configs")
}

enum AIProvider {
  SYSTEM_DEFAULT  // Use platform's AI (Azure OpenAI)
  OPENAI          // OpenAI API
  AZURE_OPENAI    // Azure OpenAI
  GEMINI          // Google Gemini
  CLAUDE          // Anthropic Claude
  DEEPSEEK        // DeepSeek
  OLLAMA          // Self-hosted Ollama
  CUSTOM          // Any OpenAI-compatible API
}
```

### Migration Steps

```bash
# 1. Add models to schema.prisma
# 2. Generate migration
npx prisma migrate dev --name add_job_aggregation_models

# 3. Generate client
npx prisma generate
```

---

## Phase 2: RSS Feed Integration

### Estimated Time: 4-5 hours

### Step 2.1: Install Dependencies

```bash
npm install rss-parser crypto
```

### Step 2.2: Create RSS Parser Service

**File:** `lib/services/job-fetcher.ts`

```typescript
import Parser from 'rss-parser';
import crypto from 'crypto';
import prisma from '@/lib/prisma';

const parser = new Parser({
  customFields: {
    item: ['content:encoded', 'dc:creator', 'enclosure']
  }
});

// Supported RSS Sources
export const JOB_SOURCES = [
  {
    name: 'Remotive',
    url: 'https://remotive.com/remote-jobs/feed',
    extractors: {
      company: (item: any) => item.creator || extractCompanyFromTitle(item.title),
      description: (item: any) => item.contentSnippet || item.content,
    }
  },
  {
    name: 'WeWorkRemotely',
    url: 'https://weworkremotely.com/remote-jobs.rss',
    extractors: {
      company: (item: any) => extractCompanyFromTitle(item.title),
      description: (item: any) => item.contentSnippet,
    }
  },
  {
    name: 'Himalayas',
    url: 'https://himalayas.app/jobs/rss',
    extractors: {
      company: (item: any) => item['dc:creator'],
      description: (item: any) => item['content:encoded'] || item.content,
    }
  },
  {
    name: 'Jobicy',
    url: 'https://jobicy.com/?feed=job_feed',
    extractors: {
      company: (item: any) => extractCompanyFromTitle(item.title),
      description: (item: any) => item.contentSnippet,
    }
  },
  {
    name: 'SmartRemoteJobs',
    url: 'https://www.smartremotejobs.com/feed/all.rss',
    extractors: {
      company: (item: any) => extractCompanyFromTitle(item.title),
      description: (item: any) => item.content,
    }
  },
];

function extractCompanyFromTitle(title: string): string | null {
  // Pattern: "Job Title at Company Name" or "Company Name: Job Title"
  const atMatch = title.match(/at\s+(.+)$/i);
  if (atMatch) return atMatch[1].trim();
  
  const colonMatch = title.match(/^(.+?):\s*/);
  if (colonMatch) return colonMatch[1].trim();
  
  return null;
}

function generateContentHash(title: string, company: string | null, url: string): string {
  const content = `${title}|${company || ''}|${url}`.toLowerCase();
  return crypto.createHash('md5').update(content).digest('hex');
}

export async function fetchJobsFromSource(sourceId: string) {
  const source = await prisma.jobSource.findUnique({ where: { id: sourceId } });
  if (!source || !source.isEnabled) return null;

  const startTime = Date.now();
  let jobsFetched = 0;
  let newJobs = 0;
  let duplicates = 0;

  try {
    const feed = await parser.parseURL(source.url);
    jobsFetched = feed.items.length;

    for (const item of feed.items) {
      const sourceConfig = JOB_SOURCES.find(s => s.name === source.name);
      
      const job = {
        title: item.title || 'Untitled',
        company: sourceConfig?.extractors.company(item) || null,
        description: sourceConfig?.extractors.description(item) || item.content || '',
        url: item.link || '',
        publishedAt: item.pubDate ? new Date(item.pubDate) : null,
        contentHash: generateContentHash(
          item.title || '',
          sourceConfig?.extractors.company(item) || null,
          item.link || ''
        ),
      };

      try {
        await prisma.externalJob.create({
          data: {
            ...job,
            sourceId: source.id,
          },
        });
        newJobs++;
      } catch (e: any) {
        if (e.code === 'P2002') {
          duplicates++;
        } else {
          throw e;
        }
      }
    }

    // Update source stats
    await prisma.jobSource.update({
      where: { id: sourceId },
      data: {
        lastFetched: new Date(),
        totalFetched: { increment: newJobs },
        errorCount: 0,
        lastError: null,
      },
    });

    // Log success
    await prisma.jobFetchLog.create({
      data: {
        sourceId,
        status: 'SUCCESS',
        jobsFetched,
        newJobs,
        duplicates,
        duration: Date.now() - startTime,
      },
    });

    return { success: true, jobsFetched, newJobs, duplicates };

  } catch (error: any) {
    // Update error stats
    await prisma.jobSource.update({
      where: { id: sourceId },
      data: {
        errorCount: { increment: 1 },
        lastError: error.message,
      },
    });

    // Log error
    await prisma.jobFetchLog.create({
      data: {
        sourceId,
        status: 'ERROR',
        jobsFetched: 0,
        errorMessage: error.message,
        duration: Date.now() - startTime,
      },
    });

    throw error;
  }
}

export async function fetchAllJobs() {
  const sources = await prisma.jobSource.findMany({
    where: { isEnabled: true },
  });

  const results = await Promise.allSettled(
    sources.map(source => fetchJobsFromSource(source.id))
  );

  return results.map((result, index) => ({
    source: sources[index].name,
    ...(result.status === 'fulfilled' ? result.value : { error: result.reason.message }),
  }));
}
```

### Step 2.3: Create API Route

**File:** `app/api/jobs/fetch/route.ts`

```typescript
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { fetchAllJobs } from '@/lib/services/job-fetcher';

export async function POST(request: Request) {
  const session = await auth();
  
  // Optional: Restrict to admin users
  // if (!session?.user?.isAdmin) {
  //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  // }

  try {
    const results = await fetchAllJobs();
    return NextResponse.json({ success: true, results });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

---

## Phase 3: Background Job System

### Estimated Time: 2-3 hours

### Option A: Vercel Cron (Recommended for Vercel deployments)

**File:** `vercel.json`

```json
{
  "crons": [
    {
      "path": "/api/cron/fetch-jobs",
      "schedule": "0 6 * * *"
    },
    {
      "path": "/api/cron/match-jobs",
      "schedule": "0 7 * * *"
    },
    {
      "path": "/api/cron/send-digests",
      "schedule": "0 8 * * *"
    }
  ]
}
```

**File:** `app/api/cron/fetch-jobs/route.ts`

```typescript
import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { fetchAllJobs } from '@/lib/services/job-fetcher';

export async function GET(request: Request) {
  // Verify cron secret (security)
  const headersList = headers();
  const authHeader = headersList.get('authorization');
  
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const results = await fetchAllJobs();
    return NextResponse.json({ success: true, results });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

### Option B: Trigger.dev (For more complex workflows)

```bash
npm install @trigger.dev/sdk @trigger.dev/nextjs
```

**File:** `trigger/jobs.ts`

```typescript
import { client } from '@/trigger';
import { cronTrigger } from '@trigger.dev/sdk';
import { fetchAllJobs } from '@/lib/services/job-fetcher';

client.defineJob({
  id: 'fetch-external-jobs',
  name: 'Fetch External Jobs',
  version: '1.0.0',
  trigger: cronTrigger({
    cron: '0 6 * * *', // 6 AM daily
  }),
  run: async (payload, io, ctx) => {
    await io.runTask('fetch-jobs', async () => {
      return await fetchAllJobs();
    });
  },
});
```

---

## Phase 4: AI Job Matching

### Estimated Time: 6-8 hours

### Step 4.1: Create AI Matching Service

**File:** `lib/services/job-matcher.ts`

```typescript
import { AzureOpenAI } from 'openai';
import prisma from '@/lib/prisma';

const client = new AzureOpenAI({
  apiKey: process.env.AZURE_OPENAI_API_KEY,
  endpoint: process.env.AZURE_OPENAI_ENDPOINT,
  apiVersion: '2024-02-15-preview',
});

const SYSTEM_PROMPT = `You are an expert job-resume matcher. Analyze the job description against the candidate's profile and provide:
1. match_percent: 0-100 score
2. qualification: PERFECT, OVERQUALIFIED, UNDERQUALIFIED, or PARTIAL
3. reason: Brief explanation of the match
4. advice: Career advice for this opportunity

Respond in JSON format:
{
  "match_percent": number,
  "qualification": string,
  "reason": string,
  "advice": string
}`;

export async function matchJobWithProfile(
  job: { title: string; description: string; company: string | null },
  profile: { resumeText: string; skills: string[]; yearsExperience: number | null }
) {
  const userPrompt = `
JOB:
Title: ${job.title}
Company: ${job.company || 'Unknown'}
Description: ${job.description.substring(0, 2000)}

CANDIDATE PROFILE:
Resume: ${profile.resumeText?.substring(0, 1500) || 'Not provided'}
Skills: ${profile.skills.join(', ')}
Experience: ${profile.yearsExperience || 'Not specified'} years
`;

  try {
    const response = await client.chat.completions.create({
      model: process.env.AZURE_OPENAI_DEPLOYMENT_NAME || 'gpt-4',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      matchPercent: Math.min(100, Math.max(0, result.match_percent || 0)),
      qualification: result.qualification || 'PARTIAL',
      reason: result.reason || '',
      advice: result.advice || '',
    };
  } catch (error) {
    console.error('AI matching error:', error);
    return null;
  }
}

export async function processUserJobMatches(userId: string) {
  // Get user preferences
  const preference = await prisma.jobPreference.findUnique({
    where: { userId },
  });

  if (!preference) return { processed: 0 };

  // Get unmatched jobs (last 24 hours)
  const recentJobs = await prisma.externalJob.findMany({
    where: {
      createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      matches: { none: { userId } },
    },
    take: 50, // Limit to avoid API costs
  });

  // Filter by keywords first (before AI to save costs)
  const filteredJobs = recentJobs.filter(job => {
    const titleLower = job.title.toLowerCase();
    const descLower = job.description.toLowerCase();
    
    // Check include keywords
    const hasKeyword = preference.keywords.some(kw => 
      titleLower.includes(kw.toLowerCase()) || descLower.includes(kw.toLowerCase())
    );
    
    // Check exclude keywords
    const hasExclude = preference.excludeKeywords.some(kw =>
      titleLower.includes(kw.toLowerCase())
    );

    return hasKeyword && !hasExclude;
  });

  let processed = 0;

  for (const job of filteredJobs) {
    const match = await matchJobWithProfile(
      { title: job.title, description: job.description, company: job.company },
      {
        resumeText: preference.resumeText || '',
        skills: preference.skills,
        yearsExperience: preference.yearsExperience,
      }
    );

    if (match && match.matchPercent >= preference.minMatchPercent) {
      await prisma.jobMatch.create({
        data: {
          userId,
          jobId: job.id,
          preferenceId: preference.id,
          matchPercent: match.matchPercent,
          matchReason: match.reason,
          advice: match.advice,
          qualification: match.qualification as any,
        },
      });
      processed++;
    }
  }

  return { processed, total: filteredJobs.length };
}
```

### Step 4.2: Create Matching Cron Route

**File:** `app/api/cron/match-jobs/route.ts`

```typescript
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { processUserJobMatches } from '@/lib/services/job-matcher';

export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Get all users with job preferences
  const preferences = await prisma.jobPreference.findMany({
    select: { userId: true },
  });

  const results = [];

  for (const pref of preferences) {
    try {
      const result = await processUserJobMatches(pref.userId);
      results.push({ userId: pref.userId, ...result });
    } catch (error: any) {
      results.push({ userId: pref.userId, error: error.message });
    }
  }

  return NextResponse.json({ success: true, results });
}
```

---

## Phase 4.5: BYOK - Bring Your Own AI API

### Estimated Time: 6-8 hours

> **BYOK (Bring Your Own Key)** allows users to configure their own AI API keys instead of using the platform's default AI. This gives users flexibility, privacy, and potentially cost savings.

### Supported AI Providers

| Provider | API Type | Models | Notes |
|----------|----------|--------|-------|
| **System Default** | Azure OpenAI | GPT-4, GPT-4o | Platform-provided, no setup needed |
| **OpenAI** | OpenAI API | GPT-4, GPT-4o, GPT-3.5 | Requires API key |
| **Azure OpenAI** | Azure | GPT-4, GPT-4o | Requires endpoint + key |
| **Google Gemini** | Google AI | Gemini 1.5 Pro/Flash | Requires API key |
| **Anthropic Claude** | Anthropic | Claude 3.5 Sonnet, Opus | Requires API key |
| **DeepSeek** | DeepSeek | DeepSeek Chat, Coder | Requires API key |
| **Ollama** | Self-hosted | Llama, Mistral, etc. | Local installation |
| **Custom** | Any OpenAI-compatible | Varies | Any compatible endpoint |

### Step 4.5.1: Install Provider SDKs

```bash
npm install openai @anthropic-ai/sdk @google/generative-ai
```

### Step 4.5.2: Create Multi-Provider AI Client

**File:** `lib/services/ai-provider.ts`

```typescript
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import prisma from '@/lib/prisma';
import { decrypt } from '@/lib/encryption'; // You'll need to implement this

export type AIProvider = 
  | 'SYSTEM_DEFAULT' 
  | 'OPENAI' 
  | 'AZURE_OPENAI' 
  | 'GEMINI' 
  | 'CLAUDE' 
  | 'DEEPSEEK' 
  | 'OLLAMA' 
  | 'CUSTOM';

interface AIConfig {
  provider: AIProvider;
  apiKey?: string;
  apiEndpoint?: string;
  modelName?: string;
  baseUrl?: string;
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface AIResponse {
  content: string;
  tokensUsed?: number;
}

// Get user's AI configuration
export async function getUserAIConfig(userId: string): Promise<AIConfig> {
  const config = await prisma.userAIConfig.findUnique({
    where: { userId },
  });

  if (!config || config.provider === 'SYSTEM_DEFAULT') {
    return {
      provider: 'SYSTEM_DEFAULT',
      apiKey: process.env.AZURE_OPENAI_API_KEY,
      apiEndpoint: process.env.AZURE_OPENAI_ENDPOINT,
      modelName: process.env.AZURE_OPENAI_DEPLOYMENT_NAME || 'gpt-4',
    };
  }

  return {
    provider: config.provider as AIProvider,
    apiKey: config.apiKey ? await decrypt(config.apiKey) : undefined,
    apiEndpoint: config.apiEndpoint || undefined,
    modelName: config.modelName || undefined,
    baseUrl: config.baseUrl || undefined,
  };
}

// Create provider-specific client and send message
export async function sendAIMessage(
  userId: string,
  messages: ChatMessage[],
  options?: { temperature?: number; jsonMode?: boolean }
): Promise<AIResponse> {
  const config = await getUserAIConfig(userId);

  switch (config.provider) {
    case 'SYSTEM_DEFAULT':
    case 'AZURE_OPENAI':
      return await sendAzureOpenAI(config, messages, options);
    
    case 'OPENAI':
      return await sendOpenAI(config, messages, options);
    
    case 'GEMINI':
      return await sendGemini(config, messages, options);
    
    case 'CLAUDE':
      return await sendClaude(config, messages, options);
    
    case 'DEEPSEEK':
      return await sendDeepSeek(config, messages, options);
    
    case 'OLLAMA':
      return await sendOllama(config, messages, options);
    
    case 'CUSTOM':
      return await sendCustomOpenAICompatible(config, messages, options);
    
    default:
      throw new Error(`Unsupported AI provider: ${config.provider}`);
  }
}

// Azure OpenAI Implementation
async function sendAzureOpenAI(
  config: AIConfig,
  messages: ChatMessage[],
  options?: { temperature?: number; jsonMode?: boolean }
): Promise<AIResponse> {
  const client = new OpenAI({
    apiKey: config.apiKey,
    baseURL: `${config.apiEndpoint}/openai/deployments/${config.modelName}`,
    defaultQuery: { 'api-version': '2024-02-15-preview' },
    defaultHeaders: { 'api-key': config.apiKey },
  });

  const response = await client.chat.completions.create({
    model: config.modelName || 'gpt-4',
    messages,
    temperature: options?.temperature ?? 0.3,
    response_format: options?.jsonMode ? { type: 'json_object' } : undefined,
  });

  return {
    content: response.choices[0].message.content || '',
    tokensUsed: response.usage?.total_tokens,
  };
}

// OpenAI Implementation
async function sendOpenAI(
  config: AIConfig,
  messages: ChatMessage[],
  options?: { temperature?: number; jsonMode?: boolean }
): Promise<AIResponse> {
  const client = new OpenAI({ apiKey: config.apiKey });

  const response = await client.chat.completions.create({
    model: config.modelName || 'gpt-4',
    messages,
    temperature: options?.temperature ?? 0.3,
    response_format: options?.jsonMode ? { type: 'json_object' } : undefined,
  });

  return {
    content: response.choices[0].message.content || '',
    tokensUsed: response.usage?.total_tokens,
  };
}

// Google Gemini Implementation
async function sendGemini(
  config: AIConfig,
  messages: ChatMessage[],
  options?: { temperature?: number; jsonMode?: boolean }
): Promise<AIResponse> {
  const genAI = new GoogleGenerativeAI(config.apiKey!);
  const model = genAI.getGenerativeModel({ 
    model: config.modelName || 'gemini-1.5-pro',
  });

  // Convert messages to Gemini format
  const systemMessage = messages.find(m => m.role === 'system')?.content || '';
  const userMessages = messages.filter(m => m.role !== 'system');
  
  const chat = model.startChat({
    history: userMessages.slice(0, -1).map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    })),
    generationConfig: {
      temperature: options?.temperature ?? 0.3,
    },
  });

  const lastMessage = userMessages[userMessages.length - 1];
  const prompt = systemMessage 
    ? `${systemMessage}\n\n${lastMessage.content}`
    : lastMessage.content;

  const result = await chat.sendMessage(prompt);
  const response = result.response;

  return {
    content: response.text(),
    tokensUsed: response.usageMetadata?.totalTokenCount,
  };
}

// Anthropic Claude Implementation
async function sendClaude(
  config: AIConfig,
  messages: ChatMessage[],
  options?: { temperature?: number; jsonMode?: boolean }
): Promise<AIResponse> {
  const client = new Anthropic({ apiKey: config.apiKey });

  const systemMessage = messages.find(m => m.role === 'system')?.content;
  const otherMessages = messages.filter(m => m.role !== 'system');

  const response = await client.messages.create({
    model: config.modelName || 'claude-3-sonnet-20240229',
    max_tokens: 4096,
    system: systemMessage,
    messages: otherMessages.map(m => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    })),
  });

  const textContent = response.content.find(c => c.type === 'text');
  
  return {
    content: textContent?.text || '',
    tokensUsed: response.usage?.input_tokens + response.usage?.output_tokens,
  };
}

// DeepSeek Implementation (OpenAI-compatible)
async function sendDeepSeek(
  config: AIConfig,
  messages: ChatMessage[],
  options?: { temperature?: number; jsonMode?: boolean }
): Promise<AIResponse> {
  const client = new OpenAI({
    apiKey: config.apiKey,
    baseURL: 'https://api.deepseek.com/v1',
  });

  const response = await client.chat.completions.create({
    model: config.modelName || 'deepseek-chat',
    messages,
    temperature: options?.temperature ?? 0.3,
    response_format: options?.jsonMode ? { type: 'json_object' } : undefined,
  });

  return {
    content: response.choices[0].message.content || '',
    tokensUsed: response.usage?.total_tokens,
  };
}

// Ollama Implementation (Self-hosted)
async function sendOllama(
  config: AIConfig,
  messages: ChatMessage[],
  options?: { temperature?: number; jsonMode?: boolean }
): Promise<AIResponse> {
  const client = new OpenAI({
    apiKey: 'ollama', // Ollama doesn't need a real key
    baseURL: config.baseUrl || 'http://localhost:11434/v1',
  });

  const response = await client.chat.completions.create({
    model: config.modelName || 'llama2',
    messages,
    temperature: options?.temperature ?? 0.3,
  });

  return {
    content: response.choices[0].message.content || '',
    tokensUsed: response.usage?.total_tokens,
  };
}

// Custom OpenAI-compatible Implementation
async function sendCustomOpenAICompatible(
  config: AIConfig,
  messages: ChatMessage[],
  options?: { temperature?: number; jsonMode?: boolean }
): Promise<AIResponse> {
  const client = new OpenAI({
    apiKey: config.apiKey,
    baseURL: config.baseUrl || config.apiEndpoint,
  });

  const response = await client.chat.completions.create({
    model: config.modelName || 'default',
    messages,
    temperature: options?.temperature ?? 0.3,
    response_format: options?.jsonMode ? { type: 'json_object' } : undefined,
  });

  return {
    content: response.choices[0].message.content || '',
    tokensUsed: response.usage?.total_tokens,
  };
}

// Validate user's API configuration
export async function validateAIConfig(config: Partial<AIConfig>): Promise<{
  valid: boolean;
  error?: string;
  modelInfo?: string;
}> {
  try {
    const testMessages: ChatMessage[] = [
      { role: 'user', content: 'Say "API connection successful" in exactly 4 words.' },
    ];

    // Create a temporary config for testing
    const testConfig: AIConfig = {
      provider: config.provider || 'OPENAI',
      apiKey: config.apiKey,
      apiEndpoint: config.apiEndpoint,
      modelName: config.modelName,
      baseUrl: config.baseUrl,
    };

    let response: AIResponse;

    switch (testConfig.provider) {
      case 'OPENAI':
        response = await sendOpenAI(testConfig, testMessages, { temperature: 0 });
        break;
      case 'GEMINI':
        response = await sendGemini(testConfig, testMessages, { temperature: 0 });
        break;
      case 'CLAUDE':
        response = await sendClaude(testConfig, testMessages, { temperature: 0 });
        break;
      case 'DEEPSEEK':
        response = await sendDeepSeek(testConfig, testMessages, { temperature: 0 });
        break;
      case 'OLLAMA':
        response = await sendOllama(testConfig, testMessages, { temperature: 0 });
        break;
      case 'CUSTOM':
        response = await sendCustomOpenAICompatible(testConfig, testMessages, { temperature: 0 });
        break;
      default:
        return { valid: false, error: 'Unsupported provider' };
    }

    return {
      valid: true,
      modelInfo: `Connected successfully. Model: ${config.modelName || 'default'}`,
    };
  } catch (error: any) {
    return {
      valid: false,
      error: error.message || 'Failed to connect to AI provider',
    };
  }
}
```

### Step 4.5.3: Create Encryption Utility

**File:** `lib/encryption.ts`

```typescript
import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex');
const IV_LENGTH = 16;

export async function encrypt(text: string): Promise<string> {
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(
    'aes-256-cbc',
    Buffer.from(ENCRYPTION_KEY.slice(0, 32)),
    iv
  );
  let encrypted = cipher.update(text);
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  return iv.toString('hex') + ':' + encrypted.toString('hex');
}

export async function decrypt(text: string): Promise<string> {
  const parts = text.split(':');
  const iv = Buffer.from(parts.shift()!, 'hex');
  const encryptedText = Buffer.from(parts.join(':'), 'hex');
  const decipher = crypto.createDecipheriv(
    'aes-256-cbc',
    Buffer.from(ENCRYPTION_KEY.slice(0, 32)),
    iv
  );
  let decrypted = decipher.update(encryptedText);
  decrypted = Buffer.concat([decrypted, decipher.final()]);
  return decrypted.toString();
}
```

### Step 4.5.4: Create AI Settings API

**File:** `app/api/user/ai-config/route.ts`

```typescript
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { encrypt } from '@/lib/encryption';
import { validateAIConfig } from '@/lib/services/ai-provider';

// GET: Retrieve user's AI configuration
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const config = await prisma.userAIConfig.findUnique({
    where: { userId: session.user.id },
    select: {
      provider: true,
      apiEndpoint: true,
      modelName: true,
      baseUrl: true,
      isValidated: true,
      validatedAt: true,
      totalTokensUsed: true,
      lastUsedAt: true,
      // Note: apiKey is NOT returned for security
    },
  });

  return NextResponse.json({ config: config || { provider: 'SYSTEM_DEFAULT' } });
}

// PUT: Update user's AI configuration
export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const { provider, apiKey, apiEndpoint, modelName, baseUrl, validate } = body;

  // Validate the configuration before saving
  if (validate && provider !== 'SYSTEM_DEFAULT') {
    const validation = await validateAIConfig({
      provider,
      apiKey,
      apiEndpoint,
      modelName,
      baseUrl,
    });

    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error, valid: false },
        { status: 400 }
      );
    }
  }

  // Encrypt the API key before storing
  const encryptedApiKey = apiKey ? await encrypt(apiKey) : null;

  const config = await prisma.userAIConfig.upsert({
    where: { userId: session.user.id },
    update: {
      provider,
      apiKey: encryptedApiKey,
      apiEndpoint,
      modelName,
      baseUrl,
      isValidated: validate ? true : false,
      validatedAt: validate ? new Date() : null,
    },
    create: {
      userId: session.user.id,
      provider,
      apiKey: encryptedApiKey,
      apiEndpoint,
      modelName,
      baseUrl,
      isValidated: validate ? true : false,
      validatedAt: validate ? new Date() : null,
    },
  });

  return NextResponse.json({
    success: true,
    config: {
      provider: config.provider,
      modelName: config.modelName,
      isValidated: config.isValidated,
    },
  });
}

// DELETE: Reset to system default
export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await prisma.userAIConfig.deleteMany({
    where: { userId: session.user.id },
  });

  return NextResponse.json({ success: true });
}
```

### Step 4.5.5: AI Settings UI Component

**File:** `app/dashboard/settings/ai/page.tsx`

**Features to implement:**
- Provider dropdown (System Default, OpenAI, Gemini, Claude, DeepSeek, Ollama, Custom)
- Conditional fields based on provider:
  - OpenAI/DeepSeek: API Key, Model dropdown
  - Azure OpenAI: API Key, Endpoint, Deployment Name
  - Gemini: API Key, Model dropdown
  - Claude: API Key, Model dropdown
  - Ollama: Base URL, Model name
  - Custom: Base URL, API Key, Model name
- "Test Connection" button
- Validation status indicator
- Usage stats (tokens used, last used)
- "Reset to Default" button

**UI Mockup:**

```
┌─────────────────────────────────────────────────────────────┐
│  AI Configuration Settings                                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  AI Provider:  [▼ OpenAI                              ]     │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ API Key:    [••••••••••••••••••••••••••••••]        │   │
│  │             ⚠️ Your key is encrypted and stored     │   │
│  │                securely                             │   │
│  │                                                     │   │
│  │ Model:      [▼ gpt-4                           ]    │   │
│  │             Options: gpt-4, gpt-4o, gpt-3.5-turbo   │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Status: ✅ Validated (Jan 31, 2026)                        │
│  Usage: 12,450 tokens used                                  │
│                                                             │
│  [ Test Connection ]  [ Save ]  [ Reset to Default ]        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Step 4.5.6: Update Job Matcher to Use User's AI

**Update:** `lib/services/job-matcher.ts`

Replace the direct Azure OpenAI call with the multi-provider client:

```typescript
import { sendAIMessage } from '@/lib/services/ai-provider';

export async function matchJobWithProfile(
  userId: string, // Add userId parameter
  job: { title: string; description: string; company: string | null },
  profile: { resumeText: string; skills: string[]; yearsExperience: number | null }
) {
  const messages = [
    { role: 'system' as const, content: SYSTEM_PROMPT },
    { role: 'user' as const, content: createUserPrompt(job, profile) },
  ];

  try {
    // Use user's configured AI provider
    const response = await sendAIMessage(userId, messages, {
      temperature: 0.3,
      jsonMode: true,
    });

    const result = JSON.parse(response.content);
    
    // Track token usage
    if (response.tokensUsed) {
      await prisma.userAIConfig.update({
        where: { userId },
        data: {
          totalTokensUsed: { increment: response.tokensUsed },
          lastUsedAt: new Date(),
        },
      });
    }

    return {
      matchPercent: Math.min(100, Math.max(0, result.match_percent || 0)),
      qualification: result.qualification || 'PARTIAL',
      reason: result.reason || '',
      advice: result.advice || '',
    };
  } catch (error) {
    console.error('AI matching error:', error);
    return null;
  }
}
```

### Environment Variables for BYOK

Add to `.env`:

```env
# Encryption key for storing API keys securely (generate a random 32-char hex string)
ENCRYPTION_KEY=your-32-character-encryption-key-here
```

---

## Phase 5: Dashboard UI


### Estimated Time: 8-10 hours

### Step 5.1: Job Sources Management Page

**File:** `app/dashboard/jobs/sources/page.tsx`

Features:
- List all configured job sources
- Add/edit/delete sources
- View fetch stats (last fetched, errors, total jobs)
- Toggle enable/disable
- Manual fetch trigger button

### Step 5.2: User Preferences Page

**File:** `app/dashboard/jobs/preferences/page.tsx`

Features:
- Target job titles (multi-select/tags)
- Include keywords
- Exclude keywords
- Job type filters (Full-time, Contract, etc.)
- Work mode filters (Remote, Hybrid, Onsite)
- Minimum match percentage slider
- Resume text area or file upload
- Skills input
- Years of experience
- Email notification toggle

### Step 5.3: Job Matches Feed

**File:** `app/jobs/matches/page.tsx`

Features:
- List of matched jobs with:
  - Match percentage badge
  - Job title & company
  - AI match reason
  - AI career advice (expandable)
  - Quick actions: Save, Hide, Apply (external link)
- Filters: Match %, Date, Status (New/Viewed/Saved)
- Sort: Match %, Date
- Infinite scroll pagination

### UI Component Structure

```
/dashboard/jobs
├── /sources          # Admin: Manage RSS sources
├── /preferences      # User: Set job preferences  
└── /matches          # User: View matched jobs

/jobs
├── page.tsx          # Public job board (existing)
└── /matches          # Authenticated: Personal matches
```

---

## Phase 6: Email Notifications

### Estimated Time: 3-4 hours

### Step 6.1: Email Template

**File:** `emails/job-digest.tsx` (React Email)

```typescript
import { Html, Head, Body, Container, Section, Text, Link, Hr } from '@react-email/components';

interface JobDigestProps {
  userName: string;
  jobs: Array<{
    title: string;
    company: string;
    matchPercent: number;
    advice: string;
    url: string;
  }>;
  date: string;
}

export default function JobDigestEmail({ userName, jobs, date }: JobDigestProps) {
  return (
    <Html>
      <Head />
      <Body style={{ fontFamily: 'Arial, sans-serif' }}>
        <Container>
          <Text>Hi {userName},</Text>
          <Text>Here are your top job matches for {date}:</Text>
          
          {jobs.map((job, i) => (
            <Section key={i} style={{ marginBottom: 20, padding: 16, border: '1px solid #eee', borderRadius: 8 }}>
              <Text style={{ fontSize: 18, fontWeight: 'bold', margin: 0 }}>
                {job.title} - {job.matchPercent}% Match
              </Text>
              <Text style={{ color: '#666', margin: '4px 0' }}>{job.company}</Text>
              <Text style={{ fontSize: 14 }}>{job.advice}</Text>
              <Link href={job.url} style={{ color: '#0066cc' }}>View Job →</Link>
            </Section>
          ))}
          
          <Hr />
          <Text style={{ fontSize: 12, color: '#999' }}>
            Manage your preferences at letterstack.com/dashboard/jobs/preferences
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
```

### Step 6.2: Send Digest Cron

**File:** `app/api/cron/send-digests/route.ts`

```typescript
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { Resend } from 'resend';
import JobDigestEmail from '@/emails/job-digest';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Get users with email enabled and unviewed matches
  const usersWithMatches = await prisma.jobPreference.findMany({
    where: {
      emailEnabled: true,
    },
    include: {
      user: true,
      matches: {
        where: {
          isViewed: false,
          createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        },
        orderBy: { matchPercent: 'desc' },
        take: 5,
        include: { job: true },
      },
    },
  });

  let sent = 0;

  for (const pref of usersWithMatches) {
    if (pref.matches.length === 0) continue;

    const jobs = pref.matches.map(m => ({
      title: m.job.title,
      company: m.job.company || 'Unknown',
      matchPercent: m.matchPercent,
      advice: m.advice || '',
      url: m.job.url,
    }));

    try {
      await resend.emails.send({
        from: 'jobs@letterstack.com',
        to: pref.user.email!,
        subject: `Your Top ${jobs.length} Job Matches for Today`,
        react: JobDigestEmail({
          userName: pref.user.name || 'there',
          jobs,
          date: new Date().toLocaleDateString(),
        }),
      });
      sent++;
    } catch (error) {
      console.error(`Failed to send digest to ${pref.user.email}:`, error);
    }
  }

  return NextResponse.json({ success: true, sent });
}
```

---

## Phase 7: Inshorts-Style UX (Optional)

### Estimated Time: 8-10 hours

> **Optional Feature:** Users can toggle between **Classic List View** and **Inshorts-Style Card View** in their preferences. This provides a more engaging, mobile-first experience inspired by apps like Inshorts and Tinder.

### Overview

| View Mode | Description | Best For |
|-----------|-------------|----------|
| **Classic List** | Traditional job listing with filters | Desktop, detailed browsing |
| **Card Swipe** | One job at a time, swipe left/right | Mobile, quick decisions |

### Step 7.1: Database Additions

Add to `prisma/schema.prisma`:

```prisma
// Add to JobPreference model
model JobPreference {
  // ... existing fields ...
  
  // View Mode Preference
  viewMode        ViewMode @default(CLASSIC) // CLASSIC or CARD
  
  // Inshorts Features
  enableAISummary Boolean  @default(true)  // Generate short AI summaries
  autoAdvance     Boolean  @default(false) // Auto-show next card after action
}

enum ViewMode {
  CLASSIC  // Traditional list view
  CARD     // Inshorts-style card swipe
}

// User Engagement Tracking (for personalization)
model UserJobInteraction {
  id          String   @id @default(cuid())
  userId      String
  jobId       String
  
  // Interaction Type
  action      InteractionType
  
  // Engagement Metrics
  viewDuration Int?     // Time spent viewing (seconds)
  scrollDepth  Int?     // How far they scrolled (percentage)
  
  // Context
  source      String?   // Where they found it: feed, search, email
  deviceType  String?   // mobile, desktop, tablet
  
  user        User        @relation(fields: [userId], references: [id], onDelete: Cascade)
  job         ExternalJob @relation(fields: [jobId], references: [id], onDelete: Cascade)
  
  createdAt   DateTime @default(now())
  
  @@index([userId, action])
  @@index([userId, createdAt])
  @@map("user_job_interactions")
}

enum InteractionType {
  VIEW       // Viewed the job card
  EXPAND     // Expanded to see full details
  SAVE       // Saved/bookmarked
  PASS       // Swiped left / dismissed
  APPLY      // Clicked apply button
  SHARE      // Shared the job
  HIDE       // Permanently hidden
}

// Add AI Summary to JobMatch
model JobMatch {
  // ... existing fields ...
  
  // AI-Generated Summary (Inshorts-style)
  aiSummary   String?  @db.Text // 2-3 sentence summary
}
```

### Step 7.2: AI Job Summary Generator

**File:** `lib/services/job-summarizer.ts`

```typescript
import { sendAIMessage } from '@/lib/services/ai-provider';

const SUMMARY_PROMPT = `You are a job summary expert. Create a 2-3 sentence summary of this job that:
1. Highlights the key role and responsibilities
2. Mentions must-have requirements
3. Ends with why it might be good/bad for this specific candidate

Keep it under 60 words. Be direct and actionable.

Job Title: {title}
Company: {company}
Job Description: {description}

Candidate Profile:
- Skills: {skills}
- Experience: {experience} years
- Target Roles: {targetRoles}

Respond with just the summary text, no quotes or formatting.`;

export async function generateJobSummary(
  userId: string,
  job: {
    title: string;
    company: string | null;
    description: string;
  },
  profile: {
    skills: string[];
    yearsExperience: number | null;
    targetTitles: string[];
  }
): Promise<string | null> {
  const prompt = SUMMARY_PROMPT
    .replace('{title}', job.title)
    .replace('{company}', job.company || 'Unknown')
    .replace('{description}', job.description.substring(0, 1500))
    .replace('{skills}', profile.skills.join(', ') || 'Not specified')
    .replace('{experience}', String(profile.yearsExperience || 'Not specified'))
    .replace('{targetRoles}', profile.targetTitles.join(', ') || 'Not specified');

  try {
    const response = await sendAIMessage(userId, [
      { role: 'user', content: prompt },
    ], { temperature: 0.5 });

    return response.content.trim();
  } catch (error) {
    console.error('Failed to generate summary:', error);
    return null;
  }
}
```

### Step 7.3: Personalization Algorithm

**File:** `lib/services/job-ranker.ts`

```typescript
import prisma from '@/lib/prisma';

interface JobWithScore {
  jobId: string;
  matchPercent: number;
  personalizedScore: number;
}

export async function getPersonalizedJobFeed(userId: string): Promise<JobWithScore[]> {
  // Get user's interaction history
  const interactions = await prisma.userJobInteraction.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  // Get user's job matches
  const matches = await prisma.jobMatch.findMany({
    where: {
      userId,
      isHidden: false,
    },
    include: {
      job: {
        include: { source: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  // Calculate behavior patterns
  const interactionStats = analyzeInteractions(interactions);

  // Score each job
  const scoredJobs = matches.map(match => {
    const score = calculatePersonalizedScore(match, interactionStats);
    return {
      jobId: match.jobId,
      matchPercent: match.matchPercent,
      personalizedScore: score,
    };
  });

  // Sort by personalized score
  return scoredJobs.sort((a, b) => b.personalizedScore - a.personalizedScore);
}

interface InteractionStats {
  preferredJobTypes: string[];
  preferredCompanySizes: string[];
  avgViewDuration: number;
  saveRate: number;
  applyRate: number;
}

function analyzeInteractions(interactions: any[]): InteractionStats {
  // Analyze patterns from past interactions
  const saves = interactions.filter(i => i.action === 'SAVE');
  const applies = interactions.filter(i => i.action === 'APPLY');
  const views = interactions.filter(i => i.action === 'VIEW');
  
  return {
    preferredJobTypes: [], // Extract from saved/applied jobs
    preferredCompanySizes: [],
    avgViewDuration: views.reduce((sum, v) => sum + (v.viewDuration || 0), 0) / views.length || 0,
    saveRate: saves.length / Math.max(views.length, 1),
    applyRate: applies.length / Math.max(views.length, 1),
  };
}

function calculatePersonalizedScore(
  match: any,
  stats: InteractionStats
): number {
  let score = 0;

  // Base: AI Match Percentage (40% weight)
  score += match.matchPercent * 0.4;

  // Recency bonus (20% weight)
  const daysSincePosted = Math.floor(
    (Date.now() - new Date(match.job.publishedAt || match.createdAt).getTime()) / 
    (1000 * 60 * 60 * 24)
  );
  const recencyScore = Math.max(0, 100 - daysSincePosted * 5);
  score += recencyScore * 0.2;

  // Engagement prediction (20% weight)
  // Jobs similar to ones they saved/applied get boosted
  const engagementBoost = stats.saveRate * 50 + stats.applyRate * 50;
  score += engagementBoost * 0.2;

  // Diversity factor (20% weight)
  // Slightly boost jobs from sources they haven't seen much
  score += 20 * 0.2; // Placeholder

  return Math.min(100, Math.round(score));
}
```

### Step 7.4: Card View Component

**File:** `components/job-card-swipe.tsx`

```typescript
"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { 
  Bookmark, X, ExternalLink, ChevronDown, ChevronUp,
  Building, MapPin, DollarSign, Clock, Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface JobCard {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string | null;
  jobType: string;
  workMode: string;
  matchPercent: number;
  aiSummary: string | null;
  matchReason: string;
  advice: string;
  url: string;
}

interface JobCardSwipeProps {
  jobs: JobCard[];
  onSave: (jobId: string) => void;
  onPass: (jobId: string) => void;
  onApply: (jobId: string) => void;
}

export default function JobCardSwipe({ jobs, onSave, onPass, onApply }: JobCardSwipeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [direction, setDirection] = useState<'left' | 'right' | null>(null);

  const currentJob = jobs[currentIndex];

  const handleDragEnd = (event: any, info: PanInfo) => {
    const threshold = 100;
    
    if (info.offset.x > threshold) {
      // Swiped right = Save
      setDirection('right');
      onSave(currentJob.id);
      setTimeout(() => nextCard(), 300);
    } else if (info.offset.x < -threshold) {
      // Swiped left = Pass
      setDirection('left');
      onPass(currentJob.id);
      setTimeout(() => nextCard(), 300);
    }
  };

  const nextCard = () => {
    setDirection(null);
    setExpanded(false);
    if (currentIndex < jobs.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handleAction = (action: 'save' | 'pass' | 'apply') => {
    if (action === 'save') {
      setDirection('right');
      onSave(currentJob.id);
    } else if (action === 'pass') {
      setDirection('left');
      onPass(currentJob.id);
    } else if (action === 'apply') {
      onApply(currentJob.id);
      window.open(currentJob.url, '_blank');
    }
    setTimeout(() => nextCard(), 300);
  };

  if (!currentJob) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Sparkles className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold">All caught up!</h3>
        <p className="text-muted-foreground">Check back later for new matches</p>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-md mx-auto">
      {/* Progress indicator */}
      <div className="flex gap-1 mb-4">
        {jobs.slice(0, 10).map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full ${
              i < currentIndex ? 'bg-primary' : i === currentIndex ? 'bg-primary/50' : 'bg-muted'
            }`}
          />
        ))}
      </div>

      {/* Card Stack */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentJob.id}
          className="bg-card border rounded-2xl shadow-lg overflow-hidden"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={handleDragEnd}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ 
            scale: 1, 
            opacity: 1,
            x: direction === 'left' ? -300 : direction === 'right' ? 300 : 0,
          }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Header */}
          <div className="p-6 pb-4">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Building className="h-4 w-4" />
                <span>{currentJob.company}</span>
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                currentJob.matchPercent >= 80 ? 'bg-green-100 text-green-700' :
                currentJob.matchPercent >= 60 ? 'bg-yellow-100 text-yellow-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {currentJob.matchPercent}% Match
              </div>
            </div>

            <h2 className="text-xl font-bold mb-3">{currentJob.title}</h2>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
                <Clock className="h-3 w-3" />
                {currentJob.jobType}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                <MapPin className="h-3 w-3" />
                {currentJob.workMode}
              </span>
              {currentJob.salary && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs">
                  <DollarSign className="h-3 w-3" />
                  {currentJob.salary}
                </span>
              )}
            </div>

            {/* AI Summary */}
            {currentJob.aiSummary && (
              <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="h-4 w-4 text-purple-500" />
                  <span className="text-sm font-medium text-purple-700 dark:text-purple-300">AI Summary</span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  {currentJob.aiSummary}
                </p>
              </div>
            )}
          </div>

          {/* Expandable Details */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full px-6 py-3 border-t flex items-center justify-between hover:bg-muted/50 transition-colors"
          >
            <span className="text-sm font-medium">
              {expanded ? 'Show Less' : 'Show Full Analysis'}
            </span>
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="px-6 pb-6 overflow-hidden"
              >
                <div className="pt-4 space-y-4">
                  <div>
                    <h4 className="text-sm font-medium mb-1">Why This Matches</h4>
                    <p className="text-sm text-muted-foreground">{currentJob.matchReason}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-1">Career Advice</h4>
                    <p className="text-sm text-muted-foreground">{currentJob.advice}</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-4 p-6 pt-2 border-t">
            <Button
              size="lg"
              variant="outline"
              className="rounded-full h-14 w-14 p-0 border-2 border-red-200 hover:border-red-400 hover:bg-red-50"
              onClick={() => handleAction('pass')}
            >
              <X className="h-6 w-6 text-red-500" />
            </Button>
            <Button
              size="lg"
              className="rounded-full px-6 h-12 bg-primary"
              onClick={() => handleAction('apply')}
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Apply
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="rounded-full h-14 w-14 p-0 border-2 border-green-200 hover:border-green-400 hover:bg-green-50"
              onClick={() => handleAction('save')}
            >
              <Bookmark className="h-6 w-6 text-green-500" />
            </Button>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Swipe Hints */}
      <div className="flex justify-between mt-4 px-4 text-xs text-muted-foreground">
        <span>← Swipe left to pass</span>
        <span>Swipe right to save →</span>
      </div>
    </div>
  );
}
```

### Step 7.5: View Mode Toggle in Preferences

**Update:** `app/dashboard/jobs/preferences/page.tsx`

Add view mode toggle:

```typescript
// Add to preferences form
<div className="space-y-4">
  <h3 className="font-medium">Display Preferences</h3>
  
  <div className="flex items-center justify-between">
    <div>
      <label className="font-medium">View Mode</label>
      <p className="text-sm text-muted-foreground">
        Choose how you want to browse job matches
      </p>
    </div>
    <select
      value={preferences.viewMode}
      onChange={(e) => updatePreference('viewMode', e.target.value)}
      className="px-4 py-2 border rounded-lg"
    >
      <option value="CLASSIC">Classic List View</option>
      <option value="CARD">Card Swipe View (Inshorts-style)</option>
    </select>
  </div>

  <div className="flex items-center justify-between">
    <div>
      <label className="font-medium">AI Job Summaries</label>
      <p className="text-sm text-muted-foreground">
        Generate 2-3 sentence AI summaries for each job
      </p>
    </div>
    <Switch
      checked={preferences.enableAISummary}
      onCheckedChange={(checked) => updatePreference('enableAISummary', checked)}
    />
  </div>

  <div className="flex items-center justify-between">
    <div>
      <label className="font-medium">Auto-Advance</label>
      <p className="text-sm text-muted-foreground">
        Automatically show next card after saving/passing
      </p>
    </div>
    <Switch
      checked={preferences.autoAdvance}
      onCheckedChange={(checked) => updatePreference('autoAdvance', checked)}
      disabled={preferences.viewMode !== 'CARD'}
    />
  </div>
</div>
```

### Step 7.6: Engagement Tracking API

**File:** `app/api/jobs/interactions/route.ts`

```typescript
import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { jobId, action, viewDuration, source, deviceType } = await request.json();

  // Record interaction
  const interaction = await prisma.userJobInteraction.create({
    data: {
      userId: session.user.id,
      jobId,
      action,
      viewDuration,
      source,
      deviceType,
    },
  });

  // Update JobMatch if applicable
  if (action === 'SAVE') {
    await prisma.jobMatch.updateMany({
      where: { userId: session.user.id, jobId },
      data: { isSaved: true, isViewed: true },
    });
  } else if (action === 'PASS' || action === 'HIDE') {
    await prisma.jobMatch.updateMany({
      where: { userId: session.user.id, jobId },
      data: { isHidden: action === 'HIDE', isViewed: true },
    });
  } else if (action === 'APPLY') {
    await prisma.jobMatch.updateMany({
      where: { userId: session.user.id, jobId },
      data: { isApplied: true, isViewed: true },
    });
  } else if (action === 'VIEW') {
    await prisma.jobMatch.updateMany({
      where: { userId: session.user.id, jobId },
      data: { isViewed: true },
    });
  }

  return NextResponse.json({ success: true, interactionId: interaction.id });
}

// Get user's interaction stats
export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const stats = await prisma.userJobInteraction.groupBy({
    by: ['action'],
    where: { userId: session.user.id },
    _count: true,
  });

  const totalViews = stats.find(s => s.action === 'VIEW')?._count || 0;
  const totalSaves = stats.find(s => s.action === 'SAVE')?._count || 0;
  const totalApplies = stats.find(s => s.action === 'APPLY')?._count || 0;

  return NextResponse.json({
    stats: {
      totalViews,
      totalSaves,
      totalApplies,
      saveRate: totalViews ? (totalSaves / totalViews * 100).toFixed(1) : 0,
      applyRate: totalViews ? (totalApplies / totalViews * 100).toFixed(1) : 0,
    },
  });
}
```

### UI Preview: View Mode Comparison

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         CLASSIC LIST VIEW                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ Senior Content Writer at Stripe                         92% Match    │  │
│  │ Remote • Full-time • $120k-150k                                      │  │
│  │ [Save] [Apply] [Hide]                                                │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │ Marketing Manager at Notion                             85% Match    │  │
│  │ Hybrid • Full-time • $100k-130k                                      │  │
│  │ [Save] [Apply] [Hide]                                                │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                       CARD SWIPE VIEW (Inshorts-style)                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                          ○ ○ ● ○ ○ ○ ○ ○                                    │
│                                                                             │
│         ┌─────────────────────────────────────────────────────┐            │
│         │  🏢 Stripe                           92% Match      │            │
│         │  ─────────────────────────────────────────────────  │            │
│         │  Senior Content Writer                              │            │
│         │  📍 Remote  💼 Full-time  💰 $120k-150k             │            │
│         │  ─────────────────────────────────────────────────  │            │
│         │  ✨ AI Summary:                                     │            │
│         │  "Perfect match for your B2B SaaS writing          │            │
│         │   background. Requires 5+ years content            │            │
│         │   strategy experience you already have."           │            │
│         │  ─────────────────────────────────────────────────  │            │
│         │           [ Show Full Analysis ▼ ]                  │            │
│         │  ─────────────────────────────────────────────────  │            │
│         │      (❌)        [ 🔗 Apply ]        (💾)           │            │
│         │      Pass                           Save            │            │
│         └─────────────────────────────────────────────────────┘            │
│                                                                             │
│            ← Swipe left to pass    Swipe right to save →                   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Dependencies

```bash
npm install framer-motion
```

---

## API Reference


| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/jobs/fetch` | POST | Manually trigger job fetch |
| `/api/jobs/sources` | GET/POST | List/add job sources |
| `/api/jobs/sources/[id]` | PUT/DELETE | Update/delete source |
| `/api/jobs/preferences` | GET/PUT | Get/update user preferences |
| `/api/jobs/matches` | GET | Get user's job matches |
| `/api/jobs/matches/[id]` | PATCH | Update match (save/hide/apply) |
| `/api/jobs/interactions` | GET/POST | Track user engagement (Inshorts mode) |
| `/api/user/ai-config` | GET/PUT/DELETE | Manage user's AI provider config (BYOK) |
| `/api/cron/fetch-jobs` | GET | Cron: Fetch all jobs |
| `/api/cron/match-jobs` | GET | Cron: Process AI matching |
| `/api/cron/send-digests` | GET | Cron: Send email digests |

---

## Environment Variables

Add to `.env`:

```env
# Job Aggregation
CRON_SECRET=your-secure-cron-secret

# Azure OpenAI (for AI matching - System Default)
AZURE_OPENAI_API_KEY=your-key
AZURE_OPENAI_ENDPOINT=https://your-resource.openai.azure.com
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4

# BYOK: Encryption key for storing user API keys securely
# Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
ENCRYPTION_KEY=your-64-character-hex-encryption-key

# Email (Resend)
RESEND_API_KEY=re_xxxx
```

---

## Legal Considerations

> [!CAUTION]
> **Important Legal Notes**

| Source Type | Legal Status | Recommendation |
|-------------|--------------|----------------|
| **RSS Feeds** | ✅ Generally OK | Most job boards provide RSS for this purpose |
| **Official APIs** | ✅ OK | Indeed, LinkedIn (requires partnership) |
| **Web Scraping** | ⚠️ Risky | Violates most sites' ToS, avoid |
| **LinkedIn/Google** | ❌ No API | Do not scrape - legal consequences |

**Safe Sources to Use:**
- Remotive.com (RSS)
- WeWorkRemotely.com (RSS)
- Himalayas.app (RSS)
- Jobicy.com (RSS)
- SmartRemoteJobs.com (RSS)
- Indeed.com (Partner API only)
- AngelList/Wellfound (API)

---

## Implementation Checklist

- [ ] **Phase 1:** Add Prisma models & migrate
- [ ] **Phase 2:** Implement RSS fetcher service
- [ ] **Phase 3:** Set up Vercel Cron jobs
- [ ] **Phase 4:** Implement AI matching service
- [ ] **Phase 4.5:** BYOK - Bring Your Own AI API
  - [ ] Create multi-provider AI client
  - [ ] Create encryption utility for API keys
  - [ ] Create AI settings API routes
  - [ ] Build AI settings UI page
- [ ] **Phase 5:** Build dashboard UI
  - [ ] Job sources management
  - [ ] User preferences page
  - [ ] Job matches feed
  - [ ] AI configuration settings
- [ ] **Phase 6:** Email notifications
- [ ] **Phase 7:** Inshorts-Style UX (Optional)
  - [ ] Add view mode to preferences
  - [ ] Create card swipe component
  - [ ] Implement AI job summaries
  - [ ] Build engagement tracking
  - [ ] Create personalization algorithm
- [ ] **Testing:** End-to-end testing
- [ ] **Deployment:** Production configuration

---

## Estimated Total Time

| Phase | Time |
|-------|------|
| Phase 1: Database | 2-3 hours |
| Phase 2: RSS Integration | 4-5 hours |
| Phase 3: Background Jobs | 2-3 hours |
| Phase 4: AI Matching | 6-8 hours |
| Phase 4.5: BYOK AI Config | 6-8 hours |
| Phase 5: Dashboard UI | 10-12 hours |
| Phase 6: Email | 3-4 hours |
| Phase 7: Inshorts UX (Optional) | 8-10 hours |
| Testing & Polish | 4-6 hours |
| **Total** | **45-59 hours** (~6-8 days) |

---

*Document created: January 31, 2026*
*Last updated: January 31, 2026*
