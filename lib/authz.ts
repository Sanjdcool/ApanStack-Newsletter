import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import type { SubscriptionTier } from "@prisma/client";
import {
  TIER_FEATURES,
  minimumTierFor,
  type BooleanFeature,
  type NumericLimit,
} from "@/lib/features";

/**
 * Authorization helpers — ownership verification for IDOR prevention.
 * Each helper returns the verified resource or throws a 403 NextResponse.
 */

export async function requirePublication(userId: string, publicationId: string) {
  const publication = await prisma.publication.findFirst({
    where: { id: publicationId, userId },
    select: { id: true, name: true, userId: true },
  });
  if (!publication) {
    throw NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return publication;
}

export async function canAccessCampaign(userId: string, campaignId: string) {
  const campaign = await prisma.emailCampaign.findFirst({
    where: { id: campaignId, publication: { userId } },
    select: { id: true, publicationId: true },
  });
  if (!campaign) {
    throw NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return campaign;
}

export async function canAccessPublication(userId: string, publicationId: string) {
  return requirePublication(userId, publicationId);
}

export async function canAccessPost(userId: string, postId: string) {
  const post = await prisma.post.findFirst({
    where: { id: postId, publication: { userId } },
    select: { id: true, publicationId: true },
  });
  if (!post) {
    throw NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return post;
}

export async function canAccessSubscriber(userId: string, subscriberId: string) {
  const subscriber = await prisma.subscriber.findFirst({
    where: { id: subscriberId, publication: { userId } },
    select: { id: true, publicationId: true },
  });
  if (!subscriber) {
    throw NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return subscriber;
}

export async function canAccessProduct(userId: string, productId: string) {
  const product = await prisma.product.findFirst({
    where: { id: productId, publication: { userId } },
    select: { id: true, publicationId: true },
  });
  if (!product) {
    throw NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return product;
}

export async function canEditCard(userId: string, cardId: string) {
  const card = await prisma.contextualCard.findFirst({
    where: { id: cardId, userId },
    select: { id: true, userId: true },
  });
  if (!card) {
    throw NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return card;
}

/**
 * Get the user's publication (first one) or throw 404.
 * Common pattern used across many routes.
 */
export async function getUserPublication(userId: string) {
  const publication = await prisma.publication.findFirst({
    where: { userId },
    select: { id: true, name: true, userId: true },
  });
  if (!publication) {
    throw NextResponse.json({ error: "Publication not found" }, { status: 404 });
  }
  return publication;
}

// ---------------------------------------------------------------------------
// Subscription tier enforcement
// ---------------------------------------------------------------------------

interface FeatureCheckResult {
  allowed: boolean;
  tier: SubscriptionTier;
  requiredTier?: SubscriptionTier;
}

/**
 * Check whether a user's subscription tier grants access to a boolean feature.
 * Returns `{ allowed, tier, requiredTier }`. Does NOT throw — callers decide
 * how to surface the restriction (API 403 vs. UI paywall).
 */
export async function checkFeature(
  userId: string,
  feature: BooleanFeature,
): Promise<FeatureCheckResult> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { subscriptionTier: true },
  });

  const tier: SubscriptionTier = user?.subscriptionTier ?? "FREE";
  const allowed = !!TIER_FEATURES[tier][feature];

  return {
    allowed,
    tier,
    ...(!allowed && { requiredTier: minimumTierFor(feature) }),
  };
}

interface LimitCheckResult {
  allowed: boolean;
  tier: SubscriptionTier;
  current: number;
  limit: number;
  requiredTier?: SubscriptionTier;
}

/**
 * Check a numeric limit (e.g. maxSubscribers, maxCampaignsPerMonth).
 * `currentUsage` is the caller-supplied count (subscribers, campaigns sent, etc.).
 */
export async function checkLimit(
  userId: string,
  limitName: NumericLimit,
  currentUsage: number,
): Promise<LimitCheckResult> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { subscriptionTier: true },
  });

  const tier: SubscriptionTier = user?.subscriptionTier ?? "FREE";
  const limit = TIER_FEATURES[tier][limitName];
  const allowed = currentUsage < limit;

  // Find the cheapest tier that would allow this usage
  let requiredTier: SubscriptionTier | undefined;
  if (!allowed) {
    const tiers: SubscriptionTier[] = ["FREE", "PRO", "BUSINESS"];
    requiredTier = tiers.find((t) => currentUsage < TIER_FEATURES[t][limitName]) ?? "BUSINESS";
  }

  return { allowed, tier, current: currentUsage, limit, ...(!allowed && { requiredTier }) };
}

/**
 * Convenience: throw a structured 403 NextResponse when a feature/limit check fails.
 * Use inside API route handlers after calling checkFeature / checkLimit.
 */
export function denyUpgradeRequired(
  feature: string,
  currentTier: SubscriptionTier,
  requiredTier: SubscriptionTier,
): never {
  throw NextResponse.json(
    {
      error: "upgrade_required",
      feature,
      currentTier,
      requiredTier,
    },
    { status: 403 },
  );
}
