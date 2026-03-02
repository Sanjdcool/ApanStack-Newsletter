# Sub-Master: DevOps & CI/CD

> **Interview Prep - Deep Dive into CI/CD, Testing Strategy & Incident Response**
> 
> *Parent Document: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*

---

## 📋 Quick Reference

Use this document when asked about:
- CI/CD pipeline and deployment
- Testing strategy and automation
- Incident response and on-call
- Infrastructure as code
- Monitoring and alerting
- Release management

---

## 🔄 CI/CD Pipeline

### Pipeline Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        CI/CD PIPELINE                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  TRIGGER                                                                    │
│  ───────                                                                    │
│  Push to main / PR opened                                                   │
│       │                                                                     │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ PHASE 1: BUILD                                            (~2 min)  │   │
│  │ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐               │   │
│  │ │ Checkout │→│ Install  │→│ Generate │→│  Build   │               │   │
│  │ │   Code   │ │   Deps   │ │  Prisma  │ │  Next.js │               │   │
│  │ └──────────┘ └──────────┘ └──────────┘ └──────────┘               │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│       │                                                                     │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ PHASE 2: TEST                                             (~3 min)  │   │
│  │ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐               │   │
│  │ │   Lint   │→│  Type    │→│   Unit   │→│   E2E    │               │   │
│  │ │  ESLint  │ │  Check   │ │  Tests   │ │  Tests   │               │   │
│  │ └──────────┘ └──────────┘ └──────────┘ └──────────┘               │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│       │                                                                     │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ PHASE 3: SECURITY                                         (~2 min)  │   │
│  │ ┌──────────┐ ┌──────────┐ ┌──────────┐                             │   │
│  │ │   npm    │→│  CodeQL  │→│ Secrets  │                             │   │
│  │ │  audit   │ │  (SAST)  │ │  Scan    │                             │   │
│  │ └──────────┘ └──────────┘ └──────────┘                             │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│       │                                                                     │
│       ▼                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ PHASE 4: DEPLOY STAGING                                   (~3 min)  │   │
│  │ ┌──────────┐ ┌──────────┐ ┌──────────┐                             │   │
│  │ │  Deploy  │→│  Smoke   │→│  Notify  │                             │   │
│  │ │ to Slot  │ │  Tests   │ │  Slack   │                             │   │
│  │ └──────────┘ └──────────┘ └──────────┘                             │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│       │                                                                     │
│       ▼ (Manual approval for production)                                   │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ PHASE 5: DEPLOY PRODUCTION                                (~1 min)  │   │
│  │ ┌──────────┐ ┌──────────┐ ┌──────────┐                             │   │
│  │ │   Slot   │→│  Verify  │→│  Notify  │                             │   │
│  │ │   Swap   │ │  Health  │ │   Team   │                             │   │
│  │ └──────────┘ └──────────┘ └──────────┘                             │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  TOTAL TIME: ~11 minutes                                                   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### GitHub Actions Workflow

