import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

// GET - Get review details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const review = await prisma.mentorReview.findUnique({
      where: { id },
      include: {
        mentee: {
          include: {
            user: {
              select: { id: true, name: true, image: true },
            },
          },
        },
        mentor: {
          include: {
            user: {
              select: { id: true, name: true, image: true },
            },
          },
        },
        session: {
          select: { type: true, scheduledAt: true, duration: true },
        },
      },
    });

    if (!review) {
      return NextResponse.json(
        { error: "Review not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ review });
  } catch (error) {
    console.error("Error fetching review:", error);
    return NextResponse.json(
      { error: "Failed to fetch review" },
      { status: 500 }
    );
  }
}

// PUT - Update review or add mentor response
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const review = await prisma.mentorReview.findUnique({
      where: { id },
      include: {
        mentee: true,
        mentor: true,
      },
    });

    if (!review) {
      return NextResponse.json(
        { error: "Review not found" },
        { status: 404 }
      );
    }

    const body = await request.json();

    // Mentor can add a response
    if (review.mentor.userId === session.user.id) {
      const { mentorResponse } = body;

      if (mentorResponse === undefined) {
        return NextResponse.json(
          { error: "Mentor response is required" },
          { status: 400 }
        );
      }

      const updatedReview = await prisma.mentorReview.update({
        where: { id },
        data: {
          mentorResponse,
          respondedAt: new Date(),
        },
      });

      return NextResponse.json({ review: updatedReview });
    }

    // Mentee can update their review
    if (review.mentee.userId === session.user.id) {
      const {
        overallRating,
        knowledgeRating,
        communicationRating,
        helpfulnessRating,
        comment,
      } = body;

      // Check if review is within edit window (7 days)
      const daysSinceCreation = (Date.now() - review.createdAt.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceCreation > 7) {
        return NextResponse.json(
          { error: "Reviews can only be edited within 7 days of creation" },
          { status: 400 }
        );
      }

      const updateData: any = {};

      if (overallRating !== undefined) {
        if (overallRating < 1 || overallRating > 5) {
          return NextResponse.json(
            { error: "Rating must be between 1 and 5" },
            { status: 400 }
          );
        }
        updateData.overallRating = overallRating;
      }

      if (knowledgeRating !== undefined) updateData.knowledgeRating = knowledgeRating;
      if (communicationRating !== undefined) updateData.communicationRating = communicationRating;
      if (helpfulnessRating !== undefined) updateData.helpfulnessRating = helpfulnessRating;
      if (comment !== undefined) updateData.comment = comment;

      const updatedReview = await prisma.mentorReview.update({
        where: { id },
        data: updateData,
      });

      // Update mentor's average rating
      const mentorStats = await prisma.mentorReview.aggregate({
        where: { mentorId: review.mentorId, isPublic: true },
        _avg: { overallRating: true },
        _count: true,
      });

      await prisma.mentorProfile.update({
        where: { id: review.mentorId },
        data: {
          averageRating: mentorStats._avg?.overallRating || 0,
          reviewCount: mentorStats._count,
        },
      });

      return NextResponse.json({ review: updatedReview });
    }

    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  } catch (error) {
    console.error("Error updating review:", error);
    return NextResponse.json(
      { error: "Failed to update review" },
      { status: 500 }
    );
  }
}

// DELETE - Delete review (mentee only, within 24 hours)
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

    const review = await prisma.mentorReview.findUnique({
      where: { id },
      include: { mentee: true },
    });

    if (!review) {
      return NextResponse.json(
        { error: "Review not found" },
        { status: 404 }
      );
    }

    if (review.mentee.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check if within 24 hours
    const hoursSinceCreation = (Date.now() - review.createdAt.getTime()) / (1000 * 60 * 60);
    if (hoursSinceCreation > 24) {
      return NextResponse.json(
        { error: "Reviews can only be deleted within 24 hours of creation" },
        { status: 400 }
      );
    }

    await prisma.mentorReview.delete({ where: { id } });

    // Update mentor's stats
    const mentorStats = await prisma.mentorReview.aggregate({
      where: { mentorId: review.mentorId, isPublic: true },
      _avg: { overallRating: true },
      _count: true,
    });

    await prisma.mentorProfile.update({
      where: { id: review.mentorId },
      data: {
        averageRating: mentorStats._avg?.overallRating || 0,
        reviewCount: mentorStats._count,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting review:", error);
    return NextResponse.json(
      { error: "Failed to delete review" },
      { status: 500 }
    );
  }
}
