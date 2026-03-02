import { describe, it, expect } from "vitest";
import {
  publicUserSelect,
  publicSubscriberSelect,
  publicPublicationSelect,
  publicCampaignSelect,
  publicProductSelect,
} from "@/lib/selects";

const SENSITIVE_FIELDS = [
  "password",
  "passwordHash",
  "stripeCustomerId",
  "stripeAccountId",
  "stripePriceId",
  "stripeProductId",
  "verificationToken",
  "unsubscribeToken",
  "verificationExpiry",
  "apiKey",
  "secret",
  "token",
];

function hasSensitiveField(select: Record<string, unknown>): string | null {
  for (const field of SENSITIVE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(select, field)) {
      return field;
    }
  }
  return null;
}

describe("publicUserSelect — no sensitive fields", () => {
  it("does not expose password", () => {
    expect(hasSensitiveField(publicUserSelect)).toBeNull();
  });

  it("exposes only safe fields: id, name, image", () => {
    const keys = Object.keys(publicUserSelect);
    expect(keys).toEqual(expect.arrayContaining(["id", "name", "image"]));
    expect(keys).not.toContain("email");
    expect(keys).not.toContain("stripeCustomerId");
  });
});

describe("publicSubscriberSelect — no sensitive fields", () => {
  it("does not expose verification or unsubscribe tokens", () => {
    expect(hasSensitiveField(publicSubscriberSelect)).toBeNull();
    expect(Object.keys(publicSubscriberSelect)).not.toContain("verificationToken");
    expect(Object.keys(publicSubscriberSelect)).not.toContain("unsubscribeToken");
  });

  it("exposes safe subscriber fields", () => {
    expect(Object.keys(publicSubscriberSelect)).toContain("email");
    expect(Object.keys(publicSubscriberSelect)).toContain("status");
  });
});

describe("publicPublicationSelect — no sensitive fields", () => {
  it("does not expose stripe internal fields", () => {
    expect(Object.keys(publicPublicationSelect)).not.toContain("stripeAccountId");
    expect(Object.keys(publicPublicationSelect)).not.toContain("stripeConnected");
  });

  it("exposes public branding fields", () => {
    const keys = Object.keys(publicPublicationSelect);
    expect(keys).toContain("name");
    expect(keys).toContain("slug");
    expect(keys).toContain("logo");
  });
});

describe("publicCampaignSelect — no sensitive fields", () => {
  it("exposes only analytics-safe campaign fields", () => {
    const keys = Object.keys(publicCampaignSelect);
    expect(keys).toContain("subjectLine");
    expect(keys).toContain("status");
    expect(keys).toContain("totalSent");
    expect(hasSensitiveField(publicCampaignSelect)).toBeNull();
  });
});

describe("publicProductSelect — no sensitive fields", () => {
  it("does not expose Stripe price/product IDs", () => {
    const keys = Object.keys(publicProductSelect);
    expect(keys).not.toContain("stripePriceId");
    expect(keys).not.toContain("stripeProductId");
    expect(keys).not.toContain("fileKey"); // R2 key must never be public
  });

  it("exposes public buyer-facing fields", () => {
    const keys = Object.keys(publicProductSelect);
    expect(keys).toContain("name");
    expect(keys).toContain("price");
    expect(keys).toContain("type");
  });
});
