import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET - Get plan details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const plan = await prisma.mentorshipPlan.findUnique({
      where: { id },
      include: {
        mentor: {
          include: {
            user: {
              select: { id: true, name: true, image: true },
            },
          },
        },
        subscriptions: {
          where: { status: { in: ["ACTIVE", "COMPLETED"] } },
          include: {
            mentee: {
              include: {
                user: {
                  select: { id: true, name: true, image: true },
                },
              },
            },
          },
          take: 5,
          orderBy: { createdAt: "desc" },
        },
        _count: {
          select: { subscriptions: true },
        },
      },
    });

    if (!plan) {
      return NextResponse.json(
        { error: "Plan not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ plan });
  } catch (error) {
    console.error("Error fetching plan:", error);
    return NextResponse.json(
      { error: "Failed to fetch plan" },
      { status: 500 }
    );
  }
}

// PUT - Update plan (mentor only)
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

    const plan = await prisma.mentorshipPlan.findUnique({
      where: { id },
      include: { mentor: true },
    });

    if (!plan) {
      return NextResponse.json(
        { error: "Plan not found" },
        { status: 404 }
      );
    }

    if (plan.mentor.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const {
      title,
      description,
      shortDescription,
      coverImage,
      careerPath,
      targetAudience,
      prerequisites,
      goals,
      milestones,
      skillsGained,
      durationWeeks,
      sessionsIncluded,
      sessionDuration,
      price,
      currency,
      includesChat,
      includesResources,
      includesProjects,
      isTemplate,
      isPublished,
    } = body;

    const updateData: any = {};

    if (title !== undefined) {
      updateData.title = title;
      const baseSlug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const timestamp = Date.now().toString(36);
      updateData.slug = `${baseSlug}-${timestamp}`;
    }
    if (description !== undefined) updateData.description = description;
    if (shortDescription !== undefined) updateData.shortDescription = shortDescription;
    if (coverImage !== undefined) updateData.coverImage = coverImage;
    if (careerPath !== undefined) updateData.careerPath = careerPath;
    if (targetAudience !== undefined) updateData.targetAudience = targetAudience;
    if (prerequisites !== undefined) updateData.prerequisites = prerequisites;
    if (goals !== undefined) updateData.goals = goals;
    if (milestones !== undefined) updateData.milestones = milestones;
    if (skillsGained !== undefined) updateData.skillsGained = skillsGained;
    if (durationWeeks !== undefined) updateData.durationWeeks = durationWeeks;
    if (sessionsIncluded !== undefined) updateData.sessionsIncluded = sessionsIncluded;
    if (sessionDuration !== undefined) updateData.sessionDuration = sessionDuration;
    if (price !== undefined) updateData.price = price;
    if (currency !== undefined) updateData.currency = currency;
    if (includesChat !== undefined) updateData.includesChat = includesChat;
    if (includesResources !== undefined) updateData.includesResources = includesResources;
    if (includesProjects !== undefined) updateData.includesProjects = includesProjects;
    if (isTemplate !== undefined) updateData.isTemplate = isTemplate;
    if (isPublished !== undefined) updateData.isPublished = isPublished;

    const updatedPlan = await prisma.mentorshipPlan.update({
      where: { id },
      data: updateData,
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

    return NextResponse.json({ plan: updatedPlan });
  } catch (error) {
    console.error("Error updating plan:", error);
    return NextResponse.json(
      { error: "Failed to update plan" },
      { status: 500 }
    );
  }
}

// DELETE - Delete plan (mentor only)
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

    const plan = await prisma.mentorshipPlan.findUnique({
      where: { id },
      include: { mentor: true, _count: { select: { subscriptions: true } } },
    });

    if (!plan) {
      return NextResponse.json(
        { error: "Plan not found" },
        { status: 404 }
      );
    }

    if (plan.mentor.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Don't allow deletion if there are active subscriptions
    if (plan._count.subscriptions > 0) {
      // Deactivate instead of delete
      await prisma.mentorshipPlan.update({
        where: { id },
        data: { isHidden: true, isPublished: false },
      });

      return NextResponse.json({
        success: true,
        message: "Plan has been deactivated due to existing subscriptions",
      });
    }

    await prisma.mentorshipPlan.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting plan:", error);
    return NextResponse.json(
      { error: "Failed to delete plan" },
      { status: 500 }
    );
  }
}
