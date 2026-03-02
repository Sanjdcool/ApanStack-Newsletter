import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";
import { getEmailCampaignQueue } from "@/lib/queue";

// POST - Schedule a campaign for later
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { campaignId, subjectLine, previewText, htmlContent, fromName, scheduledAt } = await req.json();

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

    if (!scheduledAt) {
      return NextResponse.json(
        { error: "Scheduled time is required" },
        { status: 400 }
      );
    }

    const scheduledDate = new Date(scheduledAt);
    const now = new Date();

    if (scheduledDate <= now) {
      return NextResponse.json(
        { error: "Scheduled time must be in the future" },
        { status: 400 }
      );
    }

    const publication = await prisma.publication.findFirst({
      where: { userId: session.user!.id },
    });

    if (!publication) {
      return NextResponse.json({ error: "Publication not found" }, { status: 404 });
    }

    // Convert HTML to text content
    const textContent = htmlContent.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

    // Update existing campaign or create new one
    let campaign;
    if (campaignId) {
      // Verify campaign belongs to user
      const existingCampaign = await prisma.emailCampaign.findFirst({
        where: {
          id: campaignId,
          publicationId: publication.id,
        },
      });

      if (!existingCampaign) {
        return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
      }

      if (existingCampaign.status === "SENT") {
        return NextResponse.json(
          { error: "Cannot reschedule a sent campaign" },
          { status: 400 }
        );
      }

      campaign = await prisma.emailCampaign.update({
        where: { id: campaignId },
        data: {
          subjectLine,
          previewText: previewText || null,
          htmlContent,
          textContent,
          status: "QUEUED",
          scheduledAt: scheduledDate,
          updatedAt: new Date(),
        },
      });
    } else {
      campaign = await prisma.emailCampaign.create({
        data: {
          publicationId: publication.id,
          subjectLine,
          previewText: previewText || null,
          htmlContent,
          textContent,
          status: "QUEUED",
          scheduledAt: scheduledDate,
        },
      });
    }

    // Update publication with from name if provided
    if (fromName && fromName !== publication.fromName) {
      await prisma.publication.update({
        where: { id: publication.id },
        data: { fromName },
      });
    }

    // Enqueue a BullMQ delayed job so the email is sent at the scheduled time
    const queue = getEmailCampaignQueue();
    if (queue) {
      const delay = scheduledDate.getTime() - Date.now();
      await queue.add(
        "send-campaign",
        { campaignId: campaign.id, publicationId: publication.id },
        {
          delay: Math.max(delay, 0),
          jobId: `scheduled-${campaign.id}`, // idempotent — reschedule replaces previous job
          attempts: 3,
          backoff: { type: "exponential", delay: 5000 },
          removeOnComplete: { count: 100 },
          removeOnFail: { count: 50 },
        }
      );
    }

    return NextResponse.json({
      message: `Campaign scheduled for ${scheduledDate.toLocaleString()}`,
      campaign,
      scheduledAt: scheduledDate.toISOString(),
    }, { status: 200 });

  } catch (error) {
    console.error("Error scheduling campaign:", error);
    return NextResponse.json(
      { error: "Failed to schedule campaign" },
      { status: 500 }
    );
  }
}

// DELETE - Cancel a scheduled campaign (revert to draft)
export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { campaignId } = await req.json();

    if (!campaignId) {
      return NextResponse.json(
        { error: "Campaign ID is required" },
        { status: 400 }
      );
    }

    const publication = await prisma.publication.findFirst({
      where: { userId: session.user!.id },
    });

    if (!publication) {
      return NextResponse.json({ error: "Publication not found" }, { status: 404 });
    }

    // Verify campaign belongs to user
    const campaign = await prisma.emailCampaign.findFirst({
      where: {
        id: campaignId,
        publicationId: publication.id,
      },
    });

    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    if (campaign.status === "SENT") {
      return NextResponse.json(
        { error: "Cannot cancel a sent campaign" },
        { status: 400 }
      );
    }

    if (campaign.status === "SENDING") {
      return NextResponse.json(
        { error: "Cannot cancel a campaign that is currently sending" },
        { status: 400 }
      );
    }

    // Revert to draft
    const updatedCampaign = await prisma.emailCampaign.update({
      where: { id: campaignId },
      data: {
        status: "DRAFT",
        scheduledAt: null,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({
      message: "Schedule cancelled. Campaign saved as draft.",
      campaign: updatedCampaign,
    }, { status: 200 });

  } catch (error) {
    console.error("Error cancelling schedule:", error);
    return NextResponse.json(
      { error: "Failed to cancel schedule" },
      { status: 500 }
    );
  }
}

