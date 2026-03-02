# Explore Section with Filters and Right Sidebar

## Overview
Add an "Explore" section to the home page featuring:
- Horizontal category filter tabs (For You, Staff Picks, Technology, Business, etc.)
- Filtered post feed based on selected category
- Right sidebar with 4 sections: Recommended Users, Mentors, Projects, and Job Feed

## Proposed Changes

### Component Structure

#### [NEW] [explore-page-client.tsx](file:///d:/Interview%20Prep/GitHub/Letterstack/components/explore-page-client.tsx)
Main client component for the Explore page featuring:
- Horizontal category filter tabs at the top
- Filtered post feed in the center
- Right sidebar with 4 recommendation sections
- State management for active filter category
- Responsive layout matching Medium's design

**Category Filters:**
- For You (personalized)
- Staff Picks
- Technology
- Business
- Culture
- Arts & Illustration
- World Politics
- Finance
- Health & Fitness
- And more...

**Right Sidebar Sections:**
1. **Recommended Users** - Numbered list (1-10) with follow buttons
2. **Mentors** - Featured mentors with expertise
3. **Projects** - Active projects with status
4. **Job Feed** - Latest job postings

---

#### [NEW] [app/explore/page.tsx](file:///d:/Interview%20Prep/GitHub/Letterstack/app/explore/page.tsx)
Server component to fetch data:
- All published posts
- User's subscriptions
- Recommended users (based on activity/popularity)
- Featured mentors from MentorProfile
- Active projects from ProjectHub
- Recent job postings

---

#### [MODIFY] [reader-sidebar.tsx](file:///d:/Interview%20Prep/GitHub/Letterstack/components/reader-sidebar.tsx)
Add "Explore" navigation item to the sidebar:
```typescript
{ icon: Compass, label: "Explore", href: "/explore" }
```

---

### Database Queries

**Recommended Users:**
```typescript
// Find users with most followers/activity
const users = await prisma.user.findMany({
  where: { id: { not: currentUserId } },
  select: { id, name, email, image },
  orderBy: { /* follower count or activity */ },
  take: 10
});
```

**Featured Mentors:**
```typescript
const mentors = await prisma.mentorProfile.findMany({
  include: { user: true },
  orderBy: { createdAt: "desc" },
  take: 5
});
```

**Active Projects:**
```typescript
const projects = await prisma.projectHub.findMany({
  include: { creator: true },
  orderBy: { createdAt: "desc" },
  take: 5
});
```

**Job Postings:**
```typescript
const jobs = await prisma.job.findMany({
  orderBy: { postedAt: "desc" },
  take: 5
});
```

---

## UI Design

### Layout Structure
```
┌─────────────────────────────────────────────────────────────┐
│  [Logo]      [Search]              [Write] [🔔] [👤]        │
├──────────┬────────────────────────────┬─────────────────────┤
│ 🏠 Home  │ For You | Staff Picks ... │  Recommended        │
│ 🔍 Explore│ ────────────────────────  │  1. User 1    [+]  │
│ 📚 Library│  [Post Card 1]            │  2. User 2    [+]  │
│ 👤 Profile│  [Post Card 2]            │  3. User 3    [+]  │
│ 📝 Stories│  [Post Card 3]            │  ───────────────    │
│ 📊 Stats  │                            │  Mentors            │
│           │                            │  • Mentor 1         │
│ Following │                            │  • Mentor 2         │
│ ─────────│                            │  ───────────────    │
│ 📰 Sub 1  │                            │  Projects           │
│ 📰 Sub 2  │                            │  • Project 1        │
│           │                            │  ───────────────    │
│           │                            │  Job Feed           │
│           │                            │  🏢 Job 1           │
│           │                            │  🏢 Job 2           │
└──────────┴────────────────────────────┴─────────────────────┘
```

---

## Verification Plan

### Automated Tests
- Test category filtering logic
- Verify data fetching for all sections
- Test responsive layout

### Manual Verification
1. Navigate to `/explore` page
2. Click through different category filters
3. Verify posts are filtered correctly
4. Check right sidebar sections populate
5. Test follow/unfollow functionality
6. Click on mentors, projects, jobs to verify links