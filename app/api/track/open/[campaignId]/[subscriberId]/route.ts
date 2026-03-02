import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";

// 1x1 transparent GIF
const TRACKING_PIXEL = Buffer.from(
  "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
  "base64"
);

const PIXEL_HEADERS = {
  "Content-Type": "image/gif",
  "Cache-Control": "no-store, no-cache, must-revalidate",
  "Pragma": "no-cache",
} as const;

// GET /api/track/open/[campaignId]/[subscriberId] — tracking pixel
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ campaignId: string; subscriberId: string }> }
) {
  // Always return the pixel, even on error
  try {
    const { campaignId, subscriberId } = await params;

    // Update engagement: mark as opened (only if not already opened)
    const result = await prisma.subscriberEngagement.updateMany({
      where: { campaignId, subscriberId, opened: false },
      data: { opened: true, openedAt: new Date() },
    });

    // Only increment campaign counter for first open (prevent double-counting)
    if (result.count > 0) {
      await prisma.emailCampaign.update({
        where: { id: campaignId },
        data: { totalOpened: { increment: 1 } },
      });
    }
  } catch {
    // Silently fail — never break the email experience
  }

  return new Response(TRACKING_PIXEL, { headers: PIXEL_HEADERS });
}
