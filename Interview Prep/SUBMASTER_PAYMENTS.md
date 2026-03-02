# Sub-Master: Payment Systems

> **Interview Prep - Deep Dive into Payment Architecture, Indian Context & Compliance**
> 
> *Parent Document: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*

---

## 📋 Quick Reference

Use this document when asked about:
- Payment provider integration (Razorpay, Stripe)
- UPI and Indian payment methods
- Subscription billing architecture
- RBI compliance and regulations
- PCI DSS compliance
- Failed payment handling

---

## 🏗️ Payment Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     PAYMENT ARCHITECTURE                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  USER                                                                       │
│    │                                                                        │
│    ▼                                                                        │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                     CHECKOUT UI                                       │ │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐    │ │
│  │  │   Cards     │ │    UPI      │ │  NetBanking │ │   Wallets   │    │ │
│  │  │ Visa/Master │ │  GPay/PhonePe│ │   All Banks │ │ Paytm/etc  │    │ │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘    │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                    │                                        │
│                                    ▼                                        │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │                     LETTERSTACK BACKEND                               │ │
│  │                                                                        │ │
│  │  ┌──────────────────┐    ┌──────────────────┐                        │ │
│  │  │  Order Service   │───▶│  Payment Gateway │                        │ │
│  │  │  - Create order  │    │    Abstraction   │                        │ │
│  │  │  - Validate      │    │                  │                        │ │
│  │  └──────────────────┘    └────────┬─────────┘                        │ │
│  │                                   │                                   │ │
│  └───────────────────────────────────┼───────────────────────────────────┘ │
│                                      │                                      │
│               ┌──────────────────────┼──────────────────────┐              │
│               ▼                      ▼                      ▼              │
│     ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐    │
│     │    RAZORPAY     │    │     STRIPE      │    │    CASHFREE     │    │
│     │   (Primary)     │    │  (International)│    │   (Backup)      │    │
│     │                 │    │                 │    │                 │    │
│     │ • UPI           │    │ • Cards (Intl)  │    │ • UPI           │    │
│     │ • Cards         │    │ • 135 currencies│    │ • Cards         │    │
│     │ • NetBanking    │    │ • Subscriptions │    │ • Payout        │    │
│     │ • Wallets       │    │                 │    │                 │    │
│     │ • Subscriptions │    │                 │    │                 │    │
│     └─────────────────┘    └─────────────────┘    └─────────────────┘    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Payment Provider Selection

| Provider | Use Case | Fees | Strengths |
|----------|----------|------|-----------|
| **Razorpay** (Primary) | Indian payments | 2% + GST | Best UPI, local methods |
| **Stripe** | International | 2.9% + ₹30 | Global cards, 135 currencies |
| **Cashfree** | Backup/Payouts | 1.9% + GST | Competitive pricing |
| **PayU** | Enterprise fallback | 2% + GST | Legacy support |

---

## 🇮🇳 Indian Payment Context

### Payment Methods Landscape

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     INDIAN PAYMENT METHODS (2026)                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  UPI (Unified Payments Interface) — 65% of digital payments               │
│  ────────────────────────────────────────────────────────────              │
│  • Google Pay, PhonePe, Paytm, BHIM                                        │
│  • Instant, 24/7, zero cost for users                                      │
│  • Supports recurring mandates (e-NACH equivalent)                         │
│  • VPA format: username@bank                                               │
│                                                                             │
│  CARDS — 20% of digital payments                                           │
│  ────────────────────────────────                                          │
│  • Debit cards (80%), Credit cards (20%)                                   │
│  • RuPay dominant in debit, Visa/MC in credit                              │
│  • 3DS2 mandatory (OTP authentication)                                     │
│                                                                             │
│  NET BANKING — 10%                                                          │
│  ───────────────────                                                        │
│  • All major banks supported                                               │
│  • Higher friction, declining usage                                        │
│                                                                             │
│  WALLETS — 5%                                                               │
│  ────────────                                                               │
│  • Paytm, Mobikwik, Amazon Pay                                             │
│  • Limited transaction size                                                │
│  • Mostly for smaller purchases                                            │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### UPI Integration

