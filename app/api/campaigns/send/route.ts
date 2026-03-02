import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";
import { enqueueEmailCampaign } from "@/lib/queue";

// POST - Queue campaign for async delivery via BullMQ
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { campaignId, subjectLine, previewText, htmlContent, scheduledAt } = await req.json();

    // Validation
    if (!subjectLine?.trim()) {
      return NextResponse.json(
        { error: "Subject line is required" },
        { status: 400 }
      );
    }

    if (!htmlContent?.trim()) {
      return NextResponse.json(
        { error: "Email content is required" },
        { status: 400 }
      );
    }

    const publication = await prisma.publication.findFirst({
      where: { userId: session.user!.id },
      include: {
        _count: {
          select: { subscribers: { where: { status: "ACTIVE" } } },
        },
      },
    });

    if (!publication) {
      return NextResponse.json({ error: "Publication not found" }, { status: 404 });
    }

    if (publication._count.subscribers === 0) {
      return NextResponse.json(
        { error: "No active subscribers to send to" },
        { status: 400 }
      );
    }

    // Create or update campaign
    const campaignData = {
      subjectLine,
      previewText: previewText || null,
      htmlContent,
      textContent: htmlContent.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
      status: "QUEUED" as const,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
    };

    let campaign;
    if (campaignId) {
      // Verify campaign belongs to user's publication (IDOR fix)
      const existing = await prisma.emailCampaign.findFirst({
        where: { id: campaignId, publicationId: publication.id },
        select: { id: true },
      });
      if (!existing) {
        return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
      }
      campaign = await prisma.emailCampaign.update({
        where: { id: campaignId },
        data: campaignData,
      });
    } else {
      campaign = await prisma.emailCampaign.create({
        data: {
          publicationId: publication.id,
          ...campaignData,
        },
      });
    }

    // Enqueue for async processing
    await enqueueEmailCampaign({
      campaignId: campaign.id,
      publicationId: publication.id,
    });

    if (scheduledAt) {
      return NextResponse.json({
        message: `Campaign scheduled for ${new Date(scheduledAt).toLocaleString()}`,
        campaign,
        scheduledFor: scheduledAt,
      }, { status: 202 });
    }

    return NextResponse.json({
      message: "Campaign queued for delivery",
      campaign,
      subscriberCount: publication._count.subscribers,
    }, { status: 202 });

  } catch (error) {
    console.error("Error queuing campaign:", error);
    return NextResponse.json(
      { error: "Failed to queue campaign" },
      { status: 500 }
    );
  }
}

