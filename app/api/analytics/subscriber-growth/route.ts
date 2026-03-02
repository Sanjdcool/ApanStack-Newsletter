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
    const rawDays = Number(searchParams.get("days"));
    const days =
      Number.isFinite(rawDays) && rawDays > 0
        ? Math.min(Math.floor(rawDays), 365)
        : 30;

    const since = new Date();
    since.setUTCDate(since.getUTCDate() - days);
    since.setUTCHours(0, 0, 0, 0);

    const snapshots = await prisma.subscriberSnapshot.findMany({
      where: {
        publicationId: publication.id,
        date: { gte: since },
      },
      orderBy: { date: "asc" },
      select: {
        date: true,
        activeCount: true,
        totalCount: true,
        newToday: true,
        churnedToday: true,
      },
    });

    return NextResponse.json({ data: snapshots });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
