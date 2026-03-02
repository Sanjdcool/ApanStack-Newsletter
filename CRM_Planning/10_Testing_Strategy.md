# 10 — Testing Strategy

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Philosophy**: Test critical paths deeply, not everything superficially  
> **Status**: Draft  
> **Prerequisite**: All architecture documents (03-09)

---

## Table of Contents

1. [Testing Philosophy](#1-testing-philosophy)
2. [Test Pyramid](#2-test-pyramid)
3. [Testing Toolchain](#3-testing-toolchain)
4. [Unit Testing](#4-unit-testing)
5. [Integration Testing](#5-integration-testing)
6. [End-to-End Testing](#6-end-to-end-testing)
7. [API Contract Testing](#7-api-contract-testing)
8. [Performance Testing](#8-performance-testing)
9. [Security Testing](#9-security-testing)
10. [CI/CD Quality Gates](#10-cicd-quality-gates)
11. [Test Data Management](#11-test-data-management)
12. [Coverage Targets](#12-coverage-targets)

---

## 1. Testing Philosophy

### 1.1 Guiding Principles

| Principle | Meaning |
|:--|:--|
| **Test behavior, not implementation** | Test what the code does, not how it does it. Refactoring should not break tests. |
| **Focus on critical paths** | 80% of bugs are in 20% of code. Test auth, payments, multi-tenancy, WhatsApp flow. |
| **Fast feedback loop** | Unit tests < 5s. Integration tests < 30s. Full CI < 8 min. |
| **Avoid test theater** | No tests written just for coverage metrics. Every test should catch a real bug class. |
| **Test the diamond, not the ice cream** | More integration tests than pure unit tests. Less E2E than both. |

### 1.2 What to Test (Risk-Based Priority)

```mermaid
graph TB
    subgraph Critical["🔴 Critical (Must Test)"]
        Auth["Authentication<br/>(JWT flow, password hashing)"]
        RLS["Multi-Tenancy<br/>(RLS isolation)"]
        Payment["Payment Flow<br/>(Razorpay webhooks)"]
        WA["WhatsApp Pipeline<br/>(inbound/outbound)"]
    end
    
    subgraph High["🟡 High (Should Test)"]
        CRUD["CRUD Operations<br/>(contacts, deals)"]
        Pipeline["Deal Pipeline<br/>(stage transitions)"]
        Campaign["Campaign Engine<br/>(segment, send, track)"]
        RBAC["Authorization<br/>(role permissions)"]
    end
    
    subgraph Medium["🟢 Medium (Nice to Test)"]
        UI["UI Components<br/>(rendering, interactions)"]
        Mappers["Data Mappers<br/>(ACL transformations)"]
        Validators["Input Validators<br/>(Zod schemas)"]
    end
    
    subgraph Low["⚪ Low (Skip for MVP)"]
        Visual["Visual Regression<br/>(screenshot diffing)"]
        Perf["Performance Benchmarks<br/>(load testing)"]
        A11y["Full Accessibility<br/>(automated a11y)"]
    end
    
    style Critical fill:#ef4444,color:#fff
    style High fill:#f59e0b,color:#fff
    style Medium fill:#22c55e,color:#fff
    style Low fill:#6b7280,color:#fff
```

---

## 2. Test Pyramid

### 2.1 Test Diamond (Adapted for Solo Dev)

```mermaid
graph TB
    subgraph Diamond["Test Diamond"]
        E2E["🔺 E2E Tests<br/>~10 critical flows<br/>(Playwright)"]
        Integration["🔷 Integration Tests<br/>~100 tests<br/>(Vitest + Testcontainers)"]
        Unit["🔻 Unit Tests<br/>~200 tests<br/>(Vitest)"]
    end
    
    E2E -.->|"~5 min<br/>PR only"| CI
    Integration -.->|"~2 min<br/>every push"| CI
    Unit -.->|"~30s<br/>every push"| CI
    
    style E2E fill:#ef4444,color:#fff
    style Integration fill:#3b82f6,color:#fff
    style Unit fill:#22c55e,color:#fff
```

### 2.2 Test Distribution

| Layer | Count (Target) | Run Time | What It Tests | When |
|:--|:--:|:--:|:--|:--|
| **Unit** | ~200 | < 30s | Pure logic: validators, mappers, utilities, domain rules | Every push |
| **Integration** | ~100 | < 2 min | API endpoints, DB queries, queue processing, ACLs | Every push |
| **E2E** | ~10 | < 5 min | Critical user flows: login → dashboard, send message, create deal | PR merges only |
| **Total** | ~310 | < 8 min | | |

---

## 3. Testing Toolchain

| Tool | Purpose | Why This Tool |
|:--|:--|:--|
| **Vitest** | Unit + Integration tests | Vite-native, fast, ESM-first, Jest-compatible |
| **Playwright** | E2E browser tests | Cross-browser, reliable, auto-wait |
| **Testcontainers** | Real PostgreSQL + Redis in tests | Test against real DBs, not mocks |
| **MSW** (Mock Service Worker) | Mock external HTTP APIs | Intercepts at network level, no code changes |
| **Faker.js** | Generate realistic test data | Consistent, seeded, TypeScript-typed |
| **Supertest** | HTTP assertion for NestJS | Test API routes without starting a server |
| **@testing-library/react** | React component tests | Tests from user's perspective |
| **Istanbul/v8** | Code coverage | Built into Vitest |

---

## 4. Unit Testing

### 4.1 What to Unit Test

| Category | Examples | Pattern |
|:--|:--|:--|
| **Validators** | Zod schemas (contact, deal, campaign) | Input → validate → check errors |
| **Mappers** | WhatsApp ↔ Domain, Meta ↔ Domain | External DTO → assert domain shape |
| **Domain Logic** | Lead scoring rules, pipeline stage transitions | Given state → action → expected state |
| **Utilities** | `formatCurrency()`, `formatPhone()`, `cn()` | Input → expected output |
| **Encryption** | encrypt/decrypt roundtrip, hash consistency | Encrypt → decrypt → equals original |

### 4.2 Example: Validator Tests

```typescript
// __tests__/validators/contact.validator.spec.ts
import { contactSchema } from '@/lib/validators';

describe('Contact Validator', () => {
  it('should accept valid contact', () => {
    const result = contactSchema.safeParse({
      firstName: 'Amit',
      email: 'amit@example.com',
      phone: '+919876543210',
      status: 'LEAD',
    });
    expect(result.success).toBe(true);
  });

  it('should reject invalid phone format', () => {
    const result = contactSchema.safeParse({
      firstName: 'Amit',
      phone: '9876543210',  // Missing +91 prefix
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(['phone']);
  });

  it('should reject empty firstName', () => {
    const result = contactSchema.safeParse({ firstName: '' });
    expect(result.success).toBe(false);
  });

  it('should allow optional fields', () => {
    const result = contactSchema.safeParse({ firstName: 'Amit' });
    expect(result.success).toBe(true);
  });
});
```

### 4.3 Example: Mapper Tests

```typescript
// __tests__/mappers/whatsapp-message.mapper.spec.ts
import { WhatsAppMessageMapper } from '@/integrations/whatsapp/mappers';

describe('WhatsApp Message Mapper', () => {
  it('should map text message to domain format', () => {
    const waMessage = {
      id: 'wamid.abc123',
      type: 'text',
      text: { body: 'Hello!' },
      timestamp: '1708337400',
    };

    const result = WhatsAppMessageMapper.toDomain(waMessage);

    expect(result).toEqual({
      direction: 'INBOUND',
      type: 'TEXT',
      content: 'Hello!',
      externalId: 'wamid.abc123',
      metadata: expect.objectContaining({
        waType: 'text',
      }),
    });
  });

  it('should map domain message to WA send format', () => {
    const message = {
      type: 'TEXT',
      content: 'Hi there!',
    };

    const result = WhatsAppMessageMapper.toWhatsApp(message, '+919876543210');

    expect(result).toEqual({
      messaging_product: 'whatsapp',
      to: '+919876543210',
      type: 'text',
      text: { body: 'Hi there!' },
    });
  });

  it('should handle image messages', () => {
    const waMessage = {
      id: 'wamid.img456',
      type: 'image',
      image: { id: 'media123', caption: 'Check this' },
      timestamp: '1708337500',
    };

    const result = WhatsAppMessageMapper.toDomain(waMessage);
    expect(result.type).toBe('IMAGE');
  });
});
```

### 4.4 Example: Domain Logic Tests

```typescript
// __tests__/domain/deal-pipeline.spec.ts
describe('Deal Pipeline Rules', () => {
  it('should allow forward stage transition', () => {
    const deal = createDeal({ stageId: 'qualified' });
    expect(canMoveToStage(deal, 'proposal')).toBe(true);
  });

  it('should allow backward stage transition', () => {
    const deal = createDeal({ stageId: 'proposal' });
    expect(canMoveToStage(deal, 'qualified')).toBe(true);
  });

  it('should not allow move to same stage', () => {
    const deal = createDeal({ stageId: 'qualified' });
    expect(canMoveToStage(deal, 'qualified')).toBe(false);
  });

  it('should calculate weighted pipeline value', () => {
    const deals = [
      createDeal({ value: 100000, stageId: 'qualified', probability: 30 }),
      createDeal({ value: 200000, stageId: 'proposal', probability: 60 }),
    ];
    expect(calculateWeightedValue(deals)).toBe(150000); // 30K + 120K
  });
});
```

---

## 5. Integration Testing

### 5.1 Testcontainers Setup

```typescript
// test/setup/test-containers.ts
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { GenericContainer } from 'testcontainers';

let pgContainer: StartedPostgreSqlContainer;
let redisContainer: StartedGenericContainer;

beforeAll(async () => {
  // Start real PostgreSQL with pgvector
  pgContainer = await new PostgreSqlContainer('pgvector/pgvector:pg16')
    .withDatabase('apnastack_test')
    .withUsername('test')
    .withPassword('test')
    .start();
  
  // Start real Redis
  redisContainer = await new GenericContainer('redis:7-alpine')
    .withExposedPorts(6379)
    .start();
  
  // Set environment
  process.env.DATABASE_URL = pgContainer.getConnectionUri();
  process.env.REDIS_URL = `redis://${redisContainer.getHost()}:${redisContainer.getMappedPort(6379)}`;
  
  // Run migrations
  execSync('npx prisma migrate deploy', { env: process.env });
}, 60_000);

afterAll(async () => {
  await pgContainer?.stop();
  await redisContainer?.stop();
});
```

### 5.2 API Integration Tests

```typescript
// __tests__/api/contacts.integration.spec.ts
describe('Contacts API', () => {
  let app: INestApplication;
  let authToken: string;
  let orgId: string;

  beforeAll(async () => {
    app = await createTestApp();
    const { token, org } = await createTestOrgAndLogin(app);
    authToken = token;
    orgId = org.id;
  });

  afterAll(() => app.close());

  describe('POST /contacts', () => {
    it('should create a contact', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/contacts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ firstName: 'Amit', phone: '+919876543210' })
        .expect(201);

      expect(res.body.data).toMatchObject({
        firstName: 'Amit',
        phone: '+919876543210',
        status: 'LEAD',
        orgId,
      });
    });

    it('should reject duplicate phone in same org', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/contacts')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ firstName: 'Dup', phone: '+919876543210' })
        .expect(409);
    });

    it('should allow same phone in different org', async () => {
      const { token: token2 } = await createTestOrgAndLogin(app, 'Other Org');
      
      await request(app.getHttpServer())
        .post('/api/v1/contacts')
        .set('Authorization', `Bearer ${token2}`)
        .send({ firstName: 'Same Phone', phone: '+919876543210' })
        .expect(201);  // Different org, so OK
    });
  });

  describe('GET /contacts', () => {
    it('should return only contacts from own org (RLS)', async () => {
      const { token: otherToken } = await createTestOrgAndLogin(app, 'Other Org');

      const res = await request(app.getHttpServer())
        .get('/api/v1/contacts')
        .set('Authorization', `Bearer ${otherToken}`)
        .expect(200);

      // Should NOT contain contacts from first org
      const ids = res.body.data.map((c: any) => c.orgId);
      expect(ids.every((id: string) => id !== orgId)).toBe(true);
    });
  });
});
```

### 5.3 Multi-Tenancy Isolation Tests

```typescript
// __tests__/security/tenant-isolation.integration.spec.ts
describe('Multi-Tenancy Isolation', () => {
  let orgA: { token: string; orgId: string; contactId: string };
  let orgB: { token: string; orgId: string };

  beforeAll(async () => {
    orgA = await seedOrgWithData('Org A');
    orgB = await seedOrgWithData('Org B');
  });

  it('should NOT allow Org B to access Org A contact', async () => {
    await request(app.getHttpServer())
      .get(`/api/v1/contacts/${orgA.contactId}`)
      .set('Authorization', `Bearer ${orgB.token}`)
      .expect(404);  // Not 403 — prevents enumeration
  });

  it('should NOT allow Org B to update Org A contact', async () => {
    await request(app.getHttpServer())
      .put(`/api/v1/contacts/${orgA.contactId}`)
      .set('Authorization', `Bearer ${orgB.token}`)
      .send({ firstName: 'Hacked' })
      .expect(404);
  });

  it('should NOT allow Org B to delete Org A contact', async () => {
    await request(app.getHttpServer())
      .delete(`/api/v1/contacts/${orgA.contactId}`)
      .set('Authorization', `Bearer ${orgB.token}`)
      .expect(404);
  });

  it('should NOT leak Org A data in Org B search results', async () => {
    // Org A has a contact named "Amit"
    const res = await request(app.getHttpServer())
      .get('/api/v1/contacts?search=Amit')
      .set('Authorization', `Bearer ${orgB.token}`)
      .expect(200);

    expect(res.body.data).toHaveLength(0);
  });
});
```

### 5.4 WhatsApp Webhook Integration Tests

```typescript
// __tests__/webhooks/whatsapp.integration.spec.ts
import { server } from '@/test/msw-server';  // MSW mock server

describe('WhatsApp Webhook', () => {
  it('should process inbound text message', async () => {
    const payload = createWAWebhookPayload({
      type: 'text',
      text: { body: 'Hello!' },
      from: '919876543210',
    });

    await request(app.getHttpServer())
      .post('/webhooks/whatsapp')
      .set('X-Hub-Signature-256', signPayload(payload))
      .send(payload)
      .expect(200);

    // Verify message was stored
    const messages = await prisma.message.findMany({
      where: { externalId: payload.entry[0].changes[0].value.messages[0].id },
    });
    expect(messages).toHaveLength(1);
    expect(messages[0].content).toBe('Hello!');
    expect(messages[0].direction).toBe('INBOUND');
  });

  it('should reject webhook with invalid signature', async () => {
    await request(app.getHttpServer())
      .post('/webhooks/whatsapp')
      .set('X-Hub-Signature-256', 'sha256=invalid')
      .send({ entry: [] })
      .expect(401);
  });

  it('should return 200 within 5 seconds (Meta requirement)', async () => {
    const start = Date.now();
    
    await request(app.getHttpServer())
      .post('/webhooks/whatsapp')
      .set('X-Hub-Signature-256', signPayload(payload))
      .send(payload)
      .expect(200);

    const duration = Date.now() - start;
    expect(duration).toBeLessThan(5000);
  });
});
```

---

## 6. End-to-End Testing

### 6.1 E2E Test Suite (Playwright)

```typescript
// e2e/auth.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
  test('should register, login, and see dashboard', async ({ page }) => {
    // Register
    await page.goto('/register');
    await page.fill('[name="orgName"]', 'Test Company');
    await page.fill('[name="email"]', `test+${Date.now()}@example.com`);
    await page.fill('[name="password"]', 'SecurePass123');
    await page.click('button[type="submit"]');
    
    // Should redirect to onboarding or dashboard
    await expect(page).toHaveURL(/\/(setup|dashboard)/);
  });

  test('should login with valid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'admin@test.com');
    await page.fill('[name="password"]', 'TestPass123');
    await page.click('button[type="submit"]');
    
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('h1')).toContainText('Dashboard');
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.fill('[name="email"]', 'wrong@test.com');
    await page.fill('[name="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');
    
    await expect(page.locator('[role="alert"]')).toContainText('Invalid email or password');
    await expect(page).toHaveURL('/login');  // Stay on login page
  });
});
```

### 6.2 Critical E2E Flows

| # | Flow | Steps | Priority |
|:--|:--|:--|:--:|
| 1 | **Login → Dashboard** | Enter credentials → see KPI cards | 🔴 |
| 2 | **Create Contact** | Navigate → fill form → verify in list | 🔴 |
| 3 | **Send WhatsApp Message** | Open inbox → select conversation → type → send | 🔴 |
| 4 | **Create Deal + Move Stage** | Create deal → drag to next stage → verify | 🟡 |
| 5 | **Import Contacts (CSV)** | Upload CSV → map columns → import → verify | 🟡 |
| 6 | **Create Campaign** | Select segment → choose template → schedule → send | 🟡 |
| 7 | **Team Member Invite** | Settings → invite → verify email sent | 🟡 |
| 8 | **Search (⌘K)** | Open command palette → search → navigate | 🟢 |
| 9 | **Filter + Sort Contacts** | Apply filters → sort → verify URL state | 🟢 |
| 10 | **Responsive (Mobile)** | Resize to 375px → verify mobile nav | 🟢 |

---

## 7. API Contract Testing

### 7.1 Response Shape Validation

```typescript
// __tests__/contracts/contact-response.contract.spec.ts
import { z } from 'zod';

// Define the expected contract
const ContactResponseContract = z.object({
  success: z.literal(true),
  data: z.object({
    id: z.string().uuid(),
    firstName: z.string(),
    lastName: z.string().nullable(),
    email: z.string().nullable(),
    phone: z.string().nullable(),
    status: z.enum(['LEAD', 'QUALIFIED', 'CUSTOMER', 'CHURNED', 'ARCHIVED']),
    orgId: z.string().uuid(),
    createdAt: z.string().datetime(),
    updatedAt: z.string().datetime(),
  }),
  meta: z.object({
    requestId: z.string(),
    timestamp: z.string().datetime(),
  }),
});

test('GET /contacts/:id matches contract', async () => {
  const res = await request(app.getHttpServer())
    .get(`/api/v1/contacts/${testContactId}`)
    .set('Authorization', `Bearer ${token}`)
    .expect(200);

  const result = ContactResponseContract.safeParse(res.body);
  expect(result.success).toBe(true);
});
```

---

## 8. Performance Testing

### 8.1 Performance Benchmarks

| Endpoint | Target P95 | Load | Method |
|:--|:--:|:--:|:--|
| `GET /contacts` (list) | < 200ms | 50 concurrent | k6 script |
| `GET /contacts/:id` | < 100ms | 100 concurrent | k6 script |
| `POST /contacts` | < 300ms | 20 concurrent | k6 script |
| `GET /deals` (pipeline) | < 300ms | 30 concurrent | k6 script |
| `POST /conversations/:id/messages` | < 500ms | 50 concurrent | k6 script |
| WebSocket connection | < 2s | 100 concurrent | k6 WebSocket |

### 8.2 k6 Load Test Script

```javascript
// load-tests/contacts-list.k6.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 20 },   // Ramp up
    { duration: '1m', target: 50 },     // Sustain
    { duration: '10s', target: 0 },     // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95) < 200'],  // 95% under 200ms
    http_req_failed: ['rate < 0.01'],    // < 1% error rate
  },
};

