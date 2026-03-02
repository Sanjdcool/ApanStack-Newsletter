/**
 * B02 T2.3 - Campaign analytics open/click verification
 *
 * Verifies:
 *  - /api/analytics/campaign-stats computes open/click/bounce rates correctly
 *  - only SENT campaigns for the authenticated user's publication are included
 *  - tracking endpoints update counters once per subscriber engagement
 */

import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", async () => {
  const { testPrisma } = await import("@/tests/helpers/db");
  return { default: testPrisma };
});

import { GET as campaignStatsGET } from "@/app/api/analytics/campaign-stats/route";
import { GET as trackOpenGET } from "@/app/api/track/open/[campaignId]/[subscriberId]/route";
import { GET as trackClickGET } from "@/app/api/track/click/[campaignId]/[subscriberId]/route";
import { clearSession, mockSession } from "@/tests/helpers/auth";
import { cleanupDatabase, disconnectTestDb, testPrisma } from "@/tests/helpers/db";
import {
  createTestCampaign,
  createTestPublication,
  createTestSubscriber,
  createTestUser,
} from "@/tests/helpers/fixtures";

function buildCampaignStatsRequest(limit?: number) {
  const url = new URL("http://localhost:3000/api/analytics/campaign-stats");
  if (limit !== undefined) {
    url.searchParams.set("limit", String(limit));
  }
  return new NextRequest(url);
}

