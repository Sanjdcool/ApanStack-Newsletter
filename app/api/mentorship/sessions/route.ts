import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

// GET - List sessions for current user (mentor or mentee)
export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const role = searchParams.get("role") || "mentee"; // "mentor" or "mentee"
    const status = searchParams.get("status"); // PENDING, CONFIRMED, COMPLETED, etc.
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    // Get user's mentor/mentee profile
    const [mentorProfile, menteeProfile] = await Promise.all([
      prisma.mentorProfile.findUnique({ where: { userId: session.user.id } }),
      prisma.menteeProfile.findUnique({ where: { userId: session.user.id } }),
    ]);

    const where: any = {};

    if (role === "mentor" && mentorProfile) {
      where.mentorId = mentorProfile.id;
    } else if (menteeProfile) {
      where.menteeId = menteeProfile.id;
    } else {
      return NextResponse.json({ sessions: [], pagination: { total: 0 } });
    }

    if (status) {
      where.status = status;
    }

    const [sessions, total] = await Promise.all([
      prisma.mentorshipSession.findMany({
        where,
        include: {
          mentor: {
            include: {
              user: {
                select: { id: true, name: true, image: true },
              },
            },
          },
          mentee: {
            include: {
              user: {
                select: { id: true, name: true, image: true },
              },
            },
          },
          review: true,
        },
        orderBy: { scheduledAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.mentorshipSession.count({ where }),
    ]);

    return NextResponse.json({
      sessions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching sessions:", error);
    return NextResponse.json(
      { error: "Failed to fetch sessions" },
      { status: 500 }
    );
  }
}

// POST - Book a new session
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      mentorId,
      scheduledAt,
      duration,
      topic,
      agenda,
      timezone,
    } = body;

    // Validate required fields
    if (!mentorId || !scheduledAt || !duration) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Get mentor profile
    const mentor = await prisma.mentorProfile.findUnique({
      where: { id: mentorId },
    });

    if (!mentor) {
      return NextResponse.json({ error: "Mentor not found" }, { status: 404 });
    }

    if (!mentor.isAvailable || !mentor.acceptingMentees) {
      return NextResponse.json(
        { error: "Mentor is not available for booking" },
        { status: 400 }
      );
    }

    // Get or create mentee profile
    let menteeProfile = await prisma.menteeProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (!menteeProfile) {
      menteeProfile = await prisma.menteeProfile.create({
        data: {
          userId: session.user.id,
          goals: [],
          skillsToLearn: [],
          currentSkills: [],
          industries: [],
        },
      });

      await prisma.user.update({
        where: { id: session.user.id },
        data: { isMentee: true },
      });
    }

    // Calculate price based on duration
    const pricePerMinute = mentor.hourlyRate / 60;
    const price = Math.round(pricePerMinute * duration);

    // Create session
    const newSession = await prisma.mentorshipSession.create({
      data: {
        mentorId,
        menteeId: menteeProfile.id,
        type: "ONE_ON_ONE",
        status: "PENDING",
        scheduledAt: new Date(scheduledAt),
        duration,
        timezone: timezone || "UTC",
        price,
        currency: mentor.currency,
        topic,
        agenda,
      },
      include: {
        mentor: {
          include: {
            user: {
              select: { id: true, name: true, image: true, email: true },
            },
          },
        },
        mentee: {
          include: {
            user: {
              select: { id: true, name: true, image: true },
            },
          },
        },
      },
    });

    return NextResponse.json({ session: newSession }, { status: 201 });
  } catch (error) {
    console.error("Error booking session:", error);
    return NextResponse.json(
      { error: "Failed to book session" },
      { status: 500 }
    );
  }
}
