# Sprint 16: Mobile PWA & Responsive Experience

> **Phase**: 4 — Scale & Polish | **Duration**: 2 weeks (Days 211–224)  
> **Goal**: Progressive Web App (PWA) with mobile-first responsive design, push notifications, offline support, installable app, touch-optimized inbox and CRM navigation  
> **Status**: `NOT_STARTED`  
> **Prerequisites**: All modules from Sprints 01–15 functional on desktop  
> **Key Extraction Sources**: Chatwoot (MIT — responsive dashboard, mobile inbox, PWA manifest), Vite PWA patterns (MIT — vite-plugin-pwa, service worker)

---

## 📋 Sprint Checklist

### Day 1–3: PWA Foundation + Service Worker
- [ ] **T1.1** Configure PWA manifest (name, icons, theme color, display: standalone, start_url, shortcuts)
- [ ] **T1.2** Set up service worker with Workbox (next-pwa or custom Workbox config)
- [ ] **T1.3** Implement caching strategies: App Shell (Cache First), API data (Stale While Revalidate), images (Cache First with expiry)
- [ ] **T1.4** Create offline fallback page (friendly "You're offline" with cached data summary)
- [ ] **T1.5** Implement offline data queue (mutations queued in IndexedDB → synced when back online)
- [ ] **T1.6** Add install prompt (custom "Add to Home Screen" banner with dismiss + remind later)
- [ ] **T1.7** Create app icons set (192×192, 512×512, maskable icon for Android adaptive icons)
- [ ] **T1.8** Configure iOS-specific meta tags (apple-mobile-web-app-capable, splash screens)

### Day 4–6: Push Notifications
- [ ] **T2.1** Set up Firebase Cloud Messaging (FCM) for web push
- [ ] **T2.2** Create push notification subscription flow (prompt → permission → store subscription on server)
- [ ] **T2.3** Build PushSubscription model (per-user, per-device subscriptions)
- [ ] **T2.4** Integrate push into notification router (Sprint 13 NotificationPreference: push channel)
- [ ] **T2.5** Create notification payloads for key events (new message, deal won, conversation assigned, CSAT received, SLA breach)
- [ ] **T2.6** Handle notification click actions (deep link to specific conversation/deal/contact)
- [ ] **T2.7** Add notification settings UI (per-category opt-in/out: messages, deals, tasks, campaigns)
- [ ] **T2.8** Implement quiet hours (no push between user-configured start/end times)

### Day 7–9: Mobile-First Responsive UI
- [ ] **T3.1** Create responsive layout shell (bottom tab nav on mobile, sidebar on desktop)
- [ ] **T3.2** Build mobile navigation: bottom tabs (Inbox, Contacts, Deals, Dashboard, More)
- [ ] **T3.3** Redesign inbox for mobile (full-width conversation list → tap → full-screen chat view → swipe back)
- [ ] **T3.4** Redesign contact detail for mobile (stacked cards: info, channels, timeline, deals)
- [ ] **T3.5** Redesign deal pipeline for mobile (vertical scrollable kanban OR list view toggle)
- [ ] **T3.6** Optimize forms for mobile (full-width inputs, larger touch targets 44px+, sheet-style modals)
- [ ] **T3.7** Create swipe gestures (swipe left: archive conversation, swipe right: mark unread)
- [ ] **T3.8** Build pull-to-refresh on all list views
- [ ] **T3.9** Optimize data tables for mobile (card view on small screens, horizontal scroll on medium)

### Day 10–11: Touch-Optimized Components
- [ ] **T4.1** Create mobile action sheets (iOS-style bottom sheet for context menus)
- [ ] **T4.2** Build floating action button (FAB) for primary actions (+Contact, +Deal, +Message)
- [ ] **T4.3** Create mobile-optimized date/time pickers (native input[type=date] on mobile)
- [ ] **T4.4** Add haptic feedback on key interactions (where supported: navigator.vibrate)
- [ ] **T4.5** Create compact KPI cards for mobile dashboard (2-column grid, swipeable)
- [ ] **T4.6** Optimize charts for touch (larger touch areas, tap-to-detail on chart segments)
- [ ] **T4.7** Build mobile-optimized quick reply bar (canned responses as tappable chips)

