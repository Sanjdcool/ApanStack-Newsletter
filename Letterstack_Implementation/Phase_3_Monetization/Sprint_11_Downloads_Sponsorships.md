# Sprint 11: Digital Downloads + Sponsorships

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 3 — Monetization | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Secure digital file download delivery and build paid newsletter sponsorship marketplace UI.
> **Prerequisites**: Sprint 10 (Stripe webhook, orders working)
> **Model Split**: ~50% Opus / ~50% Sonnet

---

##  Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| Product model | `prisma/schema.prisma` |  ProductType (SUBSCRIPTION/ONE_TIME/DIGITAL_DOWNLOAD) — EXISTS |
| Order model | `prisma/schema.prisma` |  OrderStatus enum, paymentProvider — EXISTS |
| Monetize API | `app/api/monetize/products/` |  CRUD exists — check if fileUrl is stored |
| File delivery | `app/api/monetize/products/` |  No secure download endpoint |
| Sponsorship model | `prisma/schema.prisma` |  No Sponsorship or SponsorshipSlot model |
| File storage | `lib/` |  No storage helper (S3/Vercel Blob) |

### Sprint 11 Task Classification
```
 SKIP:
  - Product/Order schema (exists)
  - /api/monetize/products CRUD (exists)
  - Discount system (exists)

 UPGRADE:
  - Product CRUD: add fileKey field for digital downloads
  - Order: add fileAccessExpiry for time-limited downloads

 BUILD:
  - Secure signed download URL endpoint (time-limited S3/Vercel Blob)
  - File upload endpoint for creators
  - Sponsorship schema + API
  - Sponsorship marketplace UI
```

---

##  Sprint Checklist

### Day 1 — Digital Download File Storage

- [ ] **T1.1**  Choose storage: Vercel Blob (simpler for Next.js) or AWS S3 with presigned URLs
- [ ] **T1.2**  Install storage SDK: `npm install @vercel/blob` OR `npm install @aws-sdk/client-s3`
- [ ] **T1.3**  Add to `Product` model:
  - `fileKey String?` — storage key (NOT a public URL)
  - `fileSize Int?` — file size in bytes
  - `fileMimeType String?`
- [ ] **T1.4**  Add to `Order` model:
  - `downloadCount Int @default(0)`
  - `maxDownloads Int @default(3)`
  - `downloadExpiresAt DateTime?`
- [ ] **T1.5**  Run `npx prisma migrate dev --name sprint11-digital-downloads`
- [ ] **T1.6**  Create `POST /api/monetize/products/upload-file`:
  - Accept multipart file upload
  - Store to Vercel Blob / S3 with a private key (NOT public URL)
  - Return `{ fileKey }` to store in product

### Day 2 — Secure Download Endpoint

> **Critical**: Never return the raw S3/Blob URL. Always use time-limited signed URLs.

- [ ] **T2.1**  Create `GET /api/orders/[id]/download`:
  - Verify session user owns this Order (`canAccessOrder()` in lib/authz.ts)
  - Verify Order.status = COMPLETED
  - Check `downloadCount < maxDownloads` AND `downloadExpiresAt > now()`
  - Generate signed URL (Vercel Blob or AWS presigned URL, 15-minute expiry)
  - Increment `downloadCount`
  - Redirect 302 to signed URL
- [ ] **T2.2**  Create `lib/storage.ts`:
  - `generateSignedDownloadUrl(fileKey, expiresInSeconds)` — returns time-limited URL
  - `uploadFile(file, key)` — uploads to storage
  - `deleteFile(key)` — removes from storage
- [ ] **T2.3**  After successful Stripe webhook in Sprint 10: set `Order.downloadExpiresAt = +30 days`
- [ ] **T2.4**  Add download link to order confirmation email
- [ ] **T2.5**  Create `app/orders/[id]/page.tsx` — order details + download button

### Day 3 — Sponsorship Schema + API

