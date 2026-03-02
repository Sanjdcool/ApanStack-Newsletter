import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

// GET - List challenges with filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const difficulty = searchParams.get("difficulty");
    const roleType = searchParams.get("roleType");
    const status = searchParams.get("status") || "OPEN";
    const rewardType = searchParams.get("rewardType");
    const limit = parseInt(searchParams.get("limit") || "12");
    const page = parseInt(searchParams.get("page") || "1");
    const search = searchParams.get("search");
    const creatorId = searchParams.get("creatorId");

    const where: Record<string, unknown> = {};

    if (status) {
      where.status = status;
    }

    if (category) {
      where.category = category;
    }

    if (difficulty) {
      where.difficulty = difficulty;
    }

    if (roleType) {
      where.roleType = { contains: roleType, mode: "insensitive" };
    }

    if (rewardType) {
      where.rewardType = rewardType;
    }

    if (creatorId) {
      where.creatorId = creatorId;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { companyName: { contains: search, mode: "insensitive" } },
      ];
    }

    const [challenges, total] = await Promise.all([
      prisma.challenge.findMany({
        where,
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
              logo: true,
            },
          },
          _count: {
            select: {
              submissions: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: limit,
        skip: (page - 1) * limit,
      }),
      prisma.challenge.count({ where }),
    ]);

    return NextResponse.json({
      challenges,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        page,
        limit,
      },
    });
  } catch (error) {
    console.error("Error fetching challenges:", error);
    return NextResponse.json(
      { error: "Failed to fetch challenges" },
      { status: 500 }
    );
  }
}

// POST - Create a new challenge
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
      problemStatement,
      evaluationCriteria,
      companyName,
      companyLogo,
      companyUrl,
      isAnonymous,
      category,
      roleType,
      difficulty,
      skills,
      industries,
      minSkillLevel,
      estimatedTime,
      wordLimit,
      rewardType,
      rewardDescription,
      cashReward,
      deadline,
      maxSubmissions,
      publicationId,
    } = body;

    // Validate required fields
    if (!title || !description || !problemStatement || !evaluationCriteria || !category || !roleType || !rewardType || !rewardDescription) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const challenge = await prisma.challenge.create({
      data: {
        creatorId: session.user.id,
        publicationId,
        title,
        description,
        problemStatement,
        evaluationCriteria,
        companyName,
        companyLogo,
        companyUrl,
        isAnonymous: isAnonymous || false,
        category,
        roleType,
        difficulty: difficulty || "MID",
        skills: skills || [],
        industries: industries || [],
        minSkillLevel: minSkillLevel || "MID",
        estimatedTime: estimatedTime || 8,
        wordLimit,
        rewardType,
        rewardDescription,
        cashReward,
        deadline: deadline ? new Date(deadline) : null,
        maxSubmissions,
        status: "OPEN",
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

    return NextResponse.json({ challenge }, { status: 201 });
  } catch (error) {
    console.error("Error creating challenge:", error);
    return NextResponse.json(
      { error: "Failed to create challenge" },
      { status: 500 }
    );
  }
}
