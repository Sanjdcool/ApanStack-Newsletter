import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - List mentors with search/filter/matching
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const expertise = searchParams.get("expertise");
    const industry = searchParams.get("industry");
    const minRate = searchParams.get("minRate");
    const maxRate = searchParams.get("maxRate");
    const sortBy = searchParams.get("sortBy") || "rating"; // rating, sessions, price
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");

    // Build where clause
    const where: any = {
      isAvailable: true,
      acceptingMentees: true,
    };

    if (search) {
      where.OR = [
        { headline: { contains: search, mode: "insensitive" } },
        { bio: { contains: search, mode: "insensitive" } },
        { user: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    if (expertise) {
      where.expertise = { has: expertise };
    }

    if (industry) {
      where.industries = { has: industry };
    }

    if (minRate || maxRate) {
      where.hourlyRate = {};
      if (minRate) where.hourlyRate.gte = parseInt(minRate);
      if (maxRate) where.hourlyRate.lte = parseInt(maxRate);
    }

    // Build orderBy
    let orderBy: any = {};
    switch (sortBy) {
      case "rating":
        orderBy = { averageRating: "desc" };
        break;
      case "sessions":
        orderBy = { totalSessions: "desc" };
        break;
      case "price_low":
        orderBy = { hourlyRate: "asc" };
        break;
      case "price_high":
        orderBy = { hourlyRate: "desc" };
        break;
      case "newest":
        orderBy = { createdAt: "desc" };
        break;
      default:
        orderBy = [{ isFeatured: "desc" }, { averageRating: "desc" }];
    }

    const [mentors, total] = await Promise.all([
      prisma.mentorProfile.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.mentorProfile.count({ where }),
    ]);

    return NextResponse.json({
      mentors,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching mentors:", error);
    return NextResponse.json(
      { error: "Failed to fetch mentors" },
      { status: 500 }
    );
  }
}

// POST - Create mentor profile
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if user already has a mentor profile
    const existing = await prisma.mentorProfile.findUnique({
      where: { userId: session.user.id },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Mentor profile already exists" },
        { status: 400 }
      );
    }

    // Verify user exists in database
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      console.error("User not found in database:", session.user.id);
      return NextResponse.json(
        { error: "User account not found. Please sign in again." },
        { status: 404 }
      );
    }

    const body = await request.json();
    const {
      headline,
      bio,
      profileImage,
      spokenLanguages,
      introVideoUrl,
      expertise,
      industries,
      yearsExperience,
      currentRole,
      currentCompany,
      hourlyRate,
      currency,
      sessionDurations,
      timezone,
      availabilitySlots,
      calendlyUrl,
      linkedinUrl,
      portfolioUrl,
      twitterUrl,
      instagramUrl,
      githubUrl,
      featuredContent,
      isDiscoverable,
      openToInquiries,
    } = body;

    // Validate required fields with detailed error messages
    const missingFields: string[] = [];
    if (!headline) missingFields.push("Headline");
    if (!bio) missingFields.push("Bio");
    if (!expertise?.length) missingFields.push("Expertise (at least one)");
    if (!yearsExperience && yearsExperience !== 0) missingFields.push("Years of Experience");
    if (!hourlyRate && hourlyRate !== 0) missingFields.push("Hourly Rate");

    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: `Missing required fields: ${missingFields.join(", ")}` },
        { status: 400 }
      );
    }

    // Create mentor profile
    const mentorProfile = await prisma.mentorProfile.create({
      data: {
        userId: session.user.id,
        headline,
        bio,
        profileImage,
        spokenLanguages: spokenLanguages || [],
        introVideoUrl,
        expertise,
        industries: industries || [],
        yearsExperience,
        currentRole,
        currentCompany,
        hourlyRate,
        currency: currency || "USD",
        sessionDurations: sessionDurations || [30, 60],
        timezone: timezone || "UTC",
        availabilitySlots,
        calendlyUrl,
        linkedinUrl,
        portfolioUrl,
        twitterUrl,
        instagramUrl,
        githubUrl,
        featuredContent: featuredContent || undefined,
        isDiscoverable: isDiscoverable !== undefined ? isDiscoverable : true,
        openToInquiries: openToInquiries !== undefined ? openToInquiries : true,
        isAvailable: true,
        acceptingMentees: true,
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

    // Update user isMentor flag
    await prisma.user.update({
      where: { id: session.user.id },
      data: { isMentor: true },
    });

    return NextResponse.json({ mentor: mentorProfile }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating mentor profile:", error);
    console.error("Error code:", error?.code);
    console.error("Error meta:", error?.meta);

    // Handle specific Prisma errors
    if (error?.code === 'P2003') {
      return NextResponse.json(
        { error: "Database relationship error. Please ensure your account is properly set up." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error?.message || "Failed to create mentor profile" },
      { status: 500 }
    );
  }
}
