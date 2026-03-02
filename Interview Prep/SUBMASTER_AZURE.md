# Sub-Master: Azure Cloud

> **Interview Prep - Deep Dive into Azure Services, Deployment & Infrastructure**
> 
> *Parent Document: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*

---

## 📋 Quick Reference

Use this document when asked about:
- Azure services and architecture
- Cloud deployment and DevOps
- Infrastructure as Code
- Scalability and reliability
- Security and compliance
- Cost management

---

## ☁️ Azure Architecture Overview

### Services We Use

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        AZURE SERVICES ARCHITECTURE                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  COMPUTE                        DATA                         AI/ML          │
│  ───────                        ────                         ─────          │
│  ┌─────────────────────┐       ┌─────────────────────┐      ┌────────────┐ │
│  │ Azure App Service   │       │ Azure PostgreSQL    │      │ Azure      │ │
│  │ ─────────────────── │       │ Flexible Server     │      │ OpenAI     │ │
│  │ • Web App (Next.js) │       │ ─────────────────── │      │ ────────── │ │
│  │ • Auto-scaling      │       │ • Primary database  │      │ • GPT-4o   │ │
│  │ • Deployment slots  │       │ • Read replicas     │      │ • GPT-4o-  │ │
│  └─────────────────────┘       └─────────────────────┘      │   mini     │ │
│                                                              │ • Embed    │ │
│  ┌─────────────────────┐       ┌─────────────────────┐      └────────────┘ │
│  │ Azure Functions     │       │ Azure Blob Storage  │                     │
│  │ ─────────────────── │       │ ─────────────────── │      ┌────────────┐ │
│  │ • Cron jobs         │       │ • User uploads      │      │ Azure      │ │
│  │ • Background tasks  │       │ • Static assets     │      │ Speech     │ │
│  │ • Webhooks          │       │ • Audio files       │      │ ────────── │ │
│  └─────────────────────┘       └─────────────────────┘      │ • TTS      │ │
│                                                              │ • Voices   │ │
│  NETWORKING                     SECURITY                     └────────────┘ │
│  ──────────                     ────────                                    │
│  ┌─────────────────────┐       ┌─────────────────────┐      ┌────────────┐ │
│  │ Azure CDN           │       │ Azure Key Vault     │      │ Content    │ │
│  │ ─────────────────── │       │ ─────────────────── │      │ Safety     │ │
│  │ • Edge caching      │       │ • Secrets           │      │ ────────── │ │
│  │ • Global POP        │       │ • Certificates      │      │ • Moderate │ │
│  │ • Custom domain     │       │ • Keys              │      │   content  │ │
│  └─────────────────────┘       └─────────────────────┘      └────────────┘ │
│                                                                             │
│  MONITORING                     IDENTITY                                    │
│  ──────────                     ────────                                    │
│  ┌─────────────────────┐       ┌─────────────────────┐                     │
│  │ Application Insights│       │ Azure Entra ID      │                     │
│  │ ─────────────────── │       │ ─────────────────── │                     │
│  │ • APM               │       │ • SSO               │                     │
│  │ • Logs              │       │ • RBAC              │                     │
│  │ • Alerts            │       │ • Service Principal │                     │
│  └─────────────────────┘       └─────────────────────┘                     │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Architecture Diagram

```
                                   USERS
                                     │
                                     ▼
                          ┌─────────────────────┐
                          │     Azure CDN       │
                          │   (Global Edge)     │
                          └──────────┬──────────┘
                                     │
                          ┌──────────▼──────────┐
                          │  Azure App Service  │
                          │    (Next.js App)    │
                          │  ┌───────────────┐  │
                          │  │ Production    │  │
                          │  │ Slot          │  │
                          │  └───────────────┘  │
                          │  ┌───────────────┐  │
                          │  │ Staging       │  │
                          │  │ Slot          │  │
                          │  └───────────────┘  │
                          └───┬─────┬─────┬─────┘
                              │     │     │
              ┌───────────────┘     │     └───────────────┐
              ▼                     ▼                     ▼
    ┌─────────────────┐   ┌─────────────────┐   ┌─────────────────┐
    │ Azure PostgreSQL│   │ Azure OpenAI    │   │  Azure Blob     │
    │ Flexible Server │   │                 │   │  Storage        │
    │                 │   │ ┌─────────────┐ │   │                 │
    │ ┌─────────────┐ │   │ │ GPT-4o      │ │   │ ┌─────────────┐ │
    │ │   Primary   │ │   │ └─────────────┘ │   │ │  Uploads    │ │
    │ └─────────────┘ │   │ ┌─────────────┐ │   │ └─────────────┘ │
    │ ┌─────────────┐ │   │ │ Embeddings  │ │   │ ┌─────────────┐ │
    │ │   Replica   │ │   │ └─────────────┘ │   │ │  Audio      │ │
    │ └─────────────┘ │   │ ┌─────────────┐ │   │ └─────────────┘ │
    │                 │   │ │ Speech      │ │   │                 │
    └─────────────────┘   │ └─────────────┘ │   └─────────────────┘
                          └─────────────────┘
```

