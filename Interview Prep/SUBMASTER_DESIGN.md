# Sub-Master: UI/UX Design

> **Interview Prep - Deep Dive into Design System, User Experience & Research**
> 
> *Parent Document: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*

---

## 📋 Quick Reference

Use this document when asked about:
- Design principles and philosophy
- Design system and components
- User experience decisions
- User research methodology
- Accessibility and inclusivity
- Mobile-first design

---

## 🎨 Design Philosophy

### Core Design Principles

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        DESIGN PRINCIPLES                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  1. READER-FIRST                                                            │
│     └── Content is the hero. UI disappears, reading experience shines.     │
│     └── Example: Minimal chrome, maximum content area                      │
│                                                                             │
│  2. SPEED OVER PERFECTION                                                   │
│     └── Users are busy. Every interaction should feel instant.             │
│     └── Example: AI summaries load in <1s, perceived instant               │
│                                                                             │
│  3. PROGRESSIVE DISCLOSURE                                                  │
│     └── Show simple first, reveal complexity as needed.                    │
│     └── Example: Basic inbox → Advanced filters on demand                  │
│                                                                             │
│  4. CONSISTENT BUT NOT BORING                                               │
│     └── Familiar patterns with delightful moments.                         │
│     └── Example: Standard card layout + subtle animations                  │
│                                                                             │
│  5. ACCESSIBLE BY DEFAULT                                                   │
│     └── Design for everyone from day one.                                  │
│     └── Example: WCAG AA contrast, keyboard navigation                     │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Brand Identity

