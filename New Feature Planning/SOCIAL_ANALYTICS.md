# Social Media Analytics Guide

> **Comprehensive analytics tracking for cross-posted content**
>
> *Part of: [SOCIAL_CROSSPOST_ROADMAP.md](./SOCIAL_CROSSPOST_ROADMAP.md)*

---

## 📋 Overview

| Feature | Description |
|---------|-------------|
| **Real-time Metrics** | Impressions, engagements, clicks per platform |
| **Aggregated Dashboard** | Cross-platform performance at a glance |
| **Trend Analysis** | Performance over time |
| **Best Time to Post** | AI-powered optimal posting times |
| **Weekly Reports** | Email digest of social performance |
| **Alerts** | Viral detection, underperformance warnings |

---

## 📊 Metrics Collected Per Platform

| Platform | Impressions | Engagements | Clicks | Additional |
|----------|-------------|-------------|--------|------------|
| **LinkedIn** | ✅ | Likes, comments, shares | ✅ | Follower gains |
| **Instagram** | ✅ | Likes, comments, saves, shares | ❌ | Reach, profile visits |
| **X/Twitter** | ✅ | Likes, retweets, replies, quotes | ✅ | Profile clicks |
| **Facebook** | ✅ | Reactions, comments, shares | ✅ | Reach, video views |
| **WhatsApp** | ⚠️ Limited | Reactions | ❌ | Message delivery |
| **Google Biz** | ⚠️ Limited | ❌ | ✅ | Directions, calls |

---

## 🗄️ Database Schema

```prisma
// Add to schema.prisma

model SocialAnalyticsSnapshot {
  id                  String   @id @default(cuid())
  publicationId       String
  publication         SocialPublication @relation(fields: [publicationId], references: [id])
  
  // Core metrics
  impressions         Int      @default(0)
  reach               Int      @default(0)
  engagements         Int      @default(0)
  clicks              Int      @default(0)
  
  // Engagement breakdown
  likes               Int      @default(0)
  comments            Int      @default(0)
  shares              Int      @default(0)
  saves               Int      @default(0)
  
  // Platform-specific
  profileVisits       Int      @default(0)
  followerGains       Int      @default(0)
  videoViews          Int      @default(0)
  
  // Metadata
  snapshotAt          DateTime @default(now())
  
  @@index([publicationId, snapshotAt])
}

model AnalyticsReport {
  id                  String   @id @default(cuid())
  userId              String
  user                User     @relation(fields: [userId], references: [id])
  
  reportType          ReportType
  periodStart         DateTime
  periodEnd           DateTime
  
  // Aggregated data (JSON)
  data                Json
  
  // Email delivery
  sentAt              DateTime?
  emailId             String?
  
  createdAt           DateTime @default(now())
  
  @@index([userId, periodStart])
}

enum ReportType {
  DAILY
  WEEKLY
  MONTHLY
}
```

---

## 📈 Analytics Service

