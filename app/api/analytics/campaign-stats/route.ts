import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { getUserPublication } from "@/lib/authz";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const publication = await getUserPublication(session.user.id);

    const { searchParams } = request.nextUrl;
    const limit = Math.min(Number(searchParams.get("limit")) || 10, 50);

    const campaigns = await prisma.emailCampaign.findMany({
      where: {
        publicationId: publication.id,
        status: "SENT",
      },
      orderBy: { sentAt: "desc" },
      take: limit,
      select: {
        id: true,
        subjectLine: true,
        sentAt: true,
        totalSent: true,
        totalOpened: true,
        totalClicked: true,
        totalBounced: true,
      },
    });

    const data = campaigns.map((c) => ({
      id: c.id,
      subjectLine: c.subjectLine,
      sentAt: c.sentAt,
      totalSent: c.totalSent,
      totalOpened: c.totalOpened,
      totalClicked: c.totalClicked,
      totalBounced: c.totalBounced,
      openRate: c.totalSent > 0 ? +(c.totalOpened / c.totalSent * 100).toFixed(1) : 0,
      clickRate: c.totalSent > 0 ? +(c.totalClicked / c.totalSent * 100).toFixed(1) : 0,
      bounceRate: c.totalSent > 0 ? +(c.totalBounced / c.totalSent * 100).toFixed(1) : 0,
    }));

    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
