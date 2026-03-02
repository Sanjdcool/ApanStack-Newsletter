/**
 * B02 T2.1 - Subscription sync reconciliation
 *
 * Verifies the sync job fixes tier drift and reports processing errors.
 */

import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", async () => {
  const { testPrisma } = await import("@/tests/helpers/db");
  return { default: testPrisma };
});

const { mockSubscriptionsList } = vi.hoisted(() => ({
  mockSubscriptionsList: vi.fn(),
}));

vi.mock("@/lib/stripe", () => ({
  stripe: {
    subscriptions: {
      list: mockSubscriptionsList,
    },
  },
}));

import { syncSubscriptions } from "@/lib/jobs/sync-subscriptions";
import { cleanupDatabase, disconnectTestDb, testPrisma } from "@/tests/helpers/db";
import { createTestUser } from "@/tests/helpers/fixtures";

describe("B02 T2.1 - subscription sync job", () => {
  beforeAll(async () => {
    await cleanupDatabase();
  });

  afterEach(async () => {
    await cleanupDatabase();
    vi.resetAllMocks();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it("reconciles drifted tiers and records API errors", async () => {
    const userNeedsUpgrade = await testPrisma.user.create({
      data: createTestUser({
        subscriptionTier: "FREE",
        stripeCustomerId: "cus_sync_upgrade_001",
      }),
    });

    const userNeedsDowngrade = await testPrisma.user.create({
      data: createTestUser({
        subscriptionTier: "PRO",
        stripeCustomerId: "cus_sync_downgrade_001",
      }),
    });

    const userAlreadyCorrect = await testPrisma.user.create({
      data: createTestUser({
        subscriptionTier: "BUSINESS",
        stripeCustomerId: "cus_sync_ok_001",
      }),
    });

    await testPrisma.user.create({
      data: createTestUser({
        subscriptionTier: "FREE",
        stripeCustomerId: "cus_sync_error_001",
      }),
    });

    mockSubscriptionsList.mockImplementation(
      async ({ customer }: { customer: string }) => {
        if (customer === "cus_sync_upgrade_001") {
          return {
            data: [
              {
                items: {
                  data: [{ price: { id: "price_test_pro_y" } }],
                },
              },
            ],
          };
        }

        if (customer === "cus_sync_downgrade_001") {
          return { data: [] };
        }

        if (customer === "cus_sync_ok_001") {
          return {
            data: [
              {
                items: {
                  data: [{ price: { id: "price_test_biz_y" } }],
                },
              },
            ],
          };
        }

        if (customer === "cus_sync_error_001") {
          throw new Error("Stripe API unavailable");
        }

        return { data: [] };
      },
    );

    const result = await syncSubscriptions();

    expect(result.processed).toBe(4);
    expect(result.fixed).toBe(2);
    expect(result.errors).toBe(1);

    const upgraded = await testPrisma.user.findUnique({
      where: { id: userNeedsUpgrade.id },
      select: { subscriptionTier: true },
    });
    expect(upgraded?.subscriptionTier).toBe("PRO");

    const downgraded = await testPrisma.user.findUnique({
      where: { id: userNeedsDowngrade.id },
      select: { subscriptionTier: true },
    });
    expect(downgraded?.subscriptionTier).toBe("FREE");

    const unchanged = await testPrisma.user.findUnique({
      where: { id: userAlreadyCorrect.id },
      select: { subscriptionTier: true },
    });
    expect(unchanged?.subscriptionTier).toBe("BUSINESS");

    const detailsByCustomerId = new Map(
      result.details.map((detail) => [detail.stripeCustomerId, detail]),
    );

    expect(detailsByCustomerId.get("cus_sync_upgrade_001")?.action).toBe("upgraded");
    expect(detailsByCustomerId.get("cus_sync_downgrade_001")?.action).toBe("downgraded");
    expect(detailsByCustomerId.get("cus_sync_ok_001")?.action).toBe("no_change");
    expect(detailsByCustomerId.get("cus_sync_error_001")?.action).toBe("error");
  });
});