```typescript
// lib/social/analytics-service.ts

import { SocialPlatform } from '@prisma/client';

export interface PlatformMetrics {
  platform: SocialPlatform;
  impressions: number;
  reach: number;
  engagements: number;
  clicks: number;
  engagementRate: number;
  clickThroughRate: number;
  postUrl: string;
}

export interface AggregatedAnalytics {
  totalImpressions: number;
  totalReach: number;
  totalEngagements: number;
  totalClicks: number;
  avgEngagementRate: number;
  avgClickThroughRate: number;
  byPlatform: PlatformMetrics[];
  topPerformer: SocialPlatform;
  trend: 'up' | 'down' | 'stable';
}

export class AnalyticsService {
  
  // Sync analytics for a single publication
  async syncPublicationAnalytics(publicationId: string): Promise<void> {
    const publication = await prisma.socialPublication.findUnique({
      where: { id: publicationId },
      include: { socialAccount: true },
    });
    
    if (!publication?.platformPostId) return;
    
    const adapter = this.getAdapter(publication.socialAccount);
    const metrics = await adapter.getAnalytics(publication.platformPostId);
    
    // Update publication
    await prisma.socialPublication.update({
      where: { id: publicationId },
      data: {
        impressions: metrics.impressions,
        engagements: metrics.engagements,
        clicks: metrics.clicks,
        lastSyncedAt: new Date(),
      },
    });
    
    // Create snapshot for trend analysis
    await prisma.socialAnalyticsSnapshot.create({
      data: {
        publicationId,
        impressions: metrics.impressions,
        reach: metrics.reach || 0,
        engagements: metrics.engagements,
        clicks: metrics.clicks,
        likes: metrics.likes || 0,
        comments: metrics.comments || 0,
        shares: metrics.shares || 0,
        saves: metrics.saves || 0,
      },
    });
  }
  
  // Get analytics for a single post across all platforms
  async getPostAnalytics(postId: string): Promise<AggregatedAnalytics> {
    const publications = await prisma.socialPublication.findMany({
      where: { postId, status: 'PUBLISHED' },
      include: { socialAccount: true },
    });
    
    const byPlatform: PlatformMetrics[] = publications.map(pub => ({
      platform: pub.socialAccount.platform,
      impressions: pub.impressions,
      reach: pub.impressions, // Approximate if not available
      engagements: pub.engagements,
      clicks: pub.clicks,
      engagementRate: pub.impressions > 0 
        ? (pub.engagements / pub.impressions) * 100 
        : 0,
      clickThroughRate: pub.impressions > 0 
        ? (pub.clicks / pub.impressions) * 100 
        : 0,
      postUrl: pub.platformPostUrl || '',
    }));
    
    const totalImpressions = byPlatform.reduce((sum, p) => sum + p.impressions, 0);
    const totalEngagements = byPlatform.reduce((sum, p) => sum + p.engagements, 0);
    const totalClicks = byPlatform.reduce((sum, p) => sum + p.clicks, 0);
    
    const topPerformer = byPlatform.sort((a, b) => 
      b.engagementRate - a.engagementRate
    )[0]?.platform;
    
    return {
      totalImpressions,
      totalReach: totalImpressions,
      totalEngagements,
      totalClicks,
      avgEngagementRate: totalImpressions > 0 
        ? (totalEngagements / totalImpressions) * 100 
        : 0,
      avgClickThroughRate: totalImpressions > 0 
        ? (totalClicks / totalImpressions) * 100 
        : 0,
      byPlatform,
      topPerformer,
      trend: await this.calculateTrend(postId),
    };
  }
  
  // Get user's overall social analytics
  async getUserAnalytics(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<UserAnalytics> {
    const publications = await prisma.socialPublication.findMany({
      where: {
        post: { authorId: userId },
        status: 'PUBLISHED',
        publishedAt: { gte: startDate, lte: endDate },
      },
      include: { socialAccount: true, post: true },
    });
    
    // Group by platform
    const byPlatform = new Map<SocialPlatform, PlatformSummary>();
    
    for (const pub of publications) {
      const platform = pub.socialAccount.platform;
      const existing = byPlatform.get(platform) || {
        posts: 0,
        impressions: 0,
        engagements: 0,
        clicks: 0,
      };
      
      byPlatform.set(platform, {
        posts: existing.posts + 1,
        impressions: existing.impressions + pub.impressions,
        engagements: existing.engagements + pub.engagements,
        clicks: existing.clicks + pub.clicks,
      });
    }
    
    // Find best performing content
    const topPosts = publications
      .sort((a, b) => b.engagements - a.engagements)
      .slice(0, 5)
      .map(pub => ({
        title: pub.post.title,
        platform: pub.socialAccount.platform,
        engagements: pub.engagements,
        url: pub.platformPostUrl,
      }));
    
    // Calculate best posting times
    const bestTimes = await this.calculateBestPostingTimes(userId);
    
    return {
      period: { start: startDate, end: endDate },
      totalPosts: publications.length,
      totalImpressions: publications.reduce((s, p) => s + p.impressions, 0),
      totalEngagements: publications.reduce((s, p) => s + p.engagements, 0),
      totalClicks: publications.reduce((s, p) => s + p.clicks, 0),
      byPlatform: Object.fromEntries(byPlatform),
      topPosts,
      bestTimes,
    };
  }
  
  // AI-powered best time to post
  private async calculateBestPostingTimes(userId: string): Promise<BestTimes> {
    const publications = await prisma.socialPublication.findMany({
      where: {
        post: { authorId: userId },
        status: 'PUBLISHED',
      },
      orderBy: { engagements: 'desc' },
      take: 50,
    });
    
    const hourCounts = new Map<number, { total: number; engagements: number }>();
    
    for (const pub of publications) {
      if (!pub.publishedAt) continue;
      const hour = pub.publishedAt.getHours();
      const existing = hourCounts.get(hour) || { total: 0, engagements: 0 };
      hourCounts.set(hour, {
        total: existing.total + 1,
        engagements: existing.engagements + pub.engagements,
      });
    }
    
    // Calculate average engagement per hour
    const byHour = Array.from(hourCounts.entries())
      .map(([hour, data]) => ({
        hour,
        avgEngagement: data.total > 0 ? data.engagements / data.total : 0,
      }))
      .sort((a, b) => b.avgEngagement - a.avgEngagement);
    
    return {
      bestHours: byHour.slice(0, 3).map(h => h.hour),
      recommendation: this.formatTimeRecommendation(byHour[0]?.hour),
    };
  }
  
  private formatTimeRecommendation(hour?: number): string {
    if (hour === undefined) return 'Not enough data yet';
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const h = hour % 12 || 12;
    return `Best time to post: ${h}:00 ${ampm}`;
  }
  
  private async calculateTrend(postId: string): Promise<'up' | 'down' | 'stable'> {
    const snapshots = await prisma.socialAnalyticsSnapshot.findMany({
      where: { publication: { postId } },
      orderBy: { snapshotAt: 'desc' },
      take: 24, // Last 24 snapshots
    });
    
    if (snapshots.length < 2) return 'stable';
    
    const recent = snapshots.slice(0, 12);
    const older = snapshots.slice(12);
    
    const recentAvg = recent.reduce((s, r) => s + r.engagements, 0) / recent.length;
    const olderAvg = older.length > 0 
      ? older.reduce((s, r) => s + r.engagements, 0) / older.length 
      : recentAvg;
    
    const change = ((recentAvg - olderAvg) / olderAvg) * 100;
    
    if (change > 10) return 'up';
    if (change < -10) return 'down';
    return 'stable';
  }
}
```

