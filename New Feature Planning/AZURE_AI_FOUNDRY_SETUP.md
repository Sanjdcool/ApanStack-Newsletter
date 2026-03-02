# Azure AI Foundry Integration Guide

Set up Azure OpenAI to replace OpenAI/Gemini for cost optimization and data residency benefits.

---

## Step 1: Create Azure OpenAI Resource

```powershell
$RESOURCE_GROUP = "Apnastack-rg"
$LOCATION = "eastus"  # Azure OpenAI not available in all regions
$OPENAI_NAME = "Apnastack-openai"

# Create Azure OpenAI resource
az cognitiveservices account create `
  --resource-group $RESOURCE_GROUP `
  --name $OPENAI_NAME `
  --location $LOCATION `
  --kind OpenAI `
  --sku S0 `
  --custom-domain $OPENAI_NAME
```

> [!NOTE]
> Azure OpenAI is not available in Central India. Use `eastus` or `westeurope`.

---

## Step 2: Deploy GPT-4o-mini Model

1. Go to [Azure AI Foundry Portal](https://ai.azure.com)
2. Select your resource → **Deployments** → **Create deployment**
3. Choose:
   - Model: `gpt-4o-mini`
   - Deployment name: `gpt-4o-mini`
   - Tokens per minute: 10,000 (adjust as needed)

Or via CLI:
```powershell
az cognitiveservices account deployment create `
  --resource-group $RESOURCE_GROUP `
  --name $OPENAI_NAME `
  --deployment-name "gpt-4o-mini" `
  --model-name "gpt-4o-mini" `
  --model-version "2024-07-18" `
  --model-format OpenAI `
  --sku-name "Standard" `
  --sku-capacity 10
```

---

## Step 3: Get API Credentials

```powershell
# Get endpoint
az cognitiveservices account show `
  --resource-group $RESOURCE_GROUP `
  --name $OPENAI_NAME `
  --query properties.endpoint -o tsv

# Get API key
az cognitiveservices account keys list `
  --resource-group $RESOURCE_GROUP `
  --name $OPENAI_NAME `
  --query key1 -o tsv
```

---

## Step 4: Update Environment Variables

Add to your `.env` or Azure Container App secrets:

```env
# Azure AI Foundry Configuration
AI_PROVIDER="azure"
AZURE_OPENAI_ENDPOINT="https://Apnastack-openai.openai.azure.com"
AZURE_OPENAI_API_KEY="your-api-key"
AZURE_OPENAI_DEPLOYMENT="gpt-4o-mini"
AZURE_OPENAI_API_VERSION="2024-08-01-preview"
```

---

## Step 5: Code Changes

The `lib/ai.ts` file has been updated to support Azure OpenAI. Simply set `AI_PROVIDER=azure` in your environment.

---

## Cost Comparison

| Provider | Model | Input (1M tokens) | Output (1M tokens) |
|----------|-------|-------------------|-------------------|
| OpenAI Direct | GPT-4o-mini | $0.15 | $0.60 |
| Azure OpenAI | GPT-4o-mini | $0.15 | $0.60 |
| Google Gemini | Gemini 1.5 Flash | $0.075 | $0.30 |

> [!TIP]
> Pricing is similar, but Azure offers better integration with your infrastructure and is covered by student credits!

---

## Monitoring Usage

```powershell
# View usage metrics
az cognitiveservices account list-usage `
  --resource-group $RESOURCE_GROUP `
  --name $OPENAI_NAME
```

Or in Azure Portal:
1. Go to Azure OpenAI resource → **Metrics**
2. Add chart for "Tokens Processed"

---

## Rate Limiting Best Practices

1. **Implement caching** - Cache AI responses for similar queries
2. **Set token limits** - Max 2000 tokens per request
3. **Queue requests** - Use BullMQ for non-urgent AI tasks
4. **User quotas** - Limit AI calls per user per day
