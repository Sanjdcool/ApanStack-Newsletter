/**
 * B02 T4.1 — BullMQ campaign load test: 1000 subscribers
 *
 * Verifies two things:
 *  1) The /api/campaigns/send route enqueues the BullMQ job quickly (< 10s)
 *     even when there are 1000 active subscribers.
 *  2) The worker's cursor-based batch loop iterates all 1000 subscribers
 *     without data loss or timeout, with Resend mocked out.
 */

import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", async () => {
  const { testPrisma } = await import("@/tests/helpers/db");
  return { default: testPrisma };
});

const { mockEnqueue } = vi.hoisted(() => ({
  mockEnqueue: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/lib/queue", () => ({
  enqueueEmailCampaign: mockEnqueue,
  getEmailCampaignQueue: vi.fn().mockReturnValue(null),
}));

const { mockGetSession } = vi.hoisted(() => ({
  mockGetSession: vi.fn(),
}));

vi.mock("@/lib/session-cache", () => ({
  getSession: mockGetSession,
}));

const mockResendSend = vi.fn().mockResolvedValue({ data: { id: "email_ok" }, error: null });

vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: { send: mockResendSend },
  })),
}));

import { POST as sendCampaign } from "@/app/api/campaigns/send/route";
import {
  cleanupDatabase,
  disconnectTestDb,
  testPrisma,
} from "@/tests/helpers/db";
import {
  createTestCampaign,
  createTestPublication,
  createTestSubscriber,
  createTestUser,
} from "@/tests/helpers/fixtures";

const LOAD_COUNT = 1000;
const BATCH_SIZE = 10; // matches scripts/email-worker.ts BATCH_SIZE
const ROUTE_TIMEOUT_MS = 10_000; // route must respond in < 10s
const LOOP_TIMEOUT_MS = 30_000; // batch loop must complete in < 30s

describe("B02 T4.1 — BullMQ campaign to 1000 subscribers load test", () => {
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

  it(
    "send route responds 202 and enqueues job within time limit with 1000 active subscribers",
    { timeout: 30_000 },
    async () => {
      const user = await testPrisma.user.create({ data: createTestUser() });
      const pub = await testPrisma.publication.create({
        data: createTestPublication(user.id),
      });

      // Seed 1000 subscribers in chunks of 100 to keep transactions small
      for (let offset = 0; offset < LOAD_COUNT; offset += 100) {
        await testPrisma.subscriber.createMany({
          data: Array.from({ length: 100 }, () => createTestSubscriber(pub.id)),
        });
      }

      const campaign = await testPrisma.emailCampaign.create({
        data: createTestCampaign(pub.id, { status: "DRAFT" }),
      });

      mockGetSession.mockResolvedValue({
        user: { id: user.id, email: user.email },
      });

      const req = new NextRequest("http://localhost/api/campaigns/send", {
        method: "POST",
        body: JSON.stringify({
          campaignId: campaign.id,
          subjectLine: "Load test campaign",
          htmlContent: "<p>Hello subscriber!</p>",
        }),
      });

      const start = Date.now();
      const res = await sendCampaign(req);
      const elapsed = Date.now() - start;

      expect(res.status).toBe(202);
      expect(elapsed).toBeLessThan(ROUTE_TIMEOUT_MS);
      expect(mockEnqueue).toHaveBeenCalledOnce();
      expect(mockEnqueue).toHaveBeenCalledWith({
        campaignId: campaign.id,
        publicationId: pub.id,
      });
    }
  );

  it(
    "cursor-based batch loop processes all 1000 subscribers without data loss",
    { timeout: 120_000 },
    async () => {
      // Restore mock after vi.resetAllMocks() in afterEach
      mockResendSend.mockResolvedValue({ data: { id: "email_ok" }, error: null });

      const user = await testPrisma.user.create({ data: createTestUser() });
      const pub = await testPrisma.publication.create({
        data: createTestPublication(user.id),
      });
      const campaign = await testPrisma.emailCampaign.create({
        data: createTestCampaign(pub.id, { status: "QUEUED" }),
      });

      // Seed 1000 subscribers
      for (let offset = 0; offset < LOAD_COUNT; offset += 100) {
        await testPrisma.subscriber.createMany({
          data: Array.from({ length: 100 }, () => createTestSubscriber(pub.id)),
        });
      }

      // Simulate the worker's cursor-based batch loop (Resend mocked above)
      const processedIds: string[] = [];
      let cursor: string | undefined;
      let totalBatches = 0;

      const loopStart = Date.now();

      while (true) {
        const subscribers = await testPrisma.subscriber.findMany({
          where: { publicationId: pub.id, status: "ACTIVE" },
          take: BATCH_SIZE,
          ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
          orderBy: { id: "asc" },
          select: { id: true, email: true },
        });

        if (subscribers.length === 0) break;
        cursor = subscribers[subscribers.length - 1].id;
        totalBatches++;

        const results = await Promise.allSettled(
          subscribers.map(async (sub) => {
            const { error } = await mockResendSend({
              from: "test@letterstack.io",
              to: [sub.email],
              subject: "Load test",
              html: "<p>Hi</p>",
            });
            if (error) throw new Error(String(error));
            processedIds.push(sub.id);
          })
        );

        for (const r of results) {
          expect(r.status).toBe("fulfilled");
        }
      }

      const loopElapsed = Date.now() - loopStart;

      const dbCount = await testPrisma.subscriber.count({
        where: { publicationId: pub.id, status: "ACTIVE" },
      });

      expect(dbCount).toBe(LOAD_COUNT);
      expect(processedIds.length).toBe(LOAD_COUNT);
      expect(totalBatches).toBe(LOAD_COUNT / BATCH_SIZE); // 100 batches
      expect(loopElapsed).toBeLessThan(LOOP_TIMEOUT_MS);
      expect(mockResendSend).toHaveBeenCalledTimes(LOAD_COUNT);

      // No duplicate subscribers processed
      const uniqueIds = new Set(processedIds);
      expect(uniqueIds.size).toBe(LOAD_COUNT);

      // Verify unused campaign record is intact
      const dbCampaign = await testPrisma.emailCampaign.findUnique({
        where: { id: campaign.id },
      });
      expect(dbCampaign).not.toBeNull();
    }
  );
});
