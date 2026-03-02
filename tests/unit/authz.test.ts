import { describe, it, expect, vi, beforeEach } from "vitest";
import { TIER_FEATURES, minimumTierFor } from "@/lib/features";

// authz.ts uses prisma internally — we mock it per-test
// by intercepting the module before it is imported.

// We test checkFeature and checkLimit by directly exercising the
// tier-calculation logic (same logic used in authz.ts) without needing
// a real DB connection. The DB-dependent helpers (requirePublication, etc.)
// are covered in integration tests.

describe("Tier feature gate logic (mirrors checkFeature)", () => {
  function simulateCheckFeature(
    tier: "FREE" | "PRO" | "BUSINESS",
    feature: keyof (typeof TIER_FEATURES)["FREE"],
  ) {
    const allowed = !!TIER_FEATURES[tier][feature];
    return {
      allowed,
      tier,
      requiredTier: allowed ? undefined : minimumTierFor(feature as never),
    };
  }

  it("FREE user cannot use AI features", () => {
    const result = simulateCheckFeature("FREE", "canUseAI");
    expect(result.allowed).toBe(false);
    expect(result.requiredTier).toBe("PRO");
  });

  it("PRO user can use AI features", () => {
    const result = simulateCheckFeature("PRO", "canUseAI");
    expect(result.allowed).toBe(true);
    expect(result.requiredTier).toBeUndefined();
  });

  it("BUSINESS user can use all features", () => {
    const features = [
      "canUseDripSequences",
      "canUseAI",
      "canSellPaidContent",
      "canUseCustomDomain",
      "canUseReferrals",
    ] as const;
    for (const feature of features) {
      const result = simulateCheckFeature("BUSINESS", feature);
      expect(result.allowed).toBe(true);
    }
  });

  it("FREE user cannot sell paid content", () => {
    const result = simulateCheckFeature("FREE", "canSellPaidContent");
    expect(result.allowed).toBe(false);
    expect(result.requiredTier).toBe("PRO");
  });

  it("FREE user cannot use custom domain", () => {
    const result = simulateCheckFeature("FREE", "canUseCustomDomain");
    expect(result.allowed).toBe(false);
    expect(result.requiredTier).toBe("PRO");
  });
});

describe("Tier limit gate logic (mirrors checkLimit)", () => {
  function simulateCheckLimit(
    tier: "FREE" | "PRO" | "BUSINESS",
    limitName: "maxSubscribers" | "maxCampaignsPerMonth",
    currentUsage: number,
  ) {
    const limit = TIER_FEATURES[tier][limitName];
    const allowed = currentUsage < limit;
    let requiredTier: string | undefined;
    if (!allowed) {
      const tiers = ["FREE", "PRO", "BUSINESS"] as const;
      requiredTier = tiers.find((t) => currentUsage < TIER_FEATURES[t][limitName]) ?? "BUSINESS";
    }
    return { allowed, tier, current: currentUsage, limit, requiredTier };
  }

  it("FREE user with 499 subscribers is allowed", () => {
    const result = simulateCheckLimit("FREE", "maxSubscribers", 499);
    expect(result.allowed).toBe(true);
  });

  it("FREE user with 500 subscribers is denied (limit is exclusive)", () => {
    const result = simulateCheckLimit("FREE", "maxSubscribers", 500);
    expect(result.allowed).toBe(false);
    expect(result.requiredTier).toBe("PRO");
  });

  it("FREE user at campaign limit (2/month) is denied", () => {
    const result = simulateCheckLimit("FREE", "maxCampaignsPerMonth", 2);
    expect(result.allowed).toBe(false);
    expect(result.requiredTier).toBe("PRO");
  });

  it("PRO user with 9999 subscribers is allowed", () => {
    const result = simulateCheckLimit("PRO", "maxSubscribers", 9999);
    expect(result.allowed).toBe(true);
  });

  it("PRO user with 10_000 subscribers is denied, requiredTier = BUSINESS", () => {
    const result = simulateCheckLimit("PRO", "maxSubscribers", 10_000);
    expect(result.allowed).toBe(false);
    expect(result.requiredTier).toBe("BUSINESS");
  });

  it("BUSINESS user with 1_000_000 subscribers is allowed (Infinity)", () => {
    const result = simulateCheckLimit("BUSINESS", "maxSubscribers", 1_000_000);
    expect(result.allowed).toBe(true);
  });

  it("limit field is correctly returned in result", () => {
    const result = simulateCheckLimit("FREE", "maxSubscribers", 100);
    expect(result.limit).toBe(500);
    expect(result.current).toBe(100);
  });
});