```yaml
# .github/workflows/ci-cd.yml

name: CI/CD Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '20.x'
  AZURE_WEBAPP_NAME: letterstack-app

jobs:
  # ─────────────────────────────────────────────────────────
  # BUILD
  # ─────────────────────────────────────────────────────────
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Generate Prisma client
        run: npx prisma generate
      
      - name: Build application
        run: npm run build
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
      
      - name: Upload build artifact
        uses: actions/upload-artifact@v4
        with:
          name: build
          path: .next/

  # ─────────────────────────────────────────────────────────
  # TEST
  # ─────────────────────────────────────────────────────────
  test:
    runs-on: ubuntu-latest
    needs: build
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - run: npm ci
      - run: npx prisma generate
      
      - name: Run linting
        run: npm run lint
      
      - name: Run type check
        run: npm run type-check
      
      - name: Run unit tests
        run: npm run test:unit -- --coverage
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3

  # ─────────────────────────────────────────────────────────
  # E2E TESTS
  # ─────────────────────────────────────────────────────────
  e2e:
    runs-on: ubuntu-latest
    needs: build
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - run: npm ci
      - run: npx playwright install --with-deps
      
      - name: Run E2E tests
        run: npm run test:e2e
        env:
          BASE_URL: http://localhost:3000
      
      - name: Upload test results
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/

  # ─────────────────────────────────────────────────────────
  # SECURITY SCAN
  # ─────────────────────────────────────────────────────────
  security:
    runs-on: ubuntu-latest
    needs: build
    steps:
      - uses: actions/checkout@v4
      
      - name: Run npm audit
        run: npm audit --audit-level=high
        continue-on-error: true
      
      - name: Initialize CodeQL
        uses: github/codeql-action/init@v3
        with:
          languages: javascript
      
      - name: Perform CodeQL Analysis
        uses: github/codeql-action/analyze@v3

  # ─────────────────────────────────────────────────────────
  # DEPLOY STAGING
  # ─────────────────────────────────────────────────────────
  deploy-staging:
    runs-on: ubuntu-latest
    needs: [test, e2e, security]
    if: github.ref == 'refs/heads/main'
    environment: staging
    steps:
      - uses: actions/checkout@v4
      - uses: actions/download-artifact@v4
        with:
          name: build
          path: .next/
      
      - name: Deploy to Staging
        uses: azure/webapps-deploy@v2
        with:
          app-name: ${{ env.AZURE_WEBAPP_NAME }}
          slot-name: staging
          publish-profile: ${{ secrets.AZURE_PUBLISH_PROFILE_STAGING }}
      
      - name: Run smoke tests
        run: |
          sleep 30  # Wait for deployment
          curl -f https://staging.letterstack.com/api/health || exit 1

  # ─────────────────────────────────────────────────────────
  # DEPLOY PRODUCTION
  # ─────────────────────────────────────────────────────────
  deploy-production:
    runs-on: ubuntu-latest
    needs: deploy-staging
    environment: production
    steps:
      - name: Swap Staging to Production
        uses: azure/CLI@v1
        with:
          inlineScript: |
            az webapp deployment slot swap \
              --resource-group letterstack-rg \
              --name ${{ env.AZURE_WEBAPP_NAME }} \
              --slot staging \
              --target-slot production
      
      - name: Verify deployment
        run: |
          sleep 10
          curl -f https://letterstack.com/api/health || exit 1
      
      - name: Notify team
        uses: slackapi/slack-github-action@v1
        with:
          payload: |
            {
              "text": "🚀 Deployed to production: ${{ github.sha }}"
            }
        env:
          SLACK_WEBHOOK_URL: ${{ secrets.SLACK_WEBHOOK_URL }}
```

---

## 🧪 Testing Strategy

### Testing Pyramid

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        TESTING PYRAMID                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│                           △                                                 │
│                          ╱ ╲                                                │
│                         ╱   ╲       E2E Tests (10%)                        │
│                        ╱  E2E ╲     • Critical user flows                  │
│                       ╱───────╲     • Cross-browser                        │
│                      ╱         ╲    • Slow, expensive                      │
│                     ╱ Integration╲  Integration Tests (20%)                │
│                    ╱─────────────╲  • API endpoints                        │
│                   ╱               ╲ • Database queries                     │
│                  ╱      Unit       ╲ Unit Tests (70%)                      │
│                 ╱───────────────────╲ • Functions                          │
│                ╱                     ╲• Components                         │
│               ╱_______________________╲• Fast, cheap                       │
│                                                                             │
│  COVERAGE TARGET: 80% overall                                              │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Test Types

| Type | Tool | What We Test | Example |
|------|------|--------------|---------|
| **Unit** | Vitest | Functions, components | `formatDate()`, Button rendering |
| **Integration** | Vitest | API routes, DB | POST /api/subscribe creates subscription |
| **E2E** | Playwright | User flows | Login → Subscribe → Read Quick Read |
| **Visual** | Playwright | UI regression | Screenshot comparison |
| **Performance** | Lighthouse CI | Page speed | LCP < 2.5s |

### Example Tests

```typescript
// Unit Test - lib/utils/formatDate.test.ts
import { formatDate } from './formatDate';

describe('formatDate', () => {
  it('formats date as relative time for recent dates', () => {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    expect(formatDate(oneHourAgo)).toBe('1h ago');
  });
  
  it('formats date as full date for older dates', () => {
    const oldDate = new Date('2024-01-15');
    expect(formatDate(oldDate)).toBe('Jan 15, 2024');
  });
});
```

```typescript
// Integration Test - api/subscribe.test.ts
import { POST } from '@/app/api/subscribe/route';
import { prisma } from '@/lib/prisma';

describe('POST /api/subscribe', () => {
  beforeEach(async () => {
    await prisma.subscription.deleteMany();
  });
  
  it('creates a subscription for authenticated user', async () => {
    const request = new Request('http://localhost/api/subscribe', {
      method: 'POST',
      body: JSON.stringify({ newspaperId: 'test-newspaper-id' }),
    });
    
    const response = await POST(request);
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.subscription).toBeDefined();
  });
});
```

