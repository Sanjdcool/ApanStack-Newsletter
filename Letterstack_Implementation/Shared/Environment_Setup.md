# Environment Setup - Letterstack

This is the source-of-truth setup guide for local development.

## Quick Start

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
npm run dev
```

App URL: `http://localhost:3000`

## Canonical Env Source

Use `.env.example` as the canonical list.  
This document mirrors the variables currently used by code.

## Required in Most Local Setups

```env
DATABASE_URL="postgresql://user:password@localhost:5432/newsletter_db"
NODE_ENV="development"
AUTH_SECRET="generate-with-openssl-rand-base64-32"
NEXTAUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="Newsletter Platform"

RESEND_API_KEY="re_..."
FROM_EMAIL="noreply@yourdomain.com"

STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
```

## Auth and Beta Controls

```env
NEXTAUTH_SECRET=""                       # optional compatibility fallback
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
BETA_INVITE_ONLY="true"
NEXT_PUBLIC_BETA_INVITE_ONLY="true"
ADMIN_SECRET="set-a-strong-admin-secret"
ADMIN_EMAILS="admin@example.com,founder@example.com"
```

## Stripe Price IDs (Billing Tiers)

```env
STRIPE_PRO_MONTHLY_PRICE_ID="price_..."
STRIPE_PRO_YEARLY_PRICE_ID="price_..."
STRIPE_PRO_ANNUAL_PRICE_ID=""           # legacy fallback name
STRIPE_BUSINESS_MONTHLY_PRICE_ID="price_..."
STRIPE_BUSINESS_YEARLY_PRICE_ID="price_..."
STRIPE_BUSINESS_ANNUAL_PRICE_ID=""      # legacy fallback name
```

## Razorpay (Optional)

```env
RAZORPAY_KEY_ID=""
RAZORPAY_KEY_SECRET=""
RAZORPAY_WEBHOOK_SECRET=""
NEXT_PUBLIC_RAZORPAY_KEY_ID=""
PAYMENT_GATEWAY="stripe"                # stripe | razorpay
```

## Email, Queue, and Webhooks

```env
RESEND_WEBHOOK_SECRET=""
REDIS_URL="redis://localhost:6379"
VERIFICATION_TOKEN_EXPIRY_HOURS=24
```

## AI Provider Configuration

```env
AI_PROVIDER="openai"                    # openai | gemini | azure

OPENAI_API_KEY="sk-..."
OPENAI_MODEL="gpt-4o-mini"

GEMINI_API_KEY="..."
GEMINI_MODEL="gemini-1.5-flash"

AZURE_OPENAI_ENDPOINT="https://your-resource.openai.azure.com"
AZURE_OPENAI_API_KEY="your-azure-openai-key"
AZURE_OPENAI_DEPLOYMENT="gpt-4o-mini"
AZURE_OPENAI_API_VERSION="2024-08-01-preview"
```

## Storage (Optional)

```env
# AWS S3
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
AWS_REGION="us-east-1"
AWS_S3_BUCKET=""

# Cloudflare R2
R2_ACCOUNT_ID=""
R2_ACCESS_KEY_ID=""
R2_SECRET_ACCESS_KEY=""
R2_BUCKET_NAME=""
R2_PUBLIC_URL=""
```

## Notes

- Sentry variables are intentionally not required yet; Sentry integration is pending under Sprint S02.
- Do not commit real credentials to git.
