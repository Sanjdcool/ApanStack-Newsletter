# Azure Deployment Setup Guide for Apnastack

## Prerequisites
- Azure account
- Azure CLI installed (`az login`)

## Step 1: Create Azure PostgreSQL Database

```bash
# Create resource group
az group create --name apnastack-rg --location eastus

# Create Azure Database for PostgreSQL
az postgres flexible-server create \
  --name apnastack-db \
  --resource-group apnastack-rg \
  --location eastus \
  --admin-user letteradmin \
  --admin-password <YourSecurePassword> \
  --sku-name Standard_B1ms \
  --tier Burstable \
  --storage-size 32 \
  --version 15

# Allow Azure services access
az postgres flexible-server firewall-rule create \
  --resource-group apnastack-rg \
  --name apnastack-db \
  --rule-name AllowAzureServices \
  --start-ip-address 0.0.0.0 \
  --end-ip-address 0.0.0.0

# Create database
az postgres flexible-server db create \
  --resource-group apnastack-rg \
  --server-name apnastack-db \
  --database-name newsletter_db
```

## Step 2: Update .env for Azure

```env
# Azure PostgreSQL
DATABASE_URL="postgresql://letteradmin:<YourSecurePassword>@apnastack-db.postgres.database.azure.com:5432/newsletter_db?sslmode=require"

# Azure App Service URL (after deployment)
NEXTAUTH_URL="https://apnastack.azurewebsites.net"
NEXT_PUBLIC_APP_URL="https://apnastack.azurewebsites.net"
```

## Step 3: Deploy to Azure App Service

```bash
# Create App Service Plan
az appservice plan create \
  --name apnastack-plan \
  --resource-group apnastack-rg \
  --sku B1 \
  --is-linux

# Create Web App
az webapp create \
  --resource-group apnastack-rg \
  --plan apnastack-plan \
  --name apnastack \
  --runtime "NODE:18-lts"

# Configure environment variables
az webapp config appsettings set \
  --resource-group apnastack-rg \
  --name apnastack \
  --settings DATABASE_URL="<your-connection-string>" \
             AUTH_SECRET="<your-auth-secret>" \
             NEXTAUTH_URL="https://apnastack.azurewebsites.net"

# Deploy from GitHub or local
# Option 1: GitHub Actions (recommended)
az webapp deployment github-actions add \
  --resource-group apnastack-rg \
  --name apnastack \
  --repo <your-github-username>/apnastack \
  --branch main \
  --runtime node \
  --runtime-version 18

# Option 2: Deploy from local
npm run build
az webapp deployment source config-zip \
  --resource-group apnastack-rg \
  --name apnastack \
  --src ./out.zip
```

## Step 4: Run Database Migrations on Azure

After deployment, run migrations:

```bash
# SSH into Azure App Service
az webapp ssh --resource-group apnastack-rg --name apnastack

# Inside the SSH session:
cd /home/site/wwwroot
npm run db:push
```

## Step 5: Configure Azure Storage for Images (Optional)

```bash
# Create storage account
az storage account create \
  --name apnastackstorage \
  --resource-group apnastack-rg \
  --location eastus \
  --sku Standard_LRS

# Create container for images
az storage container create \
  --name images \
  --account-name apnastackstorage \
  --public-access blob
```

Update .env with Azure Storage credentials.

## Step 6: Configure Azure Redis Cache (Optional for BullMQ)

```bash
az redis create \
  --location eastus \
  --name apnastack-redis \
  --resource-group apnastack-rg \
  --sku Basic \
  --vm-size c0

# Get connection string
az redis list-keys \
  --resource-group apnastack-rg \
  --name apnastack-redis
```

## Monitoring & Logs

```bash
# View logs
az webapp log tail --resource-group apnastack-rg --name apnastack

# Enable Application Insights
az monitor app-insights component create \
  --app apnastack-insights \
  --location eastus \
  --resource-group apnastack-rg
```

## Cost Optimization

- Use **Free Tier** for App Service (F1)
- Use **Burstable** tier for PostgreSQL (Standard_B1ms)
- Use **Basic** tier for Redis
- Scale up only when needed

## Environment Variables Checklist for Azure

- [ ] DATABASE_URL
- [ ] AUTH_SECRET
- [ ] NEXTAUTH_URL
- [ ] NEXT_PUBLIC_APP_URL
- [ ] RESEND_API_KEY
- [ ] GEMINI_API_KEY or AZURE_OPENAI_* variables
- [ ] STRIPE_SECRET_KEY (or RAZORPAY_KEY_ID)
- [ ] REDIS_URL (if using Redis)

## Troubleshooting

### Database connection fails
```bash
# Test connection from local machine
az postgres flexible-server connect \
  --name apnastack-db \
  --admin-user letteradmin
```

### App doesn't start
```bash
# Check logs
az webapp log tail --resource-group apnastack-rg --name apnastack

# Check configuration
az webapp config show --resource-group apnastack-rg --name apnastack
```

## Next Steps

1. Configure custom domain
2. Enable SSL certificate (free with App Service)
3. Set up CI/CD with GitHub Actions
4. Configure backup strategy for database
5. Set up monitoring and alerts
