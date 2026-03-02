# Quick Wins Roadmap: Job Feature Enhancements

> **Features to Build in Parallel with Job Matcher Agent**
> 
> *Total Estimated Time: 2-3 Days*

---

## 📋 Overview

| Feature | Effort | Impact | Priority |
|---------|--------|--------|----------|
| Save Job | 2-4 hours | High engagement | 🔴 P0 |
| Simple Skill Extraction | 1 day | Profile completion | 🟠 P1 |
| Email Job Digest | 1 day | Retention/re-engagement | 🟠 P1 |

---

## 1. "Save Job" Feature

### Time: 2-4 hours

### What It Does
Allow users to bookmark jobs they're interested in for later review.

### Database Schema

```prisma
// Add to prisma/schema.prisma

model SavedJob {
  id        String   @id @default(cuid())
  userId    String
  jobId     String
  
  notes     String?  @db.Text  // Optional user notes
  
  job       JobListing @relation(fields: [jobId], references: [id], onDelete: Cascade)
  
  createdAt DateTime @default(now())

  @@unique([userId, jobId])
  @@index([userId, createdAt])
  @@map("saved_jobs")
}

// Update JobListing model - add relation:
// savedBy SavedJob[]
```

### API Endpoint

```typescript
// app/api/jobs/saved/route.ts

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - List saved jobs
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    const [savedJobs, total] = await Promise.all([
      prisma.savedJob.findMany({
        where: { userId: session.user.id },
        include: {
          job: {
            include: {
              publication: {
                select: { id: true, name: true, slug: true, logo: true }
              }
            }
          }
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.savedJob.count({ where: { userId: session.user.id } })
    ]);

    return NextResponse.json({
      savedJobs,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
    });
  } catch (error) {
    console.error("Error fetching saved jobs:", error);
    return NextResponse.json({ error: "Failed to fetch saved jobs" }, { status: 500 });
  }
}

// POST - Save a job
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { jobId, notes } = await request.json();

    if (!jobId) {
      return NextResponse.json({ error: "Job ID required" }, { status: 400 });
    }

    // Check if job exists
    const job = await prisma.jobListing.findUnique({ where: { id: jobId } });
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    // Upsert saved job
    const savedJob = await prisma.savedJob.upsert({
      where: {
        userId_jobId: { userId: session.user.id, jobId }
      },
      create: {
        userId: session.user.id,
        jobId,
        notes
      },
      update: { notes }
    });

    return NextResponse.json({ savedJob }, { status: 201 });
  } catch (error) {
    console.error("Error saving job:", error);
    return NextResponse.json({ error: "Failed to save job" }, { status: 500 });
  }
}

// DELETE - Unsave a job
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get("jobId");

    if (!jobId) {
      return NextResponse.json({ error: "Job ID required" }, { status: 400 });
    }

    await prisma.savedJob.delete({
      where: {
        userId_jobId: { userId: session.user.id, jobId }
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error unsaving job:", error);
    return NextResponse.json({ error: "Failed to unsave job" }, { status: 500 });
  }
}
```

### UI Component: Save Button

```tsx
// components/save-job-button.tsx

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface SaveJobButtonProps {
  jobId: string;
  initialSaved?: boolean;
  variant?: "default" | "ghost" | "outline";
  size?: "default" | "sm" | "lg" | "icon";
}

export default function SaveJobButton({
  jobId,
  initialSaved = false,
  variant = "ghost",
  size = "icon"
}: SaveJobButtonProps) {
  const [saved, setSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    setLoading(true);
    try {
      if (saved) {
        // Unsave
        const res = await fetch(`/api/jobs/saved?jobId=${jobId}`, {
          method: "DELETE"
        });
        if (res.ok) {
          setSaved(false);
          toast.success("Job removed from saved");
        }
      } else {
        // Save
        const res = await fetch("/api/jobs/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jobId })
        });
        if (res.ok) {
          setSaved(true);
          toast.success("Job saved!");
        }
      }
    } catch (error) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleToggle}
      disabled={loading}
      className={saved ? "text-primary" : ""}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : saved ? (
        <BookmarkCheck className="h-4 w-4 fill-current" />
      ) : (
        <Bookmark className="h-4 w-4" />
      )}
      {size !== "icon" && (saved ? "Saved" : "Save")}
    </Button>
  );
}
```

### Integration Points