```typescript
// lib/payments/upi.ts

interface UPIPaymentRequest {
  amount: number;
  currency: 'INR';
  orderId: string;
  description: string;
  customerVpa?: string; // Optional: Pre-fill UPI ID
}

interface UPIPaymentResponse {
  paymentId: string;
  status: 'created' | 'authorized' | 'captured' | 'failed';
  upiTransactionId?: string;
  vpa?: string;
}

// Razorpay UPI Integration
async function createUPIPayment(request: UPIPaymentRequest): Promise<UPIPaymentResponse> {
  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
  
  // Create Razorpay order
  const order = await razorpay.orders.create({
    amount: request.amount * 100, // Razorpay uses paise
    currency: 'INR',
    receipt: request.orderId,
    notes: {
      description: request.description,
    },
  });
  
  return {
    paymentId: order.id,
    status: 'created',
  };
}

// UPI AutoPay for Subscriptions (RBI compliant)
async function createUPIMandate(
  customerId: string,
  planAmount: number,
  maxAmount: number = 15000 // RBI limit for autopay
): Promise<MandateResponse> {
  // UPI mandates require explicit customer authorization
  // Max ₹15,000 per transaction for autopay
  
  const subscription = await razorpay.subscriptions.create({
    plan_id: planId,
    customer_id: customerId,
    total_count: 12, // 12 billing cycles
    quantity: 1,
    customer_notify: 1,
    notes: {
      subscription_type: 'letterstack_premium',
    },
  });
  
  return subscription;
}
```

### RBI Compliance Requirements

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     RBI COMPLIANCE CHECKLIST                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ☑ CARD TOKENIZATION (Oct 2022 Mandate)                                    │
│    └── No storing actual card numbers                                      │
│    └── Use tokenized card references only                                  │
│    └── Razorpay/Stripe handle tokenization                                 │
│                                                                             │
│  ☑ E-MANDATE / RECURRING PAYMENTS                                          │
│    └── Explicit customer authorization required                            │
│    └── Pre-transaction notification (24 hrs before)                        │
│    └── Easy cancellation option                                            │
│    └── Max ₹15,000 per transaction without additional auth                │
│                                                                             │
│  ☑ 2FA AUTHENTICATION                                                      │
│    └── OTP/3DS mandatory for card payments                                 │
│    └── UPI uses device binding + PIN                                       │
│                                                                             │
│  ☑ DATA LOCALIZATION                                                       │
│    └── Payment data stored in India                                        │
│    └── Razorpay is fully RBI compliant                                     │
│                                                                             │
│  ☑ KYC REQUIREMENTS                                                        │
│    └── For wallets above ₹10,000                                           │
│    └── We use pass-through (no wallet)                                     │
│                                                                             │
│  ☑ DISPUTE RESOLUTION                                                       │
│    └── 5-day acknowledgment                                                │
│    └── 30-day resolution                                                   │
│    └── Customer support required                                           │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 💳 Subscription Billing

### Subscription Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     SUBSCRIPTION FLOW                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  1. USER INITIATES                                                          │
│     │                                                                       │
│     └──▶ Select Plan (Premium ₹199/mo or ₹1,999/yr)                       │
│                                                                             │
│  2. CHECKOUT                                                                │
│     │                                                                       │
│     ├──▶ UPI: Collect VPA → Create mandate → Confirm                      │
│     ├──▶ Card: Tokenize → 3DS Auth → Create subscription                  │
│     └──▶ NetBanking: Redirect → Auth → Create subscription                │
│                                                                             │
│  3. SUBSCRIPTION CREATED                                                    │
│     │                                                                       │
│     ├──▶ Store subscription_id in DB                                       │
│     ├──▶ Update user role to 'premium'                                     │
│     ├──▶ Send confirmation email                                           │
│     └──▶ Schedule renewal notification                                     │
│                                                                             │
│  4. RECURRING BILLING (Automated)                                           │
│     │                                                                       │
│     ├──▶ Razorpay attempts charge on billing date                         │
│     ├──▶ Pre-notification sent 24 hrs before (RBI mandate)                │
│     ├──▶ Webhook: payment.captured or payment.failed                      │
│     └──▶ Update subscription status accordingly                           │
│                                                                             │
│  5. CANCELLATION                                                            │
│     │                                                                       │
│     ├──▶ One-click cancel in settings                                     │
│     ├──▶ Access continues until period end                                │
│     └──▶ Win-back email sequence triggered                                │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Pricing Strategy (India)