export default function () {
  const res = http.get('http://localhost:4000/api/v1/contacts?limit=25', {
    headers: { Authorization: `Bearer ${__ENV.TOKEN}` },
  });

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response has data': (r) => JSON.parse(r.body).data.length > 0,
  });

  sleep(1);
}
```

---

## 9. Security Testing

### 9.1 Automated Security Tests

```typescript
// __tests__/security/auth-security.spec.ts
describe('Authentication Security', () => {
  it('should return generic error for both wrong email and wrong password', async () => {
    // Wrong email
    const res1 = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'unknown@test.com', password: 'password' })
      .expect(401);

    // Wrong password
    const res2 = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'admin@test.com', password: 'wrongpass' })
      .expect(401);

    // Same error message (prevents user enumeration)
    expect(res1.body.error.message).toBe(res2.body.error.message);
  });

  it('should rate limit login attempts', async () => {
    // Send 6 rapid login attempts
    for (let i = 0; i < 6; i++) {
      await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({ email: 'test@test.com', password: 'wrong' });
    }

    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'test@test.com', password: 'wrong' });
    
    expect(res.status).toBe(429);
  });

  it('should reject expired JWT', async () => {
    const expiredToken = generateExpiredJWT();
    await request(app.getHttpServer())
      .get('/api/v1/contacts')
      .set('Authorization', `Bearer ${expiredToken}`)
      .expect(401);
  });
});
```

### 9.2 RBAC Permission Tests

```typescript
// __tests__/security/rbac.spec.ts
describe('RBAC Permissions', () => {
  const roles = ['ADMIN', 'MANAGER', 'AGENT', 'VIEWER'];
  
  const testCases = [
    { method: 'POST',   path: '/campaigns',            allowed: ['ADMIN', 'MANAGER'] },
    { method: 'DELETE',  path: '/contacts/:id',         allowed: ['ADMIN', 'MANAGER'] },
    { method: 'GET',     path: '/settings/organization', allowed: ['ADMIN'] },
    { method: 'POST',    path: '/settings/api-keys',    allowed: ['ADMIN'] },
    { method: 'GET',     path: '/contacts',             allowed: ['ADMIN', 'MANAGER', 'AGENT'] },
  ];

  testCases.forEach(({ method, path, allowed }) => {
    roles.forEach(role => {
      const shouldAllow = allowed.includes(role);
      
      it(`${role} ${shouldAllow ? 'CAN' : 'CANNOT'} ${method} ${path}`, async () => {
        const token = await getTokenForRole(role);
        const res = await request(app.getHttpServer())
          [method.toLowerCase()](path.replace(':id', testId))
          .set('Authorization', `Bearer ${token}`);
        
        if (shouldAllow) {
          expect(res.status).not.toBe(403);
        } else {
          expect(res.status).toBe(403);
        }
      });
    });
  });
});
```

---

## 10. CI/CD Quality Gates

### 10.1 Quality Gate Flow

```mermaid
graph LR
    Push[Git Push] --> Lint
    
    subgraph Gate["Quality Gate (must ALL pass)"]
        Lint["ESLint<br/>0 errors"]
        Types["TypeScript<br/>tsc --noEmit"]
        Unit["Unit Tests<br/>200+ pass"]
        Integration["Integration<br/>100+ pass"]
        Coverage["Coverage<br/>≥ 80% critical"]
        Security["npm audit<br/>0 critical"]
    end
    
    Lint --> Types --> Unit --> Integration --> Coverage --> Security
    
    Security -->|Pass| Deploy[✅ Deploy]
    Security -->|Fail| Block[❌ Block Merge]
    
    style Gate fill:#3b82f6,color:#fff
    style Deploy fill:#22c55e,color:#fff
    style Block fill:#ef4444,color:#fff
