/**
 * B02 T2.4 - Subscriber growth chart verification (snapshot-backed real data)
 *
 * Verifies:
 *  - /api/analytics/subscriber-growth enforces auth
 *  - only snapshots for the authenticated user's publication are returned
 *  - snapshots are ordered by date asc
 *  - `days` filter is applied and capped to 365 days
 */

import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", async () => {
  const { testPrisma } = await import("@/tests/helpers/db");
  return { default: testPrisma };
});

import { GET as subscriberGrowthGET } from "@/app/api/analytics/subscriber-growth/route";
import { clearSession, mockSession } from "@/tests/helpers/auth";
import { cleanupDatabase, disconnectTestDb, testPrisma } from "@/tests/helpers/db";
import { createTestPublication, createTestUser } from "@/tests/helpers/fixtures";

function buildSubscriberGrowthRequest(days?: number) {
  const url = new URL("http://localhost:3000/api/analytics/subscriber-growth");
  if (days !== undefined) {
    url.searchParams.set("days", String(days));
  }
  return new NextRequest(url);
}

function utcDayAgo(daysAgo: number) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

describe("B02 T2.4 - subscriber growth chart API", () => {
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
    const res = await subscriberGrowthGET(buildSubscriberGrowthRequest(30));
    expect(res.status).toBe(401);
  });

  it("returns 404 when user has no publication", async () => {
    const user = await testPrisma.user.create({ data: createTestUser() });
    mockSession({ userId: user.id, email: user.email });

    const res = await subscriberGrowthGET(buildSubscriberGrowthRequest(30));
    expect(res.status).toBe(404);
  });

  it("returns scoped snapshot data ordered by date asc and filtered by the requested days window", async () => {
    const owner = await testPrisma.user.create({ data: createTestUser() });
    const other = await testPrisma.user.create({ data: createTestUser() });

    const publication = await testPrisma.publication.create({
      data: createTestPublication(owner.id),
    });
    const otherPublication = await testPrisma.publication.create({
      data: createTestPublication(other.id),
    });

    mockSession({ userId: owner.id, email: owner.email });

    const d31 = utcDayAgo(31);
    const d30 = utcDayAgo(30);
    const d7 = utcDayAgo(7);
    const d1 = utcDayAgo(1);

    // Outside 30-day window for owner publication.
    await testPrisma.subscriberSnapshot.create({
      data: {
        publicationId: publication.id,
        date: d31,
        activeCount: 80,
        totalCount: 120,
        newToday: 1,
        churnedToday: 2,
      },
    });

    // Included snapshots for owner publication.
    await testPrisma.subscriberSnapshot.create({
      data: {
        publicationId: publication.id,
        date: d30,
        activeCount: 90,
        totalCount: 130,
        newToday: 4,
        churnedToday: 1,
      },
    });
    await testPrisma.subscriberSnapshot.create({
      data: {
        publicationId: publication.id,
        date: d7,
        activeCount: 96,
        totalCount: 138,
        newToday: 3,
        churnedToday: 0,
      },
    });
    await testPrisma.subscriberSnapshot.create({
      data: {
        publicationId: publication.id,
        date: d1,
        activeCount: 100,
        totalCount: 142,
        newToday: 2,
        churnedToday: 1,
      },
    });

    // Same date window, different publication -> excluded.
    await testPrisma.subscriberSnapshot.create({
      data: {
        publicationId: otherPublication.id,
        date: d1,
        activeCount: 999,
        totalCount: 999,
        newToday: 9,
        churnedToday: 9,
      },
    });

    const res = await subscriberGrowthGET(buildSubscriberGrowthRequest(30));
    expect(res.status).toBe(200);

    const body = (await res.json()) as {
      data: {
        date: string;
        activeCount: number;
        totalCount: number;
        newToday: number;
        churnedToday: number;
      }[];
    };

    expect(body.data).toHaveLength(3);
    expect(body.data.map((row) => row.activeCount)).toEqual([90, 96, 100]);
    expect(body.data.map((row) => row.totalCount)).toEqual([130, 138, 142]);
    expect(body.data.map((row) => row.newToday)).toEqual([4, 3, 2]);
    expect(body.data.map((row) => row.churnedToday)).toEqual([1, 0, 1]);

    const returnedDates = body.data.map((row) => new Date(row.date).toISOString().slice(0, 10));
    expect(returnedDates).toEqual([
      d30.toISOString().slice(0, 10),
      d7.toISOString().slice(0, 10),
      d1.toISOString().slice(0, 10),
    ]);
  });

  it("caps days to 365 and defaults to 30 for invalid values", async () => {
    const owner = await testPrisma.user.create({ data: createTestUser() });
    const publication = await testPrisma.publication.create({
      data: createTestPublication(owner.id),
    });

    mockSession({ userId: owner.id, email: owner.email });

    const d400 = utcDayAgo(400);
    const d200 = utcDayAgo(200);
    const d20 = utcDayAgo(20);

    await testPrisma.subscriberSnapshot.create({
      data: {
        publicationId: publication.id,
        date: d400,
        activeCount: 10,
        totalCount: 20,
        newToday: 0,
        churnedToday: 0,
      },
    });
    await testPrisma.subscriberSnapshot.create({
      data: {
        publicationId: publication.id,
        date: d200,
        activeCount: 20,
        totalCount: 30,
        newToday: 1,
        churnedToday: 0,
      },
    });
    await testPrisma.subscriberSnapshot.create({
      data: {
        publicationId: publication.id,
        date: d20,
        activeCount: 30,
        totalCount: 40,
        newToday: 2,
        churnedToday: 1,
      },
    });

    // 999 is capped to 365, so d400 is excluded but d200 is included.
    const cappedRes = await subscriberGrowthGET(buildSubscriberGrowthRequest(999));
    expect(cappedRes.status).toBe(200);
    const cappedBody = (await cappedRes.json()) as {
      data: { activeCount: number }[];
    };
    expect(cappedBody.data.map((row) => row.activeCount)).toEqual([20, 30]);

    // Negative value defaults to 30, so only d20 is included.
    const invalidRes = await subscriberGrowthGET(buildSubscriberGrowthRequest(-5));
    expect(invalidRes.status).toBe(200);
    const invalidBody = (await invalidRes.json()) as {
      data: { activeCount: number }[];
    };
    expect(invalidBody.data.map((row) => row.activeCount)).toEqual([30]);
  });
});
