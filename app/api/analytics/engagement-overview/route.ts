import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getUserPublication } from "@/lib/authz";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const publication = await getUserPublication(session.user.id);

    const [totalSubscribers, activeSubscribers, totalCampaigns, sentCampaigns] =
      await Promise.all([
        prisma.subscriber.count({
          where: { publicationId: publication.id, deletedAt: null },
        }),
        prisma.subscriber.count({
          where: { publicationId: publication.id, status: "ACTIVE", deletedAt: null },
        }),
        prisma.emailCampaign.count({
          where: { publicationId: publication.id },
        }),
        prisma.emailCampaign.findMany({
          where: { publicationId: publication.id, status: "SENT" },
          select: {
            totalSent: true,
            totalOpened: true,
            totalClicked: true,
            totalBounced: true,
          },
        }),
      ]);

    const aggregated = sentCampaigns.reduce(
      (acc, c) => ({
        totalSent: acc.totalSent + c.totalSent,
        totalOpened: acc.totalOpened + c.totalOpened,
        totalClicked: acc.totalClicked + c.totalClicked,
        totalBounced: acc.totalBounced + c.totalBounced,
      }),
      { totalSent: 0, totalOpened: 0, totalClicked: 0, totalBounced: 0 }
    );

    const avgOpenRate =
      aggregated.totalSent > 0
        ? +(aggregated.totalOpened / aggregated.totalSent * 100).toFixed(1)
        : 0;
    const avgClickRate =
      aggregated.totalSent > 0
        ? +(aggregated.totalClicked / aggregated.totalSent * 100).toFixed(1)
        : 0;

    // Top 5 posts by engagement
    const topPosts = await prisma.post.findMany({
      where: {
        publicationId: publication.id,
        status: "PUBLISHED",
      },
      orderBy: [{ viewCount: "desc" }, { likeCount: "desc" }],
      take: 5,
      select: {
        id: true,
        title: true,
        slug: true,
        viewCount: true,
        likeCount: true,
        publishedAt: true,
      },
    });

    return NextResponse.json({
      data: {
        totalSubscribers,
        activeSubscribers,
        totalCampaigns,
        totalSent: aggregated.totalSent,
        totalOpened: aggregated.totalOpened,
        totalClicked: aggregated.totalClicked,
        totalBounced: aggregated.totalBounced,
        avgOpenRate,
        avgClickRate,
        topPosts,
      },
    });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