---

## 🚀 Deployment Architecture

### CI/CD Pipeline

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          CI/CD PIPELINE                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   GITHUB ACTIONS                                                            │
│   ──────────────                                                            │
│                                                                             │
│   Push to main                                                              │
│       │                                                                     │
│       ▼                                                                     │
│   ┌────────────┐    ┌────────────┐    ┌────────────┐    ┌────────────┐     │
│   │   Build    │───▶│   Test     │───▶│   Deploy   │───▶│   Verify   │     │
│   │            │    │            │    │  Staging   │    │            │     │
│   │ • npm ci   │    │ • Unit     │    │            │    │ • Smoke    │     │
│   │ • next     │    │ • Lint     │    │ • Slot     │    │   tests    │     │
│   │   build    │    │ • Type     │    │   swap     │    │ • E2E      │     │
│   │ • prisma   │    │   check    │    │            │    │   tests    │     │
│   │   generate │    │            │    │            │    │            │     │
│   └────────────┘    └────────────┘    └────────────┘    └─────┬──────┘     │
│                                                               │             │
│                                        ┌──────────────────────┘             │
│                                        ▼                                    │
│                          ┌────────────────────────┐                         │
│                          │  Slot Swap Production  │                         │
│                          │  (Zero-downtime)       │                         │
│                          └────────────────────────┘                         │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml

name: Deploy to Azure

on:
  push:
    branches: [main]

env:
  AZURE_WEBAPP_NAME: letterstack-app
  NODE_VERSION: '20.x'

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Generate Prisma client
        run: npx prisma generate
      
      - name: Run tests
        run: npm test
      
      - name: Build application
        run: npm run build
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
          NEXTAUTH_SECRET: ${{ secrets.NEXTAUTH_SECRET }}
      
      - name: Deploy to staging slot
        uses: azure/webapps-deploy@v2
        with:
          app-name: ${{ env.AZURE_WEBAPP_NAME }}
          slot-name: 'staging'
          publish-profile: ${{ secrets.AZURE_PUBLISH_PROFILE_STAGING }}
          package: .
      
      - name: Run smoke tests
        run: npm run test:e2e -- --url=${{ secrets.STAGING_URL }}
      
      - name: Swap to production
        uses: azure/CLI@v1
        with:
          inlineScript: |
            az webapp deployment slot swap \
              --resource-group letterstack-rg \
              --name ${{ env.AZURE_WEBAPP_NAME }} \
              --slot staging \
              --target-slot production
```

---

## 🗄️ Database Configuration

### Azure PostgreSQL Flexible Server

```
┌─────────────────────────────────────────────────────────────────────────────┐
│               AZURE POSTGRESQL FLEXIBLE SERVER                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  CONFIGURATION                                                              │
│  ─────────────                                                              │
│                                                                             │
│  Tier: General Purpose                                                      │
│  Compute: Standard_D2ds_v4 (2 vCores, 8GB RAM)                             │
│  Storage: 128 GB (auto-grow enabled)                                        │
│  Backup: 7-day retention, geo-redundant                                     │
│  High Availability: Zone-redundant (production)                             │
│                                                                             │
│  CONNECTION                                                                 │
│  ──────────                                                                 │
│                                                                             │
│  Host: letterstack-db.postgres.database.azure.com                           │
│  Port: 5432                                                                 │
│  SSL: require                                                               │
│  Connection Pooling: PgBouncer (built-in)                                   │
│                                                                             │
│  SECURITY                                                                   │
│  ────────                                                                   │
│                                                                             │
│  • Private endpoint access only (no public IP)                              │
│  • Managed identity for App Service connection                              │
│  • SSL/TLS enforced                                                         │
│  • Azure AD authentication enabled                                          │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Connection String Management

```typescript
// Production connection (via Key Vault)
const getDatabaseUrl = async (): Promise<string> => {
  if (process.env.NODE_ENV === 'development') {
    return process.env.DATABASE_URL!;
  }
  
  // In production, fetch from Key Vault
  const client = new SecretClient(
    process.env.KEY_VAULT_URL!,
    new DefaultAzureCredential()
  );
  
  const secret = await client.getSecret('DATABASE-URL');
  return secret.value!;
};
```

