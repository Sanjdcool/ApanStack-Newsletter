import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - Get current user's mentee profile
export async function GET() {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const menteeProfile = await prisma.menteeProfile.findUnique({
      where: { userId: session.user.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            email: true,
          },
        },
        sessions: {
          include: {
            mentor: {
              include: {
                user: {
                  select: {
                    name: true,
                    image: true,
                  },
                },
              },
            },
          },
          orderBy: { scheduledAt: "desc" },
          take: 10,
        },
        enrollments: {
          include: {
            program: {
              include: {
                mentor: {
                  include: {
                    user: {
                      select: {
                        name: true,
                        image: true,
                      },
                    },
                  },
                },
              },
            },
          },
          orderBy: { enrolledAt: "desc" },
        },
        planSubscriptions: {
          include: {
            plan: {
              include: {
                mentor: {
                  include: {
                    user: {
                      select: {
                        name: true,
                        image: true,
                      },
                    },
                  },
                },
              },
            },
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    return NextResponse.json({
      menteeProfile,
      isMentee: !!menteeProfile,
    });
  } catch (error) {
    console.error("Error fetching mentee profile:", error);
    return NextResponse.json(
      { error: "Failed to fetch mentee profile" },
      { status: 500 }
    );
  }
}

// POST - Create or update mentee profile
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      headline,
      bio,
      goals,
      skillsToLearn,
      currentSkills,
      careerStage,
      industries,
      preferredSessionType,
      budgetMin,
      budgetMax,
      preferredDuration,
      preferredSessionDuration, // Accept both field names for compatibility
      timezone,
      linkedinUrl,
      portfolioUrl,
      twitterHandle,
      instagramUrl,
      githubUrl,
    } = body;

    // Use preferredSessionDuration if preferredDuration is not provided (UI sends preferredSessionDuration)
    const duration = preferredDuration ?? preferredSessionDuration;

    // Handle empty string values for enums - convert to null/undefined
    const validSessionType = preferredSessionType && preferredSessionType !== "" ? preferredSessionType : undefined;
    const validCareerStage = careerStage && careerStage !== "" ? careerStage : undefined;

    // Upsert mentee profile
    const menteeProfile = await prisma.menteeProfile.upsert({
      where: { userId: session.user.id },
      update: {
        ...(headline !== undefined && { headline }),
        ...(bio !== undefined && { bio }),
        ...(goals !== undefined && { goals }),
        ...(skillsToLearn !== undefined && { skillsToLearn }),
        ...(currentSkills !== undefined && { currentSkills }),
        ...(validCareerStage !== undefined && { careerStage: validCareerStage }),
        ...(industries !== undefined && { industries }),
        ...(validSessionType !== undefined && { preferredSessionType: validSessionType }),
        ...(budgetMin !== undefined && { budgetMin }),
        ...(budgetMax !== undefined && { budgetMax }),
        ...(duration !== undefined && { preferredDuration: duration }),
        ...(timezone !== undefined && { timezone }),
        ...(linkedinUrl !== undefined && { linkedinUrl }),
        ...(portfolioUrl !== undefined && { portfolioUrl }),
        ...(twitterHandle !== undefined && { twitterHandle }),
        ...(instagramUrl !== undefined && { instagramUrl }),
        ...(githubUrl !== undefined && { githubUrl }),
      },
      create: {
        userId: session.user.id,
        headline,
        bio,
        goals: goals || [],
        skillsToLearn: skillsToLearn || [],
        currentSkills: currentSkills || [],
        careerStage: validCareerStage || "EARLY_CAREER",
        industries: industries || [],
        preferredSessionType: validSessionType || "ONE_ON_ONE",
        budgetMin,
        budgetMax,
        preferredDuration: duration || 60,
        timezone: timezone || "UTC",
        linkedinUrl,
        portfolioUrl,
        twitterHandle,
        instagramUrl,
        githubUrl,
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

    // Update user isMentee flag
    await prisma.user.update({
      where: { id: session.user.id },
      data: { isMentee: true },
    });

    return NextResponse.json({ menteeProfile });
  } catch (error) {
    console.error("Error creating/updating mentee profile:", error);
    return NextResponse.json(
      { error: "Failed to save mentee profile" },
      { status: 500 }
    );
  }
}
