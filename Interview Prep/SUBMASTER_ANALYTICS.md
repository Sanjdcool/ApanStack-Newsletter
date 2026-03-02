# Sub-Master: Analytics & Data

> **Interview Prep - Deep Dive into Metrics, Experimentation & Data Strategy**
> 
> *Parent Document: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*

---

## 📋 Quick Reference

Use this document when asked about:
- Analytics infrastructure and tools
- Key metrics and KPIs
- A/B testing and experimentation
- Data-driven decision making
- User behavior tracking
- Dashboards and reporting

---

## 📊 Analytics Architecture

### Data Stack Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        ANALYTICS ARCHITECTURE                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  DATA COLLECTION                        DATA STORAGE                        │
│  ───────────────                        ────────────                        │
│  ┌─────────────────────┐               ┌─────────────────────┐              │
│  │ Client-side Events  │               │ PostgreSQL          │              │
│  │ ─────────────────── │               │ (Transactional)     │              │
│  │ • Page views        │──────────────▶│ • User data         │              │
│  │ • Clicks            │               │ • Content           │              │
│  │ • Read time         │               │ • Subscriptions     │              │
│  └─────────────────────┘               └─────────────────────┘              │
│                                                 │                           │
│  ┌─────────────────────┐               ┌───────▼───────────────┐            │
│  │ Server-side Events  │               │ Application Insights  │            │
│  │ ─────────────────── │──────────────▶│ (Operational)         │            │
│  │ • API calls         │               │ • Logs                │            │
│  │ • AI requests       │               │ • Traces              │            │
│  │ • Errors            │               │ • Performance         │            │
│  └─────────────────────┘               └───────────────────────┘            │
│                                                                             │
│  DATA ANALYSIS                          VISUALIZATION                       │
│  ─────────────                          ─────────────                       │
│  ┌─────────────────────┐               ┌─────────────────────┐              │
│  │ Amplitude / Mixpanel│               │ Dashboards          │              │
│  │ (Product Analytics) │               │ ─────────────────── │              │
│  │ • Funnels           │──────────────▶│ • Executive         │              │
│  │ • Cohorts           │               │ • Product           │              │
│  │ • Retention         │               │ • Engineering       │              │
│  └─────────────────────┘               └─────────────────────┘              │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Event Tracking Implementation

```typescript
// lib/analytics/tracker.ts

interface TrackingEvent {
  event: string;
  properties?: Record<string, any>;
  userId?: string;
  timestamp?: Date;
}

class Analytics {
  private queue: TrackingEvent[] = [];
  
  track(event: string, properties?: Record<string, any>) {
    const trackingEvent: TrackingEvent = {
      event,
      properties: {
        ...properties,
        timestamp: new Date().toISOString(),
        sessionId: this.getSessionId(),
        platform: 'web',
      },
      userId: this.getUserId(),
    };
    
    // Send to Amplitude
    if (typeof window !== 'undefined') {
      amplitude.track(event, trackingEvent.properties);
    }
    
    // Also log server-side for backup
    this.logToServer(trackingEvent);
  }
  
  // Common events
  pageView(pageName: string) {
    this.track('Page Viewed', { page: pageName });
  }
  
  newsletterRead(postId: string, readTime: number) {
    this.track('Newsletter Read', { postId, readTimeSeconds: readTime });
  }
  
  summaryViewed(postId: string) {
    this.track('Summary Viewed', { postId });
  }
  
  subscribed(newspaperId: string) {
    this.track('Newsletter Subscribed', { newspaperId });
  }
}

export const analytics = new Analytics();
```

---

## 🎯 Key Metrics Framework

### North Star Metric

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        NORTH STAR METRIC                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│           ★ WEEKLY ACTIVE READING MINUTES (WARM) ★                         │
│                                                                             │
│  Definition: Total minutes users spend actively reading content per week    │
│                                                                             │
│  Why this metric:                                                           │
│  ├── Measures actual value delivery                                        │
│  ├── Correlates with retention and monetization                            │
│  ├── Works for both readers and creators                                   │
│  └── Leading indicator of business health                                  │
│                                                                             │
│  Components:                                                                │
│  WARM = (Quick Read Time) + (Full Article Time) + (Audio Listen Time)      │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### AARRR Metrics (Pirate Metrics)

| Stage | Metric | Definition | Target |
|-------|--------|------------|--------|
| **Acquisition** | New Signups | Users who complete registration | 5K/month |
| **Activation** | Activated Users | Subscribe to 1+ newsletter within 24h | 70% |
| **Retention** | D7 Retention | Return within 7 days | 50% |
| **Referral** | Referral Rate | % who invite at least 1 friend | 20% |
| **Revenue** | Conversion | Free to paid upgrade | 5% |

### Input Metrics (Leading)