---

## 🔐 Security Architecture

### Key Vault Integration

```typescript
// lib/azure/key-vault.ts

import { SecretClient } from '@azure/keyvault-secrets';
import { DefaultAzureCredential } from '@azure/identity';

const vaultUrl = process.env.AZURE_KEY_VAULT_URL!;
const credential = new DefaultAzureCredential();
const client = new SecretClient(vaultUrl, credential);

// Cached secrets
const secretCache = new Map<string, { value: string; expires: number }>();

export async function getSecret(name: string): Promise<string> {
  // Check cache
  const cached = secretCache.get(name);
  if (cached && cached.expires > Date.now()) {
    return cached.value;
  }
  
  // Fetch from Key Vault
  const secret = await client.getSecret(name);
  
  // Cache for 5 minutes
  secretCache.set(name, {
    value: secret.value!,
    expires: Date.now() + 5 * 60 * 1000,
  });
  
  return secret.value!;
}

// Secrets we store in Key Vault:
// - DATABASE-URL
// - NEXTAUTH-SECRET
// - AZURE-OPENAI-KEY
// - ENCRYPTION-KEY
// - RESEND-API-KEY
```

### Managed Identity

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      MANAGED IDENTITY FLOW                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  App Service                                                                │
│      │                                                                      │
│      │ (Has System Assigned Managed Identity)                               │
│      │                                                                      │
│      ├────────────▶ Azure Key Vault                                         │
│      │               (Secrets, Get permission)                              │
│      │                                                                      │
│      ├────────────▶ Azure PostgreSQL                                        │
│      │               (Azure AD auth)                                        │
│      │                                                                      │
│      ├────────────▶ Azure Blob Storage                                      │
│      │               (Storage Blob Data Contributor)                        │
│      │                                                                      │
│      └────────────▶ Azure OpenAI                                            │
│                      (Cognitive Services User)                              │
│                                                                             │
│  NO SECRETS IN CODE OR ENV VARS (production)                                │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 💰 Cost Management

### Monthly Cost Breakdown

| Service | Tier | Monthly Cost |
|---------|------|--------------|
| App Service | B1 (dev) / P1v3 (prod) | $13 / $150 |
| PostgreSQL Flexible | Standard_D2ds_v4 | $100 |
| Blob Storage | LRS, 50GB | $2 |
| Azure CDN | Standard | $5 |
| Azure OpenAI | Pay-as-you-go | $50-500 |
| Key Vault | Standard | $1 |
| Application Insights | 5GB/month | Free |
| **Total (Dev)** | | **~$70/month** |
| **Total (Prod)** | | **~$300-500/month** |

### Cost Optimization Strategies

| Strategy | Savings | Implementation |
|----------|---------|----------------|
| **Reserved Instances** | 30-60% | 1-year commit for DB and App Service |
| **Right-sizing** | 20-40% | Start small, scale when needed |
| **Dev/Test Pricing** | 40% | Azure Dev/Test subscription |
| **Auto-scaling** | Variable | Scale down during off-hours |
| **Spot instances** | 70-90% | For batch processing (functions) |

### Cost Alerts

```
Resource Group Budget: $500/month
├── Warning at 80% ($400)
├── Alert at 100% ($500)
└── Action: Scale down non-critical resources

Per-Service Alerts:
├── Azure OpenAI > $200 → Investigate usage
├── PostgreSQL > $150 → Check queries
└── Blob egress > $10 → Review CDN caching
```

---

## 📊 Monitoring & Observability

### Application Insights

```typescript
// lib/azure/telemetry.ts

import { ApplicationInsights } from '@azure/monitor-opentelemetry';

ApplicationInsights.setup({
  connectionString: process.env.APPLICATIONINSIGHTS_CONNECTION_STRING,
  instrumentations: {
    http: { enabled: true },
    postgresql: { enabled: true },
  },
  resource: {
    serviceName: 'letterstack-api',
    serviceVersion: process.env.npm_package_version,
  },
});

// Custom events
export const trackEvent = (name: string, properties?: Record<string, any>) => {
  telemetryClient.trackEvent({ name, properties });
};

// Custom metrics
export const trackMetric = (name: string, value: number) => {
  telemetryClient.trackMetric({ name, value });
};

// Usage in code
trackEvent('SummaryGenerated', { postId, provider: 'azure-openai', latencyMs });
trackMetric('AILatency', latencyMs);
```

### Log Analytics Queries

