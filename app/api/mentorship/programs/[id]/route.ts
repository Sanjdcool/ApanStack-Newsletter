import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session-cache";
import prisma from "@/lib/prisma";

// GET - Get program details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const program = await prisma.groupMentorshipProgram.findUnique({
      where: { id },
      include: {
        mentor: {
          include: {
            user: {
              select: { id: true, name: true, image: true },
            },
          },
        },
        enrollments: {
          include: {
            mentee: {
              include: {
                user: {
                  select: { id: true, name: true, image: true },
                },
              },
            },
          },
          orderBy: { enrolledAt: "asc" },
        },
        sessions: {
          orderBy: { scheduledAt: "asc" },
        },
        _count: {
          select: { enrollments: true },
        },
      },
    });

    if (!program) {
      return NextResponse.json(
        { error: "Program not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ program });
  } catch (error) {
    console.error("Error fetching program:", error);
    return NextResponse.json(
      { error: "Failed to fetch program" },
      { status: 500 }
    );
  }
}

// PUT - Update program (mentor only)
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

    // Check if user is the program mentor
    const program = await prisma.groupMentorshipProgram.findUnique({
      where: { id },
      include: { mentor: true },
    });

    if (!program) {
      return NextResponse.json(
        { error: "Program not found" },
        { status: 404 }
      );
    }

    if (program.mentor.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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
      status,
      hasPrivateChat,
      hasResourceLibrary,
    } = body;

    const updateData: any = {};

    if (title !== undefined) {
      updateData.title = title;
      // Update slug if title changes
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
    if (topics !== undefined) updateData.topics = topics;
    if (learningOutcomes !== undefined) updateData.learningOutcomes = learningOutcomes;
    if (prerequisites !== undefined) updateData.prerequisites = prerequisites;
    if (targetAudience !== undefined) updateData.targetAudience = targetAudience;
    if (maxParticipants !== undefined) updateData.maxParticipants = maxParticipants;
    if (minParticipants !== undefined) updateData.minParticipants = minParticipants;
    if (price !== undefined) updateData.price = price;
    if (currency !== undefined) updateData.currency = currency;
    if (startDate !== undefined) updateData.startDate = new Date(startDate);
    if (endDate !== undefined) updateData.endDate = new Date(endDate);
    if (totalSessions !== undefined) updateData.totalSessions = totalSessions;
    if (sessionDuration !== undefined) updateData.sessionDuration = sessionDuration;
    if (schedule !== undefined) updateData.schedule = schedule;
    if (status !== undefined) updateData.status = status;
    if (hasPrivateChat !== undefined) updateData.hasPrivateChat = hasPrivateChat;
    if (hasResourceLibrary !== undefined) updateData.hasResourceLibrary = hasResourceLibrary;

    const updatedProgram = await prisma.groupMentorshipProgram.update({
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
        _count: {
          select: { enrollments: true },
        },
      },
    });

    return NextResponse.json({ program: updatedProgram });
  } catch (error) {
    console.error("Error updating program:", error);
    return NextResponse.json(
      { error: "Failed to update program" },
      { status: 500 }
    );
  }
}

// DELETE - Delete program (mentor only)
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

    const program = await prisma.groupMentorshipProgram.findUnique({
      where: { id },
      include: { mentor: true, _count: { select: { enrollments: true } } },
    });

    if (!program) {
      return NextResponse.json(
        { error: "Program not found" },
        { status: 404 }
      );
    }

    if (program.mentor.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Don't allow deletion if there are enrollments
    if (program._count.enrollments > 0) {
      return NextResponse.json(
        { error: "Cannot delete program with existing enrollments. Cancel enrollments first." },
        { status: 400 }
      );
    }

    await prisma.groupMentorshipProgram.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting program:", error);
    return NextResponse.json(
      { error: "Failed to delete program" },
      { status: 500 }
    );
  }
}
