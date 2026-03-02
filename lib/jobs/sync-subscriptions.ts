/**
 * Subscription Status Sync Job
 *
 * Fallback for missed webhooks. Queries every Stripe customer in our DB,
 * compares their Stripe subscription status against what's stored, and
 * reconciles any drift.
 *
 * Called by:
 *  - sync-subscriptions-worker.ts (BullMQ repeating job, every 6 hours)
 *  - POST /api/admin/sync-subscriptions (manual trigger)
 */

import prisma from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import type { SubscriptionTier } from "@prisma/client";

export interface SyncResult {
  processed: number;
  fixed: number;
  errors: number;
  details: SyncDetail[];
}

interface SyncDetail {
  userId: string;
  stripeCustomerId: string;
  oldTier: SubscriptionTier;
  newTier: SubscriptionTier | null; // null = no change
  action: "upgraded" | "downgraded" | "no_change" | "error";
  error?: string;
}

// ---------------------------------------------------------------------------
// Tier resolution helpers (mirrors stripe webhook handler)
// ---------------------------------------------------------------------------

const PRO_PRICE_IDS = new Set(
  [
    process.env.STRIPE_PRO_MONTHLY_PRICE_ID,
    process.env.STRIPE_PRO_YEARLY_PRICE_ID,
    // Backward-compatible fallback for older env naming.
    process.env.STRIPE_PRO_ANNUAL_PRICE_ID,
  ].filter((value): value is string => Boolean(value)),
);

const BUSINESS_PRICE_IDS = new Set(
  [
    process.env.STRIPE_BUSINESS_MONTHLY_PRICE_ID,
    process.env.STRIPE_BUSINESS_YEARLY_PRICE_ID,
    // Backward-compatible fallback for older env naming.
    process.env.STRIPE_BUSINESS_ANNUAL_PRICE_ID,
  ].filter((value): value is string => Boolean(value)),
);

function tierFromPriceId(priceId: string): SubscriptionTier {
  if (BUSINESS_PRICE_IDS.has(priceId)) return "BUSINESS";
  if (PRO_PRICE_IDS.has(priceId)) return "PRO";
  return "FREE";
}

async function resolveActiveTier(customerId: string): Promise<SubscriptionTier> {
  const subscriptions = await stripe.subscriptions.list({
    customer: customerId,
    status: "active",
    limit: 5,
  });

  if (subscriptions.data.length === 0) return "FREE";

  // Take highest tier if multiple active subscriptions exist
  let highestTier: SubscriptionTier = "FREE";
  for (const sub of subscriptions.data) {
    for (const item of sub.items.data) {
      const tier = tierFromPriceId(item.price.id);
      if (tier === "BUSINESS") return "BUSINESS";
      if (tier === "PRO" && highestTier === "FREE") highestTier = "PRO";
    }
  }
  return highestTier;
}

// ---------------------------------------------------------------------------
// Main sync function
// ---------------------------------------------------------------------------

export async function syncSubscriptions(): Promise<SyncResult> {
  console.log("[sync-subscriptions] Starting subscription sync...");

  const users = await prisma.user.findMany({
    where: { stripeCustomerId: { not: null } },
    select: { id: true, stripeCustomerId: true, subscriptionTier: true },
  });

  const result: SyncResult = {
    processed: users.length,
    fixed: 0,
    errors: 0,
    details: [],
  };

  for (const user of users) {
    const customerId = user.stripeCustomerId!;
    const detail: SyncDetail = {
      userId: user.id,
      stripeCustomerId: customerId,
      oldTier: user.subscriptionTier,
      newTier: null,
      action: "no_change",
    };

    try {
      const correctTier = await resolveActiveTier(customerId);

      if (correctTier !== user.subscriptionTier) {
        await prisma.user.update({
          where: { id: user.id },
          data: { subscriptionTier: correctTier },
        });

        const tierOrder: Record<SubscriptionTier, number> = { FREE: 0, PRO: 1, BUSINESS: 2 };
        detail.newTier = correctTier;
        detail.action =
          tierOrder[correctTier] > tierOrder[user.subscriptionTier]
            ? "upgraded"
            : "downgraded";
        result.fixed++;

        console.log(
          `[sync-subscriptions] Fixed user ${user.id}: ${user.subscriptionTier} → ${correctTier}`,
        );
      }
    } catch (err) {
      detail.action = "error";
      detail.error = err instanceof Error ? err.message : "Unknown error";
      result.errors++;
      console.error(
        `[sync-subscriptions] Error processing user ${user.id}:`,
        detail.error,
      );
    }

    result.details.push(detail);
  }

  console.log(
    `[sync-subscriptions] Done. Processed: ${result.processed}, Fixed: ${result.fixed}, Errors: ${result.errors}`,
  );
  return result;
}
