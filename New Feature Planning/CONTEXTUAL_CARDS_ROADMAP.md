# Contextual Smart Cards Feature Roadmap

> **Feature: Display relevant author information alongside posts**
>
> Show mentorship offerings, projects, job interests, and other contextual information alongside user posts.

---

## 📋 Table of Contents

1. [Feature Overview](#feature-overview)
2. [Use Cases](#use-cases)
3. [Architecture Design](#architecture-design)
4. [Database Schema](#database-schema)
5. [Phase 1: Author Profile Cards](#phase-1-author-profile-cards)
6. [Phase 2: Dynamic Card System](#phase-2-dynamic-card-system)
7. [Phase 3: AI-Powered Recommendations](#phase-3-ai-powered-recommendations)
8. [UI Components](#ui-components)
9. [Implementation Timeline](#implementation-timeline)

---

## 🎯 Feature Overview

### What We're Building

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        POST VIEW PAGE                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌───────────────────────────────────┐  ┌─────────────────────────────────┐│
│  │                                   │  │   📇 CONTEXTUAL CARDS           ││
│  │                                   │  │                                 ││
│  │                                   │  │  ┌─────────────────────────┐   ││
│  │                                   │  │  │ 👨‍🏫 MENTOR AVAILABLE     │   ││
│  │                                   │  │  │ Book 1-on-1 session     │   ││
│  │       POST CONTENT                │  │  │ ₹2,000/hour            │   ││
│  │                                   │  │  │ [Book Now]              │   ││
│  │       Written by the author       │  │  └─────────────────────────┘   ││
│  │                                   │  │                                 ││
│  │                                   │  │  ┌─────────────────────────┐   ││
│  │                                   │  │  │ 🚀 FEATURED PROJECT     │   ││
│  │                                   │  │  │ Open Source AI Tool     │   ││
│  │                                   │  │  │ Looking for contributors│   ││
│  │                                   │  │  │ [View Project]          │   ││
│  │                                   │  │  └─────────────────────────┘   ││
│  │                                   │  │                                 ││
│  │                                   │  │  ┌─────────────────────────┐   ││
│  │                                   │  │  │ 💼 OPEN TO WORK         │   ││
│  │                                   │  │  │ Senior Engineer roles   │   ││
│  │                                   │  │  │ Remote preferred        │   ││
│  │                                   │  │  │ [View Profile]          │   ││
│  └───────────────────────────────────┘  │  └─────────────────────────┘   ││
│                                         └─────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────────┘
```

### Core Value Proposition

| Stakeholder | Benefit |
|-------------|---------|
| **Post Author** | Monetize expertise, showcase work, find opportunities |
| **Reader** | Discover services, projects, and connect with author |
| **Platform** | Increased engagement, revenue from bookings |

---

## 🎯 Use Cases

### Use Case Matrix

| Card Type | Trigger | Display Condition | CTA |
|-----------|---------|-------------------|-----|
| **Mentor Card** | User has mentor profile | If accepting bookings | "Book Session" |
| **Project Card** | User has active projects | If project is public | "View Project" |
| **Job Seeker Card** | User is open to work | If enabled by user | "View Profile" |
| **Hire Me Card** | User is freelancer | If accepting clients | "Contact" |
| **Newsletter Card** | User has newsletter | Always for authors | "Subscribe" |
| **Course Card** | User sells courses | If courses available | "Enroll Now" |
| **Event Card** | User has upcoming events | If event is upcoming | "Register" |
| **Donation Card** | User accepts tips | If enabled | "Support" |

### User Stories

```
AS A mentor,
I WANT my mentorship offering to appear alongside my posts,
SO THAT readers can easily book sessions with me.

AS A project maintainer,
I WANT to showcase my projects to post readers,
SO THAT I can attract contributors or users.

AS A job seeker,
I WANT to subtly indicate I'm open to work,
SO THAT potential employers can discover me.

AS A reader,
I WANT to see relevant information about the author,
SO THAT I can connect, learn, or collaborate.
```

---

## 🏗️ Architecture Design

### System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       CONTEXTUAL CARDS SYSTEM                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  POST VIEW REQUEST                                                          │
│        │                                                                    │
│        ▼                                                                    │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                     CARD RESOLVER SERVICE                                ││
│  │                                                                          ││
│  │  1. Fetch author profile                                                ││
│  │  2. Query enabled card types                                            ││
│  │  3. Fetch card data (mentor, projects, jobs)                           ││
│  │  4. Apply visibility rules                                              ││
│  │  5. Rank cards by relevance                                             ││
│  │  6. Return top N cards                                                  ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│        │                                                                    │
│        ▼                                                                    │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                        CARD PROVIDERS                                    ││
│  │                                                                          ││
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐           ││
│  │  │  Mentor    │ │  Project   │ │   Job      │ │   Event    │           ││
│  │  │  Provider  │ │  Provider  │ │  Provider  │ │  Provider  │           ││
│  │  └────────────┘ └────────────┘ └────────────┘ └────────────┘           ││
│  │                                                                          ││
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐           ││
│  │  │ Newsletter │ │   Course   │ │  Donation  │ │   Hire     │           ││
│  │  │  Provider  │ │  Provider  │ │  Provider  │ │  Provider  │           ││
│  │  └────────────┘ └────────────┘ └────────────┘ └────────────┘           ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│        │                                                                    │
│        ▼                                                                    │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                      RENDERED CARD COMPONENTS                            ││
│  │                                                                          ││
│  │  <MentorCard />  <ProjectCard />  <JobCard />  <EventCard />           ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Provider Pattern

```typescript
// lib/cards/types.ts

export interface ContextualCard {
  id: string;
  type: CardType;
  priority: number;        // Higher = more important
  title: string;
  subtitle: string;
  icon: string;
  ctaText: string;
  ctaAction: string;       // URL or action
  metadata: Record<string, any>;
  visibility: 'public' | 'followers' | 'subscribers';
}

export type CardType = 
  | 'mentor'
  | 'project'
  | 'job_seeker'
  | 'hire_me'
  | 'newsletter'
  | 'course'
  | 'event'
  | 'donation';

export interface CardProvider {
  type: CardType;
  isEnabled(userId: string): Promise<boolean>;
  getCard(userId: string): Promise<ContextualCard | null>;
}
```

---

## 🗄️ Database Schema

```prisma
// Add to schema.prisma

// Author card preferences
model AuthorCardSettings {
  id                  String   @id @default(cuid())
  userId              String   @unique
  user                User     @relation(fields: [userId], references: [id])
  
  // Card toggles
  showMentorCard      Boolean  @default(true)
  showProjectCard     Boolean  @default(true)
  showJobCard         Boolean  @default(false)
  showHireCard        Boolean  @default(false)
  showNewsletterCard  Boolean  @default(true)
  showEventCard       Boolean  @default(true)
  showDonationCard    Boolean  @default(false)
  
  // Card order (JSON array of card types)
  cardOrder           Json     @default("[]")
  
  // Visibility
  cardsVisibility     CardVisibility @default(PUBLIC)
  
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt
}

// Mentor profile for mentorship cards
model MentorProfile {
  id                  String   @id @default(cuid())
  userId              String   @unique
  user                User     @relation(fields: [userId], references: [id])
  
  // Profile
  title               String                 // "Product Mentor"
  tagline             String?                // "Helping PMs level up"
  expertise           String[]               // ["Product Management", "Strategy"]
  
  // Availability
  isAcceptingBookings Boolean  @default(true)
  hourlyRate          Decimal? @db.Decimal(10, 2)
  currency            String   @default("INR")
  
  // Booking settings
  sessionDurations    Int[]    @default([30, 60])  // minutes
  bookingUrl          String?                      // Calendly, etc.
  
  // Stats
  totalSessions       Int      @default(0)
  averageRating       Decimal? @db.Decimal(3, 2)
  
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt
}

// Projects for project cards
model Project {
  id                  String   @id @default(cuid())
  userId              String
  user                User     @relation(fields: [userId], references: [id])
  
  // Project info
  name                String
  tagline             String?
  description         String?  @db.Text
  url                 String?
  githubUrl           String?
  imageUrl            String?
  
  // Status
  status              ProjectStatus @default(ACTIVE)
  lookingFor          String[]      // ["Contributors", "Feedback", "Users"]
  
  // Visibility
  isFeatured          Boolean  @default(false)
  isPublic            Boolean  @default(true)
  
  // Stats
  stars               Int      @default(0)
  contributors        Int      @default(0)
  
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt
  
  @@index([userId, isFeatured])
}

// Job seeker profile
model JobSeekerProfile {
  id                  String   @id @default(cuid())
  userId              String   @unique
  user                User     @relation(fields: [userId], references: [id])
  
  // Status
  isOpenToWork        Boolean  @default(false)
  visibility          JobVisibility @default(RECRUITERS_ONLY)
  
  // Preferences
  desiredRoles        String[]       // ["Senior Engineer", "Tech Lead"]
  desiredLocations    String[]       // ["Remote", "Bangalore", "Mumbai"]
  salaryExpectation   String?        // "₹30-40 LPA"
  availableFrom       DateTime?
  
  // Experience
  yearsOfExperience   Int?
  currentCompany      String?
  currentRole         String?
  
  // Contact preference
  contactEmail        String?
  linkedInUrl         String?
  resumeUrl           String?
  
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt
}

// Freelancer/Hire profile
model FreelancerProfile {
  id                  String   @id @default(cuid())
  userId              String   @unique
  user                User     @relation(fields: [userId], references: [id])
  
  // Status
  isAvailable         Boolean  @default(true)
  
  // Services
  services            String[]       // ["Consulting", "Development", "Design"]
  hourlyRate          Decimal? @db.Decimal(10, 2)
  currency            String   @default("INR")
  
  // Portfolio
  portfolioUrl        String?
  
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt
}

// Events for event cards
model AuthorEvent {
  id                  String   @id @default(cuid())
  userId              String
  user                User     @relation(fields: [userId], references: [id])
  
  // Event info
  title               String
  description         String?  @db.Text
  eventType           EventType
  
  // Timing
  startDate           DateTime
  endDate             DateTime?
  timezone            String   @default("Asia/Kolkata")
  
  // Location
  isOnline            Boolean  @default(true)
  location            String?
  meetingUrl          String?
  
  // Registration
  registrationUrl     String?
  maxAttendees        Int?
  currentAttendees    Int      @default(0)
  
  // Visibility
  isPublic            Boolean  @default(true)
  
  createdAt           DateTime @default(now())
  updatedAt           DateTime @updatedAt
  
  @@index([userId, startDate])
}

// Enums
enum CardVisibility {
  PUBLIC
  FOLLOWERS
  SUBSCRIBERS
}

enum ProjectStatus {
  ACTIVE
  COMPLETED
  ARCHIVED
  PAUSED
}

enum JobVisibility {
  PUBLIC
  FOLLOWERS_ONLY
  RECRUITERS_ONLY
  HIDDEN
}

enum EventType {
  WEBINAR
  WORKSHOP
  MEETUP
  CONFERENCE
  AMA
  LIVESTREAM
}
```

---

## 📋 Phase 1: Author Profile Cards (Week 1-2)

### 1.1 Basic Card Infrastructure

```typescript
// lib/cards/card-resolver.ts

import { CardProvider } from './types';
import { MentorCardProvider } from './providers/mentor';
import { ProjectCardProvider } from './providers/project';
import { JobCardProvider } from './providers/job';
import { NewsletterCardProvider } from './providers/newsletter';

export class CardResolver {
  private providers: CardProvider[] = [
    new MentorCardProvider(),
    new ProjectCardProvider(),
    new JobCardProvider(),
    new NewsletterCardProvider(),
  ];
  
  async getCardsForAuthor(
    authorId: string,
    viewerId?: string,
    limit: number = 3
  ): Promise<ContextualCard[]> {
    // Get author settings
    const settings = await prisma.authorCardSettings.findUnique({
      where: { userId: authorId },
    });
    
    // Collect enabled cards
    const cards: ContextualCard[] = [];
    
    for (const provider of this.providers) {
      // Check if card type is enabled
      if (!this.isCardTypeEnabled(provider.type, settings)) {
        continue;
      }
      
      // Check if provider has data
      const isEnabled = await provider.isEnabled(authorId);
      if (!isEnabled) continue;
      
      // Get card data
      const card = await provider.getCard(authorId);
      if (card) {
        // Check visibility
        if (this.canViewCard(card, viewerId, authorId)) {
          cards.push(card);
        }
      }
    }
    
    // Sort by priority and user-defined order
    const orderedCards = this.sortCards(cards, settings?.cardOrder);
    
    return orderedCards.slice(0, limit);
  }
  
  private isCardTypeEnabled(
    type: CardType,
    settings: AuthorCardSettings | null
  ): boolean {
    if (!settings) return true; // Default to enabled
    
    const mapping: Record<CardType, keyof AuthorCardSettings> = {
      mentor: 'showMentorCard',
      project: 'showProjectCard',
      job_seeker: 'showJobCard',
      hire_me: 'showHireCard',
      newsletter: 'showNewsletterCard',
      event: 'showEventCard',
      donation: 'showDonationCard',
      course: 'showNewsletterCard', // Fallback
    };
    
    return settings[mapping[type]] as boolean ?? true;
  }
  
  private canViewCard(
    card: ContextualCard,
    viewerId: string | undefined,
    authorId: string
  ): boolean {
    if (card.visibility === 'public') return true;
    if (!viewerId) return false;
    if (viewerId === authorId) return true;
    
    // Check follower/subscriber status
    // Implementation depends on your follower system
    return true;
  }
  
  private sortCards(
    cards: ContextualCard[],
    customOrder: CardType[] | null
  ): ContextualCard[] {
    if (customOrder && customOrder.length > 0) {
      return cards.sort((a, b) => {
        const aIndex = customOrder.indexOf(a.type);
        const bIndex = customOrder.indexOf(b.type);
        if (aIndex === -1) return 1;
        if (bIndex === -1) return -1;
        return aIndex - bIndex;
      });
    }
    
    // Default sort by priority
    return cards.sort((a, b) => b.priority - a.priority);
  }
}
```

### 1.2 Mentor Card Provider

```typescript
// lib/cards/providers/mentor.ts

export class MentorCardProvider implements CardProvider {
  type: CardType = 'mentor';
  
  async isEnabled(userId: string): Promise<boolean> {
    const profile = await prisma.mentorProfile.findUnique({
      where: { userId },
    });
    return profile?.isAcceptingBookings ?? false;
  }
  
  async getCard(userId: string): Promise<ContextualCard | null> {
    const profile = await prisma.mentorProfile.findUnique({
      where: { userId },
      include: { user: true },
    });
    
    if (!profile) return null;
    
    const formattedRate = profile.hourlyRate
      ? `${profile.currency === 'INR' ? '₹' : '$'}${profile.hourlyRate}/hour`
      : 'Free';
    
    return {
      id: `mentor-${profile.id}`,
      type: 'mentor',
      priority: 90, // High priority
      title: '👨‍🏫 Book a Mentorship Session',
      subtitle: profile.tagline || profile.title,
      icon: 'mentor',
      ctaText: 'Book Now',
      ctaAction: profile.bookingUrl || `/mentor/${profile.user.username}/book`,
      metadata: {
        expertise: profile.expertise,
        rate: formattedRate,
        rating: profile.averageRating,
        totalSessions: profile.totalSessions,
        durations: profile.sessionDurations,
      },
      visibility: 'public',
    };
  }
}
```

### 1.3 Project Card Provider

```typescript
// lib/cards/providers/project.ts

export class ProjectCardProvider implements CardProvider {
  type: CardType = 'project';
  
  async isEnabled(userId: string): Promise<boolean> {
    const count = await prisma.project.count({
      where: { userId, isPublic: true, isFeatured: true },
    });
    return count > 0;
  }
  
  async getCard(userId: string): Promise<ContextualCard | null> {
    // Get featured project
    const project = await prisma.project.findFirst({
      where: { userId, isPublic: true, isFeatured: true },
      orderBy: { updatedAt: 'desc' },
    });
    
    if (!project) return null;
    
    return {
      id: `project-${project.id}`,
      type: 'project',
      priority: 70,
      title: '🚀 ' + project.name,
      subtitle: project.tagline || 'Check out my project',
      icon: 'project',
      ctaText: 'View Project',
      ctaAction: project.url || `/project/${project.id}`,
      metadata: {
        lookingFor: project.lookingFor,
        status: project.status,
        stars: project.stars,
        githubUrl: project.githubUrl,
        imageUrl: project.imageUrl,
      },
      visibility: 'public',
    };
  }
}
```

### 1.4 Job Seeker Card Provider

```typescript
// lib/cards/providers/job.ts

export class JobCardProvider implements CardProvider {
  type: CardType = 'job_seeker';
  
  async isEnabled(userId: string): Promise<boolean> {
    const profile = await prisma.jobSeekerProfile.findUnique({
      where: { userId },
    });
    return profile?.isOpenToWork ?? false;
  }
  
  async getCard(userId: string): Promise<ContextualCard | null> {
    const profile = await prisma.jobSeekerProfile.findUnique({
      where: { userId },
      include: { user: true },
    });
    
    if (!profile || !profile.isOpenToWork) return null;
    
    // Check visibility
    if (profile.visibility === 'HIDDEN') return null;
    
    const roleText = profile.desiredRoles?.slice(0, 2).join(', ') || 'New opportunities';
    const locationText = profile.desiredLocations?.includes('Remote') 
      ? 'Remote preferred' 
      : profile.desiredLocations?.[0] || '';
    
    return {
      id: `job-${profile.id}`,
      type: 'job_seeker',
      priority: 60,
      title: '💼 Open to Work',
      subtitle: roleText,
      icon: 'job',
      ctaText: 'View Profile',
      ctaAction: `/profile/${profile.user.username}`,
      metadata: {
        locations: profile.desiredLocations,
        experience: profile.yearsOfExperience,
        availableFrom: profile.availableFrom,
        linkedInUrl: profile.linkedInUrl,
        visibility: profile.visibility,
      },
      visibility: profile.visibility === 'PUBLIC' ? 'public' : 'followers',
    };
  }
}
```

---

## 📋 Phase 2: Dynamic Card System (Week 3-4)

### 2.1 Event Card Provider

```typescript
// lib/cards/providers/event.ts

export class EventCardProvider implements CardProvider {
  type: CardType = 'event';
  
  async isEnabled(userId: string): Promise<boolean> {
    const upcomingEvent = await prisma.authorEvent.findFirst({
      where: {
        userId,
        isPublic: true,
        startDate: { gte: new Date() },
      },
    });
    return !!upcomingEvent;
  }
  
  async getCard(userId: string): Promise<ContextualCard | null> {
    const event = await prisma.authorEvent.findFirst({
      where: {
        userId,
        isPublic: true,
        startDate: { gte: new Date() },
      },
      orderBy: { startDate: 'asc' },
    });
    
    if (!event) return null;
    
    const dateStr = event.startDate.toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    
    const spotsLeft = event.maxAttendees 
      ? event.maxAttendees - event.currentAttendees 
      : null;
    
    return {
      id: `event-${event.id}`,
      type: 'event',
      priority: 85, // High priority for upcoming events
      title: `📅 ${event.title}`,
      subtitle: `${dateStr} • ${event.isOnline ? 'Online' : event.location}`,
      icon: 'event',
      ctaText: spotsLeft && spotsLeft < 10 ? `Register (${spotsLeft} left)` : 'Register',
      ctaAction: event.registrationUrl || `/event/${event.id}`,
      metadata: {
        eventType: event.eventType,
        startDate: event.startDate,
        isOnline: event.isOnline,
        spotsLeft,
        attendees: event.currentAttendees,
      },
      visibility: 'public',
    };
  }
}
```

### 2.2 Hire Me / Freelancer Card

```typescript
// lib/cards/providers/hire.ts

export class HireMeCardProvider implements CardProvider {
  type: CardType = 'hire_me';
  
  async isEnabled(userId: string): Promise<boolean> {
    const profile = await prisma.freelancerProfile.findUnique({
      where: { userId },
    });
    return profile?.isAvailable ?? false;
  }
  
  async getCard(userId: string): Promise<ContextualCard | null> {
    const profile = await prisma.freelancerProfile.findUnique({
      where: { userId },
      include: { user: true },
    });
    
    if (!profile || !profile.isAvailable) return null;
    
    const services = profile.services?.slice(0, 3).join(', ') || 'Consulting';
    
    return {
      id: `hire-${profile.id}`,
      type: 'hire_me',
      priority: 65,
      title: '🤝 Available for Hire',
      subtitle: services,
      icon: 'hire',
      ctaText: 'Contact',
      ctaAction: `/profile/${profile.user.username}/hire`,
      metadata: {
        services: profile.services,
        rate: profile.hourlyRate,
        currency: profile.currency,
        portfolioUrl: profile.portfolioUrl,
      },
      visibility: 'public',
    };
  }
}
```

### 2.3 Card Settings UI

```tsx
// app/(dashboard)/settings/cards/page.tsx

'use client';

import { useState } from 'react';
import { DndContext, closestCenter } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';

const CARD_TYPES = [
  { id: 'mentor', label: 'Mentorship', icon: '👨‍🏫', description: 'Show mentorship booking card' },
  { id: 'project', label: 'Project Showcase', icon: '🚀', description: 'Feature your projects' },
  { id: 'job_seeker', label: 'Open to Work', icon: '💼', description: 'Show job seeking status' },
  { id: 'hire_me', label: 'Available for Hire', icon: '🤝', description: 'Freelance availability' },
  { id: 'event', label: 'Events', icon: '📅', description: 'Upcoming events and webinars' },
  { id: 'newsletter', label: 'Newsletter', icon: '📧', description: 'Subscribe CTA' },
  { id: 'donation', label: 'Support/Tips', icon: '☕', description: 'Accept tips and donations' },
];

export default function CardSettingsPage() {
  const [settings, setSettings] = useState({
    showMentorCard: true,
    showProjectCard: true,
    showJobCard: false,
    showHireCard: false,
    showEventCard: true,
    showNewsletterCard: true,
    showDonationCard: false,
    cardOrder: ['mentor', 'project', 'event', 'newsletter'],
  });
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Contextual Cards</h1>
        <p className="text-muted-foreground">
          Choose which cards appear alongside your posts
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Card Visibility</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {CARD_TYPES.map((card) => (
            <div key={card.id} className="flex items-center justify-between py-3 border-b last:border-0">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{card.icon}</span>
                <div>
                  <p className="font-medium">{card.label}</p>
                  <p className="text-sm text-muted-foreground">{card.description}</p>
                </div>
              </div>
              <Switch
                checked={settings[`show${card.id.charAt(0).toUpperCase() + card.id.slice(1)}Card`]}
                onCheckedChange={(checked) => 
                  setSettings(prev => ({
                    ...prev,
                    [`show${card.id.charAt(0).toUpperCase() + card.id.slice(1)}Card`]: checked
                  }))
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Card Order</CardTitle>
          <p className="text-sm text-muted-foreground">
            Drag to reorder. First card appears at top.
          </p>
        </CardHeader>
        <CardContent>
          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={settings.cardOrder} strategy={verticalListSortingStrategy}>
              {settings.cardOrder.map((cardId) => (
                <SortableCard key={cardId} id={cardId} />
              ))}
            </SortableContext>
          </DndContext>
        </CardContent>
      </Card>
      
      <Button onClick={saveSettings}>Save Changes</Button>
    </div>
  );
}
```

---

## 📋 Phase 3: AI-Powered Recommendations (Week 5-6)

### 3.1 Content-Aware Card Selection

```typescript
// lib/cards/ai-card-ranker.ts

import { AIService } from '@/lib/services/ai-provider';

export class AICardRanker {
  private aiService: AIService;
  
  constructor() {
    this.aiService = new AIService();
  }
  
  async rankCardsForPost(
    postContent: string,
    availableCards: ContextualCard[]
  ): Promise<ContextualCard[]> {
    if (availableCards.length <= 1) {
      return availableCards;
    }
    
    const prompt = `
You are ranking contextual cards to show alongside a blog post.

Post excerpt:
"${postContent.substring(0, 500)}"

Available cards:
${availableCards.map((c, i) => `${i + 1}. ${c.type}: ${c.title} - ${c.subtitle}`).join('\n')}

Rank these cards by relevance to the post content. 
Return a JSON array of card numbers in order of relevance.
Example: [2, 1, 3]

Consider:
- If post is about career advice, prioritize mentorship/job cards
- If post is about technology, prioritize project cards
- If post mentions events, prioritize event cards
`;

    const response = await this.aiService.generateContent('system', prompt);
    const ranking = JSON.parse(response);
    
    return ranking.map((i: number) => availableCards[i - 1]).filter(Boolean);
  }
}
```

### 3.2 Post-Topic Detection

```typescript
// lib/cards/topic-detector.ts

const TOPIC_CARD_MAPPING: Record<string, CardType[]> = {
  'career': ['mentor', 'job_seeker', 'hire_me'],
  'technology': ['project', 'mentor'],
  'business': ['mentor', 'hire_me', 'course'],
  'learning': ['mentor', 'course', 'event'],
  'community': ['event', 'newsletter'],
  'startup': ['project', 'hire_me', 'mentor'],
};

export async function getRecommendedCardTypes(
  postContent: string
): Promise<CardType[]> {
  // Use AI to detect topics
  const topics = await detectTopics(postContent);
  
  // Map topics to relevant card types
  const cardTypes = new Set<CardType>();
  
  for (const topic of topics) {
    const mappedCards = TOPIC_CARD_MAPPING[topic] || [];
    mappedCards.forEach(card => cardTypes.add(card));
  }
  
  return Array.from(cardTypes);
}
```

---

## 🎨 UI Components

### Contextual Card Component

```tsx
// components/cards/contextual-card.tsx

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ContextualCardProps {
  card: ContextualCard;
  className?: string;
}

export function ContextualCard({ card, className }: ContextualCardProps) {
  return (
    <Card className={cn(
      "transition-all hover:shadow-md",
      "border-l-4",
      getCardBorderColor(card.type),
      className
    )}>
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Header */}
          <div>
            <h3 className="font-semibold text-sm">{card.title}</h3>
            <p className="text-xs text-muted-foreground">{card.subtitle}</p>
          </div>
          
          {/* Metadata badges */}
          {card.metadata.expertise && (
            <div className="flex flex-wrap gap-1">
              {card.metadata.expertise.slice(0, 3).map((tag: string) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
          
          {/* Additional info */}
          {card.metadata.rate && (
            <p className="text-sm font-medium text-primary">
              {card.metadata.rate}
            </p>
          )}
          
          {/* CTA */}
          <Button 
            size="sm" 
            className="w-full"
            asChild
          >
            <a href={card.ctaAction}>{card.ctaText}</a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function getCardBorderColor(type: CardType): string {
  const colors: Record<CardType, string> = {
    mentor: 'border-l-blue-500',
    project: 'border-l-green-500',
    job_seeker: 'border-l-purple-500',
    hire_me: 'border-l-orange-500',
    event: 'border-l-pink-500',
    newsletter: 'border-l-cyan-500',
    course: 'border-l-yellow-500',
    donation: 'border-l-red-500',
  };
  return colors[type] || 'border-l-gray-500';
}
```

### Card Stack Component

```tsx
// components/cards/card-stack.tsx

'use client';

import { useQuery } from '@tanstack/react-query';
import { ContextualCard } from './contextual-card';
import { Skeleton } from '@/components/ui/skeleton';

interface CardStackProps {
  authorId: string;
  postId?: string;
  maxCards?: number;
}

export function CardStack({ authorId, postId, maxCards = 3 }: CardStackProps) {
  const { data: cards, isLoading } = useQuery({
    queryKey: ['author-cards', authorId, postId],
    queryFn: () => 
      fetch(`/api/cards/${authorId}?postId=${postId || ''}&limit=${maxCards}`)
        .then(r => r.json()),
  });
  
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(maxCards)].map((_, i) => (
          <Skeleton key={i} className="h-32 w-full rounded-lg" />
        ))}
      </div>
    );
  }
  
  if (!cards?.length) {
    return null;
  }
  
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
        About the Author
      </h4>
      {cards.map((card: ContextualCard) => (
        <ContextualCard key={card.id} card={card} />
      ))}
    </div>
  );
}
```

---

## 📅 Implementation Timeline

| Week | Phase | Deliverables |
|------|-------|--------------|
| **Week 1** | Foundation | Database schema, Card resolver service |
| **Week 2** | Core Providers | Mentor, Project, Newsletter card providers |
| **Week 3** | Additional Cards | Job seeker, Hire me, Event providers |
| **Week 4** | Settings UI | Card toggle settings, drag-to-reorder |
| **Week 5** | AI Integration | Content-aware ranking, topic detection |
| **Week 6** | Polish | UI refinements, A/B testing, analytics |

---

## 📊 Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Card CTR** | >5% | Clicks / Card impressions |
| **Mentor Bookings** | +30% | Bookings via card vs direct |
| **Project Traffic** | +50% | Visits to projects from cards |
| **User Adoption** | >60% | Authors with 1+ card enabled |

---

## 🔗 Related Documents

- [JOB_AGGREGATION_ROADMAP.md](./JOB_AGGREGATION_ROADMAP.md) - Job feature details
- [SUBMASTER_PRODUCT.md](./SUBMASTER_PRODUCT.md) - Product strategy

---

*Part of: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*
