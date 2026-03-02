import { describe, it, expect } from "vitest";
import { TIER_FEATURES, minimumTierFor } from "@/lib/features";

describe("TIER_FEATURES config", () => {
  it("FREE tier has maxSubscribers = 500", () => {
    expect(TIER_FEATURES.FREE.maxSubscribers).toBe(500);
  });

  it("PRO tier has maxSubscribers = 10_000", () => {
    expect(TIER_FEATURES.PRO.maxSubscribers).toBe(10_000);
  });

  it("BUSINESS tier has maxSubscribers = Infinity", () => {
    expect(TIER_FEATURES.BUSINESS.maxSubscribers).toBe(Infinity);
  });

  it("FREE tier: all boolean features are false", () => {
    expect(TIER_FEATURES.FREE.canUseDripSequences).toBe(false);
    expect(TIER_FEATURES.FREE.canUseAI).toBe(false);
    expect(TIER_FEATURES.FREE.canSellPaidContent).toBe(false);
    expect(TIER_FEATURES.FREE.canUseCustomDomain).toBe(false);
    expect(TIER_FEATURES.FREE.canUseReferrals).toBe(false);
  });

  it("PRO tier: all boolean features are true", () => {
    expect(TIER_FEATURES.PRO.canUseDripSequences).toBe(true);
    expect(TIER_FEATURES.PRO.canUseAI).toBe(true);
    expect(TIER_FEATURES.PRO.canSellPaidContent).toBe(true);
    expect(TIER_FEATURES.PRO.canUseCustomDomain).toBe(true);
    expect(TIER_FEATURES.PRO.canUseReferrals).toBe(true);
  });

  it("BUSINESS tier: all boolean features are true", () => {
    expect(TIER_FEATURES.BUSINESS.canUseDripSequences).toBe(true);
    expect(TIER_FEATURES.BUSINESS.canUseAI).toBe(true);
    expect(TIER_FEATURES.BUSINESS.canSellPaidContent).toBe(true);
    expect(TIER_FEATURES.BUSINESS.canUseCustomDomain).toBe(true);
    expect(TIER_FEATURES.BUSINESS.canUseReferrals).toBe(true);
  });

  it("FREE maxCampaignsPerMonth is less than PRO", () => {
    expect(TIER_FEATURES.FREE.maxCampaignsPerMonth).toBeLessThan(
      TIER_FEATURES.PRO.maxCampaignsPerMonth,
    );
  });
});

describe("minimumTierFor()", () => {
  it("returns FREE for a feature available to FREE tier (would be none — all are PRO+)", () => {
    // No boolean feature is available on FREE; all require at least PRO
    const result = minimumTierFor("canUseAI");
    expect(result).toBe("PRO");
  });

  it("returns PRO for canUseDripSequences", () => {
    expect(minimumTierFor("canUseDripSequences")).toBe("PRO");
  });

  it("returns PRO for canSellPaidContent", () => {
    expect(minimumTierFor("canSellPaidContent")).toBe("PRO");
  });

  it("returns PRO for canUseCustomDomain", () => {
    expect(minimumTierFor("canUseCustomDomain")).toBe("PRO");
  });

  it("returns PRO for canUseReferrals", () => {
    expect(minimumTierFor("canUseReferrals")).toBe("PRO");
  });

  it("all boolean features require at least PRO", () => {
    const allBooleanFeatures = [
      "canUseDripSequences",
      "canUseAI",
      "canSellPaidContent",
      "canUseCustomDomain",
      "canUseReferrals",
    ] as const;

    for (const feature of allBooleanFeatures) {
      const tier = minimumTierFor(feature);
      expect(["PRO", "BUSINESS"]).toContain(tier);
    }
  });
});
