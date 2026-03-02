# 05 — API Design Document

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: Engineering, Frontend, QA, Integration Partners  
> **Status**: Complete  
> **Framework**: REST + Next.js App Router Route Handlers

---

## Table of Contents

1. [API Overview](#1-api-overview)
2. [Architecture & Conventions](#2-architecture--conventions)
3. [Authentication & Authorization](#3-authentication--authorization)
4. [Error Handling](#4-error-handling)
5. [Route Catalog — 65 Routes, 122 Handlers](#5-route-catalog)
6. [Request/Response Patterns](#6-requestresponse-patterns)
7. [Rate Limiting](#7-rate-limiting)
8. [File Upload Endpoints](#8-file-upload-endpoints)
9. [Pagination Patterns](#9-pagination-patterns)
10. [API Versioning Strategy](#10-api-versioning-strategy)
11. [Cross-References](#11-cross-references)

---

## 1. API Overview

### Summary Statistics

| Metric | Count |
|:--|:--|
| **Total Route Files** | 65 |
| **Total HTTP Handlers** | 122 |
| **API Modules** | 14 |
| **Public (No Auth)** | 4 endpoints |
| **Protected (Auth Required)** | 127 endpoints |
| **Rate-Limited** | 4+ endpoints |
| **File Upload** | 2 endpoints |

### Module Distribution

| Module | Routes | Handlers | Domain |
|:--|:--|:--|:--|
| Auth | 3 | 5 | Identity |
| AI | 1 | 2 | AI Writing |
| Branding | 1 | 2 | Customization |
| Campaigns | 5 | 8 | Email Marketing |
| Cards | 1 | 2 | Profile Widgets |
| Challenges | 9 | 18 | Career Challenges |
| Chat | 7 | 16 | Community |
| Health | 1 | 1 | Operations |
| Mentorship | 12 | 30 | Mentorship |
| Monetize | 3 | 5 | Commerce |
| Notifications | 1 | 2 | Alerts |
| Posts | 7 | 14 | Content |
| Public | 2 | 2 | Reader |
| Publications | 1 | 2 | Management |
| Search | 1 | 1 | Discovery |
| Settings | 1 | 2 | Configuration |
| Subscribe | 1 | 1 | Growth |
| Subscribers | 3 | 4 | Audience |
| Users | 3 | 4 | Social |
| Verify Email | 1 | 1 | Verification |

---

## 2. Architecture & Conventions

### 2.1 Next.js App Router Pattern

All APIs use Next.js 15 Route Handlers in the `app/api/` directory:

```
app/api/
├── auth/
│   ├── [...nextauth]/route.ts    → NextAuth catch-all
│   ├── signin/route.ts           → POST
│   └── signup/route.ts           → POST
├── posts/
│   ├── route.ts                  → GET, POST
│   ├── [id]/
│   │   ├── route.ts             → GET, PATCH, DELETE
│   │   ├── comments/route.ts    → GET, POST
│   │   ├── like/route.ts        → POST, GET
│   │   ├── report/route.ts      → POST
│   │   └── restack/route.ts     → POST, GET
│   ├── import/route.ts           → POST
│   └── view/route.ts             → POST
└── ...
```

### 2.2 Standard Route Handler Structure

```typescript
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");

  const data = await prisma.post.findMany({
    where: { publication: { userId: session.user.id } },
    orderBy: { createdAt: "desc" },
    take: 20,
    skip: (page - 1) * 20,
  });

  return NextResponse.json(data);
}
```

### 2.3 URL Conventions

| Pattern | Convention | Example |
|:--|:--|:--|
| Collection | `GET /api/{resource}` | `GET /api/posts` |
| Create | `POST /api/{resource}` | `POST /api/posts` |
| Single Item | `GET /api/{resource}/[id]` | `GET /api/posts/abc123` |
| Update | `PATCH/PUT /api/{resource}/[id]` | `PATCH /api/posts/abc123` |
| Delete | `DELETE /api/{resource}/[id]` | `DELETE /api/posts/abc123` |
| Sub-resource | `GET /api/{resource}/[id]/{sub}` | `GET /api/posts/abc123/comments` |
| Action | `POST /api/{resource}/{action}` | `POST /api/campaigns/send` |
| Toggle | `POST /api/{resource}/{toggle}` | `POST /api/mentorship/toggle` |

### 2.4 HTTP Method Usage

| Method | Usage | Idempotent |
|:--|:--|:--|
| **GET** | Read data, list resources | Yes |
| **POST** | Create resource, trigger action | No |
| **PUT** | Full replacement update | Yes |
| **PATCH** | Partial update | Yes |
| **DELETE** | Remove resource | Yes |

---

## 3. Authentication & Authorization

### 3.1 Auth Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant M as Middleware
    participant R as Route Handler
    participant S as Session Cache
    participant DB as Database

    C->>M: Request /api/posts
    M->>M: Check path against matcher
    M-->>C: Redirect if /dashboard/* without session
    C->>R: Request reaches handler
    R->>S: getSession()
    S->>DB: Validate JWT + fetch user
    S-->>R: Session { user: { id, email } }
    R->>R: Authorization check
    R->>DB: Prisma query
    R-->>C: JSON response
```

### 3.2 Auth Patterns

| Pattern | Implementation | Used By |
|:--|:--|:--|
| **Session check** | `getSession()` from `@/lib/session-cache` | All protected routes |
| **Ownership check** | `where: { userId: session.user.id }` | CRUD operations |
| **Publication scope** | `where: { publication: { userId } }` | Post, subscriber, campaign routes |
| **Public access** | No session check | `/api/public/*`, `/api/subscribe`, `/api/verify-email`, `/api/health` |

### 3.3 Authorization Matrix

| Operation | Requires | Additional Check |
|:--|:--|:--|
| Read own data | Authenticated session | User ID match |
| Read public data | None | Published status check |
| Create resource | Authenticated session | Publication ownership |
| Update resource | Authenticated session | Creator/owner check |
| Delete resource | Authenticated session | Creator/owner check |
| Admin actions | Authenticated session | Publication admin check |
| Challenge review | Authenticated session | Challenge creator check |
| Mentor operations | Authenticated session | MentorProfile exists |

---

## 4. Error Handling

### 4.1 Standard Error Response

```typescript
// Consistent error format
return NextResponse.json(
  { error: "Human-readable error message" },
  { status: 400 }
);
```

### 4.2 HTTP Status Codes

| Code | Usage | Example |
|:--|:--|:--|
| **200** | Success | Data returned successfully |
| **201** | Created | New resource created |
| **400** | Bad Request | Missing required fields, validation failure |
| **401** | Unauthorized | No session / expired token |
| **403** | Forbidden | Not resource owner |
| **404** | Not Found | Resource doesn't exist |
| **405** | Method Not Allowed | Wrong HTTP method |
| **429** | Too Many Requests | Rate limit exceeded |
| **500** | Server Error | Unhandled exception |

### 4.3 Error Handling Pattern

```typescript
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    // Validate with Zod or manual checks

    const result = await prisma.post.create({ data: { ... } });
    return NextResponse.json(result, { status: 201 });

  } catch (error) {
    console.error("[API_NAME]", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
```

---

## 5. Route Catalog

### 5.1 Auth Module (3 routes, 5 handlers)

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| GET, POST | `/api/auth/[...nextauth]` | NextAuth OAuth flow (Google, GitHub, session) | Public |
| POST | `/api/auth/signin` | Credentials email/password sign-in | Public |
| POST | `/api/auth/signup` | New user registration (email, name, password) | Public |

### 5.2 AI Module (1 route, 2 handlers)

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| POST | `/api/ai` | AI writing assistant (rewrite, summarize, expand, etc.) | Required |
| GET | `/api/ai` | Check AI configuration status and active provider | Required |

### 5.3 Branding Module (1 route, 2 handlers)

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| GET | `/api/branding` | Fetch publication branding (logo, colors, fonts, domain) | Required |
| PUT | `/api/branding` | Update publication branding settings | Required |

### 5.4 Campaigns Module (5 routes, 8 handlers)

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| GET | `/api/campaigns` | List all email campaigns for publication | Required |
| POST | `/api/campaigns` | Create a new email campaign | Required |
| GET | `/api/campaigns/[id]` | Fetch single campaign by ID | Required |
| DELETE | `/api/campaigns/[id]` | Delete a campaign | Required |
| POST | `/api/campaigns/schedule` | Schedule campaign for later sending | Required |
| DELETE | `/api/campaigns/schedule` | Cancel a scheduled send | Required |
| POST | `/api/campaigns/send` | Send campaign to all active subscribers | Required |
| POST | `/api/campaigns/test` | Send test email to logged-in user | Required |

### 5.5 Cards Module (1 route, 2 handlers)

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| GET | `/api/cards` | Fetch contextual cards for user profile | Required |
| POST | `/api/cards` | Create a new contextual card (free/pro limits) | Required |

### 5.6 Challenges Module (9 routes, 18 handlers)

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| GET | `/api/challenges` | List challenges with filters (category, difficulty, role) | Required |
| POST | `/api/challenges` | Create a new challenge | Required |
| GET | `/api/challenges/[id]` | Get single challenge details | Required |
| PATCH | `/api/challenges/[id]` | Update a challenge | Required |
| DELETE | `/api/challenges/[id]` | Delete a challenge | Required |
| GET | `/api/challenges/[id]/submissions` | Get submissions for a challenge | Required |
| POST | `/api/challenges/[id]/submissions` | Submit solution to a challenge | Required |
| GET | `/api/challenges/submissions` | Get user's own submissions | Required |
| PATCH | `/api/challenges/submissions/[id]` | Review/judge a submission (creator) | Required |
| DELETE | `/api/challenges/submissions/[id]` | Delete a submission | Required |
| GET | `/api/challenges/requests` | List "Challenge Me" requests | Required |
| POST | `/api/challenges/requests` | Create a new challenge request | Required |
| GET | `/api/challenges/requests/[id]` | Get single challenge request | Required |
| PATCH | `/api/challenges/requests/[id]` | Update a challenge request | Required |
| DELETE | `/api/challenges/requests/[id]` | Delete a challenge request | Required |
| POST | `/api/challenges/requests/[id]/respond` | Respond to a challenge request | Required |
| PATCH | `/api/challenges/requests/[id]/respond` | Update a response | Required |

### 5.7 Chat Module (7 routes, 16 handlers)

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| GET | `/api/chat/threads` | Fetch threads for a publication | Required |
| POST | `/api/chat/threads` | Create a new thread | Required |
| GET | `/api/chat/threads/[id]` | Get single thread with replies | Required |
| PATCH | `/api/chat/threads/[id]` | Edit a thread | Required |
| DELETE | `/api/chat/threads/[id]` | Delete a thread | Required |
| GET | `/api/chat/replies` | List replies | Required |
| POST | `/api/chat/replies` | Create a reply (to thread or reply) | Required |
| PATCH | `/api/chat/replies/[id]` | Edit a reply | Required |
| DELETE | `/api/chat/replies/[id]` | Soft-delete a reply | Required |
| GET | `/api/chat/reactions` | Get reactions for content | Required |
| POST | `/api/chat/reactions` | Add/toggle reaction (emoji) | Required |
| GET | `/api/chat/settings` | Get publication chat settings | Required |
| PATCH | `/api/chat/settings` | Update chat settings | Required |
| GET | `/api/chat/direct` | Fetch user's DM conversations | Required |
| POST | `/api/chat/direct` | Start a new DM conversation | Required |
| GET | `/api/chat/direct/[id]` | Fetch messages in a DM | Required |
| POST | `/api/chat/direct/[id]` | Send a new DM | Required |

### 5.8 Mentorship Module (12 routes, 30 handlers)

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| GET | `/api/mentorship/mentors` | List mentors (search/filter/sort) | Required |
| POST | `/api/mentorship/mentors` | Register as a mentor | Required |
| GET | `/api/mentorship/mentors/[id]` | Get mentor profile by ID | Required |
| PUT | `/api/mentorship/mentors/[id]` | Update mentor profile | Required |
| DELETE | `/api/mentorship/mentors/[id]` | Delete mentor profile | Required |
| GET | `/api/mentorship/mentee` | Get user's mentee profile | Required |
| POST | `/api/mentorship/mentee` | Create/update mentee profile | Required |
| GET | `/api/mentorship/match` | AI-powered mentor matching | Required |
| POST | `/api/mentorship/match` | Request a match | Required |
| GET | `/api/mentorship/sessions` | List user's mentorship sessions | Required |
| POST | `/api/mentorship/sessions` | Book a new 1-on-1 session | Required |
| GET | `/api/mentorship/sessions/[id]` | Get session details | Required |
| PUT | `/api/mentorship/sessions/[id]` | Update session status | Required |
| GET | `/api/mentorship/plans` | List mentorship plans | Required |
| POST | `/api/mentorship/plans` | Create a new plan | Required |
| GET | `/api/mentorship/plans/[id]` | Get plan details | Required |
| PUT | `/api/mentorship/plans/[id]` | Update a plan | Required |
| DELETE | `/api/mentorship/plans/[id]` | Delete a plan | Required |
| POST | `/api/mentorship/plans/[id]/subscribe` | Subscribe mentee to plan | Required |
| GET | `/api/mentorship/programs` | List group programs | Required |
| POST | `/api/mentorship/programs` | Create a group program | Required |
| GET | `/api/mentorship/programs/[id]` | Get program details | Required |
| PUT | `/api/mentorship/programs/[id]` | Update a program | Required |
| DELETE | `/api/mentorship/programs/[id]` | Delete a program | Required |
| POST | `/api/mentorship/programs/[id]/enroll` | Enroll in a program | Required |
| DELETE | `/api/mentorship/programs/[id]/enroll` | Withdraw enrollment | Required |
| GET | `/api/mentorship/reviews` | List mentor reviews | Required |
| POST | `/api/mentorship/reviews` | Submit a review | Required |
| GET | `/api/mentorship/reviews/[id]` | Get review details | Required |
| PUT | `/api/mentorship/reviews/[id]` | Update a review | Required |
| DELETE | `/api/mentorship/reviews/[id]` | Delete a review | Required |
| GET | `/api/mentorship/payouts` | Get payout methods + history | Required |
| POST | `/api/mentorship/payouts` | Add a payout method | Required |
| DELETE | `/api/mentorship/payouts` | Remove a payout method | Required |

### 5.9 Monetize Module (3 routes, 5 handlers)

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| GET | `/api/monetize/discounts` | List discounts for publication | Required |
| POST | `/api/monetize/discounts` | Create a new discount code | Required |
| GET | `/api/monetize/orders` | Fetch all orders for user's publication | Required |
| GET | `/api/monetize/products` | List digital products | Required |
| POST | `/api/monetize/products` | Create a new product | Required |

### 5.10 Posts Module (7 routes, 14 handlers)

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| GET | `/api/posts` | List posts for publication | Required |
| POST | `/api/posts` | Create or update a post | Required |
| GET | `/api/posts/[id]` | Get single post | Required |
| PATCH | `/api/posts/[id]` | Update a post | Required |
| DELETE | `/api/posts/[id]` | Delete a post | Required |
| GET | `/api/posts/[id]/comments` | Get post comments | Required |
| POST | `/api/posts/[id]/comments` | Add a comment | Required |
| POST | `/api/posts/[id]/like` | Like/unlike a post | Required |
| GET | `/api/posts/[id]/like` | Get like status | Required |
| POST | `/api/posts/[id]/report` | Report a post or comment | Required |
| POST | `/api/posts/[id]/restack` | Restack with optional comment | Required |
| GET | `/api/posts/[id]/restack` | Get restack status | Required |
| POST | `/api/posts/import` | Import from RSS, URL, or DOCX | Required |
| POST | `/api/posts/view` | Record a post view (by slug) | Required |

### 5.11 Public Module (2 routes, 2 handlers)

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| GET | `/api/public/homepage` | Hero post, popular posts, recent posts, stats | Public |
| GET | `/api/public/posts` | Paginated published posts for readers | Public |

### 5.12 Utility Modules (8 routes, 11 handlers)

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| GET | `/api/health` | DB connectivity check | Public |
| GET, POST | `/api/publications` | List/create publications | Required |
| GET | `/api/search` | Full-text search across posts | Required |
| GET, PUT | `/api/settings` | Get/update user + publication settings | Required |
| POST | `/api/subscribe` | Public newsletter subscription | Public |
| GET | `/api/verify-email` | Verify subscriber email via token | Public |
| GET, POST | `/api/notifications` | Get/mark notifications (stub) | Required |

### 5.13 Subscriber Module (3 routes, 4 handlers)

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| GET | `/api/subscribers` | List subscribers for publication | Required |
| POST | `/api/subscribers` | Add subscriber manually | Required |
| POST | `/api/subscribers/add` | Add single subscriber + welcome email | Required |
| POST | `/api/subscribers/import` | Bulk import from CSV | Required |

### 5.14 Users Module (3 routes, 4 handlers)

| Method | Endpoint | Purpose | Auth |
|:--|:--|:--|:--|
| POST | `/api/users/block` | Block a user | Required |
| POST | `/api/users/follow` | Follow/unfollow publication or user | Required |
| GET | `/api/users/follow` | Get follow status | Required |
| POST | `/api/users/mute` | Mute a user | Required |

---

## 6. Request/Response Patterns

### 6.1 Standard List Response

```typescript
// GET /api/posts?page=1&limit=20
{
  "posts": [
    { "id": "clx...", "title": "...", "status": "PUBLISHED", ... }
  ],
  "total": 142,
  "page": 1,
  "totalPages": 8
}
```

### 6.2 Standard Create Request

```typescript
// POST /api/posts
// Request body:
{
  "title": "My Newsletter Post",
  "subtitle": "An intro to the topic",
  "contentJson": { /* Tiptap JSON */ },
  "contentHtml": "<p>...</p>",
  "status": "DRAFT",
  "tags": ["technology", "ai"]
}

// Response (201 Created):
{
  "id": "clx...",
  "title": "My Newsletter Post",
  "slug": "my-newsletter-post",
  "createdAt": "2025-01-01T00:00:00.000Z"
}
```

### 6.3 Standard Error Response

```typescript
// 401 Unauthorized
{ "error": "Unauthorized" }

// 400 Bad Request
{ "error": "Title is required" }

// 404 Not Found
{ "error": "Post not found" }

// 500 Internal Server Error
{ "error": "Internal server error" }
```

### 6.4 Action Endpoints

```typescript
// POST /api/campaigns/send
// Request:
{ "campaignId": "clx..." }

// Response (200):
{ "success": true, "sent": 1250, "failed": 3 }
```

### 6.5 Toggle Endpoints

```typescript
// POST /api/posts/[id]/like
// No body needed — toggles like status

// Response:
{ "liked": true, "likeCount": 42 }
```

---

## 7. Rate Limiting

### 7.1 Rate-Limited Endpoints

| Endpoint | Limit | Window | Method |
|:--|:--|:--|:--|
| `/api/auth/signin` | 5 attempts | 15 min | IP-based |
| `/api/auth/signup` | 3 attempts | 1 hour | IP-based |
| `/api/ai` | 20 requests | 1 min | User-based |
| `/api/search` | 30 requests | 1 min | User-based |
| `/api/subscribe` | 10 requests | 1 hour | IP-based |
| `/api/campaigns/send` | 1 request | 5 min | User-based |

### 7.2 Rate Limit Headers

```http
X-RateLimit-Limit: 20
X-RateLimit-Remaining: 15
X-RateLimit-Reset: 1706140800
```

### 7.3 Rate Limit Response

```json
// 429 Too Many Requests
{ "error": "Rate limit exceeded. Try again later." }
```

---

## 8. File Upload Endpoints

### 8.1 Post Import

```
POST /api/posts/import
Content-Type: multipart/form-data

Fields:
- type: "rss" | "url" | "docx"
- file: Binary (for DOCX)
- url: String (for RSS/URL)
```

Supported formats:
| Type | Source | Parser |
|:--|:--|:--|
| RSS | Feed URL | `rss-parser` library |
| URL | Web page URL | HTML extraction |
| DOCX | Uploaded file | `mammoth` library |

### 8.2 Subscriber Import

```
POST /api/subscribers/import
Content-Type: multipart/form-data

Fields:
- file: CSV file
- Expected columns: email, name (optional), tags (optional)
```

Parser: `csv-parse` library with validation for email format.

---

## 9. Pagination Patterns

### 9.1 Offset-Based Pagination (Current)

```typescript
// Query parameters
GET /api/posts?page=1&limit=20

// Implementation
const page = parseInt(searchParams.get("page") || "1");
const limit = parseInt(searchParams.get("limit") || "20");
const skip = (page - 1) * limit;

const [data, total] = await Promise.all([
  prisma.post.findMany({ take: limit, skip }),
  prisma.post.count({ where })
]);
```

### 9.2 Response Format

```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 142,
    "totalPages": 8,
    "hasMore": true
  }
}
```

### 9.3 Cursor-Based (Feed Endpoints)

```typescript
// For infinite scroll feeds
GET /api/public/posts?cursor=clx123&limit=20

// Implementation
const posts = await prisma.post.findMany({
  take: limit + 1,
  cursor: cursor ? { id: cursor } : undefined,
  skip: cursor ? 1 : 0,
  orderBy: { publishedAt: "desc" }
});
```

---

## 10. API Versioning Strategy

### Current State

No versioning — single version deployed at `/api/*`. Acceptable for MVP/early stage.

### Future Versioning Plan

| Phase | Strategy | Implementation |
|:--|:--|:--|
| **Phase 1 (Current)** | No versioning | All routes at `/api/*` |
| **Phase 2** | Header-based | `Accept: application/vnd.letterstack.v2+json` |
| **Phase 3** | URL prefix | `/api/v2/posts` alongside `/api/posts` |

### Breaking Change Policy

1. New fields → added without version bump (backward compatible)
2. Renamed fields → both old + new returned during transition
3. Removed endpoints → deprecation header 30 days before removal
4. Schema changes → versioned migration with backward compatibility

---

## 11. Cross-References

| Document | Relation |
|:--|:--|
| [03_System_Architecture](./03_System_Architecture.md) | API patterns and middleware |
| [04_Database_Design](./04_Database_Design.md) | Models queried by each route |
| [08_Security_Architecture](./08_Security_Architecture.md) | Auth, rate limiting, input validation |
| [09_Integration_Architecture](./09_Integration_Architecture.md) | External API integrations |
| [13_Technical_Flow_Diagrams](./13_Technical_Flow_Diagrams.md) | API call sequences |

---

*End of Document 05 — API Design | Next: [06_Frontend_Architecture.md](./06_Frontend_Architecture.md)*
