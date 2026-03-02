# 07 — Infrastructure Design

> **Project**: ApnaStack — Unified CRM + Social Marketing + WhatsApp Platform  
> **Version**: 1.0 | **Date**: 2026-02-14 | **Author**: Engineering  
> **Hosting**: VPS (Docker Compose) → Kubernetes (future)  
> **Status**: Draft  
> **Budget**: ₹5,000/month (Phase 1)  
> **Prerequisite**: [03_System_Architecture](./03_System_Architecture.md)

---

## Table of Contents

1. [Infrastructure Overview](#1-infrastructure-overview)
2. [Docker Compose Topology](#2-docker-compose-topology)
3. [Server Architecture](#3-server-architecture)
4. [CI/CD Pipeline](#4-cicd-pipeline)
5. [Deployment Strategy](#5-deployment-strategy)
6. [Monitoring & Observability](#6-monitoring--observability)
7. [DNS, SSL & Reverse Proxy](#7-dns-ssl--reverse-proxy)
8. [Backup & Disaster Recovery](#8-backup--disaster-recovery)
9. [Cost Breakdown](#9-cost-breakdown)
10. [Scaling Path](#10-scaling-path)

---

## 1. Infrastructure Overview

### 1.1 Architecture Diagram

```mermaid
graph TB
    subgraph Internet["🌐 Internet"]
        User["User Browser / PWA"]
        Meta["Meta Webhooks<br/>(WhatsApp, IG, FB)"]
        ExtAPI["External APIs<br/>(OpenAI, Razorpay)"]
    end
    
    subgraph Edge["🛡️ Edge Layer"]
        CF["Cloudflare<br/>(DNS + CDN + DDoS)"]
    end
    
    subgraph VPS["🖥️ VPS (Hetzner / DigitalOcean)"]
        Nginx["Nginx<br/>(Reverse Proxy + SSL)"]
        
        subgraph Docker["🐳 Docker Compose"]
            Vite["React 19 + Vite<br/>(Frontend SPA)<br/>Static CDN"]
            NestJS["NestJS<br/>(API Server)<br/>:4000"]
            Worker["BullMQ Worker<br/>(Background Jobs)<br/>:4001"]
            PG["PostgreSQL 16<br/>:5432"]
            Redis["Redis 7<br/>:6379"]
            MinIO["MinIO<br/>(S3-compatible)<br/>:9000"]
            BullBoard["Bull Board<br/>(Queue Dashboard)<br/>:4002"]
        end
    end
    
    User --> CF --> Nginx
    Meta --> CF --> Nginx
    Nginx --> NextJS
    Nginx --> NestJS
    NestJS --> PG
    NestJS --> Redis
    NestJS --> MinIO
    NestJS --> Worker
    Worker --> PG
    Worker --> Redis
    NestJS --> ExtAPI
    Worker --> ExtAPI
    
    style Edge fill:#f59e0b,color:#fff
    style Docker fill:#3b82f6,color:#fff
    style VPS fill:#1e293b,color:#fff
```

### 1.2 Environment Matrix

| Environment | Purpose | Infrastructure | URL |
|:--|:--|:--|:--|
| **Local** | Development | Docker Compose (laptop) | `localhost:3000` |
| **Staging** | Pre-prod testing | Same VPS (separate Compose project) | `staging.apnastack.com` |
| **Production** | Live users | VPS (primary Compose project) | `app.apnastack.com` |

---

## 2. Docker Compose Topology

### 2.1 Production Docker Compose

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  # ─────────────── Frontend ───────────────
  web:
    build:
      context: ./apps/web
      dockerfile: Dockerfile
      target: production
    restart: unless-stopped
    environment:
      - NEXT_PUBLIC_API_URL=https://api.apnastack.com
      - NEXT_PUBLIC_WS_URL=wss://api.apnastack.com
    ports:
      - "127.0.0.1:3000:3000"
    depends_on:
      - api
    deploy:
      resources:
        limits:
          memory: 512M
          cpus: '0.5'
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 5s
      retries: 3

  # ─────────────── API Server ───────────────
  api:
    build:
      context: .
      dockerfile: apps/api/Dockerfile
      target: production
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://apnastack:${DB_PASSWORD}@postgres:5432/apnastack
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=${JWT_SECRET}
      - ENCRYPTION_KEY=${ENCRYPTION_KEY}
      - WHATSAPP_TOKEN=${WHATSAPP_TOKEN}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - MINIO_ENDPOINT=minio
      - MINIO_PORT=9000
      - MINIO_ACCESS_KEY=${MINIO_ACCESS_KEY}
      - MINIO_SECRET_KEY=${MINIO_SECRET_KEY}
    ports:
      - "127.0.0.1:4000:4000"
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    deploy:
      resources:
        limits:
          memory: 1G
          cpus: '1.0'
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:4000/health"]
      interval: 30s
      timeout: 5s
      retries: 3

  # ─────────────── Background Worker ───────────────
  worker:
    build:
      context: .
      dockerfile: apps/api/Dockerfile
      target: production
    command: ["node", "dist/worker.js"]
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://apnastack:${DB_PASSWORD}@postgres:5432/apnastack
      - REDIS_URL=redis://redis:6379
      - WHATSAPP_TOKEN=${WHATSAPP_TOKEN}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    deploy:
      resources:
        limits:
          memory: 768M
          cpus: '0.75'

  # ─────────────── PostgreSQL ───────────────
  postgres:
    image: pgvector/pgvector:pg16
    restart: unless-stopped
    environment:
      - POSTGRES_USER=apnastack
      - POSTGRES_PASSWORD=${DB_PASSWORD}
      - POSTGRES_DB=apnastack
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./infra/postgres/init.sql:/docker-entrypoint-initdb.d/01-init.sql
      - ./infra/postgres/pg_hba.conf:/etc/postgresql/pg_hba.conf
    ports:
      - "127.0.0.1:5432:5432"
    deploy:
      resources:
        limits:
          memory: 2G
          cpus: '1.5'
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U apnastack"]
      interval: 10s
      timeout: 5s
      retries: 5
    command: >
      postgres
        -c shared_buffers=512MB
        -c effective_cache_size=1536MB
        -c work_mem=16MB
        -c maintenance_work_mem=128MB
        -c max_connections=200
        -c wal_buffers=16MB
        -c checkpoint_completion_target=0.9
        -c random_page_cost=1.1
        -c effective_io_concurrency=200
        -c log_min_duration_statement=500

  # ─────────────── Redis ───────────────
  redis:
    image: redis:7-alpine
    restart: unless-stopped
    command: >
      redis-server
        --maxmemory 256mb
        --maxmemory-policy allkeys-lru
        --appendonly yes
        --appendfsync everysec
    volumes:
      - redis_data:/data
    ports:
      - "127.0.0.1:6379:6379"
    deploy:
      resources:
        limits:
          memory: 384M
          cpus: '0.25'
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5

  # ─────────────── MinIO (S3-compatible storage) ───────────────
  minio:
    image: minio/minio:latest
    restart: unless-stopped
    command: server /data --console-address ":9001"
    environment:
      - MINIO_ROOT_USER=${MINIO_ACCESS_KEY}
      - MINIO_ROOT_PASSWORD=${MINIO_SECRET_KEY}
    volumes:
      - minio_data:/data
    ports:
      - "127.0.0.1:9000:9000"
      - "127.0.0.1:9001:9001"
    deploy:
      resources:
        limits:
          memory: 256M
          cpus: '0.25'

  # ─────────────── Bull Board (Queue Dashboard) ───────────────
  bull-board:
    build:
      context: .
      dockerfile: apps/api/Dockerfile
      target: production
    command: ["node", "dist/bull-board.js"]
    restart: unless-stopped
    environment:
      - REDIS_URL=redis://redis:6379
    ports:
      - "127.0.0.1:4002:4002"
    depends_on:
      - redis

volumes:
  postgres_data:
    driver: local
  redis_data:
    driver: local
  minio_data:
    driver: local
```

### 2.2 Resource Allocation Summary

| Service | CPU | RAM | Storage | Port |
|:--|:--:|:--:|:--:|:--:|
| PostgreSQL | 1.5 cores | 2 GB | 50 GB SSD | 5432 |
| API Server | 1.0 core | 1 GB | — | 4000 |
| Worker | 0.75 core | 768 MB | — | — |
| React + Vite | — | — | — | Static CDN (no server) |
| Redis | 0.25 core | 384 MB | 1 GB | 6379 |
| MinIO | 0.25 core | 256 MB | 100 GB | 9000 |
| Bull Board | 0.1 core | 128 MB | — | 4002 |
| **Total** | **4.35 cores** | **5 GB** | **151 GB** | |

**Minimum VPS**: 4 vCPU / 8 GB RAM / 160 GB SSD NVMe

---

## 3. Server Architecture

### 3.1 VPS Specifications

| Provider | Plan | Specs | Monthly Cost |
|:--|:--|:--|:--:|
| **Hetzner CX31** (recommended) | Cloud VPS | 4 vCPU, 8 GB RAM, 160 GB SSD | ~₹1,200 |
| DigitalOcean | Premium Droplet | 4 vCPU, 8 GB RAM, 160 GB SSD | ~₹3,500 |
| AWS Lightsail | Large | 4 vCPU, 8 GB RAM, 160 GB SSD | ~₹4,000 |

### 3.2 Server Setup Checklist

| Step | Command/Action | Purpose |
|:--|:--|:--|
| 1 | Create VPS (Ubuntu 22.04 LTS) | Base OS |
| 2 | `ufw allow 22,80,443/tcp` | Firewall (SSH, HTTP, HTTPS only) |
| 3 | Create non-root user + SSH key | Security |
| 4 | Disable password auth | Security |
| 5 | Install Docker Engine + Compose | Container runtime |
| 6 | Install Nginx | Reverse proxy |
| 7 | Install Certbot | SSL certificates |
| 8 | Configure fail2ban | Brute-force protection |
| 9 | Set up unattended-upgrades | Auto security patches |
| 10 | Set timezone to UTC | Consistency |

### 3.3 Directory Structure (on VPS)

```
/opt/apnastack/
├── docker-compose.prod.yml
├── .env                      ← Secrets (chmod 600)
├── apps/
│   ├── web/Dockerfile
│   └── api/Dockerfile
├── infra/
│   ├── nginx/
│   │   └── apnastack.conf   ← Nginx site config
│   ├── postgres/
│   │   ├── init.sql          ← Extension setup, RLS
│   │   └── pg_hba.conf       ← Auth config
│   ├── scripts/
│   │   ├── deploy.sh         ← Deployment script
│   │   ├── backup.sh         ← Database backup
│   │   ├── restore.sh        ← Disaster recovery
│   │   └── health-check.sh   ← Service health
│   └── monitoring/
│       └── alerts.yml         ← Alert rules
├── backups/                   ← Local backup storage
└── logs/                      ← Application logs
```

---

## 4. CI/CD Pipeline

### 4.1 Pipeline Architecture

```mermaid
graph LR
    subgraph Dev["👨‍💻 Developer"]
        Code["Git Push"] 
    end
    
    subgraph GitHub["GitHub Actions"]
        Lint["Lint<br/>(ESLint + Prettier)"]
        TypeCheck["Type Check<br/>(tsc --noEmit)"]
        UnitTest["Unit Tests<br/>(Vitest)"]
        IntTest["Integration Tests<br/>(Testcontainers)"]
        Build["Docker Build<br/>(multi-stage)"]
        E2E["E2E Tests<br/>(Playwright)"]
        Security["Security Scan<br/>(Trivy)"]
        Push["Push to GHCR<br/>(Container Registry)"]
    end
    
    subgraph Deploy["🚀 Deployment"]
        SSH["SSH to VPS"]
        Pull["Docker Pull"]
        Migrate["prisma migrate deploy"]
        Restart["Rolling Restart"]
        Verify["Health Check"]
    end
    
    Code --> Lint
    Lint --> TypeCheck --> UnitTest --> IntTest
    IntTest --> Build --> E2E
    E2E --> Security --> Push
    Push --> SSH --> Pull --> Migrate --> Restart --> Verify
    
    style Dev fill:#6366f1,color:#fff
    style GitHub fill:#3b82f6,color:#fff
    style Deploy fill:#22c55e,color:#fff
```

### 4.2 GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

env:
  REGISTRY: ghcr.io
  IMAGE_PREFIX: ghcr.io/${{ github.repository }}

jobs:
  # ─────────── Quality Gate ───────────
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '20' }
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test -- --coverage
      - uses: codecov/codecov-action@v3

  # ─────────── Build & Push ───────────
  build:
    needs: quality
    runs-on: ubuntu-latest
    strategy:
      matrix:
        app: [web, api]
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v5
        with:
          context: .
          file: apps/${{ matrix.app }}/Dockerfile
          push: true
          tags: |
            ${{ env.IMAGE_PREFIX }}/${{ matrix.app }}:${{ github.sha }}
            ${{ env.IMAGE_PREFIX }}/${{ matrix.app }}:latest
          cache-from: type=gha
          cache-to: type=gha,mode=max

  # ─────────── Security Scan ───────────
  security:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: aquasecurity/trivy-action@master
        with:
          image-ref: ${{ env.IMAGE_PREFIX }}/api:${{ github.sha }}
          severity: HIGH,CRITICAL
          exit-code: '1'

  # ─────────── Deploy ───────────
  deploy:
    needs: [build, security]
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.VPS_SSH_KEY }}
          script: |
            cd /opt/apnastack
            
            # Pull latest images
            docker compose -f docker-compose.prod.yml pull
            
            # Run database migrations
            docker compose -f docker-compose.prod.yml run --rm api \
              npx prisma migrate deploy
            
            # Rolling restart (zero-downtime)
            docker compose -f docker-compose.prod.yml up -d --remove-orphans
            
            # Wait for health checks
            sleep 10
            curl -f http://localhost:4000/health || exit 1
            curl -f http://localhost:3000/api/health || exit 1
            
            # Clean old images
            docker image prune -f
            
            echo "✅ Deployment successful"
```

### 4.3 Pipeline Stages Summary

| Stage | Tool | Duration | Fail Action |
|:--|:--|:--:|:--|
| Lint | ESLint + Prettier | ~30s | Block merge |
| Type Check | `tsc --noEmit` | ~45s | Block merge |
| Unit Tests | Vitest | ~60s | Block merge |
| Integration Tests | Vitest + Testcontainers | ~120s | Block merge |
| Docker Build | Multi-stage build | ~180s | Block deploy |
| Security Scan | Trivy | ~30s | Warn (HIGH), Block (CRITICAL) |
| Deploy | SSH + Docker Compose | ~60s | Rollback |
| Health Check | curl | ~10s | Alert + Rollback |
| **Total** | | **~8 min** | |

---

## 5. Deployment Strategy

### 5.1 Rolling Deployment

```mermaid
sequenceDiagram
    participant CI as GitHub Actions
    participant VPS as VPS Server
    participant Nginx as Nginx
    participant Old as Old Container
    participant New as New Container
    participant PG as PostgreSQL
    
    CI->>VPS: SSH: pull new image
    CI->>VPS: Run prisma migrate deploy
    VPS->>PG: Apply migrations (backward-compatible)
    
    VPS->>New: Start new container
    Note over New: Container starts, runs healthcheck
    New-->>VPS: Health check passes ✅
    
    Nginx->>New: Route new traffic to new container
    Nginx->>Old: Drain existing connections (30s)
    
    VPS->>Old: Stop old container
    Note over VPS: Zero downtime achieved
```

### 5.2 Rollback Procedure

```bash
#!/bin/bash
# infra/scripts/rollback.sh

# 1. Get previous image SHA
PREV_SHA=$(docker inspect --format='{{.Config.Image}}' apnastack-api-1 | grep -oP 'sha-\K.*')

# 2. Pull previous image
docker compose -f docker-compose.prod.yml pull

# 3. Revert to previous tag
docker tag ghcr.io/org/api:${PREV_SHA} ghcr.io/org/api:latest
docker tag ghcr.io/org/web:${PREV_SHA} ghcr.io/org/web:latest

# 4. Restart with previous
docker compose -f docker-compose.prod.yml up -d

# 5. Verify
curl -f http://localhost:4000/health && echo "✅ Rollback successful"
```

### 5.3 Environment Variables Management

| Category | Storage | Example |
|:--|:--|:--|
| Non-secret config | Docker Compose `environment:` | `NODE_ENV=production` |
| Secrets | `.env` file (chmod 600) | `DB_PASSWORD`, `JWT_SECRET` |
| CI/CD secrets | GitHub Secrets | `VPS_SSH_KEY`, `VPS_HOST` |
| Runtime secrets (future) | HashiCorp Vault | Migration path for scale |

---

## 6. Monitoring & Observability

### 6.1 Monitoring Stack

```mermaid
graph TB
    subgraph App["Application"]
        API["NestJS API<br/>(Pino Logger)"]
        Worker["BullMQ Worker<br/>(Pino Logger)"]
        Vite["React 19 + Vite<br/>(SPA)"]
    end
    
    subgraph Collect["Collection"]
        Pino["Pino<br/>(JSON Logs)"]
        Health["Health Endpoints<br/>(/health, /ready)"]
        Metrics["Custom Metrics<br/>(response time, queue depth)"]
    end
    
    subgraph Observe["Observability"]
        Sentry["Sentry<br/>(Errors + Perf)"]
        Logs["Log Files<br/>(JSON, rotated)"]
        Uptime["BetterUptime<br/>(Status Page)"]
        BullBoard2["Bull Board<br/>(Queue Dashboard)"]
    end
    
    subgraph Alert["Alerting"]
        Webhook["Discord/Slack<br/>Webhook"]
        Email["Email Alert"]
    end
    
    API --> Pino --> Logs
    API --> Sentry
    Worker --> Pino
    Worker --> Sentry
    
    Health --> Uptime
    Metrics --> BullBoard2
    
    Sentry --> Webhook
    Uptime --> Email
    
    style App fill:#3b82f6,color:#fff
    style Observe fill:#8b5cf6,color:#fff
    style Alert fill:#ef4444,color:#fff
```

### 6.2 Logging Strategy

```typescript
// Structured JSON logging with Pino
const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  formatters: {
    level: (label) => ({ level: label }),
  },
  serializers: {
    req: (req) => ({
      method: req.method,
      url: req.url,
      orgId: req.orgId,     // Tenant context
      userId: req.userId,
    }),
    err: pino.stdSerializers.err,
  },
});

// Log output example:
// {"level":"info","time":1708337400,"msg":"GET /contacts","method":"GET",
//  "url":"/contacts","orgId":"org_abc","userId":"usr_123","duration":42}
```

| Log Level | When | Example |
|:--|:--|:--|
| `error` | Unhandled errors, external API failures | `"WhatsApp API returned 500"` |
| `warn` | Rate limits, approaching thresholds | `"Queue depth > 500"` |
| `info` | Request lifecycle, business events | `"Deal won: ₹50,000"` |
| `debug` | Detailed execution (dev only) | `"Cache miss for contact_abc"` |

### 6.3 Health Check Endpoints

```typescript
// GET /health — Liveness probe
{
  "status": "ok",
  "timestamp": "2026-02-14T05:30:00.000Z",
  "uptime": 86400
}

// GET /ready — Readiness probe
{
  "status": "ok",
  "checks": {
    "database": { "status": "ok", "latency": "2ms" },
    "redis": { "status": "ok", "latency": "1ms" },
    "minio": { "status": "ok" },
    "whatsapp": { "status": "ok" }
  }
}
```

### 6.4 Alert Rules

| Alert | Condition | Severity | Channel |
|:--|:--|:--:|:--|
| API Down | Health check fails × 3 | 🔴 Critical | Discord + Email + Phone |
| High Error Rate | >5% of requests return 5xx | 🔴 Critical | Discord + Email |
| Database Connection Pool | >80% connections used | 🟡 Warning | Discord |
| Redis Memory | >80% of maxmemory | 🟡 Warning | Discord |
| Queue Backlog | Any queue >1000 pending | 🟡 Warning | Discord |
| DLQ Items | Any items in dead letter queue | 🟡 Warning | Discord + Email |
| Disk Usage | >80% disk space | 🟡 Warning | Email |
| SSL Certificate | Expires in <14 days | 🟡 Warning | Email |
| Response Time | P95 >3s for 5 min | 🟡 Warning | Discord |

---

## 7. DNS, SSL & Reverse Proxy

### 7.1 DNS Architecture

```
apnastack.com
├── app.apnastack.com        → VPS IP (A record)      ← Main app
├── api.apnastack.com        → VPS IP (A record)      ← API endpoint
├── staging.apnastack.com    → VPS IP (A record)      ← Staging
├── status.apnastack.com     → BetterUptime (CNAME)   ← Status page
└── @                        → Landing page (Vercel)   ← Marketing site
```

### 7.2 Nginx Configuration

```nginx
# /etc/nginx/sites-available/apnastack.conf

# Rate limiting zone
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;

# Frontend (app.apnastack.com)
server {
    listen 443 ssl http2;
    server_name app.apnastack.com;
    
    ssl_certificate /etc/letsencrypt/live/apnastack.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/apnastack.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256;
    ssl_prefer_server_ciphers on;
    
    # Security headers
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; connect-src 'self' wss://api.apnastack.com https://api.apnastack.com;";
    
    # Gzip compression
    gzip on;
    gzip_types text/plain application/json application/javascript text/css;
    gzip_min_length 256;
    
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# API + WebSocket (api.apnastack.com)
server {
    listen 443 ssl http2;
    server_name api.apnastack.com;
    
    ssl_certificate /etc/letsencrypt/live/apnastack.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/apnastack.com/privkey.pem;
    
    # File upload limit
    client_max_body_size 10M;
    
    # API endpoints
    location /api/ {
        limit_req zone=api burst=20 nodelay;
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
    
    # WebSocket
    location /socket.io/ {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 86400;
    }
    
    # Webhooks (no rate limit — Meta sends bursts)
    location /webhooks/ {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    # Health check (public, no auth)
    location /health {
        proxy_pass http://127.0.0.1:4000;
    }
}

# HTTP → HTTPS redirect
server {
    listen 80;
    server_name app.apnastack.com api.apnastack.com;
    return 301 https://$host$request_uri;
}
```

### 7.3 SSL/TLS Configuration

| Setting | Value | Rationale |
|:--|:--|:--|
| Certificate | Let's Encrypt (auto-renew via Certbot) | Free, trusted, 90-day rotation |
| Protocols | TLS 1.2 + TLS 1.3 only | Disable SSL, TLS 1.0, TLS 1.1 |
| HSTS | `max-age=31536000; includeSubDomains` | Force HTTPS for 1 year |
| OCSP Stapling | Enabled | Faster TLS handshake |
| Renewal | Certbot cron (twice daily) | Auto-renew before expiry |

---

## 8. Backup & Disaster Recovery

### 8.1 Backup Schedule

```mermaid
gantt
    title Daily Backup Schedule (IST)
    dateFormat HH:mm
    axisFormat %H:%M
    
    section PostgreSQL
    WAL Archiving           :active, 00:00, 24h
    Full Backup (pg_dump)   :crit, 02:00, 30min
    
    section Redis
    RDB Snapshot            :03:00, 5min
    
    section MinIO
    Sync to backup          :03:30, 60min
    
    section Offsite
    Upload to B2 Cloud      :04:30, 60min
```

### 8.2 Backup Configuration

```bash
#!/bin/bash
# infra/scripts/backup.sh — Daily cron at 2:00 AM IST

set -euo pipefail

BACKUP_DIR="/opt/apnastack/backups"
DATE=$(date +%Y-%m-%d_%H%M)
RETENTION_DAYS=30

# 1. PostgreSQL backup
echo "📦 Backing up PostgreSQL..."
docker exec apnastack-postgres-1 pg_dump \
  -U apnastack -Fc --no-owner \
  apnastack > "${BACKUP_DIR}/pg_${DATE}.dump"

# 2. Compress
gzip "${BACKUP_DIR}/pg_${DATE}.dump"
echo "✅ PostgreSQL backup: ${BACKUP_DIR}/pg_${DATE}.dump.gz"

# 3. Redis snapshot
echo "📦 Backing up Redis..."
docker exec apnastack-redis-1 redis-cli BGSAVE
sleep 5
docker cp apnastack-redis-1:/data/dump.rdb "${BACKUP_DIR}/redis_${DATE}.rdb"

# 4. Upload to Backblaze B2 (offsite)
echo "☁️ Uploading to B2..."
rclone copy "${BACKUP_DIR}/pg_${DATE}.dump.gz" b2:apnastack-backups/postgres/
rclone copy "${BACKUP_DIR}/redis_${DATE}.rdb" b2:apnastack-backups/redis/

# 5. Cleanup old local backups
find "${BACKUP_DIR}" -name "*.dump.gz" -mtime +${RETENTION_DAYS} -delete
find "${BACKUP_DIR}" -name "*.rdb" -mtime +${RETENTION_DAYS} -delete

echo "✅ Backup complete: ${DATE}"
```

### 8.3 Disaster Recovery Procedures

| Scenario | RTO | RPO | Procedure |
|:--|:--:|:--:|:--|
| Container crash | < 1 min | 0 | Docker `restart: unless-stopped` auto-recovers |
| VPS reboot | < 5 min | 0 | Docker services auto-start |
| Database corruption | < 1 hour | < 24h | Restore from latest pg_dump |
| VPS total failure | < 4 hours | < 24h | New VPS + restore from B2 |
| Ransomware / hack | < 8 hours | < 24h | Fresh VPS + B2 backup + rotate all secrets |

---

## 9. Cost Breakdown

### 9.1 Monthly Infrastructure Costs

| Service | Provider | Cost (₹/month) | Notes |
|:--|:--|:--:|:--|
| **VPS** | Hetzner CX31 | 1,200 | 4 vCPU, 8 GB, 160 GB SSD |
| **Domain** | Cloudflare Registrar | 80 | `.com` domain (annual ÷ 12) |
| **DNS + CDN** | Cloudflare Free | 0 | Free tier sufficient |
| **SSL** | Let's Encrypt | 0 | Free certificates |
| **Offsite Backup** | Backblaze B2 | 50 | ~5 GB at $0.005/GB/mo |
| **Error Monitoring** | Sentry Free | 0 | 5K events/month |
| **Uptime Monitoring** | BetterUptime Free | 0 | 10 monitors |
| **Container Registry** | GitHub GHCR | 0 | Free for public or org repos |
| **CI/CD** | GitHub Actions | 0 | 2,000 min/month free |
| **Email (transactional)** | Resend Free | 0 | 3,000 emails/month |
| **Subtotal (Infra)** | | **1,330** | |

### 9.2 External API Costs (Variable)

| Service | Provider | Cost (₹/month) | Notes |
|:--|:--|:--:|:--|
| **WhatsApp API** | Meta Cloud API | 500-2,000 | ₹0.35-1.50 per conversation |
| **AI** | OpenAI GPT-4o-mini | 500-1,500 | ~₹0.50 per smart reply |
| **SMS (fallback)** | MSG91 / Twilio | 200-500 | Optional |
| **Subtotal (APIs)** | | **1,200-4,000** | |

### 9.3 Total Monthly Cost

| Tier | Infrastructure | API (est.) | Total |
|:--|:--:|:--:|:--:|
| **MVP (0-100 users)** | ₹1,330 | ₹1,200 | **₹2,530** |
| **Growth (100-1K users)** | ₹2,500 | ₹3,000 | **₹5,500** |
| **Scale (1K-10K users)** | ₹8,000 | ₹10,000 | **₹18,000** |

---

## 10. Scaling Path

### 10.1 Scaling Triggers & Actions

```mermaid
graph TB
    subgraph Current["Phase 1: Single VPS (0-1K users)"]
        S1["4 vCPU / 8 GB RAM<br/>Single Docker Compose<br/>₹1,330/mo"]
    end
    
    subgraph Phase2["Phase 2: Optimized VPS (1K-5K users)"]
        S2["8 vCPU / 16 GB RAM<br/>+ PgBouncer<br/>+ Redis Sentinel<br/>+ Read Replica<br/>₹3,500/mo"]
    end
    
    subgraph Phase3["Phase 3: Multi-Server (5K-50K users)"]
        S3["App Server (API + Web)<br/>DB Server (PG + Redis)<br/>Worker Server<br/>Load Balancer<br/>₹8,000/mo"]
    end
    
    subgraph Phase4["Phase 4: Kubernetes (50K+ users)"]
        S4["EKS/GKE cluster<br/>Managed PostgreSQL<br/>Managed Redis<br/>Auto-scaling<br/>₹50,000+/mo"]
    end
    
    S1 -->|"CPU > 80%<br/>or RAM > 85%"| S2
    S2 -->|"DB connections > 150<br/>or team > 3 devs"| S3
    S3 -->|"Revenue > ₹10L MRR<br/>or users > 50K"| S4
    
    style Current fill:#22c55e,color:#fff
    style Phase2 fill:#3b82f6,color:#fff
    style Phase3 fill:#8b5cf6,color:#fff
    style Phase4 fill:#f59e0b,color:#fff
```

### 10.2 Scaling Actions Detail

| Trigger | Action | Effort | Downtime |
|:--|:--|:--:|:--:|
| CPU > 80% sustained | Upgrade VPS (vertical scale) | 30 min | < 5 min |
| DB connections > 100 | Add PgBouncer | 2 hours | 0 |
| Read-heavy queries slow | Add PostgreSQL read replica | 4 hours | 0 |
| Redis single-point-of-failure | Redis Sentinel (3 nodes) | 4 hours | 0 |
| >1K concurrent WebSocket | Separate WebSocket server + Redis adapter | 1 day | 0 |
| Team > 3 devs | Split DB to separate server | 1 day | 1 hour |
| API throughput limit | Load balancer + 2 API instances | 1 day | 0 |
| >50K users | Migrate to Kubernetes | 2 weeks | Planned |

---

## 📎 Appendix

### A. Docker Image Sizes

| Image | Base | Size (compressed) |
|:--|:--|:--|
| `apnastack/web` | `node:20-alpine` | ~180 MB |
| `apnastack/api` | `node:20-alpine` | ~250 MB |
| `postgres:16` | `pgvector/pgvector:pg16` | ~400 MB |
| `redis:7` | `redis:7-alpine` | ~30 MB |
| `minio` | `minio/minio:latest` | ~150 MB |
| **Total pull** | | **~1 GB** |

### B. Cross-Reference

| This Document | Referenced By |
|:--|:--|
| Docker Compose → | Deployment scripts, Sprint files |
| CI/CD Pipeline → | Contributing guide, Sprint files |
| Monitoring → | SLA Targets (doc 15) |
| Cost Breakdown → | Cost Estimation (doc 11) |
| Scaling Path → | Architecture Trade-offs (evolution blueprint) |

---

> **Document Status**: Draft v1.0  
> **Interview Focal Points**: Docker Compose topology, CI/CD pipeline, cost optimization, scaling path with triggers  
> **Feeds Into**: `08_Security_Architecture.md`, `11_Cost_Estimation.md`, Sprint implementation files
