# 🗄️ Database Schema Evolution — Letterstack

> Log every schema change here. Include sprint, migration name, and description.
> Before creating a new migration, check this file for conflicts.

---

## Current Schema State (Post Phase 0)

### Key Changes Made in Phase 0
1. **Removed** `razorpayKeySecret String?` from `PaymentSettings` model — now stored in environment variable only
2. **Verified** all relations and indexes are correct
3. **Added** `db:migrate` and `db:migrate:prod` scripts to `package.json`

---

## Migration Log

| Sprint | Migration Name | Date | Description |
|--------|--------------|------|-------------|
| S00 | initial baseline | - | Starting schema — all existing tables |
| *(future sprints logged here)* | | | |

---

## Planned Schema Changes by Sprint

### Sprint 03 — Schema, Auth & Security
```sql
-- Add email verification + GDPR fields
ALTER TABLE subscribers ADD COLUMN verified_at TIMESTAMP;
ALTER TABLE subscribers ADD COLUMN unsubscribed_at TIMESTAMP;
ALTER TABLE subscribers ADD COLUMN gdpr_consent BOOLEAN DEFAULT false;
ALTER TABLE subscribers ADD COLUMN gdpr_consent_at TIMESTAMP;
```

**Prisma additions:**
```prisma
model Subscriber {
  // ... existing fields ...
  verifiedAt    DateTime?
  unsubscribedAt DateTime?
  gdprConsent   Boolean   @default(false)
  gdprConsentAt DateTime?
}
```

**Migration command:**
```bash
npx prisma migrate dev --name sprint-03-gdpr-subscriber-fields
```

---

### Sprint 05 — Creator Analytics
```prisma
// Email open tracking
model EmailOpen {
  id           String   @id @default(cuid())
  campaignId   String
  subscriberId String
  openedAt     DateTime @default(now())
  ipAddress    String?
  userAgent    String?
  campaign     Campaign    @relation(fields: [campaignId], references: [id])
  subscriber   Subscriber  @relation(fields: [subscriberId], references: [id])

  @@unique([campaignId, subscriberId])  // one open per subscriber per campaign
  @@index([campaignId])
  @@index([subscriberId])
}

// Click tracking
model EmailClick {
  id           String   @id @default(cuid())
  campaignId   String
  subscriberId String
  linkUrl      String
  clickedAt    DateTime @default(now())
  campaign     Campaign    @relation(fields: [campaignId], references: [id])
  subscriber   Subscriber  @relation(fields: [subscriberId], references: [id])

  @@index([campaignId])
}

// Subscriber growth snapshot (time series)
model SubscriberSnapshot {
  id              String   @id @default(cuid())
  publicationId   String
  count           Int
  snapshotDate    DateTime @default(now())
  publication     Publication @relation(fields: [publicationId], references: [id])

  @@index([publicationId, snapshotDate])
}
```

**Migration command:**
```bash
npx prisma migrate dev --name sprint-05-email-tracking-analytics
```

---

### Sprint 06 — Audience Growth Tools

```prisma
// Referral program
model ReferralCode {
  id            String   @id @default(cuid())
  subscriberId  String   @unique
  code          String   @unique
  uses          Int      @default(0)
  maxUses       Int?
  createdAt     DateTime @default(now())
  subscriber    Subscriber @relation(fields: [subscriberId], references: [id])
  referrals     Referral[]
}

model Referral {
  id              String   @id @default(cuid())
  referralCodeId  String
  referredEmail   String
  convertedAt     DateTime?
  createdAt       DateTime @default(now())
  referralCode    ReferralCode @relation(fields: [referralCodeId], references: [id])
}

// Drip sequence
model DripSequence {
  id            String   @id @default(cuid())
  publicationId String
  name          String
  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())
  steps         DripStep[]
  publication   Publication @relation(fields: [publicationId], references: [id])
}

model DripStep {
  id             String   @id @default(cuid())
  sequenceId     String
  delayDays      Int      @default(0)
  subject        String
  contentHtml    String
  position       Int
  sequence       DripSequence @relation(fields: [sequenceId], references: [id])
}
```

