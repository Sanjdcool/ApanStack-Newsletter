# Letterstack

Letterstack is a creator-first newsletter and audience platform built with Next.js, Prisma, and PostgreSQL.

## Current Status

- Beta Sprint 02 in progress
- Foundation, monetization, and core analytics are complete
- Latest tracker: `PROJECT_TRACKER.md`

## What Is Implemented

- Authentication and onboarding
  - NextAuth v5 (credentials, Google, GitHub)
  - Creator onboarding and publication setup
  - Invite-only beta controls

- Publishing and reader experience
  - Rich post editor (Tiptap)
  - Draft and publish flows
  - Post engagement (likes, comments, restacks)
  - Reader feed and public profiles

- Email delivery and campaign operations
  - Campaign create/send/schedule flows
  - BullMQ email worker
  - Resend webhook handling (with signature validation)
  - Open and click tracking
  - Unsubscribe token flow and bounce safeguards

- Monetization
  - Subscription tiers and feature gating
  - Stripe and Razorpay webhook flows
  - Paid newsletter checkout
  - Digital product purchases and signed downloads
  - Discount codes and revenue views

- Security and reliability work already done
  - Ownership checks for key routes (IDOR protections)
  - Zod request validation and safe query projections
  - CSP/HSTS/X-Frame-Options in middleware and headers
  - XSS hardening for post HTML rendering
  - Health endpoint (`/api/health`)

- Testing
  - Unit and integration suites with Vitest
  - Beta validation tests for billing, downloads, analytics, and webhooks

## Known Gaps

- Sentry is not integrated yet (planned in S02)
- Production Redis/rate-limit hardening is pending (S02)

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Prisma ORM + PostgreSQL
- NextAuth v5
- BullMQ + Redis
- Resend (email)
- Stripe + Razorpay (payments)
- Tailwind CSS + shadcn/ui

## Getting Started

1. Install dependencies

```bash
npm install
```

2. Set environment variables

```bash
cp .env.example .env
```

3. Prepare database

```bash
npx prisma generate
npx prisma db push
```

4. Run locally

```bash
npm run dev
```

App runs at `http://localhost:3000`.

## Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run test
npm run test:coverage
npm run db:push
npm run db:migrate
npm run db:studio
npm run sprint:audit
```

## Key Docs

- Project tracker: `PROJECT_TRACKER.md`
- Run/setup details: `SETUP_AND_RUN.md`
- Env and integration setup:
  - `RESEND_SETUP.md`
  - `RAZORPAY_SETUP.md`
- Architecture/planning:
  - `Letterstack_Planning/`
  - `Letterstack_Implementation/`

## Next Milestones (from tracker)

- B02 T5.2: verify environment variable docs
- B02 T5.3: beta tag and release prep
- B02 T5.5/T5.6: final build + dependency audit gates

