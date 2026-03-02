import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import prisma from "@/lib/prisma";
import type Stripe from "stripe";
import { notifyPaymentSuccess } from "@/lib/notifications";

// ---------------------------------------------------------------------------
// POST /api/webhooks/stripe
//
// Handles the full Stripe subscription lifecycle:
//   checkout.session.completed — new subscription or one-time purchase
//   invoice.paid              — recurring payment succeeded
//   invoice.payment_failed    — recurring payment failed
//   customer.subscription.updated — plan change (upgrade/downgrade)
//   customer.subscription.deleted — cancellation
// ---------------------------------------------------------------------------

const WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(req: Request) {
  if (!WEBHOOK_SECRET) {
    console.error("[webhook/stripe] STRIPE_WEBHOOK_SECRET not configured");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  // ── 1. Verify signature ────────────────────────────────────────────────
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, WEBHOOK_SECRET);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[webhook/stripe] Signature verification failed:", message);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  // ── 2. Idempotency — skip already-processed events ─────────────────────
  const existing = await prisma.webhookEvent.findUnique({
    where: { externalEventId: event.id },
  });
  if (existing) {
    return NextResponse.json({ received: true }); // already processed
  }

  // ── 3. Route event to handler ──────────────────────────────────────────
  let error: string | undefined;
  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case "invoice.paid":
        await handleInvoicePaid(event.data.object as Stripe.Invoice);
        break;

      case "invoice.payment_failed":
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      case "customer.subscription.updated":
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      default:
        // Not an event we handle — acknowledge silently
        break;
    }
  } catch (err) {
    error = err instanceof Error ? err.message : "Handler failed";
    console.error(`[webhook/stripe] Error processing ${event.type}:`, error);
  }

  // ── 4. Log event for auditing ──────────────────────────────────────────
  await prisma.webhookEvent.create({
    data: {
      provider: "stripe",
      externalEventId: event.id,
      type: event.type,
      payload: event.data.object as object,
      error,
    },
  });

  // Always return 200 so Stripe doesn't retry on handler errors
  // (the error is captured in webhookEvent.error for manual triage)
  return NextResponse.json({ received: true });
}

// ═══════════════════════════════════════════════════════════════════════════════
// Event handlers
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * checkout.session.completed
 *
 * Fired after a successful Checkout Session.
 * - mode=subscription + metadata.upgradeToType=PAID → reader paid newsletter upgrade
 * - mode=subscription                               → creator upgrading plan (FREE→PRO, PRO→BUSINESS)
 * - mode=payment                                    → reader buying a digital product (one-time)
 */
async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const customerId = session.customer as string | null;
  const subscriptionId = session.subscription as string | null;
  const metadata = session.metadata ?? {};
  const subscriberId = metadata.subscriberId;
  const publicationId = metadata.publicationId;
  const isReaderPaidUpgrade = session.mode === "subscription" && metadata.upgradeToType === "PAID";

  if (isReaderPaidUpgrade) {
    if (!subscriberId || !subscriptionId) return;

    const subscriber = await prisma.subscriber.findFirst({
      where: {
        id: subscriberId,
        ...(publicationId ? { publicationId } : {}),
      },
      select: {
        email: true,
        publication: {
          select: {
            userId: true,
          },
        },
      },
    });

    await prisma.subscriber.updateMany({
      where: {
        id: subscriberId,
        ...(publicationId ? { publicationId } : {}),
      },
      data: {
        subscriptionType: "PAID",
        status: "ACTIVE",
        stripeSubscriptionId: subscriptionId,
        unsubscribedAt: null,
      },
    });

    if (subscriber?.publication?.userId) {
      await notifyPaymentSuccess(subscriber.publication.userId, {
        payerEmail: subscriber.email,
        amountCents: session.amount_total ?? null,
        currency: session.currency ?? null,
        context: "a paid subscription",
      });
    }
  } else if (session.mode === "subscription") {
    // subscription upgrades always have a customer ID
    if (!customerId) return;
    // ── Creator subscription upgrade ──
    if (!subscriptionId) return;

    // Resolve the tier from the Stripe price ID in the line items
    const tier = await resolveTierFromSubscription(subscriptionId);

    await prisma.user.updateMany({
      where: { stripeCustomerId: customerId },
      data: { subscriptionTier: tier },
    });
  } else if (session.mode === "payment") {
    const paymentIntentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id;
    const orderId = metadata.orderId;

    const downloadExpiresAt = new Date();
    downloadExpiresAt.setDate(downloadExpiresAt.getDate() + 30);

    if (orderId) {
      const pendingOrder = await prisma.order.findFirst({
        where: {
          id: orderId,
          status: "PENDING",
          paymentProvider: "stripe",
        },
        select: {
          id: true,
          discountId: true,
          publicationId: true,
          amount: true,
          currency: true,
          customerEmail: true,
        },
      });

      if (!pendingOrder) return;

      await prisma.$transaction(async (tx) => {
        await tx.order.update({
          where: { id: pendingOrder.id },
          data: {
            status: "PAID",
            paymentId: paymentIntentId ?? null,
            paidAt: new Date(),
            downloadExpiresAt,
          },
        });

        if (pendingOrder.discountId) {
          await tx.discount.updateMany({
            where: { id: pendingOrder.discountId },
            data: {
              usedCount: { increment: 1 },
            },
          });
        }
      });

      const publication = await prisma.publication.findUnique({
        where: { id: pendingOrder.publicationId },
        select: { userId: true },
      });

      if (publication?.userId) {
        await notifyPaymentSuccess(publication.userId, {
          payerEmail: pendingOrder.customerEmail,
          amountCents: pendingOrder.amount,
          currency: pendingOrder.currency,
          context: "a product purchase",
        });
      }
      return;
    }

    // Backward compatibility for older checkout sessions without metadata.orderId.
    if (session.customer_details?.email) {
      await prisma.order.updateMany({
        where: {
          customerEmail: session.customer_details.email,
          status: "PENDING",
          paymentProvider: "stripe",
        },
        data: {
          status: "PAID",
          paymentId: paymentIntentId ?? null,
          paidAt: new Date(),
          downloadExpiresAt,
        },
      });
    }
  }
}

