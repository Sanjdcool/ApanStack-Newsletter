import type { SubscriptionTier } from "@prisma/client";

/**
 * Tier-based feature configuration.
 * Single source of truth for what each subscription tier can access.
 * Referenced by checkFeature() in lib/authz.ts and billing UI components.
 */
export const TIER_FEATURES = {
  FREE: {
    maxSubscribers: 500,
    maxCampaignsPerMonth: 2,
    maxContextualCards: 2,
    canUseDripSequences: false,
    canUseAI: false,
    canSellPaidContent: false,
    canUseCustomDomain: false,
    canUseReferrals: false,
  },
  PRO: {
    maxSubscribers: 10_000,
    maxCampaignsPerMonth: 30,
    maxContextualCards: 4,
    canUseDripSequences: true,
    canUseAI: true,
    canSellPaidContent: true,
    canUseCustomDomain: true,
    canUseReferrals: true,
  },
  BUSINESS: {
    maxSubscribers: Infinity,
    maxCampaignsPerMonth: Infinity,
    maxContextualCards: 4,
    canUseDripSequences: true,
    canUseAI: true,
    canSellPaidContent: true,
    canUseCustomDomain: true,
    canUseReferrals: true,
  },
} as const satisfies Record<SubscriptionTier, Record<string, number | boolean>>;

/** Boolean feature names that can be toggled per tier */
export type BooleanFeature = {
  [K in keyof (typeof TIER_FEATURES)["FREE"]]: (typeof TIER_FEATURES)["FREE"][K] extends boolean
    ? K
    : never;
}[keyof (typeof TIER_FEATURES)["FREE"]];

/** Numeric limit names (subscriber cap, campaign cap, etc.) */
export type NumericLimit = {
  [K in keyof (typeof TIER_FEATURES)["FREE"]]: (typeof TIER_FEATURES)["FREE"][K] extends number
    ? K
    : never;
}[keyof (typeof TIER_FEATURES)["FREE"]];

/** Returns the minimum tier required for a boolean feature */
export function minimumTierFor(feature: BooleanFeature): SubscriptionTier {
  if (TIER_FEATURES.FREE[feature]) return "FREE";
  if (TIER_FEATURES.PRO[feature]) return "PRO";
  return "BUSINESS";
}
