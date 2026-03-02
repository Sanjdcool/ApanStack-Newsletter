# 20 — SEO, AEO & GEO Strategy

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: Engineering, Marketing, Product  
> **Status**: Complete  
> **Scope**: Search Engine Optimization, Answer Engine Optimization, Generative Engine Optimization

---

## Table of Contents

1. [Strategy Overview](#1-strategy-overview)
2. [SEO Architecture](#2-seo-architecture)
3. [Technical SEO Implementation](#3-technical-seo-implementation)
4. [On-Page SEO for Creator Content](#4-on-page-seo-for-creator-content)
5. [Structured Data & Schema.org](#5-structured-data--schemaorg)
6. [AEO — Answer Engine Optimization](#6-aeo--answer-engine-optimization)
7. [GEO — Generative Engine Optimization](#7-geo--generative-engine-optimization)
8. [Performance & Core Web Vitals](#8-performance--core-web-vitals)
9. [Analytics & Measurement](#9-analytics--measurement)
10. [Implementation Roadmap](#10-implementation-roadmap)
11. [Cross-References](#11-cross-references)

---

## 1. Strategy Overview

### Purpose

Letterstack is a content-first platform — every post, profile, and publication is a potential search entry point. This document defines how to maximize discoverability across three channels:

| Channel | Target | How |
|:--|:--|:--|
| **SEO** | Google, Bing, traditional search engines | Meta tags, sitemaps, structured data, performance |
| **AEO** | Google Featured Snippets, Bing Answers, voice assistants | Direct-answer formatting, FAQ schemas, concise structures |
| **GEO** | ChatGPT, Perplexity, Google AI Overviews, Copilot | Citation-worthy content, authoritative signals, API-friendly structures |

### Discovery Funnel

```mermaid
flowchart LR
    A[Creator publishes post] --> B[SSR renders HTML]
    B --> C[Search engine crawls]
    B --> D[AI model ingests]
    C --> E[Appears in search results]
    D --> F[Cited in AI answers]
    E --> G[Reader visits Letterstack]
    F --> G
    G --> H[Subscribes to newsletter]
    H --> I[Creator grows audience]
```

---

## 2. SEO Architecture

### URL Structure

Clean, semantic URLs are critical. Letterstack uses Next.js App Router with the following hierarchy:

| Page Type | URL Pattern | Example |
|:--|:--|:--|
| Public post | `/posts/[slug]` | `/posts/building-ai-agents` |
| Publication | `/u/[username]` | `/u/sandeep` |
| Creator profile | `/profile/[username]` | `/profile/sandeep` |
| Explore/discover | `/explore` | `/explore` |
| Challenge | `/challenges/[id]` | `/challenges/42` |
| Category browse | `/explore?category=[name]` | `/explore?category=tech` |

**URL Rules:**
- Lowercase, hyphen-separated slugs
- No trailing slashes (Next.js default)
- Canonical URLs on every page
- No duplicate content paths

### Robots.txt

Already implemented in `app/robots.ts`:

```typescript
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/dashboard/', '/onboarding/', '/auth/'],
      },
    ],
    sitemap: 'https://letterstack.app/sitemap.xml',
  };
}
```

**Allowed**: All public content (posts, profiles, explore, challenges).  
**Blocked**: API routes, dashboard, auth flows, onboarding.

### Sitemap

Already implemented in `app/sitemap.ts`:

```typescript
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await prisma.post.findMany({
    where: { status: 'PUBLISHED', publication: { isPublic: true } },
    select: { slug: true, updatedAt: true },
  });

  const staticPages = [
    { url: 'https://letterstack.app', changeFrequency: 'daily', priority: 1.0 },
    { url: 'https://letterstack.app/explore', changeFrequency: 'daily', priority: 0.8 },
  ];

  const postPages = posts.map((post) => ({
    url: `https://letterstack.app/posts/${post.slug}`,
    lastModified: post.updatedAt,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  return [...staticPages, ...postPages];
}
```

---

## 3. Technical SEO Implementation

### Meta Tags Strategy

Every public page must have unique, descriptive metadata using Next.js `generateMetadata()`:

```typescript
// app/posts/[slug]/page.tsx
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPublishedPost(params.slug);
  if (!post) return { title: 'Post Not Found' };

  const description = post.excerpt || post.content.slice(0, 155);

  return {
    title: `${post.title} | ${post.publication.name}`,
    description,
    authors: [{ name: post.author.name }],
    openGraph: {
      title: post.title,
      description,
      type: 'article',
      publishedTime: post.publishedAt?.toISOString(),
      authors: [post.author.name],
      images: post.coverImage ? [{ url: post.coverImage, width: 1200, height: 630 }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description,
    },
    alternates: {
      canonical: `https://letterstack.app/posts/${post.slug}`,
    },
  };
}
```

### Meta Tag Requirements by Page Type

| Page | Title Format | Description Source | OG Image |
|:--|:--|:--|:--|
| Post | `{title} \| {publication}` | Post excerpt or first 155 chars | Cover image or generated |
| Publication | `{name} — Newsletter on Letterstack` | Publication description | Publication avatar |
| Profile | `{name} — Creator on Letterstack` | Bio or default | Profile photo |
| Explore | `Explore Newsletters \| Letterstack` | Static description | Platform OG image |
| Challenge | `{title} — Writing Challenge` | Challenge description | Challenge banner |

### Canonical Tags

Every page includes a canonical URL to prevent duplicate content issues:

- Post pages: canonical = `/posts/[slug]`
- Profile pages: canonical = `/profile/[username]` (not `/u/[username]`)
- Explore with filters: canonical = `/explore` (strip query params)

---

## 4. On-Page SEO for Creator Content

### Content Structure Guidance

Creators' posts are the primary SEO asset. Letterstack's editor and publishing pipeline should encourage SEO-friendly content:

**Heading Hierarchy:**
- H1: Post title (only one per page, auto-set from title field)
- H2-H6: Available in Tiptap editor for section structure
- Tiptap enforces valid heading hierarchy (no H3 before H2)

**Content Enrichment:**
- Auto-generate post excerpt if creator doesn't provide one (first 155 chars)
- Image alt text prompts in Tiptap image upload modal
- Internal linking suggestions (link to other posts in same publication)
- Reading time calculation displayed on post page

**Slug Generation:**
- Auto-generated from title, dash-separated, lowercase
- Creator can customize before publishing
- Immutable after first publish (prevents broken links)

### Open Graph Image Generation

For posts without cover images, generate dynamic OG images:

```
Layout:
┌────────────────────────────────────┐
│  [Publication Logo]                │
│                                    │
│  Post Title (max 2 lines)          │
│                                    │
│  By Author Name                    │
│  letterstack.app                   │
└────────────────────────────────────┘
Size: 1200 x 630px
```

Implementation: Next.js `ImageResponse` API in `/api/og/[slug]` route.

---

## 5. Structured Data & Schema.org

### Article Schema (Posts)

Every published post includes JSON-LD structured data:

```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Building AI Agents with TypeScript",
  "description": "A guide to building AI agents...",
  "author": {
    "@type": "Person",
    "name": "Sandeep Kumar",
    "url": "https://letterstack.app/profile/sandeep"
  },
  "publisher": {
    "@type": "Organization",
    "name": "Letterstack",
    "logo": {
      "@type": "ImageObject",
      "url": "https://letterstack.app/logo.png"
    }
  },
  "datePublished": "2026-02-20T10:00:00Z",
  "dateModified": "2026-02-22T14:30:00Z",
  "image": "https://letterstack.app/images/ai-agents.jpg",
  "mainEntityOfPage": "https://letterstack.app/posts/building-ai-agents"
}
```

### Person Schema (Profiles)

```json
{
  "@context": "https://schema.org",
  "@type": "Person",
  "name": "Sandeep Kumar",
  "url": "https://letterstack.app/profile/sandeep",
  "description": "Newsletter creator writing about AI and product management",
  "sameAs": ["https://twitter.com/sandeep", "https://github.com/sandeep"]
}
```

### WebSite Schema (Homepage)

```json
{
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Letterstack",
  "url": "https://letterstack.app",
  "description": "Modern newsletter platform for creators",
  "potentialAction": {
    "@type": "SearchAction",
    "target": "https://letterstack.app/explore?q={search_term_string}",
    "query-input": "required name=search_term_string"
  }
}
```

### Schema Coverage Matrix

| Page Type | Schema Types | Priority |
|:--|:--|:--|
| Post | Article, Person, BreadcrumbList | P0 |
| Profile | Person | P0 |
| Publication | Organization, WebPage | P1 |
| Homepage | WebSite, SearchAction | P0 |
| Challenge | Event | P2 |
| Explore | CollectionPage, ItemList | P1 |

---

## 6. AEO — Answer Engine Optimization

### What is AEO?

AEO optimizes content for direct answer extraction by search engines — Featured Snippets, Knowledge Panels, People Also Ask, and voice assistant responses.

### AEO Strategy for Letterstack

**Platform Pages (Letterstack-controlled):**

| Target | Optimization |
|:--|:--|
| Featured Snippet (definition) | FAQ section on landing page with concise Q&A |
| Featured Snippet (list) | "Top newsletters" list on explore page |
| People Also Ask | Structured FAQ JSON-LD on key pages |
| Voice Search | Concise meta descriptions (under 40 words) |

**Creator Content (guidance + tooling):**

| Technique | Implementation |
|:--|:--|
| Direct answer format | AI assistant suggests opening paragraphs that answer "what is" / "how to" |
| FAQ blocks | Tiptap extension for FAQ-formatted content blocks |
| Table snippets | Tiptap table extension for comparison content |

### FAQ Schema for Platform Pages

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What is Letterstack?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Letterstack is a modern newsletter platform where creators can publish, grow their audience, and monetize through subscriptions, mentorship, and digital products."
      }
    },
    {
      "@type": "Question",
      "name": "How much does Letterstack cost?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Letterstack offers a free tier with limited features, a Starter plan at ₹499/month, and a Professional plan at ₹999/month with unlimited features."
      }
    }
  ]
}
```

---

## 7. GEO — Generative Engine Optimization

### What is GEO?

GEO optimizes content to be cited by AI models in generative search (ChatGPT, Perplexity, Google AI Overviews, Microsoft Copilot). Unlike SEO which targets ranking, GEO targets citation and inclusion in AI-generated answers.

### GEO Principles

| Principle | Application |
|:--|:--|
| **Authority signals** | Show author credentials, publication history, subscriber count |
| **Citation-worthy content** | Include statistics, data, unique insights |
| **Structured information** | Tables, lists, clear headings |
| **Factual density** | Specific numbers > vague claims |
| **Source attribution** | Link to sources, reference data |
| **Freshness signals** | Display publishedAt and updatedAt dates |

### GEO Implementation

**Content signals embedded in HTML:**

```html
<!-- Authority: Author credentials -->
<div itemscope itemtype="https://schema.org/Person">
  <span itemprop="name">Author Name</span>
  <span itemprop="description">Expert in AI and product management</span>
  <span>500+ subscribers</span>
  <span>42 published posts</span>
</div>

<!-- Freshness: Timestamps -->
<time datetime="2026-02-20T10:00:00Z" itemprop="datePublished">Feb 20, 2026</time>
<time datetime="2026-02-22T14:00:00Z" itemprop="dateModified">Updated Feb 22, 2026</time>

<!-- Factual density: Statistics in content -->
<p>The platform serves <strong>1,200 active newsletters</strong> with
an average open rate of <strong>38%</strong>.</p>
```

**AI-crawler considerations:**

| Action | Reasoning |
|:--|:--|
| Allow crawling of public posts | Content must be accessible to be cited |
| Include `datePublished` in HTML | AI models prefer recent, dated content |
| Use semantic HTML (`article`, `section`, `h1-h6`) | Helps AI parse content structure |
| Avoid paywalling all content | Gated content cannot be indexed |

### Balancing Access vs. Monetization

```mermaid
flowchart TD
    A[Creator publishes post] --> B{Post type?}
    B -->|Free post| C[Full content visible]
    B -->|Premium post| D[First 200 words visible + paywall]
    C --> E[Full SEO/AEO/GEO value]
    D --> F[Partial SEO value from preview]
    D --> G[CTA: Subscribe to read more]
    F --> H[Teaser content still indexable]
```

**Strategy**: Encourage creators to publish a mix — free posts drive SEO/GEO traffic, premium posts generate revenue. The preview excerpt of premium posts still provides SEO value.

---

## 8. Performance & Core Web Vitals

### Targets (SEO Impact)

| Metric | P0 Target | P2 Target | SEO Impact |
|:--|:--|:--|:--|
| **LCP** | < 4.0s | < 2.0s | Direct ranking factor |
| **FID / INP** | < 200ms | < 100ms | Direct ranking factor |
| **CLS** | < 0.15 | < 0.05 | Direct ranking factor |
| **FCP** | < 2.5s | < 1.0s | Indirect (user engagement) |
| **TTFB** | < 800ms | < 400ms | Affects LCP |

### Performance Strategy

| Technique | Implementation |
|:--|:--|
| RSC by default | Zero client JS for content pages |
| Image optimization | Next.js `<Image>` with lazy loading, WebP/AVIF |
| Font optimization | `next/font` with `display: swap`, subset loading |
| Code splitting | Dynamic imports for editor, modals, charts |
| Preloading | `<link rel="preload">` for critical CSS, fonts |
| Static generation | ISR for post pages (revalidate on publish) |
| Edge caching | CDN for static assets and public pages |

### Mobile-First

Google uses mobile-first indexing. All Letterstack pages must:
- Be responsive from 320px width
- Pass mobile usability checks
- Avoid intrusive interstitials
- Serve same content on mobile and desktop

---

## 9. Analytics & Measurement

### SEO Metrics Dashboard

| Metric | Source | Review Cadence |
|:--|:--|:--|
| Organic traffic | Google Search Console | Weekly |
| Impressions & clicks | Google Search Console | Weekly |
| CTR by page type | Google Search Console | Monthly |
| Core Web Vitals | PageSpeed Insights / CrUX | Monthly |
| Indexed pages | Google Search Console | Weekly |
| Crawl errors | Google Search Console | Weekly |
| Backlinks | Google Search Console | Monthly |

### AEO/GEO Metrics

| Metric | Measurement Method |
|:--|:--|
| Featured snippet appearances | Search Console position = 0 tracking |
| AI citation frequency | Manual monitoring (Perplexity, ChatGPT) |
| Rich result impressions | Search Console structured data report |
| Voice search answers | Not directly measurable; proxy via AEO snippets |

### Internal Analytics (Existing)

Letterstack already tracks:
- Post views, unique visitors, reading time
- Subscriber source attribution (organic, email, social)
- Engagement rates (likes, comments, bookmarks)

**SEO enhancement**: Add `utm_source=google` / `utm_source=perplexity` tracking for referral source attribution.

---

## 10. Implementation Roadmap

### Phase 1 — Foundation (Sprint 3-4)

| Task | Priority | Effort |
|:--|:--|:--|
| `robots.ts` — already implemented | ✅ Done | — |
| `sitemap.ts` — already implemented | ✅ Done | — |
| `generateMetadata()` on all public pages | P0 | 4h |
| Canonical URLs on all pages | P0 | 2h |
| Article JSON-LD on post pages | P0 | 3h |
| WebSite JSON-LD on homepage | P0 | 1h |
| OG image generation route | P1 | 4h |

### Phase 2 — Enrichment (Sprint 5-8)

| Task | Priority | Effort |
|:--|:--|:--|
| Person JSON-LD on profiles | P1 | 2h |
| FAQ JSON-LD on landing page | P1 | 2h |
| BreadcrumbList on post pages | P1 | 1h |
| Tiptap heading hierarchy enforcement | P1 | 3h |
| Alt text prompts for images | P1 | 2h |
| Auto-excerpt generation | P1 | 1h |

### Phase 3 — Advanced (Sprint 12+)

| Task | Priority | Effort |
|:--|:--|:--|
| ISR for post pages | P2 | 4h |
| Edge caching configuration | P2 | 3h |
| Internal linking suggestions | P2 | 6h |
| SEO score in editor sidebar | P2 | 8h |
| Google Search Console integration | P2 | 4h |
| Content freshness notifications | P2 | 3h |

---

## 11. Cross-References

| Document | Relevance |
|:--|:--|
| **02 PRD** | Feature specs that generate public pages |
| **03 System Architecture** | Rendering strategy (RSC, SSR, CSR) |
| **06 Frontend Architecture** | Next.js routing, metadata, image optimization |
| **08 Security Architecture** | Content Security Policy headers and their SEO impact |
| **15 NFR & SLA Targets** | Core Web Vitals performance targets |

---

*Generated: 2026-02-24 | Letterstack v0.1.0 | SEO/AEO/GEO Strategy Reference*