| Plan | Monthly | Annual | Savings |
|------|---------|--------|---------|
| **Free** | ₹0 | ₹0 | - |
| **Premium** | ₹199 | ₹1,999 | 16% off |
| **Creator Pro** | ₹499 | ₹4,999 | 17% off |

**Pricing Psychology (Indian Market):**

| Strategy | Application |
|----------|-------------|
| **₹99 Endings** | ₹199, ₹499, ₹1999 (price anchoring) |
| **Annual Push** | 2 months free on annual |
| **Festival Offers** | Diwali, Holi special pricing |
| **Student Discount** | 50% off with .edu email |

### Database Schema

```prisma
model Subscription {
  id                String   @id @default(cuid())
  userId            String
  user              User     @relation(fields: [userId], references: [id])
  
  // Razorpay subscription details
  razorpaySubId     String?  @unique
  razorpayPlanId    String?
  razorpayCustomerId String?
  
  // Subscription details
  status            SubscriptionStatus @default(CREATED)
  plan              Plan     @default(FREE)
  billingCycle      BillingCycle @default(MONTHLY)
  
  // Billing dates
  currentPeriodStart DateTime
  currentPeriodEnd   DateTime
  cancelledAt        DateTime?
  
  // Payment method
  paymentMethod      PaymentMethod @default(UPI)
  lastPaymentId      String?
  
  // GST
  gstNumber         String?
  gstState          String?
  
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}

enum SubscriptionStatus {
  CREATED
  AUTHENTICATED
  ACTIVE
  PENDING
  HALTED      // Payment failed
  CANCELLED
  COMPLETED
  EXPIRED
}

enum Plan {
  FREE
  PREMIUM
  CREATOR_PRO
  ENTERPRISE
}

enum PaymentMethod {
  UPI
  CARD
  NETBANKING
  WALLET
}

enum BillingCycle {
  MONTHLY
  QUARTERLY
  YEARLY
}
```

---

## 🔄 Webhook Handling

### Razorpay Webhooks

```typescript
// app/api/webhooks/razorpay/route.ts

import crypto from 'crypto';

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get('x-razorpay-signature');
  
  // Verify webhook signature
  const expectedSig = crypto
    .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET!)
    .update(body)
    .digest('hex');
  
  if (signature !== expectedSig) {
    return new Response('Invalid signature', { status: 401 });
  }
  
  const event = JSON.parse(body);
  
  switch (event.event) {
    case 'subscription.authenticated':
      await handleSubscriptionAuthenticated(event.payload);
      break;
      
    case 'subscription.activated':
      await handleSubscriptionActivated(event.payload);
      break;
      
    case 'subscription.charged':
      await handleSubscriptionCharged(event.payload);
      break;
      
    case 'subscription.pending':
      await handleSubscriptionPending(event.payload);
      break;
      
    case 'subscription.halted':
      await handleSubscriptionHalted(event.payload);
      break;
      
    case 'subscription.cancelled':
      await handleSubscriptionCancelled(event.payload);
      break;
      
    case 'payment.captured':
      await handlePaymentCaptured(event.payload);
      break;
      
    case 'payment.failed':
      await handlePaymentFailed(event.payload);
      break;
      
    case 'refund.processed':
      await handleRefundProcessed(event.payload);
      break;
  }
  
  return new Response('OK', { status: 200 });
}

async function handleSubscriptionActivated(payload: any) {
  const subscription = payload.subscription.entity;
  
  await prisma.subscription.update({
    where: { razorpaySubId: subscription.id },
    data: {
      status: 'ACTIVE',
      currentPeriodStart: new Date(subscription.current_start * 1000),
      currentPeriodEnd: new Date(subscription.current_end * 1000),
    },
  });
  
  // Update user role
  const sub = await prisma.subscription.findUnique({
    where: { razorpaySubId: subscription.id },
  });
  
  if (sub) {
    await prisma.user.update({
      where: { id: sub.userId },
      data: { role: 'PREMIUM' },
    });
    
    // Send welcome email
    await sendEmail(sub.userId, 'Welcome to Premium!');
  }
}

async function handleSubscriptionHalted(payload: any) {
  // Payment failed multiple times
  const subscription = payload.subscription.entity;
  
  await prisma.subscription.update({
    where: { razorpaySubId: subscription.id },
    data: { status: 'HALTED' },
  });
  
  // Downgrade user but keep data
  const sub = await prisma.subscription.findUnique({
    where: { razorpaySubId: subscription.id },
  });
  
  if (sub) {
    await prisma.user.update({
      where: { id: sub.userId },
      data: { role: 'USER' },
    });
    
    // Send dunning email
    await sendEmail(sub.userId, 'Payment Failed - Update Method');
  }
}
```

