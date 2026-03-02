import { NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const publication = await prisma.publication.findFirst({
      where: { userId: session.user.id },
      select: {
        logo: true,
        coverImage: true,
        primaryColor: true,
        accentColor: true,
        fontFamily: true,
        customDomain: true,
        stripeConnected: true,
        pledgeEnabled: true,
        monthlyPledgeAmount: true,
        annualPledgeAmount: true,
        foundingPledgeAmount: true,
        pledgeCurrency: true,
      },
    });

    return NextResponse.json({
      branding: publication || {},
    });
  } catch (error) {
    console.error("Branding fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch branding" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    const publication = await prisma.publication.findFirst({
      where: { userId: session.user.id },
    });

    if (!publication) {
      return NextResponse.json({ error: "Publication not found" }, { status: 404 });
    }

    // Build update data only for fields that are provided
    const updateData: Record<string, unknown> = {};
    
    if ("logo" in body) {
      updateData.logo = body.logo || null;
    }
    if ("coverImage" in body) {
      updateData.coverImage = body.coverImage || null;
    }
    if ("primaryColor" in body) {
      updateData.primaryColor = body.primaryColor || null;
    }
    if ("accentColor" in body) {
      updateData.accentColor = body.accentColor || null;
    }
    if ("fontFamily" in body) {
      updateData.fontFamily = body.fontFamily || null;
    }
    if ("customDomain" in body) {
      updateData.customDomain = body.customDomain || null;
    }
    if ("pledgeEnabled" in body) {
      updateData.pledgeEnabled = body.pledgeEnabled || false;
    }
    if ("monthlyPledgeAmount" in body) {
      updateData.monthlyPledgeAmount = body.monthlyPledgeAmount || null;
    }
    if ("annualPledgeAmount" in body) {
      updateData.annualPledgeAmount = body.annualPledgeAmount || null;
    }
    if ("foundingPledgeAmount" in body) {
      updateData.foundingPledgeAmount = body.foundingPledgeAmount || null;
    }
    if ("pledgeCurrency" in body) {
      updateData.pledgeCurrency = body.pledgeCurrency || "USD";
    }

    const updatedPublication = await prisma.publication.update({
      where: { id: publication.id },
      data: updateData,
    });

    return NextResponse.json({
      message: "Branding updated successfully",
      branding: {
        logo: updatedPublication.logo,
        coverImage: updatedPublication.coverImage,
        primaryColor: updatedPublication.primaryColor,
        accentColor: updatedPublication.accentColor,
        fontFamily: updatedPublication.fontFamily,
        customDomain: updatedPublication.customDomain,
        stripeConnected: updatedPublication.stripeConnected,
        pledgeEnabled: updatedPublication.pledgeEnabled,
        monthlyPledgeAmount: updatedPublication.monthlyPledgeAmount,
        annualPledgeAmount: updatedPublication.annualPledgeAmount,
        foundingPledgeAmount: updatedPublication.foundingPledgeAmount,
        pledgeCurrency: updatedPublication.pledgeCurrency,
      },
    });
  } catch (error) {
    console.error("Branding update error:", error);
    return NextResponse.json({ error: "Failed to update branding" }, { status: 500 });
  }
}

