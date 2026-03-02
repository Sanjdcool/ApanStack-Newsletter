# Sprint 08: Reader Experience

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 2 — Feature Completeness | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Build the Notification DB model (wiring the existing notification-bell), add bookmarks, and reading streaks.
> **Prerequisites**: Sprint 03 (authz.ts, selects.ts), Sprint 06 (referral/drip foundations)
> **Model Split**: ~45% Opus / ~55% Sonnet

---

##  Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| Notification bell | `components/notification-bell.tsx` |  Component exists — connects to stub API |
| Notifications API | `app/api/notifications/route.ts` |  **STUB** — returns empty array, TODO comments throughout |
| Notification model | `prisma/schema.prisma` |  **DOES NOT EXIST** — no Notification table |
| Reader home | `components/reader-home-client.tsx` |  Exists — check what it shows |
| Library | `components/library-client.tsx` |  Exists — check read/bookmark features |
| UserFollow model | `prisma/schema.prisma` |  Exists — follower/publication tracking |
| Bookmark model | `prisma/schema.prisma` |  **DOES NOT EXIST** |
| Reading streak model | `prisma/schema.prisma` |  **DOES NOT EXIST** |
| PostView model | `prisma/schema.prisma` |  Exists — tracks what user has read |

### Sprint 08 Task Classification
```
 SKIP:
  - notification-bell.tsx component (exists — just needs real data)
  - UserFollow model (exists, use it for "new post from followed pub" notifications)
  - PostView model (exists — use for streak tracking)

 WIRE (connect component to real backend):
  - notification-bell.tsx  real Notification model + API

 BUILD:
  - Notification model (CRITICAL — bell is wired to nothing)
  - Notification service (create notifications on events)
  - Bookmark model + API + UI
  - ReadingStreak model + service
  - "New post" notification trigger (when creator publishes)
```

---

##  Sprint Checklist

### Day 1 — Notification Model + API

> `notification-bell.tsx` already exists but calls a STUB API. Priority: build the real backend.

- [ ] **T1.1**  Add `Notification` model to `prisma/schema.prisma`:
  ```
  enum NotificationType {
    NEW_POST        // followed publication posted
    NEW_SUBSCRIBER  // creator got a new subscriber
    NEW_COMMENT     // post got a comment
    NEW_LIKE        // post got a like
    REFERRAL_SIGNUP // referral converted
    PAYMENT         // payment received
    SYSTEM          // platform announcements
  }
  model Notification {
    id         String           @id @default(cuid())
    userId     String
    type       NotificationType
    title      String
    message    String?
    actionUrl  String?
    isRead     Boolean          @default(false)
    readAt     DateTime?
    createdAt  DateTime         @default(now())
    user       User             @relation(...)
    @@index([userId, isRead])
    @@index([userId, createdAt])
  }
  ```
- [ ] **T1.2**  Run `npx prisma migrate dev --name sprint08-notifications`
- [ ] **T1.3**  Rewrite `GET /api/notifications` (currently stub):
  - Query real `Notification` table for current user
  - Return: `{ notifications: [...], unreadCount: number }`
  - Paginate: limit 20, cursor-based
- [ ] **T1.4**  Create `PATCH /api/notifications/[id]/read` — mark single notification as read
- [ ] **T1.5**  Create `PATCH /api/notifications/read-all` — mark all as read

### Day 2 — Notification Service + Triggers

- [ ] **T2.1**  Create `lib/services/notifications.ts`:
  - `createNotification(userId, type, title, message?, actionUrl?)` — inserts Notification
  - `notifyFollowers(publicationId, type, title, message, actionUrl)` — notifies all followers
- [ ] **T2.2**  Add notification trigger to post publish:
  - When `POST /api/posts/[id]` changes `status = PUBLISHED`:
  - Query all UserFollow for this publication
  - Call `notifyFollowers(publicationId, NEW_POST, postTitle, excerpt, /posts/slug)`
- [ ] **T2.3**  Add notification trigger to subscribe:
  - When new subscriber verified  `createNotification(creatorId, NEW_SUBSCRIBER, ...)`
- [ ] **T2.4**  Add notification trigger to new comment:
  - When `POST /api/posts/[id]/comments`  notify post author

### Day 3 — Notification Bell Wiring

- [ ] **T3.1**  Read `components/notification-bell.tsx` — understand current component structure
- [ ] **T3.2**  Wire notification bell to real API:
  - Poll `GET /api/notifications?limit=5&unreadOnly=true` every 30 seconds (or use SWR)
  - Show real `unreadCount` badge (was hardcoded/fake)
  - Dropdown shows last 5 notifications with time ago
- [ ] **T3.3**  Add "Mark all read" button in dropdown
- [ ] **T3.4**  Create `app/notifications/page.tsx` — full notifications list page (paginated)
- [ ] **T3.5**  Add "See all" link in dropdown  notifications page

### Day 4 — Bookmarks

- [ ] **T4.1**  Add `Bookmark` model to `prisma/schema.prisma`:
  ```
  model Bookmark {
    id        String   @id @default(cuid())
    userId    String
    postId    String
    createdAt DateTime @default(now())
    user      User     @relation(...)
    post      Post     @relation(...)
    @@unique([userId, postId])
  }
  ```