```

### 10.2 GitHub Actions CI

```yaml
# .github/workflows/ci.yml
name: CI

on: [push, pull_request]

jobs:
  quality:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: pgvector/pgvector:pg16
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: apnastack_test
        ports: ['5432:5432']
        options: --health-cmd pg_isready
      redis:
        image: redis:7-alpine
        ports: ['6379:6379']
        options: --health-cmd "redis-cli ping"

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      
      # Parallel quality checks
      - run: npm run lint
      - run: npm run typecheck
      
      # Migrations
      - run: npx prisma migrate deploy
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/apnastack_test
      
      # Unit + Integration tests with coverage
      - run: npm run test -- --coverage --reporter=verbose
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/apnastack_test
          REDIS_URL: redis://localhost:6379
      
      # Upload coverage
      - uses: codecov/codecov-action@v3
      
      # Security audit
      - run: npm audit --audit-level=high
```

### 10.3 Gate Thresholds

| Gate | Threshold | PR Block? | Auto-fix? |
|:--|:--|:--:|:--:|
| ESLint errors | 0 | ✅ Yes | Partial (`--fix`) |
| TypeScript errors | 0 | ✅ Yes | No |
| Unit test failures | 0 | ✅ Yes | No |
| Integration test failures | 0 | ✅ Yes | No |
| Code coverage (critical paths) | ≥ 80% | ✅ Yes | No |
| Code coverage (overall) | ≥ 60% | ⚠️ Warn | No |
| npm audit (critical) | 0 | ✅ Yes | `npm audit fix` |
| npm audit (high) | 0 | ⚠️ Warn | `npm audit fix` |
| Docker image vulnerabilities | 0 critical | ✅ Yes | Rebuild base image |

---

## 11. Test Data Management

### 11.1 Test Factories

```typescript
// test/factories/contact.factory.ts
import { faker } from '@faker-js/faker';