---

## 🎨 Dashboard UI Components

### Analytics Dashboard Page

```tsx
// app/(dashboard)/analytics/social/page.tsx

'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart, 
  TrendingUp, 
  Eye, 
  MousePointer, 
  Heart,
  Share2,
  MessageCircle
} from 'lucide-react';

export default function SocialAnalyticsPage() {
  const [period, setPeriod] = useState('7d');
  
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['social-analytics', period],
    queryFn: () => fetch(`/api/social/analytics?period=${period}`).then(r => r.json()),
  });
  
  if (isLoading) return <AnalyticsSkeleton />;
  
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Social Analytics</h1>
          <p className="text-muted-foreground">
            Track performance across all platforms
          </p>
        </div>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="90d">Last 90 days</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Impressions"
          value={analytics.totalImpressions}
          icon={<Eye className="h-4 w-4" />}
          trend={analytics.impressionsTrend}
        />
        <MetricCard
          title="Engagements"
          value={analytics.totalEngagements}
          icon={<Heart className="h-4 w-4" />}
          trend={analytics.engagementsTrend}
        />
        <MetricCard
          title="Clicks"
          value={analytics.totalClicks}
          icon={<MousePointer className="h-4 w-4" />}
          trend={analytics.clicksTrend}
        />
        <MetricCard
          title="Engagement Rate"
          value={`${analytics.avgEngagementRate.toFixed(2)}%`}
          icon={<TrendingUp className="h-4 w-4" />}
          trend={analytics.engagementRateTrend}
        />
      </div>
      
      {/* Platform Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Performance by Platform</CardTitle>
        </CardHeader>
        <CardContent>
          <PlatformChart data={analytics.byPlatform} />
        </CardContent>
      </Card>
      
      {/* Tabs for detailed views */}
      <Tabs defaultValue="posts">
        <TabsList>
          <TabsTrigger value="posts">Top Posts</TabsTrigger>
          <TabsTrigger value="timing">Best Times</TabsTrigger>
          <TabsTrigger value="comparison">Platform Comparison</TabsTrigger>
        </TabsList>
        
        <TabsContent value="posts">
          <TopPostsTable posts={analytics.topPosts} />
        </TabsContent>
        
        <TabsContent value="timing">
          <BestTimesChart times={analytics.bestTimes} />
        </TabsContent>
        
        <TabsContent value="comparison">
          <PlatformComparison data={analytics.byPlatform} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Metric Card Component
function MetricCard({ title, value, icon, trend }) {
  const trendColor = trend > 0 ? 'text-green-500' : trend < 0 ? 'text-red-500' : 'text-gray-500';
  const trendIcon = trend > 0 ? '↑' : trend < 0 ? '↓' : '→';
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
        <p className={`text-xs ${trendColor}`}>
          {trendIcon} {Math.abs(trend)}% vs last period
        </p>
      </CardContent>
    </Card>
  );
}
```

