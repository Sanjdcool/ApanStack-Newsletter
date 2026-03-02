# Job Matcher Agent - Implementation Roadmap

> **Comprehensive Technical Guide for Building the Job Matcher AI Agent**
> 
> *Estimated Development Time: 4-6 Weeks*

---

## 📋 Table of Contents

1. [Executive Overview](#executive-overview)
2. [Prerequisites & Existing Infrastructure](#prerequisites--existing-infrastructure)
3. [Architecture Design](#architecture-design)
4. [Phase 1: Foundation (Week 1-2)](#phase-1-foundation-week-1-2)
5. [Phase 2: AI Matching Engine (Week 2-3)](#phase-2-ai-matching-engine-week-2-3)
6. [Phase 3: User Interface (Week 3-4)](#phase-3-user-interface-week-3-4)
7. [Phase 4: Notifications & Automation (Week 4-5)](#phase-4-notifications--automation-week-4-5)
8. [Phase 5: Analytics & Optimization (Week 5-6)](#phase-5-analytics--optimization-week-5-6)
9. [Database Schema Changes](#database-schema-changes)
10. [API Endpoints Specification](#api-endpoints-specification)
11. [Testing Strategy](#testing-strategy)
12. [Deployment & Monitoring](#deployment--monitoring)
13. [Future Enhancements](#future-enhancements)

---

## Executive Overview

### What We're Building

An **AI-powered Job Matcher Agent** that:
- Analyzes user profiles (skills, experience, preferences)
- Scores job listings against user profiles (0-100 match score)
- Proactively notifies users about relevant opportunities
- Provides actionable insights on skill gaps
- Drafts personalized application materials

### Business Value

| Metric | Target | How We Measure |
|--------|--------|----------------|
| Job seeker activation | 60% of job seekers use matching | Profile completion + match views |
| Match quality | 70% acceptance rate | Matched → Applied ratio |
| Premium conversion | 10% of job seekers | Free tier exhausted |
| User retention | +15% D7 retention | Job seekers vs non-job seekers |

### Success Criteria

✅ Users can see personalized job matches with scores  
✅ AI explains why each job matches their profile  
✅ Users receive notifications for new high-match jobs  
✅ Premium users get unlimited matches + AI cover letters  
✅ System handles 1000+ daily match calculations  

---

## Prerequisites & Existing Infrastructure

### ✅ Already Built (Leverage These)

| Component | Location | Description |
|-----------|----------|-------------|
| **AI Service** | `lib/ai.ts` | Multi-provider AI abstraction (OpenAI, Gemini, Azure) |
| **Job Listings API** | `app/api/jobs/route.ts` | CRUD for job listings with filtering |
| **Job Seeker Profile API** | `app/api/jobs/profile/route.ts` | Profile creation and management |
| **JobSeekerProfile Model** | `prisma/schema.prisma` | Skills, preferences, experience stored |
| **JobListing Model** | `prisma/schema.prisma` | Job details, requirements, skills |
| **Jobs UI** | `app/jobs/jobs-board-client.tsx` | Job browsing interface |
| **Notification System** | `app/api/notifications/route.ts` | In-app notifications |

### 🔧 New Components to Build

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        NEW COMPONENTS                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  📦 LIB                                                                     │
│  ├── lib/job-matcher.ts           # Core matching algorithm                │
│  ├── lib/resume-parser.ts         # Resume text extraction                 │
│  └── lib/job-embeddings.ts        # Semantic similarity (optional)         │
│                                                                             │
│  🔌 API ENDPOINTS                                                           │
│  ├── /api/jobs/match              # Get matches for current user           │
│  ├── /api/jobs/match/[jobId]      # Get match details for specific job     │
│  ├── /api/jobs/match/settings     # User matching preferences              │
│  ├── /api/jobs/cover-letter       # AI-generated cover letter              │
│  └── /api/jobs/skills-gap         # Skill gap analysis                     │
│                                                                             │
│  🖥️ UI COMPONENTS                                                          │
│  ├── components/job-match-card.tsx                                         │
│  ├── components/job-match-score.tsx                                        │
│  ├── components/skill-gap-analysis.tsx                                     │
│  └── app/jobs/matches/page.tsx    # "Your Matches" page                    │
│                                                                             │
│  💾 DATABASE                                                                │
│  ├── JobMatch                     # Cached match scores                    │
│  ├── JobMatchSettings             # User preferences for matching          │
│  └── JobMatchHistory              # Track match interactions               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Architecture Design

### System Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     JOB MATCHER AGENT ARCHITECTURE                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐                                                           │
│  │ User Profile │                                                           │
│  │ • Skills     │──────┐                                                    │
│  │ • Experience │      │                                                    │
│  │ • Preferences│      ▼                                                    │
│  └──────────────┘  ┌──────────────────────────────────────┐                │
│                    │         MATCHING ENGINE              │                │
│  ┌──────────────┐  │  ┌────────────┐  ┌────────────────┐ │                │
│  │ Job Listings │──►│  │ Rule-Based │  │ AI Enhancement │ │                │
│  │ • Skills     │  │  │  Scoring   │─►│  (Explanation) │ │                │
│  │ • Requirements│  │  └────────────┘  └────────────────┘ │                │
│  │ • Industry   │  │                           │          │                │
│  └──────────────┘  │                           ▼          │                │
│                    │  ┌────────────────────────────────┐  │                │
│                    │  │    Match Score (0-100)         │  │                │
│                    │  │  + Reasons                     │  │                │
│                    │  │  + Skill Gaps                  │  │                │
│                    │  │  + Action Items                │  │                │
│                    │  └────────────────────────────────┘  │                │
│                    └──────────────────────────────────────┘                │
│                                        │                                    │
│                                        ▼                                    │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                          OUTPUT CHANNELS                                ││
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐        ││
│  │  │  Matches   │  │   Email    │  │   In-App   │  │  Dashboard │        ││
│  │  │    Page    │  │   Digest   │  │   Notify   │  │   Widget   │        ││
│  │  └────────────┘  └────────────┘  └────────────┘  └────────────┘        ││
│  └─────────────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────────┘
```

### Matching Algorithm

```
Score = weighted_sum(
    skill_match       × 0.35,   # Core skills overlap
    experience_match  × 0.20,   # Years of experience fit
    industry_match    × 0.15,   # Industry alignment
    location_match    × 0.10,   # Remote/hybrid/onsite preference
    salary_match      × 0.10,   # Salary expectations fit
    job_type_match    × 0.10    # Full-time/contract/freelance
)
```

---

## Phase 1: Foundation (Week 1-2)

### Task 1.1: Database Schema Updates

Add new models to `prisma/schema.prisma`:

```prisma
// Job Match Score Cache
model JobMatch {
  id              String   @id @default(cuid())
  userId          String
  jobId           String
  
  // Match Scores
  overallScore    Int      // 0-100
  skillScore      Int      // 0-100
  experienceScore Int      // 0-100
  industryScore   Int      // 0-100
  locationScore   Int      // 0-100
  salaryScore     Int      // 0-100
  
  // AI Analysis
  matchReasons    String[] // Why this job matches
  skillGaps       String[] // Missing skills
  actionItems     String[] // Recommended actions
  
  // Status
  status          JobMatchStatus @default(NEW)
  viewedAt        DateTime?
  savedAt         DateTime?
  appliedAt       DateTime?
  dismissedAt     DateTime?
  
  // Relations
  job             JobListing @relation(fields: [jobId], references: [id], onDelete: Cascade)
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  expiresAt       DateTime // Cache expiry

  @@unique([userId, jobId])
  @@index([userId, overallScore])
  @@index([userId, status])
  @@index([jobId])
  @@map("job_matches")
}

enum JobMatchStatus {
  NEW
  VIEWED
  SAVED
  APPLIED
  DISMISSED
}

// User Job Match Preferences
model JobMatchSettings {
  id                    String   @id @default(cuid())
  userId                String   @unique
  
  // Notification Preferences
  emailDigestEnabled    Boolean  @default(true)
  emailDigestFrequency  String   @default("DAILY") // DAILY, WEEKLY, INSTANT
  pushEnabled           Boolean  @default(true)
  minScoreForNotify     Int      @default(70) // Only notify for 70+ matches
  
  // Matching Preferences
  prioritizeRemote      Boolean  @default(false)
  prioritizeSalary      Boolean  @default(false)
  excludeIndustries     String[] @default([])
  excludeCompanies      String[] @default([])
  
  // Premium Features
  dailyMatchLimit       Int      @default(10) // Free tier limit
  aiCoverLetterCredits  Int      @default(0)  // Premium credits
  
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt

  @@map("job_match_settings")
}
```

**Deliverables:**
- [ ] Schema file updated
- [ ] Migration created and applied
- [ ] Prisma client regenerated

---

### Task 1.2: Core Matching Library

Create `lib/job-matcher.ts`:

```typescript
// lib/job-matcher.ts

interface MatchResult {
  jobId: string;
  overallScore: number;
  skillScore: number;
  experienceScore: number;
  industryScore: number;
  locationScore: number;
  salaryScore: number;
  matchReasons: string[];
  skillGaps: string[];
  actionItems: string[];
}

interface UserProfile {
  skills: string[];
  industries: string[];
  experienceYears: number;
  jobTypes: string[];
  workModes: string[];
  salaryMin?: number;
  salaryMax?: number;
  location?: string;
}

interface JobData {
  id: string;
  title: string;
  skills: string[];
  industry?: string;
  experienceLevel: string;
  jobType: string;
  workMode: string;
  salaryMin?: number;
  salaryMax?: number;
  location?: string;
}

// Weights for each matching factor
const WEIGHTS = {
  skills: 0.35,
  experience: 0.20,
  industry: 0.15,
  location: 0.10,
  salary: 0.10,
  jobType: 0.10
};

export function calculateJobMatch(
  profile: UserProfile,
  job: JobData
): MatchResult {
  // 1. Skill Matching (35%)
  const skillScore = calculateSkillScore(profile.skills, job.skills);
  
  // 2. Experience Matching (20%)
  const experienceScore = calculateExperienceScore(
    profile.experienceYears,
    job.experienceLevel
  );
  
  // 3. Industry Matching (15%)
  const industryScore = calculateIndustryScore(
    profile.industries,
    job.industry
  );
  
  // 4. Location/Work Mode Matching (10%)
  const locationScore = calculateLocationScore(
    profile.workModes,
    job.workMode,
    profile.location,
    job.location
  );
  
  // 5. Salary Matching (10%)
  const salaryScore = calculateSalaryScore(
    profile.salaryMin,
    profile.salaryMax,
    job.salaryMin,
    job.salaryMax
  );
  
  // 6. Job Type Matching (10%)
  const jobTypeScore = calculateJobTypeScore(profile.jobTypes, job.jobType);
  
  // Calculate weighted overall score
  const overallScore = Math.round(
    skillScore * WEIGHTS.skills +
    experienceScore * WEIGHTS.experience +
    industryScore * WEIGHTS.industry +
    locationScore * WEIGHTS.location +
    salaryScore * WEIGHTS.salary +
    jobTypeScore * WEIGHTS.jobType
  );
  
  // Generate match reasons and gaps
  const { matchReasons, skillGaps, actionItems } = generateInsights(
    profile, job, { skillScore, experienceScore, industryScore }
  );
  
  return {
    jobId: job.id,
    overallScore,
    skillScore,
    experienceScore,
    industryScore,
    locationScore,
    salaryScore,
    matchReasons,
    skillGaps,
    actionItems
  };
}

function calculateSkillScore(
  userSkills: string[],
  jobSkills: string[]
): number {
  if (jobSkills.length === 0) return 50; // No skills required
  
  const normalizedUserSkills = userSkills.map(s => s.toLowerCase().trim());
  const normalizedJobSkills = jobSkills.map(s => s.toLowerCase().trim());
  
  const matchedSkills = normalizedJobSkills.filter(skill =>
    normalizedUserSkills.some(userSkill =>
      userSkill.includes(skill) || skill.includes(userSkill)
    )
  );
  
  return Math.round((matchedSkills.length / jobSkills.length) * 100);
}

function calculateExperienceScore(
  userYears: number,
  jobLevel: string
): number {
  const levelRanges: Record<string, [number, number]> = {
    ENTRY: [0, 2],
    MID: [2, 5],
    SENIOR: [5, 10],
    LEAD: [8, 15],
    EXECUTIVE: [12, 30]
  };
  
  const range = levelRanges[jobLevel] || [0, 100];
  
  if (userYears >= range[0] && userYears <= range[1]) {
    return 100; // Perfect fit
  } else if (userYears < range[0]) {
    // Under-experienced
    const diff = range[0] - userYears;
    return Math.max(0, 100 - diff * 25);
  } else {
    // Over-experienced (slight penalty)
    const diff = userYears - range[1];
    return Math.max(50, 100 - diff * 10);
  }
}

function calculateIndustryScore(
  userIndustries: string[],
  jobIndustry?: string
): number {
  if (!jobIndustry) return 75;
  if (userIndustries.length === 0) return 50;
  
  const normalizedJobIndustry = jobIndustry.toLowerCase().trim();
  const hasMatch = userIndustries.some(ind =>
    ind.toLowerCase().includes(normalizedJobIndustry) ||
    normalizedJobIndustry.includes(ind.toLowerCase())
  );
  
  return hasMatch ? 100 : 30;
}

function calculateLocationScore(
  userWorkModes: string[],
  jobWorkMode: string,
  userLocation?: string,
  jobLocation?: string
): number {
  // Work mode preference
  if (userWorkModes.includes(jobWorkMode)) {
    return 100;
  }
  
  // Remote jobs are universally accessible
  if (jobWorkMode === "REMOTE") {
    return 90;
  }
  
  // Hybrid with location match
  if (jobWorkMode === "HYBRID" && userWorkModes.includes("HYBRID")) {
    return 80;
  }
  
  return 40;
}

function calculateSalaryScore(
  userMin?: number,
  userMax?: number,
  jobMin?: number,
  jobMax?: number
): number {
  if (!userMin && !userMax) return 50; // No preference
  if (!jobMin && !jobMax) return 50; // Unknown salary
  
  const userMinVal = userMin || 0;
  const userMaxVal = userMax || Infinity;
  const jobMinVal = jobMin || 0;
  const jobMaxVal = jobMax || Infinity;
  
  // Check overlap
  if (jobMaxVal >= userMinVal && jobMinVal <= userMaxVal) {
    return 100; // Salary range overlaps
  } else if (jobMinVal > userMaxVal) {
    return 50; // Job pays more (not a bad thing)
  } else {
    // Job pays less than user expects
    const gap = (userMinVal - jobMaxVal) / userMinVal;
    return Math.max(0, Math.round(100 - gap * 150));
  }
}

function calculateJobTypeScore(
  userTypes: string[],
  jobType: string
): number {
  if (userTypes.length === 0) return 50;
  return userTypes.includes(jobType) ? 100 : 20;
}

function generateInsights(
  profile: UserProfile,
  job: JobData,
  scores: { skillScore: number; experienceScore: number; industryScore: number }
): { matchReasons: string[]; skillGaps: string[]; actionItems: string[] } {
  const matchReasons: string[] = [];
  const skillGaps: string[] = [];
  const actionItems: string[] = [];
  
  // Generate match reasons based on high scores
  if (scores.skillScore >= 70) {
    matchReasons.push(`Your skills strongly match the requirements`);
  }
  if (scores.experienceScore >= 80) {
    matchReasons.push(`Your experience level is ideal for this role`);
  }
  if (scores.industryScore >= 70) {
    matchReasons.push(`Industry alignment with your background`);
  }
  
  // Identify skill gaps
  const userSkillsLower = profile.skills.map(s => s.toLowerCase());
  const missingSkills = job.skills.filter(s =>
    !userSkillsLower.some(us => us.includes(s.toLowerCase()))
  );
  skillGaps.push(...missingSkills.slice(0, 5));
  
  // Generate action items
  if (missingSkills.length > 0) {
    actionItems.push(`Consider learning: ${missingSkills.slice(0, 3).join(', ')}`);
  }
  if (scores.skillScore < 50) {
    actionItems.push(`Update your profile with more relevant skills`);
  }
  
  return { matchReasons, skillGaps, actionItems };
}

// Batch matching for efficiency
export async function matchJobsForUser(
  profile: UserProfile,
  jobs: JobData[],
  limit: number = 50
): Promise<MatchResult[]> {
  const matches = jobs.map(job => calculateJobMatch(profile, job));
  
  return matches
    .sort((a, b) => b.overallScore - a.overallScore)
    .slice(0, limit);
}
```

**Deliverables:**
- [ ] Core matching algorithm implemented
- [ ] Score calculation for all 6 factors
- [ ] Insights generation (reasons, gaps, actions)
- [ ] Batch matching function

---

### Task 1.3: Resume Parser (Basic)

Create `lib/resume-parser.ts`:

```typescript
// lib/resume-parser.ts

import { processAIRequest } from './ai';

export interface ParsedResume {
  skills: string[];
  experienceYears: number;
  currentRole?: string;
  currentCompany?: string;
  industries: string[];
  education?: string;
}

export async function parseResumeWithAI(
  resumeText: string
): Promise<ParsedResume> {
  const prompt = `Analyze this resume and extract structured data.

Resume:
${resumeText}

Return a JSON object with:
{
  "skills": ["array of technical and soft skills"],
  "experienceYears": number,
  "currentRole": "current job title",
  "currentCompany": "current company name",
  "industries": ["relevant industries"],
  "education": "highest education level"
}

Return ONLY the JSON, no explanations.`;

  const response = await processAIRequest({
    action: 'generate',
    text: prompt
  });

  if (!response.success || !response.text) {
    throw new Error('Failed to parse resume');
  }

  try {
    // Clean and parse the JSON response
    const jsonStr = response.text
      .replace(/```json\n?/g, '')
      .replace(/```\n?/g, '')
      .trim();
    
    return JSON.parse(jsonStr);
  } catch {
    throw new Error('Invalid resume parsing response');
  }
}

// Simple keyword extraction as fallback
export function extractSkillsFromText(text: string): string[] {
  const commonSkills = [
    'javascript', 'typescript', 'python', 'java', 'react', 'node',
    'sql', 'aws', 'docker', 'kubernetes', 'git', 'agile', 'scrum',
    'product management', 'data analysis', 'machine learning',
    'communication', 'leadership', 'project management'
  ];
  
  const textLower = text.toLowerCase();
  return commonSkills.filter(skill => textLower.includes(skill));
}
```

**Deliverables:**
- [ ] AI-powered resume parsing
- [ ] Fallback keyword extraction
- [ ] Structured skill/experience output

---

## Phase 2: AI Matching Engine (Week 2-3)

### Task 2.1: Match API Endpoints

Create `app/api/jobs/match/route.ts`:

```typescript
// app/api/jobs/match/route.ts

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { matchJobsForUser, MatchResult } from "@/lib/job-matcher";

// GET - Get job matches for current user
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const minScore = parseInt(searchParams.get("minScore") || "50");
    const limit = parseInt(searchParams.get("limit") || "20");
    const refresh = searchParams.get("refresh") === "true";

    // Check if user has job seeker profile
    const profile = await prisma.jobSeekerProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Complete your job seeker profile first" },
        { status: 400 }
      );
    }

    // Check for cached matches (valid for 24 hours)
    if (!refresh) {
      const cachedMatches = await prisma.jobMatch.findMany({
        where: {
          userId: session.user.id,
          expiresAt: { gt: new Date() },
          overallScore: { gte: minScore }
        },
        include: {
          job: {
            include: {
              publication: {
                select: { id: true, name: true, slug: true, logo: true }
              }
            }
          }
        },
        orderBy: { overallScore: "desc" },
        take: limit
      });

      if (cachedMatches.length > 0) {
        return NextResponse.json({
          matches: cachedMatches,
          cached: true,
          expiresAt: cachedMatches[0].expiresAt
        });
      }
    }

    // Get active job listings
    const jobs = await prisma.jobListing.findMany({
      where: {
        status: "PUBLISHED",
        OR: [
          { expiresAt: null },
          { expiresAt: { gte: new Date() } }
        ]
      },
      select: {
        id: true,
        title: true,
        skills: true,
        industry: true,
        experienceLevel: true,
        jobType: true,
        workMode: true,
        salaryMin: true,
        salaryMax: true,
        location: true,
        companyName: true,
        publication: {
          select: { id: true, name: true, slug: true, logo: true }
        }
      }
    });

    // Calculate matches
    const userProfile = {
      skills: profile.skills,
      industries: profile.industries,
      experienceYears: profile.experienceYears || 0,
      jobTypes: profile.jobTypes,
      workModes: profile.workModes,
      salaryMin: profile.salaryMin || undefined,
      salaryMax: profile.salaryMax || undefined,
      location: profile.location || undefined
    };

    const matchResults = await matchJobsForUser(
      userProfile,
      jobs.map(j => ({
        id: j.id,
        title: j.title,
        skills: j.skills,
        industry: j.industry || undefined,
        experienceLevel: j.experienceLevel,
        jobType: j.jobType,
        workMode: j.workMode,
        salaryMin: j.salaryMin || undefined,
        salaryMax: j.salaryMax || undefined,
        location: j.location || undefined
      })),
      limit * 2 // Get more matches for filtering
    );

    // Filter by minimum score
    const filteredMatches = matchResults.filter(m => m.overallScore >= minScore);

    // Cache the matches
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    
    await prisma.$transaction(
      filteredMatches.slice(0, limit).map(match =>
        prisma.jobMatch.upsert({
          where: {
            userId_jobId: {
              userId: session.user.id,
              jobId: match.jobId
            }
          },
          create: {
            userId: session.user.id,
            jobId: match.jobId,
            overallScore: match.overallScore,
            skillScore: match.skillScore,
            experienceScore: match.experienceScore,
            industryScore: match.industryScore,
            locationScore: match.locationScore,
            salaryScore: match.salaryScore,
            matchReasons: match.matchReasons,
            skillGaps: match.skillGaps,
            actionItems: match.actionItems,
            expiresAt
          },
          update: {
            overallScore: match.overallScore,
            skillScore: match.skillScore,
            experienceScore: match.experienceScore,
            industryScore: match.industryScore,
            locationScore: match.locationScore,
            salaryScore: match.salaryScore,
            matchReasons: match.matchReasons,
            skillGaps: match.skillGaps,
            actionItems: match.actionItems,
            expiresAt
          }
        })
      )
    );

    // Fetch the cached matches with job details
    const matches = await prisma.jobMatch.findMany({
      where: {
        userId: session.user.id,
        jobId: { in: filteredMatches.slice(0, limit).map(m => m.jobId) }
      },
      include: {
        job: {
          include: {
            publication: {
              select: { id: true, name: true, slug: true, logo: true }
            }
          }
        }
      },
      orderBy: { overallScore: "desc" }
    });

    return NextResponse.json({
      matches,
      cached: false,
      total: filteredMatches.length,
      expiresAt
    });

  } catch (error) {
    console.error("Error calculating job matches:", error);
    return NextResponse.json(
      { error: "Failed to calculate matches" },
      { status: 500 }
    );
  }
}
```

**Deliverables:**
- [ ] GET `/api/jobs/match` - Fetch matches for user
- [ ] Caching mechanism (24-hour expiry)
- [ ] Profile completeness check
- [ ] Pagination support

---

### Task 2.2: AI Cover Letter Generation

Create `app/api/jobs/cover-letter/route.ts`:

```typescript
// app/api/jobs/cover-letter/route.ts

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { processAIRequest } from "@/lib/ai";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { jobId, customPrompt } = await request.json();

    if (!jobId) {
      return NextResponse.json(
        { error: "Job ID required" },
        { status: 400 }
      );
    }

    // Get user profile
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { jobSeekerProfile: true }
    });

    if (!user?.jobSeekerProfile) {
      return NextResponse.json(
        { error: "Complete your job seeker profile first" },
        { status: 400 }
      );
    }

    // Get job details
    const job = await prisma.jobListing.findUnique({
      where: { id: jobId },
      include: {
        publication: { select: { name: true } }
      }
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    // Generate cover letter
    const prompt = `Write a professional cover letter for this job application.

JOB DETAILS:
Title: ${job.title}
Company: ${job.companyName}
Description: ${job.description}
Required Skills: ${job.skills.join(", ")}

APPLICANT PROFILE:
Name: ${user.name || "Applicant"}
Current Role: ${user.jobSeekerProfile.currentRole || "Professional"}
Experience: ${user.jobSeekerProfile.experienceYears || 0} years
Skills: ${user.jobSeekerProfile.skills.join(", ")}
${user.jobSeekerProfile.bio ? `Bio: ${user.jobSeekerProfile.bio}` : ""}

${customPrompt ? `ADDITIONAL INSTRUCTIONS: ${customPrompt}` : ""}

Write a compelling, personalized cover letter (250-350 words) that:
1. Opens with a strong hook
2. Highlights relevant experience
3. Shows understanding of the company/role
4. Ends with a clear call to action

Return only the cover letter text, no explanations.`;

    const response = await processAIRequest({
      action: 'generate',
      text: prompt,
      options: { tone: 'professional', style: 'email' }
    });

    if (!response.success) {
      return NextResponse.json(
        { error: response.error || "Failed to generate cover letter" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      coverLetter: response.text,
      jobTitle: job.title,
      companyName: job.companyName
    });

  } catch (error) {
    console.error("Error generating cover letter:", error);
    return NextResponse.json(
      { error: "Failed to generate cover letter" },
      { status: 500 }
    );
  }
}
```

**Deliverables:**
- [ ] POST `/api/jobs/cover-letter` - Generate AI cover letter
- [ ] Profile + job data integration
- [ ] Custom prompt support

---

### Task 2.3: Skill Gap Analysis

Create `app/api/jobs/skills-gap/route.ts`:

```typescript
// app/api/jobs/skills-gap/route.ts

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { processAIRequest } from "@/lib/ai";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const targetRole = searchParams.get("targetRole");

    // Get user profile
    const profile = await prisma.jobSeekerProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Complete your job seeker profile first" },
        { status: 400 }
      );
    }

    // Get recent job matches to analyze skill gaps
    const matches = await prisma.jobMatch.findMany({
      where: { userId: session.user.id },
      include: { job: true },
      orderBy: { overallScore: "desc" },
      take: 20
    });

    // Aggregate skill gaps from all matches
    const allSkillGaps: Record<string, number> = {};
    matches.forEach(match => {
      match.skillGaps.forEach(skill => {
        allSkillGaps[skill] = (allSkillGaps[skill] || 0) + 1;
      });
    });

    // Sort by frequency
    const topSkillGaps = Object.entries(allSkillGaps)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([skill, count]) => ({ skill, frequency: count }));

    // AI-enhanced recommendations
    const prompt = `Based on this job seeker's profile and skill gaps, provide career recommendations.

CURRENT SKILLS: ${profile.skills.join(", ")}
EXPERIENCE: ${profile.experienceYears} years as ${profile.currentRole}
${targetRole ? `TARGET ROLE: ${targetRole}` : ""}

TOP SKILL GAPS (most requested in job matches):
${topSkillGaps.map(g => `- ${g.skill} (requested in ${g.frequency} jobs)`).join("\n")}

Provide a JSON response with:
{
  "prioritySkills": ["top 3 skills to learn first"],
  "learningPath": ["step-by-step learning recommendations"],
  "timeEstimate": "estimated time to bridge major gaps",
  "resources": ["recommended learning resources"]
}

Return ONLY the JSON.`;

    const aiResponse = await processAIRequest({
      action: 'generate',
      text: prompt
    });

    let recommendations = null;
    if (aiResponse.success && aiResponse.text) {
      try {
        recommendations = JSON.parse(
          aiResponse.text.replace(/```json\n?|```\n?/g, '').trim()
        );
      } catch {
        recommendations = null;
      }
    }

    return NextResponse.json({
      currentSkills: profile.skills,
      experienceYears: profile.experienceYears,
      skillGaps: topSkillGaps,
      recommendations,
      matchesAnalyzed: matches.length
    });

  } catch (error) {
    console.error("Error analyzing skill gaps:", error);
    return NextResponse.json(
      { error: "Failed to analyze skill gaps" },
      { status: 500 }
    );
  }
}
```

**Deliverables:**
- [ ] GET `/api/jobs/skills-gap` - Analyze skill gaps
- [ ] Aggregation from match history
- [ ] AI-powered recommendations

---

## Phase 3: User Interface (Week 3-4)

### Task 3.1: Matches Page

Create `app/jobs/matches/page.tsx`:

```typescript
// app/jobs/matches/page.tsx

import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import JobMatchesClient from "./matches-client";

export const metadata: Metadata = {
  title: "Your Job Matches | Letterstack",
  description: "AI-powered job matches based on your profile"
};

export default async function JobMatchesPage() {
  const session = await auth();
  
  if (!session?.user?.id) {
    redirect("/auth/signin?callbackUrl=/jobs/matches");
  }

  // Check if user has profile
  const profile = await prisma.jobSeekerProfile.findUnique({
    where: { userId: session.user.id }
  });

  if (!profile) {
    redirect("/jobs?setup=true");
  }

  return <JobMatchesClient userId={session.user.id} />;
}
```

### Task 3.2: Match Card Component

Create `components/job-match-card.tsx`:

```tsx
// components/job-match-card.tsx

"use client";

import { useState } from "react";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Briefcase, MapPin, DollarSign, Clock, 
  ChevronDown, ChevronUp, Sparkles, Zap
} from "lucide-react";

interface JobMatchCardProps {
  match: {
    id: string;
    overallScore: number;
    skillScore: number;
    experienceScore: number;
    matchReasons: string[];
    skillGaps: string[];
    actionItems: string[];
    job: {
      id: string;
      title: string;
      companyName: string;
      companyLogo?: string;
      location?: string;
      workMode: string;
      jobType: string;
      salaryMin?: number;
      salaryMax?: number;
      skills: string[];
    };
  };
  onApply?: () => void;
  onSave?: () => void;
  onDismiss?: () => void;
}

export default function JobMatchCard({
  match,
  onApply,
  onSave,
  onDismiss
}: JobMatchCardProps) {
  const [expanded, setExpanded] = useState(false);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-100";
    if (score >= 60) return "text-yellow-600 bg-yellow-100";
    return "text-gray-600 bg-gray-100";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return "Excellent Match";
    if (score >= 80) return "Strong Match";
    if (score >= 70) return "Good Match";
    if (score >= 60) return "Fair Match";
    return "Partial Match";
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {match.job.companyLogo ? (
              <img
                src={match.job.companyLogo}
                alt={match.job.companyName}
                className="w-12 h-12 rounded-lg object-cover"
              />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center">
                <Briefcase className="w-6 h-6 text-gray-400" />
              </div>
            )}
            <div>
              <h3 className="font-semibold text-lg">{match.job.title}</h3>
              <p className="text-muted-foreground">{match.job.companyName}</p>
            </div>
          </div>
          
          {/* Match Score Badge */}
          <div className={`flex flex-col items-center px-3 py-2 rounded-lg ${getScoreColor(match.overallScore)}`}>
            <div className="flex items-center gap-1">
              <Sparkles className="w-4 h-4" />
              <span className="text-2xl font-bold">{match.overallScore}%</span>
            </div>
            <span className="text-xs font-medium">{getScoreLabel(match.overallScore)}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* Job Meta */}
        <div className="flex flex-wrap gap-2 mb-3">
          <Badge variant="secondary" className="flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {match.job.workMode}
          </Badge>
          <Badge variant="secondary" className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {match.job.jobType.replace("_", " ")}
          </Badge>
          {match.job.salaryMin && (
            <Badge variant="secondary" className="flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              ${(match.job.salaryMin / 1000).toFixed(0)}k - ${(match.job.salaryMax! / 1000).toFixed(0)}k
            </Badge>
          )}
        </div>

        {/* Match Reasons */}
        {match.matchReasons.length > 0 && (
          <div className="mb-3">
            <p className="text-sm text-muted-foreground mb-1">Why you match:</p>
            <ul className="text-sm space-y-1">
              {match.matchReasons.slice(0, 2).map((reason, i) => (
                <li key={i} className="flex items-center gap-2 text-green-700">
                  <Zap className="w-3 h-3" />
                  {reason}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Expandable Details */}
        {expanded && (
          <div className="mt-4 pt-4 border-t space-y-4">
            {/* Score Breakdown */}
            <div>
              <p className="text-sm font-medium mb-2">Score Breakdown</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs w-24">Skills</span>
                  <Progress value={match.skillScore} className="h-2" />
                  <span className="text-xs w-8">{match.skillScore}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs w-24">Experience</span>
                  <Progress value={match.experienceScore} className="h-2" />
                  <span className="text-xs w-8">{match.experienceScore}%</span>
                </div>
              </div>
            </div>

            {/* Skill Gaps */}
            {match.skillGaps.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">Skills to Consider</p>
                <div className="flex flex-wrap gap-1">
                  {match.skillGaps.map((skill, i) => (
                    <Badge key={i} variant="outline" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Action Items */}
            {match.actionItems.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">Suggested Actions</p>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  {match.actionItems.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="flex justify-between pt-0">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <><ChevronUp className="w-4 h-4 mr-1" /> Less</>
          ) : (
            <><ChevronDown className="w-4 h-4 mr-1" /> More</>
          )}
        </Button>
        
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onSave}>
            Save
          </Button>
          <Button size="sm" onClick={onApply}>
            Apply
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
```

**Deliverables:**
- [ ] Matches page with server-side auth check
- [ ] Match card component with score visualization
- [ ] Expandable details section
- [ ] Save/Apply actions

---

## Phase 4: Notifications & Automation (Week 4-5)

### Task 4.1: Match Notifications

Add to existing notification system:

```typescript
// Add to app/api/notifications/route.ts

// Create job match notification
export async function createJobMatchNotification(
  userId: string,
  matchId: string,
  jobTitle: string,
  score: number
) {
  // Create in-app notification
  await prisma.notification.create({
    data: {
      userId,
      type: "JOB_MATCH",
      title: `New ${score}% match: ${jobTitle}`,
      message: `We found a job that matches your profile. Check it out!`,
      data: { matchId, score },
      read: false
    }
  });
}
```

### Task 4.2: Email Digest (Daily/Weekly)

Create `lib/email/job-digest.ts`:

```typescript
// lib/email/job-digest.ts

import { Resend } from 'resend';
import prisma from '@/lib/prisma';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendJobMatchDigest(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      jobSeekerProfile: true
    }
  });

  if (!user?.email || !user.jobSeekerProfile) return;

  // Get new high-scoring matches from last 24 hours
  const recentMatches = await prisma.jobMatch.findMany({
    where: {
      userId,
      createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      overallScore: { gte: 70 }
    },
    include: { job: true },
    orderBy: { overallScore: 'desc' },
    take: 5
  });

  if (recentMatches.length === 0) return;

  const emailHtml = `
    <h1>Your Daily Job Matches</h1>
    <p>Hi ${user.name || 'there'},</p>
    <p>Here are your top ${recentMatches.length} job matches from today:</p>
    
    ${recentMatches.map(m => `
      <div style="border: 1px solid #eee; padding: 16px; margin: 8px 0; border-radius: 8px;">
        <h2 style="margin: 0;">${m.job.title}</h2>
        <p style="color: #666; margin: 4px 0;">${m.job.companyName}</p>
        <span style="background: ${m.overallScore >= 80 ? '#dcfce7' : '#fef9c3'}; 
                     color: ${m.overallScore >= 80 ? '#166534' : '#854d0e'}; 
                     padding: 4px 8px; border-radius: 4px;">
          ${m.overallScore}% Match
        </span>
      </div>
    `).join('')}
    
    <a href="${process.env.NEXT_PUBLIC_APP_URL}/jobs/matches" 
       style="display: inline-block; background: #000; color: #fff; 
              padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 16px;">
      View All Matches
    </a>
  `;

  await resend.emails.send({
    from: 'jobs@letterstack.com',
    to: user.email,
    subject: `${recentMatches.length} New Job Matches for You`,
    html: emailHtml
  });
}
```

### Task 4.3: Cron Job for Daily Matching

Create `app/api/cron/job-matcher/route.ts`:

```typescript
// app/api/cron/job-matcher/route.ts

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { matchJobsForUser } from "@/lib/job-matcher";
import { sendJobMatchDigest } from "@/lib/email/job-digest";

// Vercel Cron: runs daily at 8am
export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Get all active job seekers
    const jobSeekers = await prisma.jobSeekerProfile.findMany({
      where: { isPublic: true },
      include: { user: true }
    });

    // Get all active jobs
    const activeJobs = await prisma.jobListing.findMany({
      where: {
        status: "PUBLISHED",
        OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }]
      }
    });

    let matchesCreated = 0;
    let emailsSent = 0;

    for (const profile of jobSeekers) {
      // Calculate matches
      const matches = await matchJobsForUser(
        {
          skills: profile.skills,
          industries: profile.industries,
          experienceYears: profile.experienceYears || 0,
          jobTypes: profile.jobTypes,
          workModes: profile.workModes,
          salaryMin: profile.salaryMin || undefined,
          salaryMax: profile.salaryMax || undefined,
          location: profile.location || undefined
        },
        activeJobs.map(j => ({
          id: j.id,
          title: j.title,
          skills: j.skills,
          industry: j.industry || undefined,
          experienceLevel: j.experienceLevel,
          jobType: j.jobType,
          workMode: j.workMode,
          salaryMin: j.salaryMin || undefined,
          salaryMax: j.salaryMax || undefined,
          location: j.location || undefined
        })),
        20
      );

      // Cache matches
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
      
      for (const match of matches.filter(m => m.overallScore >= 50)) {
        await prisma.jobMatch.upsert({
          where: {
            userId_jobId: { userId: profile.userId, jobId: match.jobId }
          },
          create: {
            userId: profile.userId,
            jobId: match.jobId,
            ...match,
            expiresAt
          },
          update: {
            ...match,
            expiresAt
          }
        });
        matchesCreated++;
      }

      // Send email digest
      try {
        await sendJobMatchDigest(profile.userId);
        emailsSent++;
      } catch (e) {
        console.error(`Failed to send email to ${profile.userId}:`, e);
      }
    }

    return NextResponse.json({
      success: true,
      jobSeekers: jobSeekers.length,
      activeJobs: activeJobs.length,
      matchesCreated,
      emailsSent
    });

  } catch (error) {
    console.error("Cron job error:", error);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}
```

**Deliverables:**
- [ ] In-app notifications for new matches
- [ ] Email digest template
- [ ] Daily cron job for batch matching
- [ ] Vercel cron configuration

---

## Phase 5: Analytics & Optimization (Week 5-6)

### Task 5.1: Match Analytics Dashboard

Add dashboard widget showing:
- Total matches found
- Average match score
- Top matching companies
- Skill gaps frequency chart

### Task 5.2: A/B Testing Framework

Test different matching weights to optimize:
- Click-through rates
- Apply rates
- User satisfaction

### Task 5.3: Feedback Loop

Collect signals to improve matching:
- Job saves → implicit positive signal
- Job dismissals → negative signal
- Applications → strong positive signal
- Interview outcomes (future) → ultimate validation

---

## Database Schema Changes

### Complete Prisma Schema Addition

```prisma
// Add to prisma/schema.prisma

// ============================================
// JOB MATCHER AGENT
// ============================================

model JobMatch {
  id              String   @id @default(cuid())
  userId          String
  jobId           String
  
  // Match Scores (0-100)
  overallScore    Int
  skillScore      Int
  experienceScore Int
  industryScore   Int
  locationScore   Int
  salaryScore     Int
  
  // AI Analysis
  matchReasons    String[]
  skillGaps       String[]
  actionItems     String[]
  
  // User Actions
  status          JobMatchStatus @default(NEW)
  viewedAt        DateTime?
  savedAt         DateTime?
  appliedAt       DateTime?
  dismissedAt     DateTime?
  
  // Relations
  job             JobListing @relation(fields: [jobId], references: [id], onDelete: Cascade)
  
  // Cache Management
  expiresAt       DateTime
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@unique([userId, jobId])
  @@index([userId, overallScore])
  @@index([userId, status])
  @@index([expiresAt])
  @@map("job_matches")
}

enum JobMatchStatus {
  NEW
  VIEWED
  SAVED
  APPLIED
  DISMISSED
}

model JobMatchSettings {
  id                    String   @id @default(cuid())
  userId                String   @unique
  
  // Notification Preferences
  emailDigestEnabled    Boolean  @default(true)
  emailDigestFrequency  String   @default("DAILY")
  pushEnabled           Boolean  @default(true)
  minScoreForNotify     Int      @default(70)
  
  // Matching Preferences
  prioritizeRemote      Boolean  @default(false)
  prioritizeSalary      Boolean  @default(false)
  excludeIndustries     String[] @default([])
  excludeCompanies      String[] @default([])
  
  // Premium Features
  dailyMatchLimit       Int      @default(10)
  aiCoverLetterCredits  Int      @default(0)
  
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt

  @@map("job_match_settings")
}

// Update JobListing model to add relation
// In existing JobListing model, add:
// matches JobMatch[]
```

---

## API Endpoints Specification

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| `/api/jobs/match` | GET | Get job matches for user | Yes |
| `/api/jobs/match/[jobId]` | GET | Get specific match details | Yes |
| `/api/jobs/match/[matchId]/action` | POST | Save/dismiss/apply to match | Yes |
| `/api/jobs/match/settings` | GET/PUT | Get/update match preferences | Yes |
| `/api/jobs/cover-letter` | POST | Generate AI cover letter | Yes (Premium) |
| `/api/jobs/skills-gap` | GET | Get skill gap analysis | Yes |
| `/api/jobs/resume/parse` | POST | Parse resume for skills | Yes |
| `/api/cron/job-matcher` | GET | Daily matching cron | Cron Secret |

---

## Testing Strategy

### Unit Tests

```bash
# Run matching algorithm tests
npm test lib/job-matcher.test.ts
```

Test cases:
- [ ] Skill matching with exact matches
- [ ] Skill matching with partial matches
- [ ] Experience level scoring
- [ ] Salary range overlap calculation
- [ ] Empty profile handling
- [ ] Edge cases (no skills, no preferences)

### Integration Tests

```bash
# Run API endpoint tests
npm test app/api/jobs/match/__tests__
```

Test cases:
- [ ] Authenticated vs unauthenticated requests
- [ ] Profile completeness check
- [ ] Cache hit vs miss
- [ ] Pagination behavior

### Manual Testing

1. Create job seeker profile with skills
2. Verify matches appear with scores
3. Expand match to see breakdown
4. Generate cover letter
5. Check email digest arrives

---

## Deployment & Monitoring

### Environment Variables

```env
# Add to .env
CRON_SECRET=your-cron-secret-key
```

### Vercel Cron Configuration

Add to `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron/job-matcher",
      "schedule": "0 8 * * *"
    }
  ]
}
```

### Monitoring Metrics

| Metric | Alert Threshold |
|--------|-----------------|
| Match calculation time | > 5 seconds |
| Cache hit ratio | < 70% |
| Email delivery rate | < 95% |
| API error rate | > 1% |

---

## 🔧 Alternate Feature: BYOK AI Customization

> **Allow users to bring their own AI API keys for job matching**

This feature lets users choose their preferred AI provider, reducing platform costs and giving users control over their AI experience.

---

### Why BYOK for Job Matching?

| Benefit | Description |
|---------|-------------|
| **Cost Reduction** | Platform doesn't pay for AI calls |
| **User Privacy** | Users control their data flow |
| **Model Choice** | Users pick best model for their needs |
| **Premium Differentiator** | Free tier = limited; BYOK = unlimited |
| **Enterprise Ready** | Companies can use their corporate AI accounts |

---

### Database Schema: User AI Settings

Add to `prisma/schema.prisma`:

```prisma
// User AI Provider Configuration
model UserAISettings {
  id                String   @id @default(cuid())
  userId            String   @unique
  
  // Provider Selection
  provider          AIProvider @default(PLATFORM) // Use platform default
  
  // API Keys (encrypted at rest)
  openaiApiKey      String?  // Encrypted
  geminiApiKey      String?  // Encrypted
  azureApiKey       String?  // Encrypted
  azureEndpoint     String?
  azureDeployment   String?
  claudeApiKey      String?  // Encrypted
  deepseekApiKey    String?  // Encrypted
  ollamaEndpoint    String?  // For self-hosted
  
  // Model Preferences
  preferredModel    String?  // e.g., "gpt-4o", "gemini-1.5-pro"
  
  // Usage Tracking
  totalTokensUsed   Int      @default(0)
  lastUsedAt        DateTime?
  
  // Settings
  enableForMatching Boolean  @default(true)
  enableForCoverLetter Boolean @default(true)
  enableForSkillGap Boolean  @default(true)
  
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  @@map("user_ai_settings")
}

