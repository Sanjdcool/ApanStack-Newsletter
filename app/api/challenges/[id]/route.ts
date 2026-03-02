import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

// GET - Get single challenge by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getSession();

    const challenge = await prisma.challenge.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
        publication: {
          select: {
            id: true,
            name: true,
            slug: true,
            logo: true,
          },
        },
        submissions: {
          include: {
            submitter: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
            post: {
              select: {
                id: true,
                title: true,
                slug: true,
                publication: {
                  select: {
                    slug: true,
                  },
                },
              },
            },
          },
          orderBy: { submittedAt: "desc" },
        },
        _count: {
          select: {
            submissions: true,
          },
        },
      },
    });

    if (!challenge) {
      return NextResponse.json(
        { error: "Challenge not found" },
        { status: 404 }
      );
    }

    // Increment view count
    await prisma.challenge.update({
      where: { id },
      data: { viewCount: { increment: 1 } },
    });

    // Check if current user has submitted
    let userSubmission = null;
    if (session?.user?.id) {
      userSubmission = await prisma.challengeSubmission.findUnique({
        where: {
          challengeId_submitterId: {
            challengeId: id,
            submitterId: session.user.id,
          },
        },
      });
    }

    return NextResponse.json({
      challenge,
      isOwner: session?.user?.id === challenge.creatorId,
      hasSubmitted: !!userSubmission,
      userSubmission,
    });
  } catch (error) {
    console.error("Error fetching challenge:", error);
    return NextResponse.json(
      { error: "Failed to fetch challenge" },
      { status: 500 }
    );
  }
}

// PATCH - Update challenge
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
    const challenge = await prisma.challenge.findUnique({
      where: { id },
      select: { creatorId: true },
    });

    if (!challenge) {
      return NextResponse.json(
        { error: "Challenge not found" },
        { status: 404 }
      );
    }

    if (challenge.creatorId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updatedChallenge = await prisma.challenge.update({
      where: { id },
      data: {
        ...(body.title !== undefined && { title: body.title }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.problemStatement !== undefined && { problemStatement: body.problemStatement }),
        ...(body.evaluationCriteria !== undefined && { evaluationCriteria: body.evaluationCriteria }),
        ...(body.companyName !== undefined && { companyName: body.companyName }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.deadline !== undefined && { deadline: body.deadline ? new Date(body.deadline) : null }),
        ...(body.difficulty !== undefined && { difficulty: body.difficulty }),
        ...(body.rewardDescription !== undefined && { rewardDescription: body.rewardDescription }),
        ...(body.cashReward !== undefined && { cashReward: body.cashReward }),
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json({ challenge: updatedChallenge });
  } catch (error) {
    console.error("Error updating challenge:", error);
    return NextResponse.json(
      { error: "Failed to update challenge" },
      { status: 500 }
    );
  }
}

// DELETE - Delete challenge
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
    const challenge = await prisma.challenge.findUnique({
      where: { id },
      select: { creatorId: true },
    });

    if (!challenge) {
      return NextResponse.json(
        { error: "Challenge not found" },
        { status: 404 }
      );
    }

    if (challenge.creatorId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.challenge.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting challenge:", error);
    return NextResponse.json(
      { error: "Failed to delete challenge" },
      { status: 500 }
    );
  }
}