1. Add `SaveJobButton` to job cards on `/jobs` page
2. Add `SaveJobButton` to job detail pages
3. Create `/jobs/saved` page to list saved jobs

### Checklist

- [ ] Add `SavedJob` model to schema
- [ ] Run migration: `npx prisma migrate dev --name add_saved_jobs`
- [ ] Create `/api/jobs/saved` endpoint
- [ ] Create `SaveJobButton` component
- [ ] Add button to job cards
- [ ] Create saved jobs page

---

## 2. Simple Skill Extraction

### Time: 1 day

### What It Does
Parse text (bio, resume, or paste) to extract skills and auto-populate job seeker profile.

### Core Library

```typescript
// lib/skill-extractor.ts

// Common skills database (extend as needed)
const SKILL_DATABASE = {
  // Programming Languages
  languages: [
    "javascript", "typescript", "python", "java", "c++", "c#", "go", "rust",
    "ruby", "php", "swift", "kotlin", "scala", "r", "matlab", "sql"
  ],
  
  // Frameworks & Libraries
  frameworks: [
    "react", "angular", "vue", "next.js", "node.js", "express", "django",
    "flask", "spring", "rails", "laravel", ".net", "flutter", "react native"
  ],
  
  // Cloud & DevOps
  cloud: [
    "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "jenkins",
    "ci/cd", "github actions", "gitlab ci", "circleci"
  ],
  
  // Databases
  databases: [
    "postgresql", "mysql", "mongodb", "redis", "elasticsearch", "dynamodb",
    "firebase", "supabase", "prisma", "graphql"
  ],
  
  // Data & AI/ML
  dataAI: [
    "machine learning", "deep learning", "tensorflow", "pytorch", "pandas",
    "numpy", "scikit-learn", "nlp", "computer vision", "data analysis",
    "data science", "ai", "llm", "generative ai"
  ],
  
  // Soft Skills
  soft: [
    "leadership", "communication", "teamwork", "problem solving",
    "project management", "agile", "scrum", "mentoring", "presentation"
  ],
  
  // Tools
  tools: [
    "git", "jira", "confluence", "figma", "sketch", "photoshop",
    "excel", "tableau", "power bi", "notion", "slack"
  ]
};

// Flatten all skills for matching
const ALL_SKILLS = Object.values(SKILL_DATABASE).flat();

export interface ExtractedSkills {
  skills: string[];
  categories: Record<string, string[]>;
  confidence: number;
}

export function extractSkillsFromText(text: string): ExtractedSkills {
  const normalizedText = text.toLowerCase();
  const foundSkills: Set<string> = new Set();
  const categories: Record<string, string[]> = {};

  // Match each skill
  for (const [category, skills] of Object.entries(SKILL_DATABASE)) {
    categories[category] = [];
    for (const skill of skills) {
      // Use word boundary matching
      const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (regex.test(normalizedText)) {
        // Capitalize properly
        const properCase = skill
          .split(' ')
          .map(w => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        foundSkills.add(properCase);
        categories[category].push(properCase);
      }
    }
  }

  // Calculate confidence based on text length and matches
  const wordCount = text.split(/\s+/).length;
  const confidence = Math.min(100, Math.round((foundSkills.size / Math.max(wordCount / 50, 1)) * 100));

  return {
    skills: Array.from(foundSkills),
    categories,
    confidence
  };
}

// Extract from resume file (basic text extraction)
export async function extractSkillsFromResume(file: File): Promise<ExtractedSkills> {
  // For PDF, we'd need a library like pdf-parse
  // For now, support text files and basic extraction
  if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
    const text = await file.text();
    return extractSkillsFromText(text);
  }

  // For other formats, return empty with error
  throw new Error('Unsupported file format. Please use .txt or paste your resume text.');
}
```

### API Endpoint

