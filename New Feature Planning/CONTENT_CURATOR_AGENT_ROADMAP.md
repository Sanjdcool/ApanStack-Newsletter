# Content Curator Agent - Implementation Roadmap

> **Comprehensive Technical Guide for Building the Content Curator AI Agent**
> 
> *Estimated Development Time: 3-5 Weeks*

---

## 📋 Table of Contents

1. [Executive Overview](#executive-overview)
2. [Architecture Design](#architecture-design)
3. [Phase 1: Foundation (Week 1)](#phase-1-foundation-week-1)
4. [Phase 2: Creative Generation Agent (Week 2)](#phase-2-creative-generation-agent-week-2)
5. [Phase 3: Self-Correction Agent (Week 3)](#phase-3-self-correction-agent-week-3)
6. [Phase 4: BYOK Integration (Week 3-4)](#phase-4-byok-integration-week-3-4)
7. [Phase 5: UI & User Experience (Week 4-5)](#phase-5-ui--user-experience-week-4-5)
8. [Database Schema](#database-schema)
9. [API Endpoints Specification](#api-endpoints-specification)
10. [Testing Strategy](#testing-strategy)
11. [Deployment & Monitoring](#deployment--monitoring)
12. [Future Enhancements](#future-enhancements)

---

## Executive Overview

### What We're Building

An **AI-powered Content Curator Agent** that:
- Generates creative, original content through a multi-agent pipeline
- Refines drafts using a self-correction workflow (5-step reflective process)
- Supports multiple AI providers via BYOK (Bring Your Own Key)
- Provides style customization (tone, structure, themes)
- Delivers emotionally resonant and publication-ready content

### Core Agent Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    CONTENT CURATOR AGENT PIPELINE                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────┐     ┌──────────────────────┐     ┌──────────────────┐   │
│  │   User Goal  │────►│ Creative Generation  │────►│ Self-Correction  │   │
│  │   & Context  │     │      Agent           │     │     Agent        │   │
│  └──────────────┘     └──────────────────────┘     └──────────────────┘   │
│                               │                            │               │
│                               ▼                            ▼               │
│                       ┌──────────────┐            ┌──────────────────┐    │
│                       │  First Draft │───────────►│ Refined Output   │    │
│                       └──────────────┘            └──────────────────┘    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Business Value

| Metric | Target | How We Measure |
|--------|--------|----------------|
| Content creation time | -60% reduction | Draft to publish time |
| Content quality score | 85%+ satisfaction | User ratings |
| Premium conversion | 12% of active users | BYOK upgrades |
| User engagement | +25% newsletter opens | Open rate tracking |

### Success Criteria

✅ Users can generate creative content with customizable parameters  
✅ AI automatically refines drafts through self-correction  
✅ Multiple AI providers supported via BYOK  
✅ Content quality consistently meets publication standards  
✅ System handles 500+ daily content generation requests  

---

## Architecture Design

### System Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     CONTENT CURATOR ARCHITECTURE                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                        USER INPUT LAYER                               │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐     │  │
│  │  │   Topic    │  │   Tone     │  │  Structure │  │   Length   │     │  │
│  │  │  & Theme   │  │ Selection  │  │   Choice   │  │   Target   │     │  │
│  │  └────────────┘  └────────────┘  └────────────┘  └────────────┘     │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                    │                                        │
│                                    ▼                                        │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                    AGENT ORCHESTRATION LAYER                          │  │
│  │                                                                        │  │
│  │   ┌─────────────────────┐       ┌─────────────────────┐              │  │
│  │   │  CREATIVE AGENT     │       │  SELF-CORRECTION    │              │  │
│  │   │                     │       │      AGENT          │              │  │
│  │   │  • Style exploration│──────►│  • Intent analysis  │              │  │
│  │   │  • Theme blending   │       │  • Draft evaluation │              │  │
│  │   │  • Narrative craft  │       │  • Weakness ID      │              │  │
│  │   │  • Imagery creation │       │  • Improvement plan │              │  │
│  │   └─────────────────────┘       │  • Final refinement │              │  │
│  │                                 └─────────────────────┘              │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                    │                                        │
│                                    ▼                                        │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                      AI PROVIDER LAYER (BYOK)                         │  │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐             │  │
│  │  │  OpenAI  │  │  Gemini  │  │  Azure   │  │ Anthropic│             │  │
│  │  │  GPT-4   │  │  Pro     │  │  OpenAI  │  │  Claude  │             │  │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘             │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Agent Workflow Details

#### Creative Generation Agent (First Draft)
```
Input: User goal, style preferences, context
│
├─► Analyze creative intent
├─► Select appropriate tone (whimsical, poetic, dark, surreal, futuristic)
├─► Choose structure (story, poem, narration, scene)
├─► Apply imagery and symbolism
├─► Generate first draft
│
Output: Raw creative content (first draft)
```

#### Self-Correction Agent (5-Step Reflective Workflow)
```
Input: First draft + Original creative intent
│
├─► Step 1: Understand original creative intent
├─► Step 2: Analyze the draft comprehensively
├─► Step 3: Identify weaknesses (clarity, imagery, emotion, tone, pacing)
├─► Step 4: Propose specific improvements
├─► Step 5: Generate refined final version
│
Output: Publication-ready content
```

---

## Phase 1: Foundation (Week 1)

### Task 1.1: Database Schema Setup

Add new models to `prisma/schema.prisma`:

```prisma
// Content Generation Session
model ContentSession {
  id              String   @id @default(cuid())
  userId          String
  
  // Input Parameters
  goal            String   @db.Text
  tone            String   // whimsical, poetic, dark, surreal, futuristic, professional
  structure       String   // story, poem, narration, scene, article, newsletter
  targetLength    Int      @default(200) // word count target
  style           Json?    // Additional style parameters
  
  // Generated Content
  firstDraft      String?  @db.Text
  refinedContent  String?  @db.Text
  
  // Refinement Analysis
  weaknessesFound String[]
  improvements    String[]
  
  // Metadata
  provider        String   @default("openai") // AI provider used
  modelUsed       String   @default("gpt-4")
  tokensUsed      Int      @default(0)
  generationTime  Int      @default(0) // milliseconds
  
  // Status
  status          ContentStatus @default(PENDING)
  errorMessage    String?
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@index([userId, status])
  @@index([userId, createdAt])
  @@map("content_sessions")
}

enum ContentStatus {
  PENDING
  GENERATING
  REFINING
  COMPLETED
  FAILED
}

// User AI Provider Settings (BYOK)
model UserAISettings {
  id                  String   @id @default(cuid())
  userId              String   @unique
  
  // Provider Selection
  preferredProvider   String   @default("platform") // platform, openai, gemini, azure, anthropic
  
  // API Keys (encrypted)
  openaiApiKey        String?
  geminiApiKey        String?
  azureApiKey         String?
  azureEndpoint       String?
  anthropicApiKey     String?
  
  // Model Preferences
  preferredModel      String   @default("gpt-4")
  
  // Usage Tracking
  totalTokensUsed     Int      @default(0)
  monthlyTokenLimit   Int      @default(100000)
  
  // Content Preferences
  defaultTone         String   @default("professional")
  defaultStructure    String   @default("article")
  defaultLength       Int      @default(300)
  
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt

  @@map("user_ai_settings")
}

// Content Templates
model ContentTemplate {
  id              String   @id @default(cuid())
  userId          String?  // null = system template
  
  name            String
  description     String?
  
  // Template Configuration
  systemPrompt    String   @db.Text
  tone            String
  structure       String
  targetLength    Int
  
  // Usage Stats
  usageCount      Int      @default(0)
  
  isPublic        Boolean  @default(false)
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  @@index([userId])
  @@index([isPublic])
  @@map("content_templates")
}
```

**Deliverables:**
- [ ] Schema file updated
- [ ] Migration created and applied
- [ ] Prisma client regenerated

---

### Task 1.2: Core AI Provider Abstraction

Create `lib/content-curator/providers.ts`:

```typescript
// lib/content-curator/providers.ts

import { OpenAI } from 'openai';

export type AIProvider = 'openai' | 'gemini' | 'azure' | 'anthropic' | 'platform';

export interface ProviderConfig {
  provider: AIProvider;
  apiKey?: string;
  endpoint?: string;
  model?: string;
}

export interface GenerationRequest {
  systemPrompt: string;
  userPrompt: string;
  maxTokens?: number;
  temperature?: number;
}

export interface GenerationResponse {
  content: string;
  tokensUsed: number;
  model: string;
  provider: AIProvider;
}

// Provider factory
export function createAIClient(config: ProviderConfig) {
  switch (config.provider) {
    case 'openai':
      return new OpenAI({ apiKey: config.apiKey });
    
    case 'azure':
      return new OpenAI({
        apiKey: config.apiKey,
        baseURL: config.endpoint,
        defaultQuery: { 'api-version': '2024-02-15-preview' }
      });
    
    case 'gemini':
      // Gemini uses different SDK
      return createGeminiClient(config.apiKey!);
    
    case 'anthropic':
      return createAnthropicClient(config.apiKey!);
    
    case 'platform':
    default:
      // Use platform's default configuration
      return new OpenAI(); // Uses OPENAI_API_KEY from env
  }
}

// Unified generation function
export async function generateContent(
  config: ProviderConfig,
  request: GenerationRequest
): Promise<GenerationResponse> {
  const client = createAIClient(config);
  const model = config.model || getDefaultModel(config.provider);
  
  switch (config.provider) {
    case 'openai':
    case 'azure':
    case 'platform':
      return generateWithOpenAI(client as OpenAI, model, request);
    
    case 'gemini':
      return generateWithGemini(client, model, request);
    
    case 'anthropic':
      return generateWithAnthropic(client, model, request);
    
    default:
      throw new Error(`Unsupported provider: ${config.provider}`);
  }
}

async function generateWithOpenAI(
  client: OpenAI,
  model: string,
  request: GenerationRequest
): Promise<GenerationResponse> {
  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: request.systemPrompt },
      { role: 'user', content: request.userPrompt }
    ],
    max_tokens: request.maxTokens || 2000,
    temperature: request.temperature || 0.8
  });
  
  return {
    content: response.choices[0].message.content || '',
    tokensUsed: response.usage?.total_tokens || 0,
    model,
    provider: 'openai'
  };
}

function getDefaultModel(provider: AIProvider): string {
  const defaults: Record<AIProvider, string> = {
    openai: 'gpt-4',
    azure: 'gpt-4',
    gemini: 'gemini-pro',
    anthropic: 'claude-3-sonnet-20240229',
    platform: 'gpt-4'
  };
  return defaults[provider];
}

// Placeholder functions for other providers
function createGeminiClient(apiKey: string) {
  // Implementation for Gemini
  return { apiKey };
}

function createAnthropicClient(apiKey: string) {
  // Implementation for Anthropic
  return { apiKey };
}

async function generateWithGemini(
  client: unknown,
  model: string,
  request: GenerationRequest
): Promise<GenerationResponse> {
  // Gemini implementation
  throw new Error('Gemini implementation pending');
}

async function generateWithAnthropic(
  client: unknown,
  model: string,
  request: GenerationRequest
): Promise<GenerationResponse> {
  // Anthropic implementation
  throw new Error('Anthropic implementation pending');
}
```

**Deliverables:**
- [ ] Multi-provider abstraction layer
- [ ] OpenAI/Azure implementation complete
- [ ] Provider factory pattern

---

## Phase 2: Creative Generation Agent (Week 2)

### Task 2.1: Creative Agent Implementation

Create `lib/content-curator/creative-agent.ts`:

```typescript
// lib/content-curator/creative-agent.ts

import { generateContent, ProviderConfig, GenerationResponse } from './providers';

export interface CreativeRequest {
  goal: string;
  tone: CreativeTone;
  structure: ContentStructure;
  targetLength: number;
  additionalContext?: string;
}

export type CreativeTone = 
  | 'whimsical' 
  | 'poetic' 
  | 'dark' 
  | 'surreal' 
  | 'futuristic'
  | 'professional'
  | 'conversational'
  | 'inspirational';

export type ContentStructure = 
  | 'story'
  | 'poem'
  | 'narration'
  | 'scene'
  | 'article'
  | 'newsletter'
  | 'social-post';

const CREATOR_SYSTEM_PROMPT = `
You are a Creative Content Agent.
Your job is to generate imaginative, original content by exploring styles,
themes, emotions, and narrative structures.

You may experiment with:
- Tone (whimsical, poetic, dark, surreal, futuristic)
- Structure (story, poem, narration, scene)
- Imagery and symbolism
- Unexpected combinations (as encouraged in Exploration & Discovery)

IMPORTANT GUIDELINES:
1. Be vivid and emotionally resonant
2. Use sensory details to bring content to life
3. Create memorable phrases and imagery
4. Match the requested tone precisely
5. Respect the target length while maintaining quality
`;

function buildCreativePrompt(request: CreativeRequest): string {
  return `
CREATIVE GOAL:
${request.goal}

PARAMETERS:
- Tone: ${request.tone}
- Structure: ${request.structure}
- Target Length: ${request.targetLength} words

${request.additionalContext ? `ADDITIONAL CONTEXT:\n${request.additionalContext}` : ''}

Generate the content now. Be creative, vivid, and emotionally resonant.
  `.trim();
}

export async function generateFirstDraft(
  request: CreativeRequest,
  providerConfig: ProviderConfig
): Promise<GenerationResponse & { request: CreativeRequest }> {
  const response = await generateContent(providerConfig, {
    systemPrompt: CREATOR_SYSTEM_PROMPT,
    userPrompt: buildCreativePrompt(request),
    temperature: 0.85, // Higher for creativity
    maxTokens: Math.ceil(request.targetLength * 1.5) // Allow some overflow
  });
  
  return {
    ...response,
    request
  };
}

// Tone-specific system prompt enhancements
export function getToneEnhancement(tone: CreativeTone): string {
  const enhancements: Record<CreativeTone, string> = {
    whimsical: 'Use playful language, unexpected twists, and childlike wonder.',
    poetic: 'Employ metaphor, rhythm, and beautiful imagery. Every word should sing.',
    dark: 'Explore shadows, tension, and the complexity of human nature.',
    surreal: 'Blend reality with dream logic. Make the impossible feel inevitable.',
    futuristic: 'Paint visions of tomorrow with technological and social evolution.',
    professional: 'Maintain clarity and authority while remaining engaging.',
    conversational: 'Write as if speaking to a friend - warm, authentic, relatable.',
    inspirational: 'Uplift and motivate. Create content that sparks action.'
  };
  return enhancements[tone];
}
```

**Deliverables:**
- [ ] Creative agent core implementation
- [ ] Tone and structure customization
- [ ] First draft generation

---

## Phase 3: Self-Correction Agent (Week 3)

### Task 3.1: Self-Correction Agent Implementation

Create `lib/content-curator/refinement-agent.ts`:

```typescript
// lib/content-curator/refinement-agent.ts

import { generateContent, ProviderConfig, GenerationResponse } from './providers';
import { CreativeRequest } from './creative-agent';

export interface RefinementResult {
  refinedContent: string;
  analysisSteps: RefinementStep[];
  weaknessesFound: string[];
  improvementsMade: string[];
  tokensUsed: number;
}

export interface RefinementStep {
  step: number;
  name: string;
  analysis: string;
}

const REFINER_SYSTEM_PROMPT = `
You are a Self-Correction Agent.
Follow this 5-step reflective workflow:

1. UNDERSTAND INTENT: Analyze the original creative goal deeply
2. ANALYZE DRAFT: Examine the current draft comprehensively
3. IDENTIFY WEAKNESSES: Find issues with:
   - Clarity and coherence
   - Imagery and sensory details
   - Emotional resonance
   - Tone consistency
   - Pacing and flow
   - Originality and surprise
4. PROPOSE IMPROVEMENTS: Suggest specific, actionable changes (not vague feedback)
5. GENERATE REFINED VERSION: Create the improved final content

Your tone should be constructive, precise, and improvement-oriented.
Output ONLY the improved final version unless analysis is requested.
`;

function buildRefinementPrompt(
  originalGoal: string,
  draft: string,
  request: CreativeRequest
): string {
  return `
ORIGINAL CREATIVE GOAL:
${originalGoal}

REQUESTED PARAMETERS:
- Tone: ${request.tone}
- Structure: ${request.structure}
- Target Length: ${request.targetLength} words

DRAFT TO REFINE:
"""
${draft}
"""

Perform your 5-step reflective process:
1. Understand the original intent
2. Analyze this draft
3. Identify its weaknesses
4. Propose specific improvements
5. Generate the refined final version

Output ONLY the improved final version.
  `.trim();
}

export async function refineDraft(
  draft: string,
  originalGoal: string,
  request: CreativeRequest,
  providerConfig: ProviderConfig
): Promise<RefinementResult> {
  // First pass: Get refined content
  const refinedResponse = await generateContent(providerConfig, {
    systemPrompt: REFINER_SYSTEM_PROMPT,
    userPrompt: buildRefinementPrompt(originalGoal, draft, request),
    temperature: 0.6, // Lower for precision
    maxTokens: Math.ceil(request.targetLength * 1.5)
  });
  
  // Second pass: Get analysis (optional, for transparency)
  const analysisResponse = await getDetailedAnalysis(
    draft,
    refinedResponse.content,
    providerConfig
  );
  
  return {
    refinedContent: refinedResponse.content,
    analysisSteps: analysisResponse.steps,
    weaknessesFound: analysisResponse.weaknesses,
    improvementsMade: analysisResponse.improvements,
    tokensUsed: refinedResponse.tokensUsed + analysisResponse.tokensUsed
  };
}

async function getDetailedAnalysis(
  original: string,
  refined: string,
  providerConfig: ProviderConfig
): Promise<{
  steps: RefinementStep[];
  weaknesses: string[];
  improvements: string[];
  tokensUsed: number;
}> {
  const analysisPrompt = `
Compare these two versions and provide analysis:

ORIGINAL:
"""
${original}
"""

REFINED:
"""
${refined}
"""

Return a JSON object with:
{
  "weaknesses": ["list of issues found in original"],
  "improvements": ["list of improvements made"],
  "qualityScore": 0-100
}

Return ONLY valid JSON.
  `.trim();
  
  const response = await generateContent(providerConfig, {
    systemPrompt: 'You are a content analysis expert. Analyze objectively.',
    userPrompt: analysisPrompt,
    temperature: 0.3
  });
  
  try {
    const analysis = JSON.parse(response.content);
    return {
      steps: [
        { step: 1, name: 'Intent Analysis', analysis: 'Completed' },
        { step: 2, name: 'Draft Analysis', analysis: 'Completed' },
        { step: 3, name: 'Weakness Identification', analysis: 'Completed' },
        { step: 4, name: 'Improvement Planning', analysis: 'Completed' },
        { step: 5, name: 'Final Generation', analysis: 'Completed' }
      ],
      weaknesses: analysis.weaknesses || [],
      improvements: analysis.improvements || [],
      tokensUsed: response.tokensUsed
    };
  } catch {
    return {
      steps: [],
      weaknesses: [],
      improvements: [],
      tokensUsed: response.tokensUsed
    };
  }
}
```

**Deliverables:**
- [ ] 5-step refinement workflow
- [ ] Draft analysis and improvement
- [ ] Quality scoring

---

## Phase 4: BYOK Integration (Week 3-4)

### Task 4.1: BYOK Settings API

Create `app/api/settings/ai/route.ts`:

```typescript
// app/api/settings/ai/route.ts

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { encrypt, decrypt } from "@/lib/encryption";

// GET - Get user's AI settings
export async function GET() {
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
        preferredProvider: 'platform',
        hasOpenAIKey: false,
        hasGeminiKey: false,
        hasAzureKey: false,
        hasAnthropicKey: false,
        preferredModel: 'gpt-4',
        defaultTone: 'professional',
        defaultStructure: 'article',
        defaultLength: 300
      });
    }

    // Return settings without exposing actual keys
    return NextResponse.json({
      preferredProvider: settings.preferredProvider,
      hasOpenAIKey: !!settings.openaiApiKey,
      hasGeminiKey: !!settings.geminiApiKey,
      hasAzureKey: !!settings.azureApiKey,
      hasAnthropicKey: !!settings.anthropicApiKey,
      preferredModel: settings.preferredModel,
      defaultTone: settings.defaultTone,
      defaultStructure: settings.defaultStructure,
      defaultLength: settings.defaultLength,
      totalTokensUsed: settings.totalTokensUsed,
      monthlyTokenLimit: settings.monthlyTokenLimit
    });
  } catch (error) {
    console.error("Error fetching AI settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

// PUT - Update user's AI settings
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      preferredProvider,
      openaiApiKey,
      geminiApiKey,
      azureApiKey,
      azureEndpoint,
      anthropicApiKey,
      preferredModel,
      defaultTone,
      defaultStructure,
      defaultLength
    } = body;

    // Validate API keys if provided
    if (openaiApiKey && !openaiApiKey.startsWith('sk-')) {
      return NextResponse.json(
        { error: "Invalid OpenAI API key format" },
        { status: 400 }
      );
    }

    // Build update data
    const updateData: Record<string, unknown> = {};
    
    if (preferredProvider) updateData.preferredProvider = preferredProvider;
    if (preferredModel) updateData.preferredModel = preferredModel;
    if (defaultTone) updateData.defaultTone = defaultTone;
    if (defaultStructure) updateData.defaultStructure = defaultStructure;
    if (defaultLength) updateData.defaultLength = defaultLength;
    
    // Encrypt and store API keys
    if (openaiApiKey !== undefined) {
      updateData.openaiApiKey = openaiApiKey ? encrypt(openaiApiKey) : null;
    }
    if (geminiApiKey !== undefined) {
      updateData.geminiApiKey = geminiApiKey ? encrypt(geminiApiKey) : null;
    }
    if (azureApiKey !== undefined) {
      updateData.azureApiKey = azureApiKey ? encrypt(azureApiKey) : null;
    }
    if (azureEndpoint !== undefined) {
      updateData.azureEndpoint = azureEndpoint || null;
    }
    if (anthropicApiKey !== undefined) {
      updateData.anthropicApiKey = anthropicApiKey ? encrypt(anthropicApiKey) : null;
    }

    const settings = await prisma.userAISettings.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        ...updateData
      },
      update: updateData
    });

    return NextResponse.json({
      success: true,
      preferredProvider: settings.preferredProvider
    });
  } catch (error) {
    console.error("Error updating AI settings:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}

// POST - Validate an API key
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { provider, apiKey, endpoint } = await request.json();

    const isValid = await validateApiKey(provider, apiKey, endpoint);

    return NextResponse.json({ valid: isValid });
  } catch (error) {
    console.error("Error validating API key:", error);
    return NextResponse.json({ valid: false });
  }
}

async function validateApiKey(
  provider: string,
  apiKey: string,
  endpoint?: string
): Promise<boolean> {
  try {
    switch (provider) {
      case 'openai':
        const openai = new (await import('openai')).OpenAI({ apiKey });
        await openai.models.list();
        return true;
      
      case 'azure':
        if (!endpoint) return false;
        const azure = new (await import('openai')).OpenAI({
          apiKey,
          baseURL: endpoint,
          defaultQuery: { 'api-version': '2024-02-15-preview' }
        });
        await azure.models.list();
        return true;
      
      // Add other providers as needed
      default:
        return false;
    }
  } catch {
    return false;
  }
}
```

### Task 4.2: BYOK UI Component

Create `components/settings/ai-provider-settings.tsx`:

```typescript
// components/settings/ai-provider-settings.tsx
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Check, X, Key, Zap } from "lucide-react";
import { toast } from "sonner";

interface AISettings {
  preferredProvider: string;
  hasOpenAIKey: boolean;
  hasGeminiKey: boolean;
  hasAzureKey: boolean;
  hasAnthropicKey: boolean;
  preferredModel: string;
  totalTokensUsed: number;
  monthlyTokenLimit: number;
}

const PROVIDERS = [
  { id: 'platform', name: 'Platform Default', description: 'Use Letterstack\'s AI' },
  { id: 'openai', name: 'OpenAI', description: 'GPT-4, GPT-3.5' },
  { id: 'gemini', name: 'Google Gemini', description: 'Gemini Pro' },
  { id: 'azure', name: 'Azure OpenAI', description: 'Enterprise Azure' },
  { id: 'anthropic', name: 'Anthropic', description: 'Claude 3' },
];

export function AIProviderSettings() {
  const [settings, setSettings] = useState<AISettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [validating, setValidating] = useState<string | null>(null);
  
  // Form state
  const [provider, setProvider] = useState('platform');
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({});
  const [azureEndpoint, setAzureEndpoint] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings/ai');
      const data = await res.json();
      setSettings(data);
      setProvider(data.preferredProvider);
    } catch (error) {
      toast.error('Failed to load AI settings');
    } finally {
      setLoading(false);
    }
  };

  const validateKey = async (providerId: string) => {
    const key = apiKeys[providerId];
    if (!key) return;

    setValidating(providerId);
    try {
      const res = await fetch('/api/settings/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: providerId,
          apiKey: key,
          endpoint: providerId === 'azure' ? azureEndpoint : undefined
        })
      });
      const { valid } = await res.json();
      
      if (valid) {
        toast.success(`${providerId} API key is valid`);
      } else {
        toast.error(`Invalid ${providerId} API key`);
      }
    } catch {
      toast.error('Validation failed');
    } finally {
      setValidating(null);
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings/ai', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          preferredProvider: provider,
          openaiApiKey: apiKeys.openai,
          geminiApiKey: apiKeys.gemini,
          azureApiKey: apiKeys.azure,
          azureEndpoint,
          anthropicApiKey: apiKeys.anthropic
        })
      });
      
      if (res.ok) {
        toast.success('AI settings saved');
        fetchSettings();
      } else {
        toast.error('Failed to save settings');
      }
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            AI Provider Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Provider Selection */}
          <div className="space-y-2">
            <Label>Preferred AI Provider</Label>
            <Select value={provider} onValueChange={setProvider}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PROVIDERS.map(p => (
                  <SelectItem key={p.id} value={p.id}>
                    <div className="flex items-center gap-2">
                      {p.name}
                      <span className="text-muted-foreground text-xs">
                        {p.description}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* API Key Inputs */}
          {provider !== 'platform' && (
            <div className="space-y-4 border-t pt-4">
              <div className="flex items-center gap-2">
                <Key className="h-4 w-4" />
                <Label>API Keys (BYOK)</Label>
              </div>
              
              {/* OpenAI */}
              {provider === 'openai' && (
                <div className="space-y-2">
                  <Label>OpenAI API Key</Label>
                  <div className="flex gap-2">
                    <Input
                      type="password"
                      placeholder="sk-..."
                      value={apiKeys.openai || ''}
                      onChange={e => setApiKeys({...apiKeys, openai: e.target.value})}
                    />
                    <Button
                      variant="outline"
                      onClick={() => validateKey('openai')}
                      disabled={!apiKeys.openai || validating === 'openai'}
                    >
                      {validating === 'openai' ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        'Validate'
                      )}
                    </Button>
                  </div>
                  {settings?.hasOpenAIKey && (
                    <Badge variant="secondary" className="gap-1">
                      <Check className="h-3 w-3" /> Key configured
                    </Badge>
                  )}
                </div>
              )}

              {/* Azure */}
              {provider === 'azure' && (
                <>
                  <div className="space-y-2">
                    <Label>Azure Endpoint</Label>
                    <Input
                      placeholder="https://your-resource.openai.azure.com"
                      value={azureEndpoint}
                      onChange={e => setAzureEndpoint(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Azure API Key</Label>
                    <div className="flex gap-2">
                      <Input
                        type="password"
                        placeholder="Your Azure API key"
                        value={apiKeys.azure || ''}
                        onChange={e => setApiKeys({...apiKeys, azure: e.target.value})}
                      />
                      <Button
                        variant="outline"
                        onClick={() => validateKey('azure')}
                        disabled={!apiKeys.azure || !azureEndpoint || validating === 'azure'}
                      >
                        {validating === 'azure' ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          'Validate'
                        )}
                      </Button>
                    </div>
                  </div>
                </>
              )}

              {/* Similar patterns for Gemini and Anthropic */}
            </div>
          )}

          {/* Usage Stats */}
          {settings && (
            <div className="border-t pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tokens Used This Month</span>
                <span>
                  {settings.totalTokensUsed.toLocaleString()} / {settings.monthlyTokenLimit.toLocaleString()}
                </span>
              </div>
              <div className="mt-2 h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all"
                  style={{
                    width: `${Math.min(100, (settings.totalTokensUsed / settings.monthlyTokenLimit) * 100)}%`
                  }}
                />
              </div>
            </div>
          )}

          <Button onClick={saveSettings} disabled={saving} className="w-full">
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Save Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
```

**Deliverables:**
- [ ] BYOK settings API
- [ ] API key validation
- [ ] Secure key storage (encrypted)
- [ ] Provider selection UI

---

## Phase 5: UI & User Experience (Week 4-5)

### Task 5.1: Content Generation Page

Create `app/content-curator/page.tsx`:

```typescript
// app/content-curator/page.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Loader2, Wand2, RefreshCw, Copy, Check, Sparkles } from "lucide-react";
import { toast } from "sonner";

const TONES = [
  { value: 'whimsical', label: 'Whimsical', emoji: '✨' },
  { value: 'poetic', label: 'Poetic', emoji: '🌸' },
  { value: 'dark', label: 'Dark', emoji: '🌙' },
  { value: 'surreal', label: 'Surreal', emoji: '🎭' },
  { value: 'futuristic', label: 'Futuristic', emoji: '🚀' },
  { value: 'professional', label: 'Professional', emoji: '💼' },
  { value: 'conversational', label: 'Conversational', emoji: '💬' },
  { value: 'inspirational', label: 'Inspirational', emoji: '🌟' },
];

const STRUCTURES = [
  { value: 'article', label: 'Article' },
  { value: 'newsletter', label: 'Newsletter' },
  { value: 'story', label: 'Story' },
  { value: 'poem', label: 'Poem' },
  { value: 'social-post', label: 'Social Post' },
];

export default function ContentCuratorPage() {
  const [goal, setGoal] = useState('');
  const [tone, setTone] = useState('professional');
  const [structure, setStructure] = useState('article');
  const [length, setLength] = useState([300]);
  
  const [generating, setGenerating] = useState(false);
  const [refining, setRefining] = useState(false);
  
  const [firstDraft, setFirstDraft] = useState('');
  const [refinedContent, setRefinedContent] = useState('');
  const [improvements, setImprovements] = useState<string[]>([]);
  
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!goal.trim()) {
      toast.error('Please enter your content goal');
      return;
    }

    setGenerating(true);
    setFirstDraft('');
    setRefinedContent('');
    setImprovements([]);

    try {
      const res = await fetch('/api/content-curator/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal,
          tone,
          structure,
          targetLength: length[0]
        })
      });

      if (!res.ok) throw new Error('Generation failed');

      const data = await res.json();
      setFirstDraft(data.firstDraft);
      
      // Auto-refine
      setRefining(true);
      const refineRes = await fetch('/api/content-curator/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: data.sessionId
        })
      });

      if (refineRes.ok) {
        const refineData = await refineRes.json();
        setRefinedContent(refineData.refinedContent);
        setImprovements(refineData.improvements || []);
      }
    } catch (error) {
      toast.error('Failed to generate content');
    } finally {
      setGenerating(false);
      setRefining(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="container max-w-6xl py-8">
      <div className="flex items-center gap-3 mb-8">
        <Sparkles className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Content Curator</h1>
          <p className="text-muted-foreground">
            AI-powered creative content generation with self-correction
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Panel */}
        <Card>
          <CardHeader>
            <CardTitle>Create Content</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">What do you want to create?</label>
              <Textarea
                placeholder="E.g., Generate a 200-word micro-story blending futuristic sci-fi themes with ancient mythology..."
                value={goal}
                onChange={e => setGoal(e.target.value)}
                rows={4}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Tone</label>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TONES.map(t => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.emoji} {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Structure</label>
                <Select value={structure} onValueChange={setStructure}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STRUCTURES.map(s => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between">
                <label className="text-sm font-medium">Target Length</label>
                <span className="text-sm text-muted-foreground">{length[0]} words</span>
              </div>
              <Slider
                value={length}
                onValueChange={setLength}
                min={50}
                max={1000}
                step={50}
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={generating || refining}
              className="w-full"
              size="lg"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Generating...
                </>
              ) : refining ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin mr-2" />
                  Refining...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4 mr-2" />
                  Generate Content
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Output Panel */}
        <div className="space-y-6">
          {/* Refined Output */}
          {refinedContent && (
            <Card className="border-primary/50">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Refined Content
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(refinedContent)}
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  {refinedContent}
                </div>
                {improvements.length > 0 && (
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-xs font-medium text-muted-foreground mb-2">
                      Improvements Made:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {improvements.map((imp, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          {imp}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* First Draft (Collapsible) */}
          {firstDraft && (
            <Card className="opacity-75">
              <CardHeader>
                <CardTitle className="text-sm">First Draft</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground line-clamp-6">
                  {firstDraft}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
```

**Deliverables:**
- [ ] Content generation page
- [ ] Real-time generation status
- [ ] Draft vs. refined comparison
- [ ] Copy to clipboard functionality

---

## Database Schema

### Complete Schema Summary

```prisma
// Content Curator Models

model ContentSession {
  id              String        @id @default(cuid())
  userId          String
  goal            String        @db.Text
  tone            String
  structure       String
  targetLength    Int           @default(200)
  style           Json?
  firstDraft      String?       @db.Text
  refinedContent  String?       @db.Text
  weaknessesFound String[]
  improvements    String[]
  provider        String        @default("openai")
  modelUsed       String        @default("gpt-4")
  tokensUsed      Int           @default(0)
  generationTime  Int           @default(0)
  status          ContentStatus @default(PENDING)
  errorMessage    String?
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  @@index([userId, status])
  @@map("content_sessions")
}

model UserAISettings {
  id                String   @id @default(cuid())
  userId            String   @unique
  preferredProvider String   @default("platform")
  openaiApiKey      String?
  geminiApiKey      String?
  azureApiKey       String?
  azureEndpoint     String?
  anthropicApiKey   String?
  preferredModel    String   @default("gpt-4")
  totalTokensUsed   Int      @default(0)
  monthlyTokenLimit Int      @default(100000)
  defaultTone       String   @default("professional")
  defaultStructure  String   @default("article")
  defaultLength     Int      @default(300)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt

  @@map("user_ai_settings")
}

model ContentTemplate {
  id           String   @id @default(cuid())
  userId       String?
  name         String
  description  String?
  systemPrompt String   @db.Text
  tone         String
  structure    String
  targetLength Int
  usageCount   Int      @default(0)
  isPublic     Boolean  @default(false)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  @@index([userId])
  @@map("content_templates")
}

enum ContentStatus {
  PENDING
  GENERATING
  REFINING
  COMPLETED
  FAILED
}
```

---

## API Endpoints Specification

### Content Generation APIs

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/content-curator/generate` | POST | Generate first draft |
| `/api/content-curator/refine` | POST | Refine existing draft |
| `/api/content-curator/sessions` | GET | List user's sessions |
| `/api/content-curator/sessions/[id]` | GET | Get session details |
| `/api/content-curator/templates` | GET/POST | Manage templates |

### BYOK APIs

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/settings/ai` | GET | Get AI settings |
| `/api/settings/ai` | PUT | Update AI settings |
| `/api/settings/ai` | POST | Validate API key |

---

## Testing Strategy

### Unit Tests
```bash
# Run content curator tests
npm test -- --grep "content-curator"
```

### Integration Tests
- Test multi-provider switching
- Validate API key encryption/decryption
- Test generation pipeline end-to-end

### Manual Verification
1. Create content with different tones
2. Verify BYOK key validation
3. Test error handling for invalid keys
4. Compare first draft vs refined output

---

## Deployment & Monitoring

### Environment Variables

```env
# Platform AI (default)
OPENAI_API_KEY=sk-...

# Encryption for BYOK
ENCRYPTION_KEY=your-32-byte-key

# Rate limiting
CONTENT_GENERATION_RATE_LIMIT=10/hour
```

### Monitoring Metrics

| Metric | Target | Alert Threshold |
|--------|--------|-----------------|
| Generation latency | < 5s | > 10s |
| Refinement latency | < 3s | > 8s |
| Error rate | < 1% | > 5% |
| Token usage | Track | Budget threshold |

---

## Future Enhancements

### Phase 6+ Roadmap

1. **Multi-language Support** - Generate content in multiple languages
2. **Brand Voice Training** - Custom fine-tuning per publication
3. **Content Versioning** - Track all revisions
4. **Collaborative Editing** - Real-time multi-user editing
5. **Advanced Analytics** - Content performance insights
6. **Scheduled Generation** - Automated content calendar
7. **SEO Optimization** - Built-in SEO suggestions

---

## Appendix: Reference Implementation

Based on the provided reference code, the core pipeline follows this pattern:

```python
# Creative Generation Agent
CREATOR_SYSTEM = """
You are a Creative Content Agent.
Your job is to generate imaginative, original content...
"""

# Self-Correction Agent (5-step workflow)
REFINER_SYSTEM = """
You are a Self-Correction Agent.
Follow the book's 5-step reflective workflow:
1. Understand original creative intent.
2. Analyze the draft.
3. Identify weaknesses: clarity, imagery, emotion, tone, pacing, originality.
4. Propose specific improvements (not vague feedback).
5. Generate a refined final version.
"""

# Pipeline: Generate → Refine
draft = generate_first_draft(input_messages)
final = refine_draft(draft)
```

This TypeScript implementation preserves the same agent architecture while adding production-ready features like BYOK, caching, and user preferences.

---

*Document Version: 1.0*  
*Last Updated: February 2026*
