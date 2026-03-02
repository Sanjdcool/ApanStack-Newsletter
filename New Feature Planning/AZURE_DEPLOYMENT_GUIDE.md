# Apnastack Azure Deployment Guide

Complete step-by-step guide to deploy Apnastack on Azure with student credits.

---

## Prerequisites

- [x] Azure for Students subscription ($100 credits)
- [ ] [Azure CLI](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli) installed
- [ ] [Docker Desktop](https://www.docker.com/products/docker-desktop) installed
- [ ] GitHub repository with the project

---

## Quick Start Commands

```powershell
# 1. Login to Azure
az login

# 2. Create all resources (copy-paste this entire block)
$RESOURCE_GROUP = "Apnastack-rg"
$LOCATION = "centralindia"
$ACR_NAME = "Apnastackacr$(Get-Random -Maximum 9999)"
$POSTGRES_SERVER = "Apnastack-db"
$REDIS_NAME = "Apnastack-redis"
$CONTAINER_APP_ENV = "Apnastack-env"
$CONTAINER_APP = "Apnastack-app"
$STORAGE_ACCOUNT = "Apnastackstorage$(Get-Random -Maximum 9999)"
```

---

## Step 1: Create Resource Group

```powershell
az group create --name $RESOURCE_GROUP --location $LOCATION
```

---

## Step 2: Create Azure Container Registry

```powershell
# Create registry
az acr create --resource-group $RESOURCE_GROUP --name $ACR_NAME --sku Basic

# Enable admin access
az acr update --name $ACR_NAME --admin-enabled true

# Get credentials (save these!)
az acr credential show --name $ACR_NAME
```

---

## Step 3: Create PostgreSQL Database

```powershell
# Create PostgreSQL Flexible Server (Burstable B1ms - cheapest)
az postgres flexible-server create `
  --resource-group $RESOURCE_GROUP `
  --name $POSTGRES_SERVER `
  --location $LOCATION `
  --admin-user Apnastackadmin `
  --admin-password "YourSecurePassword123!" `
  --sku-name Standard_B1ms `
  --tier Burstable `
  --storage-size 32 `
  --version 16 `
  --public-access 0.0.0.0

# Create database
az postgres flexible-server db create `
  --resource-group $RESOURCE_GROUP `
  --server-name $POSTGRES_SERVER `
  --database-name Apnastack_db

# Get connection string
echo "DATABASE_URL=postgresql://Apnastackadmin:YourSecurePassword123!@$POSTGRES_SERVER.postgres.database.azure.com:5432/Apnastack_db?sslmode=require"
```

---

## Step 4: Create Redis Cache

```powershell
az redis create `
  --resource-group $RESOURCE_GROUP `
  --name $REDIS_NAME `
  --location $LOCATION `
  --sku Basic `
  --vm-size c0

# Get connection string (takes ~5 mins to create)
az redis show --name $REDIS_NAME --resource-group $RESOURCE_GROUP --query hostName -o tsv
az redis list-keys --name $REDIS_NAME --resource-group $RESOURCE_GROUP
```

---

## Step 5: Create Blob Storage

```powershell
# Create storage account
az storage account create `
  --resource-group $RESOURCE_GROUP `
  --name $STORAGE_ACCOUNT `
  --location $LOCATION `
  --sku Standard_LRS

# Create container for uploads
az storage container create `
  --name uploads `
  --account-name $STORAGE_ACCOUNT `
  --public-access blob

# Get connection string
az storage account show-connection-string --name $STORAGE_ACCOUNT --resource-group $RESOURCE_GROUP
```

---

## Step 6: Build & Push Docker Image

```powershell
# Login to ACR
az acr login --name $ACR_NAME

# Build and push image
docker build -t "$ACR_NAME.azurecr.io/Apnastack:latest" .
docker push "$ACR_NAME.azurecr.io/Apnastack:latest"
```

---

## Step 7: Create Container Apps Environment

```powershell
# Create Container Apps environment
az containerapp env create `
  --resource-group $RESOURCE_GROUP `
  --name $CONTAINER_APP_ENV `
  --location $LOCATION
```

---

## Step 8: Deploy Container App

```powershell
# Get ACR credentials
$ACR_PASSWORD = $(az acr credential show --name $ACR_NAME --query "passwords[0].value" -o tsv)

# Deploy the app
az containerapp create `
  --resource-group $RESOURCE_GROUP `
  --name $CONTAINER_APP `
  --environment $CONTAINER_APP_ENV `
  --image "$ACR_NAME.azurecr.io/Apnastack:latest" `
  --registry-server "$ACR_NAME.azurecr.io" `
  --registry-username $ACR_NAME `
  --registry-password $ACR_PASSWORD `
  --target-port 3000 `
  --ingress external `
  --min-replicas 0 `
  --max-replicas 3 `
  --cpu 0.5 `
  --memory 1Gi `
  --env-vars `
    "DATABASE_URL=secretref:database-url" `
    "REDIS_URL=secretref:redis-url" `
    "AUTH_SECRET=secretref:auth-secret" `
    "NEXTAUTH_URL=https://your-app.azurecontainerapps.io" `
    "NODE_ENV=production"
```

---

## Step 9: Configure Secrets

```powershell
# Add secrets to Container App
az containerapp secret set `
  --resource-group $RESOURCE_GROUP `
  --name $CONTAINER_APP `
  --secrets `
    "database-url=postgresql://Apnastackadmin:YourSecurePassword123!@$POSTGRES_SERVER.postgres.database.azure.com:5432/Apnastack_db?sslmode=require" `
    "redis-url=rediss://:YOUR_REDIS_KEY@$REDIS_NAME.redis.cache.windows.net:6380" `
    "auth-secret=your-generated-secret-32-chars" `
    "resend-api-key=re_your_key" `
    "stripe-secret-key=sk_test_your_key"
```

---

## Step 10: Run Database Migrations

```powershell
# Set DATABASE_URL environment variable locally
$env:DATABASE_URL = "postgresql://Apnastackadmin:YourSecurePassword123!@$POSTGRES_SERVER.postgres.database.azure.com:5432/Apnastack_db?sslmode=require"

# Run migrations
npx prisma migrate deploy
```

---

## Step 11: Get Your App URL

```powershell
az containerapp show --name $CONTAINER_APP --resource-group $RESOURCE_GROUP --query properties.configuration.ingress.fqdn -o tsv
```

---

## Step 12: Configure Custom Domain (Optional)

```powershell
# Add custom domain
az containerapp hostname add `
  --resource-group $RESOURCE_GROUP `
  --name $CONTAINER_APP `
  --hostname Apnastack.yourdomain.com

# Bind SSL certificate (managed by Azure)
az containerapp hostname bind `
  --resource-group $RESOURCE_GROUP `
  --name $CONTAINER_APP `
  --hostname Apnastack.yourdomain.com `
  --environment $CONTAINER_APP_ENV `
  --validation-method CNAME
```

---

## Environment Variables Checklist

| Variable | Source | Required |
|----------|--------|----------|
| `DATABASE_URL` | Step 3 output | ✅ |
| `REDIS_URL` | Step 4 output | ✅ |
| `AUTH_SECRET` | Generate: `openssl rand -base64 32` | ✅ |
| `NEXTAUTH_URL` | Step 11 output (your app URL) | ✅ |
| `RESEND_API_KEY` | [Resend Dashboard](https://resend.com) | ✅ |
| `FROM_EMAIL` | Your verified email | ✅ |
| `STRIPE_SECRET_KEY` | [Stripe Dashboard](https://stripe.com) | ✅ |
| `STRIPE_PUBLISHABLE_KEY` | Stripe Dashboard | ✅ |
| `AI_PROVIDER` | `azure` (after AI Foundry setup) | ⚪ |
| `AZURE_OPENAI_ENDPOINT` | AI Foundry setup | ⚪ |
| `AZURE_OPENAI_API_KEY` | AI Foundry setup | ⚪ |

---

## GitHub Actions Setup

1. Go to your GitHub repo → **Settings** → **Secrets and variables** → **Actions**
2. Add these secrets:

| Secret Name | Value |
|-------------|-------|
| `AZURE_CREDENTIALS` | Output of `az ad sp create-for-rbac` |
| `ACR_LOGIN_SERVER` | `youracr.azurecr.io` |
| `ACR_USERNAME` | From Step 2 |
| `ACR_PASSWORD` | From Step 2 |
| `DATABASE_URL` | PostgreSQL connection string |

### Create Service Principal

```powershell
az ad sp create-for-rbac `
  --name "Apnastack-github" `
  --role contributor `
  --scopes /subscriptions/YOUR_SUBSCRIPTION_ID/resourceGroups/$RESOURCE_GROUP `
  --sdk-auth
```

Copy the entire JSON output as the `AZURE_CREDENTIALS` secret.

---

## Monitoring & Logs

```powershell
# View logs
az containerapp logs show `
  --name $CONTAINER_APP `
  --resource-group $RESOURCE_GROUP `
  --follow

# View metrics in Azure Portal
# Go to: Container Apps → Apnastack-app → Metrics
```

---

## Cost Management

```powershell
# Check current spending
az consumption usage list --start-date 2026-01-01 --end-date 2026-01-31

# Set up budget alert
az consumption budget create `
  --budget-name "Apnastack-budget" `
  --amount 50 `
  --category Cost `
  --resource-group $RESOURCE_GROUP `
  --time-grain Monthly
```

---

## Cleanup (if needed)

```powershell
# Delete everything
az group delete --name $RESOURCE_GROUP --yes --no-wait
```

---

## Troubleshooting

### App not starting
```powershell
# Check container logs
az containerapp logs show --name $CONTAINER_APP --resource-group $RESOURCE_GROUP

# Check revision status
az containerapp revision list --name $CONTAINER_APP --resource-group $RESOURCE_GROUP
```

### Database connection issues
```powershell
# Check firewall rules
az postgres flexible-server firewall-rule list --resource-group $RESOURCE_GROUP --name $POSTGRES_SERVER

# Allow Azure services
az postgres flexible-server firewall-rule create `
  --resource-group $RESOURCE_GROUP `
  --name $POSTGRES_SERVER `
  --rule-name AllowAzure `
  --start-ip-address 0.0.0.0 `
  --end-ip-address 0.0.0.0
```

### Health check failing
- Verify `/api/health` endpoint returns 200
- Check DATABASE_URL is correctly set
- Ensure Prisma client is generated in Docker build

---

## Next Steps

1. ✅ Deploy the app
2. [ ] Set up Azure AI Foundry (see `AZURE_AI_FOUNDRY_SETUP.md`)
3. [ ] Configure custom domain
4. [ ] Set up monitoring alerts
5. [ ] Enable automated backups