---

## 📊 GST Compliance

### GST Implementation

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     GST COMPLIANCE                                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  APPLICABILITY                                                              │
│  ─────────────                                                              │
│  • 18% GST on software/SaaS services                                       │
│  • B2B: Reverse charge if customer has GSTIN                              │
│  • B2C: We charge GST, remit to government                                │
│                                                                             │
│  PRICING DISPLAY                                                            │
│  ────────────────                                                          │
│  • Show base price + GST separately                                        │
│  • Final price: ₹199 + ₹36 GST = ₹235 total                               │
│  • Or: ₹235 (incl. GST)                                                   │
│                                                                             │
│  INVOICING                                                                  │
│  ──────────                                                                 │
│  • Auto-generate GST-compliant invoices                                    │
│  • Include GSTIN, SAC code (998314)                                        │
│  • Sequential invoice numbering                                            │
│                                                                             │
│  STATE-WISE TAX                                                             │
│  ───────────────                                                           │
│  • Same-state: CGST (9%) + SGST (9%)                                       │
│  • Inter-state: IGST (18%)                                                 │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Invoice Generation

```typescript
interface Invoice {
  invoiceNumber: string;      // LST/2026-27/000123
  invoiceDate: Date;
  
  // Seller
  sellerName: string;         // Letterstack Technologies Pvt. Ltd.
  sellerGstin: string;        // 27XXXXX1234X1Z5
  sellerAddress: string;
  sellerState: string;
  
  // Buyer
  buyerName: string;
  buyerGstin?: string;        // Optional for B2B
  buyerAddress: string;
  buyerState: string;
  
  // Items
  items: InvoiceItem[];
  
  // Tax breakup
  subtotal: number;
  cgst: number;               // 9% for same-state
  sgst: number;               // 9% for same-state
  igst: number;               // 18% for inter-state
  total: number;
  
  // SAC Code for SaaS
  sacCode: string;            // 998314
}
```

---

## 🚨 Failed Payment Handling

### Dunning Strategy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     DUNNING SEQUENCE                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  DAY 0: Payment Failed                                                      │
│  ─────────────────────                                                      │
│  • Razorpay auto-retries                                                   │
│  • Email: "Payment failed - we'll retry"                                   │
│  • In-app banner: "Update payment method"                                  │
│                                                                             │
│  DAY 1: First Retry (Automatic)                                             │
│  ─────────────────────────────                                              │
│  • Razorpay retries automatically                                          │
│  • If fails: Email with update payment link                                │
│                                                                             │
│  DAY 3: Second Retry                                                        │
│  ───────────────────                                                        │
│  • Another auto-retry                                                       │
│  • Push notification: "Keep your streak"                                   │
│                                                                             │
│  DAY 7: Final Retry                                                         │
│  ────────────────────                                                       │
│  • Last auto-retry                                                          │
│  • Email: "Premium ending soon"                                            │
│                                                                             │
│  DAY 10: Grace Period Ends                                                  │
│  ─────────────────────────                                                 │
│  • Subscription halted                                                      │
│  • User downgraded to Free                                                 │
│  • Data preserved (not deleted)                                            │
│  • Email: "We miss you" with win-back offer                               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔐 PCI DSS Compliance