### Day 12–14: Testing + Performance
- [ ] **T5.1** Lighthouse PWA audit (target: 90+ PWA score, 85+ performance)
- [ ] **T5.2** Test offline mode (airplane mode → cached data visible → queue mutations → come online → sync)
- [ ] **T5.3** Test push notifications (browser permission → receive → tap → deep link works)
- [ ] **T5.4** Test install flow (Chrome: Add to Home Screen → opens as standalone app)
- [ ] **T5.5** Test on real devices (Android Chrome, iOS Safari, Samsung Internet)
- [ ] **T5.6** Responsive breakpoint testing (320px, 375px, 414px, 768px, 1024px, 1440px)
- [ ] **T5.7** Performance budget: First Contentful Paint < 1.5s, TTI < 3s on 3G

---

## 🔧 Detailed Implementation Guide

### T1.1: PWA Manifest

```json
// apps/web/public/manifest.json
{
  "name": "ApnaStack — CRM & Social Marketing",
  "short_name": "ApnaStack",
  "description": "Unified CRM + WhatsApp + Instagram + Facebook for growing businesses",
  "start_url": "/dashboard",
  "display": "standalone",
  "orientation": "any",
  "theme_color": "#6366f1",
  "background_color": "#0f172a",
  "categories": ["business", "productivity"],
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ],
  "screenshots": [
    { "src": "/screenshots/inbox-mobile.png", "sizes": "414x896", "type": "image/png", "form_factor": "narrow" },
    { "src": "/screenshots/dashboard-desktop.png", "sizes": "1440x900", "type": "image/png", "form_factor": "wide" }
  ],
  "shortcuts": [
    { "name": "Inbox", "short_name": "Inbox", "url": "/inbox", "icons": [{ "src": "/icons/shortcut-inbox.png", "sizes": "96x96" }] },
    { "name": "New Contact", "short_name": "Add Contact", "url": "/contacts/new", "icons": [{ "src": "/icons/shortcut-contact.png", "sizes": "96x96" }] },
    { "name": "Deals", "short_name": "Deals", "url": "/deals", "icons": [{ "src": "/icons/shortcut-deals.png", "sizes": "96x96" }] }
  ]
}
```

### T1.2–T1.5: Service Worker + Offline

```typescript
// apps/web/src/service-worker/sw.ts (Workbox-based)

import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';
import { CacheFirst, StaleWhileRevalidate, NetworkFirst } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import { BackgroundSyncPlugin } from 'workbox-background-sync';

// Precache app shell (built assets)
precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// Navigation: Network First (show latest if online, cached if offline)
registerRoute(
  new NavigationRoute(
    new NetworkFirst({ cacheName: 'pages', networkTimeoutSeconds: 3 }),
    { allowlist: [/^\/(dashboard|inbox|contacts|deals|activities|campaigns|analytics|settings)/] }
  )
);

// API: Stale While Revalidate (show cached, update in background)
registerRoute(
  ({ url }) => url.pathname.startsWith('/api/') && url.pathname.includes('/v1/'),
  new StaleWhileRevalidate({
    cacheName: 'api-cache',
    plugins: [
      new ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 3600 }), // 1 hour
    ],
  })
);

// Images: Cache First (long-lived)
registerRoute(
  ({ request }) => request.destination === 'image',
  new CacheFirst({
    cacheName: 'images',
    plugins: [
      new ExpirationPlugin({ maxEntries: 100, maxAgeSeconds: 30 * 24 * 3600 }), // 30 days
    ],
  })
);

// Background sync for offline mutations
const bgSyncPlugin = new BackgroundSyncPlugin('offline-mutations', {
  maxRetentionTime: 24 * 60, // 24 hours
});

registerRoute(
  ({ url, request }) => url.pathname.startsWith('/api/') && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method),
  new NetworkFirst({
    cacheName: 'api-mutations',
    plugins: [bgSyncPlugin],
  }),
  'POST'
);

// Push notification handler
self.addEventListener('push', (event: PushEvent) => {
  const data = event.data?.json() || {};
  event.waitUntil(
    self.registration.showNotification(data.title || 'ApnaStack', {
      body: data.body,
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-72.png',
      tag: data.tag || 'default',
      data: { url: data.url || '/inbox' },
      actions: data.actions || [],
      vibrate: [200, 100, 200],
    })
  );
});

// Notification click → deep link
self.addEventListener('notificationclick', (event: NotificationEvent) => {
  event.notification.close();
  const url = event.notification.data?.url || '/inbox';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
      const existing = clients.find(c => c.url.includes(url));
      if (existing) return existing.focus();
      return self.clients.openWindow(url);
    })
  );
});
```