```kusto
// Error rate by endpoint
requests
| where success == false
| summarize count() by name, bin(timestamp, 1h)
| order by timestamp desc

// Slow requests (>3s)
requests
| where duration > 3000
| project timestamp, name, duration, customDimensions
| order by duration desc

// AI usage patterns
customEvents
| where name == 'AIRequest'
| summarize count() by tostring(customDimensions.provider), bin(timestamp, 1d)
| render timechart
```

---

## 🔄 Disaster Recovery

### Backup Strategy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      BACKUP & RECOVERY                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  DATABASE                                                                   │
│  ────────                                                                   │
│  • Automatic daily backups (7-day retention)                               │
│  • Point-in-time restore (up to 35 days)                                   │
│  • Geo-redundant backup storage                                            │
│  • RPO: 5 minutes, RTO: 1-2 hours                                          │
│                                                                             │
│  BLOB STORAGE                                                               │
│  ────────────                                                               │
│  • Soft delete (14-day window)                                             │
│  • Versioning enabled                                                       │
│  • Geo-redundant storage (GRS)                                             │
│  • RPO: < 15 min, RTO: < 1 hour                                            │
│                                                                             │
│  APPLICATION                                                                │
│  ───────────                                                                │
│  • Code in GitHub (git as backup)                                          │
│  • Infrastructure as Code (reproducible)                                   │
│  • Deployment slots for rollback                                           │
│  • RTO: ~10 minutes (redeploy)                                             │
│                                                                             │
│  SECRETS                                                                    │
│  ───────                                                                    │
│  • Key Vault soft delete (90 days)                                         │
│  • Multi-region replication                                                │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Multi-Region Strategy (Future)

```
                     PRIMARY REGION                    SECONDARY REGION
                     (East US)                         (West US)
                         │                                 │
                         ▼                                 ▼
                  ┌─────────────┐                   ┌─────────────┐
                  │ App Service │                   │ App Service │
                  │  (Active)   │                   │ (Standby)   │
                  └──────┬──────┘                   └──────┬──────┘
                         │                                 │
                         ▼                                 ▼
                  ┌─────────────┐     Replication   ┌─────────────┐
                  │ PostgreSQL  │  ───────────────▶ │ PostgreSQL  │
                  │  (Primary)  │                   │  (Replica)  │
                  └─────────────┘                   └─────────────┘

Traffic Manager (Global Load Balancer)
├── Primary: East US (priority 1)
└── Secondary: West US (priority 2)

Failover: Automatic if primary health check fails
```

---

## 🎤 Interview Questions & Answers

### Q: "Why Azure over AWS or GCP?"

> "Three main reasons:
> 
> **1. Azure OpenAI Access**: Azure provides enterprise-grade access to OpenAI models with compliance guarantees. AWS and GCP don't have this.
> 
> **2. Integrated AI Services**: Azure's Cognitive Services (Speech, Content Safety) integrate well with our AI stack.
> 
> **3. Enterprise Features**: Azure's focus on enterprise makes it easier to work with potential B2B clients who are already in the Microsoft ecosystem.
> 
> That said, our architecture is cloud-agnostic where possible. We use Prisma (not Azure-specific), standard PostgreSQL, and containerized deployments."

### Q: "How do you handle secrets management?"

> "We use Azure Key Vault for all secrets in production:
> 
> **1. No secrets in code or env files**: Everything sensitive goes to Key Vault.
> 
> **2. Managed Identity access**: Our App Service has a system-assigned managed identity with 'Get Secret' permission on Key Vault. No API keys needed.
> 
> **3. Secret rotation**: We can rotate secrets in Key Vault without redeploying. App fetches fresh secrets with short cache TTL.
> 
> **4. Development**: Uses .env.local with different values. Never production credentials.
> 
> This is a critical security practice - credentials should never be in source control or environment variables that could leak in logs."

### Q: "How would you handle a database failure?"

> "PostgreSQL Flexible Server with zone-redundant HA:
> 
> **Automatic Failover**: If the primary fails, Azure automatically promotes the standby. Takes 60-120 seconds.
> 
> **Point-in-time Recovery**: For data corruption, we can restore to any point in the last 35 days.
> 
> **Our Response**:
> 1. Automated alerts trigger immediately
> 2. App has retry logic with exponential backoff
> 3. Users might experience brief delays, but no data loss
> 
> **Post-incident**: Root cause analysis, review if we need geo-redundancy or read replicas for resilience."

### Q: "Explain your deployment strategy"

