import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";

// GET /api/subscribers/me/export — GDPR right of access: subscriber's own data as JSON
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
    return NextResponse.json(
      { error: "Failed to export data" },
      { status: 500 }
    );
  }
}

// DELETE /api/subscribers/me — GDPR right to erasure (soft delete)
export async function DELETE() {
  try {
    const session = await getSession();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const result = await prisma.subscriber.updateMany({
      where: {
        email: session.user.email,
        deletedAt: null,
      },
      data: {
        deletedAt: new Date(),
        status: "UNSUBSCRIBED",
        // Scrub personal data for GDPR compliance
        firstName: null,
        lastName: null,
        tags: [],
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { error: "No active subscriptions found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: `${result.count} subscription(s) deleted`,
      deletedCount: result.count,
    });
  } catch (error) {
    console.error("Error deleting subscriber data:", error);
    return NextResponse.json(
      { error: "Failed to delete data" },
      { status: 500 }
    );
  }
}
