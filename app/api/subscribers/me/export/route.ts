import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";

// GET /api/subscribers/me/export — GDPR right of access export endpoint
export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const subscribers = await prisma.subscriber.findMany({
      where: {
        email: session.user.email,
        deletedAt: null,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        status: true,
        subscriptionType: true,
        subscribedAt: true,
        unsubscribedAt: true,
        confirmedAt: true,
        tags: true,
        customFields: true,
        gdprConsent: true,
        gdprConsentAt: true,
        publication: {
          select: {
            name: true,
            slug: true,
          },
        },
        engagements: {
          select: {
            opened: true,
            clicked: true,
            linksClicked: true,
            openedAt: true,
            clickedAt: true,
          },
        },
      },
    });

    return NextResponse.json({
      exportDate: new Date().toISOString(),
      email: session.user.email,
      subscriptions: subscribers,
    });
  } catch (error) {
    console.error("Error exporting subscriber data:", error);
    return NextResponse.json({ error: "Failed to export data" }, { status: 500 });
  }
}
