# 07 — Infrastructure Design

> **Project**: Letterstack — Modern Newsletter Platform  
> **Version**: 1.0 | **Date**: 2026-02-24 | **Author**: Engineering  
> **Audience**: DevOps, SRE, Engineering Leadership  
> **Status**: Complete  
> **Hosting**: Docker Compose (current) → Cloud PaaS (ideal)  
> **Budget**: Solo developer — minimum viable infrastructure

---

## Table of Contents

1. [Infrastructure Overview](#1-infrastructure-overview)
2. [Docker Compose Topology](#2-docker-compose-topology)
3. [Container Strategy](#3-container-strategy)
4. [CI/CD Pipeline](#4-cicd-pipeline)
5. [Deployment Strategy](#5-deployment-strategy)
6. [Monitoring & Observability](#6-monitoring--observability)
7. [DNS, SSL & Reverse Proxy](#7-dns-ssl--reverse-proxy)
8. [Backup & Disaster Recovery](#8-backup--disaster-recovery)
9. [Cost Breakdown](#9-cost-breakdown)
10. [Scaling Path](#10-scaling-path)

---

## 1. Infrastructure Overview

### Current Architecture

```mermaid
graph TB
    subgraph "Docker Compose — Single Host"
        NG[Nginx Reverse Proxy<br/>:80, :443]
        APP[Next.js Standalone<br/>:3000]
        PG[(PostgreSQL 16<br/>:5432)]
        RD[(Redis 7 Alpine<br/>:6379)]
        WK[BullMQ Worker<br/>Email Campaign]
    end
    
    subgraph "External Services"
        RE[Resend API]
        ST[Stripe API]
        RZ[Razorpay API]
        SP[Supabase Storage]
        OAI[OpenAI API]
    end
    
    NG --> APP
    APP --> PG
    APP --> RD
    WK --> RD
    WK --> RE
    APP --> ST
    APP --> RZ
    APP --> SP
    APP --> OAI
    
    style APP fill:#6366f1,color:#fff
    style PG fill:#3b82f6,color:#fff
    style RD fill:#ef4444,color:#fff
```

### Infrastructure Summary

| Component | Technology | Version | Port |
|:--|:--|:--|:--|
| **Application** | Next.js (standalone output) | 15.x | 3000 |
| **Database** | PostgreSQL | 16 Alpine | 5432 |
| **Cache/Queue** | Redis | 7 Alpine | 6379 |
| **Worker** | BullMQ (Node.js process) | 5.x | — |
| **Reverse Proxy** | Nginx (or Caddy) | Latest | 80, 443 |

### Environment Matrix

| Environment | Purpose | Infrastructure | Database |
|:--|:--|:--|:--|
| **Development** | Local dev | `docker compose up` | Local PostgreSQL |
| **Staging** | Pre-production testing | Docker Compose on VPS | Separate DB |
| **Production** | Live users | Docker Compose on VPS | Production DB + backups |

---

## 2. Docker Compose Topology

### docker-compose.yml Architecture

```yaml
# docker-compose.yml
services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://...
      - REDIS_URL=redis://redis:6379
      - NEXTAUTH_URL=https://letterstack.app
      - NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    restart: unless-stopped

  postgres:
    image: postgres:16-alpine
    volumes:
      - pgdata:/var/lib/postgresql/data
    environment:
      POSTGRES_DB: letterstack
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USER}"]
      interval: 5s
      timeout: 5s
      retries: 5
    ports:
      - "5432:5432"
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    command: redis-server --appendonly yes
    volumes:
      - redisdata:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5
    ports:
      - "6379:6379"
    restart: unless-stopped

volumes:
  pgdata:
  redisdata:
```

### Service Dependencies

```mermaid
graph LR
    APP[app] --> PG[postgres]
    APP --> RD[redis]
    APP -.-> |healthcheck| PG
    APP -.-> |healthcheck| RD
    
    style APP fill:#6366f1,color:#fff
    style PG fill:#3b82f6,color:#fff
    style RD fill:#ef4444,color:#fff
```

---

## 3. Container Strategy

### Multi-Stage Dockerfile

```dockerfile
# Stage 1: Dependencies
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --only=production

# Stage 2: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate
RUN npm run build

# Stage 3: Production
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma

USER nextjs
EXPOSE 3000
ENV PORT=3000

CMD ["node", "server.js"]
```

### Container Size Optimization

| Stage | Contents | Size |
|:--|:--|:--|
| `deps` | node_modules (production only) | ~250MB |
| `builder` | Full build + .next output | ~500MB |
| `runner` | Standalone output only | **~120MB** |

### Security Hardening

| Practice | Implementation |
|:--|:--|
| **Non-root user** | `USER nextjs` (UID 1001) |
| **Alpine base** | Minimal attack surface |
| **Production deps only** | `npm ci --only=production` |
| **No source code** | Only standalone output copied |
| **Read-only FS** | `docker run --read-only` (optional) |

---

## 4. CI/CD Pipeline

### Pipeline Architecture

```mermaid
graph LR
    PUSH[Git Push] --> LINT[Lint<br/>ESLint + TSC]
    LINT --> TEST[Test<br/>Vitest + Playwright]
    TEST --> BUILD[Build<br/>Docker Image]
    BUILD --> PUSH_REG[Push to<br/>Registry]
    PUSH_REG --> DEPLOY[Deploy<br/>docker compose pull]
    
    style PUSH fill:#6366f1,color:#fff
    style DEPLOY fill:#22c55e,color:#fff
```

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Build & Deploy
on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      
      - name: Install dependencies
        run: npm ci
      
      - name: Lint
        run: npm run lint
      
      - name: Type check
        run: npx tsc --noEmit
      
      - name: Run tests
        run: npm test
      
      - name: Build Docker image
        run: docker build -t letterstack:${{ github.sha }} .
      
      - name: Push to registry
        run: |
          docker tag letterstack:${{ github.sha }} registry.example.com/letterstack:latest
          docker push registry.example.com/letterstack:latest
      
      - name: Deploy
        run: |
          ssh deploy@server "cd /app && docker compose pull && docker compose up -d"
```

### Quality Gates

| Gate | Tool | Threshold | Blocks Deploy? |
|:--|:--|:--|:--|
| **Lint** | ESLint | 0 errors | Yes |
| **Type Check** | TypeScript (strict) | 0 errors | Yes |
| **Unit Tests** | Vitest | All pass | Yes |
| **E2E Tests** | Playwright | Critical flows pass | Yes |
| **Build** | Next.js build | Success | Yes |

---

## 5. Deployment Strategy

### Current: Rolling Deployment

```mermaid
sequenceDiagram
    participant CI as GitHub Actions
    participant REG as Container Registry
    participant SRV as Production Server
    participant APP as Next.js App
    
    CI->>REG: Push new image
    CI->>SRV: SSH: docker compose pull
    SRV->>REG: Pull latest image
    SRV->>APP: docker compose up -d
    APP->>APP: New container starts (port 3000)
    Note over APP: ~5-10s downtime window
    SRV->>SRV: Health check passes
```

### Zero-Downtime Plan (Future)

| Strategy | Implementation | Downtime |
|:--|:--|:--|
| **Current** | `docker compose up -d` | 5-10s |
| **Blue-Green** (future) | Two compose stacks, Nginx switches | ~0s |
| **Kubernetes** (scale) | Rolling update pods | 0s |

### Rollback Procedure

```bash
# 1. List recent images
docker images letterstack --format "table {{.Tag}}\t{{.CreatedAt}}"

# 2. Roll back to previous version
docker compose down
docker tag letterstack:previous letterstack:latest
docker compose up -d

# 3. Verify
curl -f http://localhost:3000/api/health
```

---

## 6. Monitoring & Observability

### Health Check Endpoint

```typescript
// app/api/health/route.ts
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
    });
  } catch {
    return NextResponse.json({ status: "unhealthy" }, { status: 503 });
  }
}
```

### Monitoring Stack

| Layer | Tool | Monitors |
|:--|:--|:--|
| **Application** | `/api/health` | DB connectivity, uptime |
| **Container** | Docker healthchecks | Container liveness |
| **Logs** | `docker logs` + structured JSON | Errors, requests |
| **Metrics** (future) | Prometheus + Grafana | CPU, RAM, latency |
| **Uptime** | External ping (UptimeRobot) | Public availability |
| **Error Tracking** (future) | Sentry | JS exceptions, API errors |

### Logging Strategy

| Level | Usage | Example |
|:--|:--|:--|
| **ERROR** | Unhandled exceptions, DB failures | `Prisma connection timeout` |
| **WARN** | Rate limits hit, validation failures | `Rate limit exceeded for IP x.x.x.x` |
| **INFO** | Key business events | `Campaign sent to 500 subscribers` |
| **DEBUG** | Development only | `Prisma query: SELECT * FROM...` |

---

## 7. DNS, SSL & Reverse Proxy

### DNS Architecture

| Record | Type | Value | Purpose |
|:--|:--|:--|:--|
| `letterstack.app` | A | `<server IP>` | Main domain |
| `www.letterstack.app` | CNAME | `letterstack.app` | WWW redirect |
| `*.letterstack.app` | A | `<server IP>` | Custom domains (future) |
| `mail.letterstack.app` | MX | Resend records | Email delivery |

### SSL/TLS

| Approach | Implementation |
|:--|:--|
| **Current** | Let's Encrypt via Caddy/Certbot |
| **Auto-renewal** | Certbot cron or Caddy auto-HTTPS |
| **Protocol** | TLS 1.3 only |
| **HSTS** | `Strict-Transport-Security: max-age=31536000` |

### Reverse Proxy Configuration (Nginx)

```nginx
server {
    listen 443 ssl http2;
    server_name letterstack.app;
    
    ssl_certificate /etc/letsencrypt/live/letterstack.app/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/letterstack.app/privkey.pem;
    ssl_protocols TLSv1.3;
    
    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header Referrer-Policy strict-origin-when-cross-origin;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # Static assets — long cache
    location /_next/static {
        proxy_pass http://localhost:3000;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

---

## 8. Backup & Disaster Recovery

### Backup Strategy

| Data | Method | Frequency | Retention |
|:--|:--|:--|:--|
| **PostgreSQL** | `pg_dump` + compressed | Daily | 30 days |
| **Redis** | AOF persistence + RDB snapshots | Continuous / hourly | 7 days |
| **Uploads** | Supabase (managed backups) | Handled by Supabase | — |
| **Code** | Git (GitHub) | Every push | Indefinite |
| **Env secrets** | Documented in `.env.example` | On change | Vault (future) |

### PostgreSQL Backup Script

```bash
#!/bin/bash
# backup-db.sh — run via cron daily at 2 AM
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR=/backups/postgres

docker exec postgres pg_dump -U letterstack letterstack | gzip > $BACKUP_DIR/letterstack_$DATE.sql.gz

# Retain last 30 backups
ls -t $BACKUP_DIR/*.sql.gz | tail -n +31 | xargs rm -f

echo "Backup complete: letterstack_$DATE.sql.gz"
```

### Recovery Targets

| Metric | Target | Current |
|:--|:--|:--|
| **RPO** (Recovery Point Objective) | < 24 hours | Daily backups |
| **RTO** (Recovery Time Objective) | < 1 hour | Docker redeploy |

### Disaster Recovery Playbook

| Scenario | Response | RTO |
|:--|:--|:--|
| **Container crash** | Auto-restart (`restart: unless-stopped`) | ~10s |
| **Server crash** | Provision new VPS, pull images, restore DB | ~30m |
| **Data corruption** | Restore from latest `pg_dump` backup | ~15m |
| **Region outage** | Switch DNS to backup server | ~1h |

---

## 9. Cost Breakdown

### Monthly Infrastructure Cost

| Component | Provider | Monthly Cost | Notes |
|:--|:--|:--|:--|
| **VPS** | DigitalOcean / Hetzner | $10-20 | 2 vCPU, 4GB RAM |
| **Domain** | Registrar | ~$1 | Annual / 12 |
| **SSL** | Let's Encrypt | $0 | Free |
| **Supabase** | Supabase Free Tier | $0 | 1GB storage, 2GB bandwidth |
| **Resend** | Free Tier → Pro | $0-20 | 3,000 emails/mo free |
| **Redis** | Docker (self-hosted) | $0 | Included in VPS |
| **PostgreSQL** | Docker (self-hosted) | $0 | Included in VPS |
| **GitHub Actions** | Free Tier | $0 | 2,000 min/mo |
| **Total (MVP)** | — | **$10-40/mo** | — |

### Cost at Scale

| Users | VPS | Managed DB | Redis | Email | Total |
|:--|:--|:--|:--|:--|:--|
| 0-1K | $10 | $0 (Docker) | $0 (Docker) | $0 | ~$10/mo |
| 1K-10K | $40 | $15 (managed) | $0 (Docker) | $20 | ~$75/mo |
| 10K-50K | $80 | $50 (managed) | $15 (managed) | $100 | ~$245/mo |
| 50K+ | $200 | $200 (HA cluster) | $50 | $400 | ~$850/mo |

---

## 10. Scaling Path

### Evolution Roadmap

```mermaid
graph LR
    S1["Phase 1<br/>Single VPS<br/>Docker Compose<br/>0-5K users"]
    S2["Phase 2<br/>Managed DB<br/>+ CDN<br/>5-20K users"]
    S3["Phase 3<br/>Horizontal Scale<br/>Load Balancer<br/>20-100K users"]
    S4["Phase 4<br/>Kubernetes<br/>Microservices<br/>100K+ users"]
    
    S1 --> S2 --> S3 --> S4
    
    style S1 fill:#22c55e,color:#fff
    style S2 fill:#3b82f6,color:#fff
    style S3 fill:#f59e0b,color:#fff
    style S4 fill:#6366f1,color:#fff
```

### Scaling Triggers

| Metric | Threshold | Action |
|:--|:--|:--|
| **CPU** | > 80% sustained | Upgrade VPS / add instance |
| **Memory** | > 85% | Upgrade VPS |
| **DB connections** | > 80 concurrent | Enable PgBouncer pooling |
| **Response time** | P95 > 500ms | Add caching layer (Redis) |
| **Queue depth** | > 1000 pending | Add worker instances |
| **Disk** | > 80% | Expand volume |

### Phase 2: Managed Services Migration

| Self-Hosted | Migrate To | When |
|:--|:--|:--|
| PostgreSQL (Docker) | Neon / Supabase / RDS | > 5K users |
| Redis (Docker) | Upstash / ElastiCache | > 10K users |
| Single VPS | Vercel + managed DB | When team grows |
| Manual deploy | Vercel auto-deploy | When team grows |

---

## Cross-References

| Document | Relevance |
|:--|:--|
| **03 System Architecture** | Container diagram, ADRs |
| **08 Security Architecture** | TLS, network security, secrets |
| **11 Cost Estimation** | Full cost model with cloud alternatives |
| **15 NFR & SLA Targets** | Availability, latency, throughput targets |
| **17 RAID Log** | Infrastructure risks and dependencies |

---

*Generated: 2026-02-24 | Letterstack v0.1.0 | Docker Compose + PostgreSQL 16 + Redis 7*