```typescript
// app/api/jobs/profile/skills/route.ts

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { extractSkillsFromText } from "@/lib/skill-extractor";

// POST - Extract skills and optionally save to profile
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { text, saveToProfile } = await request.json();

    if (!text || text.trim().length < 10) {
      return NextResponse.json(
        { error: "Please provide more text to analyze" },
        { status: 400 }
      );
    }

    const extracted = extractSkillsFromText(text);

    if (saveToProfile && extracted.skills.length > 0) {
      // Get existing skills
      const profile = await prisma.jobSeekerProfile.findUnique({
        where: { userId: session.user.id },
        select: { skills: true }
      });

      // Merge with existing skills (avoid duplicates)
      const existingSkills = new Set(
        (profile?.skills || []).map(s => s.toLowerCase())
      );
      const newSkills = extracted.skills.filter(
        s => !existingSkills.has(s.toLowerCase())
      );

      if (newSkills.length > 0) {
        await prisma.jobSeekerProfile.upsert({
          where: { userId: session.user.id },
          create: {
            userId: session.user.id,
            skills: extracted.skills
          },
          update: {
            skills: {
              push: newSkills
            }
          }
        });
      }
    }

    return NextResponse.json({
      extracted,
      saved: saveToProfile && extracted.skills.length > 0
    });

  } catch (error) {
    console.error("Error extracting skills:", error);
    return NextResponse.json(
      { error: "Failed to extract skills" },
      { status: 500 }
    );
  }
}
```

### UI Component: Skill Extractor

```tsx
// components/skill-extractor.tsx

"use client";

import { useState } from "react";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2, Plus, Check } from "lucide-react";
import { toast } from "sonner";

interface ExtractedSkills {
  skills: string[];
  categories: Record<string, string[]>;
  confidence: number;
}

interface SkillExtractorProps {
  onSkillsExtracted?: (skills: string[]) => void;
  saveToProfile?: boolean;
}

export default function SkillExtractor({
  onSkillsExtracted,
  saveToProfile = true
}: SkillExtractorProps) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ExtractedSkills | null>(null);

  const handleExtract = async () => {
    if (text.trim().length < 10) {
      toast.error("Please enter more text to analyze");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/jobs/profile/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, saveToProfile })
      });

      const data = await res.json();

      if (res.ok) {
        setResult(data.extracted);
        onSkillsExtracted?.(data.extracted.skills);
        
        if (data.saved) {
          toast.success(`Added ${data.extracted.skills.length} skills to your profile!`);
        }
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      toast.error("Failed to extract skills");
    } finally {
      setLoading(false);
    }
  };

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      languages: "Languages",
      frameworks: "Frameworks",
      cloud: "Cloud & DevOps",
      databases: "Databases",
      dataAI: "Data & AI",
      soft: "Soft Skills",
      tools: "Tools"
    };
    return labels[category] || category;
  };

  return (
    <Card>
      <CardHeader>
        <h3 className="font-semibold flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          Skill Extractor
        </h3>
        <p className="text-sm text-muted-foreground">
          Paste your resume, bio, or any text to automatically extract skills
        </p>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <Textarea
          placeholder="Paste your resume or bio here...

Example: I'm a senior software engineer with 5 years of experience in Python, React, and AWS. I've led agile teams and have expertise in machine learning and data analysis."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-[150px]"
        />

        {result && result.skills.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                Found {result.skills.length} skills
              </span>
              <Badge variant="outline">
                {result.confidence}% confidence
              </Badge>
            </div>

            {Object.entries(result.categories).map(([category, skills]) => (
              skills.length > 0 && (
                <div key={category}>
                  <p className="text-xs text-muted-foreground mb-1">
                    {getCategoryLabel(category)}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {skills.map((skill) => (
                      <Badge key={skill} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )
            ))}
          </div>
        )}

        {result && result.skills.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">
            No skills found. Try adding more detail about your experience.
          </p>
        )}
      </CardContent>

      <CardFooter>
        <Button onClick={handleExtract} disabled={loading} className="w-full">
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Extracting...
            </>
          ) : result ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Extract Again
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 mr-2" />
              Extract Skills
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
```

### Checklist

- [ ] Create `lib/skill-extractor.ts`
- [ ] Create `/api/jobs/profile/skills` endpoint
- [ ] Create `SkillExtractor` component
- [ ] Add to job seeker profile setup flow
- [ ] Add "Quick add skills" option on profile page

---

## 3. Email Job Digest

### Time: 1 day

### What It Does
Send weekly/daily email with matching job opportunities.

### Database Schema Addition