**Migration command:**
```bash
npx prisma migrate dev --name sprint-06-referrals-drip-sequences
```

---

### Sprint 09 — Subscription Tiers

```prisma
enum PlanTier {
  FREE
  PRO
  CREATOR
}

model UserSubscription {
  id                String   @id @default(cuid())
  userId            String   @unique
  tier              PlanTier @default(FREE)
  stripeCustomerId  String?  @unique
  stripeSubId       String?  @unique
  currentPeriodEnd  DateTime?
  cancelAtPeriodEnd Boolean  @default(false)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  user              User     @relation(fields: [userId], references: [id])
}
```

**Migration command:**
```bash
npx prisma migrate dev --name sprint-09-user-subscription-tiers
```

---

### Sprint 10 — Creator Paywall

```prisma
enum PostVisibility {
  PUBLIC
  SUBSCRIBERS_ONLY
  PAID_ONLY
}

// Add to Post model:
model Post {
  // ... existing ...
  visibility    PostVisibility @default(PUBLIC)
  paywallTeaser String?        // Preview text shown to non-subscribers
}

model PaidSubscriber {
  id              String   @id @default(cuid())
  subscriberId    String
  publicationId   String
  stripeSubId     String   @unique
  tier            String   @default("paid")
  startedAt       DateTime @default(now())
  expiresAt       DateTime?
  subscriber      Subscriber  @relation(fields: [subscriberId], references: [id])
  publication     Publication @relation(fields: [publicationId], references: [id])

  @@unique([subscriberId, publicationId])
}
```

**Migration command:**
```bash
npx prisma migrate dev --name sprint-10-post-paywall-paid-subscribers
```

---

### Sprint 13 — Audience Intelligence

```prisma
model SubscriberEngagement {
  id              String   @id @default(cuid())
  subscriberId    String   @unique
  publicationId   String
  openRate        Float    @default(0)
  clickRate       Float    @default(0)
  engagementScore Float    @default(0)   // 0-100
  churnRisk       Float    @default(0)   // 0-1 probability
  tier            String   @default("cold") // cold/warm/hot
  lastCalculated  DateTime @default(now())
  subscriber      Subscriber  @relation(fields: [subscriberId], references: [id])
  publication     Publication @relation(fields: [publicationId], references: [id])
}
```

**Migration command:**
```bash
npx prisma migrate dev --name sprint-13-subscriber-engagement-scoring
```

---

### Sprint 16 — RAG & Semantic Layer

```prisma
// Requires pgvector extension in PostgreSQL
// Run: CREATE EXTENSION vector;

model PostEmbedding {
  id          String   @id @default(cuid())
  postId      String
  chunkIndex  Int
  chunkText   String
  embedding   Unsupported("vector(1536)")  // OpenAI text-embedding-3-small
  createdAt   DateTime @default(now())
  post        Post     @relation(fields: [postId], references: [id], onDelete: Cascade)

  @@index([postId])
}
```

**Migration command:**
```bash
# First enable extension:
# psql -d your_db -c "CREATE EXTENSION IF NOT EXISTS vector;"
npx prisma migrate dev --name sprint-16-post-embeddings-pgvector
```

---

## Schema Design Rules

1. **Every table** has `id String @id @default(cuid())` and timestamps
2. **Every foreign key** has a named `@@index`
3. **Unique constraints** documented in comments when non-obvious
4. **Enums** defined in Prisma schema (not inline SQL)
5. **Never** store sensitive keys in DB — use environment variables
6. **Soft deletes**: add `deletedAt DateTime?` instead of hard deleting users/subscriptions
7. **Migration naming**: `sprint-XX-brief-description` (kebab-case, sprint number prefix)