/**
 * invoice.paid
 *
 * Recurring subscription payment succeeded. Keep tier active and update
 * the reader's Subscriber record if this is a publication subscription.
 */
async function handleInvoicePaid(invoice: Stripe.Invoice) {
  const customerId = invoice.customer as string | null;
  const subscriptionId = invoice.subscription as string | null;
  if (!customerId || !subscriptionId) return;

  // Ensure the creator's tier is current
  const tier = await resolveTierFromSubscription(subscriptionId);
  await prisma.user.updateMany({
    where: { stripeCustomerId: customerId },
    data: { subscriptionTier: tier },
  });

  // If a Subscriber record is linked by stripeSubscriptionId, mark ACTIVE
  await prisma.subscriber.updateMany({
    where: { stripeSubscriptionId: subscriptionId },
    data: { status: "ACTIVE" },
  });
}

/**
 * invoice.payment_failed
 *
 * Card declined / payment method expired. Flag the subscription as past-due.
 * Stripe will retry per its retry schedule; we downgrade on final deletion.
 */
async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  const subscriptionId = invoice.subscription as string | null;
  if (!subscriptionId) return;

  // Mark subscriber record so the UI can surface a "payment issue" banner
  await prisma.subscriber.updateMany({
    where: { stripeSubscriptionId: subscriptionId },
    data: { status: "ACTIVE" }, // keep ACTIVE; Stripe handles retry
  });

  // Optionally log for creator notification (notifications system is stubbed)
  console.warn(
    `[webhook/stripe] Payment failed for subscription ${subscriptionId}`,
  );
}

/**
 * customer.subscription.updated
 *
 * Plan change: upgrade PRO→BUSINESS, downgrade BUSINESS→PRO, or trial ending.
 */
async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string | null;
  if (!customerId) return;

  const tier = tierFromPriceId(
    subscription.items.data[0]?.price?.id ?? "",
  );

  await prisma.user.updateMany({
    where: { stripeCustomerId: customerId },
    data: { subscriptionTier: tier },
  });
}

/**
 * customer.subscription.deleted
 *
 * Subscription fully cancelled (end of billing period or immediate).
 * Downgrade the creator to FREE and downgrade reader paid subscriptions to FREE.
 */
async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string | null;
  const subscriptionId = subscription.id;
  if (!customerId) return;

  // Downgrade creator
  await prisma.user.updateMany({
    where: { stripeCustomerId: customerId },
    data: { subscriptionTier: "FREE" },
  });

  // Downgrade reader paid subscription (if any) to FREE while keeping newsletter subscription ACTIVE.
  if (subscriptionId) {
    await prisma.subscriber.updateMany({
      where: { stripeSubscriptionId: subscriptionId },
      data: {
        subscriptionType: "FREE",
        status: "ACTIVE",
        stripeSubscriptionId: null,
        unsubscribedAt: null,
      },
    });
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════════════════════════════

/** Map a Stripe price ID to our SubscriptionTier enum. */
function tierFromPriceId(priceId: string): "FREE" | "PRO" | "BUSINESS" {
  const proIds = [
    process.env.STRIPE_PRO_MONTHLY_PRICE_ID,
    process.env.STRIPE_PRO_YEARLY_PRICE_ID,
  ];
  const businessIds = [
    process.env.STRIPE_BUSINESS_MONTHLY_PRICE_ID,
    process.env.STRIPE_BUSINESS_YEARLY_PRICE_ID,
  ];

  if (proIds.includes(priceId)) return "PRO";
  if (businessIds.includes(priceId)) return "BUSINESS";
  return "FREE"; // unknown price defaults to FREE (safe fallback)
}

/** Fetch the Stripe subscription to extract the price ID, then map to tier. */
async function resolveTierFromSubscription(
  subscriptionId: string,
): Promise<"FREE" | "PRO" | "BUSINESS"> {
  try {
    const sub = await stripe.subscriptions.retrieve(subscriptionId);
    const priceId = sub.items.data[0]?.price?.id ?? "";
    return tierFromPriceId(priceId);
  } catch {
    console.error(
      `[webhook/stripe] Failed to retrieve subscription ${subscriptionId}`,
    );
    return "FREE";
  }
}
