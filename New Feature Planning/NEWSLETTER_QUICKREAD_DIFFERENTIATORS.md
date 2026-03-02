# Newsletter Quick Read - Differentiators Roadmap

> **Document 2 of 3:** Advanced Features (Phase 3)
> 
> Priority: **MEDIUM** | Estimated Time: **28-36 hours**
> 
> **Prerequisite:** Complete Document 1 (Core Features) first

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Phase 1: Audio Summaries (TTS)](#phase-1-audio-summaries-tts)
3. [Phase 2: Smart Highlights](#phase-2-smart-highlights)
4. [Phase 3: Smart Recommendations](#phase-3-smart-recommendations)
5. [Phase 4: Personal Highlights & Notes](#phase-4-personal-highlights--notes)
6. [Phase 5: One-Click Share Cards](#phase-5-one-click-share-cards)
7. [Database Schema](#database-schema)
8. [API Reference](#api-reference)
9. [Implementation Checklist](#implementation-checklist)

---

## Overview

These features differentiate Letterstack from basic newsletter readers by adding:

| Feature | User Value | Competitive Advantage |
|---------|------------|----------------------|
| **Audio Summaries** | Listen while commuting | Few competitors offer this |
| **Smart Highlights** | Find key quotes instantly | Premium feature |
| **Smart Recommendations** | Discover relevant content | Personalized experience |
| **Personal Notes** | Remember why you saved it | Power user feature |
| **Share Cards** | Beautiful social sharing | Viral growth potential |

---

## Phase 1: Audio Summaries (TTS)

### Estimated Time: 8-10 hours

### Overview

Convert newsletter summaries to audio using Text-to-Speech (TTS) so users can listen while commuting, exercising, or multitasking.

### Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                     AUDIO SUMMARY PIPELINE                       │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────┐            │
│  │    Post     │   │    TTS      │   │    Audio    │            │
│  │   Summary   │──▶│   Service   │──▶│   Storage   │            │
│  │   (Text)    │   │ (Azure/11)  │   │   (Blob)    │            │
│  └─────────────┘   └─────────────┘   └─────────────┘            │
│                          │                  │                    │
│                          ▼                  ▼                    │
│                   ┌─────────────┐   ┌─────────────┐             │
│                   │   Update    │   │   Audio     │             │
│                   │   Post DB   │   │   Player    │             │
│                   └─────────────┘   └─────────────┘             │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

### TTS Provider Options

| Provider | Pros | Cons | Cost |
|----------|------|------|------|
| **Azure Speech** | High quality, many voices | Requires Azure account | ~$16/1M chars |
| **ElevenLabs** | Best quality, natural | Expensive | ~$22/1M chars |
| **Google Cloud** | Good quality, reliable | Google dependency | ~$16/1M chars |
| **OpenAI TTS** | Simple API, good quality | Limited customization | ~$15/1M chars |

### Step 1.1: TTS Service

**File:** `lib/services/tts-service.ts`

```typescript
import { AzureSpeechClient } from '@azure/cognitiveservices-speech-sdk';
import { BlobServiceClient } from '@azure/storage-blob';
import prisma from '@/lib/prisma';

interface TTSConfig {
  provider: 'azure' | 'openai' | 'elevenlabs';
  voice?: string;
  speed?: number;
}

const DEFAULT_CONFIG: TTSConfig = {
  provider: 'azure',
  voice: 'en-US-JennyNeural', // Natural female voice
  speed: 1.0,
};

// Azure TTS Implementation
async function generateAzureTTS(text: string, config: TTSConfig): Promise<Buffer> {
  const speechConfig = SpeechConfig.fromSubscription(
    process.env.AZURE_SPEECH_KEY!,
    process.env.AZURE_SPEECH_REGION!
  );
  
  speechConfig.speechSynthesisVoiceName = config.voice || 'en-US-JennyNeural';
  speechConfig.speechSynthesisOutputFormat = SpeechSynthesisOutputFormat.Audio16Khz32KBitRateMonoMp3;

  const synthesizer = new SpeechSynthesizer(speechConfig);

  return new Promise((resolve, reject) => {
    synthesizer.speakTextAsync(
      text,
      result => {
        if (result.reason === ResultReason.SynthesizingAudioCompleted) {
          resolve(Buffer.from(result.audioData));
        } else {
          reject(new Error(`TTS failed: ${result.errorDetails}`));
        }
        synthesizer.close();
      },
      error => {
        synthesizer.close();
        reject(error);
      }
    );
  });
}

// OpenAI TTS Implementation
async function generateOpenAITTS(text: string, config: TTSConfig): Promise<Buffer> {
  const response = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'tts-1',
      input: text,
      voice: config.voice || 'alloy',
      speed: config.speed || 1.0,
    }),
  });

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

// Main TTS Function
export async function generateAudioSummary(
  postId: string,
  userId?: string
): Promise<string | null> {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: {
      id: true,
      aiHeadline: true,
      aiTakeaways: true,
      author: { select: { name: true } },
      newspaper: { select: { name: true } },
    },
  });

  if (!post || !post.aiHeadline) return null;

  // Construct TTS script
  const script = constructTTSScript(post);
  
  // Get user's TTS preferences
  const config = userId 
    ? await getUserTTSConfig(userId) 
    : DEFAULT_CONFIG;

  try {
    // Generate audio
    const audioBuffer = config.provider === 'azure'
      ? await generateAzureTTS(script, config)
      : await generateOpenAITTS(script, config);

    // Upload to blob storage
    const audioUrl = await uploadAudioToStorage(postId, audioBuffer);

    // Update post with audio URL
    await prisma.post.update({
      where: { id: postId },
      data: {
        audioSummaryUrl: audioUrl,
        hasAudioSummary: true,
      },
    });

    return audioUrl;
  } catch (error) {
    console.error('Failed to generate audio summary:', error);
    return null;
  }
}

function constructTTSScript(post: any): string {
  const newsletter = post.newspaper?.name || post.author?.name || 'this newsletter';
  const headline = post.aiHeadline;
  const takeaways = post.aiTakeaways || [];

  let script = `From ${newsletter}. ${headline}. `;
  
  if (takeaways.length > 0) {
    script += 'Here are the key points. ';
    takeaways.forEach((point: string, i: number) => {
      script += `${i + 1}. ${point}. `;
    });
  }

  return script;
}

async function uploadAudioToStorage(postId: string, buffer: Buffer): Promise<string> {
  const blobServiceClient = BlobServiceClient.fromConnectionString(
    process.env.AZURE_STORAGE_CONNECTION_STRING!
  );
  
  const containerClient = blobServiceClient.getContainerClient('audio-summaries');
  const blobName = `${postId}-summary.mp3`;
  const blockBlobClient = containerClient.getBlockBlobClient(blobName);

  await blockBlobClient.upload(buffer, buffer.length, {
    blobHTTPHeaders: { blobContentType: 'audio/mpeg' },
  });

  return blockBlobClient.url;
}

async function getUserTTSConfig(userId: string): Promise<TTSConfig> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { ttsVoice: true, ttsSpeed: true },
  });

  return {
    provider: 'azure',
    voice: user?.ttsVoice || DEFAULT_CONFIG.voice,
    speed: user?.ttsSpeed || DEFAULT_CONFIG.speed,
  };
}
```

### Step 1.2: Audio Player Component

**File:** `components/audio-summary-player.tsx`

```typescript
"use client";

import { useState, useRef, useEffect } from 'react';
import { 
  Play, Pause, RotateCcw, Volume2, VolumeX,
  SkipBack, SkipForward, Headphones
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';

interface AudioPlayerProps {
  audioUrl: string;
  postTitle: string;
  duration?: number; // seconds
}

export default function AudioSummaryPlayer({ audioUrl, postTitle, duration }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [totalDuration, setTotalDuration] = useState(duration || 0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setTotalDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play();
    }
    setIsPlaying(!isPlaying);
  };

  const seek = (value: number[]) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value[0];
    setCurrentTime(value[0]);
  };

  const skip = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(audio.currentTime + seconds, totalDuration));
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const changePlaybackRate = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const rates = [1, 1.25, 1.5, 1.75, 2];
    const currentIndex = rates.indexOf(playbackRate);
    const nextRate = rates[(currentIndex + 1) % rates.length];
    audio.playbackRate = nextRate;
    setPlaybackRate(nextRate);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl p-4 text-white">
      <audio ref={audioRef} src={audioUrl} preload="metadata" />
      
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <Headphones className="h-5 w-5" />
        <span className="text-sm font-medium">Audio Summary</span>
        <span className="text-xs opacity-75">({formatTime(totalDuration)})</span>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <Slider
          value={[currentTime]}
          max={totalDuration}
          step={1}
          onValueChange={seek}
          className="cursor-pointer"
        />
        <div className="flex justify-between text-xs mt-1 opacity-75">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(totalDuration)}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        {/* Left: Volume */}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleMute}
          className="text-white hover:bg-white/20"
        >
          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </Button>

        {/* Center: Playback controls */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => skip(-10)}
            className="text-white hover:bg-white/20"
          >
            <SkipBack className="h-4 w-4" />
          </Button>
          
          <Button
            variant="secondary"
            size="lg"
            onClick={togglePlay}
            className="rounded-full h-12 w-12 bg-white text-purple-600 hover:bg-white/90"
          >
            {isPlaying ? (
              <Pause className="h-5 w-5" />
            ) : (
              <Play className="h-5 w-5 ml-0.5" />
            )}
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => skip(10)}
            className="text-white hover:bg-white/20"
          >
            <SkipForward className="h-4 w-4" />
          </Button>
        </div>

        {/* Right: Speed */}
        <Button
          variant="ghost"
          size="sm"
          onClick={changePlaybackRate}
          className="text-white hover:bg-white/20 text-xs font-medium"
        >
          {playbackRate}x
        </Button>
      </div>
    </div>
  );
}
```

### Step 1.3: Voice Settings

**File:** `components/voice-settings.tsx`

```typescript
"use client";

import { useState } from 'react';
import { Mic, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const VOICES = [
  { id: 'en-US-JennyNeural', name: 'Jenny (Female, US)', preview: 'Natural, friendly' },
  { id: 'en-US-GuyNeural', name: 'Guy (Male, US)', preview: 'Professional, clear' },
  { id: 'en-GB-SoniaNeural', name: 'Sonia (Female, UK)', preview: 'British accent' },
  { id: 'en-AU-NatashaNeural', name: 'Natasha (Female, AU)', preview: 'Australian accent' },
  { id: 'en-IN-NeerjaNeural', name: 'Neerja (Female, IN)', preview: 'Indian accent' },
];

export default function VoiceSettings() {
  const [voice, setVoice] = useState('en-US-JennyNeural');
  const [speed, setSpeed] = useState([1.0]);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);

  const playPreview = async () => {
    setIsPreviewPlaying(true);
    // Call API to generate preview
    const response = await fetch('/api/tts/preview', {
      method: 'POST',
      body: JSON.stringify({ voice, speed: speed[0] }),
    });
    const { audioUrl } = await response.json();
    
    const audio = new Audio(audioUrl);
    audio.onended = () => setIsPreviewPlaying(false);
    audio.play();
  };

  const saveSettings = async () => {
    await fetch('/api/user/tts-settings', {
      method: 'PUT',
      body: JSON.stringify({ voice, speed: speed[0] }),
    });
  };

  return (
    <div className="space-y-6 p-6 border rounded-lg">
      <div className="flex items-center gap-2">
        <Mic className="h-5 w-5 text-purple-500" />
        <h3 className="font-semibold">Audio Summary Settings</h3>
      </div>

      {/* Voice Selection */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Voice</label>
        <Select value={voice} onValueChange={setVoice}>
          <SelectTrigger>
            <SelectValue placeholder="Select a voice" />
          </SelectTrigger>
          <SelectContent>
            {VOICES.map(v => (
              <SelectItem key={v.id} value={v.id}>
                <div>
                  <span className="font-medium">{v.name}</span>
                  <span className="text-xs text-muted-foreground ml-2">{v.preview}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Speed */}
      <div className="space-y-2">
        <div className="flex justify-between">
          <label className="text-sm font-medium">Playback Speed</label>
          <span className="text-sm text-muted-foreground">{speed[0]}x</span>
        </div>
        <Slider
          value={speed}
          onValueChange={setSpeed}
          min={0.5}
          max={2}
          step={0.25}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>0.5x</span>
          <span>1x</span>
          <span>2x</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <Button variant="outline" onClick={playPreview} disabled={isPreviewPlaying}>
          <Play className="h-4 w-4 mr-2" />
          {isPreviewPlaying ? 'Playing...' : 'Preview'}
        </Button>
        <Button onClick={saveSettings}>
          Save Settings
        </Button>
      </div>
    </div>
  );
}
```

---

## Phase 2: Smart Highlights

### Estimated Time: 5-6 hours

### Overview

Automatically extract and highlight the most important quotes, statistics, and key insights from newsletters.

### Step 2.1: Highlight Extraction Service

**File:** `lib/services/highlight-extractor.ts`

```typescript
import { sendAIMessage } from '@/lib/services/ai-provider';

const HIGHLIGHT_PROMPT = `Analyze this newsletter and extract:

1. **Key Quotes**: 2-3 most impactful or memorable quotes
2. **Statistics**: Any numbers, percentages, or data points
3. **Insights**: 2-3 unique insights or opinions
4. **Action Items**: Any suggested actions or takeaways

Format as JSON:
{
  "quotes": [
    { "text": "exact quote", "speaker": "who said it or null", "importance": "high/medium" }
  ],
  "statistics": [
    { "value": "23%", "context": "what this number means" }
  ],
  "insights": [
    { "text": "the insight", "category": "trend/prediction/analysis" }
  ],
  "actionItems": [
    { "text": "what to do", "urgency": "high/medium/low" }
  ]
}

Newsletter:
{content}`;

export interface Highlight {
  type: 'quote' | 'statistic' | 'insight' | 'action';
  text: string;
  metadata: Record<string, any>;
}

export async function extractHighlights(postId: string): Promise<Highlight[]> {
  const post = await prisma.post.findUnique({
    where: { id: postId },
  });

  if (!post?.content) return [];

  const plainContent = stripHtml(post.content).substring(0, 5000);
  const prompt = HIGHLIGHT_PROMPT.replace('{content}', plainContent);

  try {
    const response = await sendAIMessage('system', [
      { role: 'user', content: prompt },
    ], { temperature: 0.2, jsonMode: true });

    const result = JSON.parse(response.content);
    
    const highlights: Highlight[] = [
      ...result.quotes.map((q: any) => ({
        type: 'quote' as const,
        text: q.text,
        metadata: { speaker: q.speaker, importance: q.importance },
      })),
      ...result.statistics.map((s: any) => ({
        type: 'statistic' as const,
        text: s.value,
        metadata: { context: s.context },
      })),
      ...result.insights.map((i: any) => ({
        type: 'insight' as const,
        text: i.text,
        metadata: { category: i.category },
      })),
      ...result.actionItems.map((a: any) => ({
        type: 'action' as const,
        text: a.text,
        metadata: { urgency: a.urgency },
      })),
    ];

    // Save to database
    await prisma.post.update({
      where: { id: postId },
      data: {
        aiHighlights: JSON.stringify(highlights),
        hasHighlights: true,
      },
    });

    return highlights;
  } catch (error) {
    console.error('Failed to extract highlights:', error);
    return [];
  }
}
```

### Step 2.2: Highlights Display Component

**File:** `components/smart-highlights.tsx`

```typescript
"use client";

import { 
  Quote, BarChart3, Lightbulb, CheckSquare, 
  ChevronRight, Sparkles 
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface Highlight {
  type: 'quote' | 'statistic' | 'insight' | 'action';
  text: string;
  metadata: Record<string, any>;
}

interface SmartHighlightsProps {
  highlights: Highlight[];
}

const TYPE_CONFIG = {
  quote: {
    icon: Quote,
    label: 'Key Quote',
    color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    borderColor: 'border-l-blue-500',
  },
  statistic: {
    icon: BarChart3,
    label: 'Key Stat',
    color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300',
    borderColor: 'border-l-green-500',
  },
  insight: {
    icon: Lightbulb,
    label: 'Insight',
    color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300',
    borderColor: 'border-l-yellow-500',
  },
  action: {
    icon: CheckSquare,
    label: 'Action Item',
    color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    borderColor: 'border-l-purple-500',
  },
};

export default function SmartHighlights({ highlights }: SmartHighlightsProps) {
  // Group highlights by type
  const grouped = highlights.reduce((acc, h) => {
    if (!acc[h.type]) acc[h.type] = [];
    acc[h.type].push(h);
    return acc;
  }, {} as Record<string, Highlight[]>);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-amber-500" />
        <h3 className="font-semibold">Smart Highlights</h3>
      </div>

      {Object.entries(grouped).map(([type, items]) => {
        const config = TYPE_CONFIG[type as keyof typeof TYPE_CONFIG];
        const Icon = config.icon;

        return (
          <div key={type} className="space-y-3">
            <div className="flex items-center gap-2">
              <Icon className="h-4 w-4" />
              <span className="text-sm font-medium">{config.label}s</span>
              <Badge variant="secondary" className="text-xs">
                {items.length}
              </Badge>
            </div>

            <div className="space-y-2">
              {items.map((item, i) => (
                <div
                  key={i}
                  className={`border-l-4 ${config.borderColor} ${config.color} rounded-r-lg p-3`}
                >
                  {type === 'quote' ? (
                    <p className="italic">"{item.text}"</p>
                  ) : type === 'statistic' ? (
                    <div>
                      <span className="text-2xl font-bold">{item.text}</span>
                      <p className="text-sm mt-1">{item.metadata.context}</p>
                    </div>
                  ) : (
                    <p>{item.text}</p>
                  )}
                  
                  {item.metadata.speaker && (
                    <p className="text-sm mt-2 opacity-75">— {item.metadata.speaker}</p>
                  )}
                  {item.metadata.urgency && (
                    <Badge variant="outline" className="mt-2">
                      {item.metadata.urgency} priority
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
```

---

## Phase 3: Smart Recommendations

### Estimated Time: 8-10 hours

### Overview

Use reading history and preferences to recommend newsletters the user will love.

### Step 3.1: Recommendation Engine

**File:** `lib/services/recommendation-engine.ts`

```typescript
import prisma from '@/lib/prisma';
import { sendAIMessage } from '@/lib/services/ai-provider';

interface RecommendationScore {
  postId: string;
  score: number;
  reasons: string[];
}

export async function getRecommendations(userId: string, limit: number = 10): Promise<RecommendationScore[]> {
  // 1. Get user's reading history
  const readingHistory = await prisma.readingLog.findMany({
    where: { userId },
    orderBy: { readAt: 'desc' },
    take: 50,
    include: {
      post: {
        select: { aiTags: true, aiHeadline: true, newspaperId: true },
      },
    },
  });

  // 2. Analyze preferences
  const preferences = analyzePreferences(readingHistory);

  // 3. Get candidate posts (not read yet)
  const readPostIds = readingHistory.map(r => r.postId);
  
  const candidates = await prisma.post.findMany({
    where: {
      id: { notIn: readPostIds },
      status: 'PUBLISHED',
      hasSummary: true,
      publishedAt: {
        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
      },
    },
    orderBy: { publishedAt: 'desc' },
    take: 100,
    include: {
      author: true,
      newspaper: true,
    },
  });

  // 4. Score each candidate
  const scores = candidates.map(post => ({
    postId: post.id,
    ...scorePost(post, preferences),
  }));

  // 5. Return top recommendations
  return scores
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

interface UserPreferences {
  topTags: string[];
  topNewspapers: string[];
  avgReadTime: number;
  readingPatterns: {
    prefersMorning: boolean;
    prefersWeekend: boolean;
  };
}

function analyzePreferences(history: any[]): UserPreferences {
  // Count tag occurrences
  const tagCounts: Record<string, number> = {};
  const newspaperCounts: Record<string, number> = {};
  let totalReadTime = 0;
  let morningReads = 0;
  let weekendReads = 0;

  history.forEach(log => {
    // Tags
    log.post.aiTags?.forEach((tag: string) => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });

    // Newspapers
    if (log.post.newspaperId) {
      newspaperCounts[log.post.newspaperId] = (newspaperCounts[log.post.newspaperId] || 0) + 1;
    }

    // Read time
    totalReadTime += log.duration || 60;

    // Time patterns
    const hour = new Date(log.readAt).getHours();
    if (hour >= 6 && hour <= 10) morningReads++;
    
    const day = new Date(log.readAt).getDay();
    if (day === 0 || day === 6) weekendReads++;
  });

  return {
    topTags: Object.entries(tagCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([tag]) => tag),
    topNewspapers: Object.entries(newspaperCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([id]) => id),
    avgReadTime: totalReadTime / history.length,
    readingPatterns: {
      prefersMorning: morningReads > history.length * 0.4,
      prefersWeekend: weekendReads > history.length * 0.4,
    },
  };
}

function scorePost(post: any, prefs: UserPreferences): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];

  // Tag match (40% weight)
  const matchingTags = post.aiTags?.filter((t: string) => prefs.topTags.includes(t)) || [];
  if (matchingTags.length > 0) {
    score += matchingTags.length * 15;
    reasons.push(`Matches your interests: ${matchingTags.join(', ')}`);
  }

  // Newsletter match (25% weight)
  if (prefs.topNewspapers.includes(post.newspaperId)) {
    score += 25;
    reasons.push('From a newsletter you frequently read');
  }

  // Recency (20% weight)
  const daysSincePublished = Math.floor(
    (Date.now() - new Date(post.publishedAt).getTime()) / (1000 * 60 * 60 * 24)
  );
  score += Math.max(0, 20 - daysSincePublished * 3);

  // Engagement potential (15% weight)
  // Posts from popular authors, trending topics, etc.
  score += 10; // Base engagement score

  return { score: Math.min(100, score), reasons };
}
```

### Step 3.2: Recommendations Component

**File:** `components/recommendations-section.tsx`

```typescript
"use client";

import { useEffect, useState } from 'react';
import { Sparkles, RefreshCw, ThumbsUp, ThumbsDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import NewsletterQuickCard from './newsletter-quick-card';

interface Recommendation {
  post: any;
  score: number;
  reasons: string[];
}

export default function RecommendationsSection() {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRecommendations = async () => {
    setLoading(true);
    const response = await fetch('/api/recommendations');
    const data = await response.json();
    setRecommendations(data.recommendations);
    setLoading(false);
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const provideFeedback = async (postId: string, liked: boolean) => {
    await fetch('/api/recommendations/feedback', {
      method: 'POST',
      body: JSON.stringify({ postId, liked }),
    });
    
    // Remove from list
    setRecommendations(prev => prev.filter(r => r.post.id !== postId));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-amber-500" />
          <h2 className="text-xl font-bold">Recommended For You</h2>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchRecommendations}
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-48 bg-muted animate-pulse rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {recommendations.map(rec => (
            <div key={rec.post.id} className="relative">
              <NewsletterQuickCard post={rec.post} />
              
              {/* Recommendation reason */}
              <div className="mt-2 px-4 flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {rec.reasons[0]}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => provideFeedback(rec.post.id, true)}
                    className="text-green-600"
                  >
                    <ThumbsUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => provideFeedback(rec.post.id, false)}
                    className="text-red-600"
                  >
                    <ThumbsDown className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
```

---

## Phase 4: Personal Highlights & Notes

### Estimated Time: 4-5 hours

### Step 4.1: Database Schema

```prisma
model UserHighlight {
  id        String   @id @default(cuid())
  userId    String
  postId    String
  
  // Highlight details
  text      String   @db.Text
  note      String?  @db.Text
  color     String   @default("yellow")
  
  // Position in content (for rendering)
  startOffset Int?
  endOffset   Int?
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  @@index([userId, postId])
  @@map("user_highlights")
}
```

### Step 4.2: Highlight Toolbar Component

**File:** `components/highlight-toolbar.tsx`

```typescript
"use client";

import { useState } from 'react';
import { Highlighter, MessageSquare, Trash2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

const COLORS = ['yellow', 'green', 'blue', 'pink', 'orange'];

interface HighlightToolbarProps {
  selectedText: string;
  onHighlight: (color: string, note?: string) => void;
  onClose: () => void;
  position: { x: number; y: number };
}

export default function HighlightToolbar({ 
  selectedText, 
  onHighlight, 
  onClose,
  position 
}: HighlightToolbarProps) {
  const [showNote, setShowNote] = useState(false);
  const [note, setNote] = useState('');
  const [color, setColor] = useState('yellow');

  const handleHighlight = () => {
    onHighlight(color, note || undefined);
    onClose();
  };

  return (
    <div
      className="fixed z-50 bg-popover border rounded-lg shadow-lg p-2"
      style={{ top: position.y, left: position.x }}
    >
      {!showNote ? (
        <div className="flex items-center gap-2">
          {/* Color picker */}
          <div className="flex gap-1">
            {COLORS.map(c => (
              <button
                key={c}
                className={`w-6 h-6 rounded-full ${color === c ? 'ring-2 ring-offset-2 ring-primary' : ''}`}
                style={{ backgroundColor: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
          
          <div className="w-px h-6 bg-border" />
          
          <Button size="sm" variant="ghost" onClick={() => setShowNote(true)}>
            <MessageSquare className="h-4 w-4" />
          </Button>
          
          <Button size="sm" onClick={handleHighlight}>
            <Highlighter className="h-4 w-4 mr-1" />
            Highlight
          </Button>
        </div>
      ) : (
        <div className="space-y-2 w-64">
          <p className="text-xs text-muted-foreground line-clamp-2">
            "{selectedText}"
          </p>
          <Textarea
            placeholder="Add a note..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
          />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => setShowNote(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleHighlight}>
              <Check className="h-4 w-4 mr-1" />
              Save
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
```

---

## Phase 5: One-Click Share Cards

### Estimated Time: 3-4 hours

### Step 5.1: Share Card Generator

**File:** `lib/services/share-card-generator.ts`

```typescript
import { ImageResponse } from 'next/og';

export async function generateShareCard(post: {
  title: string;
  aiHeadline: string;
  aiTakeaways: string[];
  author: string;
  newspaper: string;
}): Promise<ImageResponse> {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: '#1a1a2e',
          padding: 60,
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 30 }}>
          <span style={{ fontSize: 24, color: '#9ca3af' }}>
            📧 {post.newspaper}
          </span>
        </div>

        {/* Title */}
        <h1 style={{ 
          fontSize: 48, 
          fontWeight: 'bold', 
          color: 'white',
          marginBottom: 20,
          lineHeight: 1.2,
        }}>
          {post.title}
        </h1>

        {/* Headline */}
        <p style={{ 
          fontSize: 24, 
          color: '#9ca3af',
          marginBottom: 30,
        }}>
          {post.aiHeadline}
        </p>

        {/* Takeaways */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {post.aiTakeaways.slice(0, 3).map((point, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start' }}>
              <span style={{ color: '#8b5cf6', marginRight: 12 }}>•</span>
              <span style={{ fontSize: 20, color: '#e5e7eb' }}>{point}</span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div style={{ 
          marginTop: 'auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <span style={{ fontSize: 18, color: '#6b7280' }}>
            Read on Letterstack
          </span>
          <span style={{ fontSize: 24 }}>📮</span>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
```

### Step 5.2: Share Button Component

**File:** `components/share-button.tsx`

```typescript
"use client";

import { useState } from 'react';
import { Share2, Twitter, Linkedin, Link, Download, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface ShareButtonProps {
  postId: string;
  postTitle: string;
  postUrl: string;
}

export default function ShareButton({ postId, postTitle, postUrl }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const shareText = `📧 ${postTitle}\n\nRead the summary on Letterstack: ${postUrl}`;

  const copyLink = async () => {
    await navigator.clipboard.writeText(postUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadCard = async () => {
    setDownloading(true);
    const response = await fetch(`/api/posts/${postId}/share-card`);
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${postId}-share.png`;
    a.click();
    
    URL.revokeObjectURL(url);
    setDownloading(false);
  };

  const shareToTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`,
      '_blank'
    );
  };

  const shareToLinkedIn = () => {
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postUrl)}`,
      '_blank'
    );
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <Share2 className="h-4 w-4 mr-2" />
          Share
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={shareToTwitter}>
          <Twitter className="h-4 w-4 mr-2" />
          Share to X
        </DropdownMenuItem>
        <DropdownMenuItem onClick={shareToLinkedIn}>
          <Linkedin className="h-4 w-4 mr-2" />
          Share to LinkedIn
        </DropdownMenuItem>
        <DropdownMenuItem onClick={copyLink}>
          {copied ? (
            <Check className="h-4 w-4 mr-2 text-green-500" />
          ) : (
            <Link className="h-4 w-4 mr-2" />
          )}
          {copied ? 'Copied!' : 'Copy Link'}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={downloadCard} disabled={downloading}>
          <Download className="h-4 w-4 mr-2" />
          {downloading ? 'Generating...' : 'Download Card'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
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
  
  // Audio Summary
  audioSummaryUrl   String?
  hasAudioSummary   Boolean @default(false)
  
  // Smart Highlights
  aiHighlights      String?  @db.Text // JSON array
  hasHighlights     Boolean  @default(false)
  
  // User highlights
  userHighlights    UserHighlight[]
}

// Add to User model
model User {
  // ... existing fields ...
  
  // TTS Settings
  ttsVoice          String  @default("en-US-JennyNeural")
  ttsSpeed          Float   @default(1.0)
  ttsEnabled        Boolean @default(true)
  
  // Recommendations
  recommendationFeedback RecommendationFeedback[]
  userHighlights         UserHighlight[]
}

// New Models
model RecommendationFeedback {
  id        String   @id @default(cuid())
  userId    String
  postId    String
  liked     Boolean
  
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  createdAt DateTime @default(now())
  
  @@unique([userId, postId])
  @@map("recommendation_feedback")
}

model UserHighlight {
  id          String   @id @default(cuid())
  userId      String
  postId      String
  text        String   @db.Text
  note        String?  @db.Text
  color       String   @default("yellow")
  startOffset Int?
  endOffset   Int?
  
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  post        Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  
  createdAt   DateTime @default(now())
  
  @@index([userId, postId])
  @@map("user_highlights")
}
```

---

## API Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/posts/[id]/audio` | GET | Get audio summary URL |
| `/api/posts/[id]/audio` | POST | Generate audio summary |
| `/api/posts/[id]/highlights` | GET | Get smart highlights |
| `/api/posts/[id]/share-card` | GET | Generate share card image |
| `/api/user/tts-settings` | GET/PUT | Manage TTS preferences |
| `/api/user/highlights` | GET | Get user's highlights |
| `/api/user/highlights` | POST | Create highlight |
| `/api/recommendations` | GET | Get personalized recommendations |
| `/api/recommendations/feedback` | POST | Submit recommendation feedback |
| `/api/tts/preview` | POST | Generate TTS preview |

---

## Implementation Checklist

- [ ] **Phase 1:** Audio Summaries (TTS)
  - [ ] Set up TTS provider (Azure/OpenAI)
  - [ ] Create TTS service
  - [ ] Build audio player component
  - [ ] Add voice settings UI
  - [ ] Set up audio storage (Azure Blob)
- [ ] **Phase 2:** Smart Highlights
  - [ ] Create highlight extraction service
  - [ ] Build highlights display component
  - [ ] Add to post view
- [ ] **Phase 3:** Smart Recommendations
  - [ ] Build recommendation engine
  - [ ] Create preferences analyzer
  - [ ] Build recommendations UI
  - [ ] Add feedback mechanism
- [ ] **Phase 4:** Personal Highlights & Notes
  - [ ] Add database schema
  - [ ] Build highlight toolbar
  - [ ] Implement text selection detection
  - [ ] Create highlights sidebar
- [ ] **Phase 5:** One-Click Share Cards
  - [ ] Create share card generator
  - [ ] Build share button component
  - [ ] Add OG image API route

---

## Estimated Time

| Phase | Time |
|-------|------|
| Phase 1: Audio Summaries (TTS) | 8-10 hours |
| Phase 2: Smart Highlights | 5-6 hours |
| Phase 3: Smart Recommendations | 8-10 hours |
| Phase 4: Personal Highlights & Notes | 4-5 hours |
| Phase 5: One-Click Share Cards | 3-4 hours |
| Testing & Polish | 3-4 hours |
| **Total** | **31-39 hours** (~4-5 days) |

---

## Environment Variables

```env
# Azure Speech (TTS)
AZURE_SPEECH_KEY=your-key
AZURE_SPEECH_REGION=eastus

# Azure Blob Storage (for audio files)
AZURE_STORAGE_CONNECTION_STRING=your-connection-string

# OR OpenAI TTS (alternative)
OPENAI_API_KEY=your-key
```

---

## Dependencies

```bash
npm install @azure/cognitiveservices-speech-sdk @azure/storage-blob
```

---

*Document 2 of 3*
*Created: January 31, 2026*
*Covers: Differentiator Features (Audio, Highlights, Recommendations, Notes, Sharing)*
