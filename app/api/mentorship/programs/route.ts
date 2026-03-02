import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - List group mentorship programs
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mentorId = searchParams.get("mentorId");
    const topic = searchParams.get("topic");
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");

    const where: any = {};

    if (mentorId) {
      where.mentorId = mentorId;
    }

    if (topic) {
      where.topics = { has: topic };
    }

    if (status) {
      where.status = status;
    } else {
      // Default: show upcoming and enrolling programs
      where.status = { in: ["UPCOMING", "ENROLLING", "ACTIVE"] };
    }

    const [programs, total] = await Promise.all([
      prisma.groupMentorshipProgram.findMany({
        where,
        include: {
          mentor: {
            include: {
              user: {
                select: { id: true, name: true, image: true },
              },
            },
          },
          _count: {
            select: { enrollments: true },
          },
        },
        orderBy: { startDate: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.groupMentorshipProgram.count({ where }),
    ]);

    return NextResponse.json({
      programs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching programs:", error);
    return NextResponse.json(
      { error: "Failed to fetch programs" },
      { status: 500 }
    );
  }
}

// POST - Create group program (mentor only)
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user is a mentor
    const mentorProfile = await prisma.mentorProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (!mentorProfile) {
      return NextResponse.json(
        { error: "You must be a mentor to create programs" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      title,
      description,
      shortDescription,
      coverImage,
      topics,
      learningOutcomes,
      prerequisites,
      targetAudience,
      maxParticipants,
      minParticipants,
      price,
      currency,
      startDate,
      endDate,
      totalSessions,
      sessionDuration,
      schedule,
      hasPrivateChat,
      hasResourceLibrary,
    } = body;

    // Validate required fields
    if (!title || !description || !maxParticipants || !price || !startDate || !endDate || !totalSessions) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Generate slug
    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const timestamp = Date.now().toString(36);
    const slug = `${baseSlug}-${timestamp}`;

    const program = await prisma.groupMentorshipProgram.create({
      data: {
        mentorId: mentorProfile.id,
        title,
        slug,
        description,
        shortDescription,
        coverImage,
        topics: topics || [],
        learningOutcomes: learningOutcomes || [],
        prerequisites: prerequisites || [],
        targetAudience,
        maxParticipants,
        minParticipants: minParticipants || 1,
        price,
        currency: currency || "USD",
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        totalSessions,
        sessionDuration: sessionDuration || 60,
        schedule,
        status: "UPCOMING",
        hasPrivateChat: hasPrivateChat !== false,
        hasResourceLibrary: hasResourceLibrary !== false,
      },
      include: {
        mentor: {
          include: {
            user: {
              select: { id: true, name: true, image: true },
            },
          },
        },
      },
    });

    return NextResponse.json({ program }, { status: 201 });
  } catch (error) {
    console.error("Error creating program:", error);
    return NextResponse.json(
      { error: "Failed to create program" },
      { status: 500 }
    );
  }
}