| Element | Value | Usage |
|---------|-------|-------|
| **Primary Color** | Indigo-600 (#4F46E5) | CTAs, active states |
| **Secondary Color** | Slate-700 (#334155) | Text, borders |
| **Accent Color** | Amber-500 (#F59E0B) | Highlights, alerts |
| **Background** | White / Slate-950 (dark) | Main canvas |
| **Font Family** | Inter | All text |
| **Border Radius** | 8px (sm), 12px (md), 16px (lg) | Cards, buttons |

---

## 🧱 Design System

### Component Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        COMPONENT HIERARCHY                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  PRIMITIVES (Shadcn/UI + Radix)                                            │
│  ────────────────────────────────                                          │
│  Button, Input, Card, Dialog, Dropdown, Tooltip, Badge, Avatar...          │
│                                                                             │
│          │                                                                  │
│          ▼                                                                  │
│                                                                             │
│  COMPOSITES (Our Components)                                                │
│  ──────────────────────────────                                            │
│  NewsletterCard, QuickReadSummary, SubscribeButton, UserProfile...         │
│                                                                             │
│          │                                                                  │
│          ▼                                                                  │
│                                                                             │
│  FEATURES (Page Sections)                                                   │
│  ────────────────────────────                                              │
│  InboxFeed, ExploreGrid, ReadingView, ProfileSettings...                   │
│                                                                             │
│          │                                                                  │
│          ▼                                                                  │
│                                                                             │
│  PAGES (Full Screens)                                                       │
│  ──────────────────────                                                    │
│  /inbox, /explore, /post/[id], /profile, /settings...                      │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Key Components

#### Newsletter Card

```
┌────────────────────────────────────────────────────────┐
│ ┌─────┐                                                │
│ │ IMG │  Newsletter Name • 2h ago                      │
│ └─────┘  ─────────────────────────                     │
│                                                        │
│  [Quick Read Summary Preview...]                       │
│                                                        │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐        │
│  │ 📖 Read    │ │ 🔖 Save    │ │ 🔊 Listen  │        │
│  └────────────┘ └────────────┘ └────────────┘        │
│                                                        │
│  #Tech  #AI  #Productivity                             │
└────────────────────────────────────────────────────────┘

States:
├── Default (white bg)
├── Hover (subtle shadow)
├── Read (muted colors)
└── Saved (bookmark icon filled)
```

#### Quick Read View

```
┌────────────────────────────────────────────────────────┐
│  ← Back                              [Full Article →]  │
├────────────────────────────────────────────────────────┤
│                                                        │
│  The Morning Brew                                      │
│  "AI Startups Raise Record Funding in Q1"             │
│                                                        │
│  ─────────────────────────────────────────────────────│
│                                                        │
│  📝 SUMMARY (60 words)                                 │
│                                                        │
│  AI startups raised $18B in Q1 2026, the highest      │
│  quarter on record. Key deals include...               │
│                                                        │
│  ─────────────────────────────────────────────────────│
│                                                        │
│  🎯 KEY TAKEAWAYS                                      │
│                                                        │
│  • OpenAI valued at $150B                             │
│  • Enterprise AI spending up 40%                      │
│  • Regulation concerns growing                        │
│                                                        │
│  ─────────────────────────────────────────────────────│
│                                                        │
│  🎧 Listen (1:30)   ▶️ ─────────○──── 0:00 / 1:30    │
│                                                        │
│  ← Previous                                Next →     │
│                                                        │
└────────────────────────────────────────────────────────┘
```

### Spacing System

| Token | Value | Usage |
|-------|-------|-------|
| `space-1` | 4px | Inline spacing |
| `space-2` | 8px | Icon gaps |
| `space-3` | 12px | Card padding |
| `space-4` | 16px | Section gaps |
| `space-6` | 24px | Component gaps |
| `space-8` | 32px | Section spacing |
| `space-12` | 48px | Page sections |

### Typography Scale

| Style | Size | Weight | Usage |
|-------|------|--------|-------|
| H1 | 32px / 2rem | Bold | Page titles |
| H2 | 24px / 1.5rem | Semibold | Section headers |
| H3 | 18px / 1.125rem | Medium | Card titles |
| Body | 16px / 1rem | Regular | Paragraphs |
| Small | 14px / 0.875rem | Regular | Captions, meta |
| Tiny | 12px / 0.75rem | Medium | Labels, badges |

---

## 📱 Responsive Design

### Breakpoints

```
MOBILE FIRST APPROACH
─────────────────────

Mobile:    < 640px   (Default styles)
Tablet:    ≥ 640px   (sm:)
Laptop:    ≥ 1024px  (lg:)
Desktop:   ≥ 1280px  (xl:)
Wide:      ≥ 1536px  (2xl:)
```

### Layout Adaptations

```
MOBILE (< 640px)
├── Single column layout
├── Bottom navigation
├── Full-width cards
├── Stacked actions
└── Simplified features

TABLET (640px - 1024px)
├── Two-column grid
├── Side navigation (collapsible)
├── Card grid (2 across)
├── Inline actions
└── Full feature set

DESKTOP (> 1024px)
├── Three-column layout
├── Fixed sidebar
├── Card grid (3+ across)
├── Hover states active
└── Keyboard shortcuts
```

---

## 🔍 User Research

### Research Methods

| Method | When to Use | Frequency |
|--------|-------------|-----------|
| **User Interviews** | Deep understanding, new features | Monthly |
| **Usability Tests** | Validate designs before dev | Per feature |
| **Surveys** | Quantitative feedback, NPS | Quarterly |
| **Session Recording** | Find friction points | Ongoing |
| **A/B Testing** | Optimize existing flows | Per feature |
| **Analytics Review** | Behavioral patterns | Weekly |

### User Interview Template

```markdown
## Pre-Interview
- Goal: [What do we want to learn?]
- Duration: 30-45 minutes
- Participant criteria: [Who should we talk to?]

## Opening (5 min)
- Thanks for joining
- We're trying to improve [area]
- No right/wrong answers
- May I record?

## Background (5 min)
- Tell me about your newsletter reading habits
- What tools do you currently use?
- What's frustrating about your current process?

## Core Questions (20 min)
1. Walk me through your typical day reading newsletters
2. How do you decide what to read first?
3. [Show prototype] What do you think this does?
4. Try to [task]. What would you do?
5. What would make this more useful for you?

## Wrap-up (5 min)
- Anything else you'd like to share?
- Would you recommend this to a colleague?
- Thank you + incentive info
```

### Key Research Findings

| Finding | Insight | Design Response |
|---------|---------|-----------------|
| Users skim subjects | Need faster preview | AI summaries |
| Fear of missing out | Anxiety about unread | Read streaks, progress |
| Time-constrained | Morning commute = peak | Quick Read mode |
| Mobile dominance | 70% mobile traffic | Mobile-first |
| Dark mode demand | Late-night readers | Dark theme |

---

## ♿ Accessibility

### WCAG 2.1 AA Compliance

| Category | Requirement | Our Implementation |
|----------|-------------|-------------------|
| **Perceivable** | | |
| Contrast | 4.5:1 minimum | 5.2:1 actual |
| Text resize | Up to 200% | Rem-based sizing |
| Alt text | All images | Automatic + manual |
| **Operable** | | |
| Keyboard | Full navigation | Tab order, focus states |
| No seizures | No flashing | Reduced motion option |
| Time limits | None or extendable | No time limits |
| **Understandable** | | |
| Language | Declared | `lang="en"` |
| Predictable | Consistent nav | Same patterns |
| Error handling | Clear messages | Inline validation |
| **Robust** | | |
| Semantic HTML | Proper elements | `<article>`, `<nav>`, etc. |
| ARIA | When needed | Labels, roles |

### Focus States

```css
/* Visible focus for keyboard navigation */
:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
  border-radius: 4px;
}

/* Remove focus for mouse users */
:focus:not(:focus-visible) {
  outline: none;
}
```

---

## 🎬 Motion & Animation

### Animation Principles

```
1. PURPOSEFUL
   └── Animation serves a function (feedback, guidance)
   └── Never decoration-only

2. SUBTLE
   └── Enhance, don't distract
   └── Duration: 150-300ms typical

3. RESPONSIVE
   └── Respect prefers-reduced-motion
   └── No animation if user opts out

4. CONSISTENT
   └── Same easing across app
   └── Predictable behavior
```

### Easing Functions

```css
/* Default - snappy but smooth */
--ease-default: cubic-bezier(0.4, 0, 0.2, 1);

/* Emphasized - for attention-grabbing */
--ease-emphasized: cubic-bezier(0.2, 0, 0, 1);

/* Subtle - for background elements */
--ease-subtle: cubic-bezier(0.4, 0, 1, 1);
```

### Key Animations

| Animation | Duration | Use Case |
|-----------|----------|----------|
| Button press | 100ms | Click feedback |
| Card hover | 150ms | Elevation change |
| Page transition | 200ms | Route change |
| Modal open | 250ms | Overlay appearance |
| Notification | 300ms | Toast entry/exit |

---

## 🎤 Interview Questions & Answers

### Q: "How do you approach UX design for a new feature?"

> "I follow a structured process:
> 
> **1. Understand**: What problem are we solving? Who's affected? I start with user research - interviews, data analysis, competitive review.
> 
> **2. Define**: Write user stories and success criteria. What does 'done' look like?
> 
> **3. Explore**: Sketch multiple solutions. I never go with the first idea. Diverge before converging.
> 
> **4. Prototype**: Low-fidelity first (Figma wireframes), then high-fidelity. Interactive enough to test.
> 
> **5. Test**: Usability testing with 5 users catches 80% of issues. Iterate based on feedback.
> 
> **6. Build**: Work closely with engineering. Design isn't done when handoff happens.
> 
> **7. Measure**: Did it work? Track adoption, success rate, satisfaction."

### Q: "Tell me about a design decision you're proud of"

> "Quick Read mode - our AI summary feature.
> 
> **The Problem**: Users subscribed to 10+ newsletters but only read 2-3. They felt overwhelmed.
> 
> **The Insight**: Through interviews, I learned users didn't want to read less - they wanted to decide faster which was worth full attention.
> 
> **The Solution**: AI summaries that load before the full content. 60 words max, key takeaways in bullets.
> 
> **Key Design Decisions**:
> - Summary appears first, full article is one tap away (not the reverse)
> - Swipe navigation like Inshorts for speed
> - Audio option for commuters
> 
> **The Result**: Users now 'read' (skim summaries of) 8x more newsletters, and full-article reads actually increased 20% because they're finding relevant content."

### Q: "How do you handle disagreements with engineers about UX?"

> "I approach it as a collaborative problem-solving exercise:
> 
> **1. Listen First**: Sometimes the engineer spots something I missed. Maybe the animation I want would cause performance issues on mobile.
> 
> **2. Explain the 'Why'**: I don't defend the pixel - I explain the user need. 'This spacing creates visual hierarchy that helps users scan faster.'
> 
> **3. Find Alternatives Together**: If the ideal solution is too expensive, we brainstorm. Often engineers have clever ideas that achieve the same goal differently.
> 
> **4. Data When Possible**: If we're stuck, we test both approaches. Let users decide.
> 
> **5. Pick Battles**: Not everything is worth fighting for. I save my strong opinions for things that really impact UX."

### Q: "How do you ensure accessibility?"

> "Accessibility is built into our process, not bolted on:
> 
> **Design Phase**:
> - Use color contrast checkers in Figma
> - Design focus states alongside hover states
> - Include alt text in design specs
> 
> **Development**:
> - Semantic HTML (article, nav, button)
> - ARIA labels where needed
> - Keyboard navigation testing
> 
> **Testing**:
> - Axe DevTools in CI pipeline
> - VoiceOver/NVDA manual testing for new features
> - Real user testing with assistive technology users
> 
> **Continuous**:
> - Accessibility audit quarterly
> - Fix a11y issues before feature work
> 
> We hit WCAG 2.1 AA, working toward AAA for key flows."

---

## 🎨 UX Deliverables

### Design Artifacts We Create

| Artifact | Purpose | Tool |
|----------|---------|------|
| User Flows | Map user journeys | FigJam |
| Wireframes | Structure layouts | Figma |
| High-fi Mockups | Final visual designs | Figma |
| Prototypes | Interactive demos | Figma |
| Design Specs | Developer handoff | Figma |
| Component Docs | Usage guidelines | Storybook |

### Example: Quick Read User Flow

```
                  INBOX SCREEN
                       │
         ┌─────────────┼─────────────┐
         │             │             │
         ▼             ▼             ▼
    Tap card      Swipe right   Tap "..."
    ────────      ───────────   ────────
         │             │             │
         ▼             ▼             ▼
   Quick Read      Mark read    Share menu
       View           ✓              │
         │                           │
    ┌────┼────┐               ┌──────┴──────┐
    │    │    │               │      │      │
    ▼    ▼    ▼               ▼      ▼      ▼
 Swipe  Full  Audio        Twitter  Copy  Email
  next  read  play           link
```

---

## 🔗 Related Documents

- [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md) - Master overview
- [SUBMASTER_PRODUCT.md](./SUBMASTER_PRODUCT.md) - Product strategy
- [SUBMASTER_ANALYTICS.md](./SUBMASTER_ANALYTICS.md) - User analytics
- [SUBMASTER_TECHNICAL.md](./SUBMASTER_TECHNICAL.md) - Frontend implementation

---

*Sub-Master: UI/UX Design v1.0*
*Parent: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*