### Platform Performance Chart

```tsx
// components/analytics/platform-chart.tsx

'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const PLATFORM_COLORS = {
  LINKEDIN: '#0A66C2',
  INSTAGRAM: '#E4405F',
  TWITTER: '#1DA1F2',
  FACEBOOK: '#1877F2',
  WHATSAPP: '#25D366',
  GOOGLE_BUSINESS: '#4285F4',
};

export function PlatformChart({ data }) {
  const chartData = data.map(platform => ({
    name: platform.platform.charAt(0) + platform.platform.slice(1).toLowerCase(),
    Impressions: platform.impressions,
    Engagements: platform.engagements,
    Clicks: platform.clicks,
    fill: PLATFORM_COLORS[platform.platform],
  }));
  
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="Impressions" fill="#8884d8" />
        <Bar dataKey="Engagements" fill="#82ca9d" />
        <Bar dataKey="Clicks" fill="#ffc658" />
      </BarChart>
    </ResponsiveContainer>
  );
}
```

### Top Posts Table

```tsx
// components/analytics/top-posts-table.tsx

import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ExternalLink } from 'lucide-react';

const PLATFORM_ICONS = {
  LINKEDIN: '💼',
  INSTAGRAM: '📸',
  TWITTER: '🐦',
  FACEBOOK: '👤',
  WHATSAPP: '💬',
  GOOGLE_BUSINESS: '📍',
};

export function TopPostsTable({ posts }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Top Performing Posts</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Platform</TableHead>
              <TableHead className="text-right">Impressions</TableHead>
              <TableHead className="text-right">Engagements</TableHead>
              <TableHead className="text-right">Eng. Rate</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((post, i) => (
              <TableRow key={i}>
                <TableCell className="font-medium max-w-[200px] truncate">
                  {post.title}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">
                    {PLATFORM_ICONS[post.platform]} {post.platform}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {post.impressions.toLocaleString()}
                </TableCell>
                <TableCell className="text-right">
                  {post.engagements.toLocaleString()}
                </TableCell>
                <TableCell className="text-right">
                  {((post.engagements / post.impressions) * 100).toFixed(2)}%
                </TableCell>
                <TableCell>
                  {post.url && (
                    <a href={post.url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 text-muted-foreground hover:text-primary" />
                    </a>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
```

---

## 📧 Weekly Report Emails

### Report Generation

```typescript
// lib/social/report-generator.ts

import { render } from '@react-email/render';
import { AnalyticsService } from './analytics-service';
import { WeeklyReportEmail } from '@/emails/weekly-social-report';

export async function generateWeeklyReport(userId: string): Promise<void> {
  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  const analyticsService = new AnalyticsService();
  const analytics = await analyticsService.getUserAnalytics(userId, startDate, endDate);
  
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, name: true },
  });
  
  if (!user?.email) return;
  
  // Generate email HTML
  const emailHtml = render(
    <WeeklyReportEmail 
      userName={user.name}
      analytics={analytics}
      period={{ start: startDate, end: endDate }}
    />
  );
  
  // Send via your email service (Resend, SendGrid, etc.)
  await sendEmail({
    to: user.email,
    subject: `📊 Your Weekly Social Media Report`,
    html: emailHtml,
  });
  
  // Save report record
  await prisma.analyticsReport.create({
    data: {
      userId,
      reportType: 'WEEKLY',
      periodStart: startDate,
      periodEnd: endDate,
      data: analytics,
      sentAt: new Date(),
    },
  });
}
```

