import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";
import { calculateSpamScore } from "@/lib/spam-score";

export async function POST(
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
        subjectLine: true,
        htmlContent: true,
        textContent: true,
      },
    });

    if (!campaign) {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    const result = calculateSpamScore({
      subjectLine: campaign.subjectLine,
      htmlContent: campaign.htmlContent,
      textContent: campaign.textContent ?? undefined,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error running spam check:", error);
    return NextResponse.json(
      { error: "Failed to run spam check" },
      { status: 500 }
    );
  }
}
