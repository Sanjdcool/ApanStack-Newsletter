import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

// GET - Get all reviews for a mentor or session
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mentorId = searchParams.get("mentorId");
    const sessionId = searchParams.get("sessionId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const sortBy = searchParams.get("sortBy") || "recent";

    const where: any = {};

    if (mentorId) {
      where.mentorId = mentorId;
    }

    if (sessionId) {
      where.sessionId = sessionId;
    }

    // Only show visible reviews
    where.isPublic = true;

    let orderBy: any = { createdAt: "desc" };
    if (sortBy === "highest") {
      orderBy = { overallRating: "desc" };
    } else if (sortBy === "lowest") {
      orderBy = { overallRating: "asc" };
    } else if (sortBy === "helpful") {
      orderBy = { helpfulCount: "desc" };
    }

    const [reviews, total] = await Promise.all([
      prisma.mentorReview.findMany({
        where,
        include: {
          mentee: {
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
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.mentorReview.count({ where }),
    ]);

    // Calculate rating breakdown
    let ratingBreakdown: Record<number, number> | null = null;
    if (mentorId) {
      const ratings = await prisma.mentorReview.groupBy({
        by: ["overallRating"],
        where: { mentorId, isPublic: true },
        _count: { _all: true },
      });

      ratingBreakdown = {
        5: 0,
        4: 0,
        3: 0,
        2: 0,
        1: 0,
      };

      ratings.forEach((r) => {
        ratingBreakdown![r.overallRating as keyof typeof ratingBreakdown] = r._count._all;
      });
    }

    return NextResponse.json({
      reviews,
      ratingBreakdown,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

// POST - Create a review for a completed session
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      sessionId,
      overallRating,
      knowledgeRating,
      communicationRating,
      helpfulnessRating,
      comment,
      wouldRecommend,
      topicsDiscussed,
      isAnonymous,
    } = body;

    // Validate required fields
    if (!sessionId || !overallRating) {
      return NextResponse.json(
        { error: "Session ID and overall rating are required" },
        { status: 400 }
      );
    }

    // Validate ratings
    const ratings = [overallRating, knowledgeRating, communicationRating, helpfulnessRating].filter(Boolean);
    for (const rating of ratings) {
      if (rating < 1 || rating > 5) {
        return NextResponse.json(
          { error: "Ratings must be between 1 and 5" },
          { status: 400 }
        );
      }
    }

    // Get the session and verify the user is the mentee
    const mentorshipSession = await prisma.mentorshipSession.findUnique({
      where: { id: sessionId },
      include: {
        mentee: true,
        mentor: true,
      },
    });

    if (!mentorshipSession) {
      return NextResponse.json(
        { error: "Session not found" },
        { status: 404 }
      );
    }

    if (mentorshipSession.mentee.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Only the mentee can review a session" },
        { status: 403 }
      );
    }

    if (mentorshipSession.status !== "COMPLETED") {
      return NextResponse.json(
        { error: "Only completed sessions can be reviewed" },
        { status: 400 }
      );
    }

    // Check if review already exists
    const existingReview = await prisma.mentorReview.findUnique({
      where: { sessionId },
    });

    if (existingReview) {
      return NextResponse.json(
        { error: "You have already reviewed this session" },
        { status: 400 }
      );
    }

    // Create review
    const review = await prisma.mentorReview.create({
      data: {
        sessionId,
        mentorId: mentorshipSession.mentorId,
        menteeId: mentorshipSession.menteeId,
        overallRating,
        knowledgeRating,
        communicationRating,
        helpfulnessRating,
        comment,
      },
      include: {
        mentee: {
          include: {
            user: {
              select: { id: true, name: true, image: true },
            },
          },
        },
      },
    });

    // Update mentor's stats
    const mentorStats = await prisma.mentorReview.aggregate({
      where: { mentorId: mentorshipSession.mentorId, isPublic: true },
      _avg: { overallRating: true },
      _count: true,
    });

    await prisma.mentorProfile.update({
      where: { id: mentorshipSession.mentorId },
      data: {
        averageRating: mentorStats._avg?.overallRating || 0,
        reviewCount: mentorStats._count,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    console.error("Error creating review:", error);
    return NextResponse.json(
      { error: "Failed to create review" },
      { status: 500 }
    );
  }
}