export function createContactInput(overrides = {}): CreateContactInput {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    phone: `+91${faker.string.numeric(10)}`,
    status: 'LEAD',
    ...overrides,
  };
}

export function createDealInput(overrides = {}): CreateDealInput {
  return {
    title: `${faker.company.catchPhrase()} Deal`,
    value: faker.number.int({ min: 10000, max: 1000000 }),
    currency: 'INR',
    probability: faker.number.int({ min: 10, max: 90 }),
    ...overrides,
  };
}
```

### 11.2 Database Seeding

```typescript
// test/seed.ts — Seed test database with realistic data
export async function seedTestDatabase(prisma: PrismaClient) {
  // Create test org
  const org = await prisma.organization.create({
    data: { name: 'Test Company', plan: 'PRO' },
  });
  
  // Create members (one per role)
  const admin = await createMember(prisma, org.id, 'ADMIN');
  const agent = await createMember(prisma, org.id, 'AGENT');
  
  // Create 100 contacts
  const contacts = await Promise.all(
    Array.from({ length: 100 }, () =>
      prisma.contact.create({ data: { orgId: org.id, ...createContactInput() } })
    )
  );
  
  // Create pipeline with deals
  const pipeline = await createDefaultPipeline(prisma, org.id);
  const deals = await createDeals(prisma, org.id, pipeline, contacts.slice(0, 20));
  
  return { org, admin, agent, contacts, pipeline, deals };
}
```

### 11.3 Test Isolation Strategy

| Strategy | Implementation | Benefit |
|:--|:--|:--|
| **Transaction rollback** | Wrap each test in transaction, rollback after | Fast, clean DB between tests |
| **Per-test org** | Each test creates its own org | RLS naturally isolates test data |
| **Testcontainers** | Fresh DB container per test suite | Complete isolation |
| **Faker seed** | `faker.seed(12345)` | Reproducible test data |

---

## 12. Coverage Targets

### 12.1 Coverage by Module

| Module | Line Coverage | Branch Coverage | Priority |
|:--|:--:|:--:|:--:|
| **Auth** (login, JWT, RBAC) | ≥ 90% | ≥ 85% | 🔴 Critical |
| **Multi-Tenancy** (RLS, isolation) | ≥ 95% | ≥ 90% | 🔴 Critical |
| **Payment** (Razorpay, billing) | ≥ 90% | ≥ 85% | 🔴 Critical |
| **WhatsApp ACL** (mappers, client) | ≥ 85% | ≥ 80% | 🔴 Critical |
| **CRM** (contacts, deals, pipeline) | ≥ 80% | ≥ 75% | 🟡 High |
| **Communication** (messages, inbox) | ≥ 80% | ≥ 75% | 🟡 High |
| **Campaign** (segments, sends) | ≥ 75% | ≥ 70% | 🟡 High |
| **AI** (smart reply, RAG) | ≥ 70% | ≥ 65% | 🟢 Medium |
| **Dashboard** (aggregations) | ≥ 60% | ≥ 50% | 🟢 Medium |
| **Frontend Components** | ≥ 50% | N/A | 🟢 Medium |
| **Overall** | **≥ 75%** | **≥ 65%** | |

### 12.2 Coverage Reporting

```
┌──────────────────────────────────┐
│ Coverage Report                  │
├──────────────────────────────────┤
│ Statements : 78.2%  (1245/1592) │
│ Branches   : 71.5%  (489/684)   │
│ Functions  : 82.1%  (312/380)   │
│ Lines      : 79.0%  (1198/1516) │
├──────────────────────────────────┤
│ Critical modules: 91.3% ✅       │
│ High modules:     82.7% ✅       │
│ Medium modules:   65.4% ✅       │
│ Gate threshold:   ≥ 75% ✅       │
└──────────────────────────────────┘
```

---

## 📎 Appendix

### A. Testing Statistics

| Metric | Count |
|:--|:--|
| Total test cases (target) | **~310** |
| Unit tests | ~200 |
| Integration tests | ~100 |
| E2E tests | ~10 |
| Test files | ~45 |
| CI run time | **< 8 min** |
| Quality gates | **9** |

### B. Cross-Reference

| This Document | Referenced By |
|:--|:--|
| Quality gates → | CI/CD Pipeline (Infrastructure Design) |
| Security tests → | Security Architecture (OWASP, RBAC) |
| Integration tests → | Integration Architecture (ACLs) |
| Coverage targets → | Sprint implementation files |
| Performance benchmarks → | NFR/SLA Targets (doc 15) |

---

> **Document Status**: Draft v1.0  
> **Interview Focal Points**: Test diamond over pyramid, Testcontainers for real DB testing, multi-tenancy isolation tests, risk-based coverage targets  
> **Feeds Into**: Sprint implementation files, CI/CD pipeline, NFR/SLA Targets
