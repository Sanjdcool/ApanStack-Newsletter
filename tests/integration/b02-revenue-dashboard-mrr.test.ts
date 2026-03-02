/**
 * B02 T2.2 - Revenue dashboard MRR verification
 *
 * Verifies /api/monetize/revenue returns correct:
 *  - totalRevenue
 *  - mrr (subscription paid orders in last 30 days)
 *  - activeSubscribers
 *  - revenueByType
 *  - monthlyRevenue window shape
 */

import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", async () => {
  const { testPrisma } = await import("@/tests/helpers/db");
  return { default: testPrisma };
});

import { GET } from "@/app/api/monetize/revenue/route";
import { clearSession, mockSession } from "@/tests/helpers/auth";
import { cleanupDatabase, disconnectTestDb, testPrisma } from "@/tests/helpers/db";
import {
  createTestOrder,
  createTestProduct,
  createTestPublication,
  createTestSubscriber,
  createTestUser,
} from "@/tests/helpers/fixtures";

function buildRevenueRequest(publicationId?: string) {
  const base = "http://localhost:3000/api/monetize/revenue";
  const url = publicationId
    ? `${base}?publicationId=${encodeURIComponent(publicationId)}`
    : base;
  return new Request(url, { method: "GET" });
}

function daysAgo(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

describe("B02 T2.2 - revenue dashboard API", () => {
  beforeAll(async () => {
    await cleanupDatabase();
  });

  afterEach(async () => {
    await cleanupDatabase();
    clearSession();
    vi.resetAllMocks();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  it("returns 401 when unauthenticated", async () => {
    clearSession();
    const res = await GET(buildRevenueRequest("pub_123"));
    expect(res.status).toBe(401);
  });

  it("returns 400 when publicationId is missing", async () => {
    const owner = await testPrisma.user.create({ data: createTestUser() });
    mockSession({ userId: owner.id, email: owner.email });

    const res = await GET(buildRevenueRequest());
    expect(res.status).toBe(400);
  });

  it("returns 403 when session user does not own the publication", async () => {
    const owner = await testPrisma.user.create({ data: createTestUser() });
    const outsider = await testPrisma.user.create({ data: createTestUser() });
    const publication = await testPrisma.publication.create({
      data: createTestPublication(owner.id),
    });

    mockSession({ userId: outsider.id, email: outsider.email });

    const res = await GET(buildRevenueRequest(publication.id));
    expect(res.status).toBe(403);
  });

  it("returns correct MRR and revenue aggregates for mixed test payment data", async () => {
    const owner = await testPrisma.user.create({ data: createTestUser() });
    const publication = await testPrisma.publication.create({
      data: createTestPublication(owner.id),
    });

    mockSession({ userId: owner.id, email: owner.email });

    const subscriptionProduct = await testPrisma.product.create({
      data: createTestProduct(publication.id, {
        type: "SUBSCRIPTION",
        status: "LIVE",
        price: 1500,
      }),
    });

    const oneTimeProduct = await testPrisma.product.create({
      data: createTestProduct(publication.id, {
        type: "ONE_TIME",
        status: "LIVE",
        price: 3000,
      }),
    });

    const downloadProduct = await testPrisma.product.create({
      data: createTestProduct(publication.id, {
        type: "DIGITAL_DOWNLOAD",
        status: "LIVE",
        price: 5000,
      }),
    });

    // Active paid + non-paid subscribers for activeSubscribers metric.
    await testPrisma.subscriber.create({
      data: createTestSubscriber(publication.id, {
        status: "ACTIVE",
        subscriptionType: "PAID",
      }),
    });
    await testPrisma.subscriber.create({
      data: createTestSubscriber(publication.id, {
        status: "ACTIVE",
        subscriptionType: "PAID",
      }),
    });
    await testPrisma.subscriber.create({
      data: createTestSubscriber(publication.id, {
        status: "ACTIVE",
        subscriptionType: "FREE",
      }),
    });
    await testPrisma.subscriber.create({
      data: createTestSubscriber(publication.id, {
        status: "UNSUBSCRIBED",
        subscriptionType: "PAID",
      }),
    });

    // Subscription PAID orders:
    // - 2 recent (count toward MRR)
    // - 1 older than 30 days (excluded from MRR, included in total)
    await testPrisma.order.create({
      data: createTestOrder(publication.id, subscriptionProduct.id, {
        amount: 1500,
        status: "PAID",
        paidAt: daysAgo(10),
      }),
    });
    await testPrisma.order.create({
      data: createTestOrder(publication.id, subscriptionProduct.id, {
        amount: 1500,
        status: "PAID",
        paidAt: daysAgo(20),
      }),
    });
    await testPrisma.order.create({
      data: createTestOrder(publication.id, subscriptionProduct.id, {
        amount: 1500,
        status: "PAID",
        paidAt: daysAgo(40),
      }),
    });

    // Other paid monetization orders (included in total + revenueByType)
    await testPrisma.order.create({
      data: createTestOrder(publication.id, oneTimeProduct.id, {
        amount: 3000,
        status: "PAID",
        paidAt: daysAgo(5),
      }),
    });
    await testPrisma.order.create({
      data: createTestOrder(publication.id, downloadProduct.id, {
        amount: 5000,
        status: "PAID",
        paidAt: daysAgo(2),
      }),
    });

    // Old but paid order (included in total, excluded from 12-month chart)
    await testPrisma.order.create({
      data: createTestOrder(publication.id, oneTimeProduct.id, {
        amount: 1000,
        status: "PAID",
        paidAt: daysAgo(400),
      }),
    });

    // Pending order should not affect metrics.
    await testPrisma.order.create({
      data: createTestOrder(publication.id, subscriptionProduct.id, {
        amount: 1500,
        status: "PENDING",
        paidAt: null,
      }),
    });

    const res = await GET(buildRevenueRequest(publication.id));
    expect(res.status).toBe(200);

    const body = (await res.json()) as {
      totalRevenue: number;
      mrr: number;
      activeSubscribers: number;
      revenueByType: Record<string, number>;
      monthlyRevenue: { month: string; revenue: number }[];
    };

    // Total paid revenue: 1500 + 1500 + 1500 + 3000 + 5000 + 1000 = 13500
    expect(body.totalRevenue).toBe(13500);

    // MRR (current implementation): subscription paid orders in last 30 days
    // => 1500 + 1500 = 3000
    expect(body.mrr).toBe(3000);

    expect(body.activeSubscribers).toBe(2);

    expect(body.revenueByType.SUBSCRIPTION).toBe(4500);
    expect(body.revenueByType.ONE_TIME).toBe(4000);
    expect(body.revenueByType.DIGITAL_DOWNLOAD).toBe(5000);

    expect(body.monthlyRevenue).toHaveLength(12);
    expect(body.monthlyRevenue.every((item) => /^20\d{2}-\d{2}$/.test(item.month))).toBe(true);

    // 12-month chart excludes old >12 month paid order (1000 cents).
    const monthlyTotal = body.monthlyRevenue.reduce((sum, item) => sum + item.revenue, 0);
    expect(monthlyTotal).toBe(12500);
  });
});

