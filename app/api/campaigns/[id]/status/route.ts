import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";
import { getEmailCampaignQueue } from "@/lib/queue";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const publication = await prisma.publication.findFirst({
      where: { userId: session.user!.id },
    });

    if (!publication) {
      return NextResponse.json({ error: "Publication not found" }, { status: 404 });
    }

    const campaign = await prisma.emailCampaign.findFirst({
      where: { id, publicationId: publication.id },
      select: {
        id: true,
        status: true,
        subjectLine: true,
        sentAt: true,
        scheduledAt: true,
        _count: {
          select: { engagements: true },
        },
      },
    });

    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    // Check BullMQ for active job info when campaign is QUEUED or SENDING
    let jobInfo: { jobId?: string; progress?: number; state?: string } = {};
    if (campaign.status === "QUEUED" || campaign.status === "SENDING") {
      try {
        const queue = getEmailCampaignQueue();
        if (queue) {
          const jobs = await queue.getJobs(["waiting", "active", "delayed"]);
          const job = jobs.find((j) => j.data.campaignId === id);
          if (job) {
            jobInfo = {
              jobId: job.id,
              progress: typeof job.progress === "number" ? job.progress : 0,
              state: await job.getState(),
            };
          }
        }
      } catch {
        // Non-fatal — Redis unavailable shouldn't break status check
      }
    }

    return NextResponse.json({
      id: campaign.id,
      status: campaign.status,
      subject: campaign.subjectLine,
      sentAt: campaign.sentAt,
      scheduledAt: campaign.scheduledAt,
      recipientCount: campaign._count.engagements,
      job: Object.keys(jobInfo).length > 0 ? jobInfo : null,
    });
  } catch (error) {
    console.error("Error fetching campaign status:", error);
    return NextResponse.json(
      { error: "Failed to fetch campaign status" },
      { status: 500 }
    );
  }
}
