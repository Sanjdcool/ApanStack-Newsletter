# 🎨 Code Style Guide — Letterstack

> These are the rules. Every file created in every sprint must follow them.
> If you see existing code violating them, fix on touch (not proactively).

---

## File & Folder Naming

| Context | Convention | Example |
|---------|-----------|---------|
| Next.js App Router pages | `page.tsx` | `app/dashboard/analytics/page.tsx` |
| API routes | `route.ts` | `app/api/subscribers/route.ts` |
| Client components | `kebab-case.tsx` | `components/subscriber-chart.tsx` |
| Server utilities | `camelCase.ts` | `lib/emailService.ts` |
| Hooks | `useKebabCase.ts` | `hooks/useSubscriberCount.ts` |
| Types | `types/kebab-case.ts` | `types/subscriber.ts` |
| Workers | `kebab-case-worker.ts` | `lib/workers/email-campaign-worker.ts` |

---

## Component Rules

### Client vs Server Components

```tsx
// ✅ Server Component (default — no directive needed)
// app/dashboard/analytics/page.tsx
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";

export default async function AnalyticsPage() {
  const session = await getSession();
  const data = await prisma.campaign.findMany({ ... });
  return <AnalyticsClient data={data} />;
}
```

```tsx
// ✅ Client Component (only when using hooks/events/browser APIs)
// components/analytics-client.tsx
"use client";
import { useState } from "react";

export function AnalyticsClient({ data }: { data: CampaignData[] }) { ... }
```

**Rules:**
- Default to Server Components — no `"use client"` unless needed
- Never use `useEffect` for data fetching — fetch in Server Component
- Client components receive data as props from Server Component parents
- Name client component files with `-client.tsx` suffix when they pair with a page

---

## API Route Patterns

```typescript
// ✅ Standard API route structure
// app/api/subscribers/route.ts

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// ✅ Always validate request bodies
const CreateSubscriberSchema = z.object({
  email: z.string().email(),
  publicationId: z.string().cuid(),
});

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = CreateSubscriberSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  try {
    const subscriber = await prisma.subscriber.create({ data: parsed.data });
    return NextResponse.json(subscriber, { status: 201 });
  } catch (error) {
    console.error("[POST /api/subscribers]", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
```

**Rules:**
- Always use `getSession()` (never `auth()` directly)
- Always validate request bodies with Zod
- Always log errors with route context: `[METHOD /api/path]`
- Return consistent shapes: `{ data }` on success, `{ error }` on failure
- Include status codes always

---

## Prisma Query Patterns

```typescript
// ✅ Always use select to avoid over-fetching
const posts = await prisma.post.findMany({
  where: { publicationId, published: true },
  select: {
    id: true,
    title: true,
    slug: true,
    createdAt: true,
    author: { select: { name: true, image: true } }
  },
  orderBy: { createdAt: "desc" },
  take: limit,
  skip: (page - 1) * limit,
});

// ✅ Pagination return shape (consistent across all list endpoints)
return NextResponse.json({
  data: posts,
  total,
  page,
  limit,
  hasMore: skip + posts.length < total,
});
```

**Rules:**
- Never `findMany()` without a `select` on large tables (posts, subscribers, campaigns)
- Never exceed `take: 100` without explicit user-driven pagination
- Always paginate with `page` + `limit` params
- Always `count()` separately for total pagination info
- Use `include` only for 1:1 relations; prefer `select` always

---

## TypeScript Conventions

```typescript
// ✅ Infer types from Prisma, don't duplicate
import { Prisma } from "@prisma/client";

type PostWithAuthor = Prisma.PostGetPayload<{
  select: { id: true; title: true; author: { select: { name: true } } }
}>;

// ✅ API response types mirror API output
type SubscriberListResponse = {
  data: SubscriberSummary[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
};

// ✅ Component prop types at top of file
type AnalyticsCardProps = {
  title: string;
  value: number;
  trend?: number;
  isLoading?: boolean;
};
```

**Rules:**
- Infer from Prisma where possible — don't manually redeclare DB types
- API response shapes have explicit type aliases
- Props defined at top of component file
- Use `type` not `interface` for object shapes (consistent)
- Always enable strict mode — no `any` unless in a migration shim

---

## Error Handling

```typescript
// ✅ Server actions / complex errors — discriminated unions
type ActionResult<T> = 
  | { success: true; data: T }
  | { success: false; error: string };

// ✅ API routes — consistent error responses
{ error: "Descriptive message" }       // 400
{ error: "Unauthorized" }              // 401
{ error: "Not found" }                 // 404
{ error: "Internal Server Error" }     // 500

// ✅ Never expose internal errors to client
} catch (error) {
  console.error("[CONTEXT]", error);      // log full error server-side
  return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });  // safe message to client
}
```

---

## Environment Variables

```typescript
// ✅ Access env vars with fallback + validation at startup
const REDIS_URL = process.env.REDIS_URL;
if (!REDIS_URL) throw new Error("REDIS_URL is required");

// ✅ Group by feature in .env.local:
# Auth
NEXTAUTH_SECRET=
NEXTAUTH_URL=

# Database
DATABASE_URL=

# Email
RESEND_API_KEY=

# Payments
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

# AI
OPENAI_API_KEY=
ANTHROPIC_API_KEY=

# Redis (BullMQ)
REDIS_URL=
```

---

## Import Order

1. React / Next.js core
2. Third-party packages
3. `@/lib/*` internal utilities
4. `@/components/*` shared components
5. `@/types/*` types
6. Relative imports (`./`, `../`)

---

## Commit Message Format

```
feat(scope): short description

Examples:
feat(subscribers): add double opt-in flow
fix(auth): replace auth() with getSession() across API routes
chore(deps): add react-email package
refactor(schema): remove razorpayKeySecret from PaymentSettings
test(campaigns): add unit tests for send-time calculator
```