---

### T2.1–T2.6: Push Notification System

```prisma
model PushSubscription {
  id          String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  userId      String   @map("user_id") @db.Uuid
  orgId       String   @map("org_id") @db.Uuid

  endpoint    String   @db.Text
  p256dh      String   @db.VarChar(200)
  auth        String   @db.VarChar(50)
  
  userAgent   String?  @map("user_agent") @db.VarChar(300)
  deviceName  String?  @map("device_name") @db.VarChar(100) // "Chrome on Android", "Safari on iPhone"

  isActive    Boolean  @default(true) @map("is_active")
  createdAt   DateTime @default(now()) @map("created_at")

  user         User         @relation(fields: [userId], references: [id])
  organization Organization @relation(fields: [orgId], references: [id])

  @@unique([userId, endpoint])
  @@index([userId])
  @@map("push_subscriptions")
}
```

```typescript
// apps/api/src/modules/notification/services/push.service.ts

import webpush from 'web-push';

@Injectable()
export class PushNotificationService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    webpush.setVapidDetails(
      'mailto:support@apnastack.com',
      config.get('VAPID_PUBLIC_KEY'),
      config.get('VAPID_PRIVATE_KEY'),
    );
  }

  // Send push to user (all their devices)
  async sendToUser(userId: string, payload: PushPayload) {
    const subscriptions = await this.prisma.pushSubscription.findMany({
      where: { userId, isActive: true },
    });

    // Check quiet hours
    const user = await this.prisma.user.findUnique({ where: { id: userId }, select: { notificationPrefs: true } });
    if (this.isQuietHours(user?.notificationPrefs as any)) return;

    for (const sub of subscriptions) {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify(payload),
        );
      } catch (err: any) {
        if (err.statusCode === 410 || err.statusCode === 404) {
          // Subscription expired/invalid → deactivate
          await this.prisma.pushSubscription.update({ where: { id: sub.id }, data: { isActive: false } });
        }
      }
    }
  }

  // Push payload factories for common events
  createMessagePayload(conversation: any, message: any): PushPayload {
    const channelIcon = { WHATSAPP: '💬', INSTAGRAM: '📸', FACEBOOK: '📘' }[conversation.channel] || '✉️';
    return {
      title: `${channelIcon} New message from ${conversation.customerName || conversation.customerPhone}`,
      body: message.textBody?.substring(0, 100) || 'Media message',
      tag: `conversation-${conversation.id}`,
      url: `/inbox/${conversation.id}`,
      actions: [{ action: 'reply', title: 'Reply' }],
    };
  }

  createDealPayload(deal: any, event: string): PushPayload {
    const titles: Record<string, string> = {
      'deal.won': `🎉 Deal Won: ${deal.title}`,
      'deal.stage_changed': `💼 Deal moved: ${deal.title} → ${deal.stage?.name}`,
      'deal.created': `📌 New deal: ${deal.title}`,
    };
    return {
      title: titles[event] || `Deal update: ${deal.title}`,
      body: deal.value ? `Value: ₹${deal.value.toLocaleString()}` : '',
      tag: `deal-${deal.id}`,
      url: `/deals/${deal.id}`,
    };
  }

  createAssignmentPayload(conversation: any): PushPayload {
    return {
      title: `📥 Conversation assigned to you`,
      body: `${conversation.customerName || conversation.customerPhone} on ${conversation.channel}`,
      tag: `assign-${conversation.id}`,
      url: `/inbox/${conversation.id}`,
      actions: [{ action: 'view', title: 'View' }],
    };
  }

  private isQuietHours(prefs: any): boolean {
    if (!prefs?.quietHours?.enabled) return false;
    const now = new Date();
    const hour = now.getHours();
    return hour >= prefs.quietHours.start || hour < prefs.quietHours.end;
  }
}

interface PushPayload {
  title: string;
  body: string;
  tag?: string;
  url?: string;
  actions?: { action: string; title: string }[];
}
```

