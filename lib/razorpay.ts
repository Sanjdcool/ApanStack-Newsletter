import Razorpay from 'razorpay';
import crypto from 'crypto';

// Initialize Razorpay instance
export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

// Create a customer
export async function createCustomer(email: string, name?: string, contact?: string) {
  return await razorpay.customers.create({
    email,
    name: name || '',
    contact: contact || '',
  });
}

// Create a subscription
export async function createSubscription(
  planId: string,
  customerId: string,
  totalCount: number = 12
) {
  return await razorpay.subscriptions.create({
    plan_id: planId,
    customer_id: customerId,
    total_count: totalCount,
    customer_notify: 1,
  });
}

// Create a subscription plan
export async function createPlan(
  amount: number,
  interval: 'monthly' | 'yearly',
  currency: string = 'INR'
) {
  const period = interval === 'monthly' ? 'monthly' : 'yearly';
  
  return await razorpay.plans.create({
    period,
    interval: 1,
    item: {
      name: 'Newsletter Subscription',
      amount: amount * 100, // Razorpay expects amount in paise
      currency,
    },
  });
}

// Create an order for one-time payment
export async function createOrder(amount: number, currency: string = 'INR', receipt?: string) {
  return await razorpay.orders.create({
    amount: amount * 100, // Amount in paise
    currency,
    receipt: receipt || `receipt_${Date.now()}`,
  });
}

// Cancel a subscription
export async function cancelSubscription(subscriptionId: string) {
  return await razorpay.subscriptions.cancel(subscriptionId);
}

// Verify payment signature for webhook
export function verifyWebhookSignature(
  webhookBody: string,
  signature: string,
  secret: string
): boolean {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(webhookBody)
    .digest('hex');
  
  return expectedSignature === signature;
}

// Verify payment signature after successful payment
export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const text = `${orderId}|${paymentId}`;
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
    .update(text)
    .digest('hex');
  
  return expectedSignature === signature;
}

// Fetch payment details
export async function fetchPayment(paymentId: string) {
  return await razorpay.payments.fetch(paymentId);
}

// Fetch subscription details
export async function fetchSubscription(subscriptionId: string) {
  return await razorpay.subscriptions.fetch(subscriptionId);
}

// Refund a payment
export async function createRefund(paymentId: string, amount?: number) {
  return await razorpay.payments.refund(paymentId, {
    amount: amount ? amount * 100 : undefined, // Amount in paise
  });
}

