import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

// GET - Get user's challenge requests (or all active ones)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const roleType = searchParams.get("roleType");
    const skillLevel = searchParams.get("skillLevel");
    const limit = parseInt(searchParams.get("limit") || "12");
    const page = parseInt(searchParams.get("page") || "1");
    const search = searchParams.get("search");
    const mine = searchParams.get("mine") === "true";

    const session = await getSession();

    const where: Record<string, unknown> = { isActive: true };

    if (mine && session?.user?.id) {
      where.userId = session.user.id;
      delete where.isActive; // Show all for owner
    } else if (userId) {
      where.userId = userId;
    }

    if (roleType) {
      where.roleType = { contains: roleType, mode: "insensitive" };
    }

    if (skillLevel) {
      where.skillLevel = skillLevel;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { roleType: { contains: search, mode: "insensitive" } },
      ];
    }

    const [requests, total] = await Promise.all([
      prisma.challengeRequest.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
          _count: {
            select: {
              responses: true,
            },
          },
        },
        orderBy: [
          { completedCount: "desc" },
          { createdAt: "desc" },
        ],
        take: limit,
        skip: (page - 1) * limit,
      }),
      prisma.challengeRequest.count({ where }),
    ]);

    return NextResponse.json({
      requests,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        page,
        limit,
      },
    });
  } catch (error) {
    console.error("Error fetching challenge requests:", error);
    return NextResponse.json(
      { error: "Failed to fetch challenge requests" },
      { status: 500 }
    );
  }
}

// POST - Create a "Challenge Me" request
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      title,
      description,
      roleType,
      skillLevel,
      challengeTypes,
      skills,
      industries,
    } = body;

    // Validate required fields
    if (!title || !description || !roleType) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const challengeRequest = await prisma.challengeRequest.create({
      data: {
        userId: session.user.id,
        title,
        description,
        roleType,
        skillLevel: skillLevel || "MID",
        challengeTypes: challengeTypes || [],
        skills: skills || [],
        industries: industries || [],
        isActive: true,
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

    // Mark user as job seeker
    await prisma.user.update({
      where: { id: session.user.id },
      data: { isJobSeeker: true },
    });

    return NextResponse.json({ challengeRequest }, { status: 201 });
  } catch (error) {
    console.error("Error creating challenge request:", error);
    return NextResponse.json(
      { error: "Failed to create challenge request" },
      { status: 500 }
    );
  }
}
