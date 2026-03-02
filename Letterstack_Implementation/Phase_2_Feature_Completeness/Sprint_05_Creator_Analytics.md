# Sprint 05: Creator Analytics Dashboard

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 2 — Feature Completeness | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Complete the analytics pipeline — add tracking endpoints (pixel + click), build chart UI, add time-series subscriber growth.
> **Prerequisites**: Sprint 01 complete (BullMQ wired, SubscriberEngagement populated), Sprint 03 complete (authz helpers)
> **Model Split**: ~40% Opus / ~60% Sonnet

---

##  Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| SubscriberEngagement schema | `prisma/schema.prisma` |  Model exists: opened, clicked, linksClicked[], openedAt, clickedAt |
| EmailCampaign stats schema | `prisma/schema.prisma` |  totalSent, totalOpened, totalClicked, totalBounced fields exist |
| Dashboard | `app/dashboard/page.tsx` |  Server component, queries basic counts — **NO CHARTS** |
| Stats client | `components/stats-client.tsx` |  Exists — check what it currently renders |
| Tracking endpoints | `app/api/track/` |  **DOES NOT EXIST** — tracking pixel and click redirect not built |
| SubscriberSnapshot | `prisma/schema.prisma` |  **DOES NOT EXIST** — no time-series data for growth chart |
| Chart components | `components/` |  No chart components — no recharts or similar installed |

### Sprint 05 Task Classification
```
 SKIP:
  - SubscriberEngagement model (fully built — has all fields)
  - EmailCampaign stats fields (fully built — just not populated correctly)
  - Dashboard page server component (exists — just needs chart UI added)

 UPGRADE (connect existing schema to tracking):
  - Campaign send worker: inject tracking pixel URL into email HTML
  - Campaign send worker: inject click-tracking redirect into links

 BUILD:
  - /api/track/open/[campaignId]/[subscriberId].gif — tracking pixel
  - /api/track/click/[campaignId]/[subscriberId] — click redirect
  - SubscriberSnapshot model — daily subscriber counts for growth chart
  - Analytics chart components (subscriber-growth, campaign-stats, open-rate)
  - Analytics API endpoints (aggregated data for charts)
```

---

##  Sprint Checklist

### Day 1 — Tracking Pixel + Click Redirect Endpoints

> The `SubscriberEngagement` model already has `opened`, `clicked`, `openedAt`, `clickedAt` fields — they just need endpoints to populate them.

- [ ] **T1.1**  Create `app/api/track/open/[campaignId]/[subscriberId]/route.ts`:
  - Return a 1x1 transparent GIF (Content-Type: image/gif)
  - Update `SubscriberEngagement.opened = true`, `openedAt = now()`
  - Update `EmailCampaign.totalOpened += 1`
  - Never return 404/500 to user (always return the pixel even on DB error)
- [ ] **T1.2**  Create `app/api/track/click/[campaignId]/[subscriberId]/route.ts`:
  - Accept `?url=<encoded-destination>` query param
  - Record click: `SubscriberEngagement.clicked = true`, append to `linksClicked[]`
  - Update `EmailCampaign.totalClicked += 1`
  - Redirect 302 to target URL
  - Validate destination URL is not SSRF-exploitable (allowlist check)
- [ ] **T1.3**  Update BullMQ campaign worker to inject tracking pixel into campaign HTML:
  - Append `<img src="${trackingPixelUrl}" width="1" height="1" />` before `</body>`
  - Replace `<a href="URL">` with `<a href="${clickTrackUrl}?url=${encodedURL}">`
- [ ] **T1.4**  Test: send test campaign  open email  confirm `opened=true` in SubscriberEngagement

### Day 2 — SubscriberSnapshot + Analytics API

- [ ] **T2.1**  Create `SubscriberSnapshot` model in schema:
  - `id`, `publicationId`, `date DateTime @unique`, `activeCount`, `totalCount`, `newToday`, `churnedToday`
- [ ] **T2.2**  Run `npx prisma migrate dev --name sprint05-subscriber-snapshot`
- [ ] **T2.3**  Create daily snapshot cron job: `lib/jobs/snapshot-subscribers.ts`
  - Count ACTIVE subscribers per publication, insert/upsert SubscriberSnapshot for today
  - Schedule with BullMQ `every: 24h` or Vercel Cron
- [ ] **T2.4**  Create `GET /api/analytics/subscriber-growth?publicationId=&days=30`:
  - Return: last N days of SubscriberSnapshot data
- [ ] **T2.5**  Create `GET /api/analytics/campaign-stats?publicationId=&limit=10`:
  - Return: last N campaigns with open rate %, click rate %, bounce rate %
- [ ] **T2.6**  Create `GET /api/analytics/engagement-overview?publicationId=`:
  - Return: avg open rate, avg click rate, total subscribers, active rate

### Day 3 — Chart Components

- [ ] **T3.1**  Install: `npm install recharts`
- [ ] **T3.2**  Create `components/charts/subscriber-growth-chart.tsx`:
  - Line chart: x = date, y = activeCount, with total as area fill
  - Shows last 30 days by default, supports 7/30/90 day toggle
- [ ] **T3.3**  Create `components/charts/campaign-stats-chart.tsx`:
  - Bar chart: campaigns on x-axis, grouped bars for open/click/bounce rates
- [ ] **T3.4**  Create `components/charts/open-rate-gauge.tsx`:
  - Radial bar / gauge showing avg open rate vs industry benchmark (20%)
