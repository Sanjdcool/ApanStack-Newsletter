import { NextResponse } from "next/server";
import { createHmac } from "crypto";
import prisma from "@/lib/prisma";

// ---------------------------------------------------------------------------
// POST /api/webhooks/razorpay
//
// Handles Razorpay webhook events for Indian payments:
//   payment.captured           — one-time product purchase completed
//   payment.failed             — payment attempt failed
//   subscription.activated     — reader subscription to publication activated
//   subscription.charged       — recurring subscription payment succeeded
//   subscription.cancelled     — subscription cancelled
//   subscription.halted        — subscription halted due to payment failures
// ---------------------------------------------------------------------------

const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET;

export async function POST(req: Request) {
  if (!WEBHOOK_SECRET) {
    console.error("[webhook/razorpay] RAZORPAY_WEBHOOK_SECRET not configured");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  // ── 1. Verify HMAC-SHA256 signature ────────────────────────────────────
  const body = await req.text();
  const sig = req.headers.get("x-razorpay-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing x-razorpay-signature header" }, { status: 400 });
  }

  const expectedSig = createHmac("sha256", WEBHOOK_SECRET)
    .update(body)
    .digest("hex");

  if (!timingSafeEqual(sig, expectedSig)) {
    console.error("[webhook/razorpay] Signature verification failed");
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // ── 2. Parse payload ───────────────────────────────────────────────────
  let event: RazorpayWebhookEvent;
  try {
    event = JSON.parse(body) as RazorpayWebhookEvent;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  // ── 3. Idempotency — skip already-processed events ─────────────────────
  const eventId = event.event + ":" + (event.payload?.payment?.entity?.id ?? event.payload?.subscription?.entity?.id ?? Date.now());
  const existing = await prisma.webhookEvent.findUnique({
    where: { externalEventId: eventId },
  });
  if (existing) {
    return NextResponse.json({ received: true });
  }

  // ── 4. Route event to handler ──────────────────────────────────────────
  let error: string | undefined;
  try {
    switch (event.event) {
      case "payment.captured":
        await handlePaymentCaptured(event.payload.payment!.entity);
        break;

      case "payment.failed":
        await handlePaymentFailed(event.payload.payment!.entity);
        break;

      case "subscription.activated":
        await handleSubscriptionActivated(event.payload.subscription!.entity);
        break;

      case "subscription.charged":
        await handleSubscriptionCharged(event.payload.subscription!.entity);
        break;

      case "subscription.cancelled":
        await handleSubscriptionCancelled(event.payload.subscription!.entity);
        break;

      case "subscription.halted":
        await handleSubscriptionHalted(event.payload.subscription!.entity);
        break;

      default:
        break;
    }
  } catch (err) {
    error = err instanceof Error ? err.message : "Handler failed";
    console.error(`[webhook/razorpay] Error processing ${event.event}:`, error);
  }

  // ── 5. Log event for auditing ──────────────────────────────────────────
  await prisma.webhookEvent.create({
    data: {
      provider: "razorpay",
      externalEventId: eventId,
      type: event.event,
      payload: event.payload as object,
      error,
    },
  });

  return NextResponse.json({ received: true });
}

// ═══════════════════════════════════════════════════════════════════════════════
// Event handlers
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * payment.captured — one-time product purchase or ad-hoc payment.
 * Match by customer email + PENDING order.
 */
async function handlePaymentCaptured(payment: RazorpayPayment) {
  const notes = payment.notes ?? {};
  const customerEmail = (payment.email ?? notes.customerEmail)?.toLowerCase();
  if (!customerEmail) return;

  // Set downloadExpiresAt 30 days from now for digital downloads
  const downloadExpiresAt = new Date();
  downloadExpiresAt.setDate(downloadExpiresAt.getDate() + 30);

  const updated = await prisma.order.updateMany({
    where: {
      customerEmail,
      status: "PENDING",
      paymentProvider: "razorpay",
    },
    data: {
      status: "PAID",
      paymentId: payment.id,
      paidAt: new Date(),
      downloadExpiresAt,
    },
  });

  // Fallback for direct Razorpay flows:
  // if no pending order was found, create the order from webhook notes.
  if (updated.count > 0) return;

  const publicationId = notes.publicationId;
  const productId = notes.productId;
  if (!publicationId || !productId) return;

  const product = await prisma.product.findFirst({
    where: {
      id: productId,
      publicationId,
      status: "LIVE",
    },
    select: {
      id: true,
      publicationId: true,
      currency: true,
    },
  });

  if (!product) return;

  await prisma.order.create({
    data: {
      publicationId: product.publicationId,
      productId: product.id,
      customerEmail,
      customerName: notes.customerName ?? null,
      amount: payment.amount,
      currency: payment.currency || product.currency || "INR",
      paymentProvider: "razorpay",
      paymentId: payment.id,
      status: "PAID",
      paidAt: new Date(),
      downloadExpiresAt,
    },
  });
}

/**
 * payment.failed — log the failure. No state change needed (order stays PENDING).
 */
async function handlePaymentFailed(payment: RazorpayPayment) {
  console.warn(
    `[webhook/razorpay] Payment failed: ${payment.id}, email: ${payment.email ?? "unknown"}, reason: ${payment.error_description ?? "unknown"}`,
  );
}

/**
 * subscription.activated — reader subscribed to a publication's paid tier.
 */
async function handleSubscriptionActivated(subscription: RazorpaySubscription) {
  // The Razorpay subscription notes should contain: { publicationId, subscriberEmail }
  const publicationId = subscription.notes?.publicationId;
  const email = subscription.notes?.subscriberEmail;
  if (!publicationId || !email) return;

  await prisma.subscriber.updateMany({
    where: {
      publicationId,
      email: email.toLowerCase(),
    },
    data: {
      subscriptionType: "PAID",
      stripeSubscriptionId: subscription.id, // reuse field for Razorpay sub ID
      status: "ACTIVE",
    },
  });
}

/**
 * subscription.charged — recurring payment succeeded. Keep subscriber ACTIVE.
 */
async function handleSubscriptionCharged(subscription: RazorpaySubscription) {
  await prisma.subscriber.updateMany({
    where: { stripeSubscriptionId: subscription.id },
    data: { status: "ACTIVE" },
  });
}

/**
 * subscription.cancelled — subscriber cancelled their paid subscription.
 */
async function handleSubscriptionCancelled(subscription: RazorpaySubscription) {
  await prisma.subscriber.updateMany({
    where: { stripeSubscriptionId: subscription.id },
    data: {
      subscriptionType: "FREE",
      status: "ACTIVE", // still subscribed, just no longer paid
      unsubscribedAt: new Date(),
    },
  });
}

/**
 * subscription.halted — two consecutive payment failures.
 * Keep subscriber record but flag for follow-up.
 */
async function handleSubscriptionHalted(subscription: RazorpaySubscription) {
  console.warn(
    `[webhook/razorpay] Subscription halted: ${subscription.id}`,
  );
  // Don't immediately revoke — give creator time to resolve
  await prisma.subscriber.updateMany({
    where: { stripeSubscriptionId: subscription.id },
    data: { status: "ACTIVE" }, // keep active; creator can decide
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// Timing-safe comparison (prevents timing attacks on HMAC verification)
// ═══════════════════════════════════════════════════════════════════════════════

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  // Node's crypto.timingSafeEqual
  const { timingSafeEqual: nodeTimingSafe } = require("crypto");
  return nodeTimingSafe(bufA, bufB);
}

// ═══════════════════════════════════════════════════════════════════════════════
// Razorpay webhook type definitions
// ═══════════════════════════════════════════════════════════════════════════════

interface RazorpayWebhookEvent {
  event: string;
  payload: {
    payment?: { entity: RazorpayPayment };
    subscription?: { entity: RazorpaySubscription };
  };
}

interface RazorpayPayment {
  id: string;
  amount: number;
  currency: string;
  status: string;
  email?: string;
  contact?: string;
  method?: string;
  error_code?: string;
  error_description?: string;
  notes?: {
    publicationId?: string;
    productId?: string;
    customerEmail?: string;
    customerName?: string;
    [key: string]: string | undefined;
  };
}

interface RazorpaySubscription {
  id: string;
  plan_id: string;
  status: string;
  current_start?: number;
  current_end?: number;
  notes?: Record<string, string>;
}