```
ACQUISITION
├── Website visitors
├── Signup conversion rate
├── CAC by channel
└── Traffic sources

ACTIVATION
├── Time to first action
├── First newsletter subscribed
├── First Quick Read used
└── Onboarding completion %

ENGAGEMENT
├── DAU / WAU / MAU
├── Sessions per user
├── Average session duration
├── Quick Read usage rate
├── Audio plays
└── Summaries viewed

RETENTION
├── D1 / D7 / D30 / D90
├── User churn rate
├── Streak maintenance
└── Reactivation rate

MONETIZATION
├── Trial starts
├── Trial to paid conversion
├── ARPU
├── LTV
└── Revenue per feature
```

---

## 🧪 Experimentation Framework

### A/B Testing Process

```
HYPOTHESIS → DESIGN → IMPLEMENT → ANALYZE → DECIDE

1. HYPOTHESIS
   ├── "If we [change X]..."
   ├── "Then [metric Y] will..."
   ├── "Because [reason Z]"
   └── Example: "If we show AI summary before full article,
                 then read completion will increase by 15%,
                 because users can decide if content is relevant"

2. DESIGN
   ├── Control vs Treatment
   ├── Sample size calculation
   ├── Duration estimate
   ├── Success criteria
   └── Guardrail metrics

3. IMPLEMENT
   ├── Feature flag setup
   ├── Random assignment
   ├── Event tracking
   └── QA testing

4. ANALYZE
   ├── Statistical significance
   ├── Effect size
   ├── Segment analysis
   ├── Guardrail check
   └── Novelty effect check

5. DECIDE
   ├── Ship / Kill / Iterate
   ├── Document learnings
   └── Update hypothesis backlog
```

### Feature Flags Implementation

```typescript
// lib/experiments/feature-flags.ts

interface Experiment {
  id: string;
  name: string;
  variants: string[];
  allocation: number; // 0-100%
  targetAudience?: (user: User) => boolean;
}

const experiments: Experiment[] = [
  {
    id: 'quick-read-position',
    name: 'Quick Read Above vs Below Title',
    variants: ['above', 'below', 'control'],
    allocation: 20, // 20% of users
  },
  {
    id: 'onboarding-flow',
    name: 'Short vs Long Onboarding',
    variants: ['short', 'long'],
    allocation: 50,
  },
];

export function getVariant(userId: string, experimentId: string): string {
  const experiment = experiments.find(e => e.id === experimentId);
  if (!experiment) return 'control';
  
  // Deterministic assignment based on userId
  const hash = hashCode(`${userId}-${experimentId}`);
  const bucket = Math.abs(hash % 100);
  
  // Check if user is in experiment
  if (bucket >= experiment.allocation) return 'control';
  
  // Assign to variant
  const variantIndex = bucket % experiment.variants.length;
  return experiment.variants[variantIndex];
}
```

### Current Experiments

| Experiment | Hypothesis | Metric | Status |
|------------|------------|--------|--------|
| Quick Read position | Above title increases clicks | Summary clicks | Running |
| Onboarding length | 3 steps vs 5 steps | Activation rate | Planned |
| Audio autoplay | Autoplay increases engagement | Listen rate | Planned |
| Streak visibility | Prominent streak increases return | D7 retention | Completed |

---

## 📈 Dashboards

### Executive Dashboard

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     EXECUTIVE DASHBOARD (Weekly)                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  KEY METRICS                                                                │
│  ───────────                                                                │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │
│  │ MAU         │ │ New Users   │ │ D7 Retention│ │ MRR         │           │
│  │ 45,230      │ │ 4,521       │ │ 48.3%       │ │ $12,450     │           │
│  │ ▲ 12%       │ │ ▲ 8%        │ │ ▲ 2.1pp     │ │ ▲ 15%       │           │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘           │
│                                                                             │
│  GROWTH TREND                   FEATURE ADOPTION                            │
│  ┌─────────────────────────┐   ┌─────────────────────────────────────────┐ │
│  │   MAU over 12 weeks     │   │ Quick Read: 62% │████████████▌    │     │ │
│  │                         │   │ Audio:      18% │████             │     │ │
│  │   [Line chart here]     │   │ Streaks:    45% │█████████        │     │ │
│  │                         │   │ Digest:     35% │███████          │     │ │
│  └─────────────────────────┘   └─────────────────────────────────────────┘ │
│                                                                             │
│  TOP 3 INSIGHTS                                                             │
│  ──────────────                                                             │
│  1. Quick Read adoption up 8% after new onboarding flow                    │
│  2. Audio users have 2x retention - consider promoting                     │
│  3. Job feature driving 15% of new signups from organic                    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Product Dashboard

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     PRODUCT DASHBOARD (Daily)                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  FUNNEL: SIGNUP → ACTIVATED → RETAINED                                      │
│  ─────────────────────────────────────────                                  │
│                                                                             │
│  Signups today: 156        Activated (24h): 109 (70%)    D7: 78 (50%)      │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ Signup │████████████████████████████████████████████████ 156       │   │
│  │        │                                                            │   │
│  │ Active │████████████████████████████████████           109 (70%)  │   │
│  │        │                                                            │   │
│  │ Day 7  │████████████████████████                        78 (50%)  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  FEATURE USAGE TODAY                                                        │
│  ───────────────────                                                        │
│  Quick Read views:    4,521     Audio plays:       312                     │
│  Full article reads:  1,245     Bookmarks:         89                      │
│  Subscriptions:       567       Share cards:       45                      │
│                                                                             │
│  EXPERIMENTS                                                                │
│  ───────────                                                                │
│  • quick-read-position: Day 5/14 | Control: 12.3% | Treatment: 14.1%       │
│    Status: Treatment winning (+1.8pp) | Not yet significant (p=0.08)       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔬 Data-Driven Decision Making

