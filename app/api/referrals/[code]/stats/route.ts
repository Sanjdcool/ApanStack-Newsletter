import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const referralCode = await prisma.referralCode.findUnique({
      where: { code },
      include: {
        referrals: {
          orderBy: { createdAt: "desc" },
          take: 50,
          select: {
            id: true,
            referredEmail: true,
            convertedAt: true,
            createdAt: true,
          },
        },
      },
    });

    if (!referralCode) {
      return NextResponse.json({ error: "Referral code not found" }, { status: 404 });
    }

    // Only the owner can see stats
    if (referralCode.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({
      stats: {
        code: referralCode.code,
        totalClicks: referralCode.totalClicks,
        totalSignups: referralCode.totalSignups,
        conversionRate:
          referralCode.totalClicks > 0
            ? Math.round((referralCode.totalSignups / referralCode.totalClicks) * 100)
            : 0,
        recentReferrals: referralCode.referrals,
        shareUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/r/${referralCode.code}`,
      },
    });
  } catch (error) {
    console.error("Error fetching referral stats:", error);
    return NextResponse.json({ error: "Failed to fetch referral stats" }, { status: 500 });
  }
}

// Increment click count — called when someone visits /r/[code]
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;

    const referralCode = await prisma.referralCode.findUnique({ where: { code } });
    if (!referralCode) {
      return NextResponse.json({ error: "Referral code not found" }, { status: 404 });
    }

    await prisma.referralCode.update({
      where: { code },
      data: { totalClicks: { increment: 1 } },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error tracking referral click:", error);
    return NextResponse.json({ error: "Failed to track click" }, { status: 500 });
  }
}
