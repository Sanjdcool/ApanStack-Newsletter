# Sprint 07: Creator UX Polish

> ⚡ **Before starting**: Run [Sprint Startup Protocol](../Shared/Sprint_Startup_Protocol.md) Steps 1–5

> **Phase**: 2 — Feature Completeness | **Duration**: 1 week | **Status**: NOT_STARTED
> **Goal**: Add email preview modal, spam score checker, editor autosave, and complete schedule send UI.
> **Prerequisites**: Sprint 01 (React Email templates), Sprint 05 (analytics running)
> **Model Split**: ~30% Opus / ~70% Sonnet

---

##  Pre-Sprint Audit (READ FIRST)

| Area | File to Read | Finding |
|------|-------------|---------|
| Post model | `prisma/schema.prisma` |  `scheduledAt DateTime?` exists |
| Campaign model | `prisma/schema.prisma` |  `scheduledAt DateTime?` exists |
| Campaign schedule API | `app/api/campaigns/schedule/route.ts` |  Exists — verify it works end-to-end |
| Campaign test send | `app/api/campaigns/test/route.ts` |  Exists — wire to preview modal |
| Posts editor | `app/dashboard/posts/` |  Exists — check if it has autosave |
| Email preview | `components/` |  No email preview modal |
| Spam check | `lib/spam-score.ts` |  **DOES NOT EXIST** |
| Autosave | Post editor component |  No debounced PATCH calls |

### Sprint 07 Task Classification
```
 SKIP:
  - scheduledAt field in Post + EmailCampaign (exists)
  - /api/campaigns/schedule (exists — verify and use)
  - /api/campaigns/test (exists — wire to preview modal)

 WIRE (connect existing pieces):
  - Campaign test send  Email preview modal
  - scheduledAt picker UI  schedule API

 BUILD:
  - Email preview modal (mobile/desktop viewport toggle)
  - Spam score checker (lib/spam-score.ts + UI)
  - Editor autosave (debounced PATCH + status indicator)
  - Schedule send date-time picker UI
  - Subject line character counter + preview
```

---

##  Sprint Checklist

### Day 1 — Email Preview Modal

- [ ] **T1.1**  Read `app/api/campaigns/test/route.ts` — understand what it sends and to whom
- [ ] **T1.2**  Create `components/email-preview-modal.tsx`:
  - Opens from campaign editor "Preview" button
  - Two tabs: Mobile (375px wide iframe) + Desktop (600px iframe)
  - Renders actual campaign HTML (fetched from campaign draft)
  - "Send test email" button that calls `/api/campaigns/test`
- [ ] **T1.3**  Create `GET /api/campaigns/[id]/preview` — return HTML-rendered campaign body for iframe
- [ ] **T1.4**  Add "Preview" button to campaign editor page
- [ ] **T1.5**  Sanitize HTML in preview iframe to prevent XSS (use `sandbox` attribute on iframe)

### Day 2 — Spam Score Checker

- [ ] **T2.1**  Create `lib/spam-score.ts` with rule-based scoring:
  - Check subject line for spam trigger words: FREE, URGENT, CLICK NOW, etc. (weighted list)
  - Check for ALL CAPS percentage
  - Check for excessive exclamation marks
  - Check body text-to-link ratio
  - Check for missing plain text version
  - Return: `{ score: 0-10, issues: string[], isProbablySpam: boolean }`
- [ ] **T2.2**  Create `POST /api/campaigns/[id]/spam-check` — run spam check and return score
- [ ] **T2.3**  Create `components/spam-score-indicator.tsx`:
  - Color-coded score (green 0-3, yellow 4-6, red 7-10)
  - List of issues found
  - Refresh button to re-check after edits
- [ ] **T2.4**  Add SpamScoreIndicator to campaign editor sidebar

### Day 3 — Editor Autosave

- [ ] **T3.1**  Read the current post editor component in `app/dashboard/posts/` — find where content state is managed
- [ ] **T3.2**  Add `useAutosave` hook: `hooks/use-autosave.ts`
  - Debounce: 3 seconds after last keystroke
  - Calls `PATCH /api/posts/[id]` (already exists) with `{ title, content }` 
  - Sets status indicator: "Saving..."  "Saved"  "Error"
- [ ] **T3.3**  Add autosave status indicator to post editor toolbar (small text: "Saved 2 min ago")
- [ ] **T3.4**  Cancel autosave on unmount (cleanup)
- [ ] **T3.5**  Show "Unsaved changes" badge if user tries to navigate away with unsaved diff

### Day 4 — Schedule Send UI

