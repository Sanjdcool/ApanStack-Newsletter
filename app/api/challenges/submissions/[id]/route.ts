import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

// PATCH - Review a submission (for challenge creator)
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
    const { status, rating, feedback, reviewerNotes, isWinner, awardType } = body;

    // Get submission with challenge
    const submission = await prisma.challengeSubmission.findUnique({
      where: { id },
      include: {
        challenge: {
          select: {
            id: true,
            creatorId: true,
          },
        },
      },
    });

    if (!submission) {
      return NextResponse.json(
        { error: "Submission not found" },
        { status: 404 }
      );
    }

    // Verify challenge ownership
    if (submission.challenge.creatorId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updatedSubmission = await prisma.challengeSubmission.update({
      where: { id },
      data: {
        ...(status !== undefined && { status }),
        ...(rating !== undefined && { rating }),
        ...(feedback !== undefined && { feedback }),
        ...(reviewerNotes !== undefined && { reviewerNotes }),
        ...(isWinner !== undefined && { isWinner }),
        ...(awardType !== undefined && { awardType }),
        reviewedAt: new Date(),
      },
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
          },
        },
      },
    });

    // If marking as winner, update challenge request stats if user has one
    if (isWinner) {
      const challengeRequest = await prisma.challengeRequest.findFirst({
        where: { userId: submission.submitterId },
      });

      if (challengeRequest) {
        // Get all submissions for this user
        const allSubmissions = await prisma.challengeSubmission.findMany({
          where: { submitterId: submission.submitterId },
          select: { rating: true, status: true },
        });

        const completedCount = allSubmissions.filter(s => 
          s.status === "ACCEPTED" || s.status === "WINNER"
        ).length;

        const ratings = allSubmissions
          .filter(s => s.rating !== null)
          .map(s => s.rating as number);

        const averageRating = ratings.length > 0 
          ? ratings.reduce((a, b) => a + b, 0) / ratings.length 
          : null;

        const successRate = allSubmissions.length > 0
          ? (completedCount / allSubmissions.length) * 100
          : null;

        await prisma.challengeRequest.update({
          where: { id: challengeRequest.id },
          data: {
            completedCount,
            averageRating,
            successRate,
          },
        });
      }
    }

    return NextResponse.json({ submission: updatedSubmission });
  } catch (error) {
    console.error("Error reviewing submission:", error);
    return NextResponse.json(
      { error: "Failed to review submission" },
      { status: 500 }
    );
  }
}

// DELETE - Delete own submission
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

    const submission = await prisma.challengeSubmission.findUnique({
      where: { id },
      select: { submitterId: true, challengeId: true },
    });

    if (!submission) {
      return NextResponse.json(
        { error: "Submission not found" },
        { status: 404 }
      );
    }

    if (submission.submitterId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.challengeSubmission.delete({ where: { id } });

    // Decrement submission count
    await prisma.challenge.update({
      where: { id: submission.challengeId },
      data: { submissionCount: { decrement: 1 } },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting submission:", error);
    return NextResponse.json(
      { error: "Failed to delete submission" },
      { status: 500 }
    );
  }
}