```typescript
// E2E Test - tests/e2e/quick-read.spec.ts
import { test, expect } from '@playwright/test';

test('user can read Quick Read summary', async ({ page }) => {
  // Login
  await page.goto('/login');
  await page.click('button:has-text("Continue with Google")');
  
  // Navigate to Explore
  await page.goto('/explore');
  
  // Click on a newsletter
  await page.click('[data-testid="newsletter-card"]');
  
  // Verify Quick Read content
  await expect(page.locator('[data-testid="quick-read-summary"]')).toBeVisible();
  await expect(page.locator('[data-testid="key-takeaways"]')).toBeVisible();
  
  // Verify can navigate to full article
  await page.click('button:has-text("Read Full Article")');
  await expect(page.locator('article')).toBeVisible();
});
```

---

## 🚨 Incident Response

### Incident Severity Levels

| Level | Description | Response Time | Examples |
|-------|-------------|---------------|----------|
| **SEV1** | Complete outage | 15 min | Site down, data loss |
| **SEV2** | Major degradation | 1 hour | AI features broken, auth failing |
| **SEV3** | Minor impact | 4 hours | One feature broken, slow performance |
| **SEV4** | Low impact | 24 hours | UI bug, cosmetic issue |

### Incident Response Process

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     INCIDENT RESPONSE PROCESS                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  1. DETECT (0-5 min)                                                        │
│     ├── Automated alert (PagerDuty, Azure Alerts)                          │
│     ├── User report                                                        │
│     └── Internal discovery                                                 │
│                                                                             │
│  2. TRIAGE (5-15 min)                                                       │
│     ├── Assign severity level                                              │
│     ├── Notify on-call engineer                                            │
│     ├── Create incident channel (#inc-YYYY-MM-DD)                         │
│     └── Start incident document                                            │
│                                                                             │
│  3. CONTAIN (15-60 min)                                                     │
│     ├── Identify immediate mitigation                                      │
│     │   └── Rollback? Feature flag? Scale up?                             │
│     ├── Implement containment                                              │
│     └── Verify bleeding stopped                                            │
│                                                                             │
│  4. COMMUNICATE (Throughout)                                                │
│     ├── Status page update                                                 │
│     ├── Internal Slack updates (every 30 min)                              │
│     └── Customer communication (if needed)                                 │
│                                                                             │
│  5. RESOLVE (Time varies)                                                   │
│     ├── Root cause fix                                                     │
│     ├── Verify fix                                                         │
│     └── All-clear announcement                                             │
│                                                                             │
│  6. POST-MORTEM (Within 48h)                                                │
│     ├── Document timeline                                                  │
│     ├── Root cause analysis                                                │
│     ├── Action items                                                       │
│     └── Share learnings                                                    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Post-Mortem Template

```markdown
# Incident Post-Mortem: [Title]

**Date**: YYYY-MM-DD
**Duration**: X hours Y minutes
**Severity**: SEV1/2/3/4
**Author**: [Name]

## Summary
One-paragraph summary of what happened.

## Impact
- Users affected: X
- Duration: Y
- Revenue impact: $Z (if applicable)

## Timeline
| Time (UTC) | Event |
|------------|-------|
| 14:00 | Alert fired for high error rate |
| 14:05 | On-call acknowledged |
| 14:15 | Identified database connection pool exhaustion |
| 14:30 | Increased pool size, errors resolved |
| 14:45 | All-clear announced |

## Root Cause
Technical explanation of what caused the incident.

## Contributing Factors
- Factor 1
- Factor 2

## What Went Well
- Quick detection (5 min)
- Clear escalation path

## What Could Be Improved
- Need runbook for connection pool issues
- Alert threshold too high

## Action Items
| Action | Owner | Due Date |
|--------|-------|----------|
| Add connection pool monitoring | @engineer | 2024-02-01 |
| Create runbook | @ops | 2024-02-05 |
| Review alert thresholds | @sre | 2024-02-01 |

## Lessons Learned
Key takeaways for the team.
```

---

## 📊 Monitoring & Alerting

### Monitoring Stack

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     MONITORING ARCHITECTURE                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  APPLICATION                       INFRASTRUCTURE                           │
│  ───────────                       ──────────────                           │
│  ┌─────────────────┐              ┌─────────────────┐                      │
│  │  Application    │              │  Azure Monitor  │                      │
│  │  Insights       │              │                 │                      │
│  │  • Requests     │              │  • CPU/Memory   │                      │
│  │  • Exceptions   │              │  • Disk I/O     │                      │
│  │  • Dependencies │              │  • Network      │                      │
│  │  • Custom events│              │                 │                      │
│  └────────┬────────┘              └────────┬────────┘                      │
│           │                                │                               │
│           └───────────────┬────────────────┘                               │
│                           ▼                                                │
│                  ┌─────────────────┐                                       │
│                  │   Log Analytics │                                       │
│                  │   Workspace     │                                       │
│                  └────────┬────────┘                                       │
│                           │                                                │
│           ┌───────────────┼───────────────┐                               │
│           ▼               ▼               ▼                               │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐                          │
│  │   Alerts    │ │  Dashboards │ │   Reports   │                          │
│  │  (PagerDuty)│ │  (Grafana)  │ │  (Weekly)   │                          │
│  └─────────────┘ └─────────────┘ └─────────────┘                          │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Key Metrics & Alerts

| Metric | Warning | Critical | Action |
|--------|---------|----------|--------|
| Error rate | >1% | >5% | Investigate, possible rollback |
| P95 latency | >3s | >5s | Check DB, scale up |
| CPU usage | >70% | >90% | Scale up instances |
| Memory | >80% | >95% | Check for leaks, restart |
| DB connections | >80% pool | >95% pool | Increase pool size |
| AI API errors | >5% | >15% | Check provider status |

---

## 🎤 Interview Questions & Answers

### Q: "Describe your CI/CD pipeline"

> "We have a fully automated pipeline on GitHub Actions:
> 
> **Build** (2 min): Checkout, install dependencies, build Next.js app. We cache npm dependencies for speed.
> 
> **Test** (3 min parallel): Linting, type checking, unit tests, E2E tests with Playwright. All run in parallel.
> 
> **Security** (2 min): npm audit, CodeQL for SAST, secrets scanning.
> 
> **Deploy Staging** (3 min): Deploy to Azure App Service staging slot, run smoke tests.
> 
> **Deploy Production**: Manual approval, then zero-downtime slot swap. Verification, then Slack notification.
> 
> End-to-end takes about 11 minutes for a commit to reach production. We deploy 5-10 times per week."

### Q: "How do you handle production incidents?"

> "We follow a structured incident response process:
> 
> **Detect**: Automated alerts via Azure Monitor. We alert on error rate, latency, and availability.
> 
> **Triage**: On-call assesses severity. SEV1 means all-hands, SEV3 can wait for business hours.
> 
> **Contain**: First priority is stopping the bleeding. Often that's a rollback or feature flag toggle.
> 
> **Communicate**: Status page update, internal Slack updates every 30 minutes.
> 
> **Resolve**: Fix root cause, verify in staging, deploy.
> 
> **Post-mortem**: Within 48 hours, document timeline, root cause, and action items. Most importantly - blameless culture. We focus on systems, not individuals."

### Q: "What's your testing strategy?"

> "We follow the testing pyramid:
> 
> **Unit tests** (70%): Fast, isolated tests for functions and components. We run these on every commit.
> 
> **Integration tests** (20%): Test API endpoints with real database. Important for catching data layer issues.
> 
> **E2E tests** (10%): Playwright tests for critical user flows - login, subscribe, read. Slower but catch real issues.
> 
> We target 80% code coverage but prioritize meaningful tests over coverage numbers. Our philosophy: test behavior, not implementation.
> 
> For AI features, we do snapshot testing of prompts and regression testing on output quality."

### Q: "How do you handle rollbacks?"

> "We use blue-green deployments with Azure App Service slots:
> 
> **Zero-downtime**: Production runs on one slot, staging on another. Deployment goes to staging, then we swap.
> 
> **Instant rollback**: If something goes wrong, we swap back. Takes seconds, not minutes.
> 
> **Database compatibility**: We design migrations to be backwards-compatible. Add columns before using them, don't rename or drop.
> 
> **Feature flags**: For risky features, we deploy code but keep it disabled. We can turn features on/off without deploying.
> 
> In the last 6 months, we've done 2 rollbacks. Both were under 5 minutes from detection to resolution."

---

## 🔗 Related Documents

- [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md) - Master overview
- [SUBMASTER_AZURE.md](./SUBMASTER_AZURE.md) - Azure infrastructure
- [SUBMASTER_TECHNICAL.md](./SUBMASTER_TECHNICAL.md) - System architecture
- [SUBMASTER_SECURITY.md](./SUBMASTER_SECURITY.md) - Security practices

---

*Sub-Master: DevOps & CI/CD v1.0*
*Parent: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*
