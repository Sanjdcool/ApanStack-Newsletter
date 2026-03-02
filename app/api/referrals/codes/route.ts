import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import crypto from "crypto";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";
import { requirePublication } from "@/lib/authz";

function generateReferralCode(): string {
  // 5 random bytes → 10 hex chars, uppercase (e.g. "A3F7C29D1B")
  return crypto.randomBytes(5).toString("hex").toUpperCase();
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { publicationId } = body;

    if (!publicationId) {
      return NextResponse.json({ error: "publicationId is required" }, { status: 400 });
    }

    await requirePublication(session.user.id, publicationId);

    // Generate a unique code (retry on collision — extremely rare)
    let code: string;
    let attempts = 0;
    do {
      code = generateReferralCode();
      const existing = await prisma.referralCode.findUnique({ where: { code } });
      if (!existing) break;
      attempts++;
    } while (attempts < 5);

    const referralCode = await prisma.referralCode.create({
      data: {
        code,
        publicationId,
        userId: session.user.id,
      },
    });

    return NextResponse.json({ referralCode }, { status: 201 });
  } catch (error) {
    console.error("Error creating referral code:", error);
    return NextResponse.json({ error: "Failed to create referral code" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const publicationId = searchParams.get("publicationId");

    if (!publicationId) {
      return NextResponse.json({ error: "publicationId is required" }, { status: 400 });
    }

    await requirePublication(session.user.id, publicationId);

    const codes = await prisma.referralCode.findMany({
      where: { publicationId, userId: session.user.id },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { referrals: true } },
      },
    });

    const codesWithStats = codes.map((c) => ({
      id: c.id,
      code: c.code,
      totalClicks: c.totalClicks,
      totalSignups: c.totalSignups,
      conversionRate:
        c.totalClicks > 0
          ? Math.round((c.totalSignups / c.totalClicks) * 100)
          : 0,
      referralCount: c._count.referrals,
      createdAt: c.createdAt,
      shareUrl: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/r/${c.code}`,
    }));

    return NextResponse.json({ codes: codesWithStats });
  } catch (error) {
    console.error("Error fetching referral codes:", error);
    return NextResponse.json({ error: "Failed to fetch referral codes" }, { status: 500 });
  }
}