### Our Approach: SAQ-A (Minimal Scope)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                     PCI COMPLIANCE STRATEGY                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  WE NEVER TOUCH CARD DATA                                                   │
│  ─────────────────────────                                                 │
│  • All card input via Razorpay/Stripe hosted checkout                     │
│  • Card numbers never hit our servers                                      │
│  • We only store tokenized references                                      │
│                                                                             │
│  SAQ-A ELIGIBLE                                                             │
│  ──────────────                                                            │
│  • Outsource all payment processing                                        │
│  • Use iframe/redirect for checkout                                        │
│  • No card data storage, processing, or transmission                       │
│                                                                             │
│  OUR RESPONSIBILITIES                                                       │
│  ────────────────────                                                      │
│  • Secure webhook endpoints                                                 │
│  • HTTPS everywhere                                                         │
│  • Secure storage of API keys                                              │
│  • Regular security reviews                                                 │
│                                                                             │
│  RAZORPAY/STRIPE RESPONSIBILITIES                                           │
│  ────────────────────────────────                                          │
│  • PCI-DSS Level 1 compliance                                              │
│  • Card tokenization                                                        │
│  • Fraud detection                                                         │
│  • Secure payment processing                                               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🎤 Interview Questions & Answers

### Q: "How do you handle payments in India?"

> "We use Razorpay as our primary payment gateway for India, with Stripe for international payments.
> 
> **Why Razorpay for India:**
> - Best UPI integration (65% of digital payments)
> - All local methods: cards, net banking, wallets
> - RBI compliant out of the box
> - Handles recurring mandates
> 
> **Key Indian considerations:**
> - UPI AutoPay for subscriptions (₹15,000 limit)
> - Card tokenization (RBI mandate since 2022)
> - Pre-notification 24 hours before recurring charge
> - GST calculation and invoicing
> 
> Our payment abstraction layer lets us switch providers without changing business logic."

### Q: "How do you handle failed payments?"

> "We have a structured dunning process:
> 
> **Automatic Retries**: Razorpay retries on days 1, 3, and 7 automatically.
> 
> **Communication**: Email and in-app notifications escalate in urgency. We focus on value reminder, not guilt.
> 
> **Grace Period**: 10 days total. User keeps premium access during retries.
> 
> **Graceful Downgrade**: After grace period, we downgrade to free but preserve all data. No data loss, easy to upgrade back.
> 
> **Win-back**: Automated email with discount offer after 30 days. About 15% of churned users reactivate."

### Q: "How are you PCI compliant?"

> "We're SAQ-A compliant, which is the lightest PCI scope:
> 
> **We never touch card data**. All card input happens in Razorpay/Stripe's hosted checkout. Card numbers never hit our servers.
> 
> **What we store**: Only tokenized references (like tok_xxx), not actual card numbers.
> 
> **Our security**: HTTPS everywhere, secure API key storage in Azure Key Vault, signed webhooks.
> 
> **Provider responsibility**: Razorpay and Stripe are PCI-DSS Level 1 certified. They handle all the heavy lifting.
> 
> This approach minimizes our attack surface while still providing seamless checkout."

### Q: "How do you handle GST?"

> "GST compliance is built into our billing:
> 
> **Rate**: 18% GST on SaaS services (SAC code 998314)
> 
> **Display**: We show base price + GST separately for transparency
> 
> **B2B vs B2C**: If customer provides GSTIN, we capture it for reverse charge. Otherwise, we charge and remit GST.
> 
> **State handling**: Same-state transactions split into CGST + SGST. Inter-state uses IGST.
> 
> **Invoicing**: Auto-generated GST-compliant invoices with sequential numbering, downloadable from dashboard.
> 
> Razorpay handles tax calculation; we just pass the state and GSTIN if available."

---

## 🔗 Related Documents

- [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md) - Master overview
- [SUBMASTER_BUSINESS.md](./SUBMASTER_BUSINESS.md) - Revenue model
- [SUBMASTER_SECURITY.md](./SUBMASTER_SECURITY.md) - Security architecture
- [SUBMASTER_TECHNICAL.md](./SUBMASTER_TECHNICAL.md) - System design

---

*Sub-Master: Payment Systems v1.0*
*Parent: [LETTERSTACK_MASTER.md](./LETTERSTACK_MASTER.md)*
