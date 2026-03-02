# Razorpay Setup Guide for India

## Why Razorpay?
Razorpay is the best payment gateway for India, supporting:
- 💳 Credit/Debit Cards (Visa, Mastercard, RuPay, Amex)
- 📱 UPI (Google Pay, PhonePe, Paytm, BHIM)
- 🏦 Net Banking (All major banks)
- 💰 Wallets (Paytm, PhonePe, Mobikwik, etc.)
- 💵 EMI options

## Getting Started with Razorpay

### 1. Create Razorpay Account
1. Go to [https://razorpay.com/](https://razorpay.com/)
2. Click on **"Sign Up"** (Top right)
3. Fill in your details:
   - Email
   - Mobile number
   - Create password
4. Verify your email and mobile

### 2. Get Test API Keys (For Development)
1. After login, go to **Dashboard**
2. Click on **Settings** (gear icon) in left sidebar
3. Go to **API Keys** section
4. Switch to **"Test Mode"** (toggle at top)
5. Click **"Generate Test Key"**
6. You'll see:
   - **Key ID**: `rzp_test_xxxxxxxxxxxxx`
   - **Key Secret**: Click "Generate Secret" to reveal

### 3. Update Your .env File
Copy your keys and update these lines in `.env`:

\`\`\`env
# Razorpay (India Payments)
RAZORPAY_KEY_ID="rzp_test_xxxxxxxxxxxxx"
RAZORPAY_KEY_SECRET="your_secret_key_here"
RAZORPAY_WEBHOOK_SECRET="your_webhook_secret"
NEXT_PUBLIC_RAZORPAY_KEY_ID="rzp_test_xxxxxxxxxxxxx"

# Set Razorpay as default payment gateway
PAYMENT_GATEWAY="razorpay"
\`\`\`

### 4. Webhook Setup (For Payment Notifications)
1. In Razorpay Dashboard, go to **Settings** → **Webhooks**
2. Click **"+ New Webhook"**
3. Enter:
   - **Webhook URL**: `https://yourdomain.com/api/webhooks/razorpay`
   - For local testing: Use [ngrok](https://ngrok.com/) to expose localhost
4. Select events:
   - ✅ payment.authorized
   - ✅ payment.captured
   - ✅ payment.failed
   - ✅ subscription.activated
   - ✅ subscription.charged
   - ✅ subscription.cancelled
5. Copy the **Webhook Secret** and add to `.env`

### 5. Test Card Details (Test Mode)
Use these test cards for development:

**Successful Payment:**
- Card: `4111 1111 1111 1111`
- CVV: Any 3 digits
- Expiry: Any future date

**Failed Payment:**
- Card: `4000 0000 0000 0002`

**UPI:**
- UPI ID: `success@razorpay`

### 6. Go Live (Production)
When ready for production:

1. **Complete KYC**:
   - Go to **Settings** → **Account & Settings**
   - Upload required documents:
     - PAN Card
     - Address Proof
     - Bank Account details
     - Business proof (if applicable)

2. **Get Live API Keys**:
   - Switch to **"Live Mode"**
   - Generate live API keys
   - Update `.env` with live keys

3. **Settlement Account**:
   - Add your bank account for receiving payments
   - Verify bank account

## Pricing
- **Payment Gateway**: 2% per transaction
- **No setup fees**
- **No annual fees**
- Free for first ₹100,000 in transactions (promotional)

## Features Implemented

### ✅ Available in `lib/razorpay.ts`:
- `createCustomer()` - Create customer
- `createSubscription()` - Create subscription
- `createPlan()` - Create pricing plans
- `createOrder()` - One-time payments
- `cancelSubscription()` - Cancel subscription
- `verifyPaymentSignature()` - Verify payments
- `verifyWebhookSignature()` - Verify webhooks
- `createRefund()` - Process refunds

## Usage Example

\`\`\`typescript
import { createOrder, verifyPaymentSignature } from '@/lib/razorpay';

// Create an order
const order = await createOrder(499, 'INR'); // ₹499

// On frontend, use Razorpay Checkout
// After payment, verify signature
const isValid = verifyPaymentSignature(
  order.id,
  paymentId,
  signature
);
\`\`\`

## Support
- **Documentation**: [https://razorpay.com/docs/](https://razorpay.com/docs/)
- **Support**: support@razorpay.com
- **Phone**: 1800-102-5474

## Alternative: Keep Stripe for International Customers
You can use both payment gateways:
- **Razorpay**: For Indian customers (INR)
- **Stripe**: For international customers (USD, EUR, etc.)

Set `PAYMENT_GATEWAY` in `.env` to switch between them, or implement logic to choose based on user location.
