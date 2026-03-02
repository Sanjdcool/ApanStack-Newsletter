# Resend Email Setup Guide

## Why Resend?
Resend is a modern email API designed for developers:
- 🚀 Simple API
- 📧 100 emails/day free
- ✅ High deliverability
- 📊 Email analytics
- 🔒 DKIM & SPF included
- 💰 Pay as you go ($0.001 per email after free tier)

## Getting Started with Resend

### 1. Create Resend Account
1. Go to [https://resend.com/](https://resend.com/)
2. Click **"Start Building"** or **"Sign Up"**
3. Sign up with your email or GitHub account
4. Verify your email address

### 2. Get API Key
1. After login, go to **Dashboard**
2. Click on **"API Keys"** in the left sidebar
3. Click **"Create API Key"**
4. Give it a name (e.g., "Newsletter Platform Dev")
5. Select permissions: **"Sending access"**
6. Click **"Create"**
7. Copy the API key (starts with `re_...`)
   - ⚠️ **Save it now** - you won't see it again!

### 3. Update Your .env File
Add your API key to `.env`:

\`\`\`env
# Email (Resend)
RESEND_API_KEY="re_xxxxxxxxxxxxxxxxxxxxxxxxxx"
FROM_EMAIL="noreply@yourdomain.com"
\`\`\`

### 4. Email Domain Setup (For Production)

#### Option A: Use Resend's Default Domain (Testing Only)
For testing, you can use: `onboarding@resend.dev`
- Limited to 100 emails/day
- Suitable for development only

#### Option B: Add Your Own Domain (Recommended)
1. In Resend Dashboard, go to **"Domains"**
2. Click **"Add Domain"**
3. Enter your domain (e.g., `yourdomain.com`)
4. Add DNS records to your domain provider:

**DNS Records to Add:**

| Type  | Name            | Value (provided by Resend) |
|-------|-----------------|----------------------------|
| TXT   | @               | v=spf1 include:resend.com  |
| TXT   | resend._domainkey | (DKIM key)             |
| CNAME | resend          | (tracking domain)          |

5. Wait for DNS propagation (5 mins - 24 hours)
6. Click **"Verify"** in Resend dashboard
7. Once verified, update `.env`:

\`\`\`env
FROM_EMAIL="newsletter@yourdomain.com"
\`\`\`

### 5. Test Your Setup

Run this test:

\`\`\`bash
# Create a test file
echo 'import { sendEmail } from "./lib/email";

sendEmail({
  to: "your-email@example.com",
  subject: "Test Email from Newsletter Platform",
  html: "<h1>Hello!</h1><p>This is a test email.</p>",
}).then(console.log);' > test-email.ts

# Run it (requires ts-node)
npx ts-node test-email.ts
\`\`\`

Or use the Resend dashboard's **"Send Test Email"** feature.

### 6. Email Features Implemented

The platform includes these email functions in `lib/email.ts`:

✅ **sendEmail()** - Send individual emails
\`\`\`typescript
import { sendEmail } from '@/lib/email';

await sendEmail({
  to: 'subscriber@example.com',
  subject: 'Welcome to Newsletter',
  html: '<h1>Welcome!</h1>',
  replyTo: 'support@yourdomain.com'
});
\`\`\`

✅ **sendBulkEmails()** - Send to multiple recipients
\`\`\`typescript
import { sendBulkEmails } from '@/lib/email';

await sendBulkEmails([
  { to: 'user1@example.com', subject: 'Hi', html: '...' },
  { to: 'user2@example.com', subject: 'Hi', html: '...' }
]);
\`\`\`

✅ **Email Templates:**
- `getWelcomeEmailTemplate()` - Welcome new subscribers
- `getPostNotificationTemplate()` - Notify about new posts

### 7. Pricing

**Free Tier:**
- 100 emails/day
- 3,000 emails/month
- Perfect for development & small newsletters

**Paid:**
- $0.001 per email after free tier
- Example: 10,000 emails/month = $7
- No monthly fees

### 8. Best Practices

1. **Use Your Own Domain** - Better deliverability
2. **Enable DKIM & SPF** - Prevents spam classification
3. **Add Unsubscribe Links** - Required by law
4. **Warm Up Your Domain** - Start small, increase gradually
5. **Monitor Bounce Rates** - Keep below 5%

### 9. Email Deliverability Tips

- ✅ Verify your domain
- ✅ Use double opt-in for subscribers
- ✅ Include unsubscribe link
- ✅ Clean subject lines (avoid CAPS, !!!)
- ✅ Maintain good HTML structure
- ✅ Test emails before sending bulk
- ✅ Monitor bounce and complaint rates

### 10. Webhooks (Optional)

Track email events:
1. Go to **"Webhooks"** in Resend Dashboard
2. Add endpoint: `https://yourdomain.com/api/webhooks/resend`
3. Select events:
   - ✅ email.sent
   - ✅ email.delivered
   - ✅ email.opened
   - ✅ email.clicked
   - ✅ email.bounced
   - ✅ email.complained

### 11. Testing with Multiple Recipients

For testing, Resend recommends:
- Use real email addresses
- Send to your own domains first
- Use Gmail, Outlook for testing
- Check spam folder

### 12. Troubleshooting

**Emails not sending?**
- ✅ Check API key is correct
- ✅ Check FROM_EMAIL is valid
- ✅ Check API key permissions
- ✅ Verify domain (if using custom domain)
- ✅ Check email format is valid

**Emails going to spam?**
- ✅ Add SPF and DKIM records
- ✅ Use verified domain
- ✅ Avoid spam trigger words
- ✅ Include unsubscribe link
- ✅ Use plain text version too

### 13. Alternative Email Providers

If you prefer different providers:

**SendGrid** (More features, complex)
- Free: 100 emails/day
- Paid: Starts at $19.95/month

**Mailgun** (Developer-friendly)
- Free: 5,000 emails/month
- Pay as you go after

**Postmark** (Focus on transactional)
- Free: 100 emails/month
- $15/month for 10,000 emails

**Why Resend is Best for This Project:**
- Simplest API
- Modern interface
- Best developer experience
- Affordable pricing
- Excellent documentation

## Support
- **Documentation**: [https://resend.com/docs](https://resend.com/docs)
- **Support**: support@resend.com
- **Status**: [https://resend.com/status](https://resend.com/status)

## Quick Start Checklist

- [ ] Create Resend account
- [ ] Generate API key
- [ ] Update `.env` with API key
- [ ] Send test email
- [ ] Add your domain (optional for production)
- [ ] Verify domain with DNS records
- [ ] Update FROM_EMAIL in `.env`
- [ ] Test email deliverability
- [ ] Set up webhooks (optional)

You're ready to send emails! 🚀