### Decision Framework

```
DATA INPUT → ANALYSIS → INSIGHT → ACTION → MEASUREMENT

Example:
─────────
DATA: 60% of users never use Quick Read after signup
ANALYSIS: Users don't discover feature; hidden in menu
INSIGHT: Need to surface Quick Read in onboarding
ACTION: Add Quick Read tutorial to day-1 email
MEASUREMENT: Track Quick Read adoption in new cohort
```

### Metrics Review Cadence

| Meeting | Frequency | Attendees | Focus |
|---------|-----------|-----------|-------|
| Morning Pulse | Daily | Product, Eng | Key metrics, anomalies |
| Product Review | Weekly | Product, Design, Eng | Feature performance, experiments |
| Growth Review | Weekly | Product, Growth, Marketing | Acquisition, activation |
| Exec Review | Monthly | Leadership | Business health, strategy |

---

## 🎤 Interview Questions & Answers

### Q: "How do you decide what to measure?"

> "I use a framework with three layers:
> 
> **1. North Star Metric**: One metric that captures value delivery. For us, it's Weekly Active Reading Minutes (WARM). If this grows, we're succeeding.
> 
> **2. Input Metrics**: Leading indicators that drive the North Star. Things like signup rate, activation %, feature adoption. These tell us WHY the North Star moves.
> 
> **3. Guardrail Metrics**: Things we don't want to break while optimizing. Like page load time, error rates, NPS.
> 
> For each feature, I ask: 'How does this connect to WARM?' If I can't draw a clear line, we probably shouldn't build it."

### Q: "Tell me about an A/B test you ran"

> "We tested Quick Read summary position - above vs below the article title.
> 
> **Hypothesis**: Showing summary above title would increase full-article reads because users could assess relevance faster.
> 
> **Setup**: 50/50 split, 2-week duration, primary metric was 'proceed to full article' rate.
> 
> **Result**: Summary above title won by 14% relative improvement (p<0.01). Interestingly, total read time also increased - contrary to our worry that summaries might replace full reads.
> 
> **Learning**: Users use summaries to decide WHAT to read, not as a replacement for reading. We shipped this to 100%."

### Q: "How do you handle conflicting data?"

> "Conflicts usually mean we're asking the wrong question. My process:
> 
> **1. Check data quality**: Is there a logging bug? Sample size issue?
> 
> **2. Segment the data**: Maybe it's true for one user segment but not another. New users vs power users often behave differently.
> 
> **3. Add qualitative context**: What do users say in interviews? Does it explain the conflict?
> 
> **4. Run a controlled experiment**: If historical data conflicts, an A/B test gives you clean causation.
> 
> Example: Our data showed users who enable dark mode have higher retention. But that doesn't mean dark mode causes retention - power users just tend to customize more. The correlation was real, but the causal story was different."

### Q: "What's your approach to setting goals?"

> "I use the OKR format with input/output metrics:
> 
> **Objective**: Increase user engagement
> 
> **Key Results** (output):
> - Increase D7 retention from 45% to 55%
> - Increase WARM by 25%
> 
> **Input Metrics** (what we actually work on):
> - Launch streak feature → expect +5% D7
> - Improve onboarding → expect +3% activation
> - Add audio summaries → expect +2% daily usage
> 
> I set ambitious but achievable targets. If we hit 70% of our key results, that's a successful quarter."

---

## 🔗 Related Documents

- [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md) - Master overview
- [SUBMASTER_PRODUCT.md](./SUBMASTER_PRODUCT.md) - Product strategy
- [SUBMASTER_MARKETING.md](./SUBMASTER_MARKETING.md) - Marketing metrics
- [SUBMASTER_TECHNICAL.md](./SUBMASTER_TECHNICAL.md) - Technical implementation

---

*Sub-Master: Analytics & Data v1.0*
*Parent: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*