---

### T3.1–T3.3: Responsive Layout + Mobile Navigation

```typescript
// apps/web/src/components/layout/responsive-shell.tsx

'use client';
import { useMediaQuery } from '@/hooks/use-media-query';

export function ResponsiveShell({ children }: { children: React.ReactNode }) {
  const isMobile = useMediaQuery('(max-width: 768px)');

  if (isMobile) {
    return (
      <div className="mobile-shell">
        <main className="mobile-main">{children}</main>
        <MobileBottomNav />
      </div>
    );
  }

  return (
    <div className="desktop-shell">
      <DesktopSidebar />
      <main className="desktop-main">{children}</main>
    </div>
  );
}

function MobileBottomNav() {
  const pathname = usePathname();
  const tabs = [
    { href: '/inbox', icon: '💬', label: 'Inbox', badge: unreadCount },
    { href: '/contacts', icon: '👤', label: 'Contacts' },
    { href: '/deals', icon: '💼', label: 'Deals' },
    { href: '/dashboard', icon: '📊', label: 'Dashboard' },
    { href: '/more', icon: '☰', label: 'More' },
  ];

  return (
    <nav className="mobile-bottom-nav">
      {tabs.map(tab => (
        <Link
          key={tab.href}
          href={tab.href}
          className={`nav-tab ${pathname.startsWith(tab.href) ? 'active' : ''}`}
        >
          <span className="nav-icon">{tab.icon}</span>
          {tab.badge ? <span className="nav-badge">{tab.badge}</span> : null}
          <span className="nav-label">{tab.label}</span>
        </Link>
      ))}
    </nav>
  );
}
```

