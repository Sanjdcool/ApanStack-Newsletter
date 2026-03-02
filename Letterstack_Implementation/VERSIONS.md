# 📦 Versions — Letterstack

> Pinned at project lock time. Update this file when upgrading any major dependency.

## Core Runtime
| Package | Version | Notes |
|---------|---------|-------|
| Node.js | 20.x LTS | Required for Next.js 15 |
| Next.js | 15.x | App Router, Server Components |
| React | 19.x | Concurrent features |
| TypeScript | 5.x | strict mode enabled |

## Database
| Package | Version | Notes |
|---------|---------|-------|
| @prisma/client | 6.1.x | Prisma 6 (accelerate-compatible) |
| prisma | 6.1.x | CLI matches client |
| pg (PostgreSQL) | 15+ | Target host version |

## Auth
| Package | Version | Notes |
|---------|---------|-------|
| next-auth | 5.x (beta) | App Router native, JWT sessions |
| @auth/prisma-adapter | latest | Prisma session adapter |

## Payments
| Package | Version | Notes |
|---------|---------|-------|
| stripe | 14.x | Webhook secret via env only |
| razorpay | 2.x | India payments, key via env only |

## Email
| Package | Version | Notes |
|---------|---------|-------|
| resend | 4.x | Transactional + campaign emails |
| react-email | 3.x | ← Add in Sprint 01 |
| @react-email/components | 0.0.x | ← Add in Sprint 01 |

## Queue
| Package | Version | Notes |
|---------|---------|-------|
| bullmq | 5.x | Job queue (wired Phase 0) |
| ioredis | 5.x | Redis client for BullMQ |

## AI / ML
| Package | Version | Notes |
|---------|---------|-------|
| openai | 4.x | via lib/ai.ts raw fetch currently |
| ai (Vercel AI SDK) | 4.x | ← Add in Sprint 15 (Phase 5) |
| @ai-sdk/anthropic | latest | ← Add in Sprint 15 |
| @ai-sdk/openai | latest | ← Add in Sprint 15 |
| pgvector | 0.x | ← Add in Sprint 16 |
| @pinecone-database/pinecone | 3.x | Optional — Sprint 16 decision |

## UI Components
| Package | Version | Notes |
|---------|---------|-------|
| @radix-ui/* | latest | Headless primitives |
| tailwindcss | 3.x | CSS framework |
| lucide-react | latest | Icon set |
| recharts | 2.x | Charts (← install Sprint 05) |
| @tiptap/react | 2.x | Rich text editor |

## Monitoring & DevOps (← Phase 1)
| Package | Version | Notes |
|---------|---------|-------|
| @sentry/nextjs | 8.x | Error tracking (Sprint 02) |
| sharp | 0.33.x | Image optimization |

## Dev Tools
| Package | Version | Notes |
|---------|---------|-------|
| eslint | 9.x | Linting |
| prettier | 3.x | Formatting |
| tsx | 4.x | Run TypeScript files (workers) |
| vitest | 1.x | Unit testing (← add Sprint 04) |

## Scripts Reference
```bash
npm run dev             # Start dev server
npm run build           # Production build
npm run db:migrate      # prisma migrate dev
npm run db:migrate:prod # prisma migrate deploy
npm run db:push         # Quick schema push (dev only)
npx tsx lib/workers/email-campaign-worker.ts  # Start BullMQ worker
```