### Email Template

```tsx
// emails/weekly-social-report.tsx

import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
  Row,
  Column,
} from '@react-email/components';

export function WeeklyReportEmail({ userName, analytics, period }) {
  return (
    <Html>
      <Head />
      <Preview>Your social media posts reached {analytics.totalImpressions.toLocaleString()} people this week</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>📊 Weekly Social Report</Heading>
          <Text style={text}>Hi {userName},</Text>
          <Text style={text}>
            Here's how your cross-posted content performed from {period.start.toLocaleDateString()} to {period.end.toLocaleDateString()}:
          </Text>
          
          {/* Key Metrics */}
          <Section style={metricsSection}>
            <Row>
              <Column style={metricBox}>
                <Text style={metricValue}>{analytics.totalImpressions.toLocaleString()}</Text>
                <Text style={metricLabel}>Impressions</Text>
              </Column>
              <Column style={metricBox}>
                <Text style={metricValue}>{analytics.totalEngagements.toLocaleString()}</Text>
                <Text style={metricLabel}>Engagements</Text>
              </Column>
              <Column style={metricBox}>
                <Text style={metricValue}>{analytics.totalClicks.toLocaleString()}</Text>
                <Text style={metricLabel}>Clicks</Text>
              </Column>
            </Row>
          </Section>
          
          {/* Top Performer */}
          {analytics.topPosts[0] && (
            <Section>
              <Heading as="h2" style={h2}>🏆 Top Performing Post</Heading>
              <Text style={text}>
                <strong>{analytics.topPosts[0].title}</strong> on {analytics.topPosts[0].platform}
                <br />
                {analytics.topPosts[0].engagements.toLocaleString()} engagements
              </Text>
            </Section>
          )}
          
          {/* Best Time Recommendation */}
          <Section>
            <Heading as="h2" style={h2}>⏰ Best Time to Post</Heading>
            <Text style={text}>
              {analytics.bestTimes.recommendation}
            </Text>
          </Section>
          
          <Text style={footer}>
            View full analytics in your Letterstack dashboard
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const main = { backgroundColor: '#f6f9fc', fontFamily: 'sans-serif' };
const container = { margin: '0 auto', padding: '40px 20px', maxWidth: '600px' };
const h1 = { color: '#1f2937', fontSize: '24px', marginBottom: '20px' };
const h2 = { color: '#1f2937', fontSize: '18px', marginTop: '30px' };
const text = { color: '#4b5563', fontSize: '16px', lineHeight: '24px' };
const metricsSection = { backgroundColor: '#fff', borderRadius: '8px', padding: '20px', marginTop: '20px' };
const metricBox = { textAlign: 'center' as const };
const metricValue = { fontSize: '28px', fontWeight: 'bold', color: '#1f2937', margin: '0' };
const metricLabel = { fontSize: '14px', color: '#6b7280', margin: '0' };
const footer = { fontSize: '14px', color: '#9ca3af', marginTop: '40px' };
```

---

## 🔔 Alert System

### Viral Detection & Performance Alerts

