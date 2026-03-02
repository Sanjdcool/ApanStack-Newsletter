import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

// GET - Get single challenge request
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log("Fetching challenge request with ID:", id);
    
    const session = await getSession();

    const challengeRequest = await prisma.challengeRequest.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            jobSeekerProfile: {
              select: {
                headline: true,
                skills: true,
                experienceYears: true,
              },
            },
          },
        },
        responses: {
          include: {
            responder: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
            challenge: {
              select: {
                id: true,
                title: true,
                rewardType: true,
                rewardDescription: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    console.log("Challenge request found:", !!challengeRequest);

    if (!challengeRequest) {
      return NextResponse.json(
        { error: "Challenge request not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      challengeRequest,
      isOwner: session?.user?.id === challengeRequest.userId,
    });
  } catch (error) {
    console.error("Error fetching challenge request:", error);
    return NextResponse.json(
      { error: "Failed to fetch challenge request" },
      { status: 500 }
    );
  }
}

// PATCH - Update challenge request
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    // Verify ownership
    const challengeRequest = await prisma.challengeRequest.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!challengeRequest) {
      return NextResponse.json(
        { error: "Challenge request not found" },
        { status: 404 }
      );
    }

    if (challengeRequest.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updated = await prisma.challengeRequest.update({
      where: { id },
      data: {
        ...(body.title !== undefined && { title: body.title }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.roleType !== undefined && { roleType: body.roleType }),
        ...(body.skillLevel !== undefined && { skillLevel: body.skillLevel }),
        ...(body.challengeTypes !== undefined && { challengeTypes: body.challengeTypes }),
        ...(body.skills !== undefined && { skills: body.skills }),
        ...(body.industries !== undefined && { industries: body.industries }),
        ...(body.isActive !== undefined && { isActive: body.isActive }),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json({ challengeRequest: updated });
  } catch (error) {
    console.error("Error updating challenge request:", error);
    return NextResponse.json(
      { error: "Failed to update challenge request" },
      { status: 500 }
    );
  }
}

// DELETE - Delete challenge request
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Verify ownership
    const challengeRequest = await prisma.challengeRequest.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!challengeRequest) {
      return NextResponse.json(
        { error: "Challenge request not found" },
        { status: 404 }
      );
    }

    if (challengeRequest.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.challengeRequest.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting challenge request:", error);
    return NextResponse.json(
      { error: "Failed to delete challenge request" },
      { status: 500 }
    );
  }
}
