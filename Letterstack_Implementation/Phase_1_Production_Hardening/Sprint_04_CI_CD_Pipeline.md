# Sprint 04: CI/CD Pipeline

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 1 — Production Hardening | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Automated tests, GitHub Actions CI, staging environment, one-command deployment.
> **Prerequisites**: Sprint 02 complete (Sentry), Sprint 03 complete (schema + security)
> **Model Split**: ~30% Opus / ~70% Sonnet

---

## 📋 Sprint Checklist

### Day 1 — Unit Testing Setup
- [ ] **T1.1** 🟢 Install: `npm install -D vitest @vitest/ui @testing-library/react jsdom`
- [ ] **T1.2** 🟢 Create `vitest.config.ts` — configure jsdom environment, resolve `@/` alias
- [ ] **T1.3** 🟢 Write unit tests for `lib/rate-limit.ts` — mock Redis, test window logic
- [ ] **T1.4** 🟢 Write unit tests for `lib/authz.ts` — mock Prisma, test allow/deny cases
- [ ] **T1.5** 🟢 Write unit tests for `lib/validators.ts` — test each Zod schema edge cases
- [ ] **T1.6** 🟢 Add `"test": "vitest run"` and `"test:watch": "vitest"` scripts to `package.json`

### Day 2 — GitHub Actions CI Workflow
- [ ] **T2.1** 🔴 Design CI workflow: install → lint → type-check → test → build (in that order, fail fast)
- [ ] **T2.2** 🟢 Create `.github/workflows/ci.yml` — triggers on PR to `main` and `develop`
- [ ] **T2.3** 🟢 Add PostgreSQL service container to CI workflow (for Prisma migration test)
- [ ] **T2.4** 🟢 Add CI step: `npx prisma migrate deploy` against test DB
- [ ] **T2.5** 🟢 Add CI step: `npm run build` to catch TypeScript + build errors
- [ ] **T2.6** 🟢 Configure CI to cache `node_modules` between runs for speed

### Day 3 — Staging Environment
- [ ] **T3.1** 🟢 Document staging environment setup (separate DB, Redis, `.env.staging`)
- [ ] **T3.2** 🟢 Create `scripts/deploy-staging.sh` — pull latest, migrate, restart worker, restart app
- [ ] **T3.3** 🟢 Add staging deploy step to GitHub Actions: auto-deploy `develop` branch to staging
- [ ] **T3.4** 🔴 Define staging-to-production promotion criteria (manual gate — human approval in GH Actions)
- [ ] **T3.5** 🟢 Add environment label to Health endpoint response: `{ env: "staging" | "production" }`

### Day 4 — Linting & Code Quality
- [ ] **T4.1** 🟢 Ensure ESLint config covers all files: `eslint.config.mjs` with Next.js + TypeScript rules
- [ ] **T4.2** 🟢 Add Prettier config: `.prettierrc` — tabs vs spaces, single quotes, trailing comma
- [ ] **T4.3** 🟢 Run `npx eslint . --fix` + `npx prettier --write .` — fix all existing violations
- [ ] **T4.4** 🟢 Add husky pre-commit hook: lint-staged runs ESLint + Prettier on changed files
- [ ] **T4.5** 🟢 Install: `npm install -D husky lint-staged`

### Day 5 — Documentation & Secrets Audit
- [ ] **T5.1** 🟢 Update `README.md`: add "Getting Started" section pointing to Environment_Setup.md
- [ ] **T5.2** 🟢 Document all required GitHub Actions secrets in `Shared/Environment_Setup.md`
- [ ] **T5.3** 🔴 Secrets audit: verify no `.env` files committed, `git log --all -- '*.env*'` clean
- [ ] **T5.4** 🟢 Add `.env*.local` to `.gitignore` (verify it's there)
- [ ] **T5.5** 🟢 Create `CONTRIBUTING.md` — branch naming, PR template, how to run tests

---

## 🤖 AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| CI pipeline architecture | 🔴 Opus | Ordering matters — fail fast design, caching strategy |
| Staging vs production gate definition | 🔴 Opus | Requires judgment on risk management |
| Secrets audit | 🔴 Opus | Security sweep — must be thorough |
| GitHub Actions YAML | 🟢 Sonnet | Well-documented format, standard patterns |
| Vitest config | 🟢 Sonnet | Config file with known API |
| Unit test files | 🟢 Sonnet | Given spec → write tests |
| Deploy scripts | 🟢 Sonnet | Shell scripting, standard devops patterns |
| Pre-commit hooks setup | 🟢 Sonnet | husky + lint-staged docs are clear |

---

## 🔧 Key Implementation Notes

### GitHub Actions CI Workflow
```yaml
# .github/workflows/ci.yml
name: CI

on:
  pull_request:
    branches: [main, develop]
  push:
    branches: [develop]

jobs:
  ci:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: letterstack_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v4
      
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - run: npm ci
      
      - run: npx prisma migrate deploy
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/letterstack_test

      - run: npm run lint
      
      - run: npx tsc --noEmit
      
      - run: npm test
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/letterstack_test
      
      - run: npm run build
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/letterstack_test
          AUTH_SECRET: test_secret_for_build
```

### Required GitHub Actions Secrets
```
DATABASE_URL         → production DB connection string
AUTH_SECRET          → NextAuth secret
RESEND_API_KEY       → email sending
STRIPE_SECRET_KEY    → payments
SENTRY_AUTH_TOKEN    → source maps upload
```

### Vitest Config
```typescript
// vitest.config.ts
import { defineConfig } from "vitest/config";
import { resolve } from "path";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "./"),
    },
  },
});
```

---

## 📁 Files to Create / Modify

### Create
- `.github/workflows/ci.yml` — GitHub Actions CI
- `vitest.config.ts` — Vitest configuration
- `lib/rate-limit.test.ts` — Unit tests for rate limiter
- `lib/authz.test.ts` — Unit tests for auth helpers
- `lib/validators.test.ts` — Unit tests for Zod schemas
- `scripts/deploy-staging.sh` — Staging deploy script
- `.prettierrc` — Prettier config
- `.husky/pre-commit` — (via husky init)
- `CONTRIBUTING.md` — Contributor guide

### Modify
- `package.json` — Add test scripts, lint-staged config
- `README.md` — Quick start section

---

## ✅ Definition of Done

- [ ] `npm test` passes all unit tests
- [ ] GitHub Actions CI triggers on PR — visible in PR checks
- [ ] CI passes lint + type-check + test + build in sequence
- [ ] CI fails and shows clear error if any step breaks
- [ ] `git secrets` or manual review: no credentials in git history
- [ ] Pre-commit hook runs lint-staged on `git commit`
- [ ] Staging environment documented and accessible
- [ ] `npm run build` produces working standalone Docker build

---

## Phase 1 Gate ✅

After Sprint 04 completes, Phase 1 gate criteria should all be met:
- [ ] Email bounce webhook handler live and logging
- [ ] Double opt-in working end-to-end
- [ ] Sentry tracking errors in production
- [ ] Redis rate limiter live
- [ ] First `prisma migrate dev` migration committed
- [ ] GitHub Actions CI passing on every PR

Phase 2 (Feature Completeness) can begin.