```css
/* apps/web/src/styles/mobile.css */

/* Bottom Navigation */
.mobile-bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: var(--bg-surface);
  border-top: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding-bottom: env(safe-area-inset-bottom);
  z-index: 50;
}

.nav-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 6px 12px;
  color: var(--text-muted);
  text-decoration: none;
  position: relative;
  min-width: 56px;
  -webkit-tap-highlight-color: transparent;
}

.nav-tab.active {
  color: var(--color-primary);
}

.nav-icon { font-size: 20px; }
.nav-label { font-size: 10px; font-weight: 500; }

.nav-badge {
  position: absolute;
  top: 2px;
  right: 8px;
  background: var(--color-danger);
  color: white;
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 10px;
  min-width: 16px;
  text-align: center;
}

/* Mobile Main Content */
.mobile-main {
  padding-bottom: calc(60px + env(safe-area-inset-bottom));
  min-height: 100dvh;
}

/* Touch targets: minimum 44px */
.mobile-shell button,
.mobile-shell a,
.mobile-shell input,
.mobile-shell select {
  min-height: 44px;
}

/* Mobile Inbox */
.inbox-mobile-list {
  display: flex;
  flex-direction: column;
}

.inbox-mobile-item {
  padding: 12px 16px;
  display: flex;
  gap: 12px;
  align-items: center;
  border-bottom: 1px solid var(--border-subtle);
  cursor: pointer;
  touch-action: pan-x;
}

.inbox-mobile-item.unread {
  background: var(--bg-highlight);
}

/* Swipe gestures */
.swipeable {
  position: relative;
  overflow: hidden;
}

.swipe-action-left {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  width: 80px;
  background: var(--color-danger);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.swipe-action-right {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 80px;
  background: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

/* Pull to refresh */
.pull-indicator {
  text-align: center;
  padding: 12px;
  color: var(--text-muted);
  transition: transform 0.2s;
}

/* Floating Action Button */
.fab {
  position: fixed;
  bottom: calc(76px + env(safe-area-inset-bottom));
  right: 20px;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--color-primary);
  color: white;
  font-size: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
  z-index: 40;
  border: none;
  cursor: pointer;
}

/* Mobile Action Sheet (Bottom Sheet) */
.action-sheet-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 100;
  animation: fadeIn 0.2s ease;
}

.action-sheet {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--bg-surface);
  border-radius: 16px 16px 0 0;
  padding: 8px 16px calc(16px + env(safe-area-inset-bottom));
  z-index: 101;
  animation: slideUp 0.3s ease;
}

.action-sheet-handle {
  width: 40px;
  height: 4px;
  background: var(--border-subtle);
  border-radius: 2px;
  margin: 8px auto 16px;
}

.action-sheet-item {
  padding: 14px 0;
  font-size: 16px;
  border-bottom: 1px solid var(--border-subtle);
  display: flex;
  align-items: center;
  gap: 12px;
}

/* Responsive breakpoints */
@media (max-width: 768px) {
  .desktop-sidebar { display: none; }
  .desktop-only { display: none !important; }
  
  .data-table { display: none; }
  .card-view { display: block; }
  
  .modal-content { 
    width: 100%;
    height: 100%;
    border-radius: 0;
    max-height: 100dvh;
  }
}

@media (min-width: 769px) {
  .mobile-bottom-nav { display: none; }
  .mobile-only { display: none !important; }
  .fab { display: none; }
}

@keyframes slideUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

---

### T3.3: Mobile Inbox Component

```typescript
// apps/web/src/app/(dashboard)/inbox/mobile-inbox.tsx

'use client';
import { useSwipeable } from 'react-swipeable';

export function MobileInbox() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: conversations } = useConversations();

  // If a conversation is selected, show full-screen chat
  if (selectedId) {
    return (
      <MobileChatView
        conversationId={selectedId}
        onBack={() => setSelectedId(null)}
      />
    );
  }

  return (
    <div className="mobile-inbox">
      <header className="mobile-header">
        <h1>Inbox</h1>
        <div className="header-filters">
          <FilterChip label="All" active />
          <FilterChip label="💬 WA" />
          <FilterChip label="📸 IG" />
          <FilterChip label="📘 FB" />
        </div>
      </header>

      <PullToRefresh onRefresh={refetchConversations}>
        <div className="inbox-mobile-list">
          {conversations?.map(conv => (
            <SwipeableConversationItem
              key={conv.id}
              conversation={conv}
              onTap={() => setSelectedId(conv.id)}
              onSwipeLeft={() => archiveConversation(conv.id)}
              onSwipeRight={() => markUnread(conv.id)}
            />
          ))}
        </div>
      </PullToRefresh>
    </div>
  );
}

function MobileChatView({ conversationId, onBack }: { conversationId: string; onBack: () => void }) {
  return (
    <div className="mobile-chat-fullscreen">
      <header className="chat-header">
        <button onClick={onBack} className="back-btn">← Back</button>
        <div className="chat-contact-info">
          <ChannelBadge channel={conversation.channel} />
          <span className="contact-name">{conversation.customerName}</span>
        </div>
        <button className="more-btn">⋮</button>
      </header>

      <div className="chat-messages-scroll">
        <MessageList conversationId={conversationId} />
      </div>

      <div className="chat-composer-mobile">
        <SmartReplyChips conversationId={conversationId} />
        <div className="composer-row">
          <button className="attach-btn">📎</button>
          <input type="text" placeholder="Type a message..." className="message-input" />
          <button className="send-btn">➤</button>
        </div>
      </div>
    </div>
  );
}
```

---

### T3.5: Mobile Deal Pipeline

```typescript
// apps/web/src/app/(dashboard)/deals/mobile-pipeline.tsx

