import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";

// GET - Return rendered HTML for campaign preview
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
      where: {
        id,
        publicationId: publication.id,
      },
      select: {
        id: true,
        subjectLine: true,
        previewText: true,
        htmlContent: true,
        publication: { select: { fromName: true } },
      },
    });

    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    return NextResponse.json({
      html: campaign.htmlContent ?? "",
      subjectLine: campaign.subjectLine,
      previewText: campaign.previewText,
      fromName: campaign.publication.fromName,
    });
  } catch (error) {
    console.error("Error fetching campaign preview:", error);
    return NextResponse.json(
      { error: "Failed to fetch campaign preview" },
      { status: 500 }
    );
  }
}
