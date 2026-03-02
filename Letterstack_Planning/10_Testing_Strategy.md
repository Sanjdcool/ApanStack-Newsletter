# 10 — Testing Strategy

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: Engineering, QA, Architecture Review  
> **Status**: Complete  
> **Framework**: Vitest + Playwright + k6

---

## Table of Contents

1. [Testing Philosophy](#1-testing-philosophy)
2. [Test Pyramid](#2-test-pyramid)
3. [Unit Testing](#3-unit-testing)
4. [Integration Testing](#4-integration-testing)
5. [End-to-End Testing](#5-end-to-end-testing)
6. [API Testing](#6-api-testing)
7. [Performance Testing](#7-performance-testing)
8. [Security Testing](#8-security-testing)
9. [CI/CD Test Pipeline](#9-cicd-test-pipeline)
10. [Test Data Management](#10-test-data-management)
11. [Coverage Targets](#11-coverage-targets)
12. [Cross-References](#12-cross-references)

---

## 1. Testing Philosophy

### Principles

| Principle | Application |
|:--|:--|
| **Test behavior, not implementation** | Assert outcomes, not internal state |
| **Pyramid over hourglass** | Many unit, moderate integration, few E2E |
| **Fast feedback** | Unit tests < 100ms each; full suite < 5 min |
| **Deterministic** | No flaky tests; mock external services |
| **Shift-left security** | Security checks in CI, not just audits |
| **Production parity** | Integration tests use real DB (Docker) |

### Tech Stack

| Layer | Tool | Why |
|:--|:--|:--|
| **Unit** | Vitest | Fast, ESM-native, compatible with Next.js |
| **Component** | React Testing Library | Tests from user perspective |
| **Integration** | Vitest + Prisma | Real database via Docker testcontainer |
| **E2E** | Playwright | Cross-browser, reliable, fast |
| **API** | Vitest + supertest | Route handler testing |
| **Performance** | k6 | Modern load testing, JS scripting |
| **Security** | OWASP ZAP + npm audit | DAST + dependency scanning |
| **Linting** | ESLint + TypeScript strict | Static analysis |

---

## 2. Test Pyramid

```mermaid
graph TD
    subgraph "Test Pyramid"
        E2E["E2E Tests<br/>~20 tests<br/>Playwright"]
        INT["Integration Tests<br/>~80 tests<br/>Vitest + DB"]
        UNIT["Unit Tests<br/>~300 tests<br/>Vitest"]
    end
    
    E2E --- INT
    INT --- UNIT
    
    style UNIT fill:#22c55e,color:#fff
    style INT fill:#f59e0b,color:#fff
    style E2E fill:#ef4444,color:#fff
```

### Distribution Target

| Layer | Count | Execution Time | Frequency |
|:--|:--|:--|:--|
| **Unit** | ~300 | < 30s | Every commit |
| **Integration** | ~80 | < 2 min | Every PR |
| **E2E** | ~20 | < 5 min | Every PR to main |
| **Performance** | 5 scenarios | < 10 min | Weekly / pre-release |
| **Security** | Automated | < 15 min | Weekly / pre-release |

---

## 3. Unit Testing

### What to Unit Test

| Category | Examples | Priority |
|:--|:--|:--|
| **Utility functions** | `lib/utils.ts`, `formatDate`, `slugify` | High |
| **Validation** | Zod schemas, form validators | High |
| **Business logic** | Subscription tier checks, access control | High |
| **AI prompt builders** | Template generation, token counting | Medium |
| **Data transforms** | API response → UI model mappers | Medium |
| **Component rendering** | Conditional UI, state-driven display | Medium |

### Example: Utility Function Test

```typescript
// __tests__/lib/utils.test.ts
import { describe, it, expect } from "vitest";
import { formatRelativeDate, generateSlug } from "@/lib/utils";

describe("generateSlug", () => {
  it("converts title to URL-safe slug", () => {
    expect(generateSlug("Hello World!")).toBe("hello-world");
  });

  it("handles special characters", () => {
    expect(generateSlug("What's New in 2026?")).toBe("whats-new-in-2026");
  });

  it("collapses multiple hyphens", () => {
    expect(generateSlug("a -- b")).toBe("a-b");
  });
});
```

### Example: Zod Schema Test

```typescript
// __tests__/lib/schemas.test.ts
import { describe, it, expect } from "vitest";
import { postSchema } from "@/lib/schemas";

describe("postSchema", () => {
  it("validates valid post", () => {
    const result = postSchema.safeParse({
      title: "My Post",
      content: "<p>Content</p>",
      publicationId: "pub_123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty title", () => {
    const result = postSchema.safeParse({
      title: "",
      content: "<p>Content</p>",
    });
    expect(result.success).toBe(false);
  });
});
```

### Component Test Example

```typescript
// __tests__/components/engagement-bar.test.tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { EngagementBar } from "@/components/engagement-bar";

describe("EngagementBar", () => {
  it("shows like count", () => {
    render(<EngagementBar likes={42} comments={5} bookmarks={3} />);
    expect(screen.getByText("42")).toBeInTheDocument();
  });

  it("renders zero state", () => {
    render(<EngagementBar likes={0} comments={0} bookmarks={0} />);
    expect(screen.getByText("0")).toBeInTheDocument();
  });
});
```

---

## 4. Integration Testing

### Database Integration Tests

```typescript
// __tests__/integration/posts.test.ts
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { prisma } from "@/lib/prisma";

describe("Post CRUD", () => {
  let testUser: User;
  let testPublication: Publication;

  beforeEach(async () => {
    // Seed test data
    testUser = await prisma.user.create({
      data: { email: "test@example.com", name: "Test User" },
    });
    testPublication = await prisma.publication.create({
      data: { name: "Test Pub", ownerId: testUser.id },
    });
  });

  afterAll(async () => {
    await prisma.$executeRawUnsafe("TRUNCATE TABLE \"User\" CASCADE");
    await prisma.$disconnect();
  });

  it("creates a draft post", async () => {
    const post = await prisma.post.create({
      data: {
        title: "Test Post",
        content: "<p>Hello</p>",
        authorId: testUser.id,
        publicationId: testPublication.id,
        status: "DRAFT",
      },
    });

    expect(post.id).toBeDefined();
    expect(post.status).toBe("DRAFT");
  });

  it("publishes a post with publishedAt timestamp", async () => {
    const post = await prisma.post.create({
      data: {
        title: "Published Post",
        content: "<p>Live</p>",
        authorId: testUser.id,
        publicationId: testPublication.id,
        status: "PUBLISHED",
        publishedAt: new Date(),
      },
    });

    expect(post.publishedAt).toBeInstanceOf(Date);
  });
});
```

### API Integration Tests

```typescript
// __tests__/integration/api/posts.test.ts
import { describe, it, expect } from "vitest";

describe("POST /api/posts", () => {
  it("creates post when authenticated", async () => {
    const res = await fetch("http://localhost:3000/api/posts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: testSessionCookie,
      },
      body: JSON.stringify({
        title: "API Test Post",
        content: "<p>Content</p>",
        publicationId: testPubId,
      }),
    });

    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data.post.title).toBe("API Test Post");
  });

  it("returns 401 when not authenticated", async () => {
    const res = await fetch("http://localhost:3000/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Unauthorized" }),
    });

    expect(res.status).toBe(401);
  });
});
```

---

## 5. End-to-End Testing

### Critical User Journeys

| Journey | Steps | Priority |
|:--|:--|:--|
| **Sign up → Onboarding → Dashboard** | Register, complete onboarding, see dashboard | P0 |
| **Create post → Publish** | New post, editor, write, publish, verify public | P0 |
| **Subscribe to publication** | Explore, find publication, subscribe (free) | P0 |
| **Email campaign send** | Create campaign, select audience, send, verify | P1 |
| **Stripe payment** | Premium subscription checkout, verify access | P1 |
| **Mentorship booking** | Browse mentors, book session, payment | P1 |
| **Social analytics view** | Navigate to analytics, verify data display | P2 |
| **Profile editing** | Update name, bio, avatar; verify persistence | P2 |

### Playwright Test Example

```typescript
// e2e/post-publish.spec.ts
import { test, expect } from "@playwright/test";

test.describe("Post Publishing", () => {
  test("creates and publishes a post", async ({ page }) => {
    // Login
    await page.goto("/auth/signin");
    await page.fill('[name="email"]', "test@example.com");
    await page.fill('[name="password"]', "TestPassword123!");
    await page.click('button[type="submit"]');
    
    // Navigate to posts
    await page.waitForURL("/dashboard");
    await page.click('a[href="/posts"]');
    
    // Create new post
    await page.click("text=New Post");
    await page.fill('[name="title"]', "E2E Test Post");
    
    // Type in Tiptap editor
    await page.locator(".ProseMirror").click();
    await page.keyboard.type("This is an end-to-end test post.");
    
    // Publish
    await page.click("text=Publish");
    await page.click("text=Confirm");
    
    // Verify
    await expect(page.locator("text=Published")).toBeVisible();
  });
});
```

### Playwright Configuration

```typescript
// playwright.config.ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [["html"], ["github"]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run dev",
    port: 3000,
    reuseExistingServer: !process.env.CI,
  },
});
```

---

## 6. API Testing

### API Test Matrix

| Module | Routes | Test Cases | Auth Required |
|:--|:--|:--|:--|
| **Auth** | 5 | Register, login, logout, session, providers | Mixed |
| **Posts** | 8 | CRUD, publish, unpublish, slug collision | Yes |
| **Publications** | 6 | CRUD, invite member, analytics | Yes |
| **Subscribers** | 6 | Subscribe, unsubscribe, import, export | Yes |
| **Campaigns** | 5 | Create, send, schedule, stats, preview | Yes |
| **Mentorship** | 7 | Create, book, pay, review, availability | Yes |
| **AI** | 4 | Generate, summarize, style, BYOK test | Yes |
| **Payments** | 4 | Checkout, webhook, verify, refund | Mixed |
| **Public** | 6 | Profile, post, publication, sitemap | No |
| **Utility** | 4 | Health, upload, settings, preview | Mixed |

### Response Contract Testing

```typescript
// __tests__/api/contracts.test.ts
import { describe, it, expect } from "vitest";

describe("API Response Contracts", () => {
  it("GET /api/posts returns paginated response", async () => {
    const res = await authenticatedFetch("/api/posts");
    const data = await res.json();

    expect(data).toMatchObject({
      posts: expect.any(Array),
      pagination: {
        page: expect.any(Number),
        limit: expect.any(Number),
        total: expect.any(Number),
        hasMore: expect.any(Boolean),
      },
    });
  });
});
```

---

## 7. Performance Testing

### k6 Load Test Scenarios

| Scenario | VUs | Duration | Target |
|:--|:--|:--|:--|
| **Smoke** | 1 | 30s | Baseline functionality |
| **Average load** | 50 | 5 min | p95 < 300ms |
| **Stress** | 200 | 10 min | No errors, p99 < 1s |
| **Spike** | 500 | 2 min | Recovery < 30s |
| **Soak** | 50 | 30 min | No memory leaks |

### k6 Example

```javascript
// k6/load-test.js
import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "1m", target: 50 },
    { duration: "3m", target: 50 },
    { duration: "1m", target: 0 },
  ],
  thresholds: {
    http_req_duration: ["p(95)<300", "p(99)<1000"],
    http_req_failed: ["rate<0.01"],
  },
};

export default function () {
  const res = http.get("http://localhost:3000/api/health");
  check(res, {
    "status is 200": (r) => r.status === 200,
    "response time < 200ms": (r) => r.timings.duration < 200,
  });
  sleep(1);
}
```

### Performance Budgets

| Metric | Target | Degradation Threshold |
|:--|:--|:--|
| **FCP** | < 1.5s | > 2.5s = P1 bug |
| **LCP** | < 2.5s | > 4.0s = P1 bug |
| **TTFB** | < 200ms | > 500ms = investigate |
| **API p95** | < 300ms | > 500ms = investigate |
| **API p99** | < 1s | > 2s = P1 bug |
| **JS bundle** | < 200KB | > 300KB = optimize |

---

## 8. Security Testing

### Static Analysis

| Tool | Check | Frequency |
|:--|:--|:--|
| **npm audit** | Known dependency vulnerabilities | Every build |
| **ESLint security plugin** | Unsafe patterns (eval, innerHTML) | Every commit |
| **TypeScript strict** | Type safety, null checks | Every commit |
| **Prisma validate** | Schema correctness | Every migration |

### Dynamic Analysis

| Tool | Check | Frequency |
|:--|:--|:--|
| **OWASP ZAP (baseline)** | XSS, SQL injection, header issues | Weekly |
| **Manual pen testing** | Auth bypass, IDOR, CSRF | Pre-launch |

### Security Test Checklist

| Category | Test | Expected |
|:--|:--|:--|
| **Auth** | Access protected route without session | 401 |
| **Auth** | Use expired token | 401 |
| **AuthZ** | Edit another user's post | 403 |
| **AuthZ** | Access admin-only route as regular user | 403 |
| **Injection** | SQL in query params | No SQL execution |
| **Injection** | XSS in post content | Sanitized output |
| **Upload** | Upload .exe as image | 415 rejection |
| **Rate limit** | 100 requests in 10s | 429 after limit |
| **Webhook** | Invalid Stripe signature | 400 rejection |
| **CSRF** | Cross-site form submission | Blocked |

---

## 9. CI/CD Test Pipeline

### Pipeline Stages

```mermaid
graph LR
    subgraph "PR Pipeline"
        LINT[Lint + TypeCheck] --> UNIT[Unit Tests<br/>Vitest]
        UNIT --> INT[Integration Tests<br/>Docker DB]
        INT --> E2E[E2E Tests<br/>Playwright]
        E2E --> SEC[Security Scan<br/>npm audit]
    end
    
    subgraph "Main Pipeline"
        BUILD[Build] --> PERF[Performance<br/>k6 smoke]
        PERF --> PUSH[Push Image]
    end
    
    SEC --> BUILD
    
    style LINT fill:#6366f1,color:#fff
    style UNIT fill:#22c55e,color:#fff
    style E2E fill:#f59e0b,color:#fff
    style SEC fill:#ef4444,color:#fff
```

### GitHub Actions Configuration

```yaml
# .github/workflows/test.yml
name: Test Suite
on: [pull_request]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "20" }
      - run: npm ci
      - run: npm run lint
      - run: npx tsc --noEmit

  unit:
    runs-on: ubuntu-latest
    needs: lint
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "20" }
      - run: npm ci
      - run: npx vitest run --coverage
      - uses: actions/upload-artifact@v4
        with:
          name: coverage
          path: coverage/

  integration:
    runs-on: ubuntu-latest
    needs: unit
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_DB: letterstack_test
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
        ports: ["5432:5432"]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "20" }
      - run: npm ci
      - run: npx prisma migrate deploy
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/letterstack_test
      - run: npx vitest run --config vitest.integration.config.ts

  e2e:
    runs-on: ubuntu-latest
    needs: integration
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "20" }
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```

---

## 10. Test Data Management

### Strategies

| Strategy | Use Case |
|:--|:--|
| **Fixtures** | Static JSON files for unit tests |
| **Factories** | Prisma-based test data builders for integration |
| **Seeds** | `prisma/seed.ts` for development/staging |
| **Cleanup** | `TRUNCATE CASCADE` between integration test suites |
| **Isolated** | Each E2E test creates its own data |

### Factory Example

```typescript
// __tests__/factories/user.ts
import { prisma } from "@/lib/prisma";

export function createTestUser(overrides = {}) {
  return prisma.user.create({
    data: {
      email: `test-${Date.now()}@example.com`,
      name: "Test User",
      ...overrides,
    },
  });
}

export function createTestPost(userId: string, pubId: string, overrides = {}) {
  return prisma.post.create({
    data: {
      title: `Test Post ${Date.now()}`,
      content: "<p>Test content</p>",
      authorId: userId,
      publicationId: pubId,
      status: "DRAFT",
      ...overrides,
    },
  });
}
```

---

## 11. Coverage Targets

### Coverage Goals

| Layer | Target | Minimum | Enforced |
|:--|:--|:--|:--|
| **lib/ (business logic)** | 90% | 80% | CI gate |
| **API routes** | 85% | 75% | CI gate |
| **Components** | 70% | 60% | Advisory |
| **E2E journeys** | 100% of P0 | 100% of P0 | CI gate |
| **Overall** | 80% | 70% | CI gate |

### What NOT to Test

| Category | Reason |
|:--|:--|
| **Prisma generated client** | Tested by Prisma team |
| **Next.js internals** | Framework responsibility |
| **Tailwind class names** | Visual, not behavioral |
| **Third-party SDK wrappers** | Mock at boundary |
| **Static pages** | No logic to test |

---

## 12. Cross-References

| Document | Relevance |
|:--|:--|
| **05 API Design** | All 65 routes requiring test coverage |
| **07 Infrastructure** | CI/CD pipeline, Docker test environments |
| **08 Security Architecture** | Security test requirements, OWASP checks |
| **09 Integration Architecture** | External service mocking strategies |
| **15 NFR/SLA Targets** | Performance budgets enforced by tests |

---

*Generated: 2026-02-24 | Letterstack v0.1.0 | ~400 tests across 4 layers*