'use client';

export function MobilePipeline() {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('list');

  return (
    <div className="mobile-pipeline">
      <header className="mobile-header">
        <h1>Deals</h1>
        <div className="view-toggle">
          <button onClick={() => setViewMode('list')} className={viewMode === 'list' ? 'active' : ''}>☰</button>
          <button onClick={() => setViewMode('kanban')} className={viewMode === 'kanban' ? 'active' : ''}>▦</button>
        </div>
      </header>

      {viewMode === 'list' ? (
        <DealListView />
      ) : (
        <MobileKanban />
      )}

      <FAB icon="+" actions={[
        { label: 'New Deal', icon: '💼', href: '/deals/new' },
      ]} />
    </div>
  );
}

// Vertical scrollable kanban (stage tabs at top, deals below)
function MobileKanban() {
  const [activeStage, setActiveStage] = useState(0);
  const { data: pipeline } = usePipeline();

  return (
    <div className="mobile-kanban">
      {/* Horizontal scrollable stage tabs */}
      <div className="stage-tabs">
        {pipeline?.stages.map((stage, i) => (
          <button
            key={stage.id}
            className={`stage-tab ${i === activeStage ? 'active' : ''}`}
            onClick={() => setActiveStage(i)}
          >
            {stage.name}
            <span className="stage-count">{stage.deals.length}</span>
          </button>
        ))}
      </div>

      {/* Deals in active stage */}
      <div className="stage-deals">
        {pipeline?.stages[activeStage]?.deals.map(deal => (
          <DealCard key={deal.id} deal={deal} compact />
        ))}
      </div>
    </div>
  );
}
```

---

### Frontend Structure

```
apps/web/src/
├── app/
│   └── (dashboard)/
│       └── layout.tsx                     # Updated: ResponsiveShell wraps all
├── components/
│   ├── layout/
│   │   ├── responsive-shell.tsx           # Desktop sidebar vs mobile bottom nav
│   │   ├── desktop-sidebar.tsx            # Existing sidebar (hidden on mobile)
│   │   └── mobile-bottom-nav.tsx          # Bottom tab navigation
│   ├── mobile/
│   │   ├── action-sheet.tsx               # iOS-style bottom sheet menu
│   │   ├── fab.tsx                        # Floating action button
│   │   ├── pull-to-refresh.tsx            # Pull down to refresh
│   │   ├── swipeable-row.tsx              # Swipe left/right actions
│   │   ├── mobile-header.tsx              # Sticky top header with back button
│   │   └── empty-state-mobile.tsx         # Compact empty state
│   └── ui/
│       └── (existing components now responsive)
├── hooks/
│   ├── use-media-query.ts                 # Responsive breakpoint hook
│   ├── use-online-status.ts               # navigator.onLine reactive hook
│   ├── use-install-prompt.ts              # beforeinstallprompt handler
│   └── use-push-subscription.ts           # Push notification subscription
├── service-worker/
│   ├── sw.ts                              # Main service worker (Workbox)
│   └── offline-queue.ts                   # IndexedDB mutation queue
├── styles/
│   ├── mobile.css                         # Mobile-specific styles
│   └── responsive.css                     # Breakpoint overrides
└── public/
    ├── manifest.json                      # PWA manifest
    ├── icons/                             # App icons (192, 512, maskable)
    └── screenshots/                       # Store screenshots for install
