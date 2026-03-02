import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

// POST - Respond to a "Challenge Me" request
export async function POST(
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
    const { message, companyName, proposedReward, deadline, challengeId } = body;

    // Verify request exists
    const challengeRequest = await prisma.challengeRequest.findUnique({
      where: { id },
      select: { id: true, userId: true, isActive: true },
    });

    if (!challengeRequest) {
      return NextResponse.json(
        { error: "Challenge request not found" },
        { status: 404 }
      );
    }

    if (!challengeRequest.isActive) {
      return NextResponse.json(
        { error: "This challenge request is no longer active" },
        { status: 400 }
      );
    }

    // Can't respond to your own request
    if (challengeRequest.userId === session.user.id) {
      return NextResponse.json(
        { error: "You cannot respond to your own request" },
        { status: 400 }
      );
    }

    // Validate required fields
    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const response = await prisma.challengeResponse.create({
      data: {
        requestId: id,
        responderId: session.user.id,
        challengeId,
        message,
        companyName,
        proposedReward,
        deadline: deadline ? new Date(deadline) : null,
        status: "PENDING",
      },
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
          },
        },
      },
    });

    return NextResponse.json({ response }, { status: 201 });
  } catch (error) {
    console.error("Error creating response:", error);
    return NextResponse.json(
      { error: "Failed to create response" },
      { status: 500 }
    );
  }
}

// PATCH - Update response status (accept/decline)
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
    const { responseId, status } = body;

    if (!responseId || !status) {
      return NextResponse.json(
        { error: "Response ID and status are required" },
        { status: 400 }
      );
    }

    // Verify request ownership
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

    const response = await prisma.challengeResponse.update({
      where: { id: responseId },
      data: { status },
      include: {
        responder: {
          select: {
            id: true,
            name: true,
            image: true,
          },
        },
      },
    });

    return NextResponse.json({ response });
  } catch (error) {
    console.error("Error updating response:", error);
    return NextResponse.json(
      { error: "Failed to update response" },
      { status: 500 }
    );
  }
}