enum AIProvider {
  PLATFORM    // Use platform's default AI
  OPENAI
  GEMINI
  AZURE
  CLAUDE
  DEEPSEEK
  OLLAMA      // Self-hosted
}
```

---

### Enhanced AI Service: User-Level Configuration

Create `lib/user-ai.ts`:

```typescript
// lib/user-ai.ts

import { getAIConfig, AIConfig, AIProvider } from './ai';
import prisma from './prisma';
import { decrypt } from './encryption'; // You'll need this utility

interface UserAIConfig extends AIConfig {
  isUserProvided: boolean;
  tokenLimit?: number;
}

// Get AI config for a specific user
export async function getUserAIConfig(userId: string): Promise<UserAIConfig> {
  // Check if user has custom AI settings
  const userSettings = await prisma.userAISettings.findUnique({
    where: { userId }
  });

  // If no custom settings or using platform default
  if (!userSettings || userSettings.provider === 'PLATFORM') {
    const platformConfig = getAIConfig();
    if (!platformConfig) {
      throw new Error('AI not configured');
    }
    return {
      ...platformConfig,
      isUserProvided: false
    };
  }

  // Return user's custom configuration
  switch (userSettings.provider) {
    case 'OPENAI':
      if (!userSettings.openaiApiKey) {
        throw new Error('OpenAI API key not configured');
      }
      return {
        provider: 'openai',
        apiKey: decrypt(userSettings.openaiApiKey),
        model: userSettings.preferredModel || 'gpt-4o-mini',
        isUserProvided: true
      };

    case 'GEMINI':
      if (!userSettings.geminiApiKey) {
        throw new Error('Gemini API key not configured');
      }
      return {
        provider: 'gemini',
        apiKey: decrypt(userSettings.geminiApiKey),
        model: userSettings.preferredModel || 'gemini-1.5-flash',
        isUserProvided: true
      };

    case 'AZURE':
      if (!userSettings.azureApiKey || !userSettings.azureEndpoint) {
        throw new Error('Azure OpenAI configuration incomplete');
      }
      return {
        provider: 'azure',
        apiKey: decrypt(userSettings.azureApiKey),
        endpoint: userSettings.azureEndpoint,
        model: userSettings.azureDeployment || 'gpt-4o-mini',
        isUserProvided: true
      };

    case 'CLAUDE':
      if (!userSettings.claudeApiKey) {
        throw new Error('Claude API key not configured');
      }
      return {
        provider: 'claude' as AIProvider,
        apiKey: decrypt(userSettings.claudeApiKey),
        model: userSettings.preferredModel || 'claude-3-haiku-20240307',
        isUserProvided: true
      };

    case 'DEEPSEEK':
      if (!userSettings.deepseekApiKey) {
        throw new Error('DeepSeek API key not configured');
      }
      return {
        provider: 'deepseek' as AIProvider,
        apiKey: decrypt(userSettings.deepseekApiKey),
        model: userSettings.preferredModel || 'deepseek-chat',
        isUserProvided: true
      };

    case 'OLLAMA':
      if (!userSettings.ollamaEndpoint) {
        throw new Error('Ollama endpoint not configured');
      }
      return {
        provider: 'ollama' as AIProvider,
        apiKey: '', // Ollama doesn't need API key
        endpoint: userSettings.ollamaEndpoint,
        model: userSettings.preferredModel || 'llama2',
        isUserProvided: true
      };

    default:
      throw new Error('Invalid AI provider');
  }
}