```prisma
// Update JobMatchSettings or create separate model

model JobDigestSettings {
  id              String   @id @default(cuid())
  userId          String   @unique
  
  enabled         Boolean  @default(true)
  frequency       DigestFrequency @default(WEEKLY)
  dayOfWeek       Int      @default(1) // 0=Sunday, 1=Monday...
  timeOfDay       Int      @default(9) // Hour in user's timezone
  timezone        String   @default("UTC")
  
  minMatchScore   Int      @default(60) // Only include 60%+ matches
  maxJobsPerEmail Int      @default(10)
  
  lastSentAt      DateTime?
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@map("job_digest_settings")
}

enum DigestFrequency {
  DAILY
  WEEKLY
  BIWEEKLY
}
```

### Email Template

```typescript
// lib/email/templates/job-digest.tsx

import {
  Body, Container, Head, Heading, Html, Img, Link,
  Preview, Section, Text, Button, Hr, Row, Column
} from "@react-email/components";

interface JobDigestEmailProps {
  userName: string;
  jobs: Array<{
    id: string;
    title: string;
    company: string;
    location: string;
    matchScore: number;
    slug: string;
  }>;
  totalMatches: number;
}

export default function JobDigestEmail({
  userName,
  jobs,
  totalMatches
}: JobDigestEmailProps) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://letterstack.com";

  return (
    <Html>
      <Head />
      <Preview>
        {jobs.length} new job matches for you this week
      </Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Img
              src={`${appUrl}/logo.png`}
              width="120"
              alt="Letterstack"
            />
          </Section>

          {/* Greeting */}
          <Section style={content}>
            <Heading style={heading}>
              Hi {userName}, you have {totalMatches} new matches! 🎯
            </Heading>
            <Text style={paragraph}>
              Here are your top job matches from this week based on your profile:
            </Text>
          </Section>

          {/* Job Cards */}
          {jobs.map((job, i) => (
            <Section key={job.id} style={jobCard}>
              <Row>
                <Column>
                  <Text style={jobTitle}>{job.title}</Text>
                  <Text style={jobCompany}>{job.company}</Text>
                  <Text style={jobLocation}>📍 {job.location}</Text>
                </Column>
                <Column style={scoreColumn}>
                  <Text style={getScoreStyle(job.matchScore)}>
                    {job.matchScore}%
                  </Text>
                  <Text style={scoreLabel}>match</Text>
                </Column>
              </Row>
              <Button
                href={`${appUrl}/jobs/${job.slug}`}
                style={viewButton}
              >
                View Job →
              </Button>
              {i < jobs.length - 1 && <Hr style={divider} />}
            </Section>
          ))}

          {/* CTA */}
          <Section style={ctaSection}>
            <Button
              href={`${appUrl}/jobs/matches`}
              style={primaryButton}
            >
              View All {totalMatches} Matches
            </Button>
          </Section>

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              You're receiving this because you enabled job digests.
            </Text>
            <Link href={`${appUrl}/settings/notifications`} style={footerLink}>
              Manage email preferences
            </Link>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// Styles
const main = { backgroundColor: "#f6f9fc", fontFamily: "sans-serif" };
const container = { backgroundColor: "#ffffff", margin: "0 auto", padding: "20px", maxWidth: "600px" };
const header = { textAlign: "center" as const, padding: "20px 0" };
const content = { padding: "0 20px" };
const heading = { fontSize: "24px", fontWeight: "bold", color: "#1a1a1a" };
const paragraph = { fontSize: "16px", color: "#666", lineHeight: "1.5" };
const jobCard = { padding: "16px 20px", borderRadius: "8px", border: "1px solid #eee", marginBottom: "12px" };
const jobTitle = { fontSize: "18px", fontWeight: "bold", color: "#1a1a1a", margin: "0 0 4px" };
const jobCompany = { fontSize: "14px", color: "#666", margin: "0 0 4px" };
const jobLocation = { fontSize: "14px", color: "#888", margin: "0" };
const scoreColumn = { textAlign: "right" as const, width: "60px" };
const scoreLabel = { fontSize: "12px", color: "#888", margin: "0" };
const viewButton = { fontSize: "14px", color: "#0066cc", textDecoration: "none" };
const divider = { borderColor: "#eee", margin: "16px 0" };
const ctaSection = { textAlign: "center" as const, padding: "20px" };
const primaryButton = { backgroundColor: "#000", color: "#fff", padding: "12px 24px", borderRadius: "6px", textDecoration: "none", fontWeight: "bold" };
const footer = { textAlign: "center" as const, padding: "20px", borderTop: "1px solid #eee" };
const footerText = { fontSize: "12px", color: "#888" };
const footerLink = { fontSize: "12px", color: "#0066cc" };

const getScoreStyle = (score: number) => ({
  fontSize: "24px",
  fontWeight: "bold" as const,
  color: score >= 80 ? "#16a34a" : score >= 60 ? "#ca8a04" : "#666",
  margin: "0"
});
```

