import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - List mentorship plans
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const mentorId = searchParams.get("mentorId");
    const careerPath = searchParams.get("careerPath");
    const featured = searchParams.get("featured");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");

    const where: any = { isPublished: true };

    if (mentorId) {
      where.mentorId = mentorId;
    }

    if (careerPath) {
      where.careerPath = { contains: careerPath, mode: "insensitive" };
    }

    const [plans, total] = await Promise.all([
      prisma.mentorshipPlan.findMany({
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
            select: { subscriptions: true },
          },
        },
        orderBy: [{ subscriberCount: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.mentorshipPlan.count({ where }),
    ]);

    return NextResponse.json({
      plans,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching plans:", error);
    return NextResponse.json(
      { error: "Failed to fetch plans" },
      { status: 500 }
    );
  }
}

// POST - Create a mentorship plan (mentor only)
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
        { error: "You must be a mentor to create plans" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      title,
      description,
      shortDescription,
      coverImage,
      careerPath,
      goals,
      milestones,
      durationWeeks,
      sessionsIncluded,
      sessionDuration,
      price,
      currency,
      includedFeatures,
      planType,
      welcomeMessage,
      isFree,
      isHidden,
      isTemplate,
      isPublished,
    } = body;

    // Validate required fields
    if (!title || !description) {
      return NextResponse.json(
        { error: "Title and description are required" },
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

    const plan = await prisma.mentorshipPlan.create({
      data: {
        mentorId: mentorProfile.id,
        title,
        slug,
        description,
        shortDescription: shortDescription || description.substring(0, 150),
        coverImage,
        careerPath: careerPath || "General Mentorship",
        goals: goals || [],
        milestones: milestones || {},
        durationWeeks: durationWeeks || 1,
        sessionsIncluded: sessionsIncluded || 1,
        sessionDuration: sessionDuration || 30,
        price: isFree ? 0 : (price || 0),
        currency: currency || "INR",
        includedFeatures: includedFeatures || [],
        planType: planType || "intro",
        welcomeMessage,
        isFree: isFree || false,
        isHidden: isHidden || false,
        isTemplate: isTemplate || false,
        isPublished: isPublished !== false,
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

    return NextResponse.json({ plan }, { status: 201 });
  } catch (error) {
    console.error("Error creating plan:", error);
    return NextResponse.json(
      { error: "Failed to create plan" },
      { status: 500 }
    );
  }
}
