import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

const ALLOWED_PROTOCOLS = ["https:", "http:"];
const INTERNAL_IP_PATTERN = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.|0\.0\.0\.0|::1|\[::1\])/;

function isSafeRedirectUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (!ALLOWED_PROTOCOLS.includes(parsed.protocol)) return false;
    if (INTERNAL_IP_PATTERN.test(parsed.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

// GET /api/track/click/[campaignId]/[subscriberId]?url=<encoded-destination>
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ campaignId: string; subscriberId: string }> }
) {
  const { campaignId, subscriberId } = await params;
  const targetUrl = req.nextUrl.searchParams.get("url");

  if (!targetUrl || !isSafeRedirectUrl(targetUrl)) {
    return NextResponse.json({ error: "Invalid or blocked URL" }, { status: 400 });
  }

  // Record click asynchronously — don't block the redirect
  try {
    // Only count first click per subscriber per campaign for totalClicked
    const engagement = await prisma.subscriberEngagement.findFirst({
      where: { campaignId, subscriberId },
      select: { clicked: true },
    });

    await prisma.subscriberEngagement.updateMany({
      where: { campaignId, subscriberId },
      data: {
        clicked: true,
        clickedAt: new Date(),
        linksClicked: { push: targetUrl },
      },
    });

    // Only increment campaign counter on first click (prevent double-counting)
    if (engagement && !engagement.clicked) {
      await prisma.emailCampaign.update({
        where: { id: campaignId },
        data: { totalClicked: { increment: 1 } },
      });
    }
  } catch {
    // Non-fatal — still redirect user
  }

  return NextResponse.redirect(targetUrl, 302);
}