```

#### Mobile Inbox Layout

```
┌─────────────────────┐     ┌─────────────────────┐
│  Inbox         🔍 ⋮ │     │  ← Amit Shah    ⋮   │
│                      │     │  📸 Instagram        │
│ [All][💬][📸][📘]    │     │─────────────────────│
│──────────────────────│     │                      │
│ 📸 Amit Shah   10:45│     │  Hi, interested in   │
│  Hi, interested...   │ ──▶ │  your enterprise     │
│  ✓✓  Unread    [2]   │     │  plan. Pricing?      │
│──────────────────────│     │                      │
│ 💬 Priya M     09:30│     │     Sure! Let me     │
│  Thanks for the...   │     │     check that 📎    │
│  ✓✓  Online          │     │                      │
│──────────────────────│     │  Do you offer        │
│ 📘 Rahul K  Yesterday│     │  custom integrations?│
│  Can you help...     │     │                      │
│──────────────────────│     │─────────────────────│
│                      │     │ 💡 Quick replies:    │
│                      │     │ [Yes, we offer...] ▸ │
│                      │     │─────────────────────│
│  (+)                 │     │ 📎 [Type message] ➤ │
│──────────────────────│     │─────────────────────│
│ 💬  👤  💼  📊  ☰  │     │ 💬  👤  💼  📊  ☰  │
└─────────────────────┘     └─────────────────────┘
   Conversation List            Chat View (tap)
```

---

## 📦 Extraction Sources

| Task | Source Repo | What to Extract | License | Action |
|:--|:--|:--|:--|:--|
| PWA config | Chatwoot | manifest.json, service worker, offline page | ✅ MIT | Port PWA setup patterns |
| Mobile inbox | Chatwoot | Responsive conversation list, mobile chat view | ✅ MIT | Port mobile layout concept |
| Workbox | Google Workbox (MIT) | Caching strategies, background sync | ✅ MIT | Direct dependency |
| web-push | web-push (MIT) | VAPID push notifications | ✅ MIT | Direct dependency |

---

## ✅ Sprint 16 Acceptance Criteria

| # | Criteria | How to Verify |
|:--|:--|:--|
| AC1 | PWA installable | Chrome → "Install app" → opens standalone |
| AC2 | Offline fallback works | Airplane mode → cached pages render + offline banner |
| AC3 | Offline mutations sync | Create contact offline → comes online → contact synced |
| AC4 | Push notifications arrive | New WA message → push on all subscribed devices |
| AC5 | Deep link from push works | Tap notification → opens correct conversation |
| AC6 | Quiet hours respected | Push suppressed during configured quiet hours |
| AC7 | Bottom nav works | Mobile: 5 tabs, active state correct |
| AC8 | Inbox chat flow | Tap conversation → full-screen chat → back button |
| AC9 | Swipe gestures work | Swipe left → archive, swipe right → mark unread |
| AC10 | Pipeline mobile | Deals visible in list + kanban (stage tabs) view |
| AC11 | Touch targets ≥ 44px | All interactive elements meet minimum target size |
| AC12 | Lighthouse PWA ≥ 90 | Lighthouse audit passes PWA criteria |
| AC13 | Performance budget | FCP < 1.5s, TTI < 3s on simulated 3G |

---

## 🔄 Retrospective Template

| Metric | Planned | Actual |
|:--|:--|:--|
| Duration | 14 days | |
| Lines Extracted | ~150 (Chatwoot mobile layout + PWA patterns) | |
| Lines Written New | ~3500 | |
| MIT Lines | ~150 (Chatwoot) + deps (Workbox, web-push) | |
| AGPL Lines | 0 | |
| New Components | ~15 (mobile nav, action sheet, FAB, swipeable, pull-to-refresh, etc.) | |
| Responsive Views | 5 (inbox, contacts, deals, dashboard, settings) | |
| Breaking Changes | 0 (all existing desktop UI preserved) | |

---

> **Next Sprint**: [Sprint_17_Scale_Security.md](Sprint_17_Scale_Security.md) — Performance optimization, security hardening, multi-region, monitoring  
> **Phase 4 Status**: 2 of 3 sprints complete — FINAL SPRINT INCOMING! 🏁