- [ ] **T4.2**  Run `npx prisma migrate dev --name sprint08-bookmarks`
- [ ] **T4.3**  Create `POST /api/posts/[id]/bookmark` — toggle bookmark (add if not exists, delete if exists)
- [ ] **T4.4**  Create `GET /api/bookmarks` — list all bookmarked posts for current user
- [ ] **T4.5**  Add bookmark button to post engagement bar (`components/engagement-bar.tsx` if exists)
- [ ] **T4.6**  Update `components/library-client.tsx` — show bookmarked posts tab

### Day 5 — Reading Streaks

- [ ] **T5.1**  Add `ReadingStreak` model:
  ```
  model ReadingStreak {
    id           String   @id @default(cuid())
    userId       String   @unique
    currentStreak Int     @default(0)
    longestStreak Int     @default(0)
    lastReadAt   DateTime?
    streakStartAt DateTime?
    user         User     @relation(...)
  }
  ```
- [ ] **T5.2**  Run `npx prisma migrate dev --name sprint08-reading-streaks`
- [ ] **T5.3**  Create `lib/services/streaks.ts`:
  - `recordRead(userId)` — called whenever user views a post (PostView event)
  - Logic: if `lastReadAt` was yesterday  `currentStreak += 1`, else if today  no change, else  reset to 1
  - Update `longestStreak` if `currentStreak > longestStreak`
- [ ] **T5.4**  Wire `streaks.recordRead(userId)` into `POST /api/posts/view`
- [ ] **T5.5**  Create `GET /api/me/streak` — return current user's streak data
- [ ] **T5.6**  Add streak display to reader profile page
- [ ] **T5.7**  Run `npm run build` — zero TypeScript errors

---

##  AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| Notification schema design |  Opus | Enum design must cover all future use cases |
| Notification trigger placement |  Opus | Must not miss triggers, must not double-notify |
| Streak calculation logic |  Opus | Time-based logic with edge cases (midnight, DST) |
| Notification bell wiring |  Sonnet | Standard SWR polling pattern |
| Bookmark toggle API |  Sonnet | Simple upsert/delete pattern |
| Library UI update |  Sonnet | UI component update |

---

##  Key Implementation Notes

### Notification Bell SWR Polling (T3.2)
```typescript
// In notification-bell.tsx — replace fake data with:
const { data } = useSWR(
  "/api/notifications?limit=5&unreadOnly=true",
  fetcher,
  { refreshInterval: 30000 } // poll every 30 seconds
);
const unreadCount = data?.unreadCount ?? 0;
```

### Notification triggers (T2.2) — must use try/catch
```typescript
// Don't let notification creation fail the main operation
try {
  await notifyFollowers(publicationId, "NEW_POST", post.title, ...);
} catch (error) {
  log.error("Failed to create post notifications", error);
  // Do NOT re-throw — notifications are non-critical
}
```

### Bookmark Toggle (T4.3) — UPSERT pattern
```typescript
// POST /api/posts/[id]/bookmark
const existing = await prisma.bookmark.findUnique({
  where: { userId_postId: { userId, postId } },
});
if (existing) {
  await prisma.bookmark.delete({ where: { id: existing.id } });
  return Response.json({ bookmarked: false });
} else {
  await prisma.bookmark.create({ data: { userId, postId } });
  return Response.json({ bookmarked: true });
}
```

---

##  Files to Create / Modify

### Create (new files)
- `lib/services/notifications.ts` — createNotification, notifyFollowers
- `lib/services/streaks.ts` — recordRead, streak logic
- `app/notifications/page.tsx` — Full notifications list
- `app/api/notifications/[id]/read/route.ts`
- `app/api/notifications/read-all/route.ts`
- `app/api/posts/[id]/bookmark/route.ts`
- `app/api/bookmarks/route.ts`
- `app/api/me/streak/route.ts`

### Modify (read before editing)
- `prisma/schema.prisma` — Add Notification, Bookmark, ReadingStreak models
- `app/api/notifications/route.ts` — **Replace stub** with real DB query
- `components/notification-bell.tsx` — Wire to real API with SWR
- `components/library-client.tsx` — Add bookmarks tab
- `app/api/posts/[id]/route.ts` — Add notification trigger on PUBLISH
- `app/api/posts/view/route.ts` — Wire streaks.recordRead()
- `app/api/subscribe/route.ts` — Add NEW_SUBSCRIBER notification on verification

### Do NOT Recreate
- notification-bell.tsx component structure — just update the data fetching
- UserFollow model — exists, use it for follower notification queries
- PostView model — exists, wire streak service to it

---

##  Definition of Done

- [ ] Notification bell shows REAL unread count (not 0 or fake)
- [ ] creator publishes post  all followers get NEW_POST notification
- [ ] New subscriber confirms email  creator gets NEW_SUBSCRIBER notification
- [ ] Bookmark button on posts toggles state + persists in DB
- [ ] Library page shows bookmarked posts tab with real data
- [ ] Reading streak increments on first daily read (not on every read)
- [ ] Streak resets if no reading for >1 day
- [ ] `npm run build` — zero TypeScript errors
- [ ] `GET /api/notifications` no longer returns stub empty array
