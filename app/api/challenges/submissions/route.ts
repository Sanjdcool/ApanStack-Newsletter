import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

// GET - Get user's submissions
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const where: Record<string, unknown> = { submitterId: session.user.id };
    if (status) {
      where.status = status;
    }

    const submissions = await prisma.challengeSubmission.findMany({
      where,
      include: {
        challenge: {
          select: {
            id: true,
            title: true,
            companyName: true,
            rewardType: true,
            rewardDescription: true,
            status: true,
            deadline: true,
          },
        },
        post: {
          select: {
            id: true,
            title: true,
            slug: true,
            publication: {
              select: {
                slug: true,
              },
            },
          },
        },
      },
      orderBy: { submittedAt: "desc" },
    });

    return NextResponse.json({ submissions });
  } catch (error) {
    console.error("Error fetching user submissions:", error);
    return NextResponse.json(
      { error: "Failed to fetch submissions" },
      { status: 500 }
    );
  }
}