- [ ] **T3.1**  Add to `prisma/schema.prisma`:
  ```
  enum SponsorshipStatus {
    AVAILABLE
    PENDING
    CONFIRMED
    DELIVERED
    CANCELLED
  }
  model SponsorshipSlot {
    id            String  @id @default(cuid())
    publicationId String
    slotDate      DateTime
    price         Decimal
    description   String?
    status        SponsorshipStatus @default(AVAILABLE)
    sponsorshipId String? @unique
    publication   Publication @relation(...)
    sponsorship   Sponsorship? @relation(...)
  }
  model Sponsorship {
    id            String  @id @default(cuid())
    slotId        String  @unique
    sponsorName   String
    sponsorEmail  String
    adCopy        String  @db.Text
    adUrl         String?
    status        SponsorshipStatus @default(PENDING)
    price         Decimal
    paidAt        DateTime?
    createdAt     DateTime @default(now())
    slot          SponsorshipSlot @relation(...)
  }
  ```
- [ ] **T3.2**  Run `npx prisma migrate dev --name sprint11-sponsorships`
- [ ] **T3.3**  Create sponsorship CRUD:
  - `GET/POST /api/sponsorships/slots` — creator manages available slots
  - `POST /api/sponsorships/inquire` — sponsor submits inquiry
  - `PATCH /api/sponsorships/[id]/confirm` — creator confirms
  - `PATCH /api/sponsorships/[id]/deliver` — marks as delivered

### Day 4 — Sponsorship UI

- [ ] **T4.1**  Create `app/dashboard/monetize/sponsorships/page.tsx`:
  - List available/upcoming slots with calendar view
  - Status chips (Available/Pending/Confirmed/Delivered)
  - "Add slot" button
- [ ] **T4.2**  Create public `app/[publicationSlug]/sponsor/page.tsx`:
  - Public-facing sponsorship inquiry page
  - Shows available slots, pricing, audience stats
  - Inquiry form (sponsor name, email, message, preferred slot)
- [ ] **T4.3**  Create `components/sponsorship-calendar.tsx` — visual calendar of slots

### Day 5 — Integration + Polish

- [ ] **T5.1**  Add file download link to `app/dashboard/monetize/orders/page.tsx`
- [ ] **T5.2**  Test full digital download flow: buy product  receive order  click download  get file
- [ ] **T5.3**  Test download expiry: expired download  show "download expired" message
- [ ] **T5.4**  Test max downloads: after 3 downloads  show "download limit reached"
- [ ] **T5.5**  Run `npm run build` — zero TypeScript errors

---

##  AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| Secure signed download URL (T2.1–T2.2) |  Opus | Security-critical — cannot expose raw storage URLs |
| Download limit + expiry enforcement |  Opus | Business rule must not have bypass |
| lib/storage.ts |  Opus | Abstraction over storage provider, must be correct |
| Sponsorship schema |  Sonnet | Clear relational model |
| Sponsorship UI |  Sonnet | Standard CRUD UI |
| Calendar component |  Sonnet | Standard UI |

---

##  Files to Create / Modify

### Create (new files)
- `lib/storage.ts` — Storage abstraction (Vercel Blob or S3)
- `app/api/monetize/products/upload-file/route.ts`
- `app/api/orders/[id]/download/route.ts`
- `app/api/sponsorships/slots/route.ts`
- `app/api/sponsorships/inquire/route.ts`
- `app/api/sponsorships/[id]/route.ts`
- `app/orders/[id]/page.tsx`
- `app/dashboard/monetize/sponsorships/page.tsx`
- `app/[publicationSlug]/sponsor/page.tsx`
- `components/sponsorship-calendar.tsx`

### Modify (read before editing)
- `prisma/schema.prisma` — Add fileKey to Product, download fields to Order, Sponsorship models
- `app/api/webhooks/stripe/route.ts` — Set downloadExpiresAt on order completion
- `lib/authz.ts` — Add canAccessOrder() helper

### Do NOT Recreate
- Product/Order/Discount CRUD — exists, only add file upload endpoint
- Monetize dashboard page — extend, don't rewrite

---

##  Definition of Done

- [ ] Creator uploads a PDF product, it's stored with a private key (not public URL)
- [ ] Buyer receives a download link that expires in 15 minutes
- [ ] Download link after 3 uses shows "limit reached" error
- [ ] Raw storage URL is never exposed in any response
- [ ] Creator creates a sponsorship slot with a date and price
- [ ] Public sponsor page shows available slots with inquiry form
- [ ] Sponsor submits inquiry  creator sees it in dashboard
- [ ] `npm run build` — zero TypeScript errors