describe("B02 T2.3 - campaign analytics rates", () => {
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
    const res = await campaignStatsGET(buildCampaignStatsRequest(10));
    expect(res.status).toBe(401);
  });

  it("returns 404 when user has no publication", async () => {
    const user = await testPrisma.user.create({ data: createTestUser() });
    mockSession({ userId: user.id, email: user.email });

    const res = await campaignStatsGET(buildCampaignStatsRequest(10));
    expect(res.status).toBe(404);
  });

  it("returns correctly computed rates, ordered by sentAt desc, filtered to SENT + owned publication", async () => {
    const owner = await testPrisma.user.create({ data: createTestUser() });
    const other = await testPrisma.user.create({ data: createTestUser() });
    const publication = await testPrisma.publication.create({
      data: createTestPublication(owner.id),
    });
    const otherPublication = await testPrisma.publication.create({
      data: createTestPublication(other.id),
    });

    mockSession({ userId: owner.id, email: owner.email });

    // Included campaign #1 (older)
    await testPrisma.emailCampaign.create({
      data: createTestCampaign(publication.id, {
        status: "SENT",
        subjectLine: "Old campaign",
        totalSent: 100,
        totalOpened: 45,
        totalClicked: 12,
        totalBounced: 3,
        sentAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      }),
    });

    // Included campaign #2 (newer)
    await testPrisma.emailCampaign.create({
      data: createTestCampaign(publication.id, {
        status: "SENT",
        subjectLine: "New campaign",
        totalSent: 20,
        totalOpened: 0,
        totalClicked: 1,
        totalBounced: 2,
        sentAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      }),
    });

    // Excluded: not SENT
    await testPrisma.emailCampaign.create({
      data: createTestCampaign(publication.id, {
        status: "DRAFT",
        subjectLine: "Draft campaign",
        totalSent: 999,
        totalOpened: 999,
        totalClicked: 999,
        totalBounced: 999,
        sentAt: new Date(),
      }),
    });

    // Excluded: different publication
    await testPrisma.emailCampaign.create({
      data: createTestCampaign(otherPublication.id, {
        status: "SENT",
        subjectLine: "Other publication sent campaign",
        totalSent: 1000,
        totalOpened: 1000,
        totalClicked: 1000,
        totalBounced: 1000,
        sentAt: new Date(),
      }),
    });

    const res = await campaignStatsGET(buildCampaignStatsRequest(10));
    expect(res.status).toBe(200);
    const body = (await res.json()) as {
      data: {
        subjectLine: string;
        totalSent: number;
        openRate: number;
        clickRate: number;
        bounceRate: number;
      }[];
    };

    expect(body.data).toHaveLength(2);
    expect(body.data[0].subjectLine).toBe("New campaign");
    expect(body.data[1].subjectLine).toBe("Old campaign");

    // New campaign: 0/20 opens, 1/20 clicks, 2/20 bounces
    expect(body.data[0].openRate).toBe(0);
    expect(body.data[0].clickRate).toBe(5);
    expect(body.data[0].bounceRate).toBe(10);

    // Old campaign: 45/100 opens, 12/100 clicks, 3/100 bounces
    expect(body.data[1].openRate).toBe(45);
    expect(body.data[1].clickRate).toBe(12);
    expect(body.data[1].bounceRate).toBe(3);
  });

  it("updates open/click counters via tracking endpoints and reflects those rates in campaign stats", async () => {
    const owner = await testPrisma.user.create({ data: createTestUser() });
    const publication = await testPrisma.publication.create({
      data: createTestPublication(owner.id),
    });
    mockSession({ userId: owner.id, email: owner.email });

    const subscriber = await testPrisma.subscriber.create({
      data: createTestSubscriber(publication.id, { status: "ACTIVE" }),
    });

    const campaign = await testPrisma.emailCampaign.create({
      data: createTestCampaign(publication.id, {
        status: "SENT",
        totalSent: 2,
        totalOpened: 0,
        totalClicked: 0,
        totalBounced: 0,
        sentAt: new Date(),
      }),
    });

    await testPrisma.subscriberEngagement.create({
      data: {
        subscriberId: subscriber.id,
        campaignId: campaign.id,
        opened: false,
        clicked: false,
        linksClicked: [],
      },
    });

    // First open should increment totalOpened.
    const openRes1 = await trackOpenGET(new NextRequest("http://localhost"), {
      params: Promise.resolve({ campaignId: campaign.id, subscriberId: subscriber.id }),
    });
    expect(openRes1.status).toBe(200);
    expect(openRes1.headers.get("content-type")).toBe("image/gif");

    // Second open should not increment again.
    await trackOpenGET(new NextRequest("http://localhost"), {
      params: Promise.resolve({ campaignId: campaign.id, subscriberId: subscriber.id }),
    });

    // First click should increment totalClicked.
    const clickUrl = "https://example.com/pricing?from=campaign";
    const clickRes1 = await trackClickGET(
      new NextRequest(
        `http://localhost:3000/api/track/click/${campaign.id}/${subscriber.id}?url=${encodeURIComponent(clickUrl)}`,
      ),
      { params: Promise.resolve({ campaignId: campaign.id, subscriberId: subscriber.id }) },
    );
    expect(clickRes1.status).toBe(302);

    // Second click should not increment totalClicked again.
    await trackClickGET(
      new NextRequest(
        `http://localhost:3000/api/track/click/${campaign.id}/${subscriber.id}?url=${encodeURIComponent(clickUrl)}`,
      ),
      { params: Promise.resolve({ campaignId: campaign.id, subscriberId: subscriber.id }) },
    );

    const refreshed = await testPrisma.emailCampaign.findUnique({
      where: { id: campaign.id },
      select: { totalSent: true, totalOpened: true, totalClicked: true },
    });
    expect(refreshed?.totalSent).toBe(2);
    expect(refreshed?.totalOpened).toBe(1);
    expect(refreshed?.totalClicked).toBe(1);

    const statsRes = await campaignStatsGET(buildCampaignStatsRequest(10));
    expect(statsRes.status).toBe(200);
    const statsBody = (await statsRes.json()) as {
      data: { id: string; openRate: number; clickRate: number }[];
    };

    const row = statsBody.data.find((item) => item.id === campaign.id);
    expect(row).toBeDefined();
    // 1 / 2 => 50%
    expect(row!.openRate).toBe(50);
    expect(row!.clickRate).toBe(50);
  });
});