// Track token usage for user
export async function trackTokenUsage(
  userId: string, 
  tokensUsed: number
): Promise<void> {
  await prisma.userAISettings.update({
    where: { userId },
    data: {
      totalTokensUsed: { increment: tokensUsed },
      lastUsedAt: new Date()
    }
  });
}
```

---

### API Endpoint: AI Settings Management

Create `app/api/settings/ai/route.ts`:

```typescript
// app/api/settings/ai/route.ts

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { encrypt, decrypt } from "@/lib/encryption";

// GET - Get current AI settings
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const settings = await prisma.userAISettings.findUnique({
      where: { userId: session.user.id }
    });

    if (!settings) {
      return NextResponse.json({
        provider: "PLATFORM",
        hasOpenaiKey: false,
        hasGeminiKey: false,
        hasAzureKey: false,
        hasClaudeKey: false,
        hasDeepseekKey: false,
        hasOllamaEndpoint: false
      });
    }

    // Return settings without exposing actual keys
    return NextResponse.json({
      provider: settings.provider,
      preferredModel: settings.preferredModel,
      hasOpenaiKey: !!settings.openaiApiKey,
      hasGeminiKey: !!settings.geminiApiKey,
      hasAzureKey: !!settings.azureApiKey,
      hasClaudeKey: !!settings.claudeApiKey,
      hasDeepseekKey: !!settings.deepseekApiKey,
      hasOllamaEndpoint: !!settings.ollamaEndpoint,
      azureEndpoint: settings.azureEndpoint,
      ollamaEndpoint: settings.ollamaEndpoint,
      totalTokensUsed: settings.totalTokensUsed,
      enableForMatching: settings.enableForMatching,
      enableForCoverLetter: settings.enableForCoverLetter,
      enableForSkillGap: settings.enableForSkillGap
    });

  } catch (error) {
    console.error("Error fetching AI settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

// POST - Update AI settings
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      provider,
      preferredModel,
      openaiApiKey,
      geminiApiKey,
      azureApiKey,
      azureEndpoint,
      azureDeployment,
      claudeApiKey,
      deepseekApiKey,
      ollamaEndpoint,
      enableForMatching,
      enableForCoverLetter,
      enableForSkillGap
    } = body;

    // Validate API key before saving (test call)
    if (provider !== 'PLATFORM') {
      const isValid = await validateApiKey(provider, {
        openaiApiKey, geminiApiKey, azureApiKey, 
        azureEndpoint, claudeApiKey, deepseekApiKey, ollamaEndpoint
      });
      
      if (!isValid) {
        return NextResponse.json(
          { error: "Invalid API key or configuration" },
          { status: 400 }
        );
      }
    }

    const settings = await prisma.userAISettings.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        provider: provider || "PLATFORM",
        preferredModel,
        openaiApiKey: openaiApiKey ? encrypt(openaiApiKey) : null,
        geminiApiKey: geminiApiKey ? encrypt(geminiApiKey) : null,
        azureApiKey: azureApiKey ? encrypt(azureApiKey) : null,
        azureEndpoint,
        azureDeployment,
        claudeApiKey: claudeApiKey ? encrypt(claudeApiKey) : null,
        deepseekApiKey: deepseekApiKey ? encrypt(deepseekApiKey) : null,
        ollamaEndpoint,
        enableForMatching: enableForMatching ?? true,
        enableForCoverLetter: enableForCoverLetter ?? true,
        enableForSkillGap: enableForSkillGap ?? true
      },
      update: {
        provider: provider || "PLATFORM",
        preferredModel,
        ...(openaiApiKey && { openaiApiKey: encrypt(openaiApiKey) }),
        ...(geminiApiKey && { geminiApiKey: encrypt(geminiApiKey) }),
        ...(azureApiKey && { azureApiKey: encrypt(azureApiKey) }),
        azureEndpoint,
        azureDeployment,
        ...(claudeApiKey && { claudeApiKey: encrypt(claudeApiKey) }),
        ...(deepseekApiKey && { deepseekApiKey: encrypt(deepseekApiKey) }),
        ollamaEndpoint,
        enableForMatching: enableForMatching ?? true,
        enableForCoverLetter: enableForCoverLetter ?? true,
        enableForSkillGap: enableForSkillGap ?? true
      }
    });

    return NextResponse.json({ 
      success: true,
      provider: settings.provider 
    });

  } catch (error) {
    console.error("Error updating AI settings:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}

// Validate API key with a test call
async function validateApiKey(
  provider: string, 
  keys: Record<string, string | undefined>
): Promise<boolean> {
  try {
    switch (provider) {
      case 'OPENAI':
        const openaiRes = await fetch('https://api.openai.com/v1/models', {
          headers: { 'Authorization': `Bearer ${keys.openaiApiKey}` }
        });
        return openaiRes.ok;

      case 'GEMINI':
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models?key=${keys.geminiApiKey}`
        );
        return geminiRes.ok;

      case 'AZURE':
        // Test Azure endpoint
        const azureRes = await fetch(
          `${keys.azureEndpoint}/openai/models?api-version=2024-02-15-preview`,
          { headers: { 'api-key': keys.azureApiKey! } }
        );
        return azureRes.ok;

      case 'OLLAMA':
        const ollamaRes = await fetch(`${keys.ollamaEndpoint}/api/tags`);
        return ollamaRes.ok;

      default:
        return true; // Skip validation for other providers
    }
  } catch {
    return false;
  }
}
```

---

### UI Component: AI Settings Page

Create `app/settings/ai/page.tsx`:

```tsx
// app/settings/ai/page.tsx (Server Component)

import { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import AISettingsClient from "./ai-settings-client";

export const metadata: Metadata = {
  title: "AI Settings | Letterstack",
  description: "Configure your AI provider for job matching"
};

export default async function AISettingsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth/signin");
  }
  return <AISettingsClient />;
}
```

```tsx
// app/settings/ai/ai-settings-client.tsx

"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, Key, Server, CheckCircle, AlertCircle, 
  Loader2, Eye, EyeOff 
} from "lucide-react";

const PROVIDERS = [
  { id: "PLATFORM", name: "Platform Default", description: "Use Letterstack's AI (limited free tier)" },
  { id: "OPENAI", name: "OpenAI", description: "GPT-4, GPT-4o, GPT-3.5" },
  { id: "GEMINI", name: "Google Gemini", description: "Gemini 1.5 Pro/Flash" },
  { id: "AZURE", name: "Azure OpenAI", description: "Enterprise Azure deployment" },
  { id: "CLAUDE", name: "Anthropic Claude", description: "Claude 3 Opus/Sonnet/Haiku" },
  { id: "DEEPSEEK", name: "DeepSeek", description: "Cost-effective alternative" },
  { id: "OLLAMA", name: "Ollama (Self-hosted)", description: "Run locally with Llama, Mistral" }
];

export default function AISettingsClient() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  
  // Form state
  const [provider, setProvider] = useState("PLATFORM");
  const [openaiKey, setOpenaiKey] = useState("");
  const [geminiKey, setGeminiKey] = useState("");
  const [azureKey, setAzureKey] = useState("");
  const [azureEndpoint, setAzureEndpoint] = useState("");
  const [claudeKey, setClaudeKey] = useState("");
  const [deepseekKey, setDeepseekKey] = useState("");
  const [ollamaEndpoint, setOllamaEndpoint] = useState("");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings/ai");
      const data = await res.json();
      setSettings(data);
      setProvider(data.provider || "PLATFORM");
      setAzureEndpoint(data.azureEndpoint || "");
      setOllamaEndpoint(data.ollamaEndpoint || "");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/settings/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          openaiApiKey: openaiKey || undefined,
          geminiApiKey: geminiKey || undefined,
          azureApiKey: azureKey || undefined,
          azureEndpoint: azureEndpoint || undefined,
          claudeApiKey: claudeKey || undefined,
          deepseekApiKey: deepseekKey || undefined,
          ollamaEndpoint: ollamaEndpoint || undefined
        })
      });

      if (res.ok) {
        await fetchSettings();
        // Show success toast
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Sparkles className="w-6 h-6" />
          AI Settings
        </h1>
        <p className="text-muted-foreground mt-1">
          Configure your AI provider for job matching, cover letters, and more
        </p>
      </div>

      {/* Provider Selection */}
      <Card>
        <CardHeader>
          <h2 className="font-semibold">Choose AI Provider</h2>
        </CardHeader>
        <CardContent>
          <RadioGroup value={provider} onValueChange={setProvider}>
            {PROVIDERS.map(p => (
              <div key={p.id} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted">
                <RadioGroupItem value={p.id} id={p.id} />
                <Label htmlFor={p.id} className="flex-1 cursor-pointer">
                  <div className="font-medium">{p.name}</div>
                  <div className="text-sm text-muted-foreground">{p.description}</div>
                </Label>
                {settings?.[`has${p.id.charAt(0) + p.id.slice(1).toLowerCase()}Key`] && (
                  <Badge variant="outline" className="text-green-600">
                    <CheckCircle className="w-3 h-3 mr-1" /> Configured
                  </Badge>
                )}
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      {/* API Key Configuration */}
      {provider !== "PLATFORM" && (
        <Card>
          <CardHeader>
            <h2 className="font-semibold flex items-center gap-2">
              <Key className="w-4 h-4" />
              API Configuration
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            {provider === "OPENAI" && (
              <div>
                <Label>OpenAI API Key</Label>
                <div className="relative">
                  <Input
                    type={showKeys.openai ? "text" : "password"}
                    placeholder="sk-..."
                    value={openaiKey}
                    onChange={(e) => setOpenaiKey(e.target.value)}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    className="absolute right-2 top-1/2 -translate-y-1/2"
                    onClick={() => setShowKeys(s => ({ ...s, openai: !s.openai }))}
                  >
                    {showKeys.openai ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Get your key from <a href="https://platform.openai.com/api-keys" target="_blank" className="underline">OpenAI Dashboard</a>
                </p>
              </div>
            )}

            {provider === "GEMINI" && (
              <div>
                <Label>Google Gemini API Key</Label>
                <Input
                  type="password"
                  placeholder="AI..."
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Get your key from <a href="https://aistudio.google.com/app/apikey" target="_blank" className="underline">Google AI Studio</a>
                </p>
              </div>
            )}

            {provider === "AZURE" && (
              <>
                <div>
                  <Label>Azure Endpoint</Label>
                  <Input
                    placeholder="https://your-resource.openai.azure.com"
                    value={azureEndpoint}
                    onChange={(e) => setAzureEndpoint(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Azure API Key</Label>
                  <Input
                    type="password"
                    value={azureKey}
                    onChange={(e) => setAzureKey(e.target.value)}
                  />
                </div>
              </>
            )}

            {provider === "OLLAMA" && (
              <div>
                <Label>Ollama Endpoint</Label>
                <Input
                  placeholder="http://localhost:11434"
                  value={ollamaEndpoint}
                  onChange={(e) => setOllamaEndpoint(e.target.value)}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  <Server className="w-3 h-3 inline mr-1" />
                  Make sure Ollama is running locally
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Usage Stats */}
      {settings?.totalTokensUsed > 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Total Tokens Used</span>
              <span className="font-mono">{settings.totalTokensUsed.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Save Button */}
      <Button onClick={handleSave} disabled={saving} className="w-full">
        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
        Save Settings
      </Button>
    </div>
  );
}
```

---

### Integration with Job Matcher

Update the matching functions to use user's AI config:

```typescript
// In lib/job-matcher.ts, update AI calls

import { getUserAIConfig, trackTokenUsage } from './user-ai';

export async function generateMatchInsights(
  userId: string,
  profile: UserProfile,
  job: JobData,
  scores: MatchScores
): Promise<MatchInsights> {
  // Get user's AI configuration
  const aiConfig = await getUserAIConfig(userId);
  
  const prompt = `Analyze this job match...`;
  
  const response = await callAIProvider(aiConfig, prompt);
  
  // Track usage if user is using their own key
  if (aiConfig.isUserProvided && response.tokensUsed) {
    await trackTokenUsage(userId, response.tokensUsed);
  }
  
  return parseInsights(response);
}
```

---

### Cost & Tier Comparison

| Feature | Platform Default (Free) | Platform Premium ($5/mo) | BYOK (Your Key) |
|---------|-------------------------|-------------------------|-----------------|
| Job Matches/Day | 10 | Unlimited | Unlimited |
| AI Cover Letters | 0 | 10/month | Unlimited |
| Skill Gap Analysis | Basic | Advanced | Advanced |
| Model Choice | GPT-4o-mini | GPT-4o-mini | Any (GPT-4, Claude, etc.) |
| Token Costs | Paid by Platform | Paid by Platform | Paid by User |

---

### Security Considerations

1. **Encryption**: All API keys encrypted with AES-256 before storing
2. **Validation**: Test API keys before accepting
3. **No Logging**: Never log API keys
4. **Secure Display**: Keys masked in UI, reveal on click
5. **Deletion**: Clear keys when user switches providers

---

## Future Enhancements

### Phase 6: Advanced Features (Future)

1. **Semantic Matching** - Use embeddings for better skill similarity
2. **Company Research Agent** - Pull Glassdoor/LinkedIn data
3. **Interview Prep Agent** - Generate practice questions
4. **Salary Negotiation Coach** - AI-powered negotiation tips
5. **Network Recommendations** - Suggest connections at target companies
6. **Custom Fine-tuned Models** - Let enterprises use their own fine-tuned models

---

*Implementation Roadmap v1.1*
*Created: February 1, 2026*
*Updated: February 1, 2026 - Added BYOK AI Customization*
*Estimated Completion: 4-6 Weeks*