- [ ] **T3.5**  Create `components/charts/top-posts-table.tsx`:
  - Table of top 5 posts by viewCount + likeCount (data already available)

### Day 4 — Analytics Dashboard Page

- [ ] **T4.1**  Read `app/dashboard/page.tsx` and `components/stats-client.tsx` — understand current layout
- [ ] **T4.2**  Create `app/dashboard/analytics/page.tsx` — new analytics page
- [ ] **T4.3**  Create `components/analytics-dashboard.tsx`:
  - Overview cards: subscribers, avg open rate, avg CTR, campaigns sent
  - SubscriberGrowthChart (30-day default)
  - CampaignStatsChart (last 10 campaigns)
  - TopPostsTable
- [ ] **T4.4**  Add "Analytics" link to `components/dashboard-sidebar.tsx`
- [ ] **T4.5**  Ensure all analytics API calls use `canAccessPublication()` from lib/authz.ts

### Day 5 — Polish + Testing

- [ ] **T5.1**  Add loading skeletons for all chart components (Suspense boundaries)
- [ ] **T5.2**  Add empty states: "No campaigns yet" / "No subscriber data yet"
- [ ] **T5.3**  Add date range picker (7d/30d/90d) to subscriber growth chart
- [ ] **T5.4**  Test click tracking redirect: verify invalid/SSRF URLs are blocked
- [ ] **T5.5**  Run `npm run build` — zero TypeScript errors

---

##  AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| Click redirect SSRF protection (T1.2) |  Opus | Security-critical — open redirect = SSRF vector |
| Tracking pixel injection in email HTML (T1.3) |  Opus | HTML manipulation must not break email rendering |
| SubscriberSnapshot schema |  Sonnet | Simple model with clear spec |
| Chart components |  Sonnet | Well-documented recharts API |
| Analytics API endpoints |  Sonnet | Aggregation queries, straightforward |
| Analytics dashboard layout |  Sonnet | UI composition |

---

##  Key Implementation Notes

### SSRF Protection for Click Redirect (T1.2)
```typescript
// app/api/track/click/[campaignId]/[subscriberId]/route.ts
const ALLOWED_PROTOCOLS = ["https:", "http:"];

function isSafeRedirectUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (!ALLOWED_PROTOCOLS.includes(parsed.protocol)) return false;
    // Block internal IPs
    if (/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/
        .test(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}
```

### Transparent Tracking Pixel (T1.1)
```typescript
// 1x1 transparent GIF (base64)
const TRACKING_PIXEL = Buffer.from(
  "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
  "base64"
);

return new Response(TRACKING_PIXEL, {
  headers: {
    "Content-Type": "image/gif",
    "Cache-Control": "no-store, no-cache, must-revalidate",
    Pragma: "no-cache",
  },
});
```

### Campaign Stats Aggregation (T2.5)
```typescript
// Computed fields for campaign stats
const campaigns = await prisma.emailCampaign.findMany({
  where: { publication: { userId } },
  select: { id: true, subject: true, totalSent: true, totalOpened: true, totalClicked: true, totalBounced: true, sentAt: true },
  orderBy: { sentAt: "desc" },
  take: 10,
});

return campaigns.map(c => ({
  ...c,
  openRate: c.totalSent > 0 ? (c.totalOpened / c.totalSent) * 100 : 0,
  clickRate: c.totalSent > 0 ? (c.totalClicked / c.totalSent) * 100 : 0,
  bounceRate: c.totalSent > 0 ? (c.totalBounced / c.totalSent) * 100 : 0,
}));
```

---

##  Files to Create / Modify

### Create (new files)
- `app/api/track/open/[campaignId]/[subscriberId]/route.ts` — Tracking pixel
- `app/api/track/click/[campaignId]/[subscriberId]/route.ts` — Click redirect with SSRF guard
- `app/api/analytics/subscriber-growth/route.ts`
- `app/api/analytics/campaign-stats/route.ts`
- `app/api/analytics/engagement-overview/route.ts`
- `app/dashboard/analytics/page.tsx`
- `components/analytics-dashboard.tsx`
- `components/charts/subscriber-growth-chart.tsx`
- `components/charts/campaign-stats-chart.tsx`
- `components/charts/open-rate-gauge.tsx`
- `components/charts/top-posts-table.tsx`
- `lib/jobs/snapshot-subscribers.ts`

### Modify (read before editing)
- `prisma/schema.prisma` — Add SubscriberSnapshot model
- `lib/workers/email-campaign-worker.ts` — Inject tracking pixel + click links
- `app/dashboard/page.tsx` or `components/stats-client.tsx` — Link to new analytics page
- `components/dashboard-sidebar.tsx` — Add Analytics nav item

### Do NOT Recreate
- `SubscriberEngagement` model — Already has all needed fields
- `EmailCampaign` stats fields (totalSent/Opened/Clicked/Bounced) — Already exist
- Dashboard server component — Just add links, build new analytics page separately

---

##  Definition of Done

- [ ] Send a test campaign  open it  `SubscriberEngagement.opened = true` in DB
- [ ] Click a tracked link  `SubscriberEngagement.clicked = true`, redirected to correct URL
- [ ] Attempt SSRF via tracking link (e.g. ?url=http://localhost)  blocked with 400
- [ ] Analytics dashboard shows subscriber growth chart with real data
- [ ] Campaign stats chart shows open/click/bounce rates for last 10 campaigns
- [ ] SubscriberSnapshot record created for today via cron/manual trigger
- [ ] `npm run build` — zero TypeScript errors
