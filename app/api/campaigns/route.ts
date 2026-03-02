import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/session-cache";
import { checkLimit, denyUpgradeRequired } from "@/lib/authz";

// GET - Fetch all campaigns for the user's publication
export async function GET(req: NextRequest) {
  try {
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

    const campaigns = await prisma.emailCampaign.findMany({
      where: { publicationId: publication.id },
      orderBy: { updatedAt: "desc" },
      include: {
        post: {
          select: {
            title: true,
            slug: true,
          },
        },
      },
    });

    return NextResponse.json({ campaigns }, { status: 200 });
  } catch (error) {
    console.error("Error fetching campaigns:", error);
    return NextResponse.json(
      { error: "Failed to fetch campaigns" },
      { status: 500 }
    );
  }
}

// POST - Create or update a draft campaign
export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, subjectLine, previewText, htmlContent, fromName, status } = await req.json();

    // Validation
    if (!subjectLine?.trim()) {
      return NextResponse.json(
        { error: "Subject line is required" },
        { status: 400 }
      );
    }

    const publication = await prisma.publication.findFirst({
      where: { userId: session.user!.id },
    });

    if (!publication) {
      return NextResponse.json({ error: "Publication not found" }, { status: 404 });
    }

    // --- Tier enforcement: check monthly campaign limit (only for new campaigns) ---
    if (!id) {
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const sentThisMonth = await prisma.emailCampaign.count({
        where: {
          publicationId: publication.id,
          status: "SENT",
          sentAt: { gte: startOfMonth },
        },
      });

      const limitCheck = await checkLimit(session.user!.id!, "maxCampaignsPerMonth", sentThisMonth);
      if (!limitCheck.allowed) {
        denyUpgradeRequired("maxCampaignsPerMonth", limitCheck.tier, limitCheck.requiredTier!);
      }
    }

    // Convert HTML to text content
    const textContent = htmlContent?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() || "";

    // Update existing campaign or create new one
    if (id) {
      // Update existing campaign
      const campaign = await prisma.emailCampaign.update({
        where: { id },
        data: {
          subjectLine,
          previewText: previewText || null,
          htmlContent: htmlContent || "",
          textContent,
          status: status || "DRAFT",
          updatedAt: new Date(),
        },
      });

      return NextResponse.json(
        { message: "Campaign draft saved successfully", campaign },
        { status: 200 }
      );
    } else {
      // Create new campaign
      const campaign = await prisma.emailCampaign.create({
        data: {
          publicationId: publication.id,
          subjectLine,
          previewText: previewText || null,
          htmlContent: htmlContent || "",
          textContent,
          status: status || "DRAFT",
        },
      });

      // Update publication with from name if provided
      if (fromName && fromName !== publication.fromName) {
        await prisma.publication.update({
          where: { id: publication.id },
          data: { fromName },
        });
      }

      return NextResponse.json(
        { message: "Campaign draft created successfully", campaign },
        { status: 201 }
      );
    }
  } catch (error) {
    console.error("Error saving campaign:", error);
    return NextResponse.json(
      { error: "Failed to save campaign draft" },
      { status: 500 }
    );
  }
}

