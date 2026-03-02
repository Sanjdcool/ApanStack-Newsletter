# Third-Party API Integration Plan

> **Status**: Pending — Apply for accounts, link after project completion  
> **Updated**: 2026-02-14

---

## Strategy: Build First, Link Later

All third-party APIs are designed as **per-tenant configurations** — each SMB customer enters their own credentials via the ApnaStack settings UI. During development, all API interactions are mocked/simulated.

---

## Platform-Level Accounts (Developer)

These accounts are needed by the **ApnaStack platform** itself:

| Service | Purpose | Status | Action | Sprint |
|---------|---------|--------|--------|--------|
| **Meta Developer Account** | OAuth App for WhatsApp, Instagram, Facebook connect flows + webhook verification | ⏳ Applying | Apply NOW — verification takes 2-4 weeks | Sprint 09 |
| **Domain + SSL** | Platform URL (`app.apnastack.com`) for OAuth callbacks, webhooks, production hosting | ⏳ Pending | Register domain, set up Cloudflare/Let's Encrypt | Sprint 09 |
| **VAPID Keys** | PWA push notification keys (generated once, platform-wide) | ⏳ Pending | `npx web-push generate-vapid-keys` | Sprint 16 |
| **Google Cloud Console** | OAuth App for Gmail integration + Google Business Profile API | ⏳ Pending | Create project, enable APIs | Sprint 06, 23 |
| **SERP API** (optional) | Keyword rank tracking for SEO module | ⏳ Pending | Evaluate providers (SerpAPI, DataForSEO) | Sprint 22 |

---

## Tenant-Level APIs (End-User Configured via UI)

These are **NOT gaps** — each customer configures their own via settings pages:

| Service | How User Connects | DB Storage | Sprint |
|---------|------------------|------------|--------|
| **WhatsApp Cloud API** | Settings → Enter WABA ID, Phone Number ID, Access Token | `WhatsAppAccount` (encrypted) | Sprint 09 |
| **Instagram / Facebook** | Settings → "Connect Instagram" OAuth button | `SocialAccount` (OAuth tokens) | Sprint 10 |
| **Email (Gmail/Outlook)** | Settings → OAuth connect OR manual IMAP/SMTP credentials | `EmailAccount` (encrypted) | Sprint 06 |
| **OpenAI / AI Provider** | Settings → Enter API key + select model | `OrgSettings.aiConfig` (encrypted) | Sprint 18 |
| **Razorpay / Payments** | Billing Settings → Enter API key + secret | `BillingConfig` (encrypted) | Sprint 15 |

---

## Development Testing Strategy

| API | Mock Approach |
|-----|--------------|
| WhatsApp | Mock Meta Graph API responses + send sample webhook payloads via Postman |
| Instagram/FB | Mock OAuth flow + sample Graph API responses |
| Email | Use Mailhog/Mailtrap for local SMTP + mock IMAP server |
| OpenAI | Use local Ollama or mock responses with fixed JSON |
| Payments | Razorpay test mode with test API keys |

---

## Post-Completion Linking Checklist

After the project is built, connect live APIs:

- [ ] Enter Meta App credentials in WhatsApp settings page
- [ ] Set webhook URL to `https://app.apnastack.com/webhooks/whatsapp`
- [ ] Connect Instagram/Facebook via OAuth in social accounts
- [ ] Connect a live Gmail/Outlook account for email testing
- [ ] Enter OpenAI API key in AI settings
- [ ] Switch Razorpay from test mode to live mode
- [ ] Verify all webhook deliveries are working
- [ ] Test end-to-end: WhatsApp message → CRM contact created → AI reply sent