### Cron Job

```typescript
// app/api/cron/job-digest/route.ts

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { Resend } from "resend";
import JobDigestEmail from "@/lib/email/templates/job-digest";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();
    const currentDay = now.getUTCDay();
    const currentHour = now.getUTCHours();

    // Find users due for digest
    const dueDigests = await prisma.jobDigestSettings.findMany({
      where: {
        enabled: true,
        OR: [
          // Daily digests
          { frequency: "DAILY" },
          // Weekly digests on the right day
          {
            frequency: "WEEKLY",
            dayOfWeek: currentDay
          }
        ],
        timeOfDay: currentHour,
        // Not sent in last 23 hours (prevents double-sends)
        OR: [
          { lastSentAt: null },
          { lastSentAt: { lt: new Date(Date.now() - 23 * 60 * 60 * 1000) } }
        ]
      }
    });

    let emailsSent = 0;

    for (const digest of dueDigests) {
      try {
        // Get user info
        const user = await prisma.user.findUnique({
          where: { id: digest.userId },
          select: { name: true, email: true }
        });

        if (!user?.email) continue;

        // Get recent job matches
        const matches = await prisma.jobMatch.findMany({
          where: {
            userId: digest.userId,
            overallScore: { gte: digest.minMatchScore },
            createdAt: {
              gte: digest.frequency === "DAILY"
                ? new Date(Date.now() - 24 * 60 * 60 * 1000)
                : new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
            }
          },
          include: {
            job: {
              select: {
                id: true,
                title: true,
                companyName: true,
                location: true,
                workMode: true,
                slug: true,
                publication: {
                  select: { slug: true }
                }
              }
            }
          },
          orderBy: { overallScore: "desc" },
          take: digest.maxJobsPerEmail
        });

        if (matches.length === 0) continue;

        // Send email
        await resend.emails.send({
          from: "Letterstack Jobs <jobs@letterstack.com>",
          to: user.email,
          subject: `${matches.length} new job matches for you`,
          react: JobDigestEmail({
            userName: user.name || "there",
            jobs: matches.map(m => ({
              id: m.job.id,
              title: m.job.title,
              company: m.job.companyName,
              location: m.job.location || m.job.workMode,
              matchScore: m.overallScore,
              slug: `${m.job.publication?.slug}/${m.job.slug}`
            })),
            totalMatches: matches.length
          })
        });

        // Update last sent
        await prisma.jobDigestSettings.update({
          where: { id: digest.id },
          data: { lastSentAt: now }
        });

        emailsSent++;
      } catch (error) {
        console.error(`Failed to send digest to ${digest.userId}:`, error);
      }
    }

    return NextResponse.json({
      success: true,
      digestsProcessed: dueDigests.length,
      emailsSent
    });

  } catch (error) {
    console.error("Digest cron error:", error);
    return NextResponse.json({ error: "Cron job failed" }, { status: 500 });
  }
}
```

### Vercel Cron Config

```json
// Add to vercel.json
{
  "crons": [
    {
      "path": "/api/cron/job-digest",
      "schedule": "0 * * * *"
    }
  ]
}
```

### Checklist

- [ ] Add `JobDigestSettings` model to schema
- [ ] Run migration
- [ ] Create email template with React Email
- [ ] Create `/api/cron/job-digest` endpoint
- [ ] Configure Vercel cron (hourly)
- [ ] Add digest settings to notification preferences UI

---

## Summary Checklist

### Day 1
- [ ] **Save Job** (2-4 hours)
  - [ ] Schema + migration
  - [ ] API endpoint
  - [ ] UI component
  - [ ] Integration

### Day 2
- [ ] **Skill Extraction** (4-6 hours)
  - [ ] Skill database
  - [ ] Extraction library
  - [ ] API endpoint
  - [ ] UI component

### Day 3
- [ ] **Email Digest** (4-6 hours)
  - [ ] Schema + migration
  - [ ] Email template
  - [ ] Cron job
  - [ ] Settings UI

---

*Quick Wins Roadmap v1.0*
*Created: February 1, 2026*
*Total Effort: 2-3 Days*