> "We use blue-green deployments with App Service slots:
> 
> **1. Build**: GitHub Actions builds the Next.js app on every push to main.
> 
> **2. Deploy to Staging**: Code goes to the staging slot first. Production is untouched.
> 
> **3. Verify**: Automated smoke tests run against staging.
> 
> **4. Swap**: If tests pass, we swap staging and production slots. This is instant and atomic.
> 
> **5. Rollback**: If issues appear, swap back. Takes seconds.
> 
> Benefits: Zero downtime, easy rollback, production-identical testing environment."

### Q: "How do you optimize costs?"

> "Several strategies:
> 
> **1. Right-sizing**: We started with the smallest tier that works. App Service B1 for dev, P1v3 for prod. PostgreSQL Standard tier, not Premium.
> 
> **2. Reserved Capacity**: We're planning 1-year reserved instances for 40% savings once traffic is predictable.
> 
> **3. Auto-scaling**: App Service scales up during peak hours, down at night. This alone saves 30%.
> 
> **4. BYOK for AI**: Users who want premium AI features bring their own keys. Reduces our Azure OpenAI bill.
> 
> **5. Caching**: CDN for static assets, Redis for API responses. Less compute usage.
> 
> Current spend is ~$300/month. We could run on $100/month in dev mode."

### Q: "What's your observability strategy?"

> "We use Application Insights as our primary observability tool:
> 
> **Metrics**: Request latency, error rates, AI operation times. Custom metrics for business KPIs.
> 
> **Logging**: Structured logs with correlation IDs. All AI requests logged with timestamps and costs.
> 
> **Alerting**: 
> - Error rate > 5% → Slack alert
> - P95 latency > 3s → Slack alert
> - AI cost spike → Email alert
> 
> **Dashboards**: Real-time dashboard showing user activity, AI usage, and system health.
> 
> We can trace a request from browser to database to AI and back. Essential for debugging."

---

## 📁 Infrastructure as Code

### Resource Overview

```
Resource Group: letterstack-rg
├── App Service Plan: letterstack-plan
│   └── Web App: letterstack-app
│       ├── Slot: production
│       └── Slot: staging
├── PostgreSQL Flexible Server: letterstack-db
├── Storage Account: letterstackstorage
│   ├── Container: uploads
│   └── Container: audio
├── Key Vault: letterstack-kv
├── Azure OpenAI: letterstack-ai
├── CDN Profile: letterstack-cdn
│   └── Endpoint: letterstack.azureedge.net
└── Application Insights: letterstack-insights
```

### Bicep Template (Simplified)

```bicep
// main.bicep

param location string = resourceGroup().location
param appName string = 'letterstack'

// App Service Plan
resource appServicePlan 'Microsoft.Web/serverfarms@2022-09-01' = {
  name: '${appName}-plan'
  location: location
  sku: {
    name: 'P1v3'
    tier: 'PremiumV3'
  }
  properties: {
    reserved: true // Linux
  }
}

// Web App
resource webApp 'Microsoft.Web/sites@2022-09-01' = {
  name: '${appName}-app'
  location: location
  identity: {
    type: 'SystemAssigned'
  }
  properties: {
    serverFarmId: appServicePlan.id
    siteConfig: {
      linuxFxVersion: 'NODE|20-lts'
      alwaysOn: true
    }
  }
}

// PostgreSQL
resource postgresServer 'Microsoft.DBforPostgreSQL/flexibleServers@2022-12-01' = {
  name: '${appName}-db'
  location: location
  sku: {
    name: 'Standard_D2ds_v4'
    tier: 'GeneralPurpose'
  }
  properties: {
    version: '15'
    storage: {
      storageSizeGB: 128
    }
    highAvailability: {
      mode: 'ZoneRedundant'
    }
  }
}

// Key Vault with RBAC
resource keyVault 'Microsoft.KeyVault/vaults@2022-07-01' = {
  name: '${appName}-kv'
  location: location
  properties: {
    sku: { family: 'A', name: 'standard' }
    tenantId: subscription().tenantId
    enableRbacAuthorization: true
  }
}
```

---

## 🔗 Related Documents

- [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md) - Master overview
- [SUBMASTER_TECHNICAL.md](./SUBMASTER_TECHNICAL.md) - System architecture
- [SUBMASTER_AI.md](./SUBMASTER_AI.md) - AI implementation details
- [AZURE_DEPLOYMENT_GUIDE.md](./AZURE_DEPLOYMENT_GUIDE.md) - Step-by-step deployment
- [AZURE_SETUP_GUIDE.md](./AZURE_SETUP_GUIDE.md) - Initial Azure setup
- [AZURE_AI_FOUNDRY_SETUP.md](./AZURE_AI_FOUNDRY_SETUP.md) - Azure AI configuration

---

*Sub-Master: Azure Cloud v1.0*
*Parent: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*