- [ ] **T4.1**  Read `app/api/campaigns/schedule/route.ts` — verify it saves the scheduledAt + has cron/BullMQ trigger
- [ ] **T4.2**  If schedule API only saves `scheduledAt` but doesn't enqueue: add BullMQ delayed job on schedule
- [ ] **T4.3**  Create `components/schedule-send-picker.tsx`:
  - Date + time picker (react-day-picker or native HTML datetime-local)
  - Timezone display (shows user's local timezone)
  - "Schedule" button  calls `POST /api/campaigns/schedule`
  - Shows current scheduled time if already scheduled
  - "Cancel schedule" button (clears scheduledAt, sets status back to DRAFT)
- [ ] **T4.4**  Add schedule picker to campaign editor

### Day 5 — Subject Line Tools + Polish

- [ ] **T5.1**  Create `components/subject-line-editor.tsx`:
  - Character counter (50/70/100 char thresholds with color coding)
  - Emoji picker shortcut
  - Preview of how subject looks in Gmail (desktop + mobile)
  - Spam word highlighter (use lib/spam-score.ts rules)
- [ ] **T5.2**  Add subject line editor to campaign header section
- [ ] **T5.3**  Create `components/campaign-checklist.tsx`:
  - Pre-send checklist: subject set, has content, has subscribers, spam score < 5, preview reviewed
  - Block send if checklist incomplete (with clear error messages)
- [ ] **T5.4**  Run `npm run build` — zero TypeScript errors
- [ ] **T5.5**  Test autosave: type in editor, wait 3 seconds, verify DB updated via Prisma Studio

---

##  AI Model Assignment

| Task Group | Model | Reason |
|-----------|-------|--------|
| Spam score rule engine (T2.1) |  Opus | Must be accurate and comprehensive |
| Autosave hook with cleanup (T3.2–T3.4) |  Sonnet | Standard React debounce pattern |
| Email preview modal (T1.2) |  Sonnet | UI component with iframe |
| Schedule send picker (T4.3) |  Sonnet | UI component with datetime |
| Subject line editor (T5.1) |  Sonnet | UI component, simple rules |

---

##  Key Implementation Notes

### Autosave Hook (T3.2)
```typescript
// hooks/use-autosave.ts
export function useAutosave<T>(
  data: T,
  onSave: (data: T) => Promise<void>,
  delay = 3000
) {
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const timeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(async () => {
      setStatus("saving");
      try {
        await onSave(data);
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    }, delay);

    return () => clearTimeout(timeoutRef.current);
  }, [data, delay, onSave]);

  return status;
}
```

### Email Preview XSS Prevention (T1.5)
```html
<!-- Use sandbox to prevent script execution in preview -->
<iframe
  srcDoc={campaignHtml}
  sandbox="allow-same-origin"
  style={{ width: isMobile ? 375 : 600, border: "none" }}
  title="Email preview"
/>
```

### Schedule BullMQ Delayed Job (T4.2)
```typescript
// When creator schedules a campaign:
const delay = scheduledAt.getTime() - Date.now();
await emailCampaignQueue.add("send-campaign", { campaignId }, { delay });
```

---

##  Files to Create / Modify

### Create (new files)
- `lib/spam-score.ts` — Rule-based spam scoring
- `hooks/use-autosave.ts` — Debounced autosave hook
- `components/email-preview-modal.tsx`
- `components/spam-score-indicator.tsx`
- `components/schedule-send-picker.tsx`
- `components/subject-line-editor.tsx`
- `components/campaign-checklist.tsx`
- `app/api/campaigns/[id]/preview/route.ts`
- `app/api/campaigns/[id]/spam-check/route.ts`

### Modify (read before editing)
- Post editor component in `app/dashboard/posts/` — integrate autosave hook
- Campaign editor — add preview modal, spam checker, schedule picker, checklist
- `app/api/campaigns/schedule/route.ts` — add BullMQ delayed job if not present

### Do NOT Recreate
- `scheduledAt` field in models — exists
- `/api/campaigns/schedule` endpoint — exists (verify, extend if needed)
- `/api/campaigns/test` endpoint — exists (wire to preview modal)
- Post PATCH endpoint — exists (autosave calls this)

---

##  Definition of Done

- [ ] Campaign preview modal shows mobile/desktop viewport toggle with real HTML
- [ ] "Send test email" in preview modal actually sends via `/api/campaigns/test`
- [ ] Spam score checker flags common spam words and shows score 0-10
- [ ] Post editor autosaves 3 seconds after typing stops ("Saved" indicator visible)
- [ ] Schedule picker sets `scheduledAt` and campaign status to SCHEDULED
- [ ] Scheduled campaign is sent at the correct time via BullMQ delayed job
- [ ] Campaign checklist blocks send if subject/content/subscribers are missing
- [ ] `npm run build` — zero TypeScript errors
