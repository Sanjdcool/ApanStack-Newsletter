import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET - Get mentor profile by ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;

    const mentor = await prisma.mentorProfile.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            image: true,
            email: true,
          },
        },
        reviews: {
          where: { isPublic: true },
          include: {
            mentee: {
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
          orderBy: { createdAt: "desc" },
          take: 10,
        },
        groupPrograms: {
          where: {
            status: { in: ["UPCOMING", "ENROLLING"] },
          },
          orderBy: { startDate: "asc" },
          take: 5,
        },
        mentorshipPlans: {
          where: { isPublished: true },
          orderBy: { subscriberCount: "desc" },
          take: 5,
        },
      },
    });

    if (!mentor) {
      return NextResponse.json({ error: "Mentor not found" }, { status: 404 });
    }

    return NextResponse.json({ mentor });
  } catch (error) {
    console.error("Error fetching mentor:", error);
    return NextResponse.json(
      { error: "Failed to fetch mentor" },
      { status: 500 }
    );
  }
}

// PUT - Update mentor profile (owner only)
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Check ownership
    const mentor = await prisma.mentorProfile.findUnique({
      where: { id },
    });

    if (!mentor) {
      return NextResponse.json({ error: "Mentor not found" }, { status: 404 });
    }

    if (mentor.userId !== session.user.id) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const body = await request.json();
    const {
      headline,
      bio,
      expertise,
      industries,
      yearsExperience,
      currentRole,
      currentCompany,
      hourlyRate,
      currency,
      sessionDurations,
      isAvailable,
      acceptingMentees,
      maxMenteesPerMonth,
      timezone,
      availabilitySlots,
      calendlyUrl,
      linkedinUrl,
      portfolioUrl,
      twitterUrl,
    } = body;

    const updated = await prisma.mentorProfile.update({
      where: { id },
      data: {
        ...(headline !== undefined && { headline }),
        ...(bio !== undefined && { bio }),
        ...(expertise !== undefined && { expertise }),
        ...(industries !== undefined && { industries }),
        ...(yearsExperience !== undefined && { yearsExperience }),
        ...(currentRole !== undefined && { currentRole }),
        ...(currentCompany !== undefined && { currentCompany }),
        ...(hourlyRate !== undefined && { hourlyRate }),
        ...(currency !== undefined && { currency }),
        ...(sessionDurations !== undefined && { sessionDurations }),
        ...(isAvailable !== undefined && { isAvailable }),
        ...(acceptingMentees !== undefined && { acceptingMentees }),
        ...(maxMenteesPerMonth !== undefined && { maxMenteesPerMonth }),
        ...(timezone !== undefined && { timezone }),
        ...(availabilitySlots !== undefined && { availabilitySlots }),
        ...(calendlyUrl !== undefined && { calendlyUrl }),
        ...(linkedinUrl !== undefined && { linkedinUrl }),
        ...(portfolioUrl !== undefined && { portfolioUrl }),
        ...(twitterUrl !== undefined && { twitterUrl }),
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

    return NextResponse.json({ mentor: updated });
  } catch (error) {
    console.error("Error updating mentor:", error);
    return NextResponse.json(
      { error: "Failed to update mentor" },
      { status: 500 }
    );
  }
}

// DELETE - Delete mentor profile
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const mentor = await prisma.mentorProfile.findUnique({
      where: { id },
    });

    if (!mentor) {
      return NextResponse.json({ error: "Mentor not found" }, { status: 404 });
    }

    if (mentor.userId !== session.user.id) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    await prisma.mentorProfile.delete({ where: { id } });

    // Update user isMentor flag
    await prisma.user.update({
      where: { id: session.user.id },
      data: { isMentor: false },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting mentor:", error);
    return NextResponse.json(
      { error: "Failed to delete mentor" },
      { status: 500 }
    );
  }
}