```typescript
// lib/social/alerts.ts

import { prisma } from '@/lib/prisma';

interface AlertConfig {
  viralThreshold: number;      // Engagement rate % to trigger viral alert
  underperformThreshold: number; // % below avg to trigger warning
}

const DEFAULT_CONFIG: AlertConfig = {
  viralThreshold: 5,           // 5% engagement rate = potential viral
  underperformThreshold: 50,   // 50% below user's average
};

export async function checkForAlerts(userId: string): Promise<Alert[]> {
  const alerts: Alert[] = [];
  
  // Get recent publications
  const recentPubs = await prisma.socialPublication.findMany({
    where: {
      post: { authorId: userId },
      publishedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    },
    include: { post: true, socialAccount: true },
  });
  
  // Get user's average engagement
  const avgStats = await prisma.socialPublication.aggregate({
    where: { post: { authorId: userId }, status: 'PUBLISHED' },
    _avg: { impressions: true, engagements: true },
  });
  
  const avgEngagementRate = avgStats._avg.impressions > 0
    ? (avgStats._avg.engagements / avgStats._avg.impressions) * 100
    : 0;
  
  for (const pub of recentPubs) {
    const engagementRate = pub.impressions > 0
      ? (pub.engagements / pub.impressions) * 100
      : 0;
    
    // Viral detection
    if (engagementRate > DEFAULT_CONFIG.viralThreshold && pub.impressions > 1000) {
      alerts.push({
        type: 'VIRAL',
        severity: 'success',
        title: '🚀 Your post is going viral!',
        message: `"${pub.post.title}" on ${pub.socialAccount.platform} has ${engagementRate.toFixed(1)}% engagement rate`,
        publicationId: pub.id,
        actionUrl: pub.platformPostUrl,
      });
    }
    
    // Underperformance detection
    if (
      pub.impressions > 100 && 
      engagementRate < avgEngagementRate * (1 - DEFAULT_CONFIG.underperformThreshold / 100)
    ) {
      alerts.push({
        type: 'UNDERPERFORM',
        severity: 'warning',
        title: '📉 Post underperforming',
        message: `"${pub.post.title}" on ${pub.socialAccount.platform} is below your average`,
        publicationId: pub.id,
        suggestion: 'Try posting at a different time or revising the content',
      });
    }
  }
  
  return alerts;
}

// Send push notification for viral posts
export async function sendViralNotification(alert: Alert): Promise<void> {
  // Web push, email, or in-app notification
  await prisma.notification.create({
    data: {
      userId: alert.userId,
      type: 'SOCIAL_VIRAL',
      title: alert.title,
      message: alert.message,
      actionUrl: alert.actionUrl,
    },
  });
}
```

---

## ⏰ Scheduled Jobs

```typescript
// lib/social/cron-jobs.ts

import cron from 'node-cron';

// Sync analytics hourly for recent posts
cron.schedule('0 * * * *', async () => {
  console.log('Starting hourly analytics sync...');
  
  const recentPubs = await prisma.socialPublication.findMany({
    where: {
      status: 'PUBLISHED',
      publishedAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    },
  });
  
  const analyticsService = new AnalyticsService();
  for (const pub of recentPubs) {
    try {
      await analyticsService.syncPublicationAnalytics(pub.id);
    } catch (error) {
      console.error(`Failed to sync analytics for ${pub.id}:`, error);
    }
  }
});

// Send weekly reports on Mondays at 9 AM
cron.schedule('0 9 * * 1', async () => {
  console.log('Sending weekly reports...');
  
  const users = await prisma.user.findMany({
    where: {
      socialAccounts: { some: {} },
      preferences: { path: ['weeklyReports'], equals: true },
    },
  });
  
  for (const user of users) {
    await generateWeeklyReport(user.id);
  }
});

// Check for viral posts every 15 minutes
cron.schedule('*/15 * * * *', async () => {
  const users = await prisma.user.findMany({
    where: { socialAccounts: { some: {} } },
  });
  
  for (const user of users) {
    const alerts = await checkForAlerts(user.id);
    for (const alert of alerts.filter(a => a.type === 'VIRAL')) {
      await sendViralNotification(alert);
    }
  }
});
```

---

## 📡 API Endpoints

```typescript
// app/api/social/analytics/route.ts

export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  
  const url = new URL(request.url);
  const period = url.searchParams.get('period') || '7d';
  
  const days = parseInt(period) || 7;
  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000);
  
  const analyticsService = new AnalyticsService();
  const analytics = await analyticsService.getUserAnalytics(
    session.user.id,
    startDate,
    endDate
  );
  
  return Response.json(analytics);
}
```

---

*Part of: [SOCIAL_CROSSPOST_ROADMAP.md](./SOCIAL_CROSSPOST_ROADMAP.md)*
