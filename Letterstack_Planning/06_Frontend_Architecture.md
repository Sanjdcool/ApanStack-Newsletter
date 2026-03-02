# 06 — Frontend Architecture

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: Frontend Engineers, Designers, QA  
> **Status**: Complete  
> **Framework**: Next.js 15 App Router + React 19 + TypeScript 5.7.2 (strict)

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Project Structure](#2-project-structure)
3. [Routing & Layouts](#3-routing--layouts)
4. [Component Architecture](#4-component-architecture)
5. [Design System](#5-design-system)
6. [State Management](#6-state-management)
7. [Data Fetching & Caching](#7-data-fetching--caching)
8. [Form Handling & Validation](#8-form-handling--validation)
9. [Rich Text Editor](#9-rich-text-editor)
10. [Performance Optimization](#10-performance-optimization)
11. [Accessibility](#11-accessibility)
12. [Cross-References](#12-cross-references)

---

## 1. Architecture Overview

### Summary

| Dimension | Choice |
|:--|:--|
| **Framework** | Next.js 15 (App Router) |
| **React** | 19 (RSC, use, actions) |
| **Language** | TypeScript 5.7.2 (strict mode) |
| **Styling** | Tailwind CSS 3.4 + Shadcn/ui + Radix primitives |
| **State** | React Server Components (server) + useState/useEffect (client) |
| **Rich Text** | Tiptap with image, link, placeholder extensions |
| **Bundler** | Turbopack (Next.js built-in) |
| **Output** | Standalone Docker build |
| **Pages** | 57 route segments |
| **Components** | 44 (36 root + 8 ui) |

### Architecture Diagram

```mermaid
graph TD
    subgraph "Browser"
        UI[React 19 Client Components]
        RSC[React Server Components]
    end
    
    subgraph "Next.js 15 Server"
        AR[App Router]
        MW[Middleware - Auth Guard]
        RH[Route Handlers - 65 APIs]
        SC[Server Components - SSR]
    end
    
    subgraph "External"
        PG[(PostgreSQL)]
        RD[(Redis)]
        SUP[Supabase Storage]
    end
    
    UI --> AR
    RSC --> SC
    AR --> MW --> RH
    SC --> PG
    RH --> PG
    RH --> RD
    RH --> SUP
    
    style AR fill:#6366f1,color:#fff
    style MW fill:#f59e0b,color:#fff
    style RH fill:#3b82f6,color:#fff
```

### Rendering Strategy

| Route Type | Strategy | Example |
|:--|:--|:--|
| Public pages | Static (ISR) | Landing, `/explore`, public profiles |
| Dashboard | Server Components (dynamic) | `/dashboard`, `/stats` |
| Interactive | Client Components | Editor, chat, settings |
| API | Route Handlers | All `/api/*` endpoints |
| Auth gates | Middleware redirect | All `/dashboard/*` routes |

---

## 2. Project Structure

### Directory Layout

```
app/                                    # Next.js 15 App Router
├── layout.tsx                          # Root layout: providers, fonts, metadata
├── page.tsx                            # Landing page (/)
├── globals.css                         # Tailwind + custom CSS
├── error.tsx                           # Global error boundary
├── robots.ts                           # SEO robots.txt generation
├── sitemap.ts                          # SEO sitemap generation
│
├── api/                                # 65 API route handlers
│   ├── auth/                           # NextAuth + signin/signup
│   ├── posts/                          # CRUD + comments, likes, views
│   ├── campaigns/                      # Email campaign management
│   ├── chat/                           # Threads, replies, DMs
│   ├── mentorship/                     # Mentors, sessions, plans
│   ├── challenges/                     # Requests, responses, submissions
│   ├── monetize/                       # Products, orders, discounts
│   └── ...                             # 14 modules total
│
├── auth/                               # /auth/signin, /auth/signup
├── dashboard/                          # /dashboard (main workspace)
├── explore/                            # /explore (discover newsletters)
├── home/                               # /home (reader feed)
├── posts/                              # /posts/[slug] (public reader view)
├── chat/                               # /chat (community threads + DMs)
├── mentorship/                         # /mentorship (marketplace + sessions)
├── challenges/                         # /challenges (challenge board)
├── stats/                              # /stats (analytics)
├── library/                            # /library (saved posts)
├── profile/                            # /profile (settings)
├── onboarding/                         # /onboarding (new user flow)
├── u/                                  # /u/[username] (public profiles)
└── user-posts/                         # /user-posts (creator post management)

components/                             # 44 reusable components
├── auth-provider.tsx                   # NextAuth SessionProvider
├── dashboard-layout.tsx                # Sidebar + header + content
├── dashboard-sidebar.tsx               # Navigation sidebar
├── collapsed-sidebar.tsx               # Collapsed state sidebar
├── dashboard-header.tsx                # Top bar with search + profile
├── dashboard-home.tsx                  # Home dashboard widgets
├── ai-writing-assistant.tsx            # Tiptap AI integration
├── engagement-bar.tsx                  # Like/comment/restack bar
├── chat-space.tsx                      # Chat threads UI
├── chat-page-client.tsx                # Chat page container
├── connections-client.tsx              # Social connections manager
├── ...                                 # 33 more components
└── ui/                                 # 8 Shadcn/ui base components
    ├── button.tsx
    ├── input.tsx
    ├── dialog.tsx
    ├── dropdown-menu.tsx
    ├── select.tsx
    ├── tabs.tsx
    ├── textarea.tsx
    └── toast.tsx

lib/                                    # 12 utility files
├── prisma.ts                           # Prisma client singleton
├── session-cache.ts                    # getSession() helper
├── ai.ts                              # AI provider abstraction
├── supabase.ts                        # Image upload client
├── resend.ts                          # Email client
├── utils.ts                           # Common utilities
└── ...

types/                                  # TypeScript type definitions
middleware.ts                           # Auth middleware (route protection)
```

### File Count Summary

| Category | Count | Examples |
|:--|:--|:--|
| **Pages** | 57 | Layout groups, dynamic routes, catch-alls |
| **API Routes** | 65 | REST handlers across 14 modules |
| **Components** | 44 | 36 application + 8 UI primitives |
| **Lib Utilities** | 12 | Prisma, session, AI, Supabase, Resend |
| **Types** | 5+ | Shared TypeScript interfaces |

---

## 3. Routing & Layouts

### Route Hierarchy

```mermaid
graph TD
    ROOT["/ (root layout)"]
    ROOT --> LAND["/ (landing page)"]
    ROOT --> AUTH["/auth/*"]
    ROOT --> DASH["/dashboard"]
    ROOT --> HOME["/home"]
    ROOT --> EXPLORE["/explore"]
    ROOT --> POSTS["/posts/[slug]"]
    ROOT --> CHAT["/chat"]
    ROOT --> MENTOR["/mentorship/*"]
    ROOT --> CHALLENGE["/challenges/*"]
    ROOT --> STATS["/stats"]
    ROOT --> LIBRARY["/library"]
    ROOT --> PROFILE["/profile"]
    ROOT --> ONBOARD["/onboarding"]
    ROOT --> U["/u/[username]"]
    
    AUTH --> SIGNIN["/auth/signin"]
    AUTH --> SIGNUP["/auth/signup"]
    
    MENTOR --> BROWSE["/mentorship"]
    MENTOR --> MENTORPUB["/mentorship/[id]"]
    MENTOR --> SESSIONS["/mentorship/sessions"]
    MENTOR --> SESSIONID["/mentorship/sessions/[id]"]
    
    style ROOT fill:#6366f1,color:#fff
    style DASH fill:#3b82f6,color:#fff
    style AUTH fill:#ef4444,color:#fff
```

### Route Protection

| Pattern | Protection | Mechanism |
|:--|:--|:--|
| `/` | Public | No auth required |
| `/auth/*` | Public (redirect if authed) | Middleware redirect to `/dashboard` |
| `/dashboard/*` | Protected | Middleware redirect to `/auth/signin` |
| `/home`, `/explore` | Protected | Middleware check |
| `/posts/[slug]` | Public | No auth (published content) |
| `/u/[username]` | Public | Public profiles |
| `/api/public/*` | Public | No session check |
| `/api/*` (other) | Protected | `getSession()` in handler |
| `/onboarding` | Protected + gated | Redirect if `onboardingCompleted` |

### Middleware Logic

```typescript
// middleware.ts — simplified
const publicPaths = ["/", "/auth", "/posts", "/u", "/explore", "/api/public"];
const authPaths = ["/auth/signin", "/auth/signup"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("next-auth.session-token");
  
  // Redirect authed users away from auth pages
  if (authPaths.some(p => pathname.startsWith(p)) && token) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  
  // Redirect unauthed users to signin
  if (!publicPaths.some(p => pathname.startsWith(p)) && !token) {
    return NextResponse.redirect(new URL("/auth/signin", request.url));
  }
  
  return NextResponse.next();
}
```

---

## 4. Component Architecture

### Component Categories

| Category | Count | Examples | Pattern |
|:--|:--|:--|:--|
| **Layout** | 5 | DashboardLayout, Sidebar, Header | Composition |
| **Page-Level** | 12 | DashboardHome, ChatSpace, ExploreClient | Container |
| **Feature** | 15 | AIWritingAssistant, EngagementBar, MentorshipClient | Feature slice |
| **Shared** | 4 | BrandingClient, AuthProvider, ThemeProvider | Cross-cutting |
| **UI Primitives** | 8 | Button, Input, Dialog, DropdownMenu | Shadcn/ui |

### Component Dependency Graph

```mermaid
graph TD
    ROOT[RootLayout]
    ROOT --> AP[AuthProvider]
    ROOT --> TP[ThemeProvider]
    
    AP --> DL[DashboardLayout]
    DL --> DS[DashboardSidebar]
    DL --> CS[CollapsedSidebar]
    DL --> DH[DashboardHeader]
    DL --> CONTENT[Page Content]
    
    CONTENT --> HOME[DashboardHome]
    CONTENT --> CHAT[ChatSpace]
    CONTENT --> EDITOR[PostEditor]
    CONTENT --> STATS[StatsDashboard]
    
    HOME --> AP2[ActivityPanel]
    HOME --> EB[EngagementBar]
    
    EDITOR --> AI[AIWritingAssistant]
    EDITOR --> TIPTAP[Tiptap Editor]
    
    CHAT --> CPC[ChatPageClient]
    
    style ROOT fill:#6366f1,color:#fff
    style DL fill:#3b82f6,color:#fff
    style AP fill:#f59e0b,color:#fff
```

### Server vs Client Components

| Component | Type | Reason |
|:--|:--|:--|
| `layout.tsx` | Server | Static shell, no interactivity |
| `page.tsx` (most) | Server | Data fetching at route level |
| `DashboardLayout` | Client (`"use client"`) | Sidebar toggle state |
| `DashboardSidebar` | Client | Interactive navigation, collapse |
| `ChatSpace` | Client | Real-time messages, WebSocket |
| `AIWritingAssistant` | Client | Editor integration, API calls |
| `EngagementBar` | Client | Like/comment click handlers |
| `AuthProvider` | Client | SessionProvider wrapper |

### Component Naming Convention

| Pattern | Example | Usage |
|:--|:--|:--|
| `*-client.tsx` | `chat-page-client.tsx` | Client component for a page |
| `*-provider.tsx` | `auth-provider.tsx` | Context provider wrapper |
| `ui/*.tsx` | `ui/button.tsx` | Shadcn/ui base components |
| `kebab-case.tsx` | `dashboard-home.tsx` | All component files |

---

## 5. Design System

### Technology Stack

| Layer | Tool | Purpose |
|:--|:--|:--|
| **CSS Framework** | Tailwind CSS 3.4 | Utility-first styling |
| **Component Library** | Shadcn/ui | Pre-built accessible components |
| **Primitives** | Radix UI | Headless accessible primitives |
| **Icons** | Lucide React | Consistent icon set |
| **Theme** | CSS Variables + `next-themes` | Dark/light mode |

### Design Tokens

```css
/* globals.css — CSS custom properties */
:root {
  --background: 0 0% 100%;
  --foreground: 0 0% 3.9%;
  --primary: 0 0% 9%;
  --primary-foreground: 0 0% 98%;
  --secondary: 0 0% 96.1%;
  --muted: 0 0% 96.1%;
  --accent: 0 0% 96.1%;
  --destructive: 0 84.2% 60.2%;
  --border: 0 0% 89.8%;
  --ring: 0 0% 3.9%;
  --radius: 0.5rem;
}

.dark {
  --background: 0 0% 3.9%;
  --foreground: 0 0% 98%;
  /* ... inverted tokens */
}
```

### Tailwind Configuration

```typescript
// tailwind.config.ts
const config: Config = {
  darkMode: ["class"],
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
      },
      borderRadius: { lg: "var(--radius)", md: "calc(var(--radius) - 2px)", sm: "calc(var(--radius) - 4px)" },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
```

### Component Library (Shadcn/ui)

| Component | File | Usage |
|:--|:--|:--|
| `Button` | `ui/button.tsx` | CTAs, form submits, actions |
| `Input` | `ui/input.tsx` | Text inputs, search fields |
| `Textarea` | `ui/textarea.tsx` | Multi-line inputs |
| `Dialog` | `ui/dialog.tsx` | Modals, confirmations |
| `DropdownMenu` | `ui/dropdown-menu.tsx` | Action menus |
| `Select` | `ui/select.tsx` | Dropdown selections |
| `Tabs` | `ui/tabs.tsx` | Content tabs |
| `Toast` | `ui/toast.tsx` | Notifications (Sonner) |

---

## 6. State Management

### State Strategy

| State Type | Solution | Scope |
|:--|:--|:--|
| **Server state** | Server Components + fetch | Page-level data |
| **Auth state** | NextAuth `useSession()` | Global |
| **UI state** | `useState` / `useReducer` | Component-local |
| **Form state** | React state + controlled inputs | Form scope |
| **URL state** | `useSearchParams()` | Filter/sort persistence |
| **Theme** | `next-themes` | Global (localStorage) |

### No Global State Library Needed

The project uses Server Components for most data fetching, which eliminates the need for client-side global state management (no Redux, Zustand, or Jotai):

```mermaid
graph LR
    subgraph "Server (Zero JS Bundle)"
        RSC[Server Component] --> PRISMA[Prisma Query]
        PRISMA --> DB[(PostgreSQL)]
    end
    
    subgraph "Client (Interactive)"
        CC[Client Component] --> STATE[useState]
        CC --> FETCH[fetch /api/*]
    end
    
    RSC --> |props| CC
    
    style RSC fill:#22c55e,color:#fff
    style CC fill:#3b82f6,color:#fff
```

### Data Flow Pattern

1. **Server Component** fetches data via Prisma (no client JS)
2. Passes **serialized props** to Client Components
3. Client Components use **local state** for interactivity
4. **API calls** (`fetch`) for mutations (POST/PUT/DELETE)
5. **Router refresh** (`router.refresh()`) to re-fetch server data after mutations

---

## 7. Data Fetching & Caching

### Fetching Patterns

| Pattern | Usage | Example |
|:--|:--|:--|
| **Server Component fetch** | Page-level data loading | Dashboard stats, post lists |
| **Prisma in RSC** | Direct database queries in server components | User profile, publication data |
| **Client-side fetch** | Interactive mutations + polling | Like/unlike, send message |
| **SWR/polling** | Real-time-ish updates | Chat messages, notifications |

### Server Component Data Loading

```typescript
// app/dashboard/page.tsx — Server Component
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";

export default async function DashboardPage() {
  const session = await getSession();
  
  const publication = await prisma.publication.findFirst({
    where: { userId: session.user.id },
    include: {
      _count: { select: { posts: true, subscribers: true } }
    }
  });
  
  return <DashboardHome publication={publication} />;
}
```

### Client-Side Mutation Pattern

```typescript
// components/engagement-bar.tsx
"use client";

async function handleLike(postId: string) {
  const res = await fetch(`/api/posts/${postId}/like`, { method: "POST" });
  if (res.ok) {
    setLiked(true);
    setLikeCount(prev => prev + 1);
  }
}
```

### Caching Strategy

| Layer | Mechanism | TTL | Invalidation |
|:--|:--|:--|:--|
| **Next.js** | `fetch` cache + revalidation | Per-route | `revalidatePath()` / `revalidateTag()` |
| **Session** | In-memory session cache | Request scope | Per-request |
| **Redis** (future) | Server-side cache | 5-60 min | Key expiry / manual invalidate |
| **Browser** | `Cache-Control` headers | Static assets: 1yr | Hash-based filenames |

---

## 8. Form Handling & Validation

### Form Pattern

All forms use controlled React components with inline validation:

```typescript
"use client";

export function CreatePostForm() {
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content }),
    });
    
    if (!res.ok) {
      const data = await res.json();
      setError(data.error);
    } else {
      router.push("/dashboard");
    }
    setLoading(false);
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <Input value={title} onChange={e => setTitle(e.target.value)} />
      {error && <p className="text-red-500">{error}</p>}
      <Button type="submit" disabled={loading}>
        {loading ? "Creating..." : "Create Post"}
      </Button>
    </form>
  );
}
```

### Validation Approach

| Layer | Tool | Validates |
|:--|:--|:--|
| **Client** | HTML5 `required`, `maxLength` | Basic field presence |
| **API Route** | Manual checks + Prisma constraints | Business rules, authorization |
| **Database** | Prisma schema + PostgreSQL constraints | Data integrity |

---

## 9. Rich Text Editor

### Tiptap Architecture

| Feature | Extension | Purpose |
|:--|:--|:--|
| **Base** | `@tiptap/starter-kit` | Headings, bold, italic, lists, code blocks |
| **Images** | `@tiptap/extension-image` | Inline images (uploaded to Supabase) |
| **Links** | `@tiptap/extension-link` | Hyperlinks with preview |
| **Placeholder** | `@tiptap/extension-placeholder` | Ghost text prompts |
| **AI** | Custom extension | Writing assistant integration |

### Editor Component Structure

```mermaid
graph TD
    PE[PostEditor] --> TB[Toolbar]
    PE --> TE[TiptapEditor]
    PE --> AI[AIWritingAssistant]
    PE --> META[PostMetadata]
    
    TB --> |format commands| TE
    AI --> |insert/replace| TE
    TE --> |content JSON| PE
    PE --> |save| API[POST /api/posts]
    
    style PE fill:#6366f1,color:#fff
    style TE fill:#3b82f6,color:#fff
    style AI fill:#f59e0b,color:#fff
```

### Content Storage

| Format | Storage | Usage |
|:--|:--|:--|
| **JSON** | `contentJson` (Prisma `Json?`) | Tiptap document tree (editing) |
| **HTML** | `contentHtml` (`@db.Text`) | Rendered output (reading, email) |
| **Plain text** | `contentText` (`@db.Text`) | Search indexing, summaries |

---

## 10. Performance Optimization

### Performance Budget

| Metric | Target | Measured On |
|:--|:--|:--|
| **FCP** (First Contentful Paint) | < 1.5s | Desktop / Mobile |
| **LCP** (Largest Contentful Paint) | < 2.5s | Desktop / Mobile |
| **TTI** (Time to Interactive) | < 3.0s | Desktop |
| **CLS** (Cumulative Layout Shift) | < 0.1 | All |
| **JS Bundle** | < 200KB (first load) | gzip |

### Optimization Techniques

| Technique | Implementation | Impact |
|:--|:--|:--|
| **Server Components** | Default rendering mode | Zero JS for static content |
| **Dynamic Imports** | `next/dynamic` for Tiptap, charts | Reduced initial bundle |
| **Image Optimization** | `next/image` with Supabase CDN | Automatic WebP/AVIF |
| **Standalone Output** | `output: "standalone"` in config | Minimal Docker image |
| **Font Optimization** | `next/font/google` | No CLS from font loading |
| **CSS** | Tailwind JIT purge | Only used classes shipped |
| **Turbopack** | Dev server bundler | 10x faster HMR |

### Bundle Analysis

| Module | Size (gzip) | Strategy |
|:--|:--|:--|
| **React + React DOM** | ~45KB | Shared across all pages |
| **Tiptap** | ~80KB | Dynamic import (editor pages only) |
| **Shadcn/ui** | ~15KB | Tree-shaken per component |
| **Lucide Icons** | ~5KB | Individual imports only |
| **Application Code** | ~50KB | Route-based code splitting |

---

## 11. Accessibility

### Accessibility Standards

| Standard | Level | Implementation |
|:--|:--|:--|
| **WCAG 2.1** | AA | Color contrast, keyboard nav, ARIA |
| **Keyboard Navigation** | Full | All interactive elements focusable |
| **Screen Reader** | Supported | Semantic HTML + ARIA labels |
| **Focus Management** | Implemented | Modal focus trap, route focus |

### Radix UI Accessibility

All Shadcn/ui components are built on Radix primitives, which provide:
- Proper ARIA attributes
- Keyboard interaction patterns
- Focus management
- Screen reader announcements

### Semantic HTML

| Element | Usage | ARIA Enhancement |
|:--|:--|:--|
| `<nav>` | Sidebar, header nav | `aria-label="Main navigation"` |
| `<main>` | Page content area | Implicit landmark |
| `<article>` | Post content, cards | Implicit landmark |
| `<dialog>` | Radix Dialog | `aria-modal="true"` |
| `<button>` | All clickable elements | `aria-label` when icon-only |
| `<form>` | All forms | `aria-describedby` for errors |

---

## 12. Cross-References

| Document | Relevance |
|:--|:--|
| **03 System Architecture** | C4 component diagrams, module dependencies |
| **05 API Design** | All 65 API endpoints the frontend consumes |
| **08 Security Architecture** | Auth flows, RBAC, middleware protection |
| **09 Integration Architecture** | Supabase upload, Resend, payment SDKs |
| **10 Testing Strategy** | E2E tests with Playwright |
| **13 Technical Flow Diagrams** | Sequence diagrams for key user flows |
| **15 NFR & SLA Targets** | Performance budgets, Core Web Vitals |

---

*Generated: 2026-02-24 | Letterstack v0.1.0 | Next.js 15 + React 19 + TypeScript + Tailwind CSS*
